import { POST_REACTIONS } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import { AVATAR_BEARDS, AVATAR_HAIRS, DEFAULT_AVATAR } from '../../lib/avatar';
import { PIXEL_ICON_NAMES, pixelIconRows } from '../../features/ranking/record-icon-grids';
import { applyHat, HAT_PALETTE } from './pixel-avatar-parts';
import { bodyLargeMap } from './pixel-body-large-maps';
import { faceMap } from './pixel-face-maps';
import {
  playerSpriteMap,
  REACTION_SPRITE_SIZE,
  REACTION_SPRITES,
  reactionSpriteMap,
  type SpriteMap,
} from './pixel-sprite-maps';

/**
 * O gorro (opção A do Portão 1). Letras: `X` contorno, `A` vermelho, `a` sombra do vermelho, `Z` pelúcia e pompom.
 * No spec: `...KKKKKKKww`, `..KRRRRRRrww` e a faixa `.KWWWWWWWWK.` (o `.` da faixa deixa passar o que estava embaixo).
 */
const HAT_12 = ['...XXXXXXXZZ', '..XAAAAAAaZZ', '.XZZZZZZZZX.'] as const;
/** Corpo 8 x 12: linha 0 `.RRRRRrw`, linha 1 `.WWWWWW.`. */
const HAT_8 = ['.AAAAAaZ', '.ZZZZZZ.'] as const;

/** A linha da faixa com o gorro por cima: onde o gorro é `.`, fica o que já estava. */
function overlay(plain: string, hat: string, offset = 0): string {
  return [...plain]
    .map((c, x) => (hat[x - offset] && hat[x - offset] !== '.' ? hat[x - offset] : c))
    .join('');
}

const avatars = AVATAR_HAIRS.flatMap((hair) =>
  AVATAR_BEARDS.map((beard) => ({
    name: `${hair} + ${beard}`,
    avatar: { ...DEFAULT_AVATAR, hair, beard },
  })),
);

describe('C5: gorro no rosto 12 x 12', () => {
  it.each(avatars)(
    '$name: linhas 0 e 1 só têm o gorro, a 2 tem a faixa, abaixo é igual',
    ({ avatar }) => {
      const plain = faceMap(avatar, null, false);
      const hat = faceMap(avatar, null, true);
      expect(hat).toHaveLength(12);
      expect(hat[0]).toBe(HAT_12[0]);
      expect(hat[1]).toBe(HAT_12[1]);
      expect(hat[2]).toBe(overlay(plain[2]!, HAT_12[2]));
      expect(hat.slice(3)).toEqual(plain.slice(3));
    },
  );

  it('o cabelo que escapa pelos lados da faixa continua (cacheado)', () => {
    const hat = faceMap({ ...DEFAULT_AVATAR, hair: 'CURLY' }, null, true);
    expect(hat[2]).toBe('KXZZZZZZZZXK');
  });
});

describe('C6: gorro no corpo grande 16 x 24', () => {
  it.each(avatars)('$name: o mesmo gorro, deslocado 2 colunas; o corpo é igual', ({ avatar }) => {
    const plain = bodyLargeMap(avatar, null, false);
    const hat = bodyLargeMap(avatar, null, true);
    expect(hat).toHaveLength(24);
    expect(hat[0]).toBe(`..${HAT_12[0]}..`);
    expect(hat[1]).toBe(`..${HAT_12[1]}..`);
    expect(hat[2]).toBe(overlay(plain[2]!, HAT_12[2], 2));
    expect(hat.slice(3)).toEqual(plain.slice(3));
    expect(hat.every((row) => row.length === 16)).toBe(true);
  });
});

