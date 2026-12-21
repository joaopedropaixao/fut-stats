import { PixelText } from '../../components/ui/pixel-text';
import { formatRoundDay, formatRoundTime } from '../../lib/round-format';

/**
 * "ATÉ TER, 22 DEZ · 13H25": o dia e a hora são peças que não se partem; em tela estreita (320 px) a hora desce
 * inteira para a linha de baixo, sem cortar "13H25" no meio.
 */
export function DeadlineLine({ deadline, className }: { deadline: string; className?: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <PixelText className={className}>{`Até ${formatRoundDay(deadline)}`}</PixelText>
      <PixelText className={className}>{`· ${formatRoundTime(deadline)}`}</PixelText>
    </p>
  );
}
