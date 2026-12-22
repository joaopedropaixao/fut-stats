import {
  SEASON_AWARD_LABELS,
  type RevealSeasonAwardsInput,
  type SeasonAwardCategory,
  type SeasonAwardResult,
  type SeasonAwardsResult,
} from '@fut-stats/shared';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from 'react';
import { Button } from '../../../components/ui/button';
import { PixelText } from '../../../components/ui/pixel-text';
import { Sheet } from '../../../components/ui/sheet';
import { cn } from '../../../lib/cn';
import { Emblem, Lock } from './emblem';
import { MiniPack } from './mini-pack';
import { prefersReducedMotion } from './reduced-motion';
import {
  cellState,
  newlyRevealed,
  nextToReveal,
  revealedCount,
  unlockDelay,
  unlockedText,
} from './reveal-logic';
import { THEMES } from './theme';
import './reveal.css';

type HubProps = {
  result: SeasonAwardsResult;
  opened: ReadonlySet<string>;
  onOpen: (category: SeasonAwardCategory) => void;
  /** O pacotinho que acabei de fechar (carimbo uma vez). */
  justOpened: SeasonAwardCategory | null;
  /** Acabou de rasgar o pacote principal: os pacotinhos saem do centro dele. */
  burst: boolean;
  onReveal: (input: RevealSeasonAwardsInput) => void;
  revealing: boolean;
  revealError: string | null;
};

const subscribeVisibility = (listener: () => void) => {
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
};

/** Aba escondida: o laço de balanço para. */
const useVisible = () =>
  useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState !== 'hidden',
    () => true,
  );

/** Marca as células fora da tela (`data-offscreen`), para o balanço delas parar. */
function useOffscreenMark(list: RefObject<HTMLUListElement | null>, count: number) {
  useEffect(() => {
    if (!list.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
      }
    });
    for (const cell of list.current.children) observer.observe(cell);
    return () => observer.disconnect();
  }, [list, count]);
}

/** O que destrancou desde o último resultado, com o atraso de cada célula. */
function useUnlocked(awards: SeasonAwardResult[]): ReadonlyMap<string, number> {
  const [state, setState] = useState(() => ({ awards, fresh: new Map<string, number>() }));
  if (state.awards !== awards) {
    const next = newlyRevealed(state.awards, awards);
    setState({
      awards,
      fresh: next.length
        ? new Map(next.map((category, i) => [category, unlockDelay(i)]))
        : state.fresh,
    });
  }
  return state.fresh;
}

