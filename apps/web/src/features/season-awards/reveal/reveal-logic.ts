import {
  SEASON_AWARD_LABELS,
  type SeasonAwardCategory,
  type SeasonAwardResult,
  type SeasonAwardWinner,
} from '@fut-stats/shared';
import { formatRating } from '../../../lib/rating-format';

// Lógica de apresentação da revelação (pura). Regra de quem ganhou vem pronta da API.

export type CellState = 'locked' | 'ready' | 'open';

export function cellState(award: SeasonAwardResult, opened: ReadonlySet<string>): CellState {
  if (!award.revealed) return 'locked';
  return opened.has(award.category) ? 'open' : 'ready';
}

/** Empate é sair mais gente que as vagas do prêmio; a vaga de 2 com 2 vencedores não é. */
export const isTie = (award: SeasonAwardResult) => (award.winners?.length ?? 0) > award.picks;

/** O anúncio do que destrancou, concordando com a quantidade (e com "a Seleção"). */
export function unlockedText(labels: readonly string[]): string {
  if (labels.length === 0) return '';
  const one = labels[0] === SELECTION_LABEL ? 'liberada' : 'liberado';
  return `${labels.join(', ')} ${labels.length === 1 ? one : 'liberados'}`;
}

/** "Nico", "Nico e Rafa", "Nico, Rafa e Vini". */
export function joinNames(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

const emptyWord = (award: SeasonAwardResult) => (award.source === 'VOTE' ? 'sem votos' : 'ninguém');

export function winnerNames(award: SeasonAwardResult): string {
  const winners = award.winners ?? [];
  return winners.length > 0 ? joinNames(winners.map((w) => w.nickname)) : emptyWord(award);
}

export function cellLabel(award: SeasonAwardResult, state: CellState): string {
  const name = SEASON_AWARD_LABELS[award.category];
  if (state === 'locked') return `${name}, trancado`;
  if (state === 'ready') return `${name}, liberado, abrir`;
  return `${name}, aberto: ${winnerNames(award)}`;
}

export const revealedCount = (awards: readonly SeasonAwardResult[]) =>
  awards.filter((a) => a.revealed).length;

export const SELECTION = 'SELECTION';
export const SELECTION_LABEL = 'Seleção da temporada';
/** O que o hub abre: um prêmio ou a Seleção. */
export type CellKey = SeasonAwardCategory | typeof SELECTION;

export const TEAM_ORDER = ['GOALKEEPER', 'DEFENDERS', 'WINGERS', 'MIDFIELDER', 'FORWARD'] as const;
export type TeamCategory = (typeof TEAM_ORDER)[number];

export const TEAM_TAGS: Record<TeamCategory, string> = {
  GOALKEEPER: 'GOL',
  DEFENDERS: 'ZAG',
  WINGERS: 'ALA',
  MIDFIELDER: 'MEI',
  FORWARD: 'ATA',
};

export const isTeamCategory = (category: SeasonAwardCategory): category is TeamCategory =>
  category in TEAM_TAGS;

export type HubCell =
  | { key: SeasonAwardCategory; revealed: boolean; award: SeasonAwardResult }
  | { key: typeof SELECTION; revealed: boolean; team: SeasonAwardResult[] };

/**
 * As células do hub, na ordem de liberação: as posições ligadas viram uma só (a Seleção), liberada quando todas
 * estão. A API não manda as desligadas; sem nenhuma, não há Seleção.
 */
export function hubCells(awards: readonly SeasonAwardResult[]): HubCell[] {
  const team = awards.filter((a) => isTeamCategory(a.category));
  return awards.flatMap((award): HubCell[] => {
    if (!isTeamCategory(award.category)) {
      return [{ key: award.category, revealed: award.revealed, award }];
    }
    if (award !== team[0]) return [];
    return [{ key: SELECTION, revealed: team.every((a) => a.revealed), team }];
  });
}

export const cellName = (key: CellKey) =>
  key === SELECTION ? SELECTION_LABEL : SEASON_AWARD_LABELS[key];

/** A primeira célula trancada na ordem de liberação. */
export const nextToReveal = (cells: readonly HubCell[]) => cells.find((c) => !c.revealed) ?? null;

/** As posições que "Liberar próximo" manda quando é a vez da Seleção: ligadas, trancadas, do goleiro ao atacante. */
export const teamToReveal = (awards: readonly SeasonAwardResult[]): TeamCategory[] =>
  TEAM_ORDER.filter((c) => awards.some((a) => a.category === c && !a.revealed));

export function newlyRevealed(before: readonly HubCell[], after: readonly HubCell[]): CellKey[] {
  const was = new Set(before.filter((c) => !c.revealed).map((c) => c.key));
  return after.filter((c) => c.revealed && was.has(c.key)).map((c) => c.key);
}

export function selectionState(revealed: boolean, opened: ReadonlySet<string>): CellState {
  if (!revealed) return 'locked';
  return opened.has(SELECTION) ? 'open' : 'ready';
}

export function selectionLabel(team: readonly SeasonAwardResult[], state: CellState): string {
  if (state === 'locked') return `${SELECTION_LABEL}, trancada`;
  if (state === 'ready') return `${SELECTION_LABEL}, liberada, abrir`;
  const names = team.flatMap((a) => (a.winners ?? []).map((w) => w.nickname));
  return `${SELECTION_LABEL}, aberta: ${names.length ? joinNames(names) : 'sem votos'}`;
}

/** "Liberar todos": 60 ms entre um cadeado e outro, somando no máximo 600 ms. */
export const unlockDelay = (index: number) => Math.min(index * 60, 600);

export type Screen = 'locked' | 'pack' | 'hub';

/**
 * Onde a tela começa. Nada liberado: o jogador vê o pacote principal trancado e o admin já cai no hub (é de lá que
 * libera). Com algo liberado, o pacote principal aparece uma vez por aparelho.
 */
export function initialScreen(
  awards: readonly SeasonAwardResult[],
  isAdmin: boolean,
  seenPack: boolean,
): Screen {
  if (revealedCount(awards) === 0) return isAdmin ? 'hub' : 'locked';
  return seenPack ? 'hub' : 'pack';
}

/** Os dados mudaram com a tela aberta: só o pacote trancado muda sozinho (destranca). */
export function screenAfter(screen: Screen, awards: readonly SeasonAwardResult[]): Screen {
  return screen === 'locked' && revealedCount(awards) > 0 ? 'pack' : screen;
}

const UNITS: Record<SeasonAwardCategory, readonly [string, string]> = {
  TOP_SCORER: ['gol', 'gols'],
  TOP_ASSISTS: ['assist.', 'assist.'],
  TOP_GOALKEEPER: ['sofridos/jogo', 'sofridos/jogo'],
  MOST_WINS: ['vitória', 'vitórias'],
  MOST_MVPS: ['craque', 'craques'],
  BEST_RATING: ['média', 'média'],
  GOALKEEPER: ['voto', 'votos'],
  DEFENDERS: ['voto', 'votos'],
  WINGERS: ['voto', 'votos'],
  MIDFIELDER: ['voto', 'votos'],
  FORWARD: ['voto', 'votos'],
  CASUAL_OF_THE_YEAR: ['voto', 'votos'],
  BREAKTHROUGH: ['voto', 'votos'],
  PLAYER_OF_THE_YEAR: ['voto', 'votos'],
};

export const unitOf = (category: SeasonAwardCategory, amount: number) =>
  UNITS[category][amount === 1 ? 0 : 1];

/** O número do prêmio de um vencedor (o dado da temporada, ou os votos). */
export function winnerNumber(category: SeasonAwardCategory, w: SeasonAwardWinner): number {
  return w.votes ?? w.value ?? 0;
}

export function formatAwardValue(category: SeasonAwardCategory, amount: number): string {
  if (category === 'BEST_RATING') return formatRating(amount);
  // Gols sofridos por jogo vem com até 2 casas
  return String(Number(amount.toFixed(2))).replace('.', ',');
}

export function awardNumber(award: SeasonAwardResult): string {
  const first = award.winners?.[0];
  return first ? formatAwardValue(award.category, winnerNumber(award.category, first)) : '';
}

export function announcement(award: SeasonAwardResult): string {
  const name = SEASON_AWARD_LABELS[award.category];
  const first = award.winners?.[0];
  if (!first) return `${name}: ${emptyWord(award)}`;
  const amounts = (award.winners ?? []).map((w) => winnerNumber(award.category, w));
  const same = amounts.every((a) => a === amounts[0]);
  const value = same
    ? `${awardNumber(award)} ${unitOf(award.category, amounts[0]!)}`
    : `${joinNames(amounts.map((a) => formatAwardValue(award.category, a)))} ${unitOf(award.category, 2)}`;
  return `${name}: ${winnerNames(award)}, ${value}`;
}

export function noneText(award: SeasonAwardResult): { title: string; why: string } {
  if (award.source === 'VOTE') return { title: 'Sem votos', why: 'Ninguém votou nesta categoria.' };
  return {
    title: 'Ninguém',
    why:
      award.category === 'TOP_GOALKEEPER'
        ? 'Ninguém jogou o mínimo de rodadas no gol.'
        : award.category === 'BEST_RATING'
          ? 'Ninguém jogou o mínimo de rodadas.'
          : 'Ninguém pontuou nesta categoria.',
  };
}
