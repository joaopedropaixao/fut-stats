import type { CSSProperties } from 'react';
import { PixelDigits } from '../../components/ui/pixel-digits';
import { PixelText } from '../../components/ui/pixel-text';
import { VOTES_METER_MAX_CELLS, votesLabel } from './craque-votes-text';
import './craque-votes.css';

/**
 * O medidor: uma casa por voto enviado (`voted`), as primeiras `votes` acesas em dourado. Decorativo (`aria-hidden`):
 * o número já está escrito ao lado.
 */
export function VotesMeter({ votes, voted }: { votes: number; voted: number }) {
  const lit = Math.max(0, Math.min(votes, voted));
  if (voted > VOTES_METER_MAX_CELLS) {
    return (
      <div
        aria-hidden
        data-testid="votes-meter"
        data-mode="bar"
        className="h-3 overflow-hidden border-2 border-border-strong bg-black"
      >
        <div
          className="votes-bar-fill h-full bg-gold-light"
          style={{ width: `${(lit / voted) * 100}%` }}
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden
      data-testid="votes-meter"
      data-mode="cells"
      className="grid gap-[3px]"
      style={{ gridTemplateColumns: `repeat(${voted}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: voted }, (_, i) =>
        i < lit ? (
          <i
            key={i}
            data-lit="true"
            style={{ '--votes-delay': `${500 + i * 60}ms` } as CSSProperties}
            className="votes-cell-on block h-3 border-2 border-gold-shadow bg-gold-light"
          />
        ) : (
          <i
            key={i}
            data-lit="false"
            className="block h-3 border-2 border-border-strong bg-black"
          />
        ),
      )}
    </div>
  );
}

/**
 * A placa larga "Votos de Craque" (duas colunas do painel de números): quantos pacotes escolheram o Craque, o total
 * de pacotes e o medidor. O leitor de tela lê uma vez só ("7 de 12 votos de Craque"); o resto é decoração.
 */
export function VotesPlate({
  votes,
  voted,
  delayMs,
}: {
  votes: number;
  voted: number;
  delayMs: number;
}) {
  return (
    <div
      role="img"
      aria-label={votesLabel(votes, voted)}
      style={{ '--moment-delay': `${delayMs}ms` } as CSSProperties}
      className="animate-moment-in col-span-2 flex min-w-0 flex-col gap-2 border-[3px] border-gold bg-surface px-3 pt-1.5 pb-2.5 shadow-[3px_3px_0_0_#000]"
    >
      <PixelText className="text-text-muted">Votos de Craque</PixelText>
      <div className="flex min-w-0 items-center gap-2 text-gold">
        <PixelDigits value={votes} scale={3} decorative />
        <PixelText className="text-text-muted">{`de ${voted} ${voted === 1 ? 'voto' : 'votos'}`}</PixelText>
      </div>
      <VotesMeter votes={votes} voted={voted} />
    </div>
  );
}
