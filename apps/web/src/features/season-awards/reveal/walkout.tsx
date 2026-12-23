import type { SeasonAwardWinner } from '@fut-stats/shared';
import type { ReactNode } from 'react';
import { FitName } from '../../../components/ui/fit-name';
import { PixelBodyLarge } from '../../../components/ui/pixel-body-large';
import { anim } from './anim';
import type { WalkoutTiming } from './timeline';

/** Mais que isso não cabe lado a lado em 320 px (o empate maior aparece na carta). */
const MAX_WALKERS = 6;

type WalkoutProps = {
  winners: readonly SeasonAwardWinner[];
  timing: WalkoutTiming;
  scale: number;
  /** O que acompanha cada boneco (anel, batuta, coroa). */
  extra?: ReactNode;
};

/**
 * A silhueta nasce pequena lá no fundo e vem até a frente, sob a luz; ganha cor e o apelido entra numa faixa. Empate:
 * lado a lado, menores.
 */
export function Walkout({ winners, timing, scale, extra }: WalkoutProps) {
  const { at, walk, hold, color } = timing;
  const colored = at + walk + hold;
  const shown = winners.slice(0, MAX_WALKERS);
  const width = 16 * scale;
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-16 z-[5] flex origin-bottom items-end justify-center gap-x-2 will-change-transform"
        style={anim('walk', walk, at, Math.round(walk / 80))}
      >
        {shown.map((w) => (
          <span key={w.membershipId} data-walker className="relative block" style={{ width }}>
            <span className="block [&_path]:fill-[#000]">
              <PixelBodyLarge team={null} avatar={w.avatar} scale={scale} />
            </span>
            <span className="absolute inset-0" style={anim('in', color, colored, 3)}>
              <PixelBodyLarge team={null} avatar={w.avatar} scale={scale} />
              {extra}
            </span>
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-3 z-[6] flex justify-center gap-x-2 bg-team-black py-2 text-team-white"
        style={anim('drop', 300, colored + color - 100, 3)}
      >
        {shown.map((w) => (
          <span
            key={w.membershipId}
            className="min-w-0 text-center"
            style={{ width: shown.length === 1 ? '100%' : width }}
          >
            <FitName size={shown.length === 1 ? 'text-pixel-md' : 'text-[12px]'}>
              {w.nickname}
            </FitName>
          </span>
        ))}
      </div>
    </>
  );
}

export function Flash({ at }: { at: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 bg-team-white opacity-0"
      style={anim('flash', 300, at, 3)}
    />
  );
}

export function Cone({
  at,
  ms = 400,
  className = '',
}: {
  at: number;
  ms?: number;
  className?: string;
}) {
  return <span aria-hidden className={`award-cone ${className}`} style={anim('in', ms, at, 4)} />;
}
