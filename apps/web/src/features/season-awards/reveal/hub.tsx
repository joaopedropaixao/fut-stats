import type { SeasonAwardsResult } from '@fut-stats/shared';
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
import type { RevealRequest } from './queries';
import {
  cellName,
  cellState,
  hubCells,
  newlyRevealed,
  nextToReveal,
  SELECTION,
  selectionState,
  teamToReveal,
  unlockDelay,
  unlockedText,
  type CellKey,
  type HubCell,
} from './reveal-logic';
import { SelectionPack } from './selection-pack';
import { SELECTION_THEME, THEMES } from './theme';
import './reveal.css';

type HubProps = {
  result: SeasonAwardsResult;
  opened: ReadonlySet<string>;
  onOpen: (key: CellKey) => void;
  /** O pacotinho que acabei de fechar (carimbo uma vez). */
  justOpened: CellKey | null;
  /** Acabou de rasgar o pacote principal: os pacotinhos saem do centro dele. */
  burst: boolean;
  onReveal: (input: RevealRequest) => void;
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
function useUnlocked(cells: HubCell[], awards: unknown): ReadonlyMap<CellKey, number> {
  const [state, setState] = useState(() => ({
    awards,
    cells,
    fresh: new Map<CellKey, number>(),
  }));
  if (state.awards !== awards) {
    const next = newlyRevealed(state.cells, cells);
    setState({
      awards,
      cells,
      fresh: next.length ? new Map(next.map((key, i) => [key, unlockDelay(i)])) : state.fresh,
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
  const cells = hubCells(awards);
  const [locked, setLocked] = useState<CellKey | null>(null);
  const [shaking, setShaking] = useState<CellKey | null>(null);
  const [confirming, setConfirming] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const visible = useVisible();
  const fresh = useUnlocked(cells, awards);
  const count = cells.filter((c) => c.revealed).length;
  const next = nextToReveal(cells);
  const missing = cells.length - count;
  const [bursting] = useState(burst);
  // As células voando (9 x 30 ms + 300 ms): a neve espera
  const [flying, setFlying] = useState(burst);
  useEffect(() => {
    if (!flying) return;
    const timer = setTimeout(() => setFlying(false), 700);
    return () => clearTimeout(timer);
  }, [flying]);
  useOffscreenMark(grid, cells.length);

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

  const announcement = cells.filter((c) => fresh.has(c.key)).map((c) => cellName(c.key));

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
        <PixelText wrap className="text-gold">{`${count} de ${cells.length} liberados`}</PixelText>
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
          <div key={next.key} className="animate-row-in flex flex-col gap-2">
            <PixelText
              wrap
            >{`Próximo prêmio · ${cells.indexOf(next) + 1} de ${cells.length}`}</PixelText>
            <span className="flex items-center gap-3">
              <Emblem
                theme={next.key === SELECTION ? SELECTION_THEME : THEMES[next.key]}
                scale={3}
              />
              <PixelText wrap>{cellName(next.key)}</PixelText>
            </span>
          </div>
          <Button
            label={revealing ? 'Liberando…' : 'Liberar próximo'}
            block
            loading={revealing}
            onClick={() =>
              onReveal(
                next.key === SELECTION
                  ? { sequence: teamToReveal(awards) }
                  : { category: next.key },
              )
            }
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
        {cells.map((cell, i) => {
          const state =
            cell.key === SELECTION
              ? selectionState(cell.revealed, opened)
              : cellState(cell.award, opened);
          const press = () => (state === 'locked' ? setShaking(cell.key) : onOpen(cell.key));
          const shared = {
            state,
            wobble: visible,
            unlockDelay: fresh.get(cell.key) ?? null,
            stamp: justOpened === cell.key,
            shaking: shaking === cell.key,
            onPress: press,
          };
          return (
            <li
              key={cell.key}
              className={cn(
                'min-w-0',
                cell.key === SELECTION && 'col-span-3',
                bursting && 'award-burst',
              )}
              style={bursting ? ({ '--award-delay': `${i * 30}ms` } as CSSProperties) : undefined}
            >
              {cell.key === SELECTION ? (
                <SelectionPack team={cell.team} {...shared} />
              ) : (
                <MiniPack award={cell.award} {...shared} />
              )}
            </li>
          );
        })}
      </ul>
      {locked && (
        <Sheet
          title={cellName(locked)}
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
          title={missing === 1 ? 'Liberar o que falta?' : `Liberar os ${missing} que faltam?`}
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
