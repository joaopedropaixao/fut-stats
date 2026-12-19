import { NOTIFICATION_TYPES, type NotificationType } from '@fut-stats/domain';
import { z } from 'zod';

export { NOTIFICATION_TYPES } from '@fut-stats/domain';
export type { NotificationType };

// Contrato de pwa-e-push (docs/specs/pwa-e-push.md): GET /push/config, PUT e DELETE /push/subscriptions, POST /push/test.

export const pushConfigSchema = z.object({
  enabled: z.boolean(),
  publicKey: z.string().nullable(),
});

/**
 * Os serviços de push dos navegadores: o Google (Chrome, Edge novo, Android), a Mozilla (Firefox), a Apple (Safari,
 * iPhone) e a Microsoft (WNS). Só eles podem ser o `endpoint` de uma assinatura: a API faz o pedido para esse endereço,
 * e um endereço qualquer viraria uma porta para a rede interna (SSRF).
 */
const PUSH_SERVICE_HOSTS = ['fcm.googleapis.com'] as const;
const PUSH_SERVICE_HOST_SUFFIXES = [
  '.push.services.mozilla.com',
  '.push.apple.com',
  '.notify.windows.com',
] as const;

/**
 * O endereço é https, na porta padrão, sem usuário e senha, e de um serviço de push conhecido. Lê a autoridade com uma
 * expressão (o shared não depende do `URL` do navegador nem do Node): qualquer `@`, `:` ou caractere fora de um nome de
 * host recusa.
 */
export function isPushServiceEndpoint(endpoint: string): boolean {
  const match = /^https:\/\/([^/?#]*)(?:[/?#]|$)/i.exec(endpoint);
  if (!match) return false;
  const host = match[1]!.toLowerCase();
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)) return false;
  return (
    (PUSH_SERVICE_HOSTS as readonly string[]).includes(host) ||
    PUSH_SERVICE_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
  );
}

/** O que o navegador devolve em `PushSubscription.toJSON()`. */
export const pushSubscriptionInputSchema = z.object({
  endpoint: z
    .url({ protocol: /^https$/ })
    .max(2000)
    .refine(isPushServiceEndpoint, { message: 'Endereço de push desconhecido' }),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(200) }),
});
export const pushUnsubscribeSchema = z.object({ endpoint: z.string().min(1).max(2000) });
export const pushTestResultSchema = z.object({ sent: z.number().int() });

export const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);

/** O que vai dentro do push e o que o service worker mostra. */
export const pushPayloadSchema = z.object({
  type: notificationTypeSchema.or(z.literal('TEST')).or(z.literal('ANNOUNCEMENT')),
  /** Nome da pelada. */
  title: z.string(),
  body: z.string(),
  /** Caminho no app, com `?grupo=<groupId>`. */
  url: z.string(),
  /** `${type}:${roundId}` (`POST_PUBLISHED:${postId}` na resenha, `${type}:${groupId}:${season}` na premiação): o aviso novo substitui o antigo na bandeja. */
  tag: z.string(),
});

/**
 * Aviso geral da release (natal, item 6): disparado só à mão, pela rota interna `POST /internal/announce`.
 * `url` é um caminho interno do app (começa com "/", nunca "//": endereço relativo ao protocolo sai do app).
 */
export const announcePushInputSchema = z.object({
  title: z.string().trim().min(1).max(60),
  body: z.string().trim().min(1).max(160),
  url: z
    .string()
    .max(500)
    .regex(/^\/(?![/\\])/, 'Caminho interno do app, começando com "/"')
    .default('/'),
});
/** Resposta do aviso geral: aparelhos que receberam, que falharam e assinaturas mortas apagadas. */
export const announcePushResultSchema = z.object({
  sent: z.number().int(),
  failed: z.number().int(),
  removed: z.number().int(),
});

export type PushConfig = z.infer<typeof pushConfigSchema>;
export type PushSubscriptionInput = z.infer<typeof pushSubscriptionInputSchema>;
export type PushUnsubscribeInput = z.infer<typeof pushUnsubscribeSchema>;
export type PushTestResult = z.infer<typeof pushTestResultSchema>;
export type AnnouncePushInput = z.infer<typeof announcePushInputSchema>;
export type AnnouncePushResult = z.infer<typeof announcePushResultSchema>;
export type PushPayload = z.infer<typeof pushPayloadSchema>;

/** Os avisos da premiação da temporada (Melhores do ano). */
export type AwardsNotificationType = 'AWARDS_OPENED' | 'AWARDS_REVEALED';

/** Os avisos que vêm de um evento da rodada. */
export type RoundNotificationType = Exclude<
  NotificationType,
  'POST_PUBLISHED' | AwardsNotificationType
>;

/** O que os avisos da premiação (`AWARDS_OPENED`, `AWARDS_REVEALED`) precisam. */
export type AwardsNotificationData = {
  groupId: string;
  groupName: string;
  /** A temporada (ano) da premiação. */
  season: number;
  /** ISO; só em `AWARDS_OPENED` (o prazo da votação). */
  deadline?: string;
};

