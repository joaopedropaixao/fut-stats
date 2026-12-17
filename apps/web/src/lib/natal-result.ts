import { createContext, useContext } from 'react';
import { CHRISTMAS_RESULTS_START, useChristmas } from './natal';

/**
 * O resultado desta rodada é de Natal (hook): o relógio está no período (lido uma vez ao abrir, `useChristmas`) e a
 * partida da rodada (`scheduledAt`, a data que o front já recebe) é a partir de `CHRISTMAS_RESULTS_START`. Sem data, não.
 */
export function useChristmasResult(matchDate: string | Date | undefined): boolean {
  const season = useChristmas();
  if (!season || matchDate === undefined) return false;
  const match = new Date(matchDate).getTime();
  return !Number.isNaN(match) && match >= CHRISTMAS_RESULTS_START.getTime();
}

/** O que a tela de resultado diz às cartas, ao pacote e aos textos (ver `ChristmasResultProvider`). Sem provedor: não. */
export const ChristmasResultContext = createContext(false);

/** O resultado que está na tela é de Natal? (o valor que a tela pôs no `ChristmasResultProvider`). */
export function useIsChristmasResult(): boolean {
  return useContext(ChristmasResultContext);
}
