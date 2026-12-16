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

const SAD_COPA = '#737a84';
const RED = 'var(--color-xmas-red)';
const GOBLIN_SKIN = '#5fa040';
const GOBLIN_EYE = '#ff3b3b';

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

  it('C33: no período, o Perna de Pau é o duende rabugento (pele verde e olhos vermelhos) na abertura e no resultado', () => {
    for (const html of inSeason(() => [flopPack(), flopPage()])) {
      expect(html).toContain(GOBLIN_SKIN);
      expect(html).toContain(GOBLIN_EYE);
    }
  });

  it('C33: o Craque e o resto do app não viram duende, e fora do período ninguém vira', () => {
    expect(inSeason(craque)).not.toContain(GOBLIN_SKIN);
    for (const html of [craque(), flopPack(), flopPage()]) {
      expect(html).not.toContain(GOBLIN_SKIN);
      expect(html).not.toContain(GOBLIN_EYE);
    }
  });
});
