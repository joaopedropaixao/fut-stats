import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { notificationRecipients, votingDeadline, type NotificationType } from '@fut-stats/domain';
import {
  notificationContent,
  type AwardsNotificationType,
  type PushPayload,
  type RoundNotificationType,
} from '@fut-stats/shared';
import { getRequestId } from '../common/request-context';
import { RoundEventsService, type RoundEventType } from '../events/round-events.service';
import { PrismaService } from '../prisma/prisma.service';
import { describePushError, reportPushError } from './push-error';
import { PushService } from './push.service';
import { PushSender } from './push-sender';

/**
 * Qual evento da rodada vira qual aviso. `TEAMS_UNPUBLISHED` e o resto não avisam. `VOTING_CLOSED` é um evento só para
 * o admin, o último voto, o prazo e o relógio: o aviso sai uma vez por fechamento.
 */
const EVENT_TO_NOTIFICATION: Partial<Record<RoundEventType, RoundNotificationType>> = {
  ROUND_CREATED: 'ROUND_CREATED',
  TEAMS_PUBLISHED: 'TEAMS_PUBLISHED',
  VOTING_OPENED: 'VOTING_OPENED',
  VOTING_CLOSED: 'RESULT_OUT',
};

export interface NotifyInput {
  groupId: string;
  roundId: string;
  /** Membership de quem causou a ação (não recebe o próprio aviso); `null` quando ninguém causou (prazo, último voto). */
  actorId: string | null;
}

export interface NotifyPostInput {
  groupId: string;
  postId: string;
  /** Membership de quem publicou (não recebe o próprio aviso). */
  actorId: string;
}

export interface NotifyAwardsInput {
  groupId: string;
  /** A temporada (ano) da premiação. */
  season: number;
  /** Quem abriu (não recebe o próprio aviso); `null` em `AWARDS_REVEALED` (a festa é de todos). */
  actorId: string | null;
}

/**
 * Os avisos da pelada (`ROUND_CREATED`, `TEAMS_PUBLISHED`, `VOTING_OPENED`, `RESULT_OUT` e `POST_PUBLISHED`, o da
 * resenha nova, que o `PostsService` pede direto: resenha não é evento de rodada). Chamado depois que a ação
 * gravou: não bloqueia quem chamou e nunca falha a ação (aviso é cortesia). Quem recebe é do domain
 * (`notificationRecipients`); o texto é do shared (`notificationContent`); o envio é do `PushSender`.
 */
