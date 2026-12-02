import type { RosterMember } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR } from '../../lib/avatar';
import { applyRosterChange, splitRoster } from './roster-state';

const member = (id: string, patch: Partial<RosterMember> = {}): RosterMember => ({
  id,
  nickname: id,
  photoUrl: null,
  role: 'PLAYER',
  primaryPosition: 'DEFENDER',
  secondaryPositions: [],
  isHiredGoalkeeper: false,
  guest: false,
  avatar: DEFAULT_AVATAR,
  initialRating: 6,
  referenceRating: 6,
  active: true,
  playerType: 'MONTHLY',
  ...patch,
});

describe('applyRosterChange', () => {
  const roster = [member('a'), member('b'), member('c', { active: false })];

  it('troca só o papel do membro tocado', () => {
    const next = applyRosterChange(roster, 'b', { role: 'ADMIN' });
    expect(next.map((m) => m.role)).toEqual(['PLAYER', 'ADMIN', 'PLAYER']);
    expect(next[1]!.active).toBe(true);
  });

  it('desativar e reativar trocam só o ativo', () => {
    expect(applyRosterChange(roster, 'a', { active: false })[0]!.active).toBe(false);
    expect(applyRosterChange(roster, 'c', { active: true })[2]).toMatchObject({
      active: true,
      role: 'PLAYER',
    });
  });

  it('virar avulso troca só o tipo', () => {
    const next = applyRosterChange(roster, 'a', { playerType: 'CASUAL' });
    expect(next[0]).toMatchObject({ playerType: 'CASUAL', active: true, role: 'PLAYER' });
    expect(next[1]!.playerType).toBe('MONTHLY');
  });

  it('não mexe na lista original', () => {
    applyRosterChange(roster, 'a', { role: 'ADMIN' });
    expect(roster[0]!.role).toBe('PLAYER');
  });
});

describe('splitRoster', () => {
  it('separa mensalistas, avulsos e inativos sem trocar a ordem', () => {
    const { monthly, casual, inactive } = splitRoster([
      member('a'),
      member('c1', { playerType: 'CASUAL' }),
      member('x', { active: false }),
      member('b'),
      member('c2', { playerType: 'CASUAL' }),
      member('y', { active: false, playerType: 'CASUAL' }),
    ]);
    expect(monthly.map((m) => m.id)).toEqual(['a', 'b']);
    expect(casual.map((m) => m.id)).toEqual(['c1', 'c2']);
    expect(inactive.map((m) => m.id)).toEqual(['x', 'y']);
  });

  it('o inativo avulso fica em Inativos, não em Avulsos', () => {
    const { casual, inactive } = splitRoster([
      member('y', { active: false, playerType: 'CASUAL' }),
    ]);
    expect(casual).toEqual([]);
    expect(inactive.map((m) => m.id)).toEqual(['y']);
  });

  it('o convidado ativo vai para Convidados e sai de Avulsos; o inativo fica em Inativos', () => {
    const { monthly, casual, guests, inactive } = splitRoster([
      member('a'),
      member('c1', { playerType: 'CASUAL' }),
      member('g1', { playerType: 'CASUAL', guest: true }),
      member('g2', { playerType: 'CASUAL', guest: true, active: false }),
    ]);
    expect(monthly.map((m) => m.id)).toEqual(['a']);
    expect(casual.map((m) => m.id)).toEqual(['c1']);
    expect(guests.map((m) => m.id)).toEqual(['g1']);
    expect(inactive.map((m) => m.id)).toEqual(['g2']);
  });
});
