import type { AwardsCandidate } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import { FaceDisc } from '../../components/ui/avatar';
import { FitName } from '../../components/ui/fit-name';
import { Icon } from '../../components/ui/icons';
import { PixelText } from '../../components/ui/pixel-text';
import { cn } from '../../lib/cn';
import { GuestTag } from '../guests/guest-tag';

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
 * CONVIDADO (o mesmo das listas do admin). O alvo é o rosto inteiro: pelo menos 44 px em qualquer largura.
 */
export function CandidateGrid({ label, candidates, chosen, onToggle }: CandidateGridProps) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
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
              // Apelido de 10 letras em pixel tem ~130 px: até 379 px a grade é de uma coluna (rosto ao lado do nome);
              // dali em diante, duas colunas com o rosto em cima
              'animate-row-in flex min-h-16 min-w-0 items-center gap-3 px-3 py-2',
              'min-[380px]:min-h-28 min-[380px]:flex-col min-[380px]:gap-2 min-[380px]:px-0 min-[380px]:py-3',
              'transition-[translate,background-color] duration-(--duration-fast) ease-out active:translate-y-0.5',
              picked
                ? 'bg-gold/10 shadow-[inset_0_0_0_3px_var(--color-gold)]'
                : 'shadow-card active:bg-highlight',
            )}
          >
            <FaceDisc avatar={candidate.avatar} team={null} size={56} />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5 min-[380px]:w-full min-[380px]:flex-none min-[380px]:items-center min-[380px]:px-1.5">
              {/* O apelido fica numa linha só: se não cabe (10 letras largas), a fonte encolhe */}
              <FitName className="text-left min-[380px]:text-center">{candidate.nickname}</FitName>
              <span className="flex flex-col items-start gap-1 min-[380px]:items-center">
                {candidate.guest && <GuestTag className="px-0.5" />}
                {picked && (
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Icon name="check" size={14} strokeWidth={3} />
                    <PixelText>Voto</PixelText>
                  </span>
                )}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
