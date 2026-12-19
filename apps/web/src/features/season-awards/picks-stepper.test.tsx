import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PicksStepper } from './picks-stepper';

describe('escolhas por categoria em tela estreita (V23)', () => {
  const html = renderToString(
    <PicksStepper label="Melhores zagueiros" value={2} onChange={() => {}} />,
  );

  it('o controle −/N/+ desce inteiro para a linha de baixo quando não cabe ao lado do rótulo', () => {
    expect(html).toContain('flex-wrap');
  });

  it('as duas teclas têm 44 px de toque', () => {
    expect(html.match(/size-11/g)?.length).toBe(2);
  });
});
