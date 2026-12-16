import type { RoundResult } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useChristmas } from '../../lib/natal';
import { player, result } from './fixtures';
import PackOpening from './pack-opening';

const craque = player('a', 'Ronaldinho', 9.1, 1);
const zague = player('b', 'Zagueirão', 4.2, 9);

/** A rodada que a abertura recebe: só muda a data da partida (`scheduledAt`). */
const round = (scheduledAt: string): RoundResult => ({
  ...result({ mvps: [craque], flops: [zague], players: [craque, zague] }),
  scheduledAt,
});

function open(match: string, season: boolean) {
  vi.mocked(useChristmas).mockReturnValue(season);
  try {
    return renderToString(
      <PackOpening result={round(match)} onFinish={() => {}} onDone={() => {}} />,
    );
  } finally {
    vi.mocked(useChristmas).mockReturnValue(false);
  }
}

describe('a abertura só vira presente para partida a partir de 17 dez, no período (C44, C45, C46)', () => {
  it('C44: partida de 16 dez às 23h59 (Brasília), mesmo no período: o pacote de sempre', () => {
    const html = open('2026-12-17T02:59:59.000Z', true);
    expect(html).toContain('aria-label="Pacote da rodada 12"');
    expect(html).toContain('aria-label="Abrir o pacote da rodada 12"');
    expect(html).not.toContain('var(--color-xmas-red)');
  });

  it('C44: partida de 17 dez às 00h00 (Brasília), no período: o presente no lugar do pacote', () => {
    const html = open('2026-12-17T03:00:00.000Z', true);
    expect(html).toContain('aria-label="Presente da rodada 12"');
    expect(html).toContain('aria-label="Abrir o presente da rodada 12"');
    expect(html).toContain('var(--color-xmas-red)');
  });

  it('C45: depois de 6 jan, mesmo a partida de Natal abre o pacote de sempre', () => {
    const html = open('2026-12-24T23:00:00.000Z', false);
    expect(html).toContain('aria-label="Pacote da rodada 12"');
    expect(html).toContain('aria-label="Abrir o pacote da rodada 12"');
    expect(html).not.toContain('var(--color-xmas-red)');
  });
});
