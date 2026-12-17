import { describe, expect, it } from 'vitest';
import {
  cellsToPaths,
  columnsFor,
  CANDY_CANE,
  dunesCells,
  flakes,
  furCells,
  GIFT_GOLD,
  GIFT_GREEN,
  GIFT_RED,
  lightsCells,
  moundProfile,
  pineMap,
  SLEIGH,
  SNOW_CAP_HEIGHT,
  SNOWMAN,
  snowCapCells,
  XMAS_PALETTE,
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

  it('são 34 flocos de 2 e 4 px (opacidade 0,4 a 0,7, queda de 9 a 19 s) e 6 flocos pixel de 6 px', () => {
    const all = flakes();
    expect(all).toHaveLength(40);
    const squares = all.filter((f) => f.kind === 'square');
    const crosses = all.filter((f) => f.kind === 'cross');
    expect(squares).toHaveLength(34);
    expect(crosses).toHaveLength(6);
    for (const f of squares) expect([2, 4]).toContain(f.size);
    for (const f of crosses) expect(f.size).toBe(6);
    for (const f of all) {
      expect(f.opacity).toBeGreaterThanOrEqual(0.4);
      expect(f.opacity).toBeLessThanOrEqual(0.7);
      expect(f.duration).toBeGreaterThanOrEqual(9);
      expect(f.duration).toBeLessThanOrEqual(19);
    }
  });

  it('os flocos antigos seguem onde estavam (os novos vêm depois, da mesma semente)', () => {
    expect(
      flakes()
        .slice(0, 34)
        .every((f) => f.kind === 'square'),
    ).toBe(true);
  });

  it('as bolas penduradas ficam entre as lâmpadas, nas três cores, dentro da altura da faixa', () => {
    const { baubles, bulbs } = lightsCells(columnsFor(390));
    expect(baubles.length).toBeGreaterThan(5);
    const colors = new Set(baubles.map((b) => b.color));
    expect(colors).toEqual(
      new Set(['var(--color-xmas-red)', 'var(--color-gold)', 'var(--color-success)']),
    );
    for (const b of baubles) {
      for (const [, y, , h] of b.cells) expect(y + h).toBeLessThanOrEqual(8);
      // nenhuma bola em cima de uma lâmpada
      for (const bulb of bulbs) {
        const bx = bulb.cells[0]![0];
        for (const [x, , w] of b.cells) expect(x + w <= bx - 1 || x >= bx + 3).toBe(true);
      }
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

describe('cena de rodapé: pinheiros, boneco de neve, presentes e bengala', () => {
  it.each([
    [2, 7, 8],
    [3, 9, 11],
    [4, 11, 14],
  ])('pinheiro de %i andares: %i colunas, %i linhas, simétrico, com neve e tronco', (n, w, h) => {
    const map = pineMap(n);
    expect(map).toHaveLength(h);
    expect(map.every((row) => row.length === w)).toBe(true);
    map.forEach((row) => expect(row).toBe([...row].toReversed().join('')));
    expect(map.join('')).toContain('W');
    expect(map.at(-1)).toMatch(/b/);
  });

  it('são três tamanhos de pinheiro, cada um mais alto que o outro', () => {
    expect(pineMap(2).length).toBeLessThan(pineMap(3).length);
    expect(pineMap(3).length).toBeLessThan(pineMap(4).length);
  });

  it('o boneco de neve tem o cachecol vermelho, o nariz e os braços', () => {
    expect(SNOWMAN).toHaveLength(16);
    expect(SNOWMAN.every((row) => row.length === 11)).toBe(true);
    expect(SNOWMAN.join('')).toMatch(/R/);
    expect(SNOWMAN.join('')).toMatch(/O/);
    expect(SNOWMAN.join('')).toMatch(/b/);
  });

  it('presentes e bengala: mapas retangulares só com letras da paleta', () => {
    for (const map of [GIFT_RED, GIFT_GOLD, GIFT_GREEN, CANDY_CANE, SNOWMAN, pineMap(3), SLEIGH]) {
      expect(new Set(map.map((row) => row.length)).size).toBe(1);
      for (const c of map.join('')) if (c !== '.') expect(XMAS_PALETTE).toHaveProperty(c);
    }
    expect(CANDY_CANE.join('')).toMatch(/R/);
    expect(CANDY_CANE.join('')).toMatch(/W/);
  });

  it('o trenó com as renas em silhueta: o nariz vermelho de uma delas e dentro da faixa de 40 px', () => {
    expect(SLEIGH.join('')).toMatch(/R/);
    expect(SLEIGH.length * 3).toBeLessThanOrEqual(30);
  });
});
