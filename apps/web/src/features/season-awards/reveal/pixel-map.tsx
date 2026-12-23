import { spritePaths, type SpriteMap } from '../../../components/ui/pixel-sprite-maps';

/** Um mapa de pixels em SVG estático, em escala inteira. Decorativo. */
export function PixelMap({
  map,
  palette,
  scale,
}: {
  map: SpriteMap;
  palette: Record<string, string>;
  scale: number;
}) {
  const width = map[0]!.length;
  return (
    <svg
      aria-hidden
      focusable="false"
      width={width * scale}
      height={map.length * scale}
      viewBox={`0 0 ${width} ${map.length}`}
      shapeRendering="crispEdges"
      className="block shrink-0"
    >
      {Object.entries(spritePaths(map, palette)).map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
