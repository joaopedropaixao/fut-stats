import { describe, expect, it } from 'vitest';
import type { Position } from '../core';
import {
  rankingEligible,
  recordBadges,
  recordEligible,
  records,
  type RecordPlayer,
} from './records';
import { playerStats, type PlayerRoundRecord } from './stats';

const round = (over: Partial<PlayerRoundRecord> = {}): PlayerRoundRecord => ({
  result: 'WIN',
  goals: 0,
  assists: 0,
  ownGoals: 0,
  score: 7,
  mvp: false,
  flop: false,
  playedAsGoalkeeper: false,
  goalsConceded: 0,
  ...over,
});

/** Jogador de linha com os números dados, numa rodada só. */
function player(
  id: string,
  nickname: string,
  over: Partial<PlayerRoundRecord> = {},
  primaryPosition: Position = 'MIDFIELDER',
): RecordPlayer {
  return { id, nickname, primaryPosition, stats: playerStats([round(over)]) };
}

/** Goleiro com um jogo no gol por entrada de `conceded`. */
function keeper(id: string, nickname: string, conceded: number[]): RecordPlayer {
  return {
    id,
    nickname,
    primaryPosition: 'GOALKEEPER',
    stats: playerStats(
      conceded.map((goalsConceded) => round({ playedAsGoalkeeper: true, goalsConceded })),
    ),
  };
}

const OPTIONS = { minGoalkeeperGames: 3 };
const byCategory = (list: ReturnType<typeof records>, category: string) =>
  list.find((r) => r.category === category)!;

describe('rankingEligible', () => {
  const off = { casualsInRanking: false };
  const on = { casualsInRanking: true };

  it('C1: ativo mensalista entra, com o interruptor desligado ou ligado', () => {
    expect(rankingEligible({ active: true, playerType: 'MONTHLY' }, off)).toBe(true);
    expect(rankingEligible({ active: true, playerType: 'MONTHLY' }, on)).toBe(true);
  });

  it('C1: ativo avulso só entra com o interruptor ligado', () => {
    expect(rankingEligible({ active: true, playerType: 'CASUAL' }, off)).toBe(false);
    expect(rankingEligible({ active: true, playerType: 'CASUAL' }, on)).toBe(true);
  });

  it('C1: inativo fica fora, de qualquer tipo, mesmo com o interruptor ligado', () => {
    expect(rankingEligible({ active: false, playerType: 'MONTHLY' }, on)).toBe(false);
    expect(rankingEligible({ active: false, playerType: 'CASUAL' }, on)).toBe(false);
  });
});

describe('recordEligible', () => {
  const off = { casualsInRanking: false };

  it('C2: elegível com 1 rodada jogada entra', () => {
    expect(recordEligible({ active: true, playerType: 'MONTHLY', games: 1 }, off)).toBe(true);
  });

  it('C2: elegível sem rodada jogada fica fora', () => {
    expect(recordEligible({ active: true, playerType: 'MONTHLY', games: 0 }, off)).toBe(false);
  });

  it('C2: avulso com o interruptor desligado fica fora, mesmo com 3 jogos', () => {
    expect(recordEligible({ active: true, playerType: 'CASUAL', games: 3 }, off)).toBe(false);
  });

  it('C2: avulso com o interruptor ligado e jogos entra', () => {
    expect(
      recordEligible({ active: true, playerType: 'CASUAL', games: 3 }, { casualsInRanking: true }),
    ).toBe(true);
  });

  it('inativo fica fora, mesmo com jogos', () => {
    expect(recordEligible({ active: false, playerType: 'MONTHLY', games: 10 }, off)).toBe(false);
  });
});

