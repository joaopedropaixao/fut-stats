import type { PlayerAvatar } from '@fut-stats/shared';
import { applyHat, type HatKind } from '../../../components/ui/pixel-avatar-parts';
import { bodyLargePalette } from '../../../components/ui/pixel-body-large-maps';
import { FACE_TOP } from '../../../components/ui/pixel-face-maps';
import { layerAvatar, shadeHair, type SpriteMap } from '../../../components/ui/pixel-sprite-maps';

/** O boneco agachado da fila da frente da foto: mãos nos joelhos, joelhos abertos, meião e chuteira. */
const CROUCH = [
  'KTTKTTTTTTTTKTTK',
  'KssKkkkkkkkkKssK',
  'KssssKkkkkKssssK',
  '.KsssKKKKKKsssK.',
  '.KMMMK....KMMMK.',
  '.KMMMK....KMMMK.',
  'KbbbbK....KbbbbK',
];

const pad = (row: string) => `..${row}..`;

export function crouchMap(avatar: PlayerAvatar, hat: HatKind | null = null): SpriteMap {
  const long = avatar.hair === 'LONG';
  const map = shadeHair([
    ...FACE_TOP[avatar.hair].map(pad),
    pad(long ? '.KhhKKKKhhK.' : '....KKKK....'),
    ...(long
      ? ['...KhhKssKhhK...', '..KhhKTssTKhhK..', '.KhhKTTTTTTKhhK.', 'KhhKTTTTTTTTKhhK']
      : ['......KssK......', '....KTTssTTK....', '..KKTTTTTTTTKK..', '.KTTTTTTTTTTTTK.']),
    ...CROUCH,
  ]);
  const layered = layerAvatar(map, avatar, null, 'head12', 2);
  return hat ? applyHat(layered, 'body-large', hat) : layered;
}

export const crouchPalette = (avatar: PlayerAvatar) => ({
  ...bodyLargePalette(avatar, null),
  M: '#f3ead3',
});
