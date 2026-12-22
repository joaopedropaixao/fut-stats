import { SEASON_AWARD_SHORT_LABELS, type SeasonAwardResult } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import { FitName } from '../../../components/ui/fit-name';
import { PixelFace } from '../../../components/ui/pixel-face';
import { cn } from '../../../lib/cn';
import { Emblem, Lock } from './emblem';
import { cellLabel, isTeamCategory, isTie, TEAM_TAGS, type CellState } from './reveal-logic';
import { background, frameColor, THEMES } from './theme';

type MiniPackProps = {
  award: SeasonAwardResult;
  state: CellState;
  onPress: () => void;
  /** O pacotinho liberado balança (parado com a aba escondida). */
  wobble: boolean;
  /** Acabou de destrancar: o cadeado cai e a cor entra por cima, com este atraso. */
  unlockDelay: number | null;
  /** O recém-aberto ganha o carimbo, uma vez. */
  stamp: boolean;
  shaking: boolean;
};

const label = 'pixel block text-[8px] leading-[10px] [overflow-wrap:anywhere]';

/** Um pacotinho 3:4 do hub: trancado (cinza com cadeado), liberado (a cor do prêmio) ou aberto (o vencedor). */
export function MiniPack({
  award,
  state,
  onPress,
  wobble,
  unlockDelay,
  stamp,
  shaking,
}: MiniPackProps) {
  const theme = THEMES[award.category];
  const name = SEASON_AWARD_SHORT_LABELS[award.category];
  const winners = award.winners ?? [];
  const first = winners[0];
  const unlocking = unlockDelay !== null && state === 'ready';
  // Um apelido por linha; só o empate (mais gente que vagas) vira contagem
  const names = isTie(award)
    ? [`${winners.length} empatados`]
    : first
      ? winners.map((w) => w.nickname)
      : [award.source === 'VOTE' ? 'Sem votos' : 'Ninguém'];
  const outline = { outline: `3px solid ${frameColor(theme)}`, outlineOffset: -6 };
  return (
    <button
      type="button"
      data-state={state}
      aria-label={cellLabel(award, state)}
      onClick={onPress}
      style={{ '--award-delay': `${unlockDelay ?? 0}ms` } as CSSProperties}
      className={cn(
        'relative block aspect-[3/4] w-full min-w-0',
        state === 'ready' && wobble && 'animate-pack-wobble',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 flex flex-col items-center overflow-hidden border-[3px] border-team-black',
          state === 'locked' ? 'bg-track text-[#6c7d70]' : 'text-text',
          state === 'open' && 'bg-surface-raised',
          unlocking && 'award-color-in',
          stamp && 'animate-digit-bump',
        )}
        style={
          state === 'locked'
            ? { boxShadow: '3px 3px 0 #000' }
            : {
                ...(state === 'ready' ? background(theme) : null),
                ...outline,
                boxShadow: theme.special
                  ? '0 0 0 3px #f4d65e, 4px 4px 0 3px #000'
                  : '3px 3px 0 #000',
              }
        }
      >
        {state === 'locked' ? (
          <span className="flex h-full w-full flex-col items-center justify-center gap-2 px-1 text-center">
            <Lock scale={3} className={shaking ? 'award-lock-shake' : undefined} />
            <span className={label}>{name}</span>
          </span>
        ) : state === 'open' ? (
          <>
            <span
              className={cn(
                label,
                'w-full border-b-[3px] border-team-black px-0.5 py-1 text-center',
              )}
              style={{ background: theme.dark, color: theme.team ? '#fff' : theme.light }}
            >
              {name}
            </span>
            <span className="flex w-full flex-1 flex-col items-center justify-center gap-1 px-1">
              {first ? (
                <span className="flex -space-x-2">
                  {winners.slice(0, Math.max(2, award.picks)).map((w) => (
                    <PixelFace
                      key={w.membershipId}
                      avatar={w.avatar}
                      scale={winners.length > 1 ? 2 : 3}
                    />
                  ))}
                </span>
              ) : (
                <span className={cn(label, 'text-text-muted')}>—</span>
              )}
              {names.map((text, i) => (
                <FitName key={i} size="text-[9px] leading-[11px]" className="text-center">
                  {text}
                </FitName>
              ))}
            </span>
          </>
        ) : (
          <>
            <span className="absolute top-1 left-1 bg-team-black px-1 text-accent">
              <span className={label}>Abrir</span>
            </span>
            {isTeamCategory(award.category) && (
              <span className="absolute top-1 right-1 border-2 border-team-black bg-accent px-0.5 text-on-accent">
                <span className={label}>{TEAM_TAGS[award.category]}</span>
              </span>
            )}
            <span className="flex flex-1 items-center justify-center pb-4">
              <Emblem theme={theme} scale={4} />
            </span>
            <span
              className={cn(
                label,
                'absolute inset-x-0 bottom-0 border-t-[3px] border-team-black px-0.5 py-1 text-center',
              )}
              style={{
                background: theme.team ? '#000' : theme.light,
                color: theme.team ? '#fff' : '#111',
              }}
            >
              {name}
            </span>
          </>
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
