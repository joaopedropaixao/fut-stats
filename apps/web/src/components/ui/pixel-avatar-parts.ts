/**
 * Barba e camiseta do bonequinho (arte do protótipo `docs/design/prints/bonecos-v1-2/prototipo/gen.mjs`).
 * São camadas sobre o mapa do corpo, no mesmo mecanismo de letras: a barba troca pixels de pele por `B` (cor do
 * cabelo) e `D` (a sombra do cabelo, na ponta); a camiseta troca os pixels `T` por `1`, `2` e `3` (as cores do
 * padrão). A ordem das camadas está em `layerAvatar` (pixel-sprite-maps).
 */

import type { AvatarBeard, AvatarShirt } from '../../lib/avatar';

type SpriteRows = readonly string[];

/** Um pixel da barba: coluna, linha e a letra (`B` cor do cabelo, `D` sombra). */
type BeardCell = readonly [x: number, y: number, kind: 'B' | 'D'];

/** Barba na cabeça 12 x 12 (linhas 0 a 7). Só pinta pele, contorno do queixo ou vazio: nunca o olho. */
const BEARD_12: Record<AvatarBeard, readonly BeardCell[]> = {
  NONE: [],
  MUSTACHE: [
    [4, 5, 'B'],
    [5, 5, 'B'],
    [6, 5, 'B'],
    [7, 5, 'B'],
  ],
  GOATEE: [
    [5, 6, 'B'],
    [6, 6, 'B'],
    [5, 7, 'D'],
    [6, 7, 'D'],
  ],
  MUSTACHE_GOATEE: [
    [4, 5, 'B'],
    [5, 5, 'B'],
    [6, 5, 'B'],
    [7, 5, 'B'],
    [5, 6, 'B'],
    [6, 6, 'B'],
    [5, 7, 'D'],
    [6, 7, 'D'],
  ],
  FULL: [
    [2, 4, 'B'],
    [9, 4, 'B'],
    [2, 5, 'B'],
    [3, 5, 'B'],
    [4, 5, 'B'],
    [5, 5, 'B'],
    [6, 5, 'B'],
    [7, 5, 'B'],
    [8, 5, 'B'],
    [9, 5, 'B'],
    [3, 6, 'B'],
    [4, 6, 'B'],
    [7, 6, 'B'],
    [8, 6, 'B'],
    [4, 7, 'D'],
    [5, 7, 'D'],
    [6, 7, 'D'],
    [7, 7, 'D'],
  ],
};

/** Barba no corpo 8 x 12: só cabe uma marca; bigode e cavanhaque viram o mesmo queixo e a cheia pega as laterais. */
const BEARD_8: Record<AvatarBeard, readonly BeardCell[]> = {
  NONE: [],
  MUSTACHE: [
    [3, 3, 'B'],
    [4, 3, 'B'],
  ],
  GOATEE: [
    [3, 3, 'D'],
    [4, 3, 'D'],
  ],
  MUSTACHE_GOATEE: [
    [3, 3, 'B'],
    [4, 3, 'B'],
  ],
  FULL: [
    [1, 2, 'B'],
    [6, 2, 'B'],
    [2, 3, 'B'],
    [3, 3, 'B'],
    [4, 3, 'B'],
    [5, 3, 'B'],
  ],
};

export type BeardGrid = 'head12' | 'body8';

/** Pinta a barba no mapa. `offsetX` recentra a cabeça de 12 colunas nas 16 do corpo grande. */
export function applyBeard(
  map: SpriteRows,
  beard: AvatarBeard,
  grid: BeardGrid,
  offsetX = 0,
): SpriteRows {
  const cells = (grid === 'head12' ? BEARD_12 : BEARD_8)[beard];
  if (cells.length === 0) return map;
  const rows = map.map((line) => [...line]);
  for (const [x, y, kind] of cells) {
    const row = rows[y];
    if (row && 'sK.hH'.includes(row[x + offsetX] ?? ' ')) row[x + offsetX] = kind;
  }
  return rows.map((row) => row.join(''));
}

type PatternId = 'SOLID' | 'VSTRIPES' | 'VSTRIPES3' | 'HOOPS' | 'HOOPS3' | 'BAND' | 'SASH' | 'TRIM';

/** Largura (em pixels) de cada listra em pé. */
const STRIPE_WIDTH = 2;

/**
 * Qual listra em pé cai na coluna `x`, contando a partir do centro da grade (largura par): a listra do meio pega as
 * duas colunas centrais e as outras têm `STRIPE_WIDTH` colunas, espelhadas. Assim as mangas saem simétricas (a
 * coluna `x` e a `width - 1 - x` têm a mesma cor) e todas as listras têm a mesma largura. Contar pela coluna
 * absoluta (`x % 2`) deixava um pixel de cor trocada num dos braços.
 */
