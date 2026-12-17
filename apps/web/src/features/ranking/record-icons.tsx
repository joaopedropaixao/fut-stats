import type { RecordCategory } from '@fut-stats/shared';
import { Star } from '../../components/ui/badge';
import { Icon } from '../../components/ui/icons';
import { HAT_PALETTE } from '../../components/ui/pixel-avatar-parts';
import { spritePaths } from '../../components/ui/pixel-sprite-maps';
import { useChristmas } from '../../lib/natal';
import { pixelIconRows, type PixelIconName } from './record-icon-grids';

function pathOf(rows: readonly string[]): string {
  const parts: string[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === '#') parts.push(`M${x} ${y}h1v1h-1z`);
  });
  return parts.join('');
}

/** Um desenho pixel a partir da grade 12 x 12 (`#` aceso, na cor do texto; as letras do gorro, nas do gorro). Decorativo. */
function PixelGrid({
  rows,
  size = 24,
  className,
}: {
  rows: readonly string[];
  size?: number;
  className?: string;
}) {
  const hatPaths = Object.entries(spritePaths(rows, HAT_PALETTE));
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      className={['shrink-0', className].filter(Boolean).join(' ')}
    >
      <path d={pathOf(rows)} fill="currentColor" />
      {hatPaths.map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}

/** Um ícone pixel de selo, em escala inteira (12 px por pixel de escala: 20 px ≈ escala 2 de 24). Decorativo. */
export function PixelIcon({
  name,
  size,
  className,
}: {
  name: PixelIconName;
  size?: number;
  className?: string;
}) {
  return <PixelGrid rows={pixelIconRows(name, useChristmas())} size={size} className={className} />;
}

const BADGE_ICON = { TOP_SCORER: 'boot', TOP_ASSISTS: 'hat', TOP_GOALKEEPER: 'wall' } as const;

/** O ícone de um selo (Artilheiro, Garçom, Paredão). */
export function BadgeIcon({ badge, size }: { badge: keyof typeof BADGE_ICON; size?: number }) {
  return <PixelIcon name={BADGE_ICON[badge]} size={size} />;
}

/** O ícone do cabeçalho do cartão de cada recorde: os três dos selos em pixel, o resto reusa as peças do app. */
export function RecordIcon({ category, size = 24 }: { category: RecordCategory; size?: number }) {
  switch (category) {
    case 'GOALS':
      return <PixelIcon name="boot" size={size} />;
    case 'ASSISTS':
      return <PixelIcon name="hat" size={size} />;
    case 'GOALKEEPER':
      return <PixelIcon name="wall" size={size} />;
    case 'WINS':
      return <Icon name="ranking" size={size} className="text-gold" />;
    case 'MVPS':
      return <Star size={size - 4} />;
  }
}
