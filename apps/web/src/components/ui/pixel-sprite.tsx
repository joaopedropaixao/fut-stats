import type { PlayerAvatar } from '@fut-stats/shared';
import { useMemo, type CSSProperties } from 'react';
import { DEFAULT_AVATAR } from '../../lib/avatar';
import { useChristmas } from '../../lib/natal';
import { HAT_PALETTE, resolveHat, VILLAIN_PALETTE, type HatKind } from './pixel-avatar-parts';
import {
  playerPalette,
  playerSpriteMap,
  SPRITE_PLAYER_HEIGHT,
  SPRITE_PLAYER_WIDTH,
  spritePaths,
  type SpriteTeam,
} from './pixel-sprite-maps';

type PlayerSpriteProps = {
  /** Com time, a camisa é a do time. Sem time (`null`), a camiseta pessoal (a neutra, se não escolheu). */
  team: SpriteTeam | null;
  /** O bonequinho do jogador (pele, cabelo, barba e camiseta). Sem ele, o padrão. */
  avatar?: PlayerAvatar;
  /** Escala inteira (nunca fração): 2 → 16x24, 3 → 24x36. */
  scale?: number;
  className?: string;
  style?: CSSProperties;
  /** Gorro de Natal (`true`, o de Papai Noel) ou o murcho do Estraga-Natal (`'sad'`); sem ele vale o período. */
  hat?: boolean | HatKind;
  /** O duende rabugento do Estraga-Natal (pele verde, braços cruzados): só o Perna de Pau no resultado e na abertura. */
  villain?: boolean;
};

/** O bonequinho em pixel, decorativo (o nome do jogador vem sempre em texto ao lado). */
export function PlayerSprite({
  team,
  avatar = DEFAULT_AVATAR,
  scale = 2,
  className,
  style,
  hat: hatProp,
  villain = false,
}: PlayerSpriteProps) {
  const christmas = useChristmas();
  const hat = resolveHat(hatProp, christmas);
  const { skin, hair, hairColor, beard, shirt } = avatar;
  const paths = useMemo(() => {
    const value = { skin, hair, hairColor, beard, shirt };
    const palette = playerPalette(value, team);
    return spritePaths(playerSpriteMap(value, team, hat, villain), {
      ...palette,
      ...(hat ? HAT_PALETTE : {}),
      ...(villain ? VILLAIN_PALETTE : {}),
    });
  }, [skin, hair, hairColor, beard, shirt, team, hat, villain]);
  return (
    <svg
      aria-hidden
      width={SPRITE_PLAYER_WIDTH * scale}
      height={SPRITE_PLAYER_HEIGHT * scale}
      viewBox={`0 0 ${SPRITE_PLAYER_WIDTH} ${SPRITE_PLAYER_HEIGHT}`}
      style={style}
      shapeRendering="crispEdges"
      className={['shrink-0', className].filter(Boolean).join(' ')}
    >
      {Object.entries(paths).map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
