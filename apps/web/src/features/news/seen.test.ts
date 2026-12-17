import { beforeEach, describe, expect, it } from 'vitest';
import { markSeen, NEWS_SEEN_KEY, readSeen, resetSessionSeen } from './seen';

function fakeStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

const broken = {
  getItem: () => {
    throw new Error('sem storage');
  },
  setItem: () => {
    throw new Error('sem storage');
  },
};

describe('"já vi" da janela de novidades', () => {
  beforeEach(() => resetSessionSeen());

  it('a chave do localStorage é `fut-stats:novidades-vistas`, uma lista de ids', () => {
    expect(NEWS_SEEN_KEY).toBe('fut-stats:novidades-vistas');
    const s = fakeStorage();
    markSeen(['a', 'b'], s);
    expect(JSON.parse(s.data[NEWS_SEEN_KEY]!)).toEqual(['a', 'b']);
    markSeen(['b', 'c'], s);
    expect(readSeen(s)).toEqual(new Set(['a', 'b', 'c']));
  });

  it('C35: depois de marcado, lê como visto (não volta ao recarregar)', () => {
    const s = fakeStorage();
    expect(readSeen(s).has('natal-2026')).toBe(false);
    markSeen(['natal-2026'], s);
    expect(readSeen(s).has('natal-2026')).toBe(true);
  });

  it('valor corrompido no storage vale como "não viu nada"', () => {
    expect(readSeen(fakeStorage({ [NEWS_SEEN_KEY]: '{oops' }))).toEqual(new Set());
    expect(readSeen(fakeStorage({ [NEWS_SEEN_KEY]: '{"a":1}' }))).toEqual(new Set());
    expect(readSeen(fakeStorage({ [NEWS_SEEN_KEY]: '[1,"a"]' }))).toEqual(new Set(['a']));
  });

  it('sem storage (bloqueado): mostra uma vez na sessão e não de novo', () => {
    expect(readSeen(broken).has('a')).toBe(false);
    markSeen(['a'], broken);
    expect(readSeen(broken).has('a')).toBe(true);
    // outra sessão (a memória zera)
    resetSessionSeen();
    expect(readSeen(broken).has('a')).toBe(false);
  });

  it('sem `localStorage` no ambiente (undefined), o mesmo fallback', () => {
    markSeen(['x'], undefined);
    expect(readSeen(undefined).has('x')).toBe(true);
  });
});
