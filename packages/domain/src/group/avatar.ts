/** Bonequinho pixel do jogador: o rosto dele no app. Fica na participação (é o jogador naquela pelada). */

/** Tons de pele, do mais claro ao mais escuro. */
export const AVATAR_SKINS = ['LIGHT', 'FAIR', 'TAN', 'BROWN', 'DARK'] as const;
/** Estilos de cabelo. Careca ignora a cor do cabelo. */
export const AVATAR_HAIRS = ['BALD', 'SHORT', 'CURLY', 'AFRO', 'LONG', 'MOHAWK'] as const;
/** Cores de cabelo. */
export const AVATAR_HAIR_COLORS = ['BLACK', 'BROWN', 'BLOND', 'RED', 'GRAY'] as const;
/** Barbas: sem barba, bigode, cavanhaque, os dois, barba cheia. A barba usa a cor do cabelo. */
export const AVATAR_BEARDS = ['NONE', 'MUSTACHE', 'GOATEE', 'MUSTACHE_GOATEE', 'FULL'] as const;
/**
 * Camisetas pessoais (só cores e padrões, sem escudo nem marca). `NEUTRAL` é a lisa de hoje. Onde o boneco tem
 * time (Branco x Preto), a camisa do time vence a pessoal.
 */
export const AVATAR_SHIRTS = [
  'NEUTRAL',
  'RED_BLACK_HOOPS',
  'BLACK_WHITE_STRIPES',
  'GREEN',
  'WHITE',
  'WHITE_RED_BLACK_BAND',
  'BLACK_WHITE_SASH',
  'GRENA_GREEN_WHITE',
  'BLUE_BLACK_WHITE',
  'RED',
  'BLUE',
  'YELLOW_GREEN',
  'RED_WHITE_STRIPES',
  'BLUE_WHITE_STRIPES',
  'RED_BLUE_WHITE_HOOPS',
  'GREEN_WHITE_STRIPES',
] as const;

export type AvatarSkin = (typeof AVATAR_SKINS)[number];
export type AvatarHair = (typeof AVATAR_HAIRS)[number];
export type AvatarHairColor = (typeof AVATAR_HAIR_COLORS)[number];
export type AvatarBeard = (typeof AVATAR_BEARDS)[number];
export type AvatarShirt = (typeof AVATAR_SHIRTS)[number];

export interface PlayerAvatar {
  skin: AvatarSkin;
  hair: AvatarHair;
  hairColor: AvatarHairColor;
  beard: AvatarBeard;
  shirt: AvatarShirt;
}

/** Bonequinho de quem ainda não montou o seu. */
export const DEFAULT_AVATAR: PlayerAvatar = {
  skin: 'TAN',
  hair: 'SHORT',
  hairColor: 'BLACK',
  beard: 'NONE',
  shirt: 'NEUTRAL',
};

/** `value` é um bonequinho válido (as cinco escolhas, cada uma de uma lista fechada)? Campo extra é ignorado. */
export function isPlayerAvatar(value: unknown): value is PlayerAvatar {
  if (typeof value !== 'object' || value === null) return false;
  const { skin, hair, hairColor, beard, shirt } = value as Record<string, unknown>;
  return (
    (AVATAR_SKINS as readonly unknown[]).includes(skin) &&
    (AVATAR_HAIRS as readonly unknown[]).includes(hair) &&
    (AVATAR_HAIR_COLORS as readonly unknown[]).includes(hairColor) &&
    (AVATAR_BEARDS as readonly unknown[]).includes(beard) &&
    (AVATAR_SHIRTS as readonly unknown[]).includes(shirt)
  );
}