function stripeFromCenter(x: number, width: number): number {
  const fromCenter = Math.abs(2 * x - (width - 1));
  return Math.floor((fromCenter + STRIPE_WIDTH) / (2 * STRIPE_WIDTH));
}

/** Padrão por (x, y) na área da camisa, devolve o índice da cor (0 a 2). `top` é a primeira linha de camisa. */
const PATTERNS: Record<PatternId, (x: number, y: number, top: number, width: number) => number> = {
  SOLID: () => 0,
  VSTRIPES: (x, _y, _top, width) => stripeFromCenter(x, width) % 2,
  VSTRIPES3: (x, _y, _top, width) => stripeFromCenter(x, width) % 3,
  HOOPS: (_x, y, top) => (y - top) % 2,
  HOOPS3: (_x, y, top) => (y - top) % 3,
  BAND: (_x, y, top) => (y === top + 2 ? 1 : y === top + 3 ? 2 : 0),
  SASH: (x, y, top, width) =>
    Math.abs(x - (y - top) - Math.floor(width / 2) + 3) <= 0.6 * Math.max(1, Math.round(width / 8))
      ? 1
      : 0,
  TRIM: (_x, y, top) => (y === top ? 1 : 0),
};

interface ShirtSpec {
  pattern: PatternId;
  /** Cores do padrão (`1`, `2`, `3`). */
  colors: readonly string[];
  /** Calção, que combina com a camisa (só no corpo inteiro). */
  shorts: string;
}

/** As 15 camisetas de cor (a `NEUTRAL` é a de hoje e não tem spec). Só cores e padrões: nada de escudo ou marca. */
const SHIRT_SPECS: Record<Exclude<AvatarShirt, 'NEUTRAL'>, ShirtSpec> = {
  RED_BLACK_HOOPS: { pattern: 'HOOPS', colors: ['#c8102e', '#111111'], shorts: '#ffffff' },
  BLACK_WHITE_STRIPES: { pattern: 'VSTRIPES', colors: ['#111111', '#ffffff'], shorts: '#111111' },
  GREEN: { pattern: 'SOLID', colors: ['#0f8a43'], shorts: '#ffffff' },
  WHITE: { pattern: 'SOLID', colors: ['#ffffff'], shorts: '#111111' },
  WHITE_RED_BLACK_BAND: {
    pattern: 'BAND',
    colors: ['#ffffff', '#d2001f', '#111111'],
    shorts: '#ffffff',
  },
  BLACK_WHITE_SASH: { pattern: 'SASH', colors: ['#111111', '#ffffff'], shorts: '#111111' },
  GRENA_GREEN_WHITE: {
    pattern: 'VSTRIPES3',
    colors: ['#8a1538', '#0f8a43', '#ffffff'],
    shorts: '#ffffff',
  },
  BLUE_BLACK_WHITE: {
    pattern: 'VSTRIPES3',
    colors: ['#0d80bf', '#111111', '#ffffff'],
    shorts: '#111111',
  },
  RED: { pattern: 'SOLID', colors: ['#d2001f'], shorts: '#ffffff' },
  BLUE: { pattern: 'SOLID', colors: ['#0a3fa8'], shorts: '#ffffff' },
  YELLOW_GREEN: { pattern: 'TRIM', colors: ['#ffd400', '#009c3b'], shorts: '#1b3fa0' },
  RED_WHITE_STRIPES: { pattern: 'VSTRIPES', colors: ['#d2001f', '#ffffff'], shorts: '#ffffff' },
  BLUE_WHITE_STRIPES: { pattern: 'VSTRIPES', colors: ['#0a3fa8', '#ffffff'], shorts: '#0a3fa8' },
  RED_BLUE_WHITE_HOOPS: {
    pattern: 'HOOPS3',
    colors: ['#d2001f', '#0a3fa8', '#ffffff'],
    shorts: '#0a3fa8',
  },
  GREEN_WHITE_STRIPES: { pattern: 'VSTRIPES', colors: ['#0f8a43', '#ffffff'], shorts: '#ffffff' },
};

/** Troca os pixels de camisa (`T`) pelo padrão da camiseta (`1`, `2`, `3`). A `NEUTRAL` deixa o mapa como está. */
export function applyShirt(map: SpriteRows, shirt: AvatarShirt): SpriteRows {
  if (shirt === 'NEUTRAL') return map;
  const pattern = PATTERNS[SHIRT_SPECS[shirt].pattern];
  const top = map.findIndex((line) => line.includes('T'));
  if (top < 0) return map;
  const width = map[0]!.length;
  return map.map((line, y) =>
    [...line].map((c, x) => (c === 'T' ? String(pattern(x, y, top, width) + 1) : c)).join(''),
  );
}

