import { describe, expect, it } from 'vitest';
import { hasSeenMainPack, markMainPackSeen, markOpened, openedCategories } from './reveal-storage';

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

const broken = {
  getItem: (): string | null => {
    throw new Error('bloqueado');
  },
  setItem: () => {
    throw new Error('cheio');
  },
};

describe('o que o aparelho lembra da revelação', () => {
  it('pacote principal visto por grupo e temporada', () => {
    const s = memory();
    expect(hasSeenMainPack('g1', 2026, s)).toBe(false);
    markMainPackSeen('g1', 2026, s);
    expect(hasSeenMainPack('g1', 2026, s)).toBe(true);
    expect(hasSeenMainPack('g2', 2026, s)).toBe(false);
    expect(hasSeenMainPack('g1', 2027, s)).toBe(false);
  });

  it('abertos por categoria, sem repetir', () => {
    const s = memory();
    markOpened('g1', 2026, 'TOP_SCORER', s);
    markOpened('g1', 2026, 'TOP_SCORER', s);
    markOpened('g1', 2026, 'BEST_RATING', s);
    expect([...openedCategories('g1', 2026, s)]).toEqual(['TOP_SCORER', 'BEST_RATING']);
    expect(openedCategories('g2', 2026, s).size).toBe(0);
  });

  it('sem armazenamento, nada quebra', () => {
    expect(hasSeenMainPack('g', 2026, broken)).toBe(false);
    expect(openedCategories('g', 2026, broken).size).toBe(0);
    markMainPackSeen('g', 2026, broken);
    markOpened('g', 2026, 'FORWARD', broken);
  });
});
