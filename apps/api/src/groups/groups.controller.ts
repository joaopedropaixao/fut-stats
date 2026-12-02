import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Res,
} from '@nestjs/common';
import {
  createGroupSchema,
  joinGroupSchema,
  updateGroupSchema,
  updateMemberSchema,
  type CreateGroupInput,
  type GroupResponse,
  type Invite,
  type InvitePreview,
  type JoinGroupInput,
  type Member,
  type RosterMember,
  type SessionUser,
  type UpdateGroupInput,
  type UpdateMemberInput,
} from '@fut-stats/shared';
import type { Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator';
import { CurrentMembership, GroupMember, GroupRole } from '../auth/group-access.decorator';
import { Public } from '../auth/public.decorator';
import type { GroupMembership } from '../auth/request';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { GroupsService } from './groups.service';

@Controller('groups')
export class GroupsController {
  constructor(private readonly groups: GroupsService) {}

  @Post()
  create(
    @CurrentUser() user: SessionUser,
    @Body(new ZodValidationPipe(createGroupSchema)) body: CreateGroupInput,
  ): Promise<GroupResponse> {
    return this.groups.create(user.id, body);
  }

  @GroupMember()
  @Get(':groupId')
  get(@CurrentMembership() membership: GroupMembership): Promise<GroupResponse> {
    return this.groups.get(membership);
  }

  /** Só o admin muda o grupo (hoje, o interruptor dos avulsos no ranking); jogador comum → 403 `NOT_ADMIN`. */
  @GroupMember()
  @Patch(':groupId')
  update(
    @CurrentMembership() membership: GroupMembership,
    @Body(new ZodValidationPipe(updateGroupSchema)) body: UpdateGroupInput,
  ): Promise<GroupResponse> {
    return this.groups.update(membership, body);
  }

  @GroupMember()
  @Get(':groupId/members')
  members(@CurrentMembership() membership: GroupMembership): Promise<Member[]> {
    return this.groups.listMembers(membership);
  }

  /** O elenco: todos os membros, ativos ou não, com nota inicial. Só o admin. */
  @GroupRole('ADMIN')
  @Get(':groupId/roster')
  roster(@CurrentMembership() membership: GroupMembership): Promise<RosterMember[]> {
    return this.groups.roster(membership);
  }

  @GroupMember()
  @Get(':groupId/members/:membershipId')
  member(
    @CurrentMembership() membership: GroupMembership,
    @Param('membershipId') membershipId: string,
  ): Promise<Member> {
    return this.groups.getMember(membership, membershipId);
  }

  /** O próprio edita o perfil; o admin edita o de qualquer um (e os campos só dele). */
  @GroupMember()
  @Patch(':groupId/members/:membershipId')
  updateMember(
    @CurrentMembership() membership: GroupMembership,
    @Param('membershipId') membershipId: string,
    @Body(new ZodValidationPipe(updateMemberSchema)) body: UpdateMemberInput,
  ): Promise<Member | RosterMember> {
    return this.groups.updateMember(membership, membershipId, body);
  }

  @GroupRole('ADMIN')
  @Get(':groupId/invite')
  invite(@CurrentMembership() membership: GroupMembership): Promise<Invite> {
    return this.groups.getInvite(membership);
  }

  /** Gera um código novo; o antigo deixa de valer. */
  @GroupRole('ADMIN')
  @Post(':groupId/invite')
  @HttpCode(HttpStatus.OK)
  regenerateInvite(@CurrentMembership() membership: GroupMembership): Promise<Invite> {
    return this.groups.regenerateInvite(membership);
  }
}

@Controller('invites')
export class InvitesController {
  constructor(private readonly groups: GroupsService) {}

  // Público: quem recebe o link vê para qual pelada foi convidado antes de logar.
  @Public()
  @Get(':code')
  preview(@Param('code') code: string): Promise<InvitePreview> {
    return this.groups.preview(code);
  }

  /** 201 se entrou agora; 200 se já era membro ativo. */
  @Post(':code/join')
  async join(
    @CurrentUser() user: SessionUser,
    @Param('code') code: string,
    @Body(new ZodValidationPipe(joinGroupSchema)) body: JoinGroupInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<GroupResponse> {
    const { group, created } = await this.groups.join(user.id, code, body);
    res.status(created ? HttpStatus.CREATED : HttpStatus.OK);
    return group;
  }
}
