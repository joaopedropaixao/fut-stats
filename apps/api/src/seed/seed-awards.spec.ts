import { SEASON_AWARD_CATEGORIES, validateNickname } from '@fut-stats/domain';
import { seasonAwardsResultSchema } from '@fut-stats/shared';
import request from 'supertest';
import { loginAs } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';
import { SEED_GROUP } from './seed-data';
import { seed, parseSeedScenario } from './seed';
import { SEED_AWARDS_SEASON, SEED_GUEST, SEED_REVEALED_CATEGORIES } from './seed-awards';

const NOW = new Date('2026-10-24T15:10:00Z');
const SEED_TIMEOUT_MS = 60_000;

describe('seed: premiação da temporada (Melhores do ano)', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
  });

  afterAll(async () => {
    await t.app.close();
  });

  const awards = () =>
    t.prisma.seasonAwards.findFirstOrThrow({
      where: { group: { slug: SEED_GROUP.slug }, season: SEED_AWARDS_SEASON },
      include: { categories: true, ballots: true, winners: true },
    });

  it('aceita os 3 cenários na linha de comando', () => {
    for (const name of ['premiacao', 'premiacao-fechada', 'premiacao-liberada']) {
      expect(parseSeedScenario([`--cenario=${name}`])).toBe(name);
    }
  });

  it(
    'premiacao: votação aberta da temporada 2026 com parte das cédulas e os admins sem votar',
    async () => {
      await seed(t.prisma, { scenario: 'premiacao', now: NOW });
      const row = await awards();
      expect(row.closedAt).toBeNull();
      expect(row.deadline.getTime()).toBeGreaterThan(NOW.getTime());
      expect(row.categories.map((c) => c.category).sort()).toEqual(
        [...SEASON_AWARD_CATEGORIES].sort(),
      );
      expect(row.ballots.length).toBeGreaterThan(3);
      expect(row.winners).toHaveLength(0);

      const admins = await t.prisma.membership.findMany({
        where: { group: { slug: SEED_GROUP.slug }, role: 'ADMIN' },
      });
      expect(admins).toHaveLength(2);
      const voted = new Set(row.ballots.map((b) => b.voterId));
      expect(admins.some((a) => voted.has(a.id))).toBe(false);
    },
    SEED_TIMEOUT_MS,
  );

  it(
    'premiacao: tem um convidado votável (sem conta, ativo, jogou em 2026) e candidato ao Avulso do Ano',
    async () => {
      await seed(t.prisma, { scenario: 'premiacao', now: NOW });
      const row = await awards();
      const guest = await t.prisma.membership.findFirstOrThrow({
        where: { groupId: row.groupId, userId: null, active: true },
        include: { teamPlayers: { include: { round: true } } },
      });
      expect(guest.playerType).toBe('CASUAL');
      expect(guest.nickname).toBe(SEED_GUEST.nickname);
      expect(validateNickname(guest.nickname)).toBeNull();
      expect(
        guest.teamPlayers.filter(
          (p) => p.round.status === 'CLOSED' && p.round.scheduledAt.getUTCFullYear() === 2026,
        ),
      ).toHaveLength(1);
    },
    SEED_TIMEOUT_MS,
  );

  it(
    'premiacao-fechada: fechada com vencedores gravados e nada liberado',
    async () => {
      await seed(t.prisma, { scenario: 'premiacao-fechada', now: NOW });
      const row = await awards();
      expect(row.closedAt).not.toBeNull();
      expect(row.endReason).toBe('DEADLINE_PASSED');
      expect(row.categories.every((c) => c.revealedAt === null)).toBe(true);
      const withWinners = new Set(row.winners.map((w) => w.category));
      for (const category of ['TOP_SCORER', 'BEST_RATING', 'DEFENDERS', 'PLAYER_OF_THE_YEAR']) {
        expect(withWinners.has(category as never)).toBe(true);
      }

      const user = await t.prisma.user.findFirstOrThrow({
        where: { memberships: { some: { groupId: row.groupId, role: 'PLAYER' } } },
      });
      const res = await request(t.app.getHttpServer())
        .get(`/api/groups/${row.groupId}/season-awards/${SEED_AWARDS_SEASON}/result`)
        .set('Cookie', loginAs(t, user.id))
        .expect(200);
      const result = seasonAwardsResultSchema.parse(res.body);
      expect(result.awards.every((a) => !a.revealed && a.winners === null)).toBe(true);
    },
    SEED_TIMEOUT_MS,
  );

  it(
    'premiacao-liberada: fechada, com o Artilheiro e a Melhor nota liberados',
    async () => {
      await seed(t.prisma, { scenario: 'premiacao-liberada', now: NOW });
      const row = await awards();
      const revealed = row.categories.filter((c) => c.revealedAt).map((c) => c.category);
      expect(revealed.sort()).toEqual([...SEED_REVEALED_CATEGORIES].sort());

      const user = await t.prisma.user.findFirstOrThrow({
        where: { memberships: { some: { groupId: row.groupId, role: 'PLAYER' } } },
      });
      const res = await request(t.app.getHttpServer())
        .get(`/api/groups/${row.groupId}/season-awards/${SEED_AWARDS_SEASON}/result`)
        .set('Cookie', loginAs(t, user.id))
        .expect(200);
      const result = seasonAwardsResultSchema.parse(res.body);
      const scorer = result.awards.find((a) => a.category === 'TOP_SCORER')!;
      expect(scorer.revealed).toBe(true);
      expect(scorer.winners!.length).toBeGreaterThan(0);
      expect(scorer.podium!.length).toBeGreaterThan(0);
      expect(result.awards.find((a) => a.category === 'DEFENDERS')!.winners).toBeNull();
    },
    SEED_TIMEOUT_MS,
  );

  it(
    'rodar de novo recria só a premiação do grupo (sem duplicar)',
    async () => {
      await seed(t.prisma, { scenario: 'premiacao', now: NOW });
      await seed(t.prisma, { scenario: 'premiacao-fechada', now: NOW });
      expect(await t.prisma.seasonAwards.count()).toBe(1);
      expect((await awards()).closedAt).not.toBeNull();
      // Todo cenário recomeça sem premiação, inclusive o padrão `agendada`.
      await seed(t.prisma, { scenario: 'agendada', now: NOW });
      expect(await t.prisma.seasonAwards.count()).toBe(0);
    },
    SEED_TIMEOUT_MS,
  );
});
