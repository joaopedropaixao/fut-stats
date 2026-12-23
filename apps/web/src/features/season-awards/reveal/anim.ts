import type { CSSProperties } from 'react';

/**
 * Uma animação da linha do tempo (keyframes `award-*` em reveal.css): em degraus, segurando as pontas. Com
 * `jump-start`: em `end`, o erro de ponto flutuante do fim (progresso 0,999…) segurava o penúltimo degrau para sempre.
 */
export const step = (name: string, ms: number, delay = 0, steps = 6) =>
  `award-${name} ${ms}ms steps(${steps},jump-start) ${delay}ms both`;

export const anim = (name: string, ms: number, delay = 0, steps = 6): CSSProperties => ({
  animation: step(name, ms, delay, steps),
});

/** Várias em sequência no mesmo elemento. */
export const anims = (...list: string[]): CSSProperties => ({ animation: list.join(',') });
