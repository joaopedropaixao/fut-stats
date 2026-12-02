import type { RoundStatus } from './status';

const HOUR_MS = 60 * 60 * 1000;

/** O que a regra de fechamento precisa saber da votação. */
export interface VotingState {
  /** Quando a rodada entrou em `VOTING`. */
  openedAt: Date;
  /** Prazo do grupo (`Group.votingDeadlineHours`). */
  deadlineHours: number;
  /** Os votantes esperados (`expectedVoters`): jogou, segue ativo e tem conta. */
  voterIds: readonly string[];
  /** Quem já votou. */
  votedIds: readonly string[];
}

/** Um jogador da rodada, como `expectedVoters` o enxerga. */
export interface VoterCandidate {
  id: string;
  /** A membership segue ativa no grupo. */
  active: boolean;
  /** Tem conta (`userId`); o convidado não tem e nunca vota. */
  hasAccount: boolean;
}

/**
 * Quem a votação espera: quem jogou (passe só quem jogou), segue ativo **e** tem conta. É a base do "X de Y
 * votaram", do "falta votar" do admin e do `ALL_VOTED`. O convidado (sem conta) e quem foi desativado depois
 * de jogar não seguram a votação; ambos continuam sendo votados.
 */
export function expectedVoters(players: readonly VoterCandidate[]): string[] {
  return players.filter((p) => p.active && p.hasAccount).map((p) => p.id);
}

/** Por que a votação fecha sozinha. */
export const VOTING_CLOSE_REASONS = ['ALL_VOTED', 'DEADLINE_PASSED'] as const;

export type VotingCloseReason = (typeof VOTING_CLOSE_REASONS)[number];

/** Momento em que o prazo da votação expira. */
export function votingDeadline(openedAt: Date, deadlineHours: number): Date {
  return new Date(openedAt.getTime() + deadlineHours * HOUR_MS);
}

/**
 * Diz se a votação deve fechar e por quê: todos que jogaram votaram (`ALL_VOTED`, tem prioridade)
 * ou o prazo expirou (`DEADLINE_PASSED`, a partir do instante exato do prazo). Null = segue aberta.
 * `now` vem de fora: o domínio não lê relógio. Votar é opcional, então o prazo fecha mesmo sem votos.
 */
export function votingCloseReason(now: Date, voting: VotingState): VotingCloseReason | null {
  const voted = new Set(voting.votedIds);
  // Sem nenhum votante esperado, "todos votaram" seria verdade sem ninguém votar: só o prazo fecha.
  if (voting.voterIds.length > 0 && voting.voterIds.every((id) => voted.has(id))) {
    return 'ALL_VOTED';
  }
  if (now.getTime() >= votingDeadline(voting.openedAt, voting.deadlineHours).getTime()) {
    return 'DEADLINE_PASSED';
  }
  return null;
}

export function shouldCloseVoting(now: Date, voting: VotingState): boolean {
  return votingCloseReason(now, voting) !== null;
}

/**
 * Dá para votar ou editar o voto (notas, Craque e Perna de Pau)? Só com a rodada em `VOTING` e a
 * votação ainda aberta: fechou (prazo, todos votaram ou o admin encerrou), não muda mais.
 */
export function isVotingOpen(status: RoundStatus, now: Date, voting: VotingState): boolean {
  return status === 'VOTING' && !shouldCloseVoting(now, voting);
}

/** Por que a votação fechou: os dois motivos automáticos mais o admin encerrando (igual ao enum do banco). */
export const VOTING_END_REASONS = [...VOTING_CLOSE_REASONS, 'ADMIN_CLOSED'] as const;

export type VotingEndReason = (typeof VOTING_END_REASONS)[number];

/** Por quantos dias o início destaca "O resultado saiu" depois do fechamento. */
export const RESULT_HIGHLIGHT_DAYS = 7;
