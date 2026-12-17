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
const BAUBLE_COLORS = [RED, 'var(--color-gold)', 'var(--color-success)'];

export type Bulb = { color: string; blink: 0 | 1; cells: Cell[] };

/** Uma bola de Natal pendurada: o fio, a tampinha, o corpo e o brilho (em unidades da faixa). */
export type Bauble = { color: string; cells: Cell[] };

/** O fio em curva (sobe e desce a cada 26 colunas) e as lâmpadas a cada 7 colunas. */
export function lightsCells(columns: number): { wire: Cell[]; bulbs: Bulb[]; baubles: Bauble[] } {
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
  // As bolas penduradas, uma entre cada duas lâmpadas (a 3 colunas da lâmpada anterior): vermelha, ouro e verde
  const baubles: Bauble[] = [];
  for (let i = 0, x = 8; x < columns - 3; i++, x += 14) {
    const y = sag(x + 1) + 1;
    const color = BAUBLE_COLORS[i % 3]!;
    baubles.push({
      color,
      cells: [
        [x + 1, y, 1, 1, WIRE],
        [x + 1, y + 1, 1, 1, '#555555'],
        [x, y + 2, 3, 3, color],
        [x, y + 2, 1, 1, 'var(--color-text)'],
      ],
    });
  }
  return { wire, bulbs, baubles };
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
  /** `square`: quadradinho de 2 ou 4 px; `cross`: floco pixel em cruz (6 px). */
  kind: 'square' | 'cross';
  opacity: number;
  duration: number;
  delay: number;
};

/**
 * Os 34 flocos da neve caindo (2 e 4 px, opacidade de 0,4 a 0,7, queda de 9 a 19 s), sempre os mesmos, e depois 6 flocos
 * pixel em cruz de 6 px (da mesma semente, na sequência: os 34 primeiros não mudam).
 */
export function flakes(): Flake[] {
  const r = seeded(11);
  const make = (cross: boolean): Flake => {
    const big = cross ? true : r() < 0.3;
    const duration = 9 + r() * 10;
    const left = Math.floor(r() * 100);
    const top = Math.floor(r() * 100);
    const delay = r() * duration;
    return {
      left,
      top,
      size: cross ? 6 : big ? 4 : 2,
      kind: cross ? 'cross' : 'square',
      opacity: big ? 0.7 : 0.4,
      duration: Number(duration.toFixed(1)),
      delay: Number(delay.toFixed(1)),
    };
  };
  return [
    ...Array.from({ length: 34 }, () => make(false)),
    ...Array.from({ length: 6 }, () => make(true)),
  ];
}

/**
 * Os desenhos da cena de rodapé (letras → cor em `XMAS_PALETTE`), todos nossos, de mapas de letras. Pinheiro de `n`
 * andares (2, 3 e 4: três tamanhos), nevado nas pontas dos galhos, com tronco; a estrela do topo é outra peça (pisca).
 */
export function pineMap(tiers: number): string[] {
  const full = 2 * tiers + 3;
  const centered = (core: string) => {
    const pad = '.'.repeat((full - core.length) / 2);
    return `${pad}${core}${pad}`;
  };
  const rows: string[] = [];
  for (let i = 0; i < tiers; i++) {
    const w = 1 + 2 * i;
    rows.push(centered('W'.repeat(w)));
    rows.push(centered(`W${'G'.repeat(w + 2 - 2)}W`));
    rows.push(centered(`g${'G'.repeat(w + 4 - 2)}g`));
  }
  rows.push(centered('bbb'), centered('bbb'));
  return rows;
}

/** A estrela do topo dos pinheiros (3 x 3), que pisca. */
export const PINE_STAR = ['.Y.', 'YYY', '.Y.'] as const;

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

export const GIFT_GREEN = [
  '..Y..Y..',
  '...YY...',
  'GGGYYGGg',
  'GGGYYGGg',
  'YYYYYYYY',
  'GGGYYGGg',
  'GGGYYGGg',
] as const;

/** O boneco de neve de cachecol vermelho (11 x 16): nariz de cenoura, olhos e botões de carvão, braços de galho. */
export const SNOWMAN = [
  '...WWWWW...',
  '..WWWWWWW..',
  '..WKWWWKW..',
  '..WWWOOOWs.',
  '..WWWWWWWs.',
  '..RRRRRRRr.',
  '..sWWRRrWs.',
  'bbWWWKWWsbb',
  '.bWWWWWWsb.',
  '..WWWKWWWs.',
  '..WWWWWWWs.',
  '.WWWWWWWWWs',
  '.WWWWKWWWWs',
  '.WWWWWWWWWs',
  '..WWWWWWWs.',
  '...sssssss.',
] as const;

/** A bengala doce (6 x 9), listrada de vermelho e branco, com o gancho em cima. */
export const CANDY_CANE = [
  '.RWRW.',
  'RW..WR',
  'WR..RW',
  'RW....',
  'WR....',
  'RW....',
  'WR....',
  'RW....',
  'WR....',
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
  K: 'var(--color-outline)',
  O: 'var(--color-warning)',
  s: 'var(--color-snow-shadow)',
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

/**
 * O trenó com duas renas em silhueta (desenho nosso, 34 x 7): o trenó atrás, as rédeas e duas renas de perfil, a da
 * frente com o nariz vermelho. Voa para a direita; as letras são as da paleta (`K` silhueta, `R` o nariz).
 */
function buildSleigh(): string[] {
  const sleigh = [
    '..........KK.',
    '.....KKK..KKK',
    '.KKKKKKKKKKKK',
    '.KKKKKKKKKKK.',
    'KKKKKKKKKKKKK',
    '.............',
    '.............',
  ];
  const deer = [
    '......K.K',
    '.......KK',
    '.KKKKKKKK',
    'KKKKKKKKK',
    'KKKKKKKK.',
    'K.K...K.K',
    'K.K...K.K',
  ];
  const nose = (d: string[], red: boolean) =>
    d.map((row, y) => (red && y === 3 ? `${row.slice(0, 8)}R` : row));
  const width = 13 + 1 + 9 + 2 + 9;
  const rows = Array.from({ length: 7 }, () => Array<string>(width).fill('.'));
  const put = (map: string[], ox: number) =>
    map.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && (rows[y]![ox + x] = c)));
  put(sleigh, 0);
  put(nose(deer, false), 14);
  put(nose(deer, true), 25);
  // as rédeas: do trenó às renas
  for (let x = 13; x < 25; x++) rows[3]![x] ??= 'K';
  for (let x = 13; x < 25; x++) if (rows[3]![x] === '.') rows[3]![x] = 'K';
  return rows.map((row) => row.join(''));
}

export const SLEIGH = buildSleigh();

/** As cores da nuvem de chuva (cinza-chumbo, as do spec; o gorro murcho ficou mais claro para ler em escala 2). */
export const RAIN_CLOUD_PALETTE: Record<string, string> = {
  m: '#2c3036',
  N: '#9aa0a6',
  M: '#4a4f57',
};
