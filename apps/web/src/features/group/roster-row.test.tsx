import type { RosterMember } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RosterRow } from './roster-row';

const member: RosterMember = {
  id: 'm1',
  nickname: 'Marcelinho',
  photoUrl: null,
  role: 'PLAYER',
  primaryPosition: 'FORWARD',
  secondaryPositions: [],
  isHiredGoalkeeper: false,
  guest: false,
  avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
  initialRating: 7.5,
  referenceRating: 6.5,
  active: true,
  playerType: 'MONTHLY',
};

describe('RosterRow (C38)', () => {
  it('C38: a linha tem 72 px fixos, não "no mínimo" (posição longa e selo não empurram a altura)', () => {
    const noop = () => undefined;
    const html = renderToString(
      <RosterRow
        member={member}
        mine={false}
        onEdit={noop}
        onToggleAdmin={noop}
        onTogglePlayerType={noop}
        onRemove={noop}
        onReactivate={noop}
      />,
    );
    expect(html).toContain('flex h-18 ');
    expect(html).not.toContain('min-h-18');
  });

  it('C7: a nota da linha é a de referência (uma casa), não a inicial', () => {
    const noop = () => undefined;
    const html = renderToString(
      <RosterRow
        member={{ ...member, initialRating: 7.5, referenceRating: 6.04 }}
        mine={false}
        onEdit={noop}
        onToggleAdmin={noop}
        onTogglePlayerType={noop}
        onRemove={noop}
        onReactivate={noop}
      />,
    );
    expect(html).toContain('aria-label="Nota atual 6,0"');
    expect(html).not.toContain('Nota inicial');
  });

  it('convidado: o selo CONVIDADO toma o lugar de "Jogador" e a linha segue com 72 px', () => {
    const noop = () => undefined;
    const html = renderToString(
      <RosterRow
        member={{ ...member, guest: true, playerType: 'CASUAL' }}
        mine={false}
        onEdit={noop}
        onToggleAdmin={noop}
        onTogglePlayerType={noop}
        onRemove={noop}
        onReactivate={noop}
        onInvite={noop}
      />,
    );
    expect(html).toContain('Convidado');
    expect(html).not.toContain('Jogador<');
    expect(html).toContain('flex h-18 ');
  });
});
