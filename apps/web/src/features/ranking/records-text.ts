import type {
  Badge as RankingBadge,
  PlayerRecord,
  RankingPlayer,
  RecordCategory,
  RecordEntry,
} from '@fut-stats/shared';

/** O nome de cada recorde no cartão (em pixel, caixa alta pelo estilo). */
export const RECORD_TITLES: Record<RecordCategory, string> = {
  GOALS: 'Artilharia',
  ASSISTS: 'Garçom',
  GOALKEEPER: 'Paredão',
  WINS: 'Mais vitórias',
  MVPS: 'Mais Craques',
  FLOPS: 'Mais Pernas de Pau',
};

/** O nome do selo (ícone na linha do ranking, chip com o nome na figurinha e no Perfil). */
export const BADGE_LABELS: Record<RankingBadge, string> = {
  TOP_SCORER: 'Artilheiro',
  TOP_ASSISTS: 'Garçom',
  TOP_GOALKEEPER: 'Paredão',
};

const UNITS: Record<Exclude<RecordCategory, 'GOALKEEPER'>, { one: string; many: string }> = {
  GOALS: { one: 'gol', many: 'gols' },
  ASSISTS: { one: 'assistência', many: 'assistências' },
  WINS: { one: 'vitória', many: 'vitórias' },
  MVPS: { one: 'vez Craque', many: 'vezes Craque' },
  FLOPS: { one: 'vez Perna de Pau', many: 'vezes Perna de Pau' },
};

/** "1,33": gols sofridos por jogo, 2 casas e vírgula (o número já vem arredondado da API). */
export function formatPerGame(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

/** O número do recorde como aparece em dígitos pixel: contagem inteira, ou "1,33" no Paredão. */
export function recordValueText(category: RecordCategory, value: number): string {
  return category === 'GOALKEEPER' ? formatPerGame(value) : String(value);
}

/**
 * O rótulo do valor: "gols", "1 assistência", "vezes Craque". No Paredão é "por jogo · 5 jogos" (os jogos no gol vêm
 * das estatísticas do goleiro).
 */
export function recordUnitText(
  category: RecordCategory,
  value: number,
  player: Pick<RankingPlayer, 'stats'>,
): string {
  if (category === 'GOALKEEPER') {
    const games = player.stats.goalkeeper?.games ?? 0;
    return `por jogo · ${games} ${games === 1 ? 'jogo' : 'jogos'}`;
  }
  const unit = UNITS[category];
  return value === 1 ? unit.one : unit.many;
}

/** "Precisa de 3 jogos no gol para entrar no Paredão". */
export function goalkeeperMinimumText(minGoalkeeperGames: number): string {
  return `Precisa de ${minGoalkeeperGames} ${minGoalkeeperGames === 1 ? 'jogo' : 'jogos'} no gol para entrar no Paredão`;
}

export type RecordRow = { entry: RecordEntry; player: RankingPlayer };

/**
 * Os líderes (posição 1, todos do empate) e o resto do pódio (2º e 3º) de um recorde, já com o jogador de cada linha.
 * Quem a API mandou e não está na lista do ranking some (não deve acontecer). Posição e empate vêm prontos da API.
 */
export function recordRows(
  record: PlayerRecord,
  players: readonly RankingPlayer[],
): { leaders: RecordRow[]; rest: RecordRow[] } {
  const byId = new Map(players.map((p) => [p.membershipId, p]));
  const rows = record.entries.flatMap((entry) => {
    const player = byId.get(entry.membershipId);
    return player ? [{ entry, player }] : [];
  });
  return {
    leaders: rows.filter((r) => r.entry.rank === 1),
    rest: rows.filter((r) => r.entry.rank !== 1),
  };
}
