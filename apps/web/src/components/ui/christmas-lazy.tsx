import { lazy, Suspense, type ReactNode } from 'react';
import { useChristmas } from '../../lib/natal';

/**
 * A porta de entrada da edição de Natal (lib/natal.ts) para as telas: cada peça só existe no período e vem do
 * pedaço `christmas.tsx`, carregado sob demanda, para a decoração não pesar no JS inicial fora do período.
 * Fora do período todas devolvem o que já havia (nada, ou os filhos sem invólucro).
 */
const Top = lazy(() => import('./christmas').then((m) => ({ default: m.ChristmasTop })));
const Snow = lazy(() => import('./christmas').then((m) => ({ default: m.ChristmasSnow })));
const Ground = lazy(() => import('./christmas').then((m) => ({ default: m.ChristmasGround })));
const Cap = lazy(() => import('./christmas').then((m) => ({ default: m.SnowCap })));
const Ribbon = lazy(() => import('./christmas').then((m) => ({ default: m.ChristmasRibbon })));
const Scene = lazy(() => import('./christmas').then((m) => ({ default: m.ChristmasScene })));
const Seal = lazy(() => import('./christmas').then((m) => ({ default: m.XmasCardSeal })));
const Cloud = lazy(() => import('./christmas').then((m) => ({ default: m.XmasRainCloud })));
const MiniHat = lazy(() => import('./christmas').then((m) => ({ default: m.ChristmasMiniHat })));

/** Neve caindo e chão (sempre) e a faixa do topo (`top`: some na tela do jogo, que não rola a página). */
export function ChristmasLayers({ top = true }: { top?: boolean }) {
  if (!useChristmas()) return null;
  return (
    <Suspense fallback={null}>
      {top && <Top />}
      <Snow />
      <Ground />
    </Suspense>
  );
}

/**
 * Põe neve assentada na borda de cima do card. O invólucro fica FORA do card: o `overflow: hidden` dele (o VOCÊ do
 * Ranking) não corta a neve e a animação de entrada dele não a leva junto. Fora do período, devolve só o card.
 */
export function SnowCapHost({ children }: { children: ReactNode }) {
  if (!useChristmas()) return children;
  return (
    <div className="relative">
      <Suspense fallback={null}>
        <Cap />
      </Suspense>
      {children}
    </div>
  );
}

/** O título do Feed com o selo "FELIZ NATAL!" ao lado (quebra para a linha de baixo em 320 px). */
export function ChristmasTitle({ children }: { children: ReactNode }) {
  if (!useChristmas()) return children;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {children}
      <Suspense fallback={null}>
        <Ribbon />
      </Suspense>
    </div>
  );
}

/** A cena de rodapé no fim do Feed (maior, no lugar da árvore sozinha). */
export function ChristmasEndOfFeed() {
  if (!useChristmas()) return null;
  return (
    <Suspense fallback={null}>
      <Scene scale={4} />
    </Suspense>
  );
}

/** A cena de rodapé no fim do Ranking e do Histórico. */
export function ChristmasFooter() {
  if (!useChristmas()) return null;
  return (
    <Suspense fallback={null}>
      <Scene scale={3} />
    </Suspense>
  );
}

/** O mini gorro no canto da aba ativa. */
export function ChristmasTabHat() {
  if (!useChristmas()) return null;
  return (
    <Suspense fallback={null}>
      <MiniHat />
    </Suspense>
  );
}

/** O selo da carta do Natal ("BOM MENINO" no Craque, "ESTRAGA-NATAL" no Perna de Pau). */
export function ChristmasCardSeal({ kind }: { kind: 'craque' | 'flop' }) {
  if (!useChristmas()) return null;
  return (
    <Suspense fallback={null}>
      <Seal kind={kind} />
    </Suspense>
  );
}

/** A nuvenzinha de chuva do Estraga-Natal. */
export function ChristmasRainCloud() {
  if (!useChristmas()) return null;
  return (
    <Suspense fallback={null}>
      <Cloud />
    </Suspense>
  );
}
