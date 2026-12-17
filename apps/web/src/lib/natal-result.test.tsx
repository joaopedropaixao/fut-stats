import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useChristmasResult, useIsChristmasResult } from './natal-result';
import { ChristmasResultProvider } from './natal-result-provider';
import { useChristmas } from './natal';

function Probe({ date }: { date: string | undefined }) {
  const result = useChristmasResult(date);
  return <span>{result ? 'natal' : 'normal'}</span>;
}

function Ctx() {
  return <span>{useIsChristmasResult() ? 'natal' : 'normal'}</span>;
}

const render = (date: string | undefined) => renderToString(<Probe date={date} />);

function inSeason<T>(run: () => T): T {
  vi.mocked(useChristmas).mockReturnValue(true);
  try {
    return run();
  } finally {
    vi.mocked(useChristmas).mockReturnValue(false);
  }
}

describe('useChristmasResult: o relógio no período E a partida a partir de 17 dez (C44, C45, C46)', () => {
  it('C44/C45: partida de 16 dez 23h59 (Brasília) não; de 17 dez 00h00 sim, no período', () => {
    expect(inSeason(() => render('2026-12-17T02:59:59.000Z'))).toContain('normal');
    expect(inSeason(() => render('2026-12-17T03:00:00.000Z'))).toContain('natal');
  });

  it('C46: com o relógio fora do período, nenhuma partida é de Natal', () => {
    expect(render('2026-12-24T23:00:00.000Z')).toContain('normal');
  });

  it('sem a data da partida, não é de Natal', () => {
    expect(inSeason(() => render(undefined))).toContain('normal');
  });
});

describe('ChristmasResultProvider', () => {
  it('sem provedor, nada é de Natal; com ele vale o que a tela decidiu', () => {
    expect(renderToString(<Ctx />)).toContain('normal');
    expect(
      renderToString(
        <ChristmasResultProvider value>
          <Ctx />
        </ChristmasResultProvider>,
      ),
    ).toContain('natal');
    expect(
      renderToString(
        <ChristmasResultProvider value={false}>
          <Ctx />
        </ChristmasResultProvider>,
      ),
    ).toContain('normal');
  });
});