/** A grade dos pacotinhos, na ordem de liberação; o admin libera daqui. */
export function Hub({
  result,
  opened,
  onOpen,
  justOpened,
  burst,
  onReveal,
  revealing,
  revealError,
}: HubProps) {
  const { awards, me } = result;
  const [locked, setLocked] = useState<SeasonAwardCategory | null>(null);
  const [shaking, setShaking] = useState<SeasonAwardCategory | null>(null);
  const [confirming, setConfirming] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const visible = useVisible();
  const fresh = useUnlocked(awards);
  const count = revealedCount(awards);
  const next = nextToReveal(awards);
  const [bursting] = useState(burst);
  // Os 14 voando (13 x 30 ms + 300 ms): a neve espera
  const [flying, setFlying] = useState(burst);
  useEffect(() => {
    if (!flying) return;
    const timer = setTimeout(() => setFlying(false), 700);
    return () => clearTimeout(timer);
  }, [flying]);
  useOffscreenMark(grid, awards.length);

  // Cada célula sai do centro do pacote (acima do meio da grade) até o seu lugar
  useLayoutEffect(() => {
    const list = grid.current;
    if (!bursting || !list) return;
    const from = list.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = from.top + Math.min(from.height / 2, 200);
    for (const cell of list.children) {
      const box = (cell as HTMLElement).getBoundingClientRect();
      (cell as HTMLElement).style.setProperty('--dx', `${x - box.left - box.width / 2}px`);
      (cell as HTMLElement).style.setProperty('--dy', `${y - box.top - box.height / 2}px`);
    }
  }, [bursting]);

  // O toque num trancado: o cadeado treme e só então a gaveta abre
  useEffect(() => {
    if (!shaking) return;
    const timer = setTimeout(
      () => {
        setLocked(shaking);
        setShaking(null);
      },
      prefersReducedMotion() ? 0 : 240,
    );
    return () => clearTimeout(timer);
  }, [shaking]);

  const announcement = awards
    .filter((a) => fresh.has(a.category))
    .map((a) => SEASON_AWARD_LABELS[a.category]);

  return (
    <div className="flex flex-col gap-3 pb-4">
      <PixelText wrap className="text-gold">
        {`Temporada ${result.seasonNumber}`}
      </PixelText>
      <span
        key={count}
        className="animate-digit-bump self-start"
        style={{ '--bump-origin': '0 100%' } as CSSProperties}
      >
        <PixelText wrap className="text-gold">{`${count} de ${awards.length} liberados`}</PixelText>
      </span>
      <p role="status" className="sr-only">
        {unlockedText(announcement)}
      </p>
      {!me.isAdmin && next && (
        <p className="text-sm text-text-muted">O próximo sai quando o admin liberar.</p>
      )}
      {me.isAdmin && next && (
        <section
          aria-label="Para o admin"
          className="moment-frame animate-moment-in mx-auto flex w-full max-w-[430px] flex-col gap-3 bg-[#2a2410] p-3"
          style={{ borderColor: 'var(--color-gold)', boxShadow: '5px 5px 0 var(--color-shadow)' }}
        >
          <div key={next.category} className="animate-row-in flex flex-col gap-2">
            <PixelText
              wrap
            >{`Próximo prêmio · ${awards.indexOf(next) + 1} de ${awards.length}`}</PixelText>
            <span className="flex items-center gap-3">
              <Emblem theme={THEMES[next.category]} scale={3} />
              <PixelText wrap>{SEASON_AWARD_LABELS[next.category]}</PixelText>
            </span>
          </div>
          <Button
            label={revealing ? 'Liberando…' : 'Liberar próximo'}
            block
            loading={revealing}
            onClick={() => onReveal({ category: next.category })}
          />
          <p className="text-caption text-text-muted">
            Você só vê o vencedor quando abrir, como todo mundo.
          </p>
          <button
            type="button"
            disabled={revealing}
            onClick={() => setConfirming(true)}
            className="mx-auto min-h-11 border-b-2 border-dashed border-text-muted px-1 text-text-muted"
          >
            <PixelText>Liberar todos</PixelText>
          </button>
          {revealError && (
            <p role="alert" className="text-sm text-text">
              {revealError}
            </p>
          )}
        </section>
      )}
      <ul
        data-award-scene={flying ? true : undefined}
        ref={grid}
        className="mx-auto grid w-full max-w-[430px] grid-cols-3 gap-2.5"
      >
        {awards.map((award, i) => {
          const state = cellState(award, opened);
          return (
            <li
              key={award.category}
              className={cn('min-w-0', bursting && 'award-burst')}
              style={bursting ? ({ '--award-delay': `${i * 30}ms` } as CSSProperties) : undefined}
            >
              <MiniPack
                award={award}
                state={state}
                wobble={visible}
                unlockDelay={fresh.get(award.category) ?? null}
                stamp={justOpened === award.category}
                shaking={shaking === award.category}
                onPress={() =>
                  state === 'locked' ? setShaking(award.category) : onOpen(award.category)
                }
              />
            </li>
          );
        })}
      </ul>
      {locked && (
        <Sheet
          title={SEASON_AWARD_LABELS[locked]}
          onClose={() => setLocked(null)}
          actions={(close) => <Button label="Entendi" block onClick={close} />}
        >
          <span className="flex flex-col items-center gap-3 text-center">
            <Lock scale={6} />
            <span>Esse ainda está trancado. Ele sai quando o admin liberar.</span>
          </span>
        </Sheet>
      )}
      {confirming && (
        <Sheet
          title={`Liberar os ${awards.length - count} que faltam?`}
          onClose={() => setConfirming(false)}
          actions={(close) => (
            <>
              <Button
                variant="outline"
                size={52}
                label="Cancelar"
                className="flex-1"
                onClick={close}
              />
              <Button
                size={52}
                label="Liberar todos"
                className="flex-1"
                onClick={() => {
                  setConfirming(false);
                  onReveal({});
                }}
              />
            </>
          )}
        >
          Todos destrancam de uma vez, inclusive o Craque do Ano. Use só se a confraternização tiver
          que acelerar.
        </Sheet>
      )}
    </div>
  );
}
