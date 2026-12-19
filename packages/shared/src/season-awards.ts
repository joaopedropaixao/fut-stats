import {
  AWARDS_BALLOT_ERRORS,
  SEASON_AWARD_CATEGORIES,
  SEASON_AWARD_LABEL_MAX,
  SEASON_AWARD_PICKS_MAX,
  SEASON_AWARD_PICKS_MIN,
  SEASON_AWARD_SOURCES,
  SEASON_AWARD_VOTE_CATEGORIES,
  SEASON_AWARDS_CONFIG_ERRORS,
  type AwardsBallotError,
  type SeasonAwardCategory,
  type SeasonAwardsConfigError,
} from '@fut-stats/domain';
import { z } from 'zod';
import { avatarSchema, positionSchema } from './domain';
import { votingEndReasonSchema } from './voting';

// Contrato da premiação da temporada (Melhores do ano, fatia 26a `premios-votacao`; spec docs/specs/melhores-do-ano.md).
// Rotas sob /api/groups/:groupId/season-awards.

export {
  AWARDS_BALLOT_ERRORS,
  SEASON_AWARD_CATEGORIES,
  SEASON_AWARD_DATA_CATEGORIES,
  SEASON_AWARD_DEFAULTS,
  SEASON_AWARD_LABEL_MAX,
  SEASON_AWARD_PICKS_MAX,
  SEASON_AWARD_PICKS_MIN,
  SEASON_AWARD_REVEAL_ORDER,
  SEASON_AWARD_VOTE_CATEGORIES,
  SEASON_AWARDS_CONFIG_ERRORS,
  SEASON_AWARDS_DEADLINE_DEFAULT_DAYS,
  SEASON_AWARDS_DEADLINE_MAX_DAYS,
  SEASON_AWARDS_DEADLINE_MIN_HOURS,
} from '@fut-stats/domain';
export type {
  AwardsBallotError,
  SeasonAwardCategory,
  SeasonAwardSource,
  SeasonAwardsConfigError,
} from '@fut-stats/domain';

/** Nome de cada prêmio na tela. A menção honrosa usa o `label` configurado pelo admin quando houver. */
export const SEASON_AWARD_LABELS: Readonly<Record<SeasonAwardCategory, string>> = {
  TOP_SCORER: 'Artilheiro',
  TOP_ASSISTS: 'Garçom',
  TOP_GOALKEEPER: 'Paredão',
  MOST_WINS: 'Mais vitórias',
  MOST_MVPS: 'Mais Craques',
  BEST_RATING: 'Melhor nota',
  GOALKEEPER: 'Melhor goleiro',
  DEFENDERS: 'Melhores zagueiros',
  WINGERS: 'Melhores alas',
  MIDFIELDER: 'Melhor meio-campo',
  FORWARD: 'Melhor atacante',
  HONORABLE_MENTION: 'Menção honrosa',
  PLAYER_OF_THE_YEAR: 'Craque do ano',
};

/** Erros de momento e de permissão (403, 409) e de temporada (400). */
export const SEASON_AWARDS_ERROR_LABELS = {
  NOT_ADMIN: 'Só o admin pode fazer isso',
  NOT_A_VOTER: 'Você não vota nesta premiação',
  INVALID_SEASON: 'Temporada inválida',
  SEASON_NOT_STARTED: 'Essa temporada ainda não começou',
  AWARDS_ALREADY_OPEN: 'A votação desta temporada já foi aberta',
  AWARDS_NOT_OPEN: 'A votação ainda não abriu',
  AWARDS_CLOSED: 'A votação fechou',
  AWARDS_HAS_BALLOTS: 'Já tem voto: as categorias da votação não mudam mais',
  AWARDS_NOT_CLOSED: 'A votação ainda não fechou',
  AWARD_ALREADY_REVEALED: 'Esse prêmio já foi liberado',
  UNKNOWN_CATEGORY: 'Prêmio desconhecido',
} as const;
export type SeasonAwardsError = keyof typeof SEASON_AWARDS_ERROR_LABELS;

export const SEASON_AWARDS_CONFIG_ERROR_LABELS: Readonly<Record<SeasonAwardsConfigError, string>> =
  {
    INVALID_DEADLINE: 'O prazo precisa ser de 1 hora a 30 dias a partir de agora',
    INVALID_PICKS: 'Cada categoria tem de 1 a 3 escolhas',
    INVALID_LABEL: 'O nome precisa ter de 1 a 24 letras',
    NO_CATEGORIES: 'Ligue pelo menos um prêmio',
  };

export const AWARDS_BALLOT_ISSUE_LABELS: Readonly<Record<AwardsBallotError, string>> = {
  MISSING_CATEGORY: 'Falta escolher nesta categoria',
  UNKNOWN_CATEGORY: 'Essa categoria não está na votação',
  WRONG_PICK_COUNT: 'Número de escolhas errado nesta categoria',
  SELF_VOTE: 'Você não pode votar em você',
  NOT_A_CANDIDATE: 'Esse jogador não concorre nesta categoria',
  DUPLICATE_PICK: 'O mesmo jogador escolhido duas vezes',
};

