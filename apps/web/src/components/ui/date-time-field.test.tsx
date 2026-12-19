import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DateTimeField } from './date-time-field';

describe('data e hora em tela estreita', () => {
  const html = renderToString(
    <DateTimeField value={new Date(2026, 11, 26, 23, 59)} onChange={() => {}} />,
  );

  it('Data e Hora quebram de linha em vez de se esconder uma atrás da outra', () => {
    expect(html).toContain('flex flex-wrap');
    expect(html).toContain('min-w-48');
    expect(html).toContain('min-w-32');
  });

  it('o botão ocupa a caixa inteira e o ícone nunca encolhe', () => {
    expect(html).toContain('w-full');
    expect(html).toContain('shrink-0');
  });
});
