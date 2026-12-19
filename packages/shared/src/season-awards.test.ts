import { describe, expect, it } from 'vitest';
import { SEASON_AWARD_CATEGORIES } from '@fut-stats/domain';
import { SEASON_AWARD_LABELS, SEASON_AWARD_SHORT_LABELS } from './season-awards';

describe('nomes dos prêmios da temporada', () => {
  it('os nomes finais do Avulso do Ano e da Revelação do Ano', () => {
    expect(SEASON_AWARD_LABELS.CASUAL_OF_THE_YEAR).toBe('Avulso do Ano');
    expect(SEASON_AWARD_LABELS.BREAKTHROUGH).toBe('Revelação do Ano');
    expect(Object.keys(SEASON_AWARD_LABELS)).toEqual([...SEASON_AWARD_CATEGORIES]);
  });

  it('as etiquetas curtas são iguais aos nomes, menos a Revelação', () => {
    expect(Object.keys(SEASON_AWARD_SHORT_LABELS)).toEqual([...SEASON_AWARD_CATEGORIES]);
    for (const category of SEASON_AWARD_CATEGORIES) {
      expect(SEASON_AWARD_SHORT_LABELS[category]).toBe(
        category === 'BREAKTHROUGH' ? 'Revelação' : SEASON_AWARD_LABELS[category],
      );
    }
  });
});
