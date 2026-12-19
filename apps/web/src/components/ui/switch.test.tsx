import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Switch } from './switch';

describe('interruptor em tela estreita', () => {
  it('a chave desce para a linha de baixo em vez de cruzar o nome e o estado', () => {
    const html = renderToString(
      <Switch label="Mais vitórias" checked={false} onCheckedChange={() => {}} />,
    );
    expect(html).toContain('flex-wrap');
    expect(html).toContain('min-w-36');
    expect(html).toContain('ml-auto');
    expect(html).toContain('Desligado');
  });
});
