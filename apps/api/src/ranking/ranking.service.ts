import { Injectable, NotFoundException } from '@nestjs/common';
import {
  compareNicknames,
  matchResult,
  minRatedGames,
  playerStats,
  rankPlayers,
  rankTrend,
  rankingEligible,
  recordBadges,
  recordEligible,
  records as computeRecords,
  referenceRating,
  type MatchResult,
  type PlayerRoundRecord,
  type Team,
} from '@fut-stats/domain';
import type {
  PlayerProfile,
  PlayerRecord,
  PlayerRound,
  Ranking,
  RankingPlayer,
} from '@fut-stats/shared';
import type { GroupMembership } from '../auth/request';
import { AVATAR_SELECT, toAvatar } from '../common/avatar';
import { PrismaService } from '../prisma/prisma.service';

type Db = Pick<PrismaService, 'membership' | 'teamPlayer'>;

/** Quantas rodadas o perfil mostra em "ÚLTIMAS RODADAS". */
const LAST_ROUNDS = 5;

/** Uma rodada encerrada que o jogador jogou: o registro do domain e o que o perfil mostra dela. */
interface PlayedRound {
  record: PlayerRoundRecord;
  round: Pick<PlayerRound, 'roundId' | 'number' | 'scheduledAt'>;
  team: Team;
}

/**
 * O ranking calculado: `players` são só os `rankingEligible`, na ordem de exibição; `profiles` são todos os ativos
 * (o avulso fora do ranking tem estatísticas, sem posição, tendência nem selo); `played` é o que o perfil precisa.
 */
interface Computed {
  closedRounds: number;
  minRatedGames: number;
  minGoalkeeperGames: number;
  records: PlayerRecord[];
  players: RankingPlayer[];
  profiles: Map<string, RankingPlayer>;
  played: Map<string, PlayedRound[]>;
}

@Injectable()
export class RankingService {
  constructor(private readonly prisma: PrismaService) {}

  /** O ranking do grupo: classificados na ordem, depois os de poucos jogos. */
  async list(membership: GroupMembership): Promise<Ranking> {
    const { closedRounds, minRatedGames, minGoalkeeperGames, records, players } =
      await this.compute(membership.groupId);
    const inRanking = players.some((p) => p.membershipId === membership.id);
    return {
      closedRounds,
      minRatedGames,
      minGoalkeeperGames,
      records,
      players,
      me: { membershipId: membership.id, inRanking },
    };
  }

  /** A figurinha de um jogador ativo do grupo; outro grupo, inativo ou inexistente é 404. */
  async profile(membership: GroupMembership, membershipId: string): Promise<PlayerProfile> {
    const member = await this.prisma.membership.findFirst({
      where: { id: membershipId, groupId: membership.groupId, active: true },
      select: { secondaryPositions: true, isHiredGoalkeeper: true, role: true },
    });
    if (!member) throw new NotFoundException();

    const [computed, references] = await Promise.all([
      this.compute(membership.groupId),
      this.referenceRatings(membership.groupId),
    ]);
    const player = computed.profiles.get(membershipId);
    if (!player) throw new NotFoundException();

    const lastRounds = (computed.played.get(membershipId) ?? [])
      .slice(-LAST_ROUNDS)
      .reverse()
      .map(({ record, round, team }) => ({
        ...round,
        team,
        result: record.result,
        score: record.score,
        goals: record.goals,
        assists: record.assists,
        isMvp: record.mvp,
        isFlop: record.flop,
      }));
    return {
      ...player,
      secondaryPositions: member.secondaryPositions,
      isHiredGoalkeeper: member.isHiredGoalkeeper,
      role: member.role,
      inRanking: computed.players.some((p) => p.membershipId === membershipId),
      referenceRating: references.get(membershipId)!,
      lastRounds,
    };
  }

  /**
   * Nota de referência de cada membro do grupo (ativo ou não, para quem já foi escalado e saiu): a média das
   * 5 últimas notas de rodada encerrada, com a nota inicial do admin completando as que faltam. É o
   * `Player.rating` do seletor, do card de equilíbrio e da lista de presença. `db` aceita a transação.
   */
  async referenceRatings(groupId: string, db: Db = this.prisma): Promise<Map<string, number>> {
    const [members, scored] = await Promise.all([
      db.membership.findMany({ where: { groupId }, select: { id: true, initialRating: true } }),
      db.teamPlayer.findMany({
        where: { round: { groupId, status: 'CLOSED' }, roundScore: { not: null } },
        select: { membershipId: true, roundScore: true },
        orderBy: [{ round: { scheduledAt: 'asc' } }, { round: { number: 'asc' } }],
      }),
    ]);
    const scores = new Map<string, number[]>();
    for (const { membershipId, roundScore } of scored) {
      // O filtro garante a nota; o `?? 0` só estreita o tipo.
      const list = scores.get(membershipId) ?? [];
      list.push(roundScore ?? 0);
      scores.set(membershipId, list);
    }
    return new Map(
      members.map((m) => [m.id, referenceRating(m.initialRating, scores.get(m.id) ?? [])]),
    );
  }

