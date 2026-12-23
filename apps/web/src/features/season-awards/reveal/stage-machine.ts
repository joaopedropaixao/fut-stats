/** O palco da entrada: o adereço (`prop`) e a carta (`card`), que fica. Não há evento que tire a carta da tela. */
export type StagePhase = 'prop' | 'card';

/** Toque no palco, "Pular", Enter/Espaço ou o fim do tempo do adereço. */
export type StageEvent = 'tap' | 'skip' | 'key' | 'timeout';

export function stageNext(phase: StagePhase, event: StageEvent): StagePhase {
  switch (event) {
    case 'tap':
    case 'skip':
    case 'key':
    case 'timeout':
      return phase === 'prop' ? 'card' : phase;
  }
}

/** Enter e Espaço pulam; numa tecla (Pular, Prêmios) eles são o clique dela. */
export const skipsByKey = (key: string, onButton: boolean) =>
  !onButton && (key === 'Enter' || key === ' ');
