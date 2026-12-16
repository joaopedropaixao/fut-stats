import type { PlayerProfile } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import { stickerData, stickerFileName, stickerShareText, STICKER_EDITION } from './sticker-data';

const profile = (parts: Partial<PlayerProfile> = {}, stats: Partial<PlayerProfile['stats']> = {}) =>
  ({
    membershipId: 'm1',
    nickname: 'Carlão',
    avatar: { skin: 'LIGHT', hair: 'BALD', hairColor: 'BROWN', beard: 'NONE', shirt: 'NEUTRAL' },
    primaryPosition: 'MIDFIELDER',
    rank: 8,
    positionRank: 3,
    trend: 0,
    badges: [],
    secondaryPositions: [],
    isHiredGoalkeeper: false,
    role: 'ADMIN',
    inRanking: true,
    referenceRating: 7,
    lastRounds: [],
    ...parts,
    stats: {
      games: 7,
      wins: 4,
      draws: 1,
      losses: 2,
      goals: 5,
      assists: 3,
      ownGoals: 0,
      mvps: 2,
      flops: 1,
      ratedGames: 7,
      average: 7.16,
      streak: null,
      goalkeeper: null,
      ...stats,
    },
  }) as PlayerProfile;

describe('Figurinha de Natal: montagem dos números (C27)', () => {
  it('jogador de linha: jogos, vitórias, gols, assistências e Craques, com posição, ranking e média', () => {
    const data = stickerData(profile());
    expect(data.nickname).toBe('Carlão');
    expect(data.position).toBe('Meia');
    expect(data.rank).toBe('Ranking 8');
    expect(data.average).toBe('7,2');
    expect(data.stats).toEqual([
      { label: 'Jogos', value: '7' },
      { label: 'Vitórias', value: '4' },
      { label: 'Gols', value: '5' },
      { label: 'Assistências', value: '3' },
      { label: 'Craques', value: '2' },
    ]);
    expect(data.avatar.hair).toBe('BALD');
  });

  it('o selo da edição é "EDIÇÃO LIMITADA · NATAL 2026"', () => {
    expect(STICKER_EDITION).toBe('Edição limitada · Natal 2026');
  });

  it('poucos jogos: sem posição no ranking, e sem média o traço', () => {
    const few = stickerData(profile({ rank: null }, { average: null, games: 1 }));
    expect(few.rank).toBe('Poucos jogos');
    expect(few.average).toBe('-');
  });

  it('avulso fora do ranking: o texto diz Avulso', () => {
    expect(stickerData(profile({ rank: null, inRanking: false })).rank).toBe('Avulso');
  });

  it('quem ainda não jogou: zeros (a figurinha sai, sem inventar número)', () => {
    const none = stickerData(
      profile({ rank: null }, { games: 0, wins: 0, goals: 0, assists: 0, mvps: 0, average: null }),
    );
    expect(none.stats.map((s) => s.value)).toEqual(['0', '0', '0', '0', '0']);
  });
});

describe('Figurinha de Natal: goleiro (C28)', () => {
  const keeper = (games: number) =>
    profile(
      { primaryPosition: 'GOALKEEPER' },
      { goalkeeper: { games, conceded: 11, cleanSheets: 3, concededPerGame: 1.1 } },
    );

  it('quem tem jogos no gol troca gols e assistências por "sem sofrer gol" e "gols sofridos"', () => {
    const data = stickerData(keeper(10));
    expect(data.position).toBe('Goleiro');
    expect(data.stats).toEqual([
      { label: 'Jogos', value: '7' },
      { label: 'Vitórias', value: '4' },
      { label: 'Sem sofrer gol', value: '3' },
      { label: 'Gols sofridos', value: '11' },
      { label: 'Craques', value: '2' },
    ]);
  });

  it('goleiro sem jogo no gol fica com os números de jogador de linha', () => {
    expect(stickerData(keeper(0)).stats.map((s) => s.label)).toEqual([
      'Jogos',
      'Vitórias',
      'Gols',
      'Assistências',
      'Craques',
    ]);
  });
});

describe('nome do arquivo da figurinha', () => {
  it('em minúsculas, sem acento nem símbolo', () => {
    expect(stickerFileName('Carlão')).toBe('fut-stats-figurinha-natal-2026-carlao.png');
    expect(stickerFileName('Zé  da Silva!')).toBe('fut-stats-figurinha-natal-2026-ze-da-silva.png');
  });

  it('apelido só de símbolos cai em "jogador"', () => {
    expect(stickerFileName('!!!')).toBe('fut-stats-figurinha-natal-2026-jogador.png');
  });
});

describe('texto de compartilhar da figurinha', () => {
  it('na minha: "Minha figurinha de Natal 2026 no Fut Stats"', () => {
    expect(stickerShareText('Carlão', true)).toBe(
      'Minha figurinha de Natal 2026 no Fut Stats: Carlão',
    );
  });

  it('na de outro jogador: "Figurinha de Natal 2026 do <apelido>", sem "Minha"', () => {
    const text = stickerShareText('Paredão', false);
    expect(text).toBe('Figurinha de Natal 2026 do Paredão no Fut Stats');
    expect(text).not.toMatch(/Minha/);
  });
});
