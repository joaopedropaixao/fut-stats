import type { PlayerAvatar } from '@fut-stats/shared';
import { useMemo } from 'react';
import { DEFAULT_AVATAR } from '../../lib/avatar';
import { useChristmas } from '../../lib/natal';
import { HAT_PALETTE, resolveHat, VILLAIN_PALETTE, type HatKind } from './pixel-avatar-parts';
import { FACE_SIZE, faceMap, facePalette } from './pixel-face-maps';
import { spritePaths, type SpriteTeam } from './pixel-sprite-maps';

type PixelFaceProps = {
  avatar?: PlayerAvatar;
  /** O time dá a cor da camisa (ombros) e vence a camiseta pessoal; sem time, vale a pessoal (a neutra, se não escolheu). */
  team?: SpriteTeam | null;
  /** Escala inteira (nunca fração): 2 → 24 px, 3 → 36 px, 4 → 48 px. */
  scale?: number;
  className?: string;
  /** Gorro de Natal (`true`, o de Papai Noel) ou o murcho do Estraga-Natal (`'sad'`); sem ele vale o período. */
  hat?: boolean | HatKind;
  /** O duende rabugento do Estraga-Natal (pele verde, braços cruzados): só o Perna de Pau no resultado e na abertura. */
  villain?: boolean;
};

/** O rosto do bonequinho (cabeça e ombros, grade 12 x 12), decorativo: o apelido vem sempre em texto. */
export function PixelFace({
  avatar = DEFAULT_AVATAR,
  team = null,
  scale = 3,
  className,
  hat: hatProp,
  villain = false,
}: PixelFaceProps) {
  const christmas = useChristmas();
  const hat = resolveHat(hatProp, christmas);
  const { skin, hair, hairColor, beard, shirt } = avatar;
  const paths = useMemo(() => {
    const value = { skin, hair, hairColor, beard, shirt };
    const palette = facePalette(value, team);
    return spritePaths(faceMap(value, team, hat, villain), {
      ...palette,
      ...(hat ? HAT_PALETTE : {}),
      ...(villain ? VILLAIN_PALETTE : {}),
    });
  }, [skin, hair, hairColor, beard, shirt, team, hat, villain]);
  return (
    <svg
      aria-hidden
      width={FACE_SIZE * scale}
      height={FACE_SIZE * scale}
      viewBox={`0 0 ${FACE_SIZE} ${FACE_SIZE}`}
      shapeRendering="crispEdges"
      className={['shrink-0', className].filter(Boolean).join(' ')}
    >
      {Object.entries(paths).map(([color, d]) => (
        <path key={color} d={d} fill={color} />
      ))}
    </svg>
  );
}
