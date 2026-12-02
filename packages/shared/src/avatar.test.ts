import { describe, expect, it } from 'vitest';
import { avatarSchema } from './domain';
import { AVATAR_BEARD_LABELS, AVATAR_SHIRT_LABELS } from './group';

describe('avatarSchema', () => {
  it('C4: cliente antigo (só pele e cabelo) vira barba NONE e camiseta NEUTRAL', () => {
    expect(avatarSchema.parse({ skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK' })).toEqual({
      skin: 'TAN',
      hair: 'SHORT',
      hairColor: 'BLACK',
      beard: 'NONE',
      shirt: 'NEUTRAL',
    });
  });

  it('C5: recusa barba ou camiseta fora da lista', () => {
    const base = { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK' };
    expect(avatarSchema.safeParse({ ...base, beard: 'BEARD_X' }).success).toBe(false);
    expect(avatarSchema.safeParse({ ...base, shirt: 'FLAMENGO' }).success).toBe(false);
  });

  it('tem rótulo em pt-BR para toda barba e camiseta, sem nome de time', () => {
    expect(Object.keys(AVATAR_BEARD_LABELS)).toEqual([
      ...avatarSchema.shape.beard.unwrap().options,
    ]);
    expect(Object.keys(AVATAR_SHIRT_LABELS)).toEqual([
      ...avatarSchema.shape.shirt.unwrap().options,
    ]);
  });
});
