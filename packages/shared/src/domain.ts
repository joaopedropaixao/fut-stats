import {
  AVATAR_BEARDS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRS,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
  DEFAULT_AVATAR,
  isValidRating,
  MATCH_EVENT_TYPES,
  MATCH_RESULTS,
  POSITIONS,
  RATING_MAX,
  RATING_MIN,
  ROUND_STATUSES,
  ROTATION_ERRORS,
  ROTATION_MINUTES_MAX,
  ROTATION_MINUTES_MIN,
  ROTATION_MINUTES_STEP,
  TEAMS,
  validateScore,
  DEFAULT_ROTATION_MINUTES,
  isValidRotationMinutes,
} from '@fut-stats/domain';
import type {
  Award,
  BallotError,
  CartolaScoutError,
  CartolaSquadError,
  MatchEventError,
  MatchEventType,
  MatchResult,
  Position,
  RatingError,
  RatingSheetError,
  RoundStatus,
  RoundTransitionError,
  RotationError,
  ScoreEntryError,
  Team,
} from '@fut-stats/domain';
import { z } from 'zod';

// Schemas derivados das constantes do domínio: a regra mora em packages/domain,
// aqui só vira validação para API e web.

export const positionSchema = z.enum(POSITIONS);
export const teamSchema = z.enum(TEAMS);

/** Bonequinho pixel do jogador (pele, cabelo, cor do cabelo, barba e camiseta). Aqui para auth, round e match importarem sem ciclo. */
export const avatarSchema = z.object({
  skin: z.enum(AVATAR_SKINS),
  hair: z.enum(AVATAR_HAIRS),
  hairColor: z.enum(AVATAR_HAIR_COLORS),
  // Padrão para o cliente antigo (PWA em cache) que manda só pele e cabelo.
  beard: z.enum(AVATAR_BEARDS).default(DEFAULT_AVATAR.beard),
  shirt: z.enum(AVATAR_SHIRTS).default(DEFAULT_AVATAR.shirt),
});

export const ratingSchema = z
  .number()
  .min(RATING_MIN)
  .max(RATING_MAX)
  .refine(isValidRating, { message: 'A nota deve ir de 0 a 10, de 0,5 em 0,5' });

export const roundStatusSchema = z.enum(ROUND_STATUSES);
export const rotationErrorSchema = z.enum(ROTATION_ERRORS);
export const matchEventTypeSchema = z.enum(MATCH_EVENT_TYPES);
export const matchResultSchema = z.enum(MATCH_RESULTS);

/** Placar da rodada: gols inteiros, zero ou mais. */
export const matchScoreSchema = z
  .object({ WHITE: z.number(), BLACK: z.number() })
  .refine((score) => validateScore(score) === null, {
    message: 'O placar precisa ser um número inteiro, zero ou mais',
  });

export const lineupSlotSchema = z.object({
  playerId: z.string().min(1),
  position: positionSchema,
});

/** Textos de UI para as posições. */
export const POSITION_LABELS: Readonly<Record<Position, string>> = {
  GOALKEEPER: 'Goleiro',
  DEFENDER: 'Zagueiro',
  WINGER: 'Ala',
  MIDFIELDER: 'Meia',
  FORWARD: 'Atacante',
};

/** Textos de UI para os times. */
export const TEAM_LABELS: Readonly<Record<Team, string>> = {
  WHITE: 'Branco',
  BLACK: 'Preto',
};

/** Textos de UI para os prêmios da rodada. */
export const AWARD_LABELS: Readonly<Record<Award, string>> = {
  MVP: 'Craque',
  FLOP: 'Perna de Pau',
};

/** Textos de UI para as etapas da rodada. */
export const ROUND_STATUS_LABELS: Readonly<Record<RoundStatus, string>> = {
  SCHEDULED: 'Agendada',
  TEAMS_PUBLISHED: 'Times publicados',
  IN_PROGRESS: 'Em jogo',
  POST_MATCH: 'Resenha',
  VOTING: 'Votação',
  CLOSED: 'Encerrada',
};

/** Textos de UI para os tipos de lance. */
export const MATCH_EVENT_TYPE_LABELS: Readonly<Record<MatchEventType, string>> = {
  GOAL: 'Gol',
  ASSIST: 'Assistência',
  OWN_GOAL: 'Gol contra',
};

/** Textos do card de resultado de quem jogou. */
export const MATCH_RESULT_LABELS: Readonly<Record<MatchResult, string>> = {
  WIN: 'YOU WIN',
  LOSS: 'YOU LOSE',
  DRAW: 'EMPATE',
};

// Mensagens dos códigos de erro de validação do domínio. O Record obriga a ter texto para
// todo código: código novo no domain sem mensagem aqui não compila.

/** Por que uma nota é inválida. */
export const RATING_ERROR_LABELS: Readonly<Record<RatingError, string>> = {
  NOT_A_NUMBER: 'A nota precisa ser um número',
  OUT_OF_RANGE: 'A nota deve ir de 0 a 10',
  INVALID_STEP: 'A nota deve ser de 0,5 em 0,5',
};

