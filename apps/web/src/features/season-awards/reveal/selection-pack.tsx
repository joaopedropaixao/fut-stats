import type { SeasonAwardResult } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import { PixelFace } from '../../../components/ui/pixel-face';
import { PixelText } from '../../../components/ui/pixel-text';
import { cn } from '../../../lib/cn';
import { Emblem, Lock } from './emblem';
import { selectionLabel, SELECTION_LABEL, type CellState } from './reveal-logic';
import { positions, spot } from './selection';
import { background, SELECTION_THEME } from './theme';

type SelectionPackProps = {
  team: SeasonAwardResult[];
  state: CellState;
  onPress: () => void;
  wobble: boolean;
  unlockDelay: number | null;
  stamp: boolean;
  shaking: boolean;
};

/**
 * A célula larga da Seleção: trancada (alguma posição trancada), liberada ("Abrir", balançando) ou aberta, com o
 * campinho e os rostos nas vagas (empate: rostos menores; sem votos: camisa vazia).
 */
export function SelectionPack({
  team,
  state,
  onPress,
  wobble,
  unlockDelay,
  stamp,
  shaking,
}: SelectionPackProps) {
  const unlocking = unlockDelay !== null && state === 'ready';
  return (
    <button
      type="button"
      data-state={state}
      data-selection
      aria-label={selectionLabel(team, state)}
      onClick={onPress}
      style={{ '--award-delay': `${unlockDelay ?? 0}ms` } as CSSProperties}
      className={cn(
        'relative block w-full min-w-0',
        state === 'open' ? 'h-[230px]' : 'h-[104px]',
        state === 'ready' && wobble && 'animate-pack-wobble',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 flex items-center justify-center overflow-hidden border-[3px] border-team-black',
          state === 'locked' ? 'bg-track text-[#6c7d70]' : 'text-team-white',
          unlocking && 'award-color-in',
          stamp && 'animate-digit-bump',
        )}
        style={
          state === 'locked'
            ? { boxShadow: '3px 3px 0 #000' }
            : {
                ...background(SELECTION_THEME),
                outline: '3px solid #fff',
                outlineOffset: -6,
                boxShadow: '3px 3px 0 #000',
              }
        }
      >
        {state === 'locked' ? (
          <span className="flex flex-col items-center gap-2 px-3 text-center">
            <Lock scale={3} className={shaking ? 'award-lock-shake' : undefined} />
            <span className="pixel text-[10px] leading-[14px]">
              {`${SELECTION_LABEL} · ${team.length} ${team.length === 1 ? 'posição' : 'posições'}, um pacote`}
            </span>
          </span>
        ) : state === 'ready' ? (
          <span className="flex w-full items-center justify-around gap-2 px-3">
            <Emblem theme={SELECTION_THEME} scale={5} />
            <span className="min-w-0 border-2 border-team-black bg-team-black px-2 py-1 text-center">
              <PixelText wrap className="text-[10px] leading-[14px]">
                {SELECTION_LABEL}
              </PixelText>
            </span>
            <span className="bg-team-black px-1.5 py-1 text-accent">
              <PixelText className="text-[10px]">Abrir</PixelText>
            </span>
          </span>
        ) : (
          <MiniField team={team} />
        )}
      </span>
      {unlocking && (
        <span
          aria-hidden
          className="award-lock-fall absolute inset-0 flex items-center justify-center"
        >
          <Lock scale={3} />
        </span>
      )}
    </button>
  );
}

/** O campinho 1-2-3-1 com os rostos. */
function MiniField({ team }: { team: SeasonAwardResult[] }) {
  return (
    <span className="absolute inset-2.5 block border-2 border-team-white/60">
      {positions(team).flatMap((p) =>
        p.slots.map((winners, i) => {
          const { x, y } = spot(p.category, p.slots.length, i);
          return (
            <span
              key={`${p.category}-${i}`}
              data-mini-slot={p.tag}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 -space-x-2"
              // 86% a 20% da altura do campo grande vira 87% a 14% daqui
              style={{ left: `${x}%`, top: `${y * 1.1 - 8}%` }}
            >
              {winners.length === 0 ? (
                <EmptyShirt scale={3} />
              ) : (
                winners.map((w) => (
                  <PixelFace
                    key={w.membershipId}
                    avatar={w.avatar}
                    scale={winners.length > 1 ? 2 : 3}
                  />
                ))
              )}
            </span>
          );
        }),
      )}
    </span>
  );
}

/** A vaga sem voto: só a camisa, vazia. */
export function EmptyShirt({ scale }: { scale: number }) {
  return (
    <svg
      aria-hidden
      data-empty-shirt
      width={12 * scale}
      height={11 * scale}
      viewBox="0 0 12 11"
      shapeRendering="crispEdges"
    >
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        strokeDasharray="1 1"
        d="M3.5.5h1l1 1h1l1-1h1l3 3-1.5 1.5-1-1v6.5h-6v-6.5l-1 1-1.5-1.5z"
      />
    </svg>
  );
}
