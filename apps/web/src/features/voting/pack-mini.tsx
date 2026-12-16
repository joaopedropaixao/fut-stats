import { cn } from '../../lib/cn';
import { GIFT_COLORS, GIFT_MINI } from './gift-mini-maps';

/**
 * O pacote fechado em miniatura (11 x 13, a folha: Momento/Pacote) para o card do início: ouro com a estrela
 * escura no meio. Leve de propósito (vai no JS inicial): o pacote grande, com a animação, fica no pedaço da rota.
 */
const MAP = [
  'K.K.K.K.K.K',
  'KDGDGDGDGDK',
  'KKKKKKKKKKK',
  'KYGGGGGGGDK',
  'KYGGGKGGGDK',
  'KYGGKKKGGDK',
  'KYGKKKKKGDK',
  'KYGGKKKGGDK',
  'KYGGKGKGGDK',
  'KYGGGGGGGDK',
  'KKKKKKKKKKK',
  'KDGDGDGDGDK',
  'K.K.K.K.K.K',
] as const;

const COLORS: Record<string, string> = {
  K: '#111111',
  G: 'var(--color-gold)',
  Y: 'var(--color-gold-light)',
  D: 'var(--color-gold-shadow)',
};

function pathsOf(map: readonly string[], colors: Record<string, string>) {
  const byColor: Record<string, string> = {};
  map.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const color = colors[c];
      if (color) byColor[color] = `${byColor[color] ?? ''}M${x} ${y}h1v1h-1z`;
    }),
  );
  return Object.entries(byColor);
}

const PACK_PATHS = pathsOf(MAP, COLORS);
const GIFT_PATHS = pathsOf(GIFT_MINI, GIFT_COLORS);

export function PackMini({
  scale = 5,
  className,
  gift = false,
}: {
  scale?: number;
  className?: string;
  /** O presente no lugar do pacote (resultado de partida de Natal). */
  gift?: boolean;
}) {
  const paths = gift ? GIFT_PATHS : PACK_PATHS;
  return (
    <svg
      aria-hidden
      width={11 * scale}
      height={13 * scale}
      viewBox="0 0 11 13"
      shapeRendering="crispEdges"
      className={cn('shrink-0', className)}
    >
      {paths.map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
