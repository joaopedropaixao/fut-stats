import {
  matchResult,
  minRatedGames,
  playerStats,
  seasonNumber,
  seasonOf,
  seasonRange,
  type AwardsMember,
  type MatchResult,
  type PlayerAvatar,
  type PlayerRoundRecord,
  type PlayerStats,
} from '@fut-stats/domain';
import { AVATAR_SELECT, toAvatar } from '../common/avatar';
import type { Prisma } from '../generated/prisma/client';

/** Um membro do grupo com o que a premiação precisa: o cadastro e as estatísticas **da temporada**. */
export interface SeasonMember extends AwardsMember {
  avatar: PlayerAvatar;
  /** Convidado (sem conta). */
  guest: boolean;
  stats: PlayerStats;
}

export interface SeasonData {
  members: SeasonMember[];
  /** Rodadas encerradas da temporada (pela data marcada, em Brasília). */
  closedRounds: number;
  /** Mínimo de rodadas com nota (e de jogos no gol) da temporada, como o Ranking. */
  minRatedGames: number;
  casualsInRanking: boolean;
  /** "Temporada N" do grupo. */
  seasonNumber: number;
}

/**
 * Carrega os números da temporada de um grupo: só rodadas `CLOSED` com a data marcada dentro do ano (Brasília), do
 * mesmo jeito que o Ranking monta as estatísticas (`playerStats`), mas filtradas pela temporada. Todos os membros do
 * grupo (ativos ou não) vêm na lista; quem filtra é a regra do domain.
 */
export async function loadSeasonData(
  db: Prisma.TransactionClient,
  groupId: string,
  season: number,
): Promise<SeasonData> {
  const { start, end } = seasonRange(season);
  // Em série: dentro de uma transação o Postgres atende uma consulta por vez.
  const rounds = await db.round.findMany({
    where: { groupId, status: 'CLOSED', scheduledAt: { gte: start, lt: end } },
    // Da mais antiga para a mais recente: a ordem que `playerStats` espera.
    orderBy: [{ scheduledAt: 'asc' }, { number: 'asc' }],
    select: {
      whiteGoals: true,
      blackGoals: true,
      teamPlayers: {
        select: {
          membershipId: true,
          team: true,
          position: true,
          isReserve: true,
          roundScore: true,
          isMvp: true,
          isFlop: true,
        },
      },
      matchEvents: { select: { membershipId: true, type: true } },
    },
  });
  const rows = await db.membership.findMany({
    where: { groupId },
    select: {
      id: true,
      nickname: true,
      userId: true,
      active: true,
      playerType: true,
      primaryPosition: true,
      ...AVATAR_SELECT,
    },
  });
  const group = await db.group.findUniqueOrThrow({
    where: { id: groupId },
    select: { casualsInRanking: true },
  });
  const first = await db.round.findFirst({
    where: { groupId },
    orderBy: { scheduledAt: 'asc' },
    select: { scheduledAt: true },
  });

  const played = new Map<string, PlayerRoundRecord[]>();
  for (const round of rounds) {
    const score = { WHITE: round.whiteGoals ?? 0, BLACK: round.blackGoals ?? 0 };
    const tally = new Map<string, { goals: number; assists: number; ownGoals: number }>();
    for (const event of round.matchEvents) {
      const t = tally.get(event.membershipId) ?? { goals: 0, assists: 0, ownGoals: 0 };
      if (event.type === 'GOAL') t.goals += 1;
      else if (event.type === 'ASSIST') t.assists += 1;
      else t.ownGoals += 1;
      tally.set(event.membershipId, t);
    }
    for (const tp of round.teamPlayers) {
      const events = tally.get(tp.membershipId);
      const result: MatchResult = matchResult(score, tp.team);
      const list = played.get(tp.membershipId) ?? [];
      list.push({
        result,
        goals: events?.goals ?? 0,
        assists: events?.assists ?? 0,
        ownGoals: events?.ownGoals ?? 0,
        score: tp.roundScore,
        mvp: tp.isMvp,
        flop: tp.isFlop,
        playedAsGoalkeeper: !tp.isReserve && tp.position === 'GOALKEEPER',
        goalsConceded: tp.team === 'WHITE' ? score.BLACK : score.WHITE,
      });
      played.set(tp.membershipId, list);
    }
  }

  const members = rows.map((m): SeasonMember => {
    const stats = playerStats(played.get(m.id) ?? []);
    return {
      id: m.id,
      nickname: m.nickname,
      active: m.active,
      hasAccount: m.userId !== null,
      playerType: m.playerType,
      primaryPosition: m.primaryPosition,
      games: stats.games,
      avatar: toAvatar(m),
      guest: m.userId === null,
      stats,
    };
  });
  return {
    members,
    closedRounds: rounds.length,
    minRatedGames: minRatedGames(rounds.length),
    casualsInRanking: group.casualsInRanking,
    seasonNumber: seasonNumber(season, first ? seasonOf(first.scheduledAt) : null),
  };
}
