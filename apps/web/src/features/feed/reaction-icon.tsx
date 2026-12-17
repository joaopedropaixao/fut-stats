import { HAT_PALETTE } from '../../components/ui/pixel-avatar-parts';
import {
  REACTION_PALETTES,
  REACTION_SPRITE_SIZE,
  reactionSpriteMap,
  spritePaths,
} from '../../components/ui/pixel-sprite-maps';
import { useChristmas } from '../../lib/natal';
import type { PostReaction } from '@fut-stats/shared';

/**
 * Um ícone pixel de reação (12 de altura; o OSS! é mais largo); decorativo: o nome vem do botão. Escala inteira: 2 →
 * 24 px de altura. No Natal, os de 12 x 12 ganham o gorrinho (o nome e a contagem não mudam).
 */
export function ReactionIcon({ reaction, scale = 2 }: { reaction: PostReaction; scale?: number }) {
  const map = reactionSpriteMap(reaction, useChristmas());
  const width = map[0]!.length;
  const paths = spritePaths(map, { ...REACTION_PALETTES[reaction], ...HAT_PALETTE });
  return (
    <svg
      aria-hidden
      width={width * scale}
      height={REACTION_SPRITE_SIZE * scale}
      viewBox={`0 0 ${width} ${REACTION_SPRITE_SIZE}`}
      shapeRendering="crispEdges"
      className="shrink-0"
    >
      {Object.entries(paths).map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
