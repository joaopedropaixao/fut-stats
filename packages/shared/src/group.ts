import {
  DEFAULT_AVATAR,
  PLAYER_TYPES,
  validateGroupName,
  validateNickname,
} from '@fut-stats/domain';
import type {
  AvatarBeard,
  AvatarHair,
  AvatarHairColor,
  AvatarShirt,
  AvatarSkin,
  JoinGroupError,
  MemberAdminChangeError,
  PlayerAvatar,
  PlayerPositionsError,
  PlayerType,
  TextFieldError,
} from '@fut-stats/domain';
import { z } from 'zod';
import { myGroupSchema, roleSchema } from './auth';
import { avatarSchema, positionSchema, ratingSchema } from './domain';

export type { PlayerAvatar };

/** Por que um texto (apelido, nome do grupo) é inválido. */
export const NICKNAME_ERROR_LABELS: Readonly<Record<TextFieldError, string>> = {
  EMPTY: 'Informe o apelido',
  TOO_LONG: 'O apelido pode ter até 10 caracteres',
  INVALID_CHARACTERS: 'O apelido tem um caractere inválido',
};

export const GROUP_NAME_ERROR_LABELS: Readonly<Record<TextFieldError, string>> = {
  EMPTY: 'Informe o nome da pelada',
  TOO_LONG: 'O nome da pelada pode ter até 50 caracteres',
  INVALID_CHARACTERS: 'O nome da pelada tem um caractere inválido',
};

/** Por que não dá para entrar no grupo pelo convite. */
export const JOIN_GROUP_ERROR_LABELS: Readonly<Record<JoinGroupError, string>> = {
  MEMBERSHIP_INACTIVE: 'Sua participação nesta pelada está desativada. Fale com o admin.',
};

/** Nomes das opções do bonequinho (também para leitor de tela). */
export const AVATAR_SKIN_LABELS: Readonly<Record<AvatarSkin, string>> = {
  LIGHT: 'Pele clara',
  FAIR: 'Pele morena clara',
  TAN: 'Pele morena',
  BROWN: 'Pele marrom',
  DARK: 'Pele escura',
};

export const AVATAR_HAIR_LABELS: Readonly<Record<AvatarHair, string>> = {
  BALD: 'Careca',
  SHORT: 'Curto',
  CURLY: 'Cacheado',
  AFRO: 'Black power',
  LONG: 'Comprido',
  MOHAWK: 'Moicano',
};

export const AVATAR_HAIR_COLOR_LABELS: Readonly<Record<AvatarHairColor, string>> = {
  BLACK: 'Preto',
  BROWN: 'Castanho',
  BLOND: 'Loiro',
  RED: 'Ruivo',
  GRAY: 'Grisalho',
};

export const AVATAR_BEARD_LABELS: Readonly<Record<AvatarBeard, string>> = {
  NONE: 'Sem barba',
  MUSTACHE: 'Bigode',
  GOATEE: 'Cavanhaque',
  MUSTACHE_GOATEE: 'Bigode e cavanhaque',
  FULL: 'Barba cheia',
};

/** Camiseta pessoal: nomeada pela cor e pelo padrão, nunca pelo time. */
export const AVATAR_SHIRT_LABELS: Readonly<Record<AvatarShirt, string>> = {
  NEUTRAL: 'Lisa',
  RED_BLACK_HOOPS: 'Listras deitadas vermelho e preto',
  BLACK_WHITE_STRIPES: 'Listrada preto e branco',
  GREEN: 'Verde',
  WHITE: 'Branca',
  WHITE_RED_BLACK_BAND: 'Branca com faixa vermelha e preta',
  BLACK_WHITE_SASH: 'Preta com faixa diagonal branca',
  GRENA_GREEN_WHITE: 'Listrada grená, verde e branco',
  BLUE_BLACK_WHITE: 'Listrada azul, preto e branco',
  RED: 'Vermelha',
  BLUE: 'Azul',
  YELLOW_GREEN: 'Amarela com gola verde',
  RED_WHITE_STRIPES: 'Listrada vermelho e branco',
  BLUE_WHITE_STRIPES: 'Listrada azul e branco',
  RED_BLUE_WHITE_HOOPS: 'Tricolor vermelho, azul e branco',
  GREEN_WHITE_STRIPES: 'Listrada verde e branco',
};

