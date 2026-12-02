import { describe, expect, it } from 'vitest';
import {
  AVATAR_BEARDS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRS,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
  DEFAULT_AVATAR,
  isPlayerAvatar,
} from './avatar';

const BASE = { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' };

describe('listas do bonequinho', () => {
  it('C1: 5 barbas e 16 camisetas, fechadas, sem repetição', () => {
    expect([...AVATAR_BEARDS]).toEqual(['NONE', 'MUSTACHE', 'GOATEE', 'MUSTACHE_GOATEE', 'FULL']);
    expect(AVATAR_SHIRTS).toHaveLength(16);
    expect(new Set(AVATAR_SHIRTS).size).toBe(16);
    expect(AVATAR_SHIRTS[0]).toBe('NEUTRAL');
  });

  it('C1: o padrão é sem barba e camiseta neutra', () => {
    expect(DEFAULT_AVATAR.beard).toBe('NONE');
    expect(DEFAULT_AVATAR.shirt).toBe('NEUTRAL');
  });
});

describe('isPlayerAvatar', () => {
  it('C1: aceita toda combinação das cinco listas', () => {
    for (const skin of AVATAR_SKINS) {
      for (const hair of AVATAR_HAIRS) {
        for (const hairColor of AVATAR_HAIR_COLORS) {
          for (const beard of AVATAR_BEARDS) {
            for (const shirt of AVATAR_SHIRTS) {
              expect(isPlayerAvatar({ skin, hair, hairColor, beard, shirt })).toBe(true);
            }
          }
        }
      }
    }
  });

  it('C1: recusa barba ou camiseta fora da lista', () => {
    expect(isPlayerAvatar({ ...BASE, beard: 'BEARD_X' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, beard: 'full' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, shirt: 'FLAMENGO' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, shirt: 1 })).toBe(false);
  });

  it('C1: recusa bonequinho sem barba ou sem camiseta (as cinco escolhas são obrigatórias no domínio)', () => {
    const noBeard = { ...BASE, beard: undefined };
    const noShirt = { ...BASE, shirt: undefined };
    expect(isPlayerAvatar(noBeard)).toBe(false);
    expect(isPlayerAvatar(noShirt)).toBe(false);
  });

  it('C1: recusa valor fora da lista', () => {
    expect(isPlayerAvatar({ ...BASE, skin: 'GREEN' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, hair: 'GREEN' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, hairColor: 'GREEN' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, skin: 'tan' })).toBe(false);
  });

  it('C1: recusa campo faltando, tipo errado ou valor que não é objeto', () => {
    expect(isPlayerAvatar({ skin: 'TAN', hair: 'SHORT' })).toBe(false);
    expect(isPlayerAvatar({ hair: 'SHORT', hairColor: 'BLACK' })).toBe(false);
    expect(isPlayerAvatar({ ...BASE, skin: 1 })).toBe(false);
    expect(isPlayerAvatar({})).toBe(false);
    expect(isPlayerAvatar(null)).toBe(false);
    expect(isPlayerAvatar(undefined)).toBe(false);
    expect(isPlayerAvatar('TAN')).toBe(false);
    expect(isPlayerAvatar([])).toBe(false);
  });

  it('C1: ignora campo extra', () => {
    expect(isPlayerAvatar({ ...DEFAULT_AVATAR, extra: 1 })).toBe(true);
  });

  it('C2: o DEFAULT_AVATAR está nas três listas', () => {
    expect(isPlayerAvatar(DEFAULT_AVATAR)).toBe(true);
    expect(AVATAR_SKINS).toContain(DEFAULT_AVATAR.skin);
    expect(AVATAR_HAIRS).toContain(DEFAULT_AVATAR.hair);
    expect(AVATAR_HAIR_COLORS).toContain(DEFAULT_AVATAR.hairColor);
    expect(AVATAR_BEARDS).toContain(DEFAULT_AVATAR.beard);
    expect(AVATAR_SHIRTS).toContain(DEFAULT_AVATAR.shirt);
  });
});
