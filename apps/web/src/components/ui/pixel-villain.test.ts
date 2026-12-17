import { describe, expect, it } from 'vitest';
import { AVATAR_BEARDS, AVATAR_HAIRS, DEFAULT_AVATAR, type AvatarShirt } from '../../lib/avatar';
import { VILLAIN_PALETTE } from './pixel-avatar-parts';
import { bodyLargeMap } from './pixel-body-large-maps';
import { faceMap } from './pixel-face-maps';
import { playerSpriteMap } from './pixel-sprite-maps';

/**
 * O duende rabugento (dono, 16 dez 2026, opção A): o bonequinho do Estraga-Natal (o Perna de Pau do período) no
 * resultado e na abertura do presente. Desenho nosso, de `docs/design/prints/natal/prototipo/gen-duende.mjs`:
 * pele verde, orelhas pontudas, sobrancelha fechada, olhos vermelhos, boca emburrada, braços cruzados no corpo grande.
 * Fica o cabelo do jogador e o gorro murcho; a barba sai; a camiseta segue a de hoje. Desligado por padrão.
 */

/** As células da cabeça 12 x 12 (coluna, linha, letra), a partir da coluna `ox`. */
const HEAD_CELLS: readonly [number, number, string][] = [
  [0, 2, 'K'],
  [0, 3, 's'],
  [0, 4, 'S'],
  [11, 2, 'K'],
  [11, 3, 's'],
  [11, 4, 'S'],
  [3, 3, 'K'],
  [4, 3, 'K'],
  [5, 4, 'K'],
  [6, 4, 'K'],
  [7, 3, 'K'],
  [8, 3, 'K'],
  [4, 4, 'e'],
  [7, 4, 'e'],
  [5, 6, 'K'],
  [6, 6, 'K'],
  [4, 7, 'K'],
  [7, 7, 'K'],
  [2, 5, 'S'],
  [9, 5, 'S'],
];

const SPRITE_CELLS: readonly [number, number, string][] = [
  [0, 2, 's'],
  [7, 2, 's'],
  [0, 1, 'K'],
  [7, 1, 'K'],
  [2, 2, 'e'],
  [5, 2, 'e'],
  [3, 3, 'K'],
  [4, 3, 'K'],
];

const CROSSED = ['KTTKKssssssKKTTK', 'KTTKsSSSSSSsKTTK'] as const;

/** As linhas que o duende mexe e o que elas eram: compara as demais, que têm de ficar iguais. */
function diffRows(plain: readonly string[], villain: readonly string[]): number[] {
  return plain.flatMap((row, y) => (row === villain[y] ? [] : [y]));
}

const hairs = AVATAR_HAIRS.map((hair) => ({
  hair,
  // com barba cheia, para provar que no duende ela sai
  avatar: { ...DEFAULT_AVATAR, hair, beard: 'FULL' as const },
}));

describe('C33: duende rabugento, rosto 12 x 12', () => {
  it.each(hairs)('$hair: as marcas do duende por cima da cabeça, o resto igual', ({ avatar }) => {
    const plain = faceMap({ ...avatar, beard: 'NONE' }, null, false);
    const villain = faceMap(avatar, null, false, true);
    expect(villain).toHaveLength(12);
    for (const [x, y, c] of HEAD_CELLS) expect(villain[y]![x], `(${x},${y})`).toBe(c);
    // o corpo (linhas 8 a 11: ombros e camiseta) e o queixo seguem iguais
    expect(villain.slice(8)).toEqual(plain.slice(8));
    // a barba sai: nenhuma letra de barba, mesmo com FULL
    expect(villain.join('')).not.toMatch(/[BD]/);
  });

  it('tem dois olhos vermelhos, a sobrancelha fechada e a boca emburrada (cantos para baixo)', () => {
    const villain = faceMap(DEFAULT_AVATAR, null, false, true);
    expect(villain.join('').match(/e/g)).toHaveLength(2);
    expect(villain[4]!.slice(5, 7)).toBe('KK');
    expect(villain[6]!.slice(5, 7)).toBe('KK');
    expect([villain[7]![4], villain[7]![7]].join('')).toBe('KK');
  });

  it('mantém o cabelo do jogador e o gorro murcho por cima', () => {
    const villain = faceMap({ ...DEFAULT_AVATAR, hair: 'AFRO' }, null, 'sad', true);
    expect(villain[0]).toBe('...XXXXXXXX.');
    expect(villain[1]).toBe('..XMMMQQMmMM');
    // o cabelo preto/castanho do afro continua nas linhas do meio
    expect(villain.slice(3, 6).join('')).toMatch(/h/);
    expect(villain.join('')).not.toMatch(/[AaZ]/);
  });

  it('desligado por padrão: o mapa é o de hoje', () => {
    for (const { avatar } of hairs) {
      expect(faceMap(avatar, null, false)).toEqual(faceMap(avatar, null, false, false));
      expect(faceMap(avatar, null, false).join('')).not.toMatch(/[Se]/);
    }
  });
});