describe('C7: gorro no corpo 8 x 12', () => {
  it.each(avatars)('$name: linha 0 é a copa, a 1 a faixa; o resto é igual', ({ avatar }) => {
    const plain = playerSpriteMap(avatar, null, false);
    const hat = playerSpriteMap(avatar, null, true);
    expect(hat).toHaveLength(12);
    expect(hat[0]).toBe(HAT_8[0]);
    expect(hat[1]).toBe(overlay(plain[1]!, HAT_8[1]));
    expect(hat.slice(2)).toEqual(plain.slice(2));
  });

  it('o cabelo volumoso escapa pelos lados da faixa (black power)', () => {
    const hat = playerSpriteMap({ ...DEFAULT_AVATAR, hair: 'AFRO' }, null, true);
    expect(hat[1]).toBe('hZZZZZZh');
  });
});

describe('C8: sem gorro, os mapas são os de hoje', () => {
  const letters = new Set(Object.keys(HAT_PALETTE));

  it.each(avatars)('$name: o padrão é sem gorro e não tem letra de gorro', ({ avatar }) => {
    for (const map of [faceMap(avatar), bodyLargeMap(avatar), playerSpriteMap(avatar)]) {
      expect(
        map
          .join('')
          .split('')
          .some((c) => letters.has(c)),
      ).toBe(false);
    }
    expect(faceMap(avatar)).toEqual(faceMap(avatar, null, false));
    expect(bodyLargeMap(avatar)).toEqual(bodyLargeMap(avatar, null, false));
    expect(playerSpriteMap(avatar)).toEqual(playerSpriteMap(avatar, null, false));
  });

  it('o gorro usa tokens do desenho e o contorno preto do app', () => {
    expect(HAT_PALETTE).toMatchObject({
      X: 'var(--color-outline)',
      A: 'var(--color-xmas-red)',
      a: 'var(--color-xmas-red-shadow)',
      Z: 'var(--color-snow)',
    });
  });
});

describe('C17: gorro nos ícones pixel de 12 x 12', () => {
  const twelve = POST_REACTIONS.filter(
    (r) => REACTION_SPRITES[r][0]!.length === REACTION_SPRITE_SIZE,
  );

  it('as reações da grade 12 x 12 são as cinco menos o OSS!, que é uma figurinha de texto mais larga', () => {
    expect(twelve).toEqual(['BALL', 'CATFISH', 'YELLOW_CARD', 'POPCORN']);
  });

  it.each(twelve)('%s: linhas 0 e 1 só o gorro, faixa na linha 2, abaixo igual', (reaction) => {
    const plain = reactionSpriteMap(reaction);
    const hat = reactionSpriteMap(reaction, true);
    expect(hat).toHaveLength(REACTION_SPRITE_SIZE);
    expect(hat[0]).toBe(HAT_12[0]);
    expect(hat[1]).toBe(HAT_12[1]);
    expect(hat[2]).toBe(overlay(plain[2]!, HAT_12[2]));
    expect(hat.slice(3)).toEqual(plain.slice(3));
  });

  it('o OSS! (21 colunas) não ganha gorro', () => {
    expect(reactionSpriteMap('OSS', true)).toEqual(reactionSpriteMap('OSS'));
  });

  it.each(PIXEL_ICON_NAMES)(
    'selo de recorde %s: o mesmo gorro, e sem gorro é a grade de hoje',
    (name) => {
      const plain = pixelIconRows(name);
      const hat = pixelIconRows(name, true);
      expect(plain.every((row) => row.length === 12 && !/[XAaZ]/.test(row))).toBe(true);
      expect(hat[0]).toBe(HAT_12[0]);
      expect(hat[1]).toBe(HAT_12[1]);
      expect(hat[2]).toBe(overlay(plain[2]!, HAT_12[2]));
      expect(hat.slice(3)).toEqual(plain.slice(3));
    },
  );

  it('applyHat não mexe numa grade de outra largura', () => {
    const wide: SpriteMap = Array.from({ length: 12 }, () => '#'.repeat(21));
    expect(applyHat(wide, 'icon')).toEqual(wide);
  });
});

/**
 * O gorro murcho e remendado do Estraga-Natal (o Perna de Pau do período): um desenho nosso, sem pompom. Letras:
 * `X` contorno, `M` copa cinza-chumbo, `m` sombra, `N` faixa cinza-suja e `Q` o remendo marrom de 1 px; a ponta cai
 * pelo lado direito.
 */
