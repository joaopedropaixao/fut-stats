import {
  seasonAwardSource,
  seasonDataAwards,
  tallySeasonAwards,
  type SeasonAwardCategory,
  type SeasonAwardVoteCategory,
  type VotingEndReason,
} from '@fut-stats/domain';
import type { Prisma } from '../generated/prisma/client';
import { loadSeasonData } from './season-data';

/** A premiação com a configuração de cada prêmio, como o fechamento precisa. */
export interface ClosableAwards {
  id: string;
  groupId: string;
  season: number;
  categories: { category: SeasonAwardCategory; enabled: boolean; picks: number }[];
}

/**
 * Fecha a premiação (dentro da trava e da transação de quem chama): apura a votação, calcula os prêmios dos números com
 * os dados de agora e grava tudo em `SeasonAwardWinner`. Depois disso o resultado não muda. Devolve `false` se alguém
 * fechou antes (nada gravado de novo é garantido pela trava e pela condição do `updateMany`).
 */
export async function closeSeasonAwards(
  tx: Prisma.TransactionClient,
  awards: ClosableAwards,
  reason: VotingEndReason,
  now: Date,
): Promise<boolean> {
  const data = await loadSeasonData(tx, awards.groupId, awards.season);
  const enabled = awards.categories.filter((c) => c.enabled);

  const dataEnabled = new Set<SeasonAwardCategory>(
    enabled.filter((c) => seasonAwardSource(c.category) === 'DATA').map((c) => c.category),
  );
  const dataRows = seasonDataAwards(
    data.members.map((m) => ({
      id: m.id,
      nickname: m.nickname,
      primaryPosition: m.primaryPosition,
      playerType: m.playerType,
      active: m.active,
      stats: m.stats,
    })),
    {
      minRatedGames: data.minRatedGames,
      minGoalkeeperGames: data.minRatedGames,
      casualsInRanking: data.casualsInRanking,
    },
  )
    .filter((a) => dataEnabled.has(a.category))
    .flatMap((a) =>
      a.entries.map((e) => ({
        awardsId: awards.id,
        category: a.category,
        membershipId: e.id,
        rank: e.rank,
        value: e.value,
        votes: null,
      })),
    );

  const ballots = await tx.seasonAwardsBallot.findMany({
    where: { awardsId: awards.id },
    select: { voterId: true, picks: { select: { category: true, candidateId: true } } },
  });
  const tiebreak = new Map(
    data.members.map((m) => [m.id, { average: m.stats.average, games: m.stats.games }]),
  );
  const voteRows = tallySeasonAwards(
    ballots.map((b) => {
      const byCategory = new Map<string, string[]>();
      for (const pick of b.picks) {
        byCategory.set(pick.category, [...(byCategory.get(pick.category) ?? []), pick.candidateId]);
      }
      return {
        voterId: b.voterId,
        picks: [...byCategory].map(([category, candidateIds]) => ({ category, candidateIds })),
      };
    }),
    enabled
      .filter((c) => seasonAwardSource(c.category) === 'VOTE')
      .map((c) => ({ category: c.category as SeasonAwardVoteCategory, picks: c.picks })),
    tiebreak,
  ).flatMap((t) =>
    t.winners.map((w) => ({
      awardsId: awards.id,
      category: t.category,
      membershipId: w.candidateId,
      rank: 1,
      value: null,
      votes: w.votes,
    })),
  );

  await tx.seasonAwardWinner.createMany({ data: [...dataRows, ...voteRows] });
  // Só fecha se ninguém fechou antes (a trava já garante; a condição protege de outro caminho de escrita).
  const { count } = await tx.seasonAwards.updateMany({
    where: { id: awards.id, closedAt: null },
    data: { closedAt: now, endReason: reason },
  });
  return count === 1;
}
