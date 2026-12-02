import { avatarSchema } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import {
  AVATAR_BEARDS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRS,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
  DEFAULT_AVATAR,
  randomAvatar,
  sameAvatar,
  shirtFor,
  withNeutralShirt,
} from './avatar';

describe('listas do bonequinho', () => {
  it('são as do contrato: 5 peles, 6 cabelos, 5 cores, 5 barbas e 16 camisetas', () => {
    expect(AVATAR_SKINS).toHaveLength(5);
    expect(AVATAR_HAIRS).toHaveLength(6);
    expect(AVATAR_HAIR_COLORS).toHaveLength(5);
    expect(AVATAR_BEARDS).toHaveLength(5);
    expect(AVATAR_SHIRTS).toHaveLength(16);
  });

  it('o padrão é um bonequinho válido, tirado das listas', () => {
    expect(avatarSchema.safeParse(DEFAULT_AVATAR).success).toBe(true);
    expect(DEFAULT_AVATAR).toEqual({
      skin: 'TAN',
      hair: 'SHORT',
      hairColor: 'BLACK',
      beard: 'NONE',
      shirt: 'NEUTRAL',
    });
  });
});

describe('sameAvatar', () => {
  it('compara os cinco campos', () => {
    expect(sameAvatar(DEFAULT_AVATAR, { ...DEFAULT_AVATAR })).toBe(true);
    for (const change of [
      { skin: 'DARK' },
      { hair: 'BALD' },
      { hairColor: 'GRAY' },
      { beard: 'FULL' },
      { shirt: 'RED' },
    ] as const) {
      expect(sameAvatar(DEFAULT_AVATAR, { ...DEFAULT_AVATAR, ...change })).toBe(false);
    }
  });
});

describe('randomAvatar (Sortear)', () => {
  it('sempre devolve um bonequinho válido, em qualquer ponto do sorteio', () => {
    for (const roll of [0, 0.2, 0.5, 0.99, 1]) {
      expect(avatarSchema.safeParse(randomAvatar(undefined, () => roll)).success).toBe(true);
    }
  });

  it('C13: sorteia também a barba e a camiseta', () => {
    // 0 pega o primeiro de cada lista; 0.99 o último (cada sorteio gasta cinco números: pele, cabelo, cor, barba, camiseta)
    expect(randomAvatar(undefined, () => 0.99)).toEqual({
      skin: 'DARK',
      hair: 'MOHAWK',
      hairColor: 'GRAY',
      beard: 'FULL',
      shirt: 'GREEN_WHITE_STRIPES',
    });
    const seen = new Set<string>();
    for (let i = 0; i < 200; i += 1) {
      const a = randomAvatar();
      seen.add(`${a.beard}/${a.shirt}`);
    }
    expect(new Set([...seen].map((k) => k.split('/')[0])).size).toBe(AVATAR_BEARDS.length);
    expect(new Set([...seen].map((k) => k.split('/')[1])).size).toBe(AVATAR_SHIRTS.length);
  });

  it('sorteia de novo quando sai o mesmo (sempre muda alguma coisa)', () => {
    // Os dois primeiros sorteios repetem o avatar; o terceiro muda a pele
    const same = [0.5, 0, 0, 0, 0];
    const rolls = [...same, ...same, 0.9, 0, 0, 0, 0];
    let i = 0;
    const base = {
      skin: 'TAN',
      hair: 'BALD',
      hairColor: 'BLACK',
      beard: 'NONE',
      shirt: 'NEUTRAL',
    } as const;
    const next = randomAvatar(base, () => rolls[i++ % rolls.length]!);
    expect(next).toEqual({ ...base, skin: 'DARK' });
  });

  it('com a sorte presa no mesmo valor, desiste depois de algumas tentativas', () => {
    const base = {
      skin: 'LIGHT',
      hair: 'BALD',
      hairColor: 'BLACK',
      beard: 'NONE',
      shirt: 'NEUTRAL',
    } as const;
    expect(randomAvatar(base, () => 0)).toEqual(base);
  });
});

describe('camiseta: o time vence a pessoal', () => {
  const mine = { ...DEFAULT_AVATAR, shirt: 'RED_BLACK_HOOPS' } as const;

  it('sem time vale a pessoal; com time (branco ou preto) a pessoal é ignorada', () => {
    expect(shirtFor(mine, null)).toBe('RED_BLACK_HOOPS');
    expect(shirtFor(mine, 'white')).toBe('NEUTRAL');
    expect(shirtFor(mine, 'black')).toBe('NEUTRAL');
  });

  it('o banco usa a camisa neutra sem mexer no resto do boneco', () => {
    expect(withNeutralShirt(mine)).toEqual({ ...mine, shirt: 'NEUTRAL' });
  });
});