  private async compute(groupId: string): Promise<Computed> {
    const [rounds, activeMembers, group] = await Promise.all([
      this.prisma.round.findMany({
        where: { groupId, status: 'CLOSED' },
        // Da mais antiga para a mais recente: a ordem que `playerStats` espera (a sequência olha o fim).
        orderBy: [{ scheduledAt: 'asc' }, { number: 'asc' }],
        select: {
          id: true,
          number: true,
          scheduledAt: true,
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
      }),
      this.prisma.membership.findMany({
        where: { groupId, active: true },
        select: {
          id: true,
          nickname: true,
          primaryPosition: true,
          active: true,
          playerType: true,
          ...AVATAR_SELECT,
        },
      }),
      this.prisma.group.findUniqueOrThrow({
        where: { id: groupId },
        select: { casualsInRanking: true },
      }),
    ]);

    const played = new Map<string, PlayedRound[]>();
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
        const record: PlayerRoundRecord = {
          result,
          goals: events?.goals ?? 0,
          assists: events?.assists ?? 0,
          ownGoals: events?.ownGoals ?? 0,
          score: tp.roundScore,
          mvp: tp.isMvp,
          flop: tp.isFlop,
          // Goleiro é quem jogou na vaga de goleiro: reserva não tem vaga fixa.
          playedAsGoalkeeper: !tp.isReserve && tp.position === 'GOALKEEPER',
          goalsConceded: tp.team === 'WHITE' ? score.BLACK : score.WHITE,
        };
        const list = played.get(tp.membershipId) ?? [];
        list.push({
          record,
          team: tp.team,
          round: {
            roundId: round.id,
            number: round.number,
            scheduledAt: round.scheduledAt.toISOString(),
          },
        });
        played.set(tp.membershipId, list);
      }
    }

    // Estatísticas de todo ativo (o Perfil do avulso); posição, tendência, recordes e selos só entre os elegíveis.
    const options = { casualsInRanking: group.casualsInRanking };
    const members = activeMembers.filter((m) => rankingEligible(m, options));

    const closedRounds = rounds.length;
    const min = minRatedGames(closedRounds);
    const lastRoundId = rounds[rounds.length - 1]?.id;
    const statsOf = (id: string, withoutLast = false) =>
      playerStats(
        (played.get(id) ?? [])
          .filter((p) => !(withoutLast && p.round.roundId === lastRoundId))
          .map((p) => p.record),
      );
    const generalRanks = (withoutLast: boolean, minimum: number) =>
      rankPlayers(
        members.map((m) => ({ id: m.id, ...statsOf(m.id, withoutLast) })),
        { minRatedGames: minimum },
      );

    const stats = new Map(activeMembers.map((m) => [m.id, statsOf(m.id)]));
    const ranks = generalRanks(false, min);
    const positionRanks = new Map<string, number | null>();
    for (const position of new Set(members.map((m) => m.primaryPosition))) {
      const ofPosition = members.filter((m) => m.primaryPosition === position);
      const ranked = rankPlayers(
        ofPosition.map((m) => ({ id: m.id, ...stats.get(m.id)! })),
        { minRatedGames: min },
      );
      for (const [id, rank] of ranked) positionRanks.set(id, rank);
    }
    // Com e sem a última rodada encerrada, cada um com o mínimo que o grupo tinha naquela hora.
    const trends =
      closedRounds === 0
        ? new Map<string, number | null>()
        : rankTrend(generalRanks(true, minRatedGames(closedRounds - 1)), ranks);

    // Recordes e selos: só quem `recordEligible` (ativo, com rodada jogada); o Paredão pede o mínimo do ranking.
    const recordList = computeRecords(
      members
        .filter((m) => recordEligible({ ...m, games: stats.get(m.id)!.games }, options))
        .map((m) => ({
          id: m.id,
          nickname: m.nickname,
          primaryPosition: m.primaryPosition,
          stats: stats.get(m.id)!,
        })),
      { minGoalkeeperGames: min },
    );
    const badges = recordBadges(recordList);

    const players = activeMembers.map((m): RankingPlayer => {
      const { goalkeeper, ...rest } = stats.get(m.id)!;
      return {
        membershipId: m.id,
        nickname: m.nickname,
        avatar: toAvatar(m),
        primaryPosition: m.primaryPosition,
        rank: ranks.get(m.id) ?? null,
        positionRank: positionRanks.get(m.id) ?? null,
        trend: trends.get(m.id) ?? null,
        stats: { ...rest, goalkeeper: m.primaryPosition === 'GOALKEEPER' ? goalkeeper : null },
        badges: badges.get(m.id) ?? [],
      };
    });
    const profiles = new Map(players.map((p) => [p.membershipId, p]));
    const eligibleIds = new Set(members.map((m) => m.id));
    const listed = players.filter((p) => eligibleIds.has(p.membershipId)).sort(byDisplayOrder);
    const records = recordList.map(({ category, entries }) => ({
      category,
      entries: entries.map(({ id, rank, value }) => ({ membershipId: id, rank, value })),
    }));
    return {
      closedRounds,
      minRatedGames: min,
      minGoalkeeperGames: min,
      records,
      players: listed,
      profiles,
      played,
    };
  }
}

/** Classificados por posição (empate pelo apelido); depois os de poucos jogos, por jogos e apelido. */
function byDisplayOrder(a: RankingPlayer, b: RankingPlayer): number {
  if (a.rank !== null && b.rank !== null) {
    return a.rank - b.rank || compareNicknames(a.nickname, b.nickname);
  }
  if (a.rank !== null) return -1;
  if (b.rank !== null) return 1;
  return b.stats.games - a.stats.games || compareNicknames(a.nickname, b.nickname);
}
