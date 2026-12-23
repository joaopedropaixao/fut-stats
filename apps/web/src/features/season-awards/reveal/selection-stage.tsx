import type { SeasonAwardResult } from '@fut-stats/shared';
import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { Button } from '../../../components/ui/button';
import { FitName } from '../../../components/ui/fit-name';
import { PixelBodyLarge } from '../../../components/ui/pixel-body-large';
import { PixelText } from '../../../components/ui/pixel-text';
import { cn } from '../../../lib/cn';
import { anim, anims, step } from './anim';
import { prefersReducedMotion } from './reduced-motion';
import {
  entryTime,
  isTiedEntry,
  photoRows,
  positionAnnouncement,
  positions,
  selectionNext,
  spot,
  startState,
  type Entry,
  type Position,
  type SelectionEvent,
  type SelectionState,
} from './selection';
import { EmptyShirt } from './selection-pack';
import { SelectionPhoto } from './selection-photo';
import { skipsByKey } from './stage-machine';
import { walkerScale } from './timeline';
import { Cone, Flash } from './walkout';
import './reveal.css';

type SelectionStageProps = {
  team: SeasonAwardResult[];
  season: number;
  seasonNumber: number;
  groupName: string;
  /** Já vi a foto neste aparelho: abre direto nela. */
  reopened: boolean;
  /** Chegou à foto (no fim ou pelo "Pular"). */
  onPhoto: () => void;
  onBack: () => void;
};

/** Quanto a foto leva até o quadro final. */
const PHOTO_MS = 4900;

/**
 * A Seleção: o campo 1-2-3-1 com uma carta virada em cada vaga; cada toque revela uma posição (walkout e voo até a
 * vaga) e, no fim, a foto do time. "Pular" vai direto à foto.
 */
export function SelectionStage({
  team,
  season,
  seasonNumber,
  groupName,
  reopened,
  onPhoto,
  onBack,
}: SelectionStageProps) {
  const [reduced] = useState(prefersReducedMotion);
  const list = positions(team);
  const counts = list.map((p) => p.entries.length);
  const [state, send] = useReducer(
    (s: SelectionState, e: SelectionEvent) => selectionNext(s, e, counts, reduced),
    reopened,
    startState,
  );
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const { phase, done, entry, instant } = state;
  const current = list[done];
  const running = entry === null ? undefined : current?.entries[entry];
  const ms = running ? entryTime(running) : null;
  const complete = done === list.length;

  useEffect(() => {
    root.current?.scrollIntoView({ block: 'start' });
  }, []);

  useEffect(() => {
    if (ms === null) return;
    const timer = setTimeout(() => send('entryEnd'), ms);
    return () => clearTimeout(timer);
  }, [ms, done, entry]);

  useEffect(() => {
    if (phase !== 'field' || !complete) return;
    const timer = setTimeout(() => send('photo'), reduced ? 250 : 800);
    return () => clearTimeout(timer);
  }, [phase, complete, reduced]);

  useEffect(() => {
    if (phase !== 'photo' || instant) return;
    const timer = setTimeout(() => send('skip'), PHOTO_MS);
    return () => clearTimeout(timer);
  }, [phase, instant]);

  useEffect(() => {
    if (phase === 'photo') onPhoto();
  }, [phase, onPhoto]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (skipsByKey(e.key, e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        send('key');
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const open = () => {
    setSize({ w: stage.current?.clientWidth ?? 0, h: stage.current?.clientHeight ?? 0 });
    send('open');
  };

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
        {phase === 'field' && done > 0 ? positionAnnouncement(list[done - 1]!) : ''}
      </p>
      <div
        ref={stage}
        data-selection-stage
        data-award-scene={instant ? undefined : true}
        className="moment-frame award-stage bg-[repeating-linear-gradient(180deg,#1b4f2d_0_28px,#226238_28px_56px)]"
        onClick={() => send('tap')}
      >
        {phase === 'field' ? (
          <>
            <span aria-hidden className="absolute inset-4 border-[3px] border-team-white/50" />
            <span
              aria-hidden
              className="absolute inset-x-4 top-1/2 border-t-[3px] border-team-white/50"
            />
            {running && (
              <span
                key={done}
                aria-hidden
                className="absolute inset-0 z-[6] bg-team-black/65"
                style={anim('in', 400, 300, 4)}
              />
            )}
            <p className="absolute top-3 right-2 left-[116px] z-[9] text-right">
              {/* Sem PixelText: o número em escala própria alargava o título por cima do "Pular" em 320 px */}
              <span
                data-turn
                className="pixel inline-block border-2 border-accent bg-team-black px-1 py-1.5 text-[10px] leading-4 tracking-normal whitespace-nowrap text-accent min-[375px]:text-[12px] min-[400px]:text-[13px]"
              >
                {current ? current.turn : 'Seleção completa'}
              </span>
            </p>
            {list.map((p, index) => (
              <PositionSlots
                key={p.category}
                position={p}
                status={index < done ? 'done' : index === done ? 'turn' : 'waiting'}
                entry={index === done ? entry : null}
                covered={running !== undefined}
                onOpen={open}
              />
            ))}
            {running && (
              <EntryScene
                key={`${done}-${entry}`}
                position={current!}
                entry={running}
                size={size}
              />
            )}
          </>
        ) : (
          <SelectionPhoto
            key={instant ? 'final' : 'live'}
            photo={photoRows(list)}
            instant={instant}
            season={season}
            seasonNumber={seasonNumber}
            groupName={groupName}
          />
        )}
        {!instant && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              send('skip');
            }}
            className="absolute top-3 left-3 z-30 inline-flex min-h-11 min-w-11 items-center bg-team-black px-4 text-team-white shadow-[inset_0_0_0_2px_rgb(255_255_255/35%)]"
          >
            <PixelText>Pular</PixelText>
          </button>
        )}
      </div>
    </div>
  );
}

