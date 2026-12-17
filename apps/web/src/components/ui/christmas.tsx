import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import '../../styles/christmas.css';
import { HAT_PALETTE } from './pixel-avatar-parts';
import {
  BAND_UNIT,
  bulbGlow,
  cellsToPaths,
  columnsFor,
  dunesCells,
  flakes,
  furCells,
  CANDY_CANE,
  GIFT_GOLD,
  GIFT_GREEN,
  GIFT_RED,
  GROUND_ROWS,
  HAT_MINI,
  RAIN_CLOUD,
  RAIN_CLOUD_PALETTE,
  lightsCells,
  PINE_STAR,
  pineMap,
  SLEIGH,
  SNOW_CAP_HEIGHT,
  SNOWMAN,
  snowCapCells,
  STAR,
  XMAS_PALETTE,
} from './christmas-art';
import { spritePaths } from './pixel-sprite-maps';

/**
 * A edição de Natal (lib/natal.ts): as peças de decoração do app. Tudo `aria-hidden`, pixel art em degraus
 * (`crispEdges`). Este módulo só é carregado no período (`christmas-lazy.tsx`): fora dele não pesa no JS inicial.
 */

/** Quantas colunas de 3 px cobrem a largura da tela (muda ao girar o aparelho ou redimensionar). */
function useBandColumns(): number {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener('resize', onChange);
      return () => window.removeEventListener('resize', onChange);
    },
    () => columnsFor(window.innerWidth),
    () => columnsFor(390),
  );
}

function Paths({ paths }: { paths: Record<string, string> }) {
  return Object.entries(paths).map(([color, d]) => <path key={color} d={d} fill={color} />);
}

/** Faixa vermelha do topo, com a pelúcia em gomos e o pisca-pisca. Rola com a página (não é fixa). */
export function ChristmasTop() {
  const columns = useBandColumns();
  const fur = cellsToPaths(furCells(columns));
  const { wire, bulbs, baubles } = lightsCells(columns);
  return (
    <div aria-hidden className="xmas-top">
      <div className="xmas-top-band" />
      <svg
        width={columns * BAND_UNIT}
        height={4 * BAND_UNIT}
        viewBox={`0 0 ${columns} 4`}
        shapeRendering="crispEdges"
      >
        <Paths paths={fur} />
      </svg>
      <svg
        className="xmas-lights"
        width={columns * BAND_UNIT}
        height={8 * BAND_UNIT}
        viewBox={`0 0 ${columns} 8`}
        shapeRendering="crispEdges"
      >
        <Paths paths={cellsToPaths(wire)} />
        {bulbs.map((bulb, i) => (
          <g key={i} className={`xmas-bulb xmas-bulb-${bulb.blink}`}>
            <path d={cellsToPaths([bulbGlow(bulb)])[bulb.color]} fill={bulb.color} opacity={0.25} />
            <Paths paths={cellsToPaths(bulb.cells)} />
          </g>
        ))}
        {baubles.map((bauble, i) => (
          <Paths key={i} paths={cellsToPaths(bauble.cells)} />
        ))}
      </svg>
      {/* O trenó com as renas atravessa a faixa a cada ~40 s (8 s de travessia, em degraus); com reduzir movimento não aparece */}
      <svg
        className="xmas-sleigh"
        width={SLEIGH[0]!.length * 3}
        height={SLEIGH.length * 3}
        viewBox={`0 0 ${SLEIGH[0]!.length} ${SLEIGH.length}`}
        shapeRendering="crispEdges"
      >
        <Paths paths={spritePaths(SLEIGH, XMAS_PALETTE)} />
      </svg>
    </div>
  );
}

