import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChristmasResultProvider } from '../../lib/natal-result-provider';
import { ClosedPack } from './pack-opening';

const render = (christmasResult = false) =>
  renderToString(
    <ChristmasResultProvider value={christmasResult}>
      <ClosedPack number={12} onOpen={() => undefined} />
    </ChristmasResultProvider>,
  );

describe('o palco do pacote fechado (C22)', () => {
  it('resultado de hoje (fora do período ou partida anterior a 17 dez): "Abrir o pacote da rodada N"', () => {
    const html = render(false);
    expect(html).toContain('aria-label="Abrir o pacote da rodada 12"');
    expect(html).toContain('Toque para abrir');
    expect(html).not.toContain('var(--color-xmas-red)');
  });

  it('resultado de Natal (partida a partir de 17 dez, no período): "Abrir o presente da rodada N" e o mesmo "Toque para abrir"', () => {
    const html = render(true);
    expect(html).toContain('aria-label="Abrir o presente da rodada 12"');
    expect(html).not.toContain('Abrir o pacote');
    expect(html).toContain('Toque para abrir');
    expect(html).toContain('var(--color-xmas-red)');
  });
});
