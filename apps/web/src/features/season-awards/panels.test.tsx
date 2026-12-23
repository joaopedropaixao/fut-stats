import type { SeasonAwardsView } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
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

const renderClosed = () =>
  renderToString(
    <MemoryRouter>
      <ClosedPanel view={view()} />
    </MemoryRouter>,
  );

describe('votação fechada (V23)', () => {
  it('antes de liberar: prêmios guardados até a confraternização (nunca "festa") e ninguém vê o resultado', () => {
    const out = text(renderClosed());
    expect(out).toContain('Prêmios guardados até a confraternização');
    expect(out).toContain('Ninguém vê o resultado antes de o admin liberar');
    expect(out.toLowerCase()).not.toContain('festa');
  });

  it('o caminho para os pacotinhos (o admin libera de lá)', () => {
    const html = renderClosed();
    expect(html).toContain('href="/premiacao/2026/abrir"');
    expect(text(html)).toContain('Ver os pacotinhos');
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
