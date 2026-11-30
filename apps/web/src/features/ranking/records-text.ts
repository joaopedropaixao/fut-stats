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

/** Quantos rostos um empate mostra antes do "+N". */
export const MAX_TIED_FACES = 5;

/** O rótulo do valor num empate (vale para todos, então sem os jogos de cada goleiro): "gols", "por jogo". */
export function recordGroupUnitText(category: RecordCategory, value: number): string {
  return category === 'GOALKEEPER' ? 'por jogo' : UNITS[category][value === 1 ? 'one' : 'many'];
}

export type RecordRow = { entry: RecordEntry; player: RankingPlayer };

/** Quem divide uma posição: todos têm a mesma `rank` e o mesmo valor, na ordem que a API mandou. */
export type RecordGroup = { rank: number; rows: RecordRow[] };

/**
 * O pódio de um recorde agrupado por posição, na ordem da API (1º, 2º, 3º; no empate, vários na mesma posição).
 * É só apresentação: posição e empate vêm prontos da API. Quem a API mandou e não está na lista do ranking some (não
 * deve acontecer).
 */
export function recordGroups(
  record: PlayerRecord,
  players: readonly RankingPlayer[],
): RecordGroup[] {
  const byId = new Map(players.map((p) => [p.membershipId, p]));
  const groups: RecordGroup[] = [];
  for (const entry of record.entries) {
    const player = byId.get(entry.membershipId);
    if (!player) continue;
    const last = groups.at(-1);
    if (last && last.rank === entry.rank) last.rows.push({ entry, player });
    else groups.push({ rank: entry.rank, rows: [{ entry, player }] });
  }
  return groups;
}

/**
 * Os rostos que um empate mostra (até `max`) e os que viram "+N". Quem está vendo aparece sempre: se ficaria no "+N",
 * troca com o último rosto à mostra.
 */
export function visibleRows(
  rows: readonly RecordRow[],
  myId: string,
  max: number = MAX_TIED_FACES,
): { shown: RecordRow[]; hidden: RecordRow[] } {
  const shown = rows.slice(0, max);
  const hidden = rows.slice(max);
  const mineIndex = hidden.findIndex((r) => r.player.membershipId === myId);
  if (mineIndex >= 0 && shown.length > 0) {
    const swapped = shown[shown.length - 1]!;
    shown[shown.length - 1] = hidden[mineIndex]!;
    hidden[mineIndex] = swapped;
  }
  return { shown, hidden };
}

/** "mais 2: Ana, Beto": o "+N" por extenso, para leitor de tela e para o `title`. */
export function hiddenText(hidden: readonly RecordRow[]): string {
  return `mais ${hidden.length}: ${hidden.map((r) => r.player.nickname).join(', ')}`;
}
