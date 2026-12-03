import { randomBytes } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  DEFAULT_AVATAR,
  guestClaimOutcome,
  NEW_MEMBER_PLAYER_TYPE,
  validateAttendanceChange,
} from '@fut-stats/domain';
import {
  ALREADY_MEMBER_LABEL,
  ATTENDANCE_ERROR_LABELS,
  NOT_A_GUEST_LABEL,
  type CreateGuestInput,
  type GuestClaimLink,
  type GuestClaimPreview,
  type GuestClaimResult,
  type RosterMember,
} from '@fut-stats/shared';
import type { GroupMembership } from '../auth/request';
import { fromAvatar } from '../common/avatar';
import type { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RankingService } from '../ranking/ranking.service';
import { RoundLockService } from '../rounds/round-lock.service';
import {
  assertAdmin,
  assertNicknameFree,
  lockGroup,
  ROSTER_SELECT,
  toRosterMember,
} from './groups.service';

type Tx = Prisma.TransactionClient;

/** Código do link de vínculo: 12 caracteres url-safe (72 bits aleatórios), como o do convite. */
function newClaimCode(): string {
  return randomBytes(9).toString('base64url');
}

/** Convidados: membros sem conta que o admin cria na montagem dos times e, depois, vincula a uma conta. */
@Injectable()
export class GuestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly roundLock: RoundLockService,
    private readonly ranking: RankingService,
  ) {}

  /**
   * O admin cria um convidado (Avulso, ativo, sem conta) já confirmado na rodada, numa transação só. Vale com a rodada
   * agendada ou com os times publicados (a presença do admin passa por `validateAttendanceChange`); do jogo em diante,
   * 409 como a presença fechada. Apelido único entre os ativos.
   */
  async create(
    membership: GroupMembership,
    roundId: string,
    input: CreateGuestInput,
  ): Promise<RosterMember> {
    assertAdmin(membership);
    return this.roundLock.withRoundLock(membership.groupId, roundId, async (tx) => {
      await lockGroup(tx, membership.groupId);
      const round = await tx.round.findFirstOrThrow({
        where: { id: roundId, groupId: membership.groupId },
        select: { id: true, status: true },
      });
      const [error] = validateAttendanceChange(
        membership.id,
        { id: membership.id, isAdmin: true },
        round.status,
      );
      if (error) {
        throw new ConflictException({ code: error, message: ATTENDANCE_ERROR_LABELS[error] });
      }
      await assertNicknameFree(tx, membership.groupId, input.nickname, null);

      const created = await tx.membership.create({
        select: ROSTER_SELECT,
        data: {
          groupId: membership.groupId,
          userId: null,
          role: 'PLAYER',
          playerType: NEW_MEMBER_PLAYER_TYPE,
          nickname: input.nickname,
          primaryPosition: input.primaryPosition,
          initialRating: input.initialRating,
          ...fromAvatar(DEFAULT_AVATAR),
          attendances: { create: { roundId: round.id, confirmed: true } },
        },
      });
      const references = await this.ranking.referenceRatings(membership.groupId, tx);
      return toRosterMember(created, references.get(created.id) ?? created.initialRating);
    });
  }

  /** Gera (ou troca) o código do link de vínculo de um convidado ativo do grupo. */
  async createClaimLink(
    membership: GroupMembership,
    membershipId: string,
  ): Promise<GuestClaimLink> {
    assertAdmin(membership);
    const target = await this.prisma.membership.findFirst({
      where: { id: membershipId, groupId: membership.groupId },
      select: { id: true, userId: true, active: true },
    });
    if (!target) throw new NotFoundException();
    if (target.userId !== null) {
      throw new ConflictException({ code: 'NOT_A_GUEST', message: NOT_A_GUEST_LABEL });
    }
    if (!target.active) {
      throw new ConflictException({
        code: 'MEMBERSHIP_INACTIVE',
        message: 'Convidado desativado: reative antes de gerar o link',
      });
    }
    const code = newClaimCode();
    await this.prisma.membership.update({ where: { id: target.id }, data: { claimCode: code } });
    return { code };
  }

  /** Prévia do link de vínculo para quem está logado: "Você é o Zé da Pelada X?". Código inválido ou usado: 404. */
  async preview(code: string): Promise<GuestClaimPreview> {
    const guest = await this.prisma.membership.findUnique({
      where: { claimCode: code },
      select: {
        nickname: true,
        primaryPosition: true,
        userId: true,
        group: { select: { name: true } },
      },
    });
    if (!guest || guest.userId !== null) throw new NotFoundException();
    return {
      groupName: guest.group.name,
      nickname: guest.nickname,
      primaryPosition: guest.primaryPosition,
    };
  }

  /**
   * A conta logada passa a ser o convidado: grava o `userId` na mesma membership (histórico intacto) e apaga o
   * código. Se a conta já tinha membership no grupo sem nenhuma rodada jogada, ela fica inativa e solta a conta;
   * com histórico (ou sendo admin), 409 `ALREADY_MEMBER`.
   */
  async claim(userId: string, code: string): Promise<GuestClaimResult> {
    const found = await this.prisma.membership.findUnique({
      where: { claimCode: code },
      select: { groupId: true },
    });
    if (!found) throw new NotFoundException();

    return this.prisma.$transaction(async (tx) => {
      await lockGroup(tx, found.groupId);
      // Relê com a trava: outro pedido pode ter usado o código enquanto esperava.
      const guest = await tx.membership.findUnique({
        where: { claimCode: code },
        select: { id: true, groupId: true, userId: true },
      });
      if (!guest || guest.userId !== null) throw new NotFoundException();

      const existing = await tx.membership.findUnique({
        where: { userId_groupId: { userId, groupId: guest.groupId } },
        select: { id: true, role: true },
      });
      const outcome = guestClaimOutcome(
        existing ? { role: existing.role, history: await historyOf(tx, existing.id) } : null,
      );
      if (outcome === 'ALREADY_MEMBER') {
        throw new ConflictException({ code: 'ALREADY_MEMBER', message: ALREADY_MEMBER_LABEL });
      }
      if (existing) {
        await tx.membership.update({
          where: { id: existing.id },
          data: { active: false, userId: null, claimCode: null },
        });
      }
      await tx.membership.update({
        where: { id: guest.id },
        data: { userId, claimCode: null },
      });
      return { groupId: guest.groupId };
    });
  }
}

/** Quanto a membership tem de rodada jogada (o que impede soltar a conta dela). */
async function historyOf(tx: Tx, membershipId: string) {
  const [teamPlayers, votesCast, votesAsMvp, votesAsFlop, ratingsReceived, matchEvents] =
    await Promise.all([
      tx.teamPlayer.count({ where: { membershipId } }),
      tx.vote.count({ where: { voterId: membershipId } }),
      tx.vote.count({ where: { mvpId: membershipId } }),
      tx.vote.count({ where: { flopId: membershipId } }),
      tx.rating.count({ where: { targetId: membershipId } }),
      tx.matchEvent.count({ where: { membershipId } }),
    ]);
  return {
    teamPlayers,
    votesCast,
    votesReceived: votesAsMvp + votesAsFlop,
    ratingsReceived,
    matchEvents,
  };
}
