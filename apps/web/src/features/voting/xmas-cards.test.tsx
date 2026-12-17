import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useChristmas } from '../../lib/natal';
import { ChristmasResultProvider } from '../../lib/natal-result-provider';
import { player } from '../pack/fixtures';
import { FlopPackCard } from '../pack/pack-cards';
import { CraqueCard } from './craque-card';
import { FlopCard } from './flop-card';

// O selo e a nuvem vêm de pedaço lazy (`renderToString` nunca os resolve): aqui viram marcas, para provar a condição
// que decide se são renderizados (só no resultado de Natal)
vi.mock('../../components/ui/christmas-lazy', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../components/ui/christmas-lazy')>()),
  ChristmasCardSeal: ({ kind }: { kind: string }) => <i data-test-seal={kind} />,
  ChristmasRainCloud: () => <i data-test-cloud />,
}));

const craque = () => <CraqueCard player={player('a', 'Dudu', 9.1)} roundNumber={8} tier="gold" />;
const flopPack = () => (
  <FlopPackCard player={player('b', 'Zagueirão', 4.2)} tier="bronze" phrase="x" />
);
const flopPage = () => (
  <FlopCard player={player('b', 'Zagueirão', 4.2)} phrase="Estragou a ceia da pelada" />
);

/**
 * `season`: o relógio está no período (o gorro dos bonequinhos e o resto do tema são globais). `result`: o resultado
 * desta rodada é de Natal (partida a partir de 17 dez, no período): é o que a tela de resultado põe no provedor.
 */
function render(el: React.ReactElement, { season, result }: { season: boolean; result: boolean }) {
  vi.mocked(useChristmas).mockReturnValue(season);
  try {
    return renderToString(<ChristmasResultProvider value={result}>{el}</ChristmasResultProvider>);
  } finally {
    vi.mocked(useChristmas).mockReturnValue(false);
  }
}

const NATAL = { season: true, result: true };
const OLD_MATCH_IN_SEASON = { season: true, result: false };
const AFTER_SEASON = { season: false, result: false };

const SAD_COPA = '#737a84';
const RED = 'var(--color-xmas-red)';
const GOBLIN_SKIN = '#5fa040';
const GOBLIN_EYE = '#ff3b3b';

describe('cartas do resultado de Natal (C23, C24, C26, C33)', () => {
  it('o Craque é o "bom menino": marcado para o selo e o gorro vermelho de sempre', () => {
    const html = render(craque(), NATAL);
    expect(html).toContain('data-xmas="craque"');
    expect(html).toContain('data-test-seal="craque"');
    expect(html).toContain(RED);
    expect(html).not.toContain(SAD_COPA);
    // os nomes para leitor de tela seguem os de hoje
    expect(html).toContain('aria-label="Craque da rodada 8: Dudu"');
  });

  it('o Perna de Pau da abertura é o Estraga-Natal: gorro murcho cinza, sem o vermelho de Natal', () => {
    const html = render(flopPack(), NATAL);
    expect(html).toContain('data-xmas="flop"');
    expect(html).toContain('data-test-seal="flop"');
    expect(html).toContain('data-test-cloud');
    expect(html).toContain(SAD_COPA);
    expect(html).not.toContain(RED);
    expect(html).toContain('aria-label="Perna de pau: Zagueirão"');
  });

  it('o Perna de Pau da página do resultado também', () => {
    const html = render(flopPage(), NATAL);
    expect(html).toContain('data-xmas="flop"');
    expect(html).toContain('data-test-seal="flop"');
    expect(html).toContain('data-test-cloud');
    expect(html).toContain(SAD_COPA);
    expect(html).not.toContain(RED);
    expect(html).toContain('Estragou a ceia da pelada');
    expect(html).toContain('aria-label="Perna de pau: Zagueirão"');
  });

  it('C33: o Perna de Pau é o duende rabugento (pele verde e olhos vermelhos) na abertura e no resultado', () => {
    for (const html of [render(flopPack(), NATAL), render(flopPage(), NATAL)]) {
      expect(html).toContain(GOBLIN_SKIN);
      expect(html).toContain(GOBLIN_EYE);
    }
  });

  it('o Craque não vira duende', () => {
    expect(render(craque(), NATAL)).not.toContain(GOBLIN_SKIN);
  });
});

describe('resultado de partida anterior a 17 dez, mesmo no período: como sempre foi (C44)', () => {
  it('sem selo, sem duende, sem gorro murcho: o Perna de Pau de hoje (o gorro dos bonequinhos segue global)', () => {
    for (const html of [
      render(flopPack(), OLD_MATCH_IN_SEASON),
      render(flopPage(), OLD_MATCH_IN_SEASON),
    ]) {
      expect(html).not.toContain('data-xmas');
      // C44 (volta 7): nem o selo "ESTRAGA-NATAL" nem a nuvem de chuva em resultado de partida anterior
      expect(html).not.toContain('data-test-seal');
      expect(html).not.toContain('data-test-cloud');
      expect(html).not.toContain(GOBLIN_SKIN);
      expect(html).not.toContain(GOBLIN_EYE);
      expect(html).not.toContain(SAD_COPA);
      // o bonequinho segue com o gorro de Papai Noel do tema, que é global
      expect(html).toContain(RED);
    }
  });

  it('o Craque da partida anterior fica sem o selo "bom menino", com o gorro do tema', () => {
    const html = render(craque(), OLD_MATCH_IN_SEASON);
    expect(html).not.toContain('data-xmas');
    expect(html).not.toContain('data-test-seal');
    expect(html).toContain(RED);
  });
});

describe('depois de 6 jan: as cartas iguais às de hoje (C26, C46)', () => {
  it('sem selo, sem gorro (nenhum, nem o murcho) e sem duende', () => {
    for (const el of [craque(), flopPack(), flopPage()]) {
      const html = render(el, AFTER_SEASON);
      expect(html).not.toContain('data-xmas');
      expect(html).not.toContain('data-test-seal');
      expect(html).not.toContain('data-test-cloud');
      expect(html).not.toContain(RED);
      expect(html).not.toContain(SAD_COPA);
      expect(html).not.toContain(GOBLIN_SKIN);
      expect(html).not.toContain(GOBLIN_EYE);
    }
  });
});