describe('C33: duende rabugento, corpo grande 16 x 24', () => {
  it.each(hairs)(
    '$hair: a cabeça deslocada 2 colunas e os braços cruzados no peito',
    ({ avatar }) => {
      const plain = bodyLargeMap({ ...avatar, beard: 'NONE' }, null, false);
      const villain = bodyLargeMap(avatar, null, false, true);
      expect(villain).toHaveLength(24);
      expect(villain.every((r) => r.length === 16)).toBe(true);
      for (const [x, y, c] of HEAD_CELLS) expect(villain[y]![x + 2], `(${x},${y})`).toBe(c);
      expect(villain[13]).toBe(CROSSED[0]);
      expect(villain[14]).toBe(CROSSED[1]);
      // pernas, calção e chuteiras iguais ao de hoje
      expect(villain.slice(16)).toEqual(plain.slice(16));
      expect(villain.join('')).not.toMatch(/[BD]/);
    },
  );

  it('a camiseta segue a de hoje: o padrão pessoal vale no peito, com os braços cruzados por cima', () => {
    const shirt: AvatarShirt = 'RED_BLACK_HOOPS';
    const plain = bodyLargeMap({ ...DEFAULT_AVATAR, shirt }, null, false);
    const villain = bodyLargeMap({ ...DEFAULT_AVATAR, shirt }, null, false, true);
    expect(villain[12]).toBe(plain[12]);
    expect(villain[15]).toBe(plain[15]);
    expect(villain[13]).toMatch(/[12]/);
    // com a camisa do time, ela vence (como hoje)
    expect(bodyLargeMap(DEFAULT_AVATAR, 'white', false, true)[13]).toContain('T');
  });

  it('desligado por padrão', () => {
    expect(bodyLargeMap(DEFAULT_AVATAR)).toEqual(bodyLargeMap(DEFAULT_AVATAR, null, false, false));
    expect(bodyLargeMap(DEFAULT_AVATAR).join('')).not.toMatch(/[Se]/);
  });
});

describe('C33: duende rabugento, corpo 8 x 12', () => {
  it.each(hairs)('$hair: orelhas, sobrancelha, olhos vermelhos e o resto igual', ({ avatar }) => {
    const plain = playerSpriteMap({ ...avatar, beard: 'NONE' }, null, false);
    const villain = playerSpriteMap(avatar, null, false, true);
    expect(villain).toHaveLength(12);
    for (const [x, y, c] of SPRITE_CELLS) expect(villain[y]![x], `(${x},${y})`).toBe(c);
    expect(diffRows(plain, villain).every((y) => y <= 3)).toBe(true);
    expect(villain.slice(4)).toEqual(plain.slice(4));
  });
});

describe('C33: paleta do duende', () => {
  it('pele verde com sombra e olho vermelho; nada de vermelho de Natal nem de pelo', () => {
    expect(VILLAIN_PALETTE).toEqual({ s: '#5fa040', S: '#3d7a2a', e: '#ff3b3b' });
  });

  it('o verde da pele se distingue do cinza do gorro e do cabelo grisalho', () => {
    const grad = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const [r, g, b] = grad(VILLAIN_PALETTE.s!);
    expect(g!).toBeGreaterThan(r! + 30);
    expect(g!).toBeGreaterThan(b! + 60);
  });
});

describe('beard still available elsewhere (guard)', () => {
  it('sem duende, a barba continua valendo', () => {
    expect(AVATAR_BEARDS).toContain('FULL');
    expect(faceMap({ ...DEFAULT_AVATAR, beard: 'FULL' }, null, false).join('')).toMatch(/B/);
  });
});
