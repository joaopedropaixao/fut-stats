import { describe, expect, it } from 'vitest';
import { summary } from './fixtures';
import { summaryContent } from './summary-text';

describe('card dos melhores do ano no Início (V21)', () => {
  it('votação aberta e ainda não votei: VOTAR', () => {
    const content = summaryContent(summary());
    expect(content.status).toBe('Votação aberta');
    expect(content.key).toBe('Votar');
  });

  it('já votei: "Mudar voto"', () => {
    expect(summaryContent(summary({ me: { canVote: true, voted: true } })).key).toBe('Mudar voto');
  });

  it('quem não vota só acompanha', () => {
    expect(summaryContent(summary({ me: { canVote: false, voted: false } })).key).toBe(
      'Ver votação',
    );
  });

  it('encerrada: prêmios na confraternização', () => {
    const content = summaryContent(summary({ status: 'CLOSED' }));
    expect(content.status).toBe('Votação encerrada');
    expect(content.body).toContain('confraternização');
  });

  it('liberada: avisa e leva à premiação', () => {
    const content = summaryContent(summary({ status: 'REVEALED' }));
    expect(content.status).toBe('Liberou a premiação dos melhores do ano!');
    expect(content.key).toBe('Ver a premiação');
  });
});
