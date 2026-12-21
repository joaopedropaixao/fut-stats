import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Res,
} from '@nestjs/common';
import { isSeasonAwardCategory } from '@fut-stats/domain';
import {
  openSeasonAwardsSchema,
  revealSeasonAwardsSchema,
  submitAwardsBallotSchema,
  updateSeasonAwardsSchema,
  type OpenSeasonAwardsInput,
  type RevealSeasonAwardsInput,
  type SeasonAwardsResult,
  type SeasonAwardsSummary,
  type SeasonAwardsView,
  type SubmitAwardsBallotInput,
  type UpdateSeasonAwardsInput,
} from '@fut-stats/shared';
import type { Response } from 'express';
import { CurrentMembership, GroupMember } from '../auth/group-access.decorator';
import type { GroupMembership } from '../auth/request';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { awardsError } from './awards-errors';
import { SeasonAwardsService } from './season-awards.service';
import { SeasonParamPipe } from './season-param.pipe';

/** Corpo de `POST .../reveal`: prêmio fora da lista é `UNKNOWN_CATEGORY` (400 com `code`), não o erro genérico do Zod. */
class RevealBodyPipe extends ZodValidationPipe<typeof revealSeasonAwardsSchema> {
  constructor() {
    super(revealSeasonAwardsSchema);
  }

  override transform(value: unknown): RevealSeasonAwardsInput {
    const category = (value as { category?: unknown } | null)?.category;
    if (category !== undefined && !isSeasonAwardCategory(category)) {
      throw awardsError('UNKNOWN_CATEGORY');
    }
    return super.transform(value);
  }
}

/**
 * Premiação da temporada (Melhores do ano). O guard só barra quem não é membro ativo do grupo (404); o papel e o momento
 * são conferidos no service (`NOT_ADMIN`, `NOT_A_VOTER`, `AWARDS_*` com `{ code, message }`).
 */
@Controller('groups/:groupId/season-awards')
export class SeasonAwardsController {
  constructor(private readonly awards: SeasonAwardsService) {}

  /**
   * O card do Início. Declarada antes de `:season`. Sem premiação em andamento responde o JSON `null` (e não um corpo
   * vazio, que o Nest mandaria para `null`).
   */
  @GroupMember()
  @Get('current')
  async current(
    @CurrentMembership() membership: GroupMembership,
    @Res() res: Response,
  ): Promise<void> {
    const summary: SeasonAwardsSummary = await this.awards.current(membership);
    res.json(summary);
  }

  @GroupMember()
  @Get(':season')
  view(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
  ): Promise<SeasonAwardsView> {
    return this.awards.view(membership, season);
  }

  @GroupMember()
  @Post(':season/open')
  open(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
    @Body(new ZodValidationPipe(openSeasonAwardsSchema)) body: OpenSeasonAwardsInput,
  ): Promise<SeasonAwardsView> {
    return this.awards.open(membership, season, body);
  }

  @GroupMember()
  @Patch(':season')
  update(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
    @Body(new ZodValidationPipe(updateSeasonAwardsSchema)) body: UpdateSeasonAwardsInput,
  ): Promise<SeasonAwardsView> {
    return this.awards.update(membership, season, body);
  }

  /** A cédula inteira; enviar de novo substitui. */
  @GroupMember()
  @Put(':season/ballot')
  submitBallot(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
    @Body(new ZodValidationPipe(submitAwardsBallotSchema)) body: SubmitAwardsBallotInput,
  ): Promise<SeasonAwardsView> {
    return this.awards.submitBallot(membership, season, body);
  }

  @GroupMember()
  @Post(':season/close')
  @HttpCode(HttpStatus.OK)
  close(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
  ): Promise<SeasonAwardsView> {
    return this.awards.close(membership, season);
  }

  /** Um prêmio (`category`) ou todos os que faltam. */
  @GroupMember()
  @Post(':season/reveal')
  @HttpCode(HttpStatus.OK)
  reveal(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
    @Body(new RevealBodyPipe()) body: RevealSeasonAwardsInput,
  ): Promise<SeasonAwardsResult> {
    return this.awards.reveal(membership, season, body);
  }

  @GroupMember()
  @Get(':season/result')
  result(
    @CurrentMembership() membership: GroupMembership,
    @Param('season', new SeasonParamPipe()) season: number,
  ): Promise<SeasonAwardsResult> {
    return this.awards.result(membership, season);
  }
}
