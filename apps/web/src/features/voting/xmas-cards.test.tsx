import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useChristmas } from '../../lib/natal';
import { player } from '../pack/fixtures';
import { FlopPackCard } from '../pack/pack-cards';
import { CraqueCard } from './craque-card';
import { FlopCard } from './flop-card';

const craque = () =>
  renderToString(<CraqueCard player={player('a', 'Dudu', 9.1)} roundNumber={8} tier="gold" />);
const flopPack = () =>
  renderToString(<FlopPackCard player={player('b', 'Zagueirão', 4.2)} tier="bronze" phrase="x" />);
const flopPage = () =>
  renderToString(
    <FlopCard player={player('b', 'Zagueirão', 4.2)} phrase="Estragou a ceia da pelada" />,
  );

function inSeason<T>(run: () => T): T {
  vi.mocked(useChristmas).mockReturnValue(true);
  try {
    return run();
  } finally {
    vi.mocked(useChristmas).mockReturnValue(false);
  }
}

const SAD_COPA = '#4a4f57';
const RED = 'var(--color-xmas-red)';

describe('cartas do Natal (C23, C24, C26)', () => {
  it('no período, o Craque é o "bom menino": marcado para o selo e o gorro vermelho de sempre', () => {
    const html = inSeason(craque);
    expect(html).toContain('data-xmas="craque"');
    expect(html).toContain(RED);
    expect(html).not.toContain(SAD_COPA);
    // os nomes para leitor de tela seguem os de hoje
    expect(html).toContain('aria-label="Craque da rodada 8: Dudu"');
  });

  it('no período, o Perna de Pau da abertura é o Estraga-Natal: gorro murcho cinza, sem o vermelho de Natal', () => {
    const html = inSeason(flopPack);
    expect(html).toContain('data-xmas="flop"');
    expect(html).toContain(SAD_COPA);
    expect(html).not.toContain(RED);
    expect(html).toContain('aria-label="Perna de pau: Zagueirão"');
  });

  it('no período, o Perna de Pau da página do resultado também', () => {
    const html = inSeason(flopPage);
    expect(html).toContain('data-xmas="flop"');
    expect(html).toContain(SAD_COPA);
    expect(html).not.toContain(RED);
    expect(html).toContain('Estragou a ceia da pelada');
    expect(html).toContain('aria-label="Perna de pau: Zagueirão"');
  });

  it('depois de 6 jan, as cartas iguais às de hoje: sem selo, sem gorro (nenhum, nem o murcho)', () => {
    for (const html of [craque(), flopPack(), flopPage()]) {
      expect(html).not.toContain('data-xmas');
      expect(html).not.toContain(RED);
      expect(html).not.toContain(SAD_COPA);
    }
  });
});
