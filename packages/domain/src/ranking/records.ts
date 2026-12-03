import { compareNicknames } from '../group';
import type { PlayerType, Position } from '../core';
import { rankByRating } from './rank';
import type { PlayerStats } from './stats';

/** Os recordes do grupo, na ordem em que aparecem. */
export const RECORD_CATEGORIES = ['GOALS', 'ASSISTS', 'GOALKEEPER', 'WINS', 'MVPS'] as const;
export type RecordCategory = (typeof RECORD_CATEGORIES)[number];

/** Selo de quem lidera Artilharia, Garçom ou Paredão. */
export type Badge = 'TOP_SCORER' | 'TOP_ASSISTS' | 'TOP_GOALKEEPER';

/** Qual recorde dá qual selo (os outros não dão). */
const BADGE_OF: Partial<Record<RecordCategory, Badge>> = {
  GOALS: 'TOP_SCORER',
  ASSISTS: 'TOP_ASSISTS',
  GOALKEEPER: 'TOP_GOALKEEPER',
};

/** Quem concorre aos recordes: o jogador com as estatísticas das rodadas encerradas. */
export interface RecordPlayer {
  id: string;
  nickname: string;
  primaryPosition: Position;
  stats: PlayerStats;
}

export interface RecordEntry {
  id: string;
  rank: number;
  /** Contagem; no `GOALKEEPER`, gols sofridos por jogo (2 casas). */
  value: number;
}

export interface PlayerRecord {
  category: RecordCategory;
  /** Posição ≤ `podium`, na ordem (empate pelo apelido). Vazio quando ninguém pontuou. */
  entries: RecordEntry[];
}

export interface RecordsOptions {
  /** Jogos mínimos no gol para entrar no Paredão. */
  minGoalkeeperGames: number;
  /** Até que posição o recorde lista (com os empates). */
  podium?: number;
}

export const DEFAULT_RECORD_PODIUM = 3;

/** O que o grupo decide sobre quem entra no ranking. */
export interface RankingEligibility {
  /** Interruptor do grupo: avulsos aparecem no ranking (padrão: não). */
  casualsInRanking: boolean;
}

/**
 * Quem entra no ranking (geral, por posição, de goleiros, tendência, recordes e selos): membro **ativo** e
 * (mensalista **ou** avulso com o interruptor do grupo ligado). Quem não entra não empurra a posição de ninguém.
 */
export function rankingEligible(
  member: { active: boolean; playerType: PlayerType },
  { casualsInRanking }: RankingEligibility,
): boolean {
  return member.active && (member.playerType === 'MONTHLY' || casualsInRanking);
}

/**
 * Quem entra nos recordes: `rankingEligible` com pelo menos 1 rodada encerrada jogada. Função única para o
 * critério poder mudar num lugar só.
 */
export function recordEligible(
  member: { active: boolean; playerType: PlayerType; games: number },
  options: RankingEligibility,
): boolean {
  return rankingEligible(member, options) && member.games >= 1;
}

/** O valor do jogador na categoria, ou `null` se ele não concorre. */
function valueOf(
  category: RecordCategory,
  player: RecordPlayer,
  minGoalkeeperGames: number,
): number | null {
  const { stats } = player;
  switch (category) {
    case 'GOALS':
      return stats.goals >= 1 ? stats.goals : null;
    case 'ASSISTS':
      return stats.assists >= 1 ? stats.assists : null;
    case 'WINS':
      return stats.wins >= 1 ? stats.wins : null;
    case 'MVPS':
      return stats.mvps >= 1 ? stats.mvps : null;
    case 'GOALKEEPER':
      return player.primaryPosition === 'GOALKEEPER' &&
        stats.goalkeeper.games >= minGoalkeeperGames &&
        stats.goalkeeper.concededPerGame !== null
        ? stats.goalkeeper.concededPerGame
        : null;
  }
}

/**
 * Os 5 recordes do grupo, sempre na ordem de `RECORD_CATEGORIES`. Recebe só os elegíveis (ver `recordEligible`).
 * Maior é melhor, menos o Paredão (gols sofridos por jogo). Posição de tabela de campeonato (`rankByRating`);
 * cada recorde lista todos com posição ≤ `podium`, em ordem de posição e, no empate, de apelido.
 */
export function records(
  players: readonly RecordPlayer[],
  { minGoalkeeperGames, podium = DEFAULT_RECORD_PODIUM }: RecordsOptions,
): PlayerRecord[] {
  return RECORD_CATEGORIES.map((category) => {
    const competing = players.flatMap((player) => {
      const value = valueOf(category, player, minGoalkeeperGames);
      return value === null ? [] : [{ player, value }];
    });
    const lowerIsBetter = category === 'GOALKEEPER';
    const ranks = rankByRating(
      competing.map(({ player, value }) => ({
        id: player.id,
        rating: lowerIsBetter ? -value : value,
      })),
    );
    const entries = competing
      .map(({ player, value }) => ({
        id: player.id,
        nickname: player.nickname,
        rank: ranks.get(player.id)!,
        value,
      }))
      .filter((entry) => entry.rank <= podium)
      .sort((a, b) => a.rank - b.rank || compareNicknames(a.nickname, b.nickname))
      .map(({ id, rank, value }) => ({ id, rank, value }));
    return { category, entries };
  });
}

/** Os selos: quem está em 1º em Artilharia, Garçom e Paredão (empate: todos). Quem não tem selo fica fora do mapa. */
export function recordBadges(list: readonly PlayerRecord[]): Map<string, Badge[]> {
  const badges = new Map<string, Badge[]>();
  for (const { category, entries } of list) {
    const badge = BADGE_OF[category];
    if (!badge) continue;
    for (const entry of entries) {
      if (entry.rank !== 1) continue;
      badges.set(entry.id, [...(badges.get(entry.id) ?? []), badge]);
    }
  }
  return badges;
}
