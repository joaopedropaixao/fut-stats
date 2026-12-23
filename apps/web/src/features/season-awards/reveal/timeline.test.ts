import { describe, expect, it } from 'vitest';
import { award, winner } from './fixtures';
import { cardTime, SPECIAL_WALKOUT, walkerScale, WALKOUT } from './timeline';

describe('linha do tempo das entradas (S1)', () => {
  it('a carta entra aos 4,5 s; no Craque do Ano, aos 8,5 s', () => {
    expect(cardTime(award('TOP_SCORER', { winners: [winner('a')] }))).toBe(4500);
    expect(cardTime(award('BEST_RATING', { winners: [winner('a')] }))).toBe(4500);
    expect(cardTime(award('PLAYER_OF_THE_YEAR', { winners: [winner('a')] }))).toBe(8500);
  });

  it('sem vencedor não há walkout: a carta vem quando o adereço acaba', () => {
    expect(cardTime(award('TOP_GOALKEEPER', { winners: [] }))).toBeLessThan(WALKOUT.at + 200);
    expect(cardTime(award('PLAYER_OF_THE_YEAR', { winners: [] }))).toBe(3300);
  });

  it('a cor do walkout chega antes da carta', () => {
    for (const [t, card] of [
      [WALKOUT, 4500],
      [SPECIAL_WALKOUT, 8500],
    ] as const) {
      expect(t.at + t.walk + t.hold + t.color).toBeLessThan(card);
    }
  });

  it('empatados são menores que o vencedor sozinho', () => {
    expect([1, 2, 3, 4].map((n) => walkerScale(n, false))).toEqual([10, 7, 5, 4]);
    expect(walkerScale(1, true)).toBe(12);
  });
});
