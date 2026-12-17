// Protótipo da arte (Portão 1 da fatia natal): gorro de Natal sobre os mapas do boneco. Base: bonecos-v1-2/prototipo/gen.mjs.
import { writeFileSync } from 'node:fs';

export const C = {
  bg: '#0d2717',
  surface: '#143521',
  s3: '#1e472e',
  strong: '#77a285',
  track: '#09190f',
  text: '#f3ead3',
  muted: '#cfcab5',
  outline: '#000',
};
export const SKIN = {
  LIGHT: '#fbe0cc',
  FAIR: '#f0c09a',
  TAN: '#d9a07a',
  BROWN: '#a9704c',
  DARK: '#6f4529',
};
export const HAIR = {
  BLACK: ['#2a2420', '#120e0c'],
  BROWN: ['#6a3f22', '#43260f'],
  BLOND: ['#f2b705', '#c07a00'],
  RED: ['#e8501a', '#a62d0b'],
  GRAY: ['#8896a6', '#566474'],
};

export const FACE_TOP = {
  BALD: [
    '............',
    '...KKKKKK...',
    '..KssssssK..',
    '.KssssssssK.',
    '.KssKssKssK.',
    '.KssssssssK.',
    '..KssssssK..',
  ],
  SHORT: [
    '............',
    '...KKKKKK...',
    '..KhhhhhhK..',
    '.KhhsssshhK.',
    '.KhsKssKshK.',
    '.KssssssssK.',
    '..KssssssK..',
  ],
  CURLY: [
    '..KK.KK.KK..',
    '.KhhKhhKhhK.',
    'KhhhhhhhhhhK',
    'KhhhsssshhhK',
    'KhhsKssKshhK',
    '.KssssssssK.',
    '..KssssssK..',
  ],
  AFRO: [
    '...KKKKKK...',
    '..KhhhhhhK..',
    '.KhhhhhhhhK.',
    'KhhhhhhhhhhK',
    'KhhsKssKshhK',
    '.KhsssssshK.',
    '..KssssssK..',
  ],
  LONG: [
    '............',
    '...KKKKKK...',
    '..KhhhhhhK..',
    '.KhhhhhhhhK.',
    '.KhsKssKshK.',
    '.KhsssssshK.',
    '.KhKssssKhK.',
  ],
  MOHAWK: [
    '....KhhK....',
    '...KshhsK...',
    '..KsshhssK..',
    '.KssshhsssK.',
    '.KssKssKssK.',
    '.KssssssssK.',
    '..KssssssK..',
  ],
};
export const FACE_BOTTOM = [
  '....KKKK....',
  '..KTTssTTK..',
  '.KTTTTTTTTK.',
  'KTTTTTTTTTTK',
  'TTTTTTTTTTTT',
];
export const FACE_BOTTOM_LONG = [
  '.KhhKKKKhhK.',
  'KhKTTssTTKhK',
  '.KhTTTTTThK.',
  'KTTTTTTTTTTK',
  'TTTTTTTTTTTT',
];
export const SPRITE_HEAD = {
  BALD: ['..ssss..', '.ssssss.', '.sesses.', '...ss...', '.TTTTTT.'],
  SHORT: ['..hhhh..', '.hssssh.', '.sesses.', '...ss...', '.TTTTTT.'],
  CURLY: ['.h.hh.h.', '.hhhhhh.', 'hsessesh', '...ss...', '.TTTTTT.'],
  AFRO: ['.hhhhhh.', 'hhhhhhhh', 'hsessesh', '...ss...', '.TTTTTT.'],
  LONG: ['..hhhh..', '.hhhhhh.', 'hsessesh', 'h..ss..h', 'hTTTTTTh'],
  MOHAWK: ['...hh...', '.sshhss.', '.sesses.', '...ss...', '.TTTTTT.'],
};
export const SPRITE_BODY = [
  'sTTTTTTs',
  'sTTTTTTs',
  '..TTTT..',
  '..kkkk..',
  '..s..s..',
  '..s..s..',
  '.bb..bb.',
];
export const pad = (r) => `..${r}..`;
export const TORSO = ['......KssK......', '....KTTssTTK....', '..KKTTTTTTTTKK..', '.KTTTTTTTTTTTTK.'];
export const TORSO_LONG = ['...KhhKssKhhK...', '..KhhKTssTKhhK..', '.KhhKTTTTTTKhhK.', 'KhhKTTTTTTTTKhhK'];
export const BELOW = [
  'KTTKTTTTTTTTKTTK',
  'KssKTTTTTTTTKssK',
  'KssKTTTTTTTTKssK',
  '.KKKTTTTTTTTKKK.',
  '...KTTTTTTTTK...',
  '...KkkkkkkkkK...',
  '...KkkkkkkkkK...',
  '...KkkkKKkkkK...',
  '...KsssKKsssK...',
  '...KsssKKsssK...',
  '...KsssKKsssK...',
  '..KbbbbKKbbbbK..',
];

