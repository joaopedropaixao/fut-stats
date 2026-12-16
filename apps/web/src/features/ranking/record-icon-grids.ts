import { applyHat } from '../../components/ui/pixel-avatar-parts';

/** Ícones em pixel art (grade 12 x 12; `#` aceso) dos três recordes que dão selo. A cor vem de `text-*`. */
const GRIDS = {
  // Artilheiro: a chuteira de ouro, com a faísca no alto (como a Bola de Ouro) e as travas embaixo
  boot: [
    '.........#..',
    '.####...###.',
    '.####....#..',
    '.####.......',
    '.#####......',
    '.#.#####....',
    '.##.#######.',
    '.##########.',
    '.##########.',
    '############',
    '.#.#..#..#..',
    '............',
  ],
  // Garçom: a cartola de mágico, com a faixa e uma faísca (tirar coelho da cartola é o passe)
  hat: [
    '..........#.',
    '.........###',
    '...######.#.',
    '...######...',
    '...######...',
    '...######...',
    '...#....#...',
    '...######...',
    '.##########.',
    '############',
    '............',
    '............',
  ],

  // Paredão: o muro de tijolos
  wall: [
    '############',
    '#....#.....#',
    '#....#.....#',
    '############',
    '#.#......#.#',
    '#.#......#.#',
    '############',
    '#....#.....#',
    '#....#.....#',
    '############',
    '............',
    '............',
  ],
} as const;

export type PixelIconName = keyof typeof GRIDS;

export const PIXEL_ICON_NAMES = Object.keys(GRIDS) as PixelIconName[];

/** A grade do ícone (`#` aceso); com `hat`, o gorro de Natal por cima (linhas 0 e 1 do gorro, faixa na 2). */
export function pixelIconRows(name: PixelIconName, hat = false): readonly string[] {
  const rows = GRIDS[name];
  return hat ? applyHat(rows, 'icon') : rows;
}
