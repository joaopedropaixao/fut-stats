import type { SeasonAwardResult } from '@fut-stats/shared';

// Linha do tempo das entradas (ms desde o toque no pacotinho); os valores são os do protótipo aprovado (gen-2.mjs).

/** Quando a carta entra (e a etiqueta e o "Pular" saem). Sem vencedor não há walkout: o adereço termina na carta. */
export function cardTime(award: SeasonAwardResult): number {
  const special = award.category === 'PLAYER_OF_THE_YEAR';
  if ((award.winners?.length ?? 0) === 0) return special ? 3300 : 2700;
  return special ? 8500 : 4500;
}

export type WalkoutTiming = { at: number; walk: number; hold: number; color: number };

/** A silhueta vem do fundo (`walk`), segura (`hold`) e ganha cor (`color`). */
export const WALKOUT: WalkoutTiming = { at: 2600, walk: 1200, hold: 0, color: 400 };
export const SPECIAL_WALKOUT: WalkoutTiming = { at: 3000, walk: 2600, hold: 1200, color: 600 };

/** Escala (inteira) do boneco do walkout: um grande; empate lado a lado, menores. */
export function walkerScale(count: number, special: boolean): number {
  if (count <= 1) return special ? 12 : 10;
  if (count === 2) return 7;
  return count === 3 ? 5 : 4;
}