/**
 * Cores da camiseta pessoal: `1`, `2`, `3` do padrão e, no corpo inteiro, o calção (`k`) e a chuteira (`b`).
 * `null` na `NEUTRAL`: quem chama usa a paleta neutra de hoje.
 */
export function personalShirtPalette(
  shirt: AvatarShirt,
  body: boolean,
): Record<string, string> | null {
  if (shirt === 'NEUTRAL') return null;
  const { colors, shorts } = SHIRT_SPECS[shirt];
  const palette: Record<string, string> = {};
  colors.forEach((color, i) => (palette[String(i + 1)] = color));
  return body ? { ...palette, k: shorts, b: 'var(--color-track)' } : palette;
}

/**
 * O gorro de Papai Noel (edição de Natal, `lib/natal.ts`): a camada de acessório prevista na E2, sem coluna no banco.
 * Letras próprias, para não bater com as de nenhum mapa: `X` contorno, `A` vermelho, `a` sombra do vermelho e `Z`
 * pelúcia e pompom. Arte do protótipo `docs/design/prints/natal/prototipo/natal-inject.js` (opção A).
 */
export const HAT_PALETTE: Record<string, string> = {
  X: 'var(--color-outline)',
  A: 'var(--color-xmas-red)',
  a: 'var(--color-xmas-red-shadow)',
  Z: 'var(--color-snow)',
  // O gorro murcho do Estraga-Natal (o Perna de Pau do período): cinza, sem vermelho nem pompom. Os hex são os do
  // spec (o desenho é só deste vilão, não viram token): `M` copa (clara o bastante para se destacar do fundo escuro em escala
  // 2), `m` sombra, `N` faixa creme-suja (contrasta com o cabelo grisalho) e `Q` o remendo de 2 px.
  M: '#737a84',
  m: '#454a52',
  N: '#d8cdb0',
  Q: '#b07a35',
};

/**
 * Qual gorro: o de Papai Noel (`santa`, o de todo bonequinho no Natal) ou o murcho e remendado do Estraga-Natal
 * (`sad`). `true` é o de Papai Noel.
 */
export type HatKind = 'santa' | 'sad';

export function hatKindOf(hat: boolean | HatKind): HatKind | null {
  return hat === true ? 'santa' : hat === false ? null : hat;
}

/**
 * O gorro que um componente desenha: o `hat` pedido ou, sem ele, o do período (o de Papai Noel só no Natal).
 * `false` desliga (o editor do bonequinho).
 */
export function resolveHat(
  hat: boolean | HatKind | undefined,
  christmas: boolean,
): HatKind | false {
  return hatKindOf(hat ?? christmas) ?? false;
}

/** Onde o gorro vai: o rosto 12 x 12, o corpo grande 16 x 24, o corpo 8 x 12 e os ícones pixel de 12 x 12. */
export type HatGrid = 'face' | 'body-large' | 'sprite' | 'icon';

interface HatSpec {
  /** Largura da grade (outra largura não ganha gorro). */
  width: number;
  /** Colunas à esquerda do desenho (o corpo grande tem 2 de folga de cada lado da cabeça). */
  offsetX: number;
  /** Quantas linhas de cima o gorro troca por inteiro; a seguinte é só a faixa, por cima do que estava. */
  crown: number;
  /** A copa (as `crown` primeiras linhas) e a faixa (a última); `.` é vazio, e na faixa deixa passar o que estava. */
  rows: readonly string[];
}

const HAT_12 = ['...XXXXXXXZZ', '..XAAAAAAaZZ', '.XZZZZZZZZX.'] as const;

/** O murcho: contorno preto em volta da copa, remendo de 2 px e a ponta caída de 2 px pelo lado direito, sem pompom. */
const SAD_12 = ['...XXXXXXXX.', '..XMMMQQMmMM', '.XNNNNNNNNXM'] as const;

const HATS: Record<HatKind, Record<HatGrid, HatSpec>> = {
  santa: {
    face: { width: 12, offsetX: 0, crown: 2, rows: HAT_12 },
    'body-large': { width: 16, offsetX: 2, crown: 2, rows: HAT_12 },
    icon: { width: 12, offsetX: 0, crown: 2, rows: HAT_12 },
    sprite: { width: 8, offsetX: 0, crown: 1, rows: ['.AAAAAaZ', '.ZZZZZZ.'] },
  },
  sad: {
    face: { width: 12, offsetX: 0, crown: 2, rows: SAD_12 },
    'body-large': { width: 16, offsetX: 2, crown: 2, rows: SAD_12 },
    icon: { width: 12, offsetX: 0, crown: 2, rows: SAD_12 },
    sprite: { width: 8, offsetX: 0, crown: 1, rows: ['.XMQQMMM', '.NNNNNNM'] },
  },
};

