import { describe, expect, it } from 'vitest';
import { tallySeasonAwards, type AwardsTiebreak } from './tally';

const ballot = (voterId: string, ...picks: [string, string[]][]) => ({
  voterId,
  picks: picks.map(([category, candidateIds]) => ({ category, candidateIds })),
});

const config = [
  { category: 'GOALKEEPER', picks: 1 },
  { category: 'DEFENDERS', picks: 2 },
] as const;

const tiebreak = (entries: Record<string, [number | null, number]>): AwardsTiebreak =>
  new Map(Object.entries(entries).map(([id, [average, games]]) => [id, { average, games }]));

const winnersOf = (result: ReturnType<typeof tallySeasonAwards>, category: string) =>
  result.find((r) => r.category === category)!.winners;

describe('tallySeasonAwards', () => {
  it('mais votos vence; cada categoria tem as vagas configuradas', () => {
    const result = tallySeasonAwards(
      [
        ballot('v1', ['GOALKEEPER', ['g1']], ['DEFENDERS', ['d1', 'd2']]),
        ballot('v2', ['GOALKEEPER', ['g1']], ['DEFENDERS', ['d1', 'd3']]),
        ballot('v3', ['GOALKEEPER', ['g2']], ['DEFENDERS', ['d1', 'd2']]),
      ],
      config,
      tiebreak({}),
    );
    expect(winnersOf(result, 'GOALKEEPER')).toEqual([{ candidateId: 'g1', votes: 2 }]);
    expect(winnersOf(result, 'DEFENDERS')).toEqual([
      { candidateId: 'd1', votes: 3 },
      { candidateId: 'd2', votes: 2 },
    ]);
  });

  it('V5: empate na 2ª vaga de zagueiro desempata pela média da temporada', () => {
    const result = tallySeasonAwards(
      [
        ballot('v1', ['GOALKEEPER', ['g1']], ['DEFENDERS', ['d1', 'd2']]),
        ballot('v2', ['GOALKEEPER', ['g1']], ['DEFENDERS', ['d1', 'd3']]),
      ],
      config,
      tiebreak({ d2: [6.5, 5], d3: [7.2, 3] }),
    );
    expect(winnersOf(result, 'DEFENDERS')).toEqual([
      { candidateId: 'd1', votes: 2 },
      { candidateId: 'd3', votes: 1 },
    ]);
  });

  it('V5: média nula fica por último; depois pesa mais jogos', () => {
    const votes = [
      ballot('v1', ['DEFENDERS', ['d1', 'd2']]),
      ballot('v2', ['DEFENDERS', ['d1', 'd3']]),
    ];
    const cfg = [{ category: 'DEFENDERS', picks: 2 }] as const;
    expect(
      winnersOf(
        tallySeasonAwards(votes, cfg, tiebreak({ d2: [null, 9], d3: [5, 1] })),
        'DEFENDERS',
      ).map((w) => w.candidateId),
    ).toEqual(['d1', 'd3']);
    expect(
      winnersOf(
        tallySeasonAwards(votes, cfg, tiebreak({ d2: [6, 4], d3: [6, 2] })),
        'DEFENDERS',
      ).map((w) => w.candidateId),
    ).toEqual(['d1', 'd2']);
  });

  it('V5: persistindo o empate, os empatados dividem a vaga (todos entram)', () => {
    const result = tallySeasonAwards(
      [
        ballot('v1', ['DEFENDERS', ['d1', 'd2']]),
        ballot('v2', ['DEFENDERS', ['d1', 'd3']]),
        ballot('v3', ['DEFENDERS', ['d1', 'd4']]),
      ],
      [{ category: 'DEFENDERS', picks: 2 }],
      tiebreak({ d2: [6, 4], d3: [6, 4], d4: [6, 4] }),
    );
    expect(winnersOf(result, 'DEFENDERS').map((w) => w.candidateId)).toEqual([
      'd1',
      'd2',
      'd3',
      'd4',
    ]);
  });

  it('V5: empate em 1º na categoria de uma vaga também divide', () => {
    const result = tallySeasonAwards(
      [ballot('v1', ['GOALKEEPER', ['g1']]), ballot('v2', ['GOALKEEPER', ['g2']])],
      [{ category: 'GOALKEEPER', picks: 1 }],
      tiebreak({ g1: [7, 3], g2: [7, 3] }),
    );
    expect(
      winnersOf(result, 'GOALKEEPER')
        .map((w) => w.candidateId)
        .sort(),
    ).toEqual(['g1', 'g2']);
  });

  it('V6: categoria sem votos, ou sem cédula nenhuma, fica sem vencedor', () => {
    const none = tallySeasonAwards([], config, tiebreak({}));
    expect(none.map((r) => [r.category, r.winners])).toEqual([
      ['GOALKEEPER', []],
      ['DEFENDERS', []],
    ]);
    const onlyOne = tallySeasonAwards([ballot('v1', ['GOALKEEPER', ['g1']])], config, tiebreak({}));
    expect(winnersOf(onlyOne, 'DEFENDERS')).toEqual([]);
  });

  it('com menos votados que vagas, só quem teve voto entra', () => {
    const result = tallySeasonAwards(
      [ballot('v1', ['DEFENDERS', ['d1']])],
      [{ category: 'DEFENDERS', picks: 2 }],
      tiebreak({}),
    );
    expect(winnersOf(result, 'DEFENDERS')).toEqual([{ candidateId: 'd1', votes: 1 }]);
  });

  it('ignora votos em categorias fora da configuração e a repetição do mesmo candidato na cédula', () => {
    const result = tallySeasonAwards(
      [
        ballot('v1', ['GOALKEEPER', ['g1']], ['FORWARD', ['f1']]),
        ballot('v2', ['GOALKEEPER', ['g1', 'g1']]),
      ],
      [{ category: 'GOALKEEPER', picks: 1 }],
      tiebreak({}),
    );
    expect(result).toHaveLength(1);
    expect(winnersOf(result, 'GOALKEEPER')).toEqual([{ candidateId: 'g1', votes: 2 }]);
  });
});
