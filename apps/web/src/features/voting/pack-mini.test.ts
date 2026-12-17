import { describe, expect, it } from 'vitest';
import { GIFT_MINI } from './gift-mini-maps';

describe('presente em miniatura do aviso do resultado (C22)', () => {
  it('tem o mesmo tamanho do pacote em miniatura (11 x 13) e a fita no meio', () => {
    expect(GIFT_MINI).toHaveLength(13);
    expect(GIFT_MINI.every((row) => row.length === 11)).toBe(true);
    for (const y of [3, 4, 5, 8, 9, 10, 11])
      expect(GIFT_MINI[y]!.slice(4, 7), `linha ${y}`).toBe('LOS');
    expect(GIFT_MINI[6]!.slice(1, 10)).toBe('OOOOOOOOO');
  });
});
