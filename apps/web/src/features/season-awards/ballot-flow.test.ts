import { describe, expect, it } from 'vitest';
import {
  canAdvance,
  goTo,
  initBallot,
  isLastStep,
  picksNeeded,
  toSubmit,
  togglePick,
} from './ballot-flow';
import { ballot } from './fixtures';

const [keeper, defenders] = ballot() as [
  ReturnType<typeof ballot>[number],
  ReturnType<typeof ballot>[number],
];

describe('cédula: escolher no toque (V22)', () => {
  it('começa vazia no primeiro passo e não deixa avançar sem escolher', () => {
    const state = initBallot(ballot(), null);
    expect(state.step).toBe(0);
    expect(canAdvance(state, ballot())).toBe(false);
  });

  it('uma vaga: tocar escolhe, tocar no mesmo tira, tocar em outro troca', () => {
    let state = initBallot(ballot(), null);
    state = togglePick(state, keeper, 'paredao');
    expect(state.picks.GOALKEEPER).toEqual(['paredao']);
    expect(canAdvance(state, ballot())).toBe(true);
    state = togglePick(state, keeper, 'zeca');
    expect(state.picks.GOALKEEPER).toEqual(['zeca']);
    state = togglePick(state, keeper, 'zeca');
    expect(state.picks.GOALKEEPER).toEqual([]);
  });

  it('zagueiros pedem 2: só avança com os dois; o terceiro toque entra no lugar do mais antigo', () => {
    let state = goTo(initBallot(ballot(), null), 1, ballot());
    state = togglePick(state, defenders, 'rafa');
    expect(canAdvance(state, ballot())).toBe(false);
    state = togglePick(state, defenders, 'tiao');
    expect(canAdvance(state, ballot())).toBe(true);
    state = togglePick(state, defenders, 'nico');
    expect(state.picks.DEFENDERS).toEqual(['tiao', 'nico']);
  });

  it('pede o `picks` que a API mandou, já ajustado quando há poucos candidatos', () => {
    const few = { ...defenders, picks: 1, candidates: defenders.candidates.slice(0, 1) };
    expect(picksNeeded(few)).toBe(1);
    const state = togglePick(initBallot([few], null), few, 'rafa');
    expect(canAdvance(state, [few])).toBe(true);
  });

  it('VOLTAR e PRÓXIMA ficam dentro dos passos', () => {
    const state = initBallot(ballot(), null);
    expect(goTo(state, -1, ballot()).step).toBe(0);
    expect(goTo(state, 9, ballot()).step).toBe(1);
    expect(isLastStep(goTo(state, 1, ballot()), ballot())).toBe(true);
    expect(isLastStep(state, ballot())).toBe(false);
  });

  it('"Mudar meu voto" parte do voto enviado e ignora quem saiu da lista', () => {
    const state = initBallot(ballot(), [
      { category: 'GOALKEEPER', candidateIds: ['paredao'] },
      { category: 'DEFENDERS', candidateIds: ['rafa', 'fantasma'] },
    ]);
    expect(state.picks.GOALKEEPER).toEqual(['paredao']);
    expect(state.picks.DEFENDERS).toEqual(['rafa']);
  });

  it('o envio leva todas as categorias da cédula, na ordem', () => {
    let state = initBallot(ballot(), null);
    state = togglePick(state, keeper, 'zeca');
    expect(toSubmit(state, ballot())).toEqual({
      picks: [
        { category: 'GOALKEEPER', candidateIds: ['zeca'] },
        { category: 'DEFENDERS', candidateIds: [] },
      ],
    });
  });
});
