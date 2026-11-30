/**
 * Tipo do jogador no grupo. Ortogonal a `active` (o inativo guarda o tipo) e a `isHiredGoalkeeper`.
 * Decide quem entra no ranking, nos recordes e nos selos (ver `rankingEligible`).
 */
export const PLAYER_TYPES = ['MONTHLY', 'CASUAL'] as const;

export type PlayerType = (typeof PLAYER_TYPES)[number];

export function isPlayerType(value: unknown): value is PlayerType {
  return (PLAYER_TYPES as readonly unknown[]).includes(value);
}

/** Quem entra pelo convite nasce avulso; o admin promove. */
export const NEW_MEMBER_PLAYER_TYPE: PlayerType = 'CASUAL';

/** Quem cria o grupo nasce mensalista. */
export const GROUP_CREATOR_PLAYER_TYPE: PlayerType = 'MONTHLY';
