import { afterEach, describe, expect, it, vi } from 'vitest';
import { award, winner } from './fixtures';
import { photoRows, positions } from './selection';
import { renderTeamPng } from './share-award-draw';

const w = (name: string) => winner(name, { votes: 4 });

/** Um canvas que só anota os textos escritos. */
function fakeCanvas(written: string[]) {
  const ctx = new Proxy<Record<string, unknown>>(
    {
      fillText: (value: string) => written.push(value),
      measureText: (value: string) => ({ width: value.length * 6 }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
    },
    { get: (t, key: string) => t[key] ?? (() => {}), set: (t, k: string, v) => ((t[k] = v), true) },
  );
  return {
    width: 0,
    height: 0,
    getContext: () => ctx,
    toBlob: (done: (b: Blob) => void) => done(new Blob()),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('imagem da foto do time (S13)', () => {
  it('marca o empate na foto e na legenda', async () => {
    const written: string[] = [];
    vi.stubGlobal('document', {
      documentElement: {},
      createElement: () => fakeCanvas(written),
    });
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '#fff' }));
    const photo = photoRows(
      positions([award('WINGERS', { picks: 2, winners: [w('Felipinho'), w('Vini'), w('Jota')] })]),
    );

    await renderTeamPng(photo, { season: 2026, seasonNumber: 1, groupName: 'Pelada' });

    expect(written).toContain('EMPATE');
    expect(written.join(' ')).toContain('Felipinho, Vini e Jota (empate nas alas)');
  });
});
