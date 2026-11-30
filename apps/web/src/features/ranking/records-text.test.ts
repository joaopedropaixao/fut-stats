import type { PlayerRecord, RankingPlayer } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import {
  BADGE_LABELS,
  formatPerGame,
  goalkeeperMinimumText,
  recordRows,
  recordUnitText,
  recordValueText,
  RECORD_TITLES,
} from './records-text';
import { parseRankingView, RANKING_TAB_LABELS, rankingSearch } from './ranking-text';

const stats = {
  games: 5,
  wins: 0,
  draws: 0,
  losses: 0,
  goals: 0,
  assists: 0,
  ownGoals: 0,
  mvps: 0,
  flops: 0,
  ratedGames: 5,
  average: null,
  streak: null,
  goalkeeper: null,
} satisfies RankingPlayer['stats'];

function player(id: string, goalkeeperGames?: number): RankingPlayer {
  return {
    membershipId: id,
    nickname: id,
    avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK' },
    primaryPosition: 'FORWARD',
    rank: 1,
    positionRank: 1,
    trend: null,
    badges: [],
    stats: {
      ...stats,
      goalkeeper:
        goalkeeperGames === undefined
          ? null
          : { games: goalkeeperGames, conceded: 4, cleanSheets: 0, concededPerGame: 1.33 },
    },
  };
}

describe('aba Recordes na URL (C11)', () => {
  it('C11: ?aba=recordes abre a quarta aba e a URL volta com ela', () => {
    expect(parseRankingView(new URLSearchParams('aba=recordes'), undefined).tab).toBe('recordes');
    expect(rankingSearch('recordes', 'DEFENDER')).toBe('?aba=recordes');
    expect(RANKING_TAB_LABELS.recordes).toBe('Recordes');
  });

  it('C11: aba que não existe cai em Geral', () => {
    expect(parseRankingView(new URLSearchParams('aba=nada'), undefined).tab).toBe('geral');
  });
});

describe('rótulos dos recordes (C11)', () => {
  it('C11: os seis nomes e os três selos', () => {
    expect(Object.values(RECORD_TITLES)).toEqual([
      'Artilharia',
      'Garçom',
      'Paredão',
      'Mais vitórias',
      'Mais Craques',
      'Mais Pernas de Pau',
    ]);
    expect(BADGE_LABELS).toEqual({
      TOP_SCORER: 'Artilheiro',
      TOP_ASSISTS: 'Garçom',
      TOP_GOALKEEPER: 'Paredão',
    });
  });

  it('C11: o Paredão mostra o por jogo com vírgula e duas casas; o resto, a contagem', () => {
    expect(formatPerGame(1.33)).toBe('1,33');
    expect(formatPerGame(0)).toBe('0,00');
    expect(recordValueText('GOALKEEPER', 1.5)).toBe('1,50');
    expect(recordValueText('GOALS', 14)).toBe('14');
  });

  it('C11: o rótulo concorda no singular e no plural', () => {
    const p = player('a');
    expect(recordUnitText('GOALS', 14, p)).toBe('gols');
    expect(recordUnitText('GOALS', 1, p)).toBe('gol');
    expect(recordUnitText('ASSISTS', 1, p)).toBe('assistência');
    expect(recordUnitText('WINS', 3, p)).toBe('vitórias');
    expect(recordUnitText('MVPS', 2, p)).toBe('vezes Craque');
    expect(recordUnitText('MVPS', 1, p)).toBe('vez Craque');
    expect(recordUnitText('FLOPS', 2, p)).toBe('vezes Perna de Pau');
  });

  it('C11: o Paredão diz "por jogo" e quantos jogos no gol, das estatísticas do goleiro', () => {
    expect(recordUnitText('GOALKEEPER', 1.33, player('g', 5))).toBe('por jogo · 5 jogos');
    expect(recordUnitText('GOALKEEPER', 0, player('g', 1))).toBe('por jogo · 1 jogo');
  });

  it('C11: o mínimo de jogos no gol', () => {
    expect(goalkeeperMinimumText(3)).toBe('Precisa de 3 jogos no gol para entrar no Paredão');
    expect(goalkeeperMinimumText(1)).toBe('Precisa de 1 jogo no gol para entrar no Paredão');
  });
});

describe('recordRows (C11, C13)', () => {
  const players = [player('zé'), player('tião'), player('biel')];

  it('C11: empate no 1º põe todos como líderes; o resto é o 2º e o 3º com a posição da API', () => {
    const record: PlayerRecord = {
      category: 'GOALS',
      entries: [
        { membershipId: 'zé', rank: 1, value: 9 },
        { membershipId: 'tião', rank: 1, value: 9 },
        { membershipId: 'biel', rank: 3, value: 7 },
      ],
    };
    const { leaders, rest } = recordRows(record, players);
    expect(leaders.map((r) => r.player.membershipId)).toEqual(['zé', 'tião']);
    expect(rest.map((r) => [r.player.membershipId, r.entry.rank])).toEqual([['biel', 3]]);
  });

  it('C13: recorde vazio não tem líder nem resto', () => {
    expect(recordRows({ category: 'ASSISTS', entries: [] }, players)).toEqual({
      leaders: [],
      rest: [],
    });
  });

  it('quem não está na lista do ranking some em vez de quebrar a tela', () => {
    const record: PlayerRecord = {
      category: 'WINS',
      entries: [{ membershipId: 'fantasma', rank: 1, value: 2 }],
    };
    expect(recordRows(record, players).leaders).toEqual([]);
  });
});