export const seasonAwardCategorySchema = z.enum(SEASON_AWARD_CATEGORIES);
export const seasonAwardVoteCategorySchema = z.enum(SEASON_AWARD_VOTE_CATEGORIES);
export const seasonAwardSourceSchema = z.enum(SEASON_AWARD_SOURCES);
export const seasonAwardsConfigErrorSchema = z.enum(SEASON_AWARDS_CONFIG_ERRORS);
export const awardsBallotErrorSchema = z.enum(AWARDS_BALLOT_ERRORS);

/** `:season` da rota: o ano (2026 = Temporada 1 da pelada piloto). */
export const seasonParamSchema = z.coerce.number().int().min(2000).max(2100);

/** Uma categoria que muda do padrão (o que não vier fica no padrão). */
export const seasonAwardCategoryConfigInputSchema = z.object({
  category: seasonAwardCategorySchema,
  enabled: z.boolean().optional(),
  /** Só nas da votação. A faixa (1 a 3) é checada pelo domain (`INVALID_PICKS`). */
  picks: z.number().int().optional(),
});

/** Corpo de POST .../:season/open. */
export const openSeasonAwardsSchema = z.object({
  deadline: z.iso.datetime(),
  categories: z
    .array(seasonAwardCategoryConfigInputSchema)
    .max(SEASON_AWARD_CATEGORIES.length)
    .default([]),
  /** Nome da menção honrosa; o domain checa 1 a 24 letras (`INVALID_LABEL`). */
  honorableMentionLabel: z.string().max(200).optional(),
});

/** Corpo de PATCH .../:season: tudo opcional. */
export const updateSeasonAwardsSchema = z.object({
  deadline: z.iso.datetime().optional(),
  categories: z
    .array(seasonAwardCategoryConfigInputSchema)
    .max(SEASON_AWARD_CATEGORIES.length)
    .optional(),
  honorableMentionLabel: z.string().max(200).optional(),
});

/** Corpo de PUT .../:season/ballot: a cédula inteira. Enviar de novo substitui. */
export const submitAwardsBallotSchema = z.object({
  picks: z
    .array(
      z.object({
        category: seasonAwardVoteCategorySchema,
        candidateIds: z.array(z.string().min(1)).max(SEASON_AWARD_PICKS_MAX * 2),
      }),
    )
    .max(SEASON_AWARD_VOTE_CATEGORIES.length * 2),
});

/** Corpo de POST .../:season/reveal: um prêmio, ou sem `category` = todos os que faltam. */
export const revealSeasonAwardsSchema = z.object({
  category: seasonAwardCategorySchema.optional(),
});

export const seasonAwardsStatusSchema = z.enum(['NOT_OPEN', 'VOTING', 'CLOSED']);

/** Configuração efetiva de um prêmio, na ordem de liberação. */
export const seasonAwardConfigSchema = z.object({
  category: seasonAwardCategorySchema,
  source: seasonAwardSourceSchema,
  enabled: z.boolean(),
  picks: z.number().int().min(SEASON_AWARD_PICKS_MIN).max(SEASON_AWARD_PICKS_MAX),
  /** Nome na tela: `SEASON_AWARD_LABELS` ou o nome configurado da menção honrosa. */
  label: z.string().max(SEASON_AWARD_LABEL_MAX),
});

export const awardsCandidateSchema = z.object({
  membershipId: z.string(),
  nickname: z.string(),
  avatar: avatarSchema,
  primaryPosition: positionSchema,
  /** Convidado (sem conta): selo CONVIDADO. */
  guest: z.boolean(),
});

export const awardsMemberSchema = z.object({
  membershipId: z.string(),
  nickname: z.string(),
  avatar: avatarSchema,
});

export const awardsBallotPicksSchema = submitAwardsBallotSchema.shape.picks;

