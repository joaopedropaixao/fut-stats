import { Body, Controller, HttpCode, HttpStatus, Post, Res, UseGuards } from '@nestjs/common';
import {
  announcePushInputSchema,
  announcePushResultSchema,
  sentryCheckResultSchema,
  tickResultSchema,
  type AnnouncePushInput,
  type AnnouncePushResult,
  type SentryCheckResult,
  type TickResult,
} from '@fut-stats/shared';
import type { Response } from 'express';
import { Public } from '../auth/public.decorator';
import { sendMonitoringCheck } from '../common/monitoring';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { PushService } from '../push/push.service';
import { SeasonAwardsService } from '../season-awards/season-awards.service';
import { VotingService } from '../voting/voting.service';
import { TickSecretGuard } from './tick-secret.guard';

/**
 * Rotas internas, chamadas por máquina ou pelo dono, nunca pelo app: a sessão não vale aqui (`@Public()` tira o guard
 * de sessão) e o guard próprio exige o `TICK_SECRET`.
 */
@Public()
@UseGuards(TickSecretGuard)
@Controller('internal')
export class InternalController {
  constructor(
    private readonly voting: VotingService,
    private readonly push: PushService,
    private readonly seasonAwards: SeasonAwardsService,
  ) {}

  /**
   * Webhook do despertador (GitHub Actions, de 30 em 30 minutos, só em produção). Fecha as votações vencidas (das rodadas
   * e da premiação da temporada) de todos os grupos pelo mesmo caminho do relógio (registro, sinal e push saem dele). Se alguma falhou, responde 500 com o
   * mesmo corpo: o job fica vermelho e o GitHub manda e-mail ao dono (cada falha já foi ao Sentry pelo serviço).
   */
  @Post('tick')
  async tick(@Res({ passthrough: true }) res: Response): Promise<TickResult> {
    const now = new Date();
    const votings = await this.voting.closeDueVotingsReport(now);
    // A votação da premiação da temporada fecha pelo mesmo despertador; as falhas contam juntas.
    const awards = await this.seasonAwards.closeDue(now);
    const failed = votings.failed + awards.failed;
    res.status(failed > 0 ? HttpStatus.INTERNAL_SERVER_ERROR : HttpStatus.OK);
    return tickResultSchema.parse({
      closedVotings: votings.closed,
      closedAwards: awards.closed,
      failed,
    });
  }

  /**
   * Conferência do Sentry (R5 do roteiro): manda uma mensagem info "Teste do Sentry" e diz se o Sentry estava ligado.
   * Só gasta cota quando o dono chama (a API não avisa mais a cada partida a frio).
   */
  @Post('sentry-check')
  @HttpCode(200)
  sentryCheck(): SentryCheckResult {
    return sentryCheckResultSchema.parse({ sent: sendMonitoringCheck() });
  }

  /**
   * Aviso geral da release (natal): manda um push curto a todos os aparelhos ligados. Só à mão (workflow "Aviso da
   * release", com confirmação); nunca é chamado pelo app nem por agenda.
   */
  @Post('announce')
  @HttpCode(200)
  async announce(
    @Body(new ZodValidationPipe(announcePushInputSchema)) body: AnnouncePushInput,
  ): Promise<AnnouncePushResult> {
    return announcePushResultSchema.parse(await this.push.announce(body));
  }
}
