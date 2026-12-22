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

/** O anúncio do que destrancou, concordando com a quantidade. */
export function unlockedText(labels: readonly string[]): string {
  if (labels.length === 0) return '';
  return `${labels.join(', ')} ${labels.length === 1 ? 'liberado' : 'liberados'}`;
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

/** O primeiro trancado na ordem de liberação (a lista já vem nela). */
export const nextToReveal = (awards: readonly SeasonAwardResult[]) =>
  awards.find((a) => !a.revealed) ?? null;

export function newlyRevealed(
  before: readonly SeasonAwardResult[],
  after: readonly SeasonAwardResult[],
): SeasonAwardCategory[] {
  const was = new Set(before.filter((a) => !a.revealed).map((a) => a.category));
  return after.filter((a) => a.revealed && was.has(a.category)).map((a) => a.category);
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

export type TeamCategory = 'GOALKEEPER' | 'DEFENDERS' | 'WINGERS' | 'MIDFIELDER' | 'FORWARD';

export const TEAM_TAGS: Record<TeamCategory, string> = {
  GOALKEEPER: 'GOL',
  DEFENDERS: 'ZAG',
  WINGERS: 'ALA',
  MIDFIELDER: 'MEI',
  FORWARD: 'ATA',
};

export const isTeamCategory = (category: SeasonAwardCategory): category is TeamCategory =>
  category in TEAM_TAGS;

/** As vagas do minicampo (1-2-3-1), do ataque ao gol. */
const SLOTS = ['ATA', 'ALA', 'MEI', 'ALA', 'ZAG', 'ZAG', 'GOL'] as const;

export type TeamSlot = { tag: string; winners: SeasonAwardWinner[] };

export function teamSlots(
  category: TeamCategory,
  winners: readonly SeasonAwardWinner[],
): TeamSlot[] {
  const slots: TeamSlot[] = SLOTS.map((tag) => ({ tag, winners: [] }));
  const mine = slots.filter((s) => s.tag === TEAM_TAGS[category]);
  winners.forEach((w, i) => mine[Math.min(i, mine.length - 1)]!.winners.push(w));
  return slots;
}

/** "Melhores zagueiros · 8 e 6 votos". */
export function votesLine(award: SeasonAwardResult): string {
  const votes = (award.winners ?? []).map((w) => w.votes ?? 0);
  const last = votes[votes.length - 1] ?? 0;
  return `${SEASON_AWARD_LABELS[award.category]} · ${joinNames(votes.map(String))} ${unitOf(award.category, votes.length === 1 ? last : 2)}`;
}

/** Quanto dura o adereço antes do flash e da carta. Só o Craque do Ano passa de 600 ms. */
export const propDuration = (category: SeasonAwardCategory) =>
  category === 'PLAYER_OF_THE_YEAR' ? 1500 : 600;

/** O título do cabeçalho da carta. */
export function cardTitle(award: SeasonAwardResult): string {
  return isTeamCategory(award.category)
    ? `Time da temporada · ${TEAM_TAGS[award.category]}`
    : SEASON_AWARD_LABELS[award.category];
}
