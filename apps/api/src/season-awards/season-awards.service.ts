import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  applyAwardsConfig,
  awardsBallotSheet,
  awardsCandidates,
  awardsVoters,
  compareNicknames,
  defaultAwardsConfig,
  parseAwardsBallot,
  revealableCategories,
  SEASON_AWARD_DEFAULTS,
  SEASON_AWARD_REVEAL_ORDER,
  seasonAwardSource,
  seasonDataAwards,
  seasonOf,
  tallySeasonAwards,
  validateAwardsConfig,
  type AwardsBallotCategory,
  type AwardsBallotIssue,
  type AwardsConfigEntry,
  type SeasonAwardCategory,
  type SeasonAwardVoteCategory,
  type VotingEndReason,
} from '@fut-stats/domain';
import {
  AWARDS_BALLOT_ISSUE_LABELS,
  SEASON_AWARD_LABELS,
  SEASON_AWARDS_CONFIG_ERROR_LABELS,
  SEASON_AWARDS_ERROR_LABELS,
  SEASON_AWARDS_HIGHLIGHT_DAYS,
  type OpenSeasonAwardsInput,
  type RevealSeasonAwardsInput,
  type SeasonAwardResult,
  type SeasonAwardsError,
  type SeasonAwardsResult,
  type SeasonAwardsSummary,
  type SeasonAwardsView,
  type SeasonAwardWinner as WinnerView,
  type SubmitAwardsBallotInput,
  type UpdateSeasonAwardsInput,
} from '@fut-stats/shared';
import type { GroupMembership } from '../auth/request';
import { reportBackgroundError } from '../common/monitoring';
import { getRequestId } from '../common/request-context';
import type { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../push/notifications.service';
import { loadSeasonData, type SeasonData, type SeasonMember } from './season-data';

type Tx = Prisma.TransactionClient;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Quem pode (admin, votante) sai como 403; temporada inválida e prêmio desconhecido, como 400; o momento, como 409. */
const FORBIDDEN_CODES: ReadonlySet<string> = new Set(['NOT_ADMIN', 'NOT_A_VOTER']);
const BAD_REQUEST_CODES: ReadonlySet<string> = new Set([
  'INVALID_SEASON',
  'SEASON_NOT_STARTED',
  'UNKNOWN_CATEGORY',
]);

function awardsError(code: SeasonAwardsError) {
  const body = { code, message: SEASON_AWARDS_ERROR_LABELS[code] };
  if (FORBIDDEN_CODES.has(code)) return new ForbiddenException(body);
  if (BAD_REQUEST_CODES.has(code)) return new BadRequestException(body);
  return new ConflictException(body);
}

/** Os problemas da configuração: o primeiro dá o `code`; todos vão em `issues`. */
function invalidConfig(codes: readonly (keyof typeof SEASON_AWARDS_CONFIG_ERROR_LABELS)[]) {
  const issues = codes.map((code) => ({ code, message: SEASON_AWARDS_CONFIG_ERROR_LABELS[code] }));
  return new BadRequestException({ ...issues[0]!, issues });
}

/** Os problemas da cédula: o primeiro dá o `code`; todos vão em `issues`. */
function invalidBallot(found: readonly AwardsBallotIssue[]) {
  const issues = found.map((issue) => ({
    path: `picks.${issue.category}`,
    code: issue.code,
    message: AWARDS_BALLOT_ISSUE_LABELS[issue.code],
    ...(issue.candidateId ? { candidateId: issue.candidateId } : {}),
  }));
  const [first] = issues;
  return new BadRequestException({ code: first!.code, message: first!.message, issues });
}

const AWARDS_INCLUDE = { categories: true } as const;

type LoadedAwards = NonNullable<Awaited<ReturnType<SeasonAwardsService['findAwards']>>>;

function ruleOf(category: SeasonAwardCategory) {
  const found = SEASON_AWARD_DEFAULTS.find((d) => d.category === category)!;
  return { candidates: found.candidates, position: found.position };
}

/** A configuração gravada, na ordem de liberação; sem premiação aberta, o padrão. */
function configOf(awards: LoadedAwards | null): AwardsConfigEntry[] {
  if (!awards) return defaultAwardsConfig();
  const byCategory = new Map(awards.categories.map((c) => [c.category, c]));
  return SEASON_AWARD_REVEAL_ORDER.map((category) => {
    const row = byCategory.get(category);
    return { category, enabled: row?.enabled ?? false, picks: row?.picks ?? 1 };
  });
}

/** As categorias da votação ligadas, cada uma com todos os candidatos (inclusive o votante, se concorrer). */
function ballotCategories(
  config: readonly AwardsConfigEntry[],
  members: readonly SeasonMember[],
): AwardsBallotCategory[] {
  return config
    .filter((c) => c.enabled && seasonAwardSource(c.category) === 'VOTE')
    .map((c) => ({
      category: c.category as SeasonAwardVoteCategory,
      picks: c.picks,
      candidateIds: awardsCandidates(members, ruleOf(c.category)).map((m) => m.id),
    }));
}

@Injectable()
export class SeasonAwardsService {
  private readonly logger = new Logger(SeasonAwardsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /** O card do Início: a premiação mais recente do grupo (votando, fechada ou recém-liberada); senão `null`. */
  async current(membership: GroupMembership, now = new Date()): Promise<SeasonAwardsSummary> {
    await this.closeDue(now, membership.groupId);
    const awards = await this.prisma.seasonAwards.findFirst({
      where: { groupId: membership.groupId },
      orderBy: { season: 'desc' },
      include: AWARDS_INCLUDE,
    });
    if (!awards) return null;

    let status: 'VOTING' | 'CLOSED' | 'REVEALED' = awards.closedAt ? 'CLOSED' : 'VOTING';
    const revealedAt = awards.categories.flatMap((c) => (c.revealedAt ? [c.revealedAt] : []));
    if (revealedAt.length > 0) {
      const first = Math.min(...revealedAt.map((d) => d.getTime()));
      // O card "Liberou a premiação" some 14 dias depois da primeira liberação.
      if (now.getTime() - first > SEASON_AWARDS_HIGHLIGHT_DAYS * DAY_MS) return null;
      status = 'REVEALED';
    }

    const data = await loadSeasonData(this.prisma, membership.groupId, awards.season);
    const progress = await this.progressOf(this.prisma, awards.id, data);
    const me = data.members.find((m) => m.id === membership.id);
    return {
      season: awards.season,
      seasonNumber: data.seasonNumber,
      status,
      deadline: awards.deadline.toISOString(),
      progress: progress.counts,
      me: {
        canVote: me ? me.active && me.hasAccount : false,
        voted: progress.votedIds.has(membership.id),
      },
    };
  }

  /** A premiação da temporada: configuração, andamento, a minha cédula e o que posso fazer. Nunca traz voto de outro. */
  async view(
    membership: GroupMembership,
    season: number,
    now = new Date(),
  ): Promise<SeasonAwardsView> {
    await this.closeIfDue(membership.groupId, season, now);
    return this.buildView(this.prisma, membership, season, now);
  }

  /** O admin abre a votação da temporada com as configurações (o que não vier fica no padrão). */
  async open(
    membership: GroupMembership,
    season: number,
    input: OpenSeasonAwardsInput,
    now = new Date(),
  ): Promise<SeasonAwardsView> {
    this.requireAdmin(membership);
    if (season > seasonOf(now)) throw awardsError('SEASON_NOT_STARTED');
    const config = applyAwardsConfig(defaultAwardsConfig(), { categories: input.categories });
    const errors = validateAwardsConfig(config, { now, deadline: new Date(input.deadline) });
    if (errors.length > 0) throw invalidConfig(errors);

    await this.locked(membership.groupId, season, async (tx) => {
      if (await this.findAwards(tx, membership.groupId, season)) {
        throw awardsError('AWARDS_ALREADY_OPEN');
      }
      await tx.seasonAwards.create({
        data: {
          groupId: membership.groupId,
          season,
          openedAt: now,
          openedById: membership.id,
          deadline: new Date(input.deadline),
          categories: {
            create: config.map((c) => ({
              category: c.category,
              enabled: c.enabled,
              picks: c.picks,
            })),
          },
        },
      });
    });
    // Só depois de gravar: o aviso é cortesia e não atrasa nem falha a abertura.
    this.notifications.notifyAwards('AWARDS_OPENED', {
      groupId: membership.groupId,
      season,
      actorId: membership.id,
    });
    return this.buildView(this.prisma, membership, season, now);
  }

  /** O admin muda prazo e configuração com a votação aberta; depois do 1º voto, só os prêmios dos números. */
  async update(
    membership: GroupMembership,
    season: number,
    input: UpdateSeasonAwardsInput,
    now = new Date(),
  ): Promise<SeasonAwardsView> {
    this.requireAdmin(membership);
    await this.closeIfDue(membership.groupId, season, now);
    await this.locked(membership.groupId, season, async (tx) => {
      const awards = await this.requireVoting(tx, membership.groupId, season);
      const current = configOf(awards);
      const next = applyAwardsConfig(current, { categories: input.categories });
      const deadline = input.deadline ? new Date(input.deadline) : undefined;
      const errors = validateAwardsConfig(next, { now, deadline });
      if (errors.length > 0) throw invalidConfig(errors);

      const changed = next.filter((entry, i) => {
        const before = current[i]!;
        return entry.enabled !== before.enabled || entry.picks !== before.picks;
      });
      if (changed.some((c) => seasonAwardSource(c.category) === 'VOTE')) {
        const ballots = await tx.seasonAwardsBallot.count({ where: { awardsId: awards.id } });
        if (ballots > 0) throw awardsError('AWARDS_HAS_BALLOTS');
      }

      for (const entry of changed) {
        await tx.seasonAwardsCategory.update({
          where: { awardsId_category: { awardsId: awards.id, category: entry.category } },
          data: { enabled: entry.enabled, picks: entry.picks },
        });
      }
      if (deadline) await tx.seasonAwards.update({ where: { id: awards.id }, data: { deadline } });
    });
    return this.buildView(this.prisma, membership, season, now);
  }

  /**
   * Envia (ou troca) a cédula inteira. Depois do prazo o voto é recusado (409) e a votação fecha ali mesmo, gravando os
   * vencedores. O último envio vale.
   */
  async submitBallot(
    membership: GroupMembership,
    season: number,
    input: SubmitAwardsBallotInput,
    now = new Date(),
  ): Promise<SeasonAwardsView> {
    const outcome = await this.locked(membership.groupId, season, async (tx) => {
      const awards = await this.findAwards(tx, membership.groupId, season);
      if (!awards) throw awardsError('AWARDS_NOT_OPEN');
      if (awards.closedAt) throw awardsError('AWARDS_CLOSED');
      // O prazo vale pela hora: quem manda o voto depois fecha a votação (e o voto é recusado).
      if (now.getTime() >= awards.deadline.getTime()) {
        await this.closeAwards(tx, awards, 'DEADLINE_PASSED', now);
        return 'CLOSED' as const;
      }

      const data = await loadSeasonData(tx, membership.groupId, season);
      const voters = new Set(awardsVoters(data.members));
      if (!voters.has(membership.id)) throw awardsError('NOT_A_VOTER');

      const parsed = parseAwardsBallot(input.picks, {
        voterId: membership.id,
        categories: ballotCategories(configOf(awards), data.members),
      });
      if (!parsed.ok) throw invalidBallot(parsed.errors);

      // Trocar a cédula: as escolhas antigas saem e as novas entram, tudo ou nada.
      const ballot = await tx.seasonAwardsBallot.upsert({
        where: { awardsId_voterId: { awardsId: awards.id, voterId: membership.id } },
        create: { awardsId: awards.id, voterId: membership.id },
        update: { updatedAt: now },
      });
      await tx.seasonAwardsPick.deleteMany({ where: { ballotId: ballot.id } });
      await tx.seasonAwardsPick.createMany({
        data: parsed.value.picks.flatMap((pick) =>
          pick.candidateIds.map((candidateId) => ({
            ballotId: ballot.id,
            category: pick.category,
            candidateId,
          })),
        ),
      });
      return 'VOTED' as const;
    });
    if (outcome === 'CLOSED') throw awardsError('AWARDS_CLOSED');
    return this.buildView(this.prisma, membership, season, now);
  }

  /** O admin encerra antes do prazo: as cédulas enviadas até agora valem. Fecha e grava os vencedores. */
  async close(
    membership: GroupMembership,
    season: number,
    now = new Date(),
  ): Promise<SeasonAwardsView> {
    this.requireAdmin(membership);
    await this.closeIfDue(membership.groupId, season, now);
    await this.locked(membership.groupId, season, async (tx) => {
      const awards = await this.requireVoting(tx, membership.groupId, season);
      await this.closeAwards(tx, awards, 'ADMIN_CLOSED', now);
    });
    return this.buildView(this.prisma, membership, season, now);
  }

  /**
   * O admin libera um prêmio (`category`) ou todos os que faltam (sem `category`), com a votação fechada. A primeira
   * liberação avisa todo mundo (`AWARDS_REVEALED`, uma vez).
   */
  async reveal(
    membership: GroupMembership,
    season: number,
    input: RevealSeasonAwardsInput,
    now = new Date(),
  ): Promise<SeasonAwardsResult> {
    this.requireAdmin(membership);
    await this.closeIfDue(membership.groupId, season, now);
    const first = await this.locked(membership.groupId, season, async (tx) => {
      const awards = await this.findAwards(tx, membership.groupId, season);
      if (!awards?.closedAt) throw awardsError('AWARDS_NOT_CLOSED');

      const state = awards.categories.map((c) => ({
        category: c.category,
        enabled: c.enabled,
        revealed: c.revealedAt !== null,
      }));
      let targets: SeasonAwardCategory[];
      if (input.category) {
        const target = state.find((c) => c.category === input.category && c.enabled);
        if (!target) throw awardsError('UNKNOWN_CATEGORY');
        if (target.revealed) throw awardsError('AWARD_ALREADY_REVEALED');
        targets = [target.category];
      } else {
        targets = revealableCategories(state);
        if (targets.length === 0) throw awardsError('AWARD_ALREADY_REVEALED');
      }

      const firstReveal = !awards.categories.some((c) => c.revealedAt);
      await tx.seasonAwardsCategory.updateMany({
        where: { awardsId: awards.id, category: { in: targets }, revealedAt: null },
        data: { revealedAt: now, revealedById: membership.id },
      });
      return firstReveal;
    });
    if (first) {
      // A festa é de todos: sem ator, o admin que liberou também recebe.
      this.notifications.notifyAwards('AWARDS_REVEALED', {
        groupId: membership.groupId,
        season,
        actorId: null,
      });
    }
    return this.buildResult(this.prisma, membership, season);
  }

  /** O resultado gravado ao fechar, só com os prêmios liberados (os outros vêm trancados). */
  async result(
    membership: GroupMembership,
    season: number,
    now = new Date(),
  ): Promise<SeasonAwardsResult> {
    await this.closeIfDue(membership.groupId, season, now);
    return this.buildResult(this.prisma, membership, season);
  }

  /**
   * Fecha as votações com o prazo vencido (todas, ou só as de um grupo): quem abre a tela depois do prazo e o
   * despertador (`tick`) chamam este mesmo método. Cada uma fecha na própria trava e transação; uma que falhe não
   * impede as outras.
   */
  async closeDue(now = new Date(), groupId?: string): Promise<{ closed: number; failed: number }> {
    const due = await this.prisma.seasonAwards.findMany({
      where: { closedAt: null, deadline: { lte: now }, ...(groupId ? { groupId } : {}) },
      select: { groupId: true, season: true },
    });
    let closed = 0;
    let failed = 0;
    for (const { groupId: group, season } of due) {
      try {
        if (await this.closeIfDue(group, season, now)) closed += 1;
      } catch (error) {
        failed += 1;
        this.logger.error(
          `Não consegui fechar a votação da premiação ${season} do grupo ${group}`,
          error instanceof Error ? error.stack : String(error),
        );
        reportBackgroundError(error, {
          source: 'season-awards-close',
          groupId: group,
          requestId: getRequestId(),
        });
      }
    }
    return { closed, failed };
  }

  // ── internos ──────────────────────────────────────────────────────────────

  private requireAdmin(membership: GroupMembership): void {
    if (membership.role !== 'ADMIN') throw awardsError('NOT_ADMIN');
  }

  /** A premiação do grupo e da temporada (nunca de outro grupo). */
  findAwards(db: Tx, groupId: string, season: number) {
    return db.seasonAwards.findUnique({
      where: { groupId_season: { groupId, season } },
      include: AWARDS_INCLUDE,
    });
  }

  private async requireVoting(db: Tx, groupId: string, season: number): Promise<LoadedAwards> {
    const awards = await this.findAwards(db, groupId, season);
    if (!awards) throw awardsError('AWARDS_NOT_OPEN');
    if (awards.closedAt) throw awardsError('AWARDS_CLOSED');
    return awards;
  }

  /**
   * Trava por grupo e temporada: abrir, mudar, votar, fechar e liberar disputam a mesma premiação e o fechamento
   * grava os vencedores uma vez só. Quem chega depois espera o commit de quem travou e só então carrega e valida.
   */
  private locked<T>(groupId: string, season: number, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`season-awards:${groupId}:${season}`}, 0))`;
      return work(tx);
    });
  }

  /** Fecha se o prazo venceu e ninguém fechou ainda. Devolve se foi esta chamada que fechou. */
  private async closeIfDue(groupId: string, season: number, now: Date): Promise<boolean> {
    const peek = await this.prisma.seasonAwards.findUnique({
      where: { groupId_season: { groupId, season } },
      select: { closedAt: true, deadline: true },
    });
    if (!peek || peek.closedAt || peek.deadline.getTime() > now.getTime()) return false;
    return this.locked(groupId, season, async (tx) => {
      // Pode ter fechado (admin, outro acesso) enquanto esperava a trava: confere de novo.
      const awards = await this.findAwards(tx, groupId, season);
      if (!awards || awards.closedAt || awards.deadline.getTime() > now.getTime()) return false;
      await this.closeAwards(tx, awards, 'DEADLINE_PASSED', now);
      return true;
    });
  }

  /**
   * Fecha (dentro da trava e da transação de quem chamou): apura a votação, calcula os prêmios dos números com os dados
   * de agora e grava tudo em `SeasonAwardWinner`. Depois disso o resultado não muda.
   */
  private async closeAwards(
    tx: Tx,
    awards: LoadedAwards,
    reason: VotingEndReason,
    now: Date,
  ): Promise<void> {
    const data = await loadSeasonData(tx, awards.groupId, awards.season);
    const enabled = awards.categories.filter((c) => c.enabled);

    const dataEnabled = new Set<SeasonAwardCategory>(
      enabled.filter((c) => seasonAwardSource(c.category) === 'DATA').map((c) => c.category),
    );
    const dataRows = seasonDataAwards(
      data.members.map((m) => ({
        id: m.id,
        nickname: m.nickname,
        primaryPosition: m.primaryPosition,
        playerType: m.playerType,
        active: m.active,
        stats: m.stats,
      })),
      {
        minRatedGames: data.minRatedGames,
        minGoalkeeperGames: data.minRatedGames,
        casualsInRanking: data.casualsInRanking,
      },
    )
      .filter((a) => dataEnabled.has(a.category))
      .flatMap((a) =>
        a.entries.map((e) => ({
          awardsId: awards.id,
          category: a.category,
          membershipId: e.id,
          rank: e.rank,
          value: e.value,
          votes: null,
        })),
      );

    const ballots = await tx.seasonAwardsBallot.findMany({
      where: { awardsId: awards.id },
      select: { voterId: true, picks: { select: { category: true, candidateId: true } } },
    });
    const tiebreak = new Map(
      data.members.map((m) => [m.id, { average: m.stats.average, games: m.stats.games }]),
    );
    const voteRows = tallySeasonAwards(
      ballots.map((b) => {
        const byCategory = new Map<string, string[]>();
        for (const pick of b.picks) {
          byCategory.set(pick.category, [
            ...(byCategory.get(pick.category) ?? []),
            pick.candidateId,
          ]);
        }
        return {
          voterId: b.voterId,
          picks: [...byCategory].map(([category, candidateIds]) => ({ category, candidateIds })),
        };
      }),
      enabled
        .filter((c) => seasonAwardSource(c.category) === 'VOTE')
        .map((c) => ({ category: c.category as SeasonAwardVoteCategory, picks: c.picks })),
      tiebreak,
    ).flatMap((t) =>
      t.winners.map((w) => ({
        awardsId: awards.id,
        category: t.category,
        membershipId: w.candidateId,
        rank: 1,
        value: null,
        votes: w.votes,
      })),
    );

    await tx.seasonAwardWinner.createMany({ data: [...dataRows, ...voteRows] });
    // Só fecha se ninguém fechou antes (a trava já garante; a condição protege de outro caminho de escrita).
    const { count } = await tx.seasonAwards.updateMany({
      where: { id: awards.id, closedAt: null },
      data: { closedAt: now, endReason: reason },
    });
    if (count !== 1) throw awardsError('AWARDS_CLOSED');
  }

  /** Votantes esperados e quem já votou (só conta cédula de quem ainda é votante). */
  private async progressOf(db: Tx, awardsId: string | null, data: SeasonData) {
    const voters = new Set(awardsVoters(data.members));
    const ballots = awardsId
      ? await db.seasonAwardsBallot.findMany({ where: { awardsId }, select: { voterId: true } })
      : [];
    const votedIds = new Set(ballots.map((b) => b.voterId).filter((id) => voters.has(id)));
    return {
      voters,
      votedIds,
      hasBallots: ballots.length > 0,
      counts: { voted: votedIds.size, total: voters.size },
    };
  }

  private async buildView(
    db: Tx,
    membership: GroupMembership,
    season: number,
    now: Date,
  ): Promise<SeasonAwardsView> {
    const awards = await this.findAwards(db, membership.groupId, season);
    const data = await loadSeasonData(db, membership.groupId, season);
    const progress = await this.progressOf(db, awards?.id ?? null, data);
    const isAdmin = membership.role === 'ADMIN';
    const me = data.members.find((m) => m.id === membership.id);
    if (!me) throw new NotFoundException();
    const canVote = progress.voters.has(me.id);

    const status = !awards ? 'NOT_OPEN' : awards.closedAt ? 'CLOSED' : 'VOTING';
    const config = configOf(awards);

    const byId = new Map(data.members.map((m) => [m.id, m]));
    const candidateView = (id: string) => {
      const m = byId.get(id)!;
      return {
        membershipId: m.id,
        nickname: m.nickname,
        avatar: m.avatar,
        primaryPosition: m.primaryPosition,
        guest: m.guest,
      };
    };

    const ballot =
      status === 'VOTING' && canVote
        ? awardsBallotSheet({
            voterId: me.id,
            categories: ballotCategories(config, data.members),
          }).map((sheet) => ({
            category: sheet.category,
            label: SEASON_AWARD_LABELS[sheet.category],
            picks: sheet.picks,
            candidates: sheet.candidateIds.map(candidateView),
          }))
        : [];

    let myPicks: SeasonAwardsView['me']['picks'] = null;
    if (awards && progress.votedIds.has(me.id)) {
      const picks = await db.seasonAwardsPick.findMany({
        where: { ballot: { awardsId: awards.id, voterId: me.id } },
        select: { category: true, candidateId: true },
      });
      myPicks = SEASON_AWARD_REVEAL_ORDER.flatMap((category) => {
        const ids = picks.filter((p) => p.category === category).map((p) => p.candidateId);
        return ids.length > 0
          ? [{ category: category as SeasonAwardVoteCategory, candidateIds: ids }]
          : [];
      });
    }

    const pending =
      isAdmin && status === 'VOTING'
        ? data.members
            .filter((m) => progress.voters.has(m.id) && !progress.votedIds.has(m.id))
            .sort((a, b) => compareNicknames(a.nickname, b.nickname))
            .map((m) => ({ membershipId: m.id, nickname: m.nickname, avatar: m.avatar }))
        : null;

    const voting = status === 'VOTING';
    const revealState = (awards?.categories ?? []).map((c) => ({
      category: c.category,
      enabled: c.enabled,
      revealed: c.revealedAt !== null,
    }));
    return {
      season,
      seasonNumber: data.seasonNumber,
      status,
      openedAt: awards?.openedAt.toISOString() ?? null,
      deadline: awards?.deadline.toISOString() ?? null,
      closedAt: awards?.closedAt?.toISOString() ?? null,
      endReason: awards?.endReason ?? null,
      serverTime: now.toISOString(),
      config: config.map((c) => ({
        category: c.category,
        source: seasonAwardSource(c.category),
        enabled: c.enabled,
        picks: c.picks,
        label: SEASON_AWARD_LABELS[c.category],
      })),
      hasBallots: progress.hasBallots,
      progress: progress.counts,
      pending,
      ballot,
      me: {
        membershipId: me.id,
        isAdmin,
        canVote,
        voted: progress.votedIds.has(me.id),
        picks: myPicks,
      },
      permissions: {
        open: isAdmin && status === 'NOT_OPEN' && season <= seasonOf(now),
        edit: isAdmin && voting,
        editCategories: isAdmin && voting && !progress.hasBallots,
        close: isAdmin && voting,
        reveal: isAdmin && status === 'CLOSED' && revealableCategories(revealState).length > 0,
      },
      revealStarted: (awards?.categories ?? []).some((c) => c.revealedAt !== null),
    };
  }

  private async buildResult(
    db: Tx,
    membership: GroupMembership,
    season: number,
  ): Promise<SeasonAwardsResult> {
    const awards = await this.findAwards(db, membership.groupId, season);
    if (!awards?.closedAt) throw awardsError('AWARDS_NOT_CLOSED');
    const [data, rows] = await Promise.all([
      loadSeasonData(db, membership.groupId, season),
      db.seasonAwardWinner.findMany({
        where: { awardsId: awards.id },
        select: { category: true, membershipId: true, rank: true, value: true, votes: true },
      }),
    ]);
    const progress = await this.progressOf(db, awards.id, data);
    const byId = new Map(data.members.map((m) => [m.id, m]));
    const winnerView = (row: (typeof rows)[number]): WinnerView => {
      const m = byId.get(row.membershipId)!;
      return {
        membershipId: m.id,
        nickname: m.nickname,
        avatar: m.avatar,
        primaryPosition: m.primaryPosition,
        rank: row.rank,
        value: row.value,
        votes: row.votes,
        isMe: m.id === membership.id,
      };
    };
    const ordered = (list: WinnerView[]) =>
      [...list].sort(
        (a, b) =>
          a.rank - b.rank ||
          (b.votes ?? 0) - (a.votes ?? 0) ||
          compareNicknames(a.nickname, b.nickname),
      );

    const byCategory = new Map(awards.categories.map((c) => [c.category, c]));
    const results = SEASON_AWARD_REVEAL_ORDER.flatMap((category): SeasonAwardResult[] => {
      const config = byCategory.get(category);
      if (!config?.enabled) return [];
      const revealed = config.revealedAt !== null;
      const source = seasonAwardSource(category);
      const own = ordered(rows.filter((r) => r.category === category).map(winnerView));
      return [
        {
          category,
          source,
          label: SEASON_AWARD_LABELS[category],
          picks: config.picks,
          revealed,
          revealedAt: config.revealedAt?.toISOString() ?? null,
          // Trancado: nem o admin vê quem ganhou.
          winners: revealed ? own.filter((w) => w.rank === 1) : null,
          podium: revealed && source === 'DATA' ? own : null,
        },
      ];
    });
    return {
      season,
      seasonNumber: data.seasonNumber,
      closedAt: awards.closedAt.toISOString(),
      votes: progress.counts,
      awards: results,
      me: { membershipId: membership.id, isAdmin: membership.role === 'ADMIN' },
    };
  }
}
