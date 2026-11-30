import type { PlayerRecord, RankingPlayer } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { RecordCard } from './record-card';

const base = {
  avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK' },
  primaryPosition: 'FORWARD',
  rank: 1,
  positionRank: 1,
  trend: null,
  badges: [],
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
} satisfies Omit<RankingPlayer, 'membershipId' | 'nickname'>;

const players: RankingPlayer[] = [
  { ...base, membershipId: 'ze', nickname: 'ZeGota' },
  { ...base, membershipId: 'tiao', nickname: 'Tiao' },
  { ...base, membershipId: 'biel', nickname: 'Biel' },
  {
    ...base,
    membershipId: 'paredao',
    nickname: 'Paredao',
    primaryPosition: 'GOALKEEPER',
    stats: {
      ...base.stats,
      goalkeeper: { games: 5, conceded: 7, cleanSheets: 1, concededPerGame: 1.33 },
    },
  },
];

const html = (record: PlayerRecord, myId = 'ninguem') =>
  renderToString(
    <StaticRouter location="/ranking">
      <RecordCard record={record} players={players} myId={myId} minGoalkeeperGames={3} index={0} />
    </StaticRouter>,
  );

describe('cartão de recorde (C11, C13)', () => {
  const goals: PlayerRecord = {
    category: 'GOALS',
    entries: [
      { membershipId: 'ze', rank: 1, value: 14 },
      { membershipId: 'tiao', rank: 2, value: 11 },
      { membershipId: 'biel', rank: 2, value: 11 },
    ],
  };

  it('C11: título, líder com a coroa e o 2º com a posição repetida no empate', () => {
    const out = html(goals);
    expect(out).toContain('aria-label="Artilharia"');
    expect(out).toContain('1º lugar, ouro');
    expect(out.match(/aria-label="2º lugar, prata"/g)).toHaveLength(2);
    expect(out).toContain('ZeGota');
    expect(out).toContain('Tiao');
    expect(out).toContain('Biel');
  });

  it('C11: toda linha leva à figurinha, vinda do ranking', () => {
    const out = html(goals);
    expect(out).toContain('href="/jogadores/ze"');
    expect(out).toContain('href="/jogadores/tiao"');
  });

  it('C11: empate no 1º põe os dois em ouro', () => {
    const out = html({
      category: 'GOALS',
      entries: [
        { membershipId: 'ze', rank: 1, value: 9 },
        { membershipId: 'tiao', rank: 1, value: 9 },
        { membershipId: 'biel', rank: 3, value: 7 },
      ],
    });
    expect(out.match(/1º lugar, ouro/g)).toHaveLength(2);
    expect(out).toContain('aria-label="3º lugar, bronze"');
  });

  it('C11: o "VOCÊ" aparece só na minha linha', () => {
    expect(html(goals, 'tiao').match(/Você/g)).toHaveLength(1);
    expect(html(goals)).not.toContain('Você');
  });

  it('C11: o Paredão mostra "por jogo" com os jogos no gol e o mínimo', () => {
    const out = html({
      category: 'GOALKEEPER',
      entries: [{ membershipId: 'paredao', rank: 1, value: 1.33 }],
    });
    expect(out).toContain('por jogo · 5 jogos');
    expect(out).toContain('Precisa de 3 jogos no gol para entrar no Paredão');
  });

  it('C13: recorde vazio diz "Ninguém ainda"', () => {
    const out = html({ category: 'ASSISTS', entries: [] });
    expect(out).toContain('Ninguém ainda');
    expect(out).not.toContain('href=');
  });

  it('C13: Paredão vazio também explica o mínimo de jogos no gol', () => {
    const out = html({ category: 'GOALKEEPER', entries: [] });
    expect(out).toContain('Ninguém ainda');
    expect(out).toContain('Precisa de 3 jogos no gol');
  });

  it('o ouro é o do pódio, nunca o amarelo de ação', () => {
    expect(html(goals)).not.toContain('accent');
  });
});
