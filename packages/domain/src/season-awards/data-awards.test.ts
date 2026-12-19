import { describe, expect, it } from 'vitest';
import type { PlayerType, Position } from '../core';
import { playerStats, type PlayerRoundRecord } from '../ranking';
import { isInSeason } from '../season';
import { seasonDataAwards, type SeasonDataPlayer } from './data-awards';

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

function player(
  id: string,
  rounds: Partial<PlayerRoundRecord>[],
  over: Partial<SeasonDataPlayer> & { position?: Position; type?: PlayerType } = {},
): SeasonDataPlayer {
  return {
    id,
    nickname: id,
    primaryPosition: over.position ?? 'MIDFIELDER',
    playerType: over.type ?? 'MONTHLY',
    active: over.active ?? true,
    stats: playerStats(rounds.map(round)),
  };
}

const options = { minRatedGames: 2, minGoalkeeperGames: 2 };
const award = (list: ReturnType<typeof seasonDataAwards>, category: string) =>
  list.find((a) => a.category === category)!;

describe('seasonDataAwards', () => {
  it('V7: os 6 prêmios dos números, na ordem de liberação, com o pódio gravado', () => {
    const players = [
      player('ana', [
        { goals: 3, assists: 1, score: 8 },
        { goals: 2, assists: 0, score: 9 },
      ]),
      player('bia', [
        { goals: 1, assists: 4, score: 6 },
        { goals: 1, assists: 2, mvp: true, score: 7 },
      ]),
      player('cris', [
        { result: 'LOSS', goals: 0, score: 5 },
        { result: 'LOSS', score: 6, mvp: true },
      ]),
      player(
        'dida',
        [
          { playedAsGoalkeeper: true, goalsConceded: 1, score: 8 },
          { playedAsGoalkeeper: true, goalsConceded: 2, score: 7 },
        ],
        { position: 'GOALKEEPER' },
      ),
    ];
    const result = seasonDataAwards(players, options);
    expect(result.map((a) => a.category)).toEqual([
      'TOP_SCORER',
      'TOP_ASSISTS',
      'TOP_GOALKEEPER',
      'MOST_WINS',
      'MOST_MVPS',
      'BEST_RATING',
    ]);
    expect(award(result, 'TOP_SCORER').entries).toEqual([
      { id: 'ana', rank: 1, value: 5 },
      { id: 'bia', rank: 2, value: 2 },
    ]);
    expect(award(result, 'TOP_ASSISTS').entries[0]).toEqual({ id: 'bia', rank: 1, value: 6 });
    expect(award(result, 'TOP_GOALKEEPER').entries).toEqual([{ id: 'dida', rank: 1, value: 1.5 }]);
    expect(award(result, 'MOST_MVPS').entries.map((e) => [e.id, e.rank, e.value])).toEqual([
      ['bia', 1, 1],
      ['cris', 1, 1],
    ]);
  });

  it('V7: Melhor nota é o ranking da temporada (média, mínimo de rodadas com nota) e grava o pódio', () => {
    const players = [
      player('ana', [{ score: 8 }, { score: 9 }]), // 8.5
      player('bia', [{ score: 7 }, { score: 8 }]), // 7.5
      player('cris', [{ score: 6 }, { score: 6 }]), // 6
      player('duda', [{ score: 5 }, { score: 5 }]), // 5: fora do pódio
      player('eva', [{ score: 10 }]), // 10, mas só 1 nota (mínimo 2): sem posição
    ];
    const best = award(seasonDataAwards(players, options), 'BEST_RATING');
    expect(best.entries).toEqual([
      { id: 'ana', rank: 1, value: 8.5 },
      { id: 'bia', rank: 2, value: 7.5 },
      { id: 'cris', rank: 3, value: 6 },
    ]);
  });

  it('V7: empate em 1º leva todos', () => {
    const players = [
      player('ana', [{ goals: 2 }, { goals: 1 }]),
      player('bia', [{ goals: 3 }]),
      player('cris', [{ goals: 1 }]),
    ];
    const top = award(seasonDataAwards(players, options), 'TOP_SCORER');
    expect(top.entries.filter((e) => e.rank === 1).map((e) => e.id)).toEqual(['ana', 'bia']);
  });

  it('V7: só entram os elegíveis (ativo; mensalista, ou avulso com o interruptor do grupo)', () => {
    const players = [
      player('ana', [{ goals: 1 }, { goals: 1 }]),
      player('inativo', [{ goals: 9 }, { goals: 9 }], { active: false }),
      player('avulso', [{ goals: 5 }, { goals: 5 }], { type: 'CASUAL' }),
    ];
    const off = award(seasonDataAwards(players, options), 'TOP_SCORER');
    expect(off.entries.map((e) => e.id)).toEqual(['ana']);
    const on = award(
      seasonDataAwards(players, { ...options, casualsInRanking: true }),
      'TOP_SCORER',
    );
    expect(on.entries.map((e) => e.id)).toEqual(['avulso', 'ana']);
  });

  it('V7: Paredão pede o mínimo de jogos no gol; sem ninguém, o prêmio fica vazio', () => {
    const players = [
      player('dida', [{ playedAsGoalkeeper: true, goalsConceded: 0 }], { position: 'GOALKEEPER' }),
    ];
    expect(award(seasonDataAwards(players, options), 'TOP_GOALKEEPER').entries).toEqual([]);
    expect(seasonDataAwards([], options).every((a) => a.entries.length === 0)).toBe(true);
  });

  it('V1: só contam as estatísticas das rodadas da temporada, pela data marcada em Brasília', () => {
    const rounds = [
      { scheduledAt: new Date('2026-12-19T12:00:00.000Z'), goals: 1 },
      { scheduledAt: new Date('2027-01-01T02:30:00.000Z'), goals: 2 }, // 31 dez 23h30: conta
      { scheduledAt: new Date('2027-01-01T03:30:00.000Z'), goals: 4 }, // 1 jan 00h30: não conta
    ];
    const inSeason = rounds.filter((r) => isInSeason(r.scheduledAt, 2026));
    const ana: SeasonDataPlayer = {
      id: 'ana',
      nickname: 'ana',
      primaryPosition: 'FORWARD',
      playerType: 'MONTHLY',
      active: true,
      stats: playerStats(inSeason.map((r) => round({ goals: r.goals }))),
    };
    expect(
      award(seasonDataAwards([ana], { minRatedGames: 1, minGoalkeeperGames: 1 }), 'TOP_SCORER')
        .entries,
    ).toEqual([{ id: 'ana', rank: 1, value: 3 }]);
  });
});