describe('records', () => {
  it('C1: traz as 5 categorias na ordem da tabela, com o pódio e o valor', () => {
    const list = records(
      [
        player('a', 'Ana', { goals: 3, assists: 1, mvp: true }),
        player('b', 'Beto', { goals: 2, assists: 4, flop: true, result: 'LOSS' }),
        player('c', 'Caio', { goals: 1, assists: 2, result: 'DRAW' }),
        player('d', 'Duda', { goals: 1 }),
        keeper('g', 'Gol', [1, 2, 1]),
      ],
      OPTIONS,
    );
    expect(list.map((r) => r.category)).toEqual(['GOALS', 'ASSISTS', 'GOALKEEPER', 'WINS', 'MVPS']);
    expect(byCategory(list, 'GOALS').entries).toEqual([
      { id: 'a', rank: 1, value: 3 },
      { id: 'b', rank: 2, value: 2 },
      { id: 'c', rank: 3, value: 1 },
      { id: 'd', rank: 3, value: 1 },
    ]);
    expect(byCategory(list, 'ASSISTS').entries).toEqual([
      { id: 'b', rank: 1, value: 4 },
      { id: 'c', rank: 2, value: 2 },
      { id: 'a', rank: 3, value: 1 },
    ]);
    expect(byCategory(list, 'MVPS').entries).toEqual([{ id: 'a', rank: 1, value: 1 }]);
    expect(byCategory(list, 'GOALKEEPER').entries).toEqual([{ id: 'g', rank: 1, value: 1.33 }]);
  });

  it('C2: empate no topo divide a posição e o seguinte é 3º; empate sai pelo apelido', () => {
    const list = records(
      [
        player('z', 'Zé', { goals: 5 }),
        player('b', 'Biel', { goals: 5 }),
        player('c', 'Caio', { goals: 2 }),
      ],
      OPTIONS,
    );
    expect(byCategory(list, 'GOALS').entries).toEqual([
      { id: 'b', rank: 1, value: 5 },
      { id: 'z', rank: 1, value: 5 },
      { id: 'c', rank: 3, value: 2 },
    ]);
  });

  it('o pódio corta quem está depois do 3º (empate no 3º entra todo)', () => {
    const list = records(
      [
        player('a', 'Ana', { goals: 9 }),
        player('b', 'Beto', { goals: 8 }),
        player('c', 'Caio', { goals: 7 }),
        player('d', 'Duda', { goals: 6 }),
      ],
      OPTIONS,
    );
    expect(byCategory(list, 'GOALS').entries.map((e) => e.id)).toEqual(['a', 'b', 'c']);
  });

  it('C3: ninguém fez assistência: entries vazio', () => {
    const list = records([player('a', 'Ana', { goals: 1 })], OPTIONS);
    expect(byCategory(list, 'ASSISTS').entries).toEqual([]);
  });

  it('valor zero não entra em nenhum recorde de contagem', () => {
    const list = records([player('a', 'Ana', { result: 'LOSS' })], OPTIONS);
    for (const category of ['GOALS', 'ASSISTS', 'WINS', 'MVPS']) {
      expect(byCategory(list, category).entries).toEqual([]);
    }
  });

  it('gol contra não conta na Artilharia', () => {
    const list = records([player('a', 'Ana', { ownGoals: 3 })], OPTIONS);
    expect(byCategory(list, 'GOALS').entries).toEqual([]);
  });

  it('WINS conta vitórias, não jogos', () => {
    const list = records(
      [player('a', 'Ana', { result: 'WIN' }), player('b', 'Beto', { result: 'DRAW' })],
      OPTIONS,
    );
    expect(byCategory(list, 'WINS').entries).toEqual([{ id: 'a', rank: 1, value: 1 }]);
  });

  it('C4: Paredão só com o mínimo de jogos no gol; menos gols por jogo é melhor', () => {
    const list = records(
      [keeper('a', 'Abel', [0]), keeper('b', 'Bruno', [1, 2, 1]), keeper('c', 'Caco', [3, 3, 3])],
      OPTIONS,
    );
    expect(byCategory(list, 'GOALKEEPER').entries).toEqual([
      { id: 'b', rank: 1, value: 1.33 },
      { id: 'c', rank: 2, value: 3 },
    ]);
  });

  it('Paredão: empate por jogo divide a posição', () => {
    const list = records(
      [keeper('a', 'Abel', [1, 1, 1]), keeper('b', 'Bruno', [2, 0, 1])],
      OPTIONS,
    );
    expect(byCategory(list, 'GOALKEEPER').entries).toEqual([
      { id: 'a', rank: 1, value: 1 },
      { id: 'b', rank: 1, value: 1 },
    ]);
  });

  it('C4: minGoalkeeperGames 1 deixa o goleiro de 1 jogo entrar', () => {
    const list = records([keeper('a', 'Abel', [0])], { minGoalkeeperGames: 1 });
    expect(byCategory(list, 'GOALKEEPER').entries).toEqual([{ id: 'a', rank: 1, value: 0 }]);
  });

  it('C5: jogador de linha que jogou de goleiro não entra no Paredão', () => {
    const linha: RecordPlayer = {
      id: 'l',
      nickname: 'Linha',
      primaryPosition: 'DEFENDER',
      stats: playerStats([
        round({ playedAsGoalkeeper: true }),
        round({ playedAsGoalkeeper: true }),
        round({ playedAsGoalkeeper: true }),
      ]),
    };
    expect(byCategory(records([linha], OPTIONS), 'GOALKEEPER').entries).toEqual([]);
  });

  it('podium ajustável', () => {
    const list = records([player('a', 'Ana', { goals: 3 }), player('b', 'Beto', { goals: 2 })], {
      ...OPTIONS,
      podium: 1,
    });
    expect(byCategory(list, 'GOALS').entries.map((e) => e.id)).toEqual(['a']);
  });

  it('sem jogadores: 5 categorias vazias', () => {
    const list = records([], OPTIONS);
    expect(list).toHaveLength(5);
    expect(list.every((r) => r.entries.length === 0)).toBe(true);
  });
});

describe('recordBadges', () => {
  it('C2: quem está em 1º em Artilharia, Garçom e Paredão leva o selo; empate leva todos', () => {
    const list = records(
      [
        player('a', 'Ana', { goals: 4, assists: 1 }),
        player('b', 'Beto', { goals: 4, assists: 3 }),
        player('c', 'Caio', { goals: 1, assists: 1 }),
        keeper('g', 'Gol', [0, 1, 0]),
      ],
      OPTIONS,
    );
    const badges = recordBadges(list);
    expect(badges.get('a')).toEqual(['TOP_SCORER']);
    expect(badges.get('b')).toEqual(['TOP_SCORER', 'TOP_ASSISTS']);
    expect(badges.get('g')).toEqual(['TOP_GOALKEEPER']);
    expect(badges.has('c')).toBe(false);
  });

  it('C3: recorde vazio não dá selo', () => {
    const list = records([player('a', 'Ana', { result: 'LOSS' })], OPTIONS);
    expect(recordBadges(list).size).toBe(0);
  });

  it('Mais vitórias e Craques não dão selo', () => {
    const list = records(
      [player('a', 'Ana', { mvp: true }), player('b', 'Beto', { flop: true })],
      OPTIONS,
    );
    expect(recordBadges(list).size).toBe(0);
  });

  it('quem é 2º não leva selo', () => {
    const list = records(
      [player('a', 'Ana', { goals: 3 }), player('b', 'Beto', { goals: 2 })],
      OPTIONS,
    );
    expect(recordBadges(list).has('b')).toBe(false);
  });
});