export const shade = (m) =>
  m.map((l, y) =>
    [...l].map((c, x) => (c === 'h' && !['h', 'H'].includes(m[y + 1]?.[x]) ? 'H' : c)).join(''),
  );

// Barba em coordenadas da cabeça 12x12 (linhas 0-7). `B` = cor do cabelo, `D` = sombra. Só pinta pele (s) ou contorno do queixo (K na linha 7).
export const BEARD_12 = {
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
// 8x12: só cabe uma marca; bigode e cavanhaque viram o mesmo queixo, a cheia pega as laterais.
export const BEARD_8 = {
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
export function applyBeard(map, cells, ox) {
  const m = map.map((l) => [...l]);
  for (const [x, y, k] of cells) {
    const c = m[y]?.[x + ox];
    if (c === 's' || c === 'K' || c === '.' || c === 'h' || c === 'H') m[y][x + ox] = k;
  }
  return m.map((l) => l.join(''));
}

// Camisetas: padrão por (x, y) relativo à área da camisa → índice da cor.
export const PAT = {
  SOLID: () => 0,
  VSTRIPES: (x) => x % 2,
  VSTRIPES3: (x) => x % 3,
  HOOPS: (x, y) => y % 2,
  HOOPS3: (x, y) => y % 3,
  BAND: (x, y, top) => (y === top + 2 ? 1 : y === top + 3 ? 2 : 0),
  SASH: (x, y, top, w) =>
    Math.abs(x - (y - top) - Math.floor(w / 2) + 3) <= 0.6 * Math.max(1, Math.round(w / 8)) ? 1 : 0,
  TRIM: (x, y, top) => (y === top ? 1 : 0),
  HALF: (x, y, top, w) => (x < w / 2 ? 0 : 1),
};
export const SHIRTS = [
  ['NEUTRAL', 'Lisa (padrão de hoje)', 'SOLID', null, null, '—'],
  [
    'RED_BLACK_HOOPS',
    'Listras deitadas vermelho e preto',
    'HOOPS',
    ['#c8102e', '#111111'],
    '#ffffff',
    'Flamengo, Sport, Vitória',
  ],
  [
    'BLACK_WHITE_STRIPES',
    'Listrada preto e branco',
    'VSTRIPES',
    ['#111111', '#ffffff'],
    '#111111',
    'Botafogo, Atlético-MG, Ceará',
  ],
  ['GREEN', 'Verde', 'SOLID', ['#0f8a43'], '#ffffff', 'Palmeiras, Goiás, Chape'],
  ['WHITE', 'Branca', 'SOLID', ['#ffffff'], '#111111', 'Corinthians, Santos'],
  [
    'WHITE_RED_BLACK_BAND',
    'Branca com faixa vermelha e preta',
    'BAND',
    ['#ffffff', '#d2001f', '#111111'],
    '#ffffff',
    'São Paulo',
  ],
  [
    'BLACK_WHITE_SASH',
    'Preta com faixa diagonal branca',
    'SASH',
    ['#111111', '#ffffff'],
    '#111111',
    'Vasco',
  ],
  [
    'GRENA_GREEN_WHITE',
    'Listrada grená, verde e branco',
    'VSTRIPES3',
    ['#8a1538', '#0f8a43', '#ffffff'],
    '#ffffff',
    'Fluminense',
  ],
  [
    'BLUE_BLACK_WHITE',
    'Listrada azul, preto e branco',
    'VSTRIPES3',
    ['#0d80bf', '#111111', '#ffffff'],
    '#111111',
    'Grêmio',
  ],
  ['RED', 'Vermelha', 'SOLID', ['#d2001f'], '#ffffff', 'Internacional'],
  ['BLUE', 'Azul', 'SOLID', ['#0a3fa8'], '#ffffff', 'Cruzeiro'],
  ['YELLOW_GREEN', 'Amarela com gola verde', 'TRIM', ['#ffd400', '#009c3b'], '#1b3fa0', 'Seleção'],
  [
    'RED_WHITE_STRIPES',
    'Listrada vermelho e branco',
    'VSTRIPES',
    ['#d2001f', '#ffffff'],
    '#ffffff',
    'Náutico, Bangu',
  ],
  [
    'BLUE_WHITE_STRIPES',
    'Listrada azul e branco',
    'VSTRIPES',
    ['#0a3fa8', '#ffffff'],
    '#0a3fa8',
    'Paysandu, Avaí',
  ],
  [
    'RED_BLUE_WHITE_HOOPS',
    'Tricolor vermelho, azul e branco',
    'HOOPS3',
    ['#d2001f', '#0a3fa8', '#ffffff'],
    '#0a3fa8',
    'Fortaleza, Bahia',
  ],
  [
    'GREEN_WHITE_STRIPES',
    'Listrada verde e branco',
    'VSTRIPES',
    ['#0f8a43', '#ffffff'],
    '#ffffff',
    'Juventude, Coritiba',
  ],
];
export function applyShirt(map, shirt) {
  if (!shirt || shirt[0] === 'NEUTRAL') return map;
  const rows = map
    .map((l, y) => ({
      y,
      xs: [...l].flatMap((c, x) => (c === 'T' ? [x] : [])),
    }))
    .filter((r) => r.xs.length);
  const top = rows[0].y;
  const w = map[0].length;
  return map.map((l, y) =>
    [...l].map((c, x) => (c === 'T' ? '123'[PAT[shirt[2]](x, y, top, w)] : c)).join(''),
  );
}
export function palette(avatar, shirt, kind) {
  const [h, hs] = HAIR[avatar.hairColor];
  const p = {
    s: SKIN[avatar.skin],
    h,
    H: hs,
    B: h,
    D: hs,
    K: C.outline,
    e: C.outline,
  };
  if (!shirt || shirt[0] === 'NEUTRAL')
    Object.assign(p, kind === 'face' ? { T: C.s3 } : { T: C.muted, k: C.track, b: C.track });
  else
    Object.assign(p, {
      1: shirt[3][0],
      2: shirt[3][1],
      3: shirt[3][2],
      k: shirt[4],
      b: C.track,
    });
  return p;
}
export function svg(map, pal, scale) {
  const H = map.length,
    W = map[0].length;
  let d = '';
  map.forEach((l, y) =>
    [...l].forEach((c, x) => {
      if (pal[c]) d += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`;
    }),
  );
  return `<svg width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${d}</svg>`;
}
export function face(a, shirt, scale = 3) {
  let m = [...FACE_TOP[a.hair], ...(a.hair === 'LONG' ? FACE_BOTTOM_LONG : FACE_BOTTOM)];
  m = applyShirt(applyBeard(shade(m), BEARD_12[a.beard], 0), shirt);
  return `<span class="disc s${scale}">${svg(m, palette(a, shirt, 'face'), scale)}</span>`;
}
export function large(a, shirt, scale = 4) {
  const long = a.hair === 'LONG';
  let m = shade([
    ...FACE_TOP[a.hair].map(pad),
    pad(long ? '.KhhKKKKhhK.' : '....KKKK....'),
    ...(long ? TORSO_LONG : TORSO),
    ...BELOW,
  ]);
  m = applyShirt(applyBeard(m, BEARD_12[a.beard], 2), shirt);
  return svg(m, palette(a, shirt, 'body'), scale);
}
export function small(a, shirt, scale = 3) {
  let m = shade([...SPRITE_HEAD[a.hair], ...SPRITE_BODY]);
  m = applyShirt(applyBeard(m, BEARD_8[a.beard], 0), shirt);
  return svg(m, palette(a, shirt, 'body'), scale);
}