@Injectable()
export class NotificationsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly pending = new Set<Promise<void>>();
  private stopListening: (() => void) | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly push: PushService,
    private readonly sender: PushSender,
    private readonly events: RoundEventsService,
  ) {}

  /** Ouve o sinal único da rodada: quem escreve na rodada não conhece o push. */
  onModuleInit(): void {
    this.stopListening = this.events.on((event) => {
      const type = EVENT_TO_NOTIFICATION[event.type];
      if (!type) return;
      this.notify(type, {
        groupId: event.groupId,
        roundId: event.roundId,
        actorId: event.actorMembershipId,
      });
    });
  }

  /**
   * No desligamento: para de ouvir e espera os avisos em andamento, que ainda usam o banco (assinatura morta é
   * apagada). Tem que ser aqui: o Nest roda `onModuleDestroy` em todos os módulos antes de `beforeApplicationShutdown`
   * e `onApplicationShutdown`, e o `PrismaModule` (global) é o último a ser destruído; nos ganchos de shutdown o
   * Prisma já desconectou.
   */
  async onModuleDestroy(): Promise<void> {
    this.stopListening?.();
    this.stopListening = null;
    await this.whenIdle();
  }

  /** Dispara o aviso de rodada e volta na hora. Erro vai para o log com o `requestId` de quem pediu; nada sobe. */
  notify(type: RoundNotificationType, input: NotifyInput): void {
    this.run(type, (requestId) => this.dispatchRound(type, input, requestId));
  }

  /** Dispara o aviso de resenha nova e volta na hora (cortesia: nunca falha a publicação). */
  notifyPostPublished(input: NotifyPostInput): void {
    this.run('POST_PUBLISHED', (requestId) => this.dispatchPost(input, requestId));
  }

  /**
   * Dispara o aviso da premiação da temporada (`AWARDS_OPENED`, `AWARDS_REVEALED`) e volta na hora (cortesia: nunca
   * falha a abertura nem a liberação). O texto não diz quem ganhou.
   */
  notifyAwards(type: AwardsNotificationType, input: NotifyAwardsInput): void {
    this.run(type, (requestId) => this.dispatchAwards(type, input, requestId));
  }

  /** Espera os avisos em andamento terminarem (testes e desligamento da API). */
  async whenIdle(): Promise<void> {
    while (this.pending.size > 0) await Promise.all([...this.pending]);
  }

  private run(type: NotificationType, job: (requestId: string | null) => Promise<void>): void {
    if (!this.push.enabled) return;
    const requestId = getRequestId();
    const task = job(requestId)
      .catch((error: unknown) => this.logFailure(type, requestId, error))
      .finally(() => this.pending.delete(task));
    this.pending.add(task);
  }

  private async dispatchRound(
    type: RoundNotificationType,
    { groupId, roundId, actorId }: NotifyInput,
    requestId: string | null,
  ): Promise<void> {
    const round = await this.prisma.round.findFirst({
      where: { id: roundId, groupId },
      select: {
        number: true,
        scheduledAt: true,
        votingOpenedAt: true,
        group: { select: { name: true, votingDeadlineHours: true } },
        teamPlayers: { select: { membershipId: true } },
      },
    });
    if (!round) return;

    const subscriptions = await this.subscriptionsFor(type, groupId, actorId, round.teamPlayers);
    if (subscriptions.length === 0) return;

    const payload: PushPayload = notificationContent(type, {
      groupId,
      groupName: round.group.name,
      roundId,
      roundNumber: round.number,
      scheduledAt: round.scheduledAt.toISOString(),
      votingDeadline: round.votingOpenedAt
        ? votingDeadline(round.votingOpenedAt, round.group.votingDeadlineHours).toISOString()
        : undefined,
    });
    await this.deliver(type, subscriptions, payload, requestId);
  }

  private async dispatchAwards(
    type: AwardsNotificationType,
    { groupId, season, actorId }: NotifyAwardsInput,
    requestId: string | null,
  ): Promise<void> {
    const awards = await this.prisma.seasonAwards.findUnique({
      where: { groupId_season: { groupId, season } },
      select: { deadline: true, group: { select: { name: true } } },
    });
    // Sem premiação (apagada entre a ação e o envio): não há o que avisar.
    if (!awards) return;

    const subscriptions = await this.subscriptionsFor(type, groupId, actorId, []);
    if (subscriptions.length === 0) return;

    const payload = notificationContent(type, {
      groupId,
      groupName: awards.group.name,
      season,
      deadline: type === 'AWARDS_OPENED' ? awards.deadline.toISOString() : undefined,
    });
    await this.deliver(type, subscriptions, payload, requestId);
  }

  private async dispatchPost(
    { groupId, postId, actorId }: NotifyPostInput,
    requestId: string | null,
  ): Promise<void> {
    const post = await this.prisma.post.findFirst({
      where: { id: postId, groupId },
      select: {
        title: true,
        author: { select: { nickname: true } },
        group: { select: { name: true } },
      },
    });
    // Apagada entre a publicação e o envio: não há o que avisar.
    if (!post) return;

    const subscriptions = await this.subscriptionsFor('POST_PUBLISHED', groupId, actorId, []);
    if (subscriptions.length === 0) return;

    const payload = notificationContent('POST_PUBLISHED', {
      groupId,
      groupName: post.group.name,
      postId,
      authorNickname: post.author.nickname,
      postTitle: post.title,
    });
    await this.deliver('POST_PUBLISHED', subscriptions, payload, requestId);
  }

  /** Os aparelhos de quem recebe o aviso (regra do domain), só de membros ativos com conta. */
  private async subscriptionsFor(
    type: NotificationType,
    groupId: string,
    actorId: string | null,
    lineup: readonly { membershipId: string }[],
  ) {
    const members = await this.prisma.membership.findMany({
      where: { groupId, active: true },
      select: { id: true, userId: true },
    });
    const recipientIds = new Set(
      notificationRecipients(type, {
        activeMemberIds: members.map((m) => m.id),
        lineupIds: lineup.map((p) => p.membershipId),
        actorId,
      }),
    );
    // Convidado (sem conta) nunca recebe push.
    const userIds = members.flatMap((m) =>
      m.userId !== null && recipientIds.has(m.id) ? [m.userId] : [],
    );
    if (userIds.length === 0) return [];
    return this.prisma.pushSubscription.findMany({
      where: { userId: { in: userIds } },
      select: { endpoint: true, p256dh: true, auth: true },
    });
  }

  private async deliver(
    type: NotificationType,
    subscriptions: Awaited<ReturnType<NotificationsService['subscriptionsFor']>>,
    payload: PushPayload,
    requestId: string | null,
  ): Promise<void> {
    const { errors } = await this.push.sendToSubscriptions(subscriptions, payload);
    // Um aparelho fora do ar não impede os outros; a assinatura fica para a próxima.
    for (const error of errors) this.logFailure(type, requestId, error);
  }

  private logFailure(type: NotificationType, requestId: string | null, error: unknown): void {
    this.logger.error({
      event: 'push-failed',
      requestId,
      type,
      ...describePushError(error),
    });
    reportPushError(error, { source: 'push-send', requestId, tags: { type } });
  }
}
