import type { PlayerAvatar } from '@fut-stats/domain';

/** As colunas do bonequinho na `Membership`: junte ao `select` de quem devolve `avatar`. */
export const AVATAR_SELECT = {
  avatarSkin: true,
  avatarHair: true,
  avatarHairColor: true,
  avatarBeard: true,
  avatarShirt: true,
} as const;

export interface AvatarColumns {
  avatarSkin: PlayerAvatar['skin'];
  avatarHair: PlayerAvatar['hair'];
  avatarHairColor: PlayerAvatar['hairColor'];
  avatarBeard: PlayerAvatar['beard'];
  avatarShirt: PlayerAvatar['shirt'];
}

/** As colunas da `Membership` no formato do contrato (`avatar`). */
export function toAvatar(row: AvatarColumns): PlayerAvatar {
  return {
    skin: row.avatarSkin,
    hair: row.avatarHair,
    hairColor: row.avatarHairColor,
    beard: row.avatarBeard,
    shirt: row.avatarShirt,
  };
}

/** O `avatar` do contrato nas colunas da `Membership` (para criar e atualizar). */
export function fromAvatar(avatar: PlayerAvatar): AvatarColumns {
  return {
    avatarSkin: avatar.skin,
    avatarHair: avatar.hair,
    avatarHairColor: avatar.hairColor,
    avatarBeard: avatar.beard,
    avatarShirt: avatar.shirt,
  };
}
