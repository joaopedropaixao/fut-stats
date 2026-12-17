import type { ReactNode } from 'react';
import { ChristmasResultContext } from './natal-result';

/**
 * Diz às cartas, ao pacote e aos textos de uma tela de resultado se o resultado desta rodada é de Natal (quem põe é a
 * tela, que tem a data da partida: `useChristmasResult(result.scheduledAt)`). Sem o provedor, nada é de Natal: o
 * resultado de partida anterior fica exatamente como sempre foi.
 */
export function ChristmasResultProvider({
  value,
  children,
}: {
  value: boolean;
  children: ReactNode;
}) {
  return (
    <ChristmasResultContext.Provider value={value}>{children}</ChristmasResultContext.Provider>
  );
}