/** Por que a posição principal e as secundárias não combinam. */
export const PLAYER_POSITIONS_ERROR_LABELS: Readonly<Record<PlayerPositionsError, string>> = {
  SECONDARY_IS_PRIMARY: 'A posição secundária não pode ser a principal',
  DUPLICATE_SECONDARY: 'Posição secundária repetida',
  GOALKEEPER_AS_SECONDARY: 'Goleiro não pode ser posição secundária',
  GOALKEEPER_HAS_SECONDARY: 'Goleiro joga só no gol',
  TOO_MANY_SECONDARIES: 'No máximo 2 posições secundárias',
};

/** Por que o admin não pode fazer essa mudança de papel ou de ativo. */
export const MEMBER_ADMIN_CHANGE_ERROR_LABELS: Readonly<Record<MemberAdminChangeError, string>> = {
  SELF_CHANGE: 'Você não muda o próprio papel nem se desativa',
};

/** 409 `NOT_A_GUEST`: o link de vínculo só existe para convidado (membro sem conta). */
export const NOT_A_GUEST_LABEL = 'Só convidado (sem conta) tem link de vínculo';

/** 409 `ALREADY_MEMBER`: quem usa o link já joga nesta pelada, com histórico. */
export const ALREADY_MEMBER_LABEL = 'Você já joga nesta pelada; fale com o admin';

/** 409 `GUEST_TYPE_FIXED`: enquanto é convidado, o jogador é sempre Avulso. */
export const GUEST_TYPE_FIXED_LABEL = 'Convidado é sempre Avulso; só muda o tipo depois do vínculo';

/** Como o tipo do jogador aparece na tela. */
export const PLAYER_TYPE_LABELS: Readonly<Record<PlayerType, string>> = {
  MONTHLY: 'Mensalista',
  CASUAL: 'Avulso',
};

/** 409 `NICKNAME_TAKEN`: outro membro ativo já usa o apelido (ignora maiúscula e acento). */
export const NICKNAME_TAKEN_LABEL = 'Esse apelido já está em uso no grupo';

/** 403 `NOT_OWN_PROFILE`: jogador comum editando outro membro. */
export const NOT_OWN_PROFILE_LABEL = 'Você só edita o seu próprio perfil';

/** Apelido: sem espaço nas pontas e em NFC (acento composto, igual em toda origem); até 10 caracteres. */
export const nicknameSchema = z
  .string()
  .trim()
  .normalize('NFC')
  .superRefine((value, ctx) => {
    const error = validateNickname(value);
    if (error) ctx.addIssue({ code: 'custom', message: NICKNAME_ERROR_LABELS[error] });
  });

export const groupNameSchema = z
  .string()
  .trim()
  .normalize('NFC')
  .superRefine((value, ctx) => {
    const error = validateGroupName(value);
    if (error) ctx.addIssue({ code: 'custom', message: GROUP_NAME_ERROR_LABELS[error] });
  });

/** O mínimo para ser jogador do grupo. O resto do perfil (secundárias, nota) é editado depois.
 * Sem `avatar`, entra o `DEFAULT_AVATAR` (clientes antigos seguem valendo). */
const playerEntrySchema = z.object({
  nickname: nicknameSchema,
  primaryPosition: positionSchema,
  avatar: avatarSchema.default(DEFAULT_AVATAR),
});

/** Corpo de POST /api/groups. Quem cria vira admin e também é jogador. */
export const createGroupSchema = playerEntrySchema.extend({ name: groupNameSchema });

/** Corpo de POST /api/invites/:code/join. */
export const joinGroupSchema = playerEntrySchema;

export const playerTypeSchema = z.enum(PLAYER_TYPES);

/**
 * Um grupo visto por um membro: dados do grupo, o papel dele ali e quantos membros ativos tem.
 * `casualsInRanking`: os avulsos aparecem no ranking (interruptor do grupo; padrão desligado).
 */
