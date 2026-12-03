import type { PlayerRecord, RankingPlayer } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { RecordCard } from './record-card';

const base = {
  avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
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
  ...['Ana', 'Bia', 'Caio', 'Duda'].map((nickname) => ({
    ...base,
    membershipId: nickname.toLowerCase(),
    nickname,
  })),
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

  it('C11: título, líder com a coroa e o empate no 2º numa linha só', () => {
    const out = html(goals);
    expect(out).toContain('aria-label="Artilharia"');
    expect(out).toContain('1º lugar, ouro');
    expect(out.match(/aria-label="2º lugar, prata"/g)).toHaveLength(1);
    expect(out).toContain('ZeGota');
    expect(out).toContain('Tiao');
    expect(out).toContain('Biel');
  });

  it('C11: toda linha leva à figurinha, vinda do ranking', () => {
    const out = html(goals);
    expect(out).toContain('href="/jogadores/ze"');
    expect(out).toContain('href="/jogadores/tiao"');
  });

  const tie = (rank1: string[], rest: [string, number][] = []): PlayerRecord => ({
    category: 'WINS',
    entries: [
      ...rank1.map((membershipId) => ({ membershipId, rank: 1, value: 6 })),
      ...rest.map(([membershipId, rank]) => ({ membershipId, rank, value: 4 })),
    ],
  });

  it('C1: com um líder só, o bloco é o de sempre (sem "empatados")', () => {
    const out = html(goals);
    expect(out.match(/1º lugar, ouro/g)).toHaveLength(1);
    expect(out).not.toContain('empatados');
  });

  it('C11: 2 empatados no 1º: UM bloco ouro, o número uma vez e os dois rostos tocáveis', () => {
    const out = html(tie(['ze', 'tiao'], [['biel', 3]]));
    expect(out.match(/1º lugar, ouro/g)).toHaveLength(1);
    expect(out).toContain('2 empatados');
    expect(out.match(/href="\/jogadores\/(ze|tiao)"/g)).toHaveLength(2);
    expect(out).toContain('ZeGota');
    expect(out).toContain('Tiao');
    expect(out).not.toContain('+');
    expect(out).toContain('aria-label="3º lugar, bronze"');
  });

  it('C11: 5 empatados no 1º: cinco rostos num bloco só, sem "+N"', () => {
    const out = html(tie(['ze', 'tiao', 'biel', 'ana', 'bia']));
    expect(out.match(/1º lugar, ouro/g)).toHaveLength(1);
    expect(out).toContain('5 empatados');
    expect(out.match(/href="\/jogadores\//g)).toHaveLength(5);
    expect(out).not.toContain('mais ');
  });

  it('C11: 7 empatados: cinco rostos e "+2" com os nomes no aria-label', () => {
    const out = html(tie(['ze', 'tiao', 'biel', 'ana', 'bia', 'caio', 'duda']));
    expect(out.match(/href="\/jogadores\//g)).toHaveLength(5);
    expect(out).toContain('+2');
    expect(out).toContain('aria-label="mais 2: Caio, Duda"');
    expect(out).toContain('7 empatados');
  });

  it('C11: empate no 3º vira uma linha só, com a posição e o valor uma vez', () => {
    const out = html(
      tie(
        ['ze'],
        [
          ['tiao', 2],
          ['biel', 3],
          ['ana', 3],
          ['bia', 3],
        ],
      ),
    );
    expect(out.match(/aria-label="3º lugar, bronze"/g)).toHaveLength(1);
    expect(out.match(/href="\/jogadores\//g)).toHaveLength(5);
  });

  it('C11: o "VOCÊ" aparece só em mim, na linha ou no empate', () => {
    expect(html(goals, 'tiao').match(/Você/g)).toHaveLength(1);
    expect(html(goals)).not.toContain('Você');
    expect(html(tie(['ze', 'tiao']), 'tiao').match(/Você/g)).toHaveLength(1);
    expect(
      html(
        tie(
          ['ze'],
          [
            ['tiao', 2],
            ['biel', 2],
          ],
        ),
        'biel',
      ).match(/Você/g),
    ).toHaveLength(1);
  });

  it('C11: no "+N" eu apareço mesmo assim, no lugar do último rosto', () => {
    const out = html(tie(['ze', 'tiao', 'biel', 'ana', 'bia', 'caio', 'duda']), 'duda');
    expect(out).toContain('href="/jogadores/duda"');
    expect(out).toContain('aria-label="mais 2: Caio, Bia"');
    expect(out.match(/Você/g)).toHaveLength(1);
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
