import { tickResultSchema } from '@fut-stats/shared';
import request from 'supertest';
import { addMember, createGroup, createUser } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';
import { InternalModule } from './internal.module';

const SECRET = 'segredo-do-despertador-dos-testes-0123456789';
const bearer = `Bearer ${SECRET}`;

/** O despertador também fecha a votação da premiação da temporada (Melhores do ano). */
describe('despertador: premiação da temporada', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp({ imports: [InternalModule.forEnvironment(SECRET)] });
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
  });

  afterAll(async () => {
    await t.app.close();
  });

  const tick = () =>
    request(t.app.getHttpServer()).post('/api/internal/tick').set('Authorization', bearer);

  async function awardsWithDeadline(deadline: Date) {
    const group = await createGroup(t);
    const user = await createUser(t);
    const admin = await addMember(t, user.id, group.id, { role: 'ADMIN' });
    return t.prisma.seasonAwards.create({
      data: {
        groupId: group.id,
        season: 2026,
        openedAt: new Date(deadline.getTime() - 24 * 60 * 60 * 1000),
        openedById: admin.id,
        deadline,
        categories: { create: [{ category: 'TOP_SCORER', enabled: true }] },
      },
    });
  }

  it('V14: fecha a votação vencida (closedAwards: 1) e, ao repetir, não fecha nem grava de novo', async () => {
    const awards = await awardsWithDeadline(new Date(Date.now() - 60 * 1000));
    const res = await tick().expect(200);
    expect(tickResultSchema.parse(res.body)).toEqual({
      closedVotings: 0,
      closedAwards: 1,
      failed: 0,
    });
    const closed = await t.prisma.seasonAwards.findUniqueOrThrow({ where: { id: awards.id } });
    expect(closed.closedAt).not.toBeNull();
    expect(closed.endReason).toBe('DEADLINE_PASSED');

    const again = await tick().expect(200);
    expect(again.body).toEqual({ closedVotings: 0, closedAwards: 0, failed: 0 });
  });

  it('V14: votação ainda dentro do prazo não é fechada pelo despertador', async () => {
    const awards = await awardsWithDeadline(new Date(Date.now() + 60 * 60 * 1000));
    const res = await tick().expect(200);
    expect(res.body).toEqual({ closedVotings: 0, closedAwards: 0, failed: 0 });
    expect(
      (await t.prisma.seasonAwards.findUniqueOrThrow({ where: { id: awards.id } })).closedAt,
    ).toBeNull();
  });

  it('V14: dois despertadores ao mesmo tempo fecham uma vez só', async () => {
    await awardsWithDeadline(new Date(Date.now() - 60 * 1000));
    const [a, b] = await Promise.all([tick(), tick()]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(a.body.closedAwards + b.body.closedAwards).toBe(1);
  });
});