export const groupResponseSchema = myGroupSchema.extend({
  memberCount: z.number().int(),
  casualsInRanking: z.boolean(),
});

/** Corpo de PATCH /api/groups/:groupId (só o admin). */
export const updateGroupSchema = z.object({ casualsInRanking: z.boolean() });

/** Membro ativo, como a lista do grupo mostra. */
export const memberSchema = z.object({
  id: z.string(),
  nickname: z.string(),
  photoUrl: z.string().nullable(),
  role: roleSchema,
  primaryPosition: positionSchema,
  secondaryPositions: z.array(positionSchema),
  isHiredGoalkeeper: z.boolean(),
  avatar: avatarSchema,
  /** Convidado: membro sem conta (`userId` nulo). Mostra o selo CONVIDADO; não vota, não recebe push. */
  guest: z.boolean(),
});

/**
 * Linha do Elenco (admin): o membro mais o que só o admin vê. `initialRating` é o ponto de partida editável;
 * `referenceRating` é a nota atual (a do ranking e do seletor: média das 5 últimas rodadas, a inicial completa
 * as que faltam), só leitura, com 2 casas.
 */
export const rosterMemberSchema = memberSchema.extend({
  initialRating: ratingSchema,
  referenceRating: z.number(),
  active: z.boolean(),
  /** Mensalista ou avulso; o inativo guarda o tipo. */
  playerType: playerTypeSchema,
});

/**
 * Corpo de PATCH /api/groups/:groupId/members/:membershipId: só o que muda.
 * Os 5 últimos campos são só do admin (`playerType` não passa por `validateMemberAdminChange`). As posições são validadas no service com o estado final
 * (o que veio + o que já estava), via `validatePlayerPositions`.
 */
export const updateMemberSchema = z
  .object({
    nickname: nicknameSchema,
    avatar: avatarSchema,
    primaryPosition: positionSchema,
    secondaryPositions: z.array(positionSchema),
    initialRating: ratingSchema,
    isHiredGoalkeeper: z.boolean(),
    role: roleSchema,
    active: z.boolean(),
    playerType: playerTypeSchema,
  })
  .partial()
  .refine((input) => Object.keys(input).length > 0, { message: 'Informe o que mudar' });

/**
 * Corpo de POST /api/groups/:groupId/rounds/:roundId/guests (admin): o mínimo para escalar o convidado.
 * Nasce Avulso, ativo, com presença confirmada na rodada; responde 201 com o `RosterMember`.
 */
export const createGuestSchema = z.object({
  nickname: nicknameSchema,
  primaryPosition: positionSchema,
  initialRating: ratingSchema,
});

/** Resposta de POST .../members/:membershipId/claim-link (admin): o código do link `/vincular/:code`. */
export const guestClaimLinkSchema = z.object({ code: z.string() });

/** Prévia do link de vínculo (logado): "Você é o Zé da Pelada X?". */
export const guestClaimPreviewSchema = z.object({
  groupName: z.string(),
  nickname: z.string(),
  primaryPosition: positionSchema,
});

/** Resposta de POST /api/guest-claims/:code: o grupo em que a conta passou a ser o jogador. */
export const guestClaimResultSchema = z.object({ groupId: z.string() });

/** Código do link de convite (só o admin vê). */
export const inviteSchema = z.object({ code: z.string() });

/** Prévia pública do convite: "Você foi convidado para a pelada X". */
export const invitePreviewSchema = z.object({
  groupName: z.string(),
  memberCount: z.number().int(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type JoinGroupInput = z.infer<typeof joinGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type GroupResponse = z.infer<typeof groupResponseSchema>;
export type Member = z.infer<typeof memberSchema>;
export type RosterMember = z.infer<typeof rosterMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
export type CreateGuestInput = z.infer<typeof createGuestSchema>;
export type GuestClaimLink = z.infer<typeof guestClaimLinkSchema>;
export type GuestClaimPreview = z.infer<typeof guestClaimPreviewSchema>;
export type GuestClaimResult = z.infer<typeof guestClaimResultSchema>;
export type Invite = z.infer<typeof inviteSchema>;
export type InvitePreview = z.infer<typeof invitePreviewSchema>;
