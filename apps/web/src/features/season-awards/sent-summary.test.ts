import type { SeasonAwardsView } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import { ballot } from './fixtures';
import { sentSummary } from './sent-summary';

const view = (picks: SeasonAwardsView['me']['picks']) =>
  ({ ballot: ballot(), me: { picks } }) as unknown as SeasonAwardsView;

describe('resumo do voto enviado (V22)', () => {
  it('lista cada categoria da cédula com quem recebeu o voto, na ordem do toque', () => {
    const rows = sentSummary(
      view([
        { category: 'GOALKEEPER', candidateIds: ['zeca'] },
        { category: 'DEFENDERS', candidateIds: ['nico', 'rafa'] },
      ]),
    );
    expect(rows.map((r) => r.label)).toEqual(['Melhor goleiro', 'Melhores zagueiros']);
    expect(rows[0]?.picked.map((c) => c.nickname)).toEqual(['ZECA']);
    expect(rows[1]?.picked.map((c) => c.nickname)).toEqual(['NICO', 'RAFA']);
    expect(rows[1]?.picked[0]?.guest).toBe(true);
  });

  it('sem voto enviado, as linhas vêm vazias; quem saiu da lista não aparece', () => {
    expect(sentSummary(view(null)).every((r) => r.picked.length === 0)).toBe(true);
    const rows = sentSummary(view([{ category: 'GOALKEEPER', candidateIds: ['fantasma'] }]));
    expect(rows[0]?.picked).toEqual([]);
  });
});
