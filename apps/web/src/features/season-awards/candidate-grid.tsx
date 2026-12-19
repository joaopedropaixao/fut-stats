import type { AwardsCandidate } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import { FaceDisc } from '../../components/ui/avatar';
import { Icon } from '../../components/ui/icons';
import { PixelText } from '../../components/ui/pixel-text';
import { cn } from '../../lib/cn';

type CandidateGridProps = {
  /** O nome da categoria, para o leitor de tela. */
  label: string;
  candidates: readonly AwardsCandidate[];
  chosen: readonly string[];
  onToggle: (membershipId: string) => void;
};

/**
 * A grade de rostos da categoria: toque escolhe e toque de novo tira (nada de arrastar). O escolhido ganha contorno
 * de 3 px dourado e o selo "VOTO" com o ✓ (a escolha nunca depende só da cor). Convidado (sem conta) leva o selo
 * CONVIDADO. O alvo é o rosto inteiro: pelo menos 44 px em qualquer largura.
 */
export function CandidateGrid({ label, candidates, chosen, onToggle }: CandidateGridProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-2 gap-2.5 min-[360px]:grid-cols-3"
    >
      {candidates.map((candidate, i) => {
        const picked = chosen.includes(candidate.membershipId);
        return (
          <button
            key={candidate.membershipId}
            type="button"
            role="checkbox"
            aria-checked={picked}
            onClick={() => onToggle(candidate.membershipId)}
            style={{ '--moment-delay': `${Math.min(i, 8) * 40}ms` } as CSSProperties}
            className={cn(
              'animate-row-in flex min-h-28 min-w-0 flex-col items-center gap-2 px-1 py-3',
              'transition-[translate,background-color] duration-(--duration-fast) ease-out active:translate-y-0.5',
              picked
                ? 'bg-gold/10 shadow-[inset_0_0_0_3px_var(--color-gold)]'
                : 'shadow-card active:bg-highlight',
            )}
          >
            <FaceDisc avatar={candidate.avatar} team={null} size={56} />
            <PixelText className="max-w-full">{candidate.nickname}</PixelText>
            <span className="flex flex-col items-center gap-1">
              {candidate.guest && <PixelText className="text-text-muted">Convidado</PixelText>}
              {picked && (
                <span className="inline-flex items-center gap-1 text-gold">
                  <Icon name="check" size={14} strokeWidth={3} />
                  <PixelText>Voto</PixelText>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