/** Neve caindo: camada fixa atrás do conteúdo, só aparece nos vãos entre os cards. */
export function ChristmasSnow() {
  return (
    <div aria-hidden className="xmas-snow">
      {flakes().map((flake, i) => (
        <span
          key={i}
          className={flake.kind === 'cross' ? 'xmas-flake xmas-flake-cross' : 'xmas-flake'}
          style={{
            left: `${flake.left}%`,
            top: `${flake.top}%`,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `-${flake.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Chão: duas camadas de dunas baixas atrás da barra de abas (não cobre conteúdo nem a tecla amarela). */
export function ChristmasGround() {
  const columns = useBandColumns();
  return (
    <div aria-hidden className="xmas-ground">
      <svg
        width={columns * BAND_UNIT}
        height={GROUND_ROWS * BAND_UNIT}
        viewBox={`0 0 ${columns} ${GROUND_ROWS}`}
        shapeRendering="crispEdges"
      >
        <Paths paths={cellsToPaths(dunesCells(columns))} />
      </svg>
    </div>
  );
}

/**
 * Neve assentada sobre a borda de cima do card: o pai (`SnowCapHost`) é `relative` e fica FORA do card, então a
 * neve não é cortada pelo `overflow: hidden` dele nem acompanha a animação de entrada. Mede a própria largura
 * (a do card + 3 px de cada lado) e desenha montinhos em escada com semente fixa.
 */
export function SnowCap({ seed = 7 }: { seed?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { cells, columns } = snowCapCells(width, seed);
  return (
    <span ref={ref} aria-hidden className="xmas-cap">
      {width > 0 && (
        <svg
          width={columns * 2}
          height={SNOW_CAP_HEIGHT}
          viewBox={`0 0 ${columns * 2} ${SNOW_CAP_HEIGHT}`}
          shapeRendering="crispEdges"
        >
          <Paths paths={cellsToPaths(cells)} />
        </svg>
      )}
    </span>
  );
}

/** Um desenho pixel de letras (as da árvore, dos presentes e da estrela), em escala inteira. */
function Sprite({ map, scale }: { map: readonly string[]; scale: number }) {
  return (
    <svg
      width={map[0]!.length * scale}
      height={map.length * scale}
      viewBox={`0 0 ${map[0]!.length} ${map.length}`}
      shapeRendering="crispEdges"
    >
      <Paths paths={spritePaths(map, XMAS_PALETTE)} />
    </svg>
  );
}

/** Selo "FELIZ NATAL!" ao lado do título do Feed (vermelho, contorno preto de 2 px, estrelinhas pixel). */
export function ChristmasRibbon() {
  return (
    <span aria-hidden className="xmas-ribbon">
      <Sprite map={STAR} scale={2} />
      FELIZ NATAL!
      <Sprite map={STAR} scale={2} />
    </span>
  );
}

/** Um pinheiro nevado de `tiers` andares, com a estrela do topo piscando (escala `scale`). */
function Pine({ tiers, scale }: { tiers: number; scale: number }) {
  const map = pineMap(tiers);
  return (
    <span className="xmas-pine">
      <svg
        className="xmas-star"
        width={3 * scale}
        height={3 * scale}
        viewBox="0 0 3 3"
        shapeRendering="crispEdges"
      >
        <Paths paths={spritePaths(PINE_STAR, XMAS_PALETTE)} />
      </svg>
      <Sprite map={map} scale={scale} />
    </span>
  );
}

/**
 * A cena de rodapé (fim do Feed, do Ranking e do Histórico): pinheiros nevados de três tamanhos, o boneco de neve de
 * cachecol vermelho, presentes e a bengala doce. Sempre depois do último conteúdo, nunca fixa. `scale` é a escala
 * dos pinheiros e do boneco (os presentes e a bengala ficam em 3): 4 no Feed (maior) e 3 nas outras telas.
 */
export function ChristmasScene({ scale = 3 }: { scale?: number }) {
  return (
    <div aria-hidden className="xmas-end">
      <Pine tiers={4} scale={scale} />
      <Sprite map={GIFT_GOLD} scale={3} />
      <Pine tiers={3} scale={scale} />
      <Sprite map={SNOWMAN} scale={scale} />
      <Sprite map={GIFT_RED} scale={3} />
      <Sprite map={CANDY_CANE} scale={3} />
      <Pine tiers={2} scale={scale} />
      <Sprite map={GIFT_GREEN} scale={3} />
    </div>
  );
}

/** Mini gorro (8 x 3, escala 3) no canto da pílula da aba ativa; o resto da barra não muda. */
export function ChristmasMiniHat() {
  return (
    <span aria-hidden className="xmas-hat-mini">
      <svg width={8 * 3} height={3 * 3} viewBox="0 0 8 3" shapeRendering="crispEdges">
        <Paths paths={spritePaths(HAT_MINI, HAT_PALETTE)} />
      </svg>
    </span>
  );
}

/**
 * O selo da carta do Natal: "BOM MENINO" (vermelho) no Craque e "ESTRAGA-NATAL" (cinza-chumbo, texto creme) no Perna
 * de Pau. Fica no pé da carta, por cima da moldura (nunca sobre o texto). Não é `aria-hidden`: o leitor de tela lê o
 * selo junto com o nome da carta.
 */
export function XmasCardSeal({ kind }: { kind: 'craque' | 'flop' }) {
  return (
    <span className={`xmas-card-seal xmas-card-seal-${kind}`}>
      {kind === 'craque' ? 'BOM MENINO' : 'ESTRAGA-NATAL'}
    </span>
  );
}

/** A nuvenzinha de chuva do Estraga-Natal (cinza, em pixel): fica em cima da carta e a chuva cai em degraus. */
export function XmasRainCloud() {
  return (
    <span aria-hidden className="xmas-cloud">
      <svg
        width={RAIN_CLOUD[0]!.length * 4}
        height={RAIN_CLOUD.length * 4}
        viewBox={`0 0 ${RAIN_CLOUD[0]!.length} ${RAIN_CLOUD.length}`}
        shapeRendering="crispEdges"
      >
        <Paths paths={spritePaths(RAIN_CLOUD, RAIN_CLOUD_PALETTE)} />
      </svg>
      {[16, 30, 46].map((left, i) => (
        <i key={left} className={`xmas-drop xmas-drop-${i}`} style={{ left }} />
      ))}
    </span>
  );
}
