// Desenho do gorro sobre os mapas do boneco (usado por gen.mjs e gen-tema.mjs).
import {
  BEARD_12,
  BEARD_8,
  BELOW,
  C,
  FACE_BOTTOM,
  FACE_BOTTOM_LONG,
  FACE_TOP,
  HAIR,
  SHIRTS,
  SKIN,
  SPRITE_BODY,
  SPRITE_HEAD,
  TORSO,
  TORSO_LONG,
  applyBeard,
  applyShirt,
  pad,
  palette,
  shade,
  svg,
} from './base.mjs';

// Gorro: `R` vermelho, `r` sombra do vermelho, `W` pelúcia branca, `w` pompom, `K` contorno.
export const RED = '#d2001f';
export const RED_SHADE = '#8f0016';
export const FUR = '#ffffff';
export const FUR_SHADE = '#cfcab5';
export const HAT_PAL = { R: RED, r: RED_SHADE, W: FUR, w: FUR, V: FUR_SHADE };

// A) Gorro dentro do desenho: troca as 3 primeiras linhas da cabeça 12x12 (as linhas 0 e 1 inteiras; na 2 só a
// faixa, então o cabelo volumoso escapa pelos lados). Nenhum tamanho muda.
export const HAT_12 = ['...KKKKKKKww', '..KRRRRRRrww', '.KWWWWWWWWK.'];
// 8x12: cabe a copa e a faixa (o cabelo comprido, o cacheado e o black power ainda aparecem do lado do olho).
export const HAT_8 = ['.RRRRRrw', '.WWWWWW.'];
// B) Gorro alto: a ponta cai para o lado e sai por cima do círculo (só no avatar redondo, que tem folga em cima).
export const HAT_TALL = [
  '.........ww.',
  '.......KKww.',
  '.....KKRrK..',
  '....KRRRrK..',
  '...KRRRRRrK.',
  '.KWWWWWWWWK.',
];

export function overlay(map, hat, ox = 0, fullRows = hat.length - 1) {
  const m = map.map((l) => [...l]);
  hat.forEach((row, y) => {
    if (y < fullRows) for (let x = 0; x < row.length; x++) m[y][x + ox] = '.';
    [...row].forEach((c, x) => {
      if (c !== '.') m[y][x + ox] = c;
    });
  });
  return m.map((l) => l.join(''));
}

export const withHat = (p) => ({ ...p, ...HAT_PAL });

export function faceMap(a, shirt) {
  const m = shade([...FACE_TOP[a.hair], ...(a.hair === 'LONG' ? FACE_BOTTOM_LONG : FACE_BOTTOM)]);
  return applyShirt(applyBeard(m, BEARD_12[a.beard], 0), shirt);
}

/** Avatar redondo (32/40/56). hat: null | 'A' | 'B'. */
export function disc(a, shirt, scale, hat, ring, gap = C.bg) {
  const size = { 2: 32, 3: 40, 4: 56 }[scale];
  let m = faceMap(a, shirt);
  if (hat) m = overlay(m, HAT_12);
  const pal = palette(a, shirt, 'face');
  const face = svg(m, hat ? withHat(pal) : pal, scale);
  let tall = '';
  if (hat === 'B') {
    // a ponta: as 5 linhas de cima do gorro alto, por cima do círculo (só a parte acima da faixa)
    const top = size - 12 * scale - 3 * scale;
    tall = `<span style="position:absolute;left:${(size - 12 * scale) / 2}px;top:${top}px">${svg(
      HAT_TALL.slice(0, 5),
      HAT_PAL,
      scale,
    )}</span>`;
  }
  const ringCss = ring
    ? `box-shadow:0 0 0 2px ${gap},0 0 0 4px ${ring === 'white' ? '#fff' : '#000'}${ring === 'black' ? ',0 0 0 5px rgb(255 255 255 / 35%)' : ''};`
    : '';
  return `<span class="dw" style="width:${size}px;height:${size}px"><span class="disc" style="width:${size}px;height:${size}px;${ringCss}">${face}</span>${tall}</span>`;
}

export function large(a, shirt, scale, hat) {
  const long = a.hair === 'LONG';
  let m = shade([
    ...FACE_TOP[a.hair].map(pad),
    pad(long ? '.KhhKKKKhhK.' : '....KKKK....'),
    ...(long ? TORSO_LONG : TORSO),
    ...BELOW,
  ]);
  m = applyShirt(applyBeard(m, BEARD_12[a.beard], 2), shirt);
  if (hat) m = overlay(m, HAT_12, 2);
  const pal = palette(a, shirt, 'body');
  return svg(m, hat ? withHat(pal) : pal, scale);
}

export function small(a, shirt, scale, hat) {
  let m = shade([...SPRITE_HEAD[a.hair], ...SPRITE_BODY]);
  m = applyShirt(applyBeard(m, BEARD_8[a.beard], 0), shirt);
  if (hat) m = overlay(m, HAT_8, 0, 1);
  const pal = palette(a, shirt, 'body');
  return svg(m, hat ? withHat(pal) : pal, scale);
}

