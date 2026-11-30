import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AdminBlock, CloseSummary } from './admin-block';

const html = (canClose: boolean) =>
  renderToString(
    <AdminBlock
      pending={[]}
      progress={{ voted: 5, total: 12 }}
      canClose={canClose}
      onClose={() => {}}
      closing={false}
    />,
  );

describe('bloco do admin na votação', () => {
  it('"Encerrar votação" é a tecla amarela (ação), com o rótulo ADMIN e o divisor separando da ação de quem vota', () => {
    const out = html(true);
    expect(out).toContain('Encerrar votação');
    expect(out).toContain('bg-accent');
    expect(out).toContain('Admin');
    expect(out).toContain('mt-4');
  });

  it('sem permissão para encerrar, não há tecla', () => {
    expect(html(false)).not.toContain('bg-accent');
  });
});

describe('aviso de encerrar a votação', () => {
  const text = (voted: number, total: number) =>
    renderToString(<CloseSummary voted={voted} total={total} />).replaceAll(/<[^>]+>/g, '');

  it('C8: com X < Y, diz "Só X de Y votaram. Encerrar mesmo assim?"', () => {
    expect(text(5, 12)).toContain('Só 5 de 12 votaram. Encerrar mesmo assim?');
    expect(text(0, 3)).toContain('Só 0 de 3 votaram. Encerrar mesmo assim?');
  });

  it('C9: com X = Y, texto simples sem o "Só" nem a pergunta', () => {
    const out = text(12, 12);
    expect(out).toContain('Todos os 12 votaram.');
    expect(out).not.toContain('Só');
    expect(out).not.toContain('mesmo assim');
    expect(text(1, 1)).toContain('Todos votaram.');
  });

  it('mantém o que o encerramento faz', () => {
    expect(text(5, 12)).toContain('ninguém mais poderá votar nesta rodada');
  });
});
