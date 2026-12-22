import { spritePaths } from '../../../components/ui/pixel-sprite-maps';
import { EMBLEMS, type EmblemName } from './emblems';
import { emblemPalette, type AwardTheme } from './theme';

const size = 12;

function Pixels({
  name,
  palette,
  scale,
  className,
}: {
  name: EmblemName;
  palette: Record<string, string>;
  scale: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      focusable="false"
      width={size * scale}
      height={size * scale}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={['shrink-0', className].filter(Boolean).join(' ')}
    >
      {Object.entries(spritePaths(EMBLEMS[name], palette)).map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}

export function Emblem({
  theme,
  scale = 3,
  className,
}: {
  theme: AwardTheme;
  scale?: number;
  className?: string;
}) {
  return (
    <Pixels
      name={theme.emblem}
      palette={emblemPalette(theme)}
      scale={scale}
      className={className}
    />
  );
}

export function Lock({ scale = 3, className }: { scale?: number; className?: string }) {
  return (
    <Pixels
      name="lock"
      palette={{ K: '#000000', A: '#9db0a2', a: '#556b5c', W: '#cfcab5' }}
      scale={scale}
      className={className}
    />
  );
}
