import { describe, expect, it } from 'vitest';
import {
  GROUP_CREATOR_PLAYER_TYPE,
  NEW_MEMBER_PLAYER_TYPE,
  PLAYER_TYPES,
  isPlayerType,
} from './player-type';

describe('player-type', () => {
  it('lista Mensalista e Avulso', () => {
    expect(PLAYER_TYPES).toEqual(['MONTHLY', 'CASUAL']);
  });

  it('isPlayerType aceita só os tipos conhecidos', () => {
    expect(isPlayerType('MONTHLY')).toBe(true);
    expect(isPlayerType('CASUAL')).toBe(true);
    expect(isPlayerType('INACTIVE')).toBe(false);
    expect(isPlayerType(undefined)).toBe(false);
  });

  it('quem entra pelo convite nasce avulso; quem cria o grupo, mensalista', () => {
    expect(NEW_MEMBER_PLAYER_TYPE).toBe('CASUAL');
    expect(GROUP_CREATOR_PLAYER_TYPE).toBe('MONTHLY');
  });
});
