import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useChristmas } from '../../lib/natal';
import { ClosedPack } from './pack-opening';

const render = () => renderToString(<ClosedPack number={12} onOpen={() => undefined} />);

describe('o palco do pacote fechado (C22)', () => {
  it('fora do período: "Abrir o pacote da rodada N" e "Toque para abrir"', () => {
    const html = render();
    expect(html).toContain('aria-label="Abrir o pacote da rodada 12"');
    expect(html).toContain('Toque para abrir');
  });

  it('no período: "Abrir o presente da rodada N" e o mesmo "Toque para abrir"', () => {
    vi.mocked(useChristmas).mockReturnValue(true);
    try {
      const html = render();
      expect(html).toContain('aria-label="Abrir o presente da rodada 12"');
      expect(html).not.toContain('Abrir o pacote');
      expect(html).toContain('Toque para abrir');
      expect(html).toContain('var(--color-xmas-red)');
    } finally {
      vi.mocked(useChristmas).mockReturnValue(false);
    }
  });
});
