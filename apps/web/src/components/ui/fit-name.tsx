import { useLayoutEffect, useRef } from 'react';
import { cn } from '../../lib/cn';

/**
 * Apelido em pixel numa linha só: se não cabe (10 letras largas em tela estreita), a fonte encolhe até caber, em
 * vez de quebrar 9+1. Ocupa a largura de quem o contém.
 */
export function FitName({
  children,
  size: sizeClass = 'text-pixel-sm',
  hug,
  className,
}: {
  children: string;
  /** Classe do tamanho de partida (16 px por padrão). */
  size?: string;
  /** Ocupa só o que o apelido pede (com um selo ao lado); encolhe quando passa do espaço. */
  hug?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const outer = box.current;
    const inner = text.current;
    if (!outer || !inner) return;
    const fit = () => {
      inner.style.fontSize = '';
      const room = outer.clientWidth;
      const needed = inner.scrollWidth;
      if (room === 0 || needed <= room) return;
      const size = Number.parseFloat(getComputedStyle(inner).fontSize);
      inner.style.fontSize = `${Math.floor(((size * room) / needed) * 4) / 4}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    void document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [children]);

  return (
    <span
      ref={box}
      className={cn(
        'pixel block min-w-0 overflow-hidden',
        hug ? 'max-w-full' : 'w-full',
        sizeClass,
        className,
      )}
    >
      <span ref={text} className="inline-block whitespace-nowrap">
        {children}
      </span>
    </span>
  );
}
