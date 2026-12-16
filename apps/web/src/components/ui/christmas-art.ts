/**
 * A arte da edição de Natal, em dados: células de pixel (`[x, y, largura, altura, cor]`) e mapas de letras. Arte do
 * protótipo `docs/design/prints/natal/prototipo/natal-inject.js`, com sementes fixas (o desenho é sempre o mesmo).
 * Funções puras; quem desenha é `christmas.tsx`.
 */

/** Uma célula: coluna, linha, largura, altura e a cor (token ou hex). */
export type Cell = readonly [x: number, y: number, w: number, h: number, color: string];

const RED = 'var(--color-xmas-red)';
const RED_SHADOW = 'var(--color-xmas-red-shadow)';
const SNOW = 'var(--color-snow)';
const SNOW_SHADOW = 'var(--color-snow-shadow)';
const ICE = 'var(--color-ice)';
const FUR_SHADOW = 'var(--color-fur-shadow)';

/** Gerador pseudoaleatório com semente (o mesmo do protótipo): a mesma semente desenha sempre a mesma coisa. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

/** Junta as células por cor, num caminho SVG por cor (como o `spritePaths`). */
export function cellsToPaths(cells: readonly Cell[]): Record<string, string> {
  const byColor: Record<string, string> = {};
  for (const [x, y, w, h, color] of cells) {
    byColor[color] = `${byColor[color] ?? ''}M${x} ${y}h${w}v${h}h-${w}z`;
  }
  return byColor;
}

/**
 * O perfil de um montinho de neve: a altura (em degraus) de cada uma das `n` colunas. Pontos de controle a cada
 * `spacing` colunas (às vezes um vão, com `gapChance`), interpolados e suavizados para vizinhas variarem no máximo 1
 * degrau. As pontas são sempre cheias (`max`).
 */
export function moundProfile(
  n: number,
  seed: number,
  max: number,
  spacing: number,
  gapChance: number,
): number[] {
  const r = seeded(seed);
  const ctrl: number[] = [];
  for (let x = 0; x <= n + spacing; x += spacing)
    ctrl.push(r() < gapChance ? 0 : 1 + Math.floor(r() * max));
  ctrl[0] = max;
  const last = Math.floor((n - 1) / spacing);
  ctrl[last + 1] = max;
  const h: number[] = [];
  for (let x = 0; x < n; x++) {
    const i = Math.floor(x / spacing);
    const t = (x % spacing) / spacing;
    h.push(Math.round(ctrl[i]! + (ctrl[i + 1]! - ctrl[i]!) * t));
  }
  for (let k = 0; k < 2; k++)
    for (let x = 1; x < n; x++) {
      if (h[x]! > h[x - 1]! + 1) h[x] = h[x - 1]! + 1;
      if (h[n - x - 1]! > h[n - x]! + 1) h[n - x - 1] = h[n - x]! + 1;
    }
  return h;
}

/** Pixels do desenho da neve assentada (unidade de 2 px) e a altura total: base reta em cima, pingentes embaixo. */
export const SNOW_CAP_UNIT = 2;
const SNOW_CAP_MAX = 6;
export const SNOW_CAP_HEIGHT = (SNOW_CAP_MAX + 3) * SNOW_CAP_UNIT;

/**
 * A neve assentada sobre a borda de um card de `width` px: montinhos em escada (grade de 2 px), cheios nos cantos, com
 * vãos, a sombra azul-acinzentada embaixo e pingentes de gelo de 1 px descendo. As células vêm em px (não em unidades).
 */
export function snowCapCells(width: number, seed: number): { cells: Cell[]; columns: number } {
  const U = SNOW_CAP_UNIT;
  const n = Math.round(width / U);
  const h = moundProfile(n, seed, SNOW_CAP_MAX, 7, 0.15);
  const r = seeded(seed + 99);
  const cells: Cell[] = [];
  for (let x = 0; x < n; x++) {
    const hx = h[x]!;
    if (hx <= 0) continue;
    cells.push(
      [x * U, (SNOW_CAP_MAX - hx) * U, U, (hx - 1) * U + 1, SNOW],
      [x * U, SNOW_CAP_MAX * U - 1, U, 1, SNOW_SHADOW],
    );
    if (hx >= 2 && x > 2 && x < n - 3 && r() < 0.07)
      cells.push([x * U, SNOW_CAP_MAX * U, 1, 2 + Math.floor(r() * 2), ICE]);
  }
  return { cells, columns: n };
}

/** Unidade (px) da faixa do topo e do chão, e quantas colunas cabem na largura da tela (no mínimo 320). */
export const BAND_UNIT = 3;
export function columnsFor(viewportWidth: number): number {
  return Math.ceil(Math.max(320, viewportWidth) / BAND_UNIT);
}

/** A pelúcia da faixa do topo: gomos arredondados (4 de altura, em unidades de 3 px), sombra creme na ponta. */
export function furCells(columns: number): Cell[] {
  const lobe = [1, 2, 3, 3, 3, 3, 2, 1];
  const r = seeded(5);
  const cells: Cell[] = [];
  for (let x = 0; x < columns;) {
    const width = lobe.length + Math.floor(r() * 3) - 1;
    const extra = r() < 0.35 ? 1 : 0;
    for (let i = 0; i < width && x < columns; i++, x++) {
      const base = lobe[Math.min(i, lobe.length - 1)]!;
      const height = base + (base >= 3 ? extra : 0);
      cells.push([x, 0, 1, height - 1, SNOW], [x, height - 1, 1, 1, FUR_SHADOW]);
    }
  }
  return cells;
}