/** Por que um voto (nota, Craque ou Perna de Pau) não é permitido. */
export const BALLOT_ERROR_LABELS: Readonly<Record<BallotError, string>> = {
  VOTER_DID_NOT_PLAY: 'Só quem jogou a rodada pode votar',
  TARGET_DID_NOT_PLAY: 'Só dá para votar em quem jogou a rodada',
  SELF_VOTE: 'Você não pode votar em si mesmo',
  SAME_PLAYER_BOTH: 'Craque e Perna de Pau precisam ser jogadores diferentes',
  DUPLICATE_VOTER: 'Você já votou nesta rodada',
};

/** Por que a folha de notas de um votante é inválida. */
export const RATING_SHEET_ERROR_LABELS: Readonly<Record<RatingSheetError, string>> = {
  VOTER_DID_NOT_PLAY: BALLOT_ERROR_LABELS.VOTER_DID_NOT_PLAY,
  TARGET_DID_NOT_PLAY: BALLOT_ERROR_LABELS.TARGET_DID_NOT_PLAY,
  SELF_VOTE: BALLOT_ERROR_LABELS.SELF_VOTE,
  ...RATING_ERROR_LABELS,
  MISSING_RATING: 'Dê nota a todos que jogaram',
  DUPLICATE_TARGET: 'Só uma nota por jogador',
};

/** Por que um scout do Cartola é inválido. */
export const CARTOLA_SCOUT_ERROR_LABELS: Readonly<Record<CartolaScoutError, string>> = {
  INVALID_COUNT: 'Use um número inteiro, zero ou mais',
};

/** Por que uma escalação do Cartola é inválida. */
export const CARTOLA_SQUAD_ERROR_LABELS: Readonly<Record<CartolaSquadError, string>> = {
  INVALID_FORMATION:
    'A escalação precisa ser 1-2-3-1: goleiro, 2 zagueiros, 2 alas, 1 meio e 1 atacante',
  UNKNOWN_PLAYER: 'Tem jogador na escalação que não está no mercado',
  POSITION_NOT_ALLOWED: 'Tem jogador numa posição que não é a principal nem a secundária dele',
  OVER_BUDGET: 'A escalação passa do seu patrimônio',
  CAPTAIN_NOT_IN_SQUAD: 'O capitão precisa estar na escalação',
};

/** Por que a rodada não pode mudar de etapa. */
export const ROUND_TRANSITION_ERROR_LABELS: Readonly<Record<RoundTransitionError, string>> = {
  INVALID_TRANSITION: 'A rodada não pode ir para essa etapa agora',
  INVALID_LINEUP: 'Os dois times precisam estar completos no 1-2-3-1, sem jogador nos dois',
  INVALID_RESERVES: 'Tem reserva demais, repetido ou que já é titular',
  SCORE_MISSING: 'Lance o placar antes',
  INVALID_SCORE: 'O placar precisa ser um número inteiro, zero ou mais',
  GOALS_MISMATCH: 'Os gols lançados precisam bater com o placar',
  ATTENDANCE_MISMATCH:
    'Os times não batem com os confirmados: todo confirmado precisa estar num time',
};

/** Por que um lance (gol, assistência, gol contra) não pode ser lançado ou apagado. */
export const MATCH_EVENT_ERROR_LABELS: Readonly<Record<MatchEventError, string>> = {
  ROUND_NOT_OPEN: 'Só dá para lançar e apagar lances na Resenha',
  NOT_OWN_EVENT: 'Você só mexe nos seus próprios lances',
  PLAYER_DID_NOT_PLAY: 'Esse jogador não jogou a rodada',
  GOALS_EXCEED_SCORE: 'Esse gol passa do placar do time',
};

/** Por que o placar não pode ser lançado. */
export const SCORE_ENTRY_ERROR_LABELS: Readonly<Record<ScoreEntryError, string>> = {
  ROUND_NOT_OPEN: 'Só dá para lançar o placar durante o jogo ou na Resenha',
  NOT_ADMIN: 'Só o admin pode fazer isso',
  INVALID_SCORE: 'O placar precisa ser um número inteiro, zero ou mais',
};

/** Mensagens dos códigos de erro do rodízio. */
export const ROTATION_ERROR_LABELS: Readonly<Record<RotationError, string>> = {
  NOT_ADMIN: 'Só o admin pode fazer isso',
  ROUND_NOT_IN_PROGRESS: 'O rodízio só existe com o jogo rolando',
  NO_RESERVES: 'Nenhum time tem reserva: não há o que revezar',
  INVALID_DURATION: 'A duração vai de 20 a 120 minutos, de 5 em 5',
};

export {
  DEFAULT_ROTATION_MINUTES,
  ROTATION_MINUTES_MAX,
  ROTATION_MINUTES_MIN,
  ROTATION_MINUTES_STEP,
  isValidRotationMinutes,
};
export type { RotationError };