export const seasonAwardsViewSchema = z.object({
  season: z.number().int(),
  /** "Temporada 1": season − ano da 1ª rodada do grupo + 1. */
  seasonNumber: z.number().int().positive(),
  status: seasonAwardsStatusSchema,
  openedAt: z.iso.datetime().nullable(),
  deadline: z.iso.datetime().nullable(),
  closedAt: z.iso.datetime().nullable(),
  endReason: votingEndReasonSchema.nullable(),
  serverTime: z.iso.datetime(),
  /** Todas as 13, na ordem de liberação (antes de abrir: o padrão). */
  config: z.array(seasonAwardConfigSchema),
  /** Já tem pelo menos uma cédula: as categorias da votação não mudam mais. */
  hasBallots: z.boolean(),
  /** Votantes esperados (ativos com conta). */
  progress: z.object({ voted: z.number().int(), total: z.number().int() }),
  /** Quem falta votar. Só para o admin em `VOTING`; `null` para os outros. */
  pending: z.array(awardsMemberSchema).nullable(),
  /** A cédula de quem vê: só as categorias ligadas da votação com candidato, sem o próprio votante. Vazia para quem não vota. */
  ballot: z.array(
    z.object({
      category: seasonAwardVoteCategorySchema,
      label: z.string(),
      picks: z.number().int(),
      candidates: z.array(awardsCandidateSchema),
    }),
  ),
  me: z.object({
    membershipId: z.string(),
    isAdmin: z.boolean(),
    /** Ativo com conta. */
    canVote: z.boolean(),
    voted: z.boolean(),
    /** A minha cédula, se já votei. */
    picks: awardsBallotPicksSchema.nullable(),
  }),
  permissions: z.object({
    /** Admin e `NOT_OPEN`. */
    open: z.boolean(),
    /** Admin e `VOTING` (prazo e os prêmios dos números). */
    edit: z.boolean(),
    /** Admin, `VOTING` e sem cédula (categorias e vagas da votação). */
    editCategories: z.boolean(),
    /** Admin e `VOTING`. */
    close: z.boolean(),
    /** Admin, `CLOSED` e ainda há prêmio trancado. */
    reveal: z.boolean(),
  }),
  /** Já liberou pelo menos um prêmio. */
  revealStarted: z.boolean(),
});

export const seasonAwardWinnerSchema = z.object({
  membershipId: z.string(),
  nickname: z.string(),
  avatar: avatarSchema,
  primaryPosition: positionSchema,
  /** 1 = vencedor (empate: todos 1). No pódio dos números, 2 e 3 também. */
  rank: z.number().int().positive(),
  /** Número do prêmio dos dados (gols, assistências, gols sofridos por jogo com 2 casas, vitórias, Craques, média); `null` na votação. */
  value: z.number().nullable(),
  /** Votos recebidos (votação); `null` nos dados. */
  votes: z.number().int().nullable(),
  /** É quem está vendo: etiqueta VOCÊ. */
  isMe: z.boolean(),
});

export const seasonAwardResultSchema = z.object({
  category: seasonAwardCategorySchema,
  source: seasonAwardSourceSchema,
  label: z.string(),
  picks: z.number().int(),
  revealed: z.boolean(),
  revealedAt: z.iso.datetime().nullable(),
  /** `null` enquanto trancado; vazio = sem vencedor ("sem votos" / ninguém). Só rank 1. */
  winners: z.array(seasonAwardWinnerSchema).nullable(),
  /** Pódio (rank <= 3) dos prêmios dos números; `null` trancado ou na votação. */
  podium: z.array(seasonAwardWinnerSchema).nullable(),
});

export const seasonAwardsResultSchema = z.object({
  season: z.number().int(),
  seasonNumber: z.number().int().positive(),
  closedAt: z.iso.datetime(),
  votes: z.object({ voted: z.number().int(), total: z.number().int() }),
  /** Só os ligados, na ordem de liberação. */
  awards: z.array(seasonAwardResultSchema),
  me: z.object({ membershipId: z.string(), isAdmin: z.boolean() }),
});

/** GET .../season-awards/current: o card do Início, ou `null` sem premiação em andamento. */
export const seasonAwardsSummarySchema = z
  .object({
    season: z.number().int(),
    seasonNumber: z.number().int().positive(),
    /** `REVEALED` = já liberou algum (o card some 14 dias depois da primeira liberação). */
    status: z.enum(['VOTING', 'CLOSED', 'REVEALED']),
    deadline: z.iso.datetime(),
    progress: z.object({ voted: z.number().int(), total: z.number().int() }),
    me: z.object({ canVote: z.boolean(), voted: z.boolean() }),
  })
  .nullable();

/** Dias que o card "Liberou a premiação" fica no Início depois da primeira liberação. */
export const SEASON_AWARDS_HIGHLIGHT_DAYS = 14;

export type OpenSeasonAwardsInput = z.infer<typeof openSeasonAwardsSchema>;
export type UpdateSeasonAwardsInput = z.infer<typeof updateSeasonAwardsSchema>;
export type SubmitAwardsBallotInput = z.infer<typeof submitAwardsBallotSchema>;
export type RevealSeasonAwardsInput = z.infer<typeof revealSeasonAwardsSchema>;
export type SeasonAwardsStatus = z.infer<typeof seasonAwardsStatusSchema>;
export type SeasonAwardConfig = z.infer<typeof seasonAwardConfigSchema>;
export type AwardsCandidate = z.infer<typeof awardsCandidateSchema>;
export type SeasonAwardsView = z.infer<typeof seasonAwardsViewSchema>;
export type SeasonAwardWinner = z.infer<typeof seasonAwardWinnerSchema>;
export type SeasonAwardResult = z.infer<typeof seasonAwardResultSchema>;
export type SeasonAwardsResult = z.infer<typeof seasonAwardsResultSchema>;
export type SeasonAwardsSummary = z.infer<typeof seasonAwardsSummarySchema>;