/** As lâmpadas do pisca-pisca, na ordem das cores; `blink` alterna o degrau em que cada uma está acesa. */
const BULB_COLORS = [RED, 'var(--color-gold)', 'var(--color-success)', 'var(--color-text)'];
const WIRE = '#2b1a10';

export type Bulb = { color: string; blink: 0 | 1; cells: Cell[] };

/** O fio em curva (sobe e desce a cada 26 colunas) e as lâmpadas a cada 7 colunas. */
export function lightsCells(columns: number): { wire: Cell[]; bulbs: Bulb[] } {
  const sag = (x: number) => Math.round(2 * Math.sin((Math.PI * (x % 26)) / 26));
  const wire: Cell[] = [];
  for (let x = 0; x < columns; x++) wire.push([x, sag(x), 1, 1, WIRE]);
  const bulbs: Bulb[] = [];
  for (let i = 0, x = 5; x < columns - 2; i++, x += 7) {
    const y = sag(x) + 1;
    const color = BULB_COLORS[i % 4]!;
    bulbs.push({
      color,
      blink: (i % 2) as 0 | 1,
      cells: [
        // o brilho em volta (mais fraco) fica por último na paleta: a opacidade vem do `glow` no desenho
        [x, y, 2, 1, '#555555'],
        [x, y + 1, 2, 3, color],
      ],
    });
  }
  return { wire, bulbs };
}

/** O brilho de uma lâmpada (um quadrado de 4 x 4 em volta do corpo), desenhado com 25% de opacidade. */
export function bulbGlow(bulb: Bulb): Cell {
  const [x, y] = bulb.cells[0]!;
  return [x - 1, y + 1, 4, 4, bulb.color];
}

/** O chão: duas camadas de dunas baixas (a de trás na sombra azulada), em unidades de 3 px, 10 de altura. */
export const GROUND_ROWS = 10;
export function dunesCells(columns: number): Cell[] {
  const cells: Cell[] = [];
  for (let x = 0; x < columns; x++) {
    const back = Math.round(7 + 1.5 * Math.sin(x / 8 + 2));
    const front = Math.round(5 + 1.2 * Math.sin(x / 6));
    cells.push(
      [x, GROUND_ROWS - back, 1, back, SNOW_SHADOW],
      [x, GROUND_ROWS - front, 1, front, SNOW],
    );
  }
  return cells;
}

export type Flake = {
  left: number;
  top: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
};

/** Os 34 flocos da neve caindo (2 e 4 px, opacidade de 0,4 a 0,7, queda de 9 a 19 s), sempre os mesmos. */
export function flakes(): Flake[] {
  const r = seeded(11);
  return Array.from({ length: 34 }, () => {
    const big = r() < 0.3;
    const duration = 9 + r() * 10;
    const left = Math.floor(r() * 100);
    const top = Math.floor(r() * 100);
    const delay = r() * duration;
    return {
      left,
      top,
      size: big ? 4 : 2,
      opacity: big ? 0.7 : 0.4,
      duration: Number(duration.toFixed(1)),
      delay: Number(delay.toFixed(1)),
    };
  });
}

/** Desenhos do fim do Feed (letras → cor em `XMAS_PALETTE`): a árvore 11 x 14, os dois presentes 8 x 7 e a estrela. */
export const TREE = [
  '.....Y.....',
  '....YYY....',
  '.....G.....',
  '....GGg....',
  '...GGRGg...',
  '....GGg....',
  '...GGGGg...',
  '..GGYGGRg..',
  '...GGGGg...',
  '..GGGGGGg..',
  '.GRGGGGYGg.',
  'GGGGGGGGGGg',
  '....bbb....',
  '....bbb....',
] as const;

export const GIFT_RED = [
  '..W..W..',
  '...WW...',
  'RRRWWRRr',
  'RRRWWRRr',
  'WWWWWWWW',
  'RRRWWRRr',
  'RRRWWRRr',
] as const;

export const GIFT_GOLD = [
  '..R..R..',
  '...RR...',
  'YYYRRYYY',
  'YYYRRYYY',
  'RRRRRRRR',
  'YYYRRYYY',
  'YYYRRYYY',
] as const;

export const STAR = ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '.YY.YY.'] as const;

/** As cores das letras dos desenhos acima (verde e marrom só existem aqui: é a árvore). */
export const XMAS_PALETTE: Record<string, string> = {
  R: RED,
  r: RED_SHADOW,
  W: SNOW,
  G: '#1f7a3d',
  g: '#0f4d24',
  Y: 'var(--color-gold)',
  b: '#5a3517',
};

/** O mini gorro da aba ativa: 8 x 3 (as letras do gorro do bonequinho: X contorno, A vermelho, a sombra, Z pelúcia). */
export const HAT_MINI = ['...XXXZZ', '..XAAaZZ', '.XZZZZX.'] as const;

/** A nuvenzinha de chuva do Estraga-Natal, 16 x 6 (letras do gorro murcho: `m` contorno, `N` claro, `M` sombra). */
export const RAIN_CLOUD = [
  '.....mmmm.......',
  '...mmNNNNmmm....',
  '..mNNNNNNNNNNm..',
  '.mNNNNNNNNNNNNm.',
  'mNNNNNNNNNNNNNNm',
  '.mMMMMMMMMMMMMm.',
] as const;
