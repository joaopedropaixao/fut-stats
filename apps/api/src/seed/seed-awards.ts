// Premiação da temporada (Melhores do ano) do seed: cenários `premiacao`, `premiacao-fechada` e `premiacao-liberada`.
// Roda depois das rodadas do seed (a temporada 2026 sai das rodadas encerradas). Passa pelas regras do domínio: a
// cédula de cada votante vem da cédula dele, validada por `parseAwardsBallot`, e o fechamento é o mesmo da API.
import {
  awardsBallotSheet,
  awardsVoters,
  defaultAwardsConfig,
  parseAwardsBallot,
  seededRandom,
  seasonRange,
  type SeasonAwardCategory,
} from '@fut-stats/domain';
import type { PrismaClient } from '../generated/prisma/client';
import { ballotCategories } from '../season-awards/ballot-categories';
import { closeSeasonAwards } from '../season-awards/close-season-awards';
import { loadSeasonData } from '../season-awards/season-data';
import { fromAvatar } from '../common/avatar';
import { MEMBERS, SEED_RANDOM, seedAvatarFor } from './seed-data';

/** A temporada da premiação do seed: o ano do piloto (as rodadas do seed caem em 2026). */
export const SEED_AWARDS_SEASON = 2026;

/** Os cenários da premiação (só o estado dela muda; a rodada atual vem encerrada). */
export const AWARDS_SCENARIOS = ['premiacao', 'premiacao-fechada', 'premiacao-liberada'] as const;
export type AwardsScenario = (typeof AWARDS_SCENARIOS)[number];

export function isAwardsScenario(scenario: string): scenario is AwardsScenario {
  return (AWARDS_SCENARIOS as readonly string[]).includes(scenario);
}

/** Os prêmios liberados no cenário `premiacao-liberada`. */
export const SEED_REVEALED_CATEGORIES: readonly SeasonAwardCategory[] = [
  'TOP_SCORER',
  'BEST_RATING',
];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * Recria a premiação da temporada do grupo do seed:
 *   premiacao           votação aberta (prazo em 5 dias) com parte das cédulas; os admins ainda sem votar
 *   premiacao-fechada   votação fechada no prazo, vencedores gravados, nada liberado
 *   premiacao-liberada  fechada, com o Artilheiro e a Melhor nota liberados
 * Rodar de novo apaga e recria só a premiação deste grupo.
 */
export async function seedSeasonAwards(
  prisma: PrismaClient,
  groupId: string,
  scenario: AwardsScenario,
  now: Date,
): Promise<void> {
  await prisma.seasonAwards.deleteMany({ where: { groupId } });
  await ensureSeedGuest(prisma, groupId);

  const admin = await prisma.membership.findFirstOrThrow({
    where: { groupId, role: 'ADMIN', active: true },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });
  const closed = scenario !== 'premiacao';
  const config = defaultAwardsConfig();
  const created = await prisma.seasonAwards.create({
    data: {
      groupId,
      season: SEED_AWARDS_SEASON,
      openedAt: new Date(now.getTime() - (closed ? 8 : 2) * DAY_MS),
      openedById: admin.id,
      deadline: new Date(now.getTime() + (closed ? -2 * HOUR_MS : 5 * DAY_MS)),
      categories: {
        create: config.map((c) => ({ category: c.category, enabled: c.enabled, picks: c.picks })),
      },
    },
    include: { categories: true },
  });

  // Cédulas: 2 de cada 3 votantes que não são admin (os admins ficam sem votar, para o "falta votar").
  const data = await loadSeasonData(prisma, groupId, SEED_AWARDS_SEASON);
  const roles = new Map(
    (
      await prisma.membership.findMany({ where: { groupId }, select: { id: true, role: true } })
    ).map((m) => [m.id, m.role]),
  );
  const voters = awardsVoters(data.members)
    .filter((id) => roles.get(id) !== 'ADMIN')
    .map((id) => data.members.find((m) => m.id === id)!)
    .sort((a, b) => a.nickname.localeCompare(b.nickname, 'pt-BR'))
    .filter((_, index) => index % 3 !== 2);

  const categories = ballotCategories(config, data.members);
  for (const [index, voter] of voters.entries()) {
    const random = seededRandom(SEED_RANDOM + index);
    const sheet = awardsBallotSheet({ voterId: voter.id, categories });
    const picks = sheet.map(({ category, picks: count, candidateIds }) => ({
      category,
      candidateIds: shuffled(candidateIds, random).slice(0, count),
    }));
    const parsed = parseAwardsBallot(picks, { voterId: voter.id, categories });
    if (!parsed.ok) {
      throw new Error(
        `Cédula do seed inválida (${voter.nickname}): ${JSON.stringify(parsed.errors.slice(0, 3))}`,
      );
    }
    const at = new Date(now.getTime() - (closed ? 7 : 1) * DAY_MS + index * HOUR_MS);
    await prisma.seasonAwardsBallot.create({
      data: {
        awardsId: created.id,
        voterId: voter.id,
        createdAt: at,
        updatedAt: at,
        picks: {
          create: parsed.value.picks.flatMap((pick) =>
            pick.candidateIds.map((candidateId) => ({ category: pick.category, candidateId })),
          ),
        },
      },
    });
  }

  if (!closed) return;

  await prisma.$transaction(
    async (tx) => {
      const ok = await closeSeasonAwards(tx, created, 'DEADLINE_PASSED', created.deadline);
      if (!ok) throw new Error('A premiação do seed já estava fechada');
    },
    { timeout: 60_000 },
  );

  if (scenario === 'premiacao-liberada') {
    await prisma.seasonAwardsCategory.updateMany({
      where: { awardsId: created.id, category: { in: [...SEED_REVEALED_CATEGORIES] } },
      data: { revealedAt: new Date(now.getTime() - HOUR_MS), revealedById: admin.id },
    });
  }
}

