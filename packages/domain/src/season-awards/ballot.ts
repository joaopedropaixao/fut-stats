import { expectedVoters } from '../round/voting';
import type { PlayerType, Position, Result } from '../core';
import { compareNicknames } from '../group';
import type {
  AwardsBallotError,
  SeasonAwardCandidateRule,
  SeasonAwardVoteCategory,
} from './categories';

/** Quem pode votar e ser votado na premiação, com o que as regras precisam saber (sem dado de banco). */
export interface AwardsMember {
  id: string;
  nickname: string;
  active: boolean;
  /** Tem conta (`userId`); o convidado não tem e nunca vota. */
  hasAccount: boolean;
  playerType: PlayerType;
  primaryPosition: Position;
  /** Rodadas encerradas que jogou na temporada. */
  games: number;
}

/**
 * Quem vota: membro ativo com conta (mensalista ou avulso), tenha jogado ou não. Reusa `expectedVoters` (a regra da
 * votação da rodada, que aqui recebe todos os membros em vez de só quem jogou).
 */
export function awardsVoters(
  members: readonly Pick<AwardsMember, 'id' | 'active' | 'hasAccount'>[],
): string[] {
  return expectedVoters(members);
}

/** O que decide quem concorre numa categoria (vem de `SEASON_AWARD_DEFAULTS`). */
export interface AwardsCandidateRule {
  candidates: SeasonAwardCandidateRule | null;
  position: Position | null;
}

/**
 * Quem concorre numa categoria da votação: membro **ativo** com pelo menos 1 rodada encerrada jogada na temporada
 * (de qualquer tipo, inclusive convidado). `POSITION` pela posição principal, `ANY` sem filtro, `CASUAL` só avulsos.
 * `excludeId` tira o próprio votante. Sem regra (prêmio dos números), ninguém. Em ordem de apelido.
 */
export function awardsCandidates<M extends AwardsMember>(
  members: readonly M[],
  { candidates, position }: AwardsCandidateRule,
  { excludeId }: { excludeId?: string } = {},
): M[] {
  if (candidates === null) return [];
  return members
    .filter((m) => m.active && m.games >= 1 && m.id !== excludeId)
    .filter((m) => {
      switch (candidates) {
        case 'POSITION':
          return m.primaryPosition === position;
        case 'ANY':
          return true;
        case 'CASUAL':
          return m.playerType === 'CASUAL';
      }
    })
    .sort((a, b) => compareNicknames(a.nickname, b.nickname));
}

/** Uma categoria ligada da votação, com todos os candidatos dela (inclusive o votante, se for candidato). */
export interface AwardsBallotCategory {
  category: SeasonAwardVoteCategory;
  picks: number;
  candidateIds: readonly string[];
}

export interface AwardsBallotContext {
  voterId: string;
  /** As categorias ligadas da votação, na ordem de liberação. */
  categories: readonly AwardsBallotCategory[];
}

/** Uma categoria da cédula de quem vota: candidatos sem o próprio votante e o número exato de escolhas. */
export interface AwardsBallotSheetCategory {
  category: SeasonAwardVoteCategory;
  picks: number;
  candidateIds: string[];
}

/**
 * A cédula de um votante: cada categoria ligada **com candidato** (sem contar ele mesmo), com as escolhas pedidas
 * (as configuradas, ou todos os candidatos que houver, se forem menos). Categoria sem candidato fica fora.
 */
export function awardsBallotSheet({
  voterId,
  categories,
}: AwardsBallotContext): AwardsBallotSheetCategory[] {
  return categories.flatMap(({ category, picks, candidateIds }) => {
    const others = candidateIds.filter((id) => id !== voterId);
    return others.length === 0
      ? []
      : [{ category, picks: Math.min(picks, others.length), candidateIds: others }];
  });
}

/** Escolhas de uma categoria na cédula enviada. */
export interface AwardsBallotPick {
  category: SeasonAwardVoteCategory;
  candidateIds: readonly string[];
}

/** Um problema da cédula: em qual categoria (e em qual jogador, quando é de um jogador) e o motivo. */
export interface AwardsBallotIssue {
  category: SeasonAwardVoteCategory;
  code: AwardsBallotError;
  candidateId?: string;
}

/** A cédula validada e carimbada com quem votou, na ordem da votação. */
export interface AwardsBallot {
  voterId: string;
  picks: { category: SeasonAwardVoteCategory; candidateIds: string[] }[];
}

/**
 * Valida a cédula: o voto é um pacote, com todas as categorias da cédula do votante preenchidas, o número exato de
 * escolhas, sem repetir jogador e sem votar em si. Lista todos os problemas: primeiro os das categorias enviadas, na
 * ordem do envio; depois as que faltaram, na ordem da votação.
 */
export function validateAwardsBallot(
  picks: readonly AwardsBallotPick[],
  context: AwardsBallotContext,
): AwardsBallotIssue[] {
  const sheet = new Map(awardsBallotSheet(context).map((c) => [c.category, c]));
  const issues: AwardsBallotIssue[] = [];
  const sent = new Set<SeasonAwardVoteCategory>();
  for (const pick of picks) {
    const target = sheet.get(pick.category);
    if (!target) {
      issues.push({ category: pick.category, code: 'UNKNOWN_CATEGORY' });
      continue;
    }
    if (sent.has(pick.category)) {
      issues.push({ category: pick.category, code: 'DUPLICATE_PICK' });
      continue;
    }
    sent.add(pick.category);
    const allowed = new Set(target.candidateIds);
    const seen = new Set<string>();
    for (const candidateId of pick.candidateIds) {
      if (seen.has(candidateId)) {
        issues.push({ category: pick.category, code: 'DUPLICATE_PICK', candidateId });
      } else if (candidateId === context.voterId) {
        issues.push({ category: pick.category, code: 'SELF_VOTE', candidateId });
      } else if (!allowed.has(candidateId)) {
        issues.push({ category: pick.category, code: 'NOT_A_CANDIDATE', candidateId });
      }
      seen.add(candidateId);
    }
    if (pick.candidateIds.length !== target.picks) {
      issues.push({ category: pick.category, code: 'WRONG_PICK_COUNT' });
    }
  }
  for (const { category } of sheet.values()) {
    if (!sent.has(category)) issues.push({ category, code: 'MISSING_CATEGORY' });
  }
  return issues;
}

/**
 * Valida e carimba: a cédula do votante, na ordem da votação, pronta para gravar; ou todos os problemas.
 */
export function parseAwardsBallot(
  picks: readonly AwardsBallotPick[],
  context: AwardsBallotContext,
): Result<AwardsBallot, AwardsBallotIssue> {
  const issues = validateAwardsBallot(picks, context);
  if (issues.length > 0) return { ok: false, errors: issues };
  const byCategory = new Map(picks.map((p) => [p.category, p.candidateIds]));
  return {
    ok: true,
    value: {
      voterId: context.voterId,
      picks: awardsBallotSheet(context).map(({ category }) => ({
        category,
        candidateIds: [...byCategory.get(category)!],
      })),
    },
  };
}
