import type { CSSProperties, ReactNode } from 'react';
import { PixelText } from '../../components/ui/pixel-text';
import { cn } from '../../lib/cn';
import { Trophy } from './trophy';

/** Sombra dura dos cards de momento da premiação (5 px, a mesma do card dourado). */
export const MOMENT_SHADOW = '5px 5px 0 var(--color-shadow)';

/**
 * Moldura dos melhores do ano: grande momento dourado (contorno de 3 px, sombra dura, entrada em degraus), com a
 * faixa do cabeçalho (troféu pixel e título). O ouro é recompensa; a tecla de ação segue sempre a amarela.
 */
export function AwardsFrame({
  label,
  title,
  aside,
  children,
  className,
}: {
  label: string;
  /** Título em pixel da faixa (h2). */
  title: string;
  /** O que fica à direita da faixa (prazo, selo). */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={label}
      data-awards-card
      className={cn('moment-frame animate-moment-in flex flex-col bg-surface-raised', className)}
      style={{ borderColor: 'var(--color-gold)', boxShadow: MOMENT_SHADOW }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 bg-gold/14 px-4 py-4"
        style={{ boxShadow: 'inset 0 -3px 0 0 var(--color-gold)' }}
      >
        <span className="flex min-w-0 items-center gap-3">
          <Trophy scale={2} />
          <PixelText as="h2" size={24} wrap className="text-text [text-shadow:2px_2px_0_#000]">
            {title}
          </PixelText>
        </span>
        {aside}
      </div>
      <div
        className="animate-row-in flex flex-col gap-4 p-4"
        style={{ '--moment-delay': '120ms' } as CSSProperties}
      >
        {children}
      </div>
    </section>
  );
}
