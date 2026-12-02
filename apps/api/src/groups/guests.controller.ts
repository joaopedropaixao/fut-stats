import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import {
  createGuestSchema,
  type CreateGuestInput,
  type GuestClaimLink,
  type GuestClaimPreview,
  type GuestClaimResult,
  type RosterMember,
  type SessionUser,
} from '@fut-stats/shared';
import { CurrentUser } from '../auth/current-user.decorator';
import { CurrentMembership, GroupRole } from '../auth/group-access.decorator';
import type { GroupMembership } from '../auth/request';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { GuestsService } from './guests.service';

/** Convidados na área do grupo (admin). */
@Controller('groups/:groupId')
export class GuestsController {
  constructor(private readonly guests: GuestsService) {}

  /** Cria o convidado já confirmado na rodada (201). */
  @GroupRole('ADMIN')
  @Post('rounds/:roundId/guests')
  create(
    @CurrentMembership() membership: GroupMembership,
    @Param('roundId') roundId: string,
    @Body(new ZodValidationPipe(createGuestSchema)) body: CreateGuestInput,
  ): Promise<RosterMember> {
    return this.guests.create(membership, roundId, body);
  }

  /** Gera ou troca o código do link de vínculo do convidado. */
  @GroupRole('ADMIN')
  @Post('members/:membershipId/claim-link')
  @HttpCode(HttpStatus.OK)
  claimLink(
    @CurrentMembership() membership: GroupMembership,
    @Param('membershipId') membershipId: string,
  ): Promise<GuestClaimLink> {
    return this.guests.createClaimLink(membership, membershipId);
  }
}

/** O link de vínculo (`/vincular/:code`): quem está logado vê para quem é e assume o convidado. */
@Controller('guest-claims')
export class GuestClaimsController {
  constructor(private readonly guests: GuestsService) {}

  @Get(':code')
  preview(@Param('code') code: string): Promise<GuestClaimPreview> {
    return this.guests.preview(code);
  }

  @Post(':code')
  @HttpCode(HttpStatus.OK)
  claim(@CurrentUser() user: SessionUser, @Param('code') code: string): Promise<GuestClaimResult> {
    return this.guests.claim(user.id, code);
  }
}
