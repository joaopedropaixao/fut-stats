import type { SeasonAwardsView } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { config } from './fixtures';
import { ClosedPanel, PrizeList } from './panels';

const view = (over: Partial<SeasonAwardsView> = {}) =>
  ({
    season: 2026,
    seasonNumber: 1,
    status: 'CLOSED',
    endReason: 'ADMIN_CLOSED',
    config: config(),
    progress: { voted: 12, total: 18 },
    permissions: { reveal: true },
    revealStarted: false,
    ...over,
  }) as unknown as SeasonAwardsView;

const text = (html: string) => html.replaceAll(/<[^>]+>/g, '');

describe('votação fechada (V23)', () => {
  it('antes de liberar: prêmios guardados até a confraternização (nunca "festa") e ninguém vê o resultado', () => {
    const out = text(renderToString(<ClosedPanel view={view()} />));
    expect(out).toContain('Prêmios guardados até a confraternização');
    expect(out).toContain('Ninguém vê o resultado antes de o admin liberar');
    expect(out.toLowerCase()).not.toContain('festa');
  });

  it('depois da primeira liberação a linha "Ninguém vê o resultado" some', () => {
    const out = text(renderToString(<ClosedPanel view={view({ revealStarted: true })} />));
    expect(out).toContain('Premiação liberada');
    expect(out).not.toContain('Ninguém vê o resultado');
  });
});

describe('cards de momento da premiação', () => {
  it('a lista dos prêmios tem contorno grosso, sombra dura e entrada (nunca card chapado)', () => {
    const html = renderToString(<PrizeList view={view()} />);
    expect(html).toContain('moment-frame');
    expect(html).toContain('animate-moment-in');
    expect(html).toContain('5px 5px 0');
  });
});
