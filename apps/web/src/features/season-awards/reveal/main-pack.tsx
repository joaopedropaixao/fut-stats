import type { SeasonAwardCategory } from '@fut-stats/shared';
import { useEffect, useState } from 'react';
import { PixelText } from '../../../components/ui/pixel-text';
import { cn } from '../../../lib/cn';
import { Emblem, Lock } from './emblem';
import { prefersReducedMotion } from './reduced-motion';
import { THEMES } from './theme';
import './reveal.css';

const SHAKE_MS = 700;
const TEAR_MS = 480;
const TOP: SeasonAwardCategory[] = ['TOP_SCORER', 'PLAYER_OF_THE_YEAR', 'BREAKTHROUGH'];

type MainPackProps = {
  seasonNumber: number;
  season: number;
  count: number;
  /** Nada liberado: o pacote fica guardado. */
  locked?: boolean;
  /** Rasgou: o hub entra com os pacotinhos saindo do pacote. */
  onOpened?: () => void;
  /** "Pular" (e "reduzir movimento"): direto ao hub. */
  onSkip?: () => void;
};

/** O pacote principal (roxo e dourado, com emblemas): treme, rasga e estoura nos pacotinhos. */
export function MainPack({ seasonNumber, season, count, locked, onOpened, onSkip }: MainPackProps) {
  const [phase, setPhase] = useState<'closed' | 'shake' | 'tear'>('closed');

  useEffect(() => {
    if (phase === 'closed') return;
    const timer = setTimeout(
      () => (phase === 'shake' ? setPhase('tear') : onOpened?.()),
      phase === 'shake' ? SHAKE_MS : TEAR_MS,
    );
    return () => clearTimeout(timer);
  }, [phase, onOpened]);

  const open = () => (prefersReducedMotion() ? onSkip?.() : setPhase('shake'));

  const art = (
    <span
      aria-hidden
      className={cn(
        'relative block h-[280px] w-[210px]',
        !locked && phase === 'closed' && 'animate-pack-wobble',
        phase === 'shake' && 'animate-pack-shake',
      )}
    >
      {phase === 'tear' &&
        [40, 74, 108, 142].map((left, i) => (
          <span
            key={left}
            style={{ left, height: 130 + (i % 2) * 60 }}
            className="animate-pack-light absolute bottom-[250px] w-3 bg-gold-light"
          />
        ))}
      <span
        className={cn(
          'absolute inset-0 flex flex-col border-4 border-team-black shadow-[8px_8px_0_#000]',
          '[background:linear-gradient(135deg,#2a0f5c,#6b34c4_35%,#e8a93a_36%,#f4d65e_60%,#e8a93a_61%,#8a5a1c)]',
          locked && 'brightness-75 saturate-[.35]',
        )}
      >
        <span
          className={cn(
            'block h-[30px] shrink-0 border-b-4 border-dashed border-team-black bg-[repeating-linear-gradient(90deg,#8a5a1c_0_8px,#f4d65e_8px_16px)]',
            phase === 'tear' && 'animate-pack-flap',
          )}
        />
        <span className="flex flex-col items-center gap-1 pt-3.5 text-[#111]">
          <span className="mb-1.5 flex gap-1.5 border-2 border-[#f4d65e] bg-team-black p-1">
            {TOP.map((category) => (
              <Emblem key={category} theme={THEMES[category]} scale={3} />
            ))}
          </span>
          <PixelText size={24} className="[text-shadow:2px_2px_0_#f4d65e]">
            Melhores
          </PixelText>
          <PixelText size={24} className="[text-shadow:2px_2px_0_#f4d65e]">
            do ano
          </PixelText>
          <span className="mt-1.5 bg-[#111] px-1.5 py-0.5 text-[#f4d65e]">
            <PixelText>{`Temporada ${seasonNumber}`}</PixelText>
          </span>
          <span className="mt-1 border-2 border-team-black bg-[#f4d65e] px-1 py-0.5">
            <PixelText>{`${count} pacotinhos`}</PixelText>
          </span>
        </span>
      </span>
      {locked && (
        <span className="absolute -right-6 -bottom-11 border-4 border-team-black bg-track p-1.5 shadow-[4px_4px_0_#000]">
          <Lock scale={5} />
        </span>
      )}
    </span>
  );

  return (
    <div
      data-award-scene={locked ? undefined : true}
      className="relative flex min-h-[470px] flex-col items-center justify-center gap-7"
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-[-16px] inset-y-0',
          locked ? 'opacity-25 grayscale' : 'opacity-100',
        )}
        style={{
          background:
            'repeating-conic-gradient(from 0deg at 50% 45%,rgb(232 169 58 / 22%) 0 8deg,transparent 8deg 22deg)',
          maskImage: 'radial-gradient(closest-side, #000 50%, transparent)',
        }}
      />
      {!locked && (
        <button
          type="button"
          onClick={onSkip}
          className="absolute top-0 right-0 z-20 inline-flex min-h-11 min-w-11 items-center bg-team-black px-4 text-team-white shadow-[inset_0_0_0_2px_rgb(255_255_255/35%)]"
        >
          <PixelText>Pular</PixelText>
        </button>
      )}
      {locked ? (
        <>
          <div className="animate-moment-in relative mb-7">{art}</div>
          <div
            className="moment-frame animate-moment-in relative flex flex-col gap-2 bg-surface-raised p-4 text-center"
            style={{ boxShadow: '5px 5px 0 var(--color-shadow)' }}
          >
            <PixelText as="h2" wrap>
              A premiação sai na confraternização
            </PixelText>
            <p className="text-sm text-text-muted">
              Os prêmios estão guardados. O admin libera um por um, ao vivo.
            </p>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={phase === 'closed' ? open : undefined}
          aria-label={`Abrir o pacote dos Melhores do ano, temporada ${seasonNumber} de ${season}, ${count} pacotinhos`}
          className="relative flex flex-col items-center gap-7 outline-offset-8"
        >
          <span className="animate-moment-in">{art}</span>
          <PixelText>Toque para abrir</PixelText>
        </button>
      )}
    </div>
  );
}
