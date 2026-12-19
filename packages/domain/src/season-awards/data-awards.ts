import type { PlayerType, Position } from '../core';
import {
  rankPlayers,
  records,
  recordEligible,
  type PlayerStats,
  type RecordCategory,
} from '../ranking';
import { compareNicknames } from '../group';
import { SEASON_AWARD_DATA_CATEGORIES, type SeasonAwardDataCategory } from './categories';

/** Quem concorre aos prêmios dos números: o membro e as estatísticas **da temporada** (só as rodadas dela). */
export interface SeasonDataPlayer {
  id: string;
  nickname: string;
  primaryPosition: Position;
  playerType: PlayerType;
  active: boolean;
  stats: PlayerStats;
}

export interface SeasonDataOptions {
  /** Mínimo de rodadas com nota para a Melhor nota (`minRatedGames` das rodadas encerradas da temporada). */
  minRatedGames: number;
  /** Jogos mínimos no gol para o Paredão (o mesmo mínimo da temporada). */
  minGoalkeeperGames: number;
  /** Interruptor do grupo: avulsos concorrem (padrão: não). */
  casualsInRanking?: boolean;
  /** Até que posição o pódio grava (com os empates). */
  podium?: number;
}

export interface SeasonDataEntry {
  id: string;
  rank: number;
  /** Gols, assistências, gols sofridos por jogo (2 casas), vitórias, Craques ou a média da temporada. */
  value: number;
}

export interface SeasonDataAward {
  category: SeasonAwardDataCategory;
  /** Posição ≤ `podium`, em ordem (empate pelo apelido). Quem tem `rank` 1 leva o prêmio; vazio = ninguém. */
  entries: SeasonDataEntry[];
}

const RECORD_TO_AWARD: Record<RecordCategory, SeasonAwardDataCategory> = {
  GOALS: 'TOP_SCORER',
  ASSISTS: 'TOP_ASSISTS',
  GOALKEEPER: 'TOP_GOALKEEPER',
  WINS: 'MOST_WINS',
  MVPS: 'MOST_MVPS',
};

/**
 * Os 6 prêmios que saem dos números da temporada: os 5 dos Recordes (`records`) mais a Melhor nota (o 1º do ranking da
 * temporada, `rankPlayers`, média de todas as rodadas com nota). Só concorre quem é `recordEligible`. Todos gravam o
 * pódio (posição ≤ `podium`, padrão 3); o prêmio é de quem está em 1º (empate: todos). Sempre na ordem de
 * `SEASON_AWARD_DATA_CATEGORIES`.
 */
export function seasonDataAwards(
  players: readonly SeasonDataPlayer[],
  { minRatedGames, minGoalkeeperGames, casualsInRanking = false, podium = 3 }: SeasonDataOptions,
): SeasonDataAward[] {
  const eligible = players.filter((p) =>
    recordEligible({ ...p, games: p.stats.games }, { casualsInRanking }),
  );
  const fromRecords = new Map(
    records(
      eligible.map((p) => ({
        id: p.id,
        nickname: p.nickname,
        primaryPosition: p.primaryPosition,
        stats: p.stats,
      })),
      { minGoalkeeperGames, podium },
    ).map((r) => [RECORD_TO_AWARD[r.category], r.entries]),
  );

  const ranks = rankPlayers(
    eligible.map((p) => ({ id: p.id, ...p.stats })),
    { minRatedGames },
  );
  const byId = new Map(eligible.map((p) => [p.id, p]));
  const bestRating: SeasonDataEntry[] = [];
  for (const [id, rank] of ranks) {
    const average = byId.get(id)!.stats.average;
    if (rank !== null && rank <= podium && average !== null)
      bestRating.push({ id, rank, value: average });
  }
  bestRating.sort(
    (a, b) =>
      a.rank - b.rank || compareNicknames(byId.get(a.id)!.nickname, byId.get(b.id)!.nickname),
  );

  return SEASON_AWARD_DATA_CATEGORIES.map((category) => ({
    category,
    entries: category === 'BEST_RATING' ? bestRating : (fromRecords.get(category) ?? []),
  }));
}
