import type { SeasonAwardsView, SubmitAwardsBallotInput } from '@fut-stats/shared';

type BallotCategory = SeasonAwardsView['ballot'][number];

/** O passo atual e o que já foi escolhido em cada categoria (ids de quem recebeu o voto, na ordem do toque). */
export type BallotState = {
  step: number;
  picks: Record<string, string[]>;
};

/**
 * Quantas escolhas a tela pede: as da categoria, ou menos se não há tanta gente para escolher (o servidor tem a
 * palavra final: ele confere o pacote inteiro ao receber).
 */
export function picksNeeded(category: BallotCategory): number {
  return Math.min(category.picks, category.candidates.length);
}

/** A cédula começa vazia, ou da cédula já enviada ("Mudar meu voto"), ignorando quem não está mais na lista. */
export function initBallot(
  ballot: readonly BallotCategory[],
  saved: SubmitAwardsBallotInput['picks'] | null,
): BallotState {
  const picks: Record<string, string[]> = {};
  for (const category of ballot) {
    const ids = new Set(category.candidates.map((c) => c.membershipId));
    const mine = saved?.find((p) => p.category === category.category)?.candidateIds ?? [];
    picks[category.category] = mine.filter((id) => ids.has(id)).slice(0, category.picks);
  }
  return { step: 0, picks };
}

/**
 * Toque no rosto: tira quem já estava escolhido; senão põe. Com a categoria cheia, o novo toque troca: numa vaga
 * só, pelo novo; em várias, entra no lugar do escolhido há mais tempo.
 */
export function togglePick(
  state: BallotState,
  category: BallotCategory,
  candidateId: string,
): BallotState {
  const current = state.picks[category.category] ?? [];
  const limit = Math.max(1, picksNeeded(category));
  const next = current.includes(candidateId)
    ? current.filter((id) => id !== candidateId)
    : [...current, candidateId].slice(-limit);
  return { ...state, picks: { ...state.picks, [category.category]: next } };
}

export function chosenCount(state: BallotState, category: BallotCategory): number {
  return state.picks[category.category]?.length ?? 0;
}

/** Pode ir para a próxima: a categoria do passo está completa. */
export function canAdvance(state: BallotState, ballot: readonly BallotCategory[]): boolean {
  const category = ballot[state.step];
  return category !== undefined && chosenCount(state, category) >= picksNeeded(category);
}

export function isLastStep(state: BallotState, ballot: readonly BallotCategory[]): boolean {
  return state.step >= ballot.length - 1;
}

export function goTo(state: BallotState, step: number, ballot: readonly BallotCategory[]) {
  return { ...state, step: Math.min(Math.max(step, 0), Math.max(ballot.length - 1, 0)) };
}

/** O corpo do envio: o pacote inteiro, categoria por categoria na ordem da cédula. */
export function toSubmit(
  state: BallotState,
  ballot: readonly BallotCategory[],
): SubmitAwardsBallotInput {
  return {
    picks: ballot.map((category) => ({
      category: category.category,
      candidateIds: state.picks[category.category] ?? [],
    })),
  };
}
