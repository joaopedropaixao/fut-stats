import type { SeasonAwardsView } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BallotSent } from './ballot-sent';
import { ballot, candidate } from './fixtures';

describe('"Voto enviado!" com apelido comprido', () => {
  it('o apelido de 10 letras fica numa linha só, inteiro (R15)', () => {
    const long = { ...candidate('mmmmmmmmmm') };
    long.nickname = 'MMMMMMMMMM';
    const view = {
      deadline: '2026-12-24T16:33:00.000Z',
      ballot: [{ ...ballot()[0]!, candidates: [long] }],
      me: { picks: [{ category: 'GOALKEEPER', candidateIds: ['mmmmmmmmmm'] }] },
    } as unknown as SeasonAwardsView;
    const html = renderToString(<BallotSent view={view} onChange={() => {}} />);
    expect(html).toContain('MMMMMMMMMM');
    expect(html).toContain('whitespace-nowrap">MMMMMMMMMM');
    expect(html).toContain('min-w-0');
    expect(html).not.toContain('truncate');
  });
});
