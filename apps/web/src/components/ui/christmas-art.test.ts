import { describe, expect, it } from 'vitest';
import {
  cellsToPaths,
  columnsFor,
  dunesCells,
  flakes,
  furCells,
  lightsCells,
  moundProfile,
  SNOW_CAP_HEIGHT,
  snowCapCells,
} from './christmas-art';

describe('moundProfile (a neve assentada, em escada)', () => {
  it.each([40, 160, 168, 400])(
    'n=%i: vizinhas variam no máximo 1 degrau e as pontas são cheias',
    (n) => {
      const h = moundProfile(n, 7, 6, 7, 0.15);
      expect(h).toHaveLength(n);
      for (let x = 1; x < n; x++) expect(Math.abs(h[x]! - h[x - 1]!)).toBeLessThanOrEqual(1);
      expect(h[0]).toBe(6);
      expect(h.every((v) => v >= 0 && v <= 6)).toBe(true);
    },
  );

  it('a semente fixa desenha sempre o mesmo montinho', () => {
    expect(moundProfile(80, 7, 6, 7, 0.15)).toEqual(moundProfile(80, 7, 6, 7, 0.15));
    expect(moundProfile(80, 7, 6, 7, 0.15)).not.toEqual(moundProfile(80, 8, 6, 7, 0.15));
  });
});

describe('snowCapCells', () => {
  it('fica dentro da altura do desenho, com a base reta (a sombra na mesma linha) e pingentes de 1 px', () => {
    const { cells, columns } = snowCapCells(300, 7);
    expect(columns).toBe(150);
    for (const [, y, , h] of cells) expect(y + h).toBeLessThanOrEqual(SNOW_CAP_HEIGHT);
    const shadowRows = new Set(
      cells.filter(([, , , , c]) => c === 'var(--color-snow-shadow)').map(([, y]) => y),
    );
    expect(shadowRows).toEqual(new Set([11]));
    const icicles = cells.filter(([, , w, , c]) => c === 'var(--color-ice)' && w === 1);
    expect(icicles.length).toBeGreaterThan(0);
  });

  it('é determinístico', () => {
    expect(snowCapCells(300, 7)).toEqual(snowCapCells(300, 7));
  });
});

describe('faixa do topo, chão e neve caindo', () => {
  it('a faixa cobre toda a largura, no mínimo 320 px', () => {
    expect(columnsFor(100)).toBe(Math.ceil(320 / 3));
    expect(columnsFor(390)).toBe(130);
    const cols = columnsFor(430);
    expect(furCells(cols).every(([x]) => x < cols)).toBe(true);
    const { wire, bulbs } = lightsCells(cols);
    expect(wire).toHaveLength(cols);
    expect(bulbs.length).toBeGreaterThan(10);
    expect(bulbs.every((b) => b.cells.every(([x]) => x < cols))).toBe(true);
  });

  it('o chão tem duas camadas, uma por coluna, apoiadas na base', () => {
    const cols = columnsFor(390);
    const cells = dunesCells(cols);
    expect(cells).toHaveLength(cols * 2);
    for (const [, y, , h] of cells) expect(y + h).toBe(10);
  });

  it('são 34 flocos de 2 e 4 px, a opacidade e a duração dentro do combinado', () => {
    const all = flakes();
    expect(all).toHaveLength(34);
    for (const f of all) {
      expect([2, 4]).toContain(f.size);
      expect(f.opacity).toBeGreaterThanOrEqual(0.4);
      expect(f.opacity).toBeLessThanOrEqual(0.7);
      expect(f.duration).toBeGreaterThanOrEqual(9);
      expect(f.duration).toBeLessThanOrEqual(19);
    }
  });

  it('cellsToPaths junta por cor', () => {
    expect(
      cellsToPaths([
        [0, 0, 1, 2, 'a'],
        [3, 1, 2, 1, 'a'],
        [1, 1, 1, 1, 'b'],
      ]),
    ).toEqual({ a: 'M0 0h1v2h-1zM3 1h2v1h-2z', b: 'M1 1h1v1h-1z' });
  });
});
