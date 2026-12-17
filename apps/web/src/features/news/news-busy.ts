import { useEffect, useSyncExternalStore } from 'react';

/**
 * Quando a janela de novidades deve esperar: enquanto outra janela, gaveta ou a abertura do presente/pacote está na
 * tela, ela não abre por cima; aparece na próxima tela livre. Quem ocupa a tela chama `useNewsBlocker` (a gaveta). A tela do
 * jogo e a do resultado (onde abre o pacote/presente) são conferidas pela rota (`shell.tsx`): a rota monta antes dos
 * bloqueios dela, então só a rota é confiável na primeira abertura.
 */
let count = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Bloqueia a janela até chamar a função devolvida (que só vale uma vez). */
export function blockNews(): () => void {
  let released = false;
  count += 1;
  emit();
  return () => {
    if (released) return;
    released = true;
    count -= 1;
    emit();
  };
}

export function isNewsBlocked(): boolean {
  return count > 0;
}

/** Enquanto `active`, a janela de novidades espera. */
export function useNewsBlocker(active = true): void {
  useEffect(() => (active ? blockNews() : undefined), [active]);
}

/** A janela está esperando por alguém? */
export function useNewsBlocked(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    isNewsBlocked,
    () => false,
  );
}