/** A carta virada de uma vaga. */
function CardBack({ tag }: { tag: string }) {
  return (
    <span className="flex h-[76px] w-14 flex-col items-center justify-between border-[3px] border-team-black py-1 shadow-[0_0_0_3px_#fff] [background:repeating-linear-gradient(-45deg,#2f9b55_0_6px,#14532d_6px_9px)]">
      <span className="text-team-white [text-shadow:2px_2px_0_#000]">
        <PixelText size={24}>?</PixelText>
      </span>
      <span className="bg-team-black px-1 text-accent">
        <PixelText className="text-[13px]">{tag}</PixelText>
      </span>
    </span>
  );
}

function PositionSlots({
  position,
  status,
  entry,
  covered,
  onOpen,
}: {
  position: Position;
  status: 'done' | 'turn' | 'waiting';
  /** O walkout em curso (nulo: nenhum). */
  entry: number | null;
  /** Há um walkout na frente: os apelidos das vagas somem (o boneco cobria as etiquetas pela metade). */
  covered: boolean;
  onOpen: () => void;
}) {
  const { category, slots, tag, title, entries } = position;
  return slots.map((winners, i) => {
    const { x, y } = spot(category, slots.length, i);
    // Vaga já entregue: a posição acabou ou o walkout dela já passou
    const own = entries.findIndex((e) => e.slots.includes(i));
    const placed = status === 'done' || (entry !== null && own >= 0 && own < entry);
    const flying = entry !== null && own === entry;
    const next = status === 'turn' && entry === null;
    const tied = isTiedEntry(entries[own]);
    const style: CSSProperties = { left: `${x}%`, top: `${y}%` };
    return (
      <div
        key={`${category}-${i}`}
        data-slot={tag}
        data-placed={placed || undefined}
        className={cn(
          'absolute -mt-11 flex w-[29%] -translate-x-1/2 flex-col items-center gap-1',
          placed ? 'z-[7]' : 'z-[5]',
        )}
        style={style}
      >
        {placed ? (
          <span className="flex w-full animate-vs-fade flex-col items-center gap-1">
            {winners.length === 0 ? (
              <EmptyShirt scale={4} />
            ) : (
              <span className="flex justify-center">
                {winners.map((w) => (
                  <PixelBodyLarge
                    key={w.membershipId}
                    team={null}
                    avatar={w.avatar}
                    scale={winners.length > 2 ? 1 : 2}
                  />
                ))}
              </span>
            )}
            {(winners.length ? winners.map((w) => w.nickname) : ['Sem votos']).map((n) => (
              <span
                key={n}
                data-slot-name
                className={cn(
                  covered && 'invisible',
                  'max-w-full bg-team-black px-1 py-0.5 text-team-white shadow-[0_0_0_2px_#fff]',
                )}
              >
                <FitName hug size="text-[12px] leading-[14px]">
                  {n}
                </FitName>
              </span>
            ))}
            {tied && (
              <span
                data-slot-tie
                className={cn(
                  'border-2 border-team-black bg-accent px-1 text-on-accent',
                  covered && 'invisible',
                )}
              >
                <PixelText className="text-[10px]">Empate</PixelText>
              </span>
            )}
          </span>
        ) : next ? (
          <button
            type="button"
            autoFocus={i === 0}
            aria-label={`Revelar: ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className="flex flex-col items-center gap-1"
          >
            <span
              className="shadow-[0_0_0_7px_#facc15]"
              style={{ animation: 'award-breathe 900ms steps(3,end) infinite alternate' }}
            >
              <CardBack tag={tag} />
            </span>
            <span className="mt-1 border-2 border-team-black bg-accent px-1.5 text-on-accent">
              <PixelText className="text-[13px]">Toque</PixelText>
            </span>
          </button>
        ) : (
          <span aria-hidden className={flying ? 'invisible' : undefined}>
            <CardBack tag={tag} />
          </span>
        )}
      </div>
    );
  });
}

/**
 * Um walkout da Seleção (~6 s): a carta vai ao centro, treme e estoura; a silhueta vem do fundo, ganha cor e o
 * apelido; o boneco voa para a vaga. Sem votos: curto, com a camisa vazia.
 */
function EntryScene({
  position,
  entry,
  size,
}: {
  position: Position;
  entry: Entry;
  size: { w: number; h: number };
}) {
  const { category, slots, tag, title } = position;
  const { w: W, h: H } = size;
  const home = (i: number) => spot(category, slots.length, i);
  const first = home(entry.slots[0]!);
  const travel = {
    '--dx': `${(first.x / 100) * W - W / 2}px`,
    '--dy': `${(first.y / 100) * H - 0.44 * H}px`,
  } as CSSProperties;
  const empty = entry.winners.length === 0;
  const burst = empty ? 500 : 1600;
  const scale = entry.winners.length > 1 ? walkerScale(entry.winners.length, false) - 1 : 9;
  const column = 16 * scale;
  const gap = 8;
  const total = entry.winners.length * column + (entry.winners.length - 1) * gap;

  return (
    <div aria-hidden data-entry className="pointer-events-none absolute inset-0 z-[12]">
      <span
        className="absolute inset-x-0 top-[62px] text-center text-accent [text-shadow:2px_2px_0_#000]"
        style={anim('in', 200, 0, 2)}
      >
        <PixelText>{title}</PixelText>
      </span>
      <span className="absolute top-[44%] left-1/2 -mt-[38px] -ml-7" style={travel}>
        <span
          className="block"
          style={anims(
            step('travel', empty ? 400 : 600, 0, 6),
            ...(empty ? [] : ['award-shake 250ms steps(2,end) 700ms 4']),
            step('burst-card', 300, burst, 3).replace(' both', ' forwards'),
          )}
        >
          <CardBack tag={tag} />
        </span>
      </span>
      {empty ? (
        <span
          className="absolute inset-x-[18%] top-[32%] flex flex-col items-center gap-3 border-[3px] border-team-white bg-team-black py-4 text-team-white"
          style={anim('pop', 300, burst, 3)}
        >
          <EmptyShirt scale={8} />
          <PixelText size={24} wrap className="text-center">
            Sem votos
          </PixelText>
        </span>
      ) : (
        <>
          <Cone at={600} />
          <Flash at={burst} />
          {entry.winners.map((w, i) => {
            const target = home(entry.slots[i]!);
            const offset = i * (column + gap) - total / 2 + column / 2;
            const fly = {
              '--hx': `${(target.x / 100) * W - W / 2 - offset}px`,
              '--hy': `${(target.y / 100) * H + 4 - (H - 150)}px`,
              '--hs': 2 / scale,
              left: `calc(50% + ${offset - column / 2}px)`,
              width: column,
              ...anim('home', 1000, 5000, 8),
            } as CSSProperties;
            return (
              <span
                key={w.membershipId}
                data-walker
                className="absolute bottom-[150px] block origin-bottom"
                style={fly}
              >
                <span
                  className="relative block origin-bottom will-change-transform"
                  style={anim('walk', 1600, 1900, 16)}
                >
                  <span className="block [&_path]:fill-[#000]">
                    <PixelBodyLarge team={null} avatar={w.avatar} scale={scale} />
                  </span>
                  <span className="absolute inset-0" style={anim('in', 500, 3500, 3)}>
                    <PixelBodyLarge team={null} avatar={w.avatar} scale={scale} />
                  </span>
                </span>
              </span>
            );
          })}
          <span
            className="absolute inset-x-0 top-[88px] flex flex-col items-center gap-1 bg-team-black py-2 text-team-white"
            style={anims(
              step('drop', 300, 3800, 3),
              step('out', 200, 5000, 2).replace(' both', ' forwards'),
            )}
          >
            <span className="flex w-full justify-center gap-x-2 px-2">
              {entry.winners.map((w) => (
                <span key={w.membershipId} className="min-w-0 flex-1 text-center">
                  <FitName size="text-pixel-md">{w.nickname}</FitName>
                </span>
              ))}
            </span>
            {isTiedEntry(entry) && (
              <span className="bg-accent px-1.5 text-on-accent">
                <PixelText className="text-[13px]">Empate</PixelText>
              </span>
            )}
          </span>
        </>
      )}
    </div>
  );
}