/** O que o aviso de rodada precisa (`ROUND_CREATED`, `TEAMS_PUBLISHED`, `VOTING_OPENED`, `RESULT_OUT`). */
export type RoundNotificationData = {
  groupId: string;
  groupName: string;
  roundId: string;
  roundNumber: number;
  /** ISO. */
  scheduledAt: string;
  /** ISO; só em `VOTING_OPENED`. */
  votingDeadline?: string;
};

/** O que o aviso de resenha nova (`POST_PUBLISHED`) precisa. */
export type PostNotificationData = {
  groupId: string;
  groupName: string;
  postId: string;
  /** Apelido de quem publicou. */
  authorNickname: string;
  /** Título da resenha (até 60 caracteres); `null` quando não tem. */
  postTitle: string | null;
};

/** Os dados do aviso de rodada (nome de antes da `resenha-aberta`). */
export type NotificationData = RoundNotificationData;

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] as const;
const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

/** Brasília (UTC-3, sem horário de verão desde 2019). O servidor roda em UTC e não conhece o fuso de cada aparelho. */
const PELADA_UTC_OFFSET_MS = -3 * 60 * 60 * 1000;

/** A data no relógio da pelada, para ler com os getters `getUTC*`. */
function localTime(iso: string): Date {
  return new Date(new Date(iso).getTime() + PELADA_UTC_OFFSET_MS);
}

/** "9h" na hora cheia, "9h30" nas outras (o formato do app, em minúsculas). */
function clock(date: Date): string {
  const minutes = date.getUTCMinutes();
  return minutes === 0
    ? `${date.getUTCHours()}h`
    : `${date.getUTCHours()}h${String(minutes).padStart(2, '0')}`;
}

/** "sáb, 24 out, 9h": a data real da rodada (nunca um dia da semana fixo). */
function roundWhen(iso: string): string {
  const date = localTime(iso);
  return `${WEEKDAYS[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}, ${clock(date)}`;
}

/** "sáb às 21h": o dia real do prazo da votação. */
function deadlineAt(iso: string): string {
  const date = localTime(iso);
  return `${WEEKDAYS[date.getUTCDay()]} às ${clock(date)}`;
}

/**
 * Monta título (o nome da pelada), texto, url e tag de cada tipo. Fonte única dos textos (tabela do spec). Datas no
 * formato do app, no fuso de Brasília. O resultado não diz quem foi o Craque: o suspense é do pacote.
 */
export function notificationContent(
  type: 'POST_PUBLISHED',
  data: PostNotificationData,
): PushPayload;
export function notificationContent(
  type: AwardsNotificationType,
  data: AwardsNotificationData,
): PushPayload;
export function notificationContent(
  type: RoundNotificationType,
  data: RoundNotificationData,
): PushPayload;
export function notificationContent(
  type: NotificationType,
  data: RoundNotificationData | PostNotificationData | AwardsNotificationData,
): PushPayload {
  const withGroup = (path: string) => `${path}?grupo=${encodeURIComponent(data.groupId)}`;
  if (type === 'AWARDS_OPENED' || type === 'AWARDS_REVEALED') {
    const awards = data as AwardsNotificationData;
    return {
      type,
      title: awards.groupName,
      body:
        type === 'AWARDS_OPENED'
          ? awards.deadline
            ? `A votação dos melhores do ano abriu. Vote até ${deadlineAt(awards.deadline)}.`
            : 'A votação dos melhores do ano abriu. Vote agora.'
          : 'A premiação dos melhores do ano foi liberada. Vem ver quem levou!',
      url: withGroup(`/premiacao/${awards.season}`),
      // Um aviso por grupo e temporada: o novo substitui o antigo na bandeja.
      tag: `${type}:${awards.groupId}:${awards.season}`,
    };
  }
  if (type === 'POST_PUBLISHED') {
    const post = data as PostNotificationData;
    return {
      type,
      title: post.groupName,
      body: post.postTitle
        ? `${post.authorNickname} publicou uma resenha: "${post.postTitle}"`
        : `${post.authorNickname} publicou uma resenha no Feed.`,
      url: withGroup('/'),
      tag: `${type}:${post.postId}`,
    };
  }
  const round = data as RoundNotificationData;
  const { groupName, roundId, roundNumber } = round;
  const base = { type, title: groupName, tag: `${type}:${roundId}` };
  switch (type) {
    case 'ROUND_CREATED':
      return {
        ...base,
        body: `Rodada ${roundNumber} marcada: ${roundWhen(round.scheduledAt)}. Confirme sua presença.`,
        url: withGroup(`/rodadas/${roundId}`),
      };
    case 'TEAMS_PUBLISHED':
      return {
        ...base,
        body: `Os times da rodada ${roundNumber} saíram. Veja em que time você joga.`,
        url: withGroup('/times'),
      };
    case 'VOTING_OPENED':
      return {
        ...base,
        body: round.votingDeadline
          ? `Votação aberta. Dê suas notas até ${deadlineAt(round.votingDeadline)}.`
          : 'Votação aberta. Dê suas notas.',
        url: withGroup(`/rodadas/${roundId}/votar`),
      };
    case 'RESULT_OUT':
      return {
        ...base,
        body: `O resultado da rodada ${roundNumber} saiu. Quem foi o craque?`,
        url: withGroup(`/rodadas/${roundId}/resultado`),
      };
  }
}