const SAD_12 = ['...XXXXXXXX.', '..XMMMQQMmMM', '.XNNNNNNNNXM'] as const;
const SAD_8 = ['.XMQQMMM', '.NNNNNNM'] as const;

describe('C24: gorro murcho do Estraga-Natal', () => {
  it.each(avatars)('$name: rosto 12 x 12 com o gorro murcho e o resto igual', ({ avatar }) => {
    const plain = faceMap(avatar, null, false);
    const sad = faceMap(avatar, null, 'sad');
    expect(sad[0]).toBe(SAD_12[0]);
    expect(sad[1]).toBe(SAD_12[1]);
    expect(sad[2]).toBe(overlay(plain[2]!, SAD_12[2]));
    expect(sad.slice(3)).toEqual(plain.slice(3));
  });

  it.each(avatars)('$name: corpo grande, deslocado 2 colunas', ({ avatar }) => {
    const plain = bodyLargeMap(avatar, null, false);
    const sad = bodyLargeMap(avatar, null, 'sad');
    expect(sad[0]).toBe(`..${SAD_12[0]}..`);
    expect(sad[1]).toBe(`..${SAD_12[1]}..`);
    expect(sad[2]).toBe(overlay(plain[2]!, SAD_12[2], 2));
    expect(sad.slice(3)).toEqual(plain.slice(3));
  });

  it.each(avatars)('$name: corpo 8 x 12', ({ avatar }) => {
    const plain = playerSpriteMap(avatar, null, false);
    const sad = playerSpriteMap(avatar, null, 'sad');
    expect(sad[0]).toBe(SAD_8[0]);
    expect(sad[1]).toBe(overlay(plain[1]!, SAD_8[1]));
    expect(sad.slice(2)).toEqual(plain.slice(2));
  });

  it('não tem pompom nem vermelho de Natal: copa cinza com contorno preto, remendo de 2 px e ponta caída de 2 px', () => {
    const sad = faceMap(DEFAULT_AVATAR, null, 'sad').slice(0, 3);
    expect(sad.join('')).not.toMatch(/[AaZ]/);
    expect(sad.join('').match(/Q/g)).toHaveLength(2);
    // contorno preto em volta da copa (como o gorro vermelho): em cima e nas pontas da faixa
    expect(sad[0]).toMatch(/^\.\.\.X{8}\.$/);
    expect(sad[2]![1]).toBe('X');
    expect(sad[2]![10]).toBe('X');
    // a ponta cai pelo lado direito, 2 px para baixo da copa (linhas 1 e 2 na coluna 11)
    expect([sad[1]![11], sad[2]![11]]).toEqual(['M', 'M']);
  });

  it('é legível em escala pequena: a copa se destaca do fundo escuro e a faixa do cabelo grisalho', () => {
    const lum = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
    };
    const contrast = (a: string, b: string) => {
      const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi! + 0.05) / (lo! + 0.05);
    };
    const HAIR_GRAY = '#8896a6';
    const CARD_BG = '#1a3f29';
    expect(contrast(HAT_PALETTE.M!, CARD_BG)).toBeGreaterThan(2.7);
    expect(contrast(HAT_PALETTE.N!, HAIR_GRAY)).toBeGreaterThan(1.7);
    expect(contrast(HAT_PALETTE.N!, '#111111')).toBeGreaterThan(8);
    expect(HAT_PALETTE.M).toBe('#737a84');
    expect(HAT_PALETTE.m).toBe('#454a52');
    expect(HAT_PALETTE.N).toBe('#d8cdb0');
    expect(HAT_PALETTE.Q).toBe('#b07a35');
  });

  it('hat: true é o gorro de Papai Noel de sempre', () => {
    expect(faceMap(DEFAULT_AVATAR, null, true)).toEqual(faceMap(DEFAULT_AVATAR, null, 'santa'));
  });
});