/**
 * Põe o gorro no mapa: as linhas da copa trocam o que havia (o topo da cabeça some embaixo dele) e a faixa pinta por
 * cima da linha seguinte, mantendo o cabelo que escapa pelos lados. O resto do mapa não muda.
 */
export function applyHat(map: SpriteRows, grid: HatGrid, kind: HatKind = 'santa'): SpriteRows {
  const { width, offsetX, crown, rows } = HATS[kind][grid];
  if (map[0]?.length !== width) return map;
  return map.map((line, y) => {
    const hat = rows[y];
    if (hat === undefined) return line;
    return [...line]
      .map((c, x) => {
        const h = hat[x - offsetX] ?? '.';
        if (y < crown) return h;
        return h === '.' ? c : h;
      })
      .join('');
  });
}

/**
 * O duende rabugento (edição de Natal): o bonequinho do Estraga-Natal, o Perna de Pau do período, no resultado e na
 * abertura do presente. Desenho nosso (`docs/design/prints/natal/prototipo/gen-duende.mjs`, opção A do dono): pele
 * verde, orelhas pontudas nas colunas da borda, sobrancelha fechada que desce no meio, olhos vermelhos, boca
 * emburrada e sombra nas bochechas; no corpo grande, braços cruzados. Sem pelo, focinho, sorriso nem gorro vermelho.
 * Letras do mapa: `s` pele e `S` sombra dela (verdes na paleta do duende), `e` olho vermelho, `K` contorno.
 */
export const VILLAIN_PALETTE: Record<string, string> = {
  s: '#5fa040',
  S: '#3d7a2a',
  e: '#ff3b3b',
};

export type VillainGrid = 'face' | 'body-large' | 'sprite';

/** A cabeça 12 x 12 do duende: coluna, linha e letra (a partir da coluna 0 da cabeça). */
const GOBLIN_HEAD: readonly (readonly [number, number, string])[] = [
  // orelhas pontudas, nas colunas da borda
  [0, 2, 'K'],
  [0, 3, 's'],
  [0, 4, 'S'],
  [11, 2, 'K'],
  [11, 3, 's'],
  [11, 4, 'S'],
  // sobrancelha fechada (uma barra só, mais baixa no meio)
  [3, 3, 'K'],
  [4, 3, 'K'],
  [5, 4, 'K'],
  [6, 4, 'K'],
  [7, 3, 'K'],
  [8, 3, 'K'],
  // olhos vermelhos
  [4, 4, 'e'],
  [7, 4, 'e'],
  // boca emburrada (cantos para baixo)
  [5, 6, 'K'],
  [6, 6, 'K'],
  [4, 7, 'K'],
  [7, 7, 'K'],
  // sombra embaixo das bochechas
  [2, 5, 'S'],
  [9, 5, 'S'],
];

/** O corpo 8 x 12: orelhas, olhos vermelhos e a sobrancelha. */
const GOBLIN_SPRITE: readonly (readonly [number, number, string])[] = [
  [0, 2, 's'],
  [7, 2, 's'],
  [0, 1, 'K'],
  [7, 1, 'K'],
  [2, 2, 'e'],
  [5, 2, 'e'],
  [3, 3, 'K'],
  [4, 3, 'K'],
];

/** Os braços cruzados no peito (linhas 13 e 14 do corpo grande), com a camisa (`T`) em volta. */
const CROSSED_ARMS = ['KTTKKssssssKKTTK', 'KTTKsSSSSSSsKTTK'] as const;

/**
 * Faz o bonequinho virar o duende: as marcas da cabeça (e os braços cruzados, no corpo grande) por cima do mapa, antes
 * da camiseta e do gorro. Quem chama tira a barba (o duende não tem).
 */
export function applyVillain(map: SpriteRows, grid: VillainGrid): SpriteRows {
  const rows = map.map((line) => [...line]);
  const put = (cells: readonly (readonly [number, number, string])[], ox: number) => {
    for (const [x, y, c] of cells) {
      const row = rows[y];
      if (row && row[x + ox] !== undefined) row[x + ox] = c;
    }
  };
  if (grid === 'sprite') put(GOBLIN_SPRITE, 0);
  else {
    put(GOBLIN_HEAD, grid === 'body-large' ? 2 : 0);
    if (grid === 'body-large') {
      CROSSED_ARMS.forEach((line, i) => {
        if (rows[13 + i]) rows[13 + i] = [...line];
      });
    }
  }
  return rows.map((row) => row.join(''));
}
