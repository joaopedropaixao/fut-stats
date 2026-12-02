import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import type { RankingPlayer } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import { RankBadges } from './rank-badges';
import { RankingRow } from './ranking-row';

const player: RankingPlayer = {
  membershipId: 'm1',
  nickname: 'Zé Gota',
  avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
  primaryPosition: 'FORWARD',
  rank: 1,
  positionRank: 1,
  trend: null,
  badges: ['TOP_SCORER'],
  stats: {
    games: 8,
    wins: 4,
    draws: 2,
    losses: 2,
    goals: 14,
    assists: 1,
    ownGoals: 0,
    mvps: 0,
    flops: 0,
    ratedGames: 8,
    average: 8.4,
    streak: null,
    goalkeeper: null,
  },
};

const row = (p: RankingPlayer) =>
  renderToString(
    <StaticRouter location="/ranking">
      <ul>
        <RankingRow player={p} tab="geral" index={0} mine={false} />
      </ul>
    </StaticRouter>,
  );

describe('selos (C10, C14)', () => {
  it('C14: na linha do ranking só o ícone, com o nome em aria-label e title', () => {
    const html = row(player);
    expect(html).toContain('aria-label="Artilheiro"');
    expect(html).toContain('title="Artilheiro"');
    expect(html).not.toContain('ARTILHEIRO');
  });

  it('C14: sem selo a linha não ganha nada', () => {
    const html = row({ ...player, badges: [] });
    expect(html).not.toContain('Artilheiro');
    expect(html).not.toContain('Garçom');
  });

  it('C14: dois selos aparecem lado a lado, cada um com o seu nome', () => {
    const html = renderToString(
      <RankBadges badges={['TOP_ASSISTS', 'TOP_GOALKEEPER']} variant="icon" />,
    );
    expect(html).toContain('aria-label="Garçom"');
    expect(html).toContain('aria-label="Paredão"');
  });

  it('C10: na figurinha e no Perfil o chip leva o nome', () => {
    const html = renderToString(<RankBadges badges={['TOP_SCORER']} variant="chip" />);
    expect(html).toContain('Artilheiro');
    expect(html).toContain('aria-hidden');
    expect(renderToString(<RankBadges badges={[]} variant="chip" />)).toBe('');
  });

  it('nunca o amarelo de ação nos selos', () => {
    expect(renderToString(<RankBadges badges={['TOP_SCORER']} variant="chip" />)).not.toContain(
      'accent',
    );
  });
});
