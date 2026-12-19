import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { summary } from './fixtures';
import { SummaryCard } from './summary-card';

const render = (node: React.ReactElement) => renderToString(<MemoryRouter>{node}</MemoryRouter>);

describe('card dos melhores do ano (V21)', () => {
  it('votação aberta: título, contagem, prazo e a tecla amarela que leva à cédula', () => {
    const html = render(<SummaryCard summary={summary()} />);
    expect(html).toContain('Melhores do ano');
    expect(html).toContain('Votação aberta');
    expect(html).toContain('12 de 18 já votaram');
    expect(html).toContain('href="/premiacao/2026/votar"');
    expect(html).toContain('bg-accent');
    expect(html).toContain('moment-frame');
    expect(html).toContain('animate-moment-in');
  });

  it('já votou: "Você já votou" e "Mudar voto"', () => {
    const html = render(<SummaryCard summary={summary({ me: { canVote: true, voted: true } })} />);
    expect(html).toContain('Você já votou');
    expect(html).toContain('Mudar voto');
  });

  it('encerrada: sem prazo nem medidor, "prêmios na confraternização", e a tecla leva à premiação', () => {
    const html = render(<SummaryCard summary={summary({ status: 'CLOSED' })} />);
    expect(html).toContain('Votação encerrada');
    expect(html).toContain('confraternização');
    expect(html).not.toContain('role="meter"');
    expect(html).toContain('href="/premiacao/2026"');
  });

  it('quem não vota só acompanha: a tecla leva à premiação, não à cédula', () => {
    const html = render(
      <SummaryCard summary={summary({ me: { canVote: false, voted: false } })} />,
    );
    expect(html).toContain('Ver votação');
    expect(html).toContain('href="/premiacao/2026"');
    expect(html).not.toContain('/votar');
  });
});
