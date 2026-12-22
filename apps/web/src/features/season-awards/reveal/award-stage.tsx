import type { SeasonAwardResult } from '@fut-stats/shared';
import { useEffect, useReducer, useRef, useState } from 'react';
import { PixelText } from '../../../components/ui/pixel-text';
import { Button } from '../../../components/ui/button';
import { cn } from '../../../lib/cn';
import { AwardCard } from './award-card';
import { AwardProp } from './award-props';
import { announcement, propDuration } from './reveal-logic';
import { prefersReducedMotion } from './reduced-motion';
import { ShareAwardButton } from './share-award-button';
import { skipsByKey, stageNext } from './stage-machine';
import { background, THEMES } from './theme';
import './reveal.css';

type AwardStageProps = {
  award: SeasonAwardResult;
  season: number;
  seasonNumber: number;
  groupName: string;
  onBack: () => void;
};

/**
 * Abrir um pacotinho: o adereço da identidade, o flash e a carta grande, que fica. Toque, Enter, Espaço ou "Pular"
 * vão direto à carta; com "reduzir movimento" ela já entra com um fade.
 */
export function AwardStage({ award, season, seasonNumber, groupName, onBack }: AwardStageProps) {
  const [reduced] = useState(prefersReducedMotion);
  const [phase, send] = useReducer(stageNext, reduced ? 'card' : 'prop');
  const done = phase === 'card';
  const theme = THEMES[award.category];
  const title = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    root.current?.scrollIntoView({ block: 'start' });
  }, []);

  useEffect(() => {
    if (done) {
      title.current?.focus({ preventScroll: true });
      return;
    }
    const timer = setTimeout(() => send('timeout'), propDuration(award.category));
    const onKey = (e: KeyboardEvent) => {
      if (skipsByKey(e.key, e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        send('key');
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
    };
  }, [done, award.category]);

  return (
    <div ref={root} className="flex scroll-mt-3 flex-col gap-4">
      <Button
        variant="outline"
        size={44}
        icon="chevronLeft"
        label="Prêmios"
        className="self-start"
        onClick={onBack}
      />
      <p role="status" className="sr-only">
        {done ? announcement(award) : ''}
      </p>
      {done ? (
        <div className={cn('relative flex flex-col gap-6 pb-4', reduced && 'animate-vs-fade')}>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-[-16px] top-0 h-[520px] opacity-40"
            style={{
              background: `repeating-conic-gradient(from 0deg at 50% 45%,${theme.mid} 0 7deg,transparent 7deg 18deg)`,
              maskImage: 'radial-gradient(closest-side, #000 40%, transparent)',
            }}
          />
          <div className={cn('relative px-1 pt-1', !reduced && 'animate-final-in')}>
            <AwardCard award={award} season={season} seasonNumber={seasonNumber} titleRef={title} />
            {!reduced && (
              <span
                aria-hidden
                className="animate-pack-flash pointer-events-none absolute inset-0 bg-team-white opacity-0"
              />
            )}
          </div>
          {(award.winners?.length ?? 0) > 0 && (
            <ShareAwardButton
              award={award}
              season={season}
              seasonNumber={seasonNumber}
              groupName={groupName}
            />
          )}
        </div>
      ) : (
        <div
          data-award-stage
          data-award-scene
          className="moment-frame relative flex min-h-[440px] cursor-pointer items-center justify-center overflow-hidden [contain:paint]"
          style={background(theme)}
          onClick={() => send('tap')}
        >
          <div aria-hidden className="absolute inset-0 flex items-center justify-center">
            <AwardProp award={award} />
          </div>
          <button
            type="button"
            autoFocus
            onClick={(e) => {
              e.stopPropagation();
              send('skip');
            }}
            className="absolute top-3 left-3 z-20 inline-flex min-h-11 min-w-11 items-center bg-team-black px-4 text-team-white shadow-[inset_0_0_0_2px_rgb(255_255_255/35%)]"
          >
            <PixelText>Pular</PixelText>
          </button>
        </div>
      )}
    </div>
  );
}
