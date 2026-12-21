import { spritePaths } from '../../components/ui/pixel-sprite-maps';
import { LEGEND_PALETTE, TROPHY } from '../pack/legend-sprite-maps';

const PATHS = spritePaths(TROPHY, LEGEND_PALETTE);

/** O troféu em pixel (a mesma arte da moldura "Lenda" do Craque), decorativo: o título vem sempre em texto. */
export function Trophy({ scale = 2, className }: { scale?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      width={TROPHY[0]!.length * scale}
      height={TROPHY.length * scale}
      viewBox={`0 0 ${TROPHY[0]!.length} ${TROPHY.length}`}
      shapeRendering="crispEdges"
      className={['shrink-0', className].filter(Boolean).join(' ')}
    >
      {Object.entries(PATHS).map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