/** O convidado do seed da premiação: sem conta, avulso e reserva da penúltima rodada encerrada (jogou em 2026). */
export const SEED_GUEST = { nickname: 'Zezinho', primaryPosition: 'WINGER' } as const;

/**
 * Garante um convidado votável: ativo, sem conta, avulso, com 1 rodada encerrada jogada na temporada (reserva da penúltima
 * rodada encerrada do grupo). Aparece no Avulso do ano e na Revelação do ano, com o selo CONVIDADO.
 */
async function ensureSeedGuest(prisma: PrismaClient, groupId: string): Promise<void> {
  const round = await prisma.round.findFirst({
    where: {
      groupId,
      status: 'CLOSED',
      scheduledAt: { gte: seasonRange(SEED_AWARDS_SEASON).start },
    },
    orderBy: { scheduledAt: 'desc' },
    // A penúltima: a última (a atual do seed) fica com a escalação de sempre.
    skip: 1,
    select: { id: true },
  });
  if (!round) return;
  // Banco que já tinha o convidado com o nome antigo (passava do limite do apelido): renomeia em vez de duplicar.
  const found = await prisma.membership.findFirst({
    where: { groupId, userId: null, nickname: { in: [SEED_GUEST.nickname, 'Zé Convidado'] } },
    select: { id: true, nickname: true },
  });
  const existing =
    found && found.nickname !== SEED_GUEST.nickname
      ? await prisma.membership.update({
          where: { id: found.id },
          data: { nickname: SEED_GUEST.nickname },
          select: { id: true },
        })
      : found;
  const guest =
    existing ??
    (await prisma.membership.create({
      data: {
        groupId,
        userId: null,
        nickname: SEED_GUEST.nickname,
        primaryPosition: SEED_GUEST.primaryPosition,
        secondaryPositions: [],
        initialRating: 6,
        playerType: 'CASUAL',
        ...fromAvatar(seedAvatarFor(MEMBERS.length + 5)),
      },
      select: { id: true },
    }));
  await prisma.teamPlayer.upsert({
    where: { roundId_membershipId: { roundId: round.id, membershipId: guest.id } },
    create: {
      roundId: round.id,
      membershipId: guest.id,
      team: 'WHITE',
      position: SEED_GUEST.primaryPosition,
      isReserve: true,
    },
    update: {},
  });
}

/** Embaralha sem mexer na lista de entrada (Fisher-Yates com o sorteio do seed). */
function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
