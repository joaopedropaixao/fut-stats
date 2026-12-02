import type { PlayerRecord, RankingPlayer } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import {
  BADGE_LABELS,
  formatPerGame,
  goalkeeperMinimumText,
  hiddenText,
  MAX_TIED_FACES,
  recordGroups,
  recordGroupUnitText,
  recordUnitText,
  recordValueText,
  RECORD_TITLES,
  visibleRows,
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
    avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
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
  it('C11: os cinco nomes e os três selos', () => {
    expect(Object.values(RECORD_TITLES)).toEqual([
      'Artilharia',
      'Garçom',
      'Paredão',
      'Mais vitórias',
      'Mais Craques',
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

describe('recordGroups, visibleRows (C11, C13)', () => {
  const players = ['zé', 'tião', 'biel', 'ana', 'bia', 'caio', 'duda'].map((id) => player(id));
  const entries = (...list: [string, number][]) =>
    list.map(([membershipId, rank]) => ({ membershipId, rank, value: 9 }));

  it('C11: empate no 1º vira um grupo só; 2º e 3º vêm com a posição da API', () => {
    const record: PlayerRecord = {
      category: 'GOALS',
      entries: entries(['zé', 1], ['tião', 1], ['biel', 3]),
    };
    const groups = recordGroups(record, players);
    expect(groups.map((g) => [g.rank, g.rows.map((r) => r.player.membershipId)])).toEqual([
      [1, ['zé', 'tião']],
      [3, ['biel']],
    ]);
  });

  it('C11: 1º, empate no 2º e no 3º: um grupo por posição, na ordem', () => {
    const record: PlayerRecord = {
      category: 'WINS',
      entries: entries(['zé', 1], ['tião', 2], ['biel', 2], ['ana', 4]),
    };
    expect(recordGroups(record, players).map((g) => [g.rank, g.rows.length])).toEqual([
      [1, 1],
      [2, 2],
      [4, 1],
    ]);
  });

  it('C13: recorde vazio não tem grupo', () => {
    expect(recordGroups({ category: 'ASSISTS', entries: [] }, players)).toEqual([]);
  });

  it('quem não está na lista do ranking some em vez de quebrar a tela', () => {
    const record: PlayerRecord = {
      category: 'WINS',
      entries: [{ membershipId: 'fantasma', rank: 1, value: 2 }],
    };
    expect(recordGroups(record, players)).toEqual([]);
  });

  it('C11: até 5 rostos; o resto vira "+N" com os nomes por extenso', () => {
    const record: PlayerRecord = {
      category: 'WINS',
      entries: entries(...players.map((p) => [p.membershipId, 1] as [string, number])),
    };
    const rows = recordGroups(record, players)[0]!.rows;
    const { shown, hidden } = visibleRows(rows, 'ninguem');
    expect(MAX_TIED_FACES).toBe(5);
    expect(shown.map((r) => r.player.membershipId)).toEqual(['zé', 'tião', 'biel', 'ana', 'bia']);
    expect(hidden.map((r) => r.player.membershipId)).toEqual(['caio', 'duda']);
    expect(hiddenText(hidden)).toBe('mais 2: caio, duda');
  });

  it('C11: 5 empatados ou menos não têm "+N"', () => {
    const record: PlayerRecord = {
      category: 'WINS',
      entries: entries(['zé', 1], ['tião', 1], ['biel', 1], ['ana', 1], ['bia', 1]),
    };
    expect(visibleRows(recordGroups(record, players)[0]!.rows, 'zé').hidden).toEqual([]);
  });

  it('C11: se eu ficaria no "+N", entro no lugar do último rosto', () => {
    const record: PlayerRecord = {
      category: 'WINS',
      entries: entries(...players.map((p) => [p.membershipId, 1] as [string, number])),
    };
    const { shown, hidden } = visibleRows(recordGroups(record, players)[0]!.rows, 'duda');
    expect(shown.map((r) => r.player.membershipId)).toEqual(['zé', 'tião', 'biel', 'ana', 'duda']);
    expect(hidden.map((r) => r.player.membershipId)).toEqual(['caio', 'bia']);
  });

  it('C11: o rótulo do empate vale para todos (no Paredão, só "por jogo")', () => {
    expect(recordGroupUnitText('WINS', 5)).toBe('vitórias');
    expect(recordGroupUnitText('GOALS', 1)).toBe('gol');
    expect(recordGroupUnitText('GOALKEEPER', 1.33)).toBe('por jogo');
  });
});
