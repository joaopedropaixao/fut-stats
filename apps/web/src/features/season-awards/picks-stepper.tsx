import { SEASON_AWARD_PICKS_MAX, SEASON_AWARD_PICKS_MIN } from '@fut-stats/shared';
import { Icon } from '../../components/ui/icons';
import { PixelDigits } from '../../components/ui/pixel-digits';
import { PixelText } from '../../components/ui/pixel-text';
import { cn } from '../../lib/cn';

type PicksStepperProps = {
  /** O prêmio, para o leitor de tela ("Melhores zagueiros: 2 escolhas"). */
  label: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

/** Quantas escolhas cada votante tem na categoria: − 1 + (1 a 3), teclas de 44 x 44. */
export function PicksStepper({ label, value, disabled, onChange }: PicksStepperProps) {
  return (
    <div
      role="group"
      aria-label={`${label}: quantas escolhas`}
      className="flex flex-wrap items-center gap-x-3 gap-y-2"
    >
      <PixelText className="text-text-muted">Escolhas</PixelText>
      {/* O controle inteiro desce junto para a linha de baixo quando não cabe ao lado do rótulo (320 px) */}
      <div className="flex items-center gap-3">
        <Key
          icon="minus"
          label={`Menos uma escolha em ${label}`}
          disabled={disabled || value <= SEASON_AWARD_PICKS_MIN}
          onClick={() => onChange(value - 1)}
        />
        <span role="status" aria-label={`${value} ${value === 1 ? 'escolha' : 'escolhas'}`}>
          <PixelDigits value={String(value)} scale={3} decorative />
        </span>
        <Key
          icon="plus"
          label={`Mais uma escolha em ${label}`}
          disabled={disabled || value >= SEASON_AWARD_PICKS_MAX}
          onClick={() => onChange(value + 1)}
        />
      </div>
    </div>
  );
}

function Key({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: 'minus' | 'plus';
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center bg-surface-3 text-text shadow-float',
        'transition-[translate,box-shadow] duration-(--duration-fast) ease-out',
        'active:translate-x-1 active:translate-y-1 active:shadow-card',
        'disabled:bg-surface disabled:text-disabled disabled:shadow-card',
      )}
    >
      <Icon name={icon} size={20} strokeWidth={2.6} />
    </button>
  );
}
