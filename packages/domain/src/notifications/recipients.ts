/**
 * Avisos da v1 (Web Push), todos disparados por uma ação que já existe. Quem recebe cada um:
 * - `ROUND_CREATED`: todos os ativos do grupo;
 * - `TEAMS_PUBLISHED`: os escalados (titulares e reservas) ativos;
 * - `VOTING_OPENED`: quem jogou a rodada e segue ativo;
 * - `RESULT_OUT`: todos os ativos do grupo;
 * - `POST_PUBLISHED`: todos os ativos do grupo (resenha nova no Feed, de jogador ou de admin; editar não avisa);
 * - `AWARDS_OPENED`: todos os ativos do grupo menos o admin que abriu (a API só envia a quem tem conta, que é quem vota);
 * - `AWARDS_REVEALED`: todos os ativos do grupo, só na primeira liberação da premiação.
 * Quem causou a ação (`actorId`) nunca recebe o próprio aviso. Spec: `docs/specs/pwa-e-push.md`.
 */
export const NOTIFICATION_TYPES = [
  'ROUND_CREATED',
  'TEAMS_PUBLISHED',
  'VOTING_OPENED',
  'RESULT_OUT',
  'POST_PUBLISHED',
  'AWARDS_OPENED',
  'AWARDS_REVEALED',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationContext = {
  /** membershipIds ativos do grupo. */
  activeMemberIds: readonly string[];
  /** Escalados da rodada (membershipIds), usados em `TEAMS_PUBLISHED` e `VOTING_OPENED`. */
  lineupIds?: readonly string[];
  /** Quem causou a ação; `null` quando ninguém causou (prazo, relógio, último voto). */
  actorId: string | null;
};

/**
 * Quem recebe o aviso (membershipIds, sem repetir e sem o ator). Só decide quem: não envia nada nem conhece aparelho.
 * Sempre só membro ativo: nos tipos de escalação (`TEAMS_PUBLISHED`, `VOTING_OPENED`) vale a interseção entre os
 * escalados e os ativos (quem foi desativado depois de jogar não recebe); sem `lineupIds`, ninguém.
 */
export function notificationRecipients(
  type: NotificationType,
  context: NotificationContext,
): string[] {
  const { activeMemberIds, lineupIds, actorId } = context;
  const active = new Set(activeMemberIds);
  const candidates =
    type === 'TEAMS_PUBLISHED' || type === 'VOTING_OPENED'
      ? (lineupIds ?? []).filter((id) => active.has(id))
      : activeMemberIds;
  return [...new Set(candidates)].filter((id) => id !== actorId);
}
