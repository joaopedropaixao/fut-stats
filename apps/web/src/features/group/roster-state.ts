import type { RosterMember, UpdateMemberInput } from '@fut-stats/shared';

/** A mudança do menu ⋯ aparece na lista na hora (a resposta da API confirma ou desfaz). */
export function applyRosterChange(
  roster: readonly RosterMember[],
  membershipId: string,
  change: Pick<UpdateMemberInput, 'role' | 'active' | 'playerType'>,
): RosterMember[] {
  return roster.map((member) =>
    member.id === membershipId
      ? {
          ...member,
          ...(change.role === undefined ? {} : { role: change.role }),
          ...(change.active === undefined ? {} : { active: change.active }),
          ...(change.playerType === undefined ? {} : { playerType: change.playerType }),
        }
      : member,
  );
}

/**
 * Mensalistas, avulsos e convidados (todos ativos) e inativos (qualquer tipo), na ordem em que a API mandou (cada
 * bloco por apelido). O convidado ativo sai de Avulsos (é sempre Avulso) e ganha a seção própria.
 */
export function splitRoster(roster: readonly RosterMember[]): {
  monthly: RosterMember[];
  casual: RosterMember[];
  guests: RosterMember[];
  inactive: RosterMember[];
} {
  return {
    monthly: roster.filter((member) => member.active && member.playerType === 'MONTHLY'),
    casual: roster.filter(
      (member) => member.active && !member.guest && member.playerType === 'CASUAL',
    ),
    guests: roster.filter((member) => member.active && member.guest),
    inactive: roster.filter((member) => !member.active),
  };
}
