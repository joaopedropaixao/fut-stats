import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../components/ui/button';
import { Icon } from '../../components/ui/icons';
import { PixelText } from '../../components/ui/pixel-text';
import { spritePaths } from '../../components/ui/pixel-sprite-maps';
import type { Announcement, NewsArt } from './announcements';
import { SANTA_FRAMES, SANTA_PALETTE } from './santa-art';
import './news-window.css';

const ART: Record<
  NewsArt,
  { frames: readonly (readonly string[])[]; palette: Record<string, string> }
> = {
  santa: { frames: SANTA_FRAMES, palette: SANTA_PALETTE },
};

/**
 * O desenho pixel do aviso (decorativo, `aria-hidden`), em escala inteira 5 (4 em tela baixa). Com mais de um quadro, os
 * quadros se alternam em degraus a cada ~1 s (o aceno do Papai Noel); com "reduzir movimento" fica parado no primeiro.
 */
function Art({ art }: { art: NewsArt }) {
  const { frames, palette } = ART[art];
  const [first] = frames;
  const width = first![0]!.length;
  const height = first!.length;
  return (
    <span aria-hidden className="news-art relative inline-flex shrink-0">
      {frames.map((map, i) => {
        const paths = spritePaths(map, palette);
        return (
          <svg
            key={i}
            width={width * 5}
            height={height * 5}
            viewBox={`0 0 ${width} ${height}`}
            shapeRendering="crispEdges"
            className={`news-frame news-frame-${i} ${i > 0 ? 'absolute inset-0' : ''} [@media(max-height:620px)]:h-24 [@media(max-height:620px)]:w-20`}
          >
            {Object.entries(paths).map(([color, d]) => (
              <path key={color} d={d} fill={color} />
            ))}
          </svg>
        );
      })}
    </span>
  );
}

/**
 * A janela de novidades (um aviso do `announcements.ts`): grande momento do app (contorno de 3 px, sombra dura, entrada
 * em degraus; sem animar com "reduzir movimento") sobre um véu. É um diálogo modal: foco vai para a janela e volta ao
 * fechar, Tab fica dentro (X e a tecla), Esc fecha. A tecla amarela é a única da janela; o desenho é `aria-hidden`.
 */
export default function NewsWindow({
  announcement,
  onClose,
}: {
  announcement: Announcement;
  onClose: () => void;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    // A página por trás não rola enquanto a janela está aberta
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = [...(ref.current?.querySelectorAll<HTMLElement>('button') ?? [])];
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-(--z-sheet) flex items-center justify-center p-4">
      <div aria-hidden className="fixed inset-0 bg-scrim" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="moment-frame motion-safe:animate-moment-in relative flex max-h-full w-full max-w-mobile flex-col bg-surface-raised outline-none"
      >
        <div className="flex shrink-0 justify-center bg-track px-4 pt-5 pb-0 shadow-[inset_0_-3px_0_0_var(--color-border-strong)]">
          <Art art={announcement.art} />
        </div>
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="absolute top-1 right-1 inline-flex size-11 items-center justify-center bg-surface-raised/80 text-text-muted active:text-text"
        >
          <Icon name="x" size={22} strokeWidth={2.6} />
        </button>
        {/* O texto rola dentro da janela em tela baixa; o título, o X e a tecla ficam sempre à vista */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pt-4">
          <PixelText as="h2" id={titleId} size={24} wrap className="shrink-0">
            {announcement.title}
          </PixelText>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <p className="text-base text-text-muted [@media(max-height:620px)]:text-sm">
              {announcement.body}
            </p>
          </div>
        </div>
        <div className="shrink-0 p-4">
          <Button label={announcement.cta} block onClick={onClose} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
