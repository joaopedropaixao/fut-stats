import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CloseSummary } from './admin-panel';

const text = (voted: number, total: number) =>
  renderToString(<CloseSummary voted={voted} total={total} />).replaceAll(/<[^>]+>/g, '');

describe('aviso de encerrar a votação da premiação (V23)', () => {
  it('com X < Y, diz "Só X de Y votaram. Encerrar mesmo assim?"', () => {
    expect(text(5, 12)).toContain('Só 5 de 12 votaram. Encerrar mesmo assim?');
    expect(text(0, 3)).toContain('Só 0 de 3 votaram. Encerrar mesmo assim?');
  });

  it('com todos, só informa, sem a pergunta', () => {
    const out = text(12, 12);
    expect(out).toContain('Todos os 12 votaram.');
    expect(out).not.toContain('mesmo assim');
    expect(text(1, 1)).toContain('Todos votaram.');
  });

  it('diz que os prêmios ficam guardados até a confraternização', () => {
    expect(text(5, 12)).toContain('guardados até a confraternização');
  });
});
