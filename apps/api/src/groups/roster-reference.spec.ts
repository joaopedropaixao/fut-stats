import { referenceRating } from '@fut-stats/domain';
import { rosterMemberSchema, type RosterMember } from '@fut-stats/shared';
import request from 'supertest';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('elenco: nota de referência (ajustes-v1-2)', () => {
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

  const server = () => t.app.getHttpServer();
  const as = (userId: string) => loginAs(t, userId);

  /** Admin, "Ref" (inicial 6, notas 8 e 9 em duas rodadas encerradas) e "Novo" (inicial 7,5, sem rodada). */
  async function setup() {
    const group = await createGroup(t);
    const make = async (nickname: string, data: Parameters<typeof addMember>[3] = {}) => {
      const user = await createUser(t);
      const membership = await addMember(t, user.id, group.id, { nickname, ...data });
      return { user, membership };
    };
    const admin = await make('Admin', { role: 'ADMIN', initialRating: 6.5 });
    const ref = await make('Ref', { initialRating: 6 });
    const novo = await make('Novo', { initialRating: 7.5 });
    const scores = [8, 9];
    for (const [i, score] of scores.entries()) {
      await t.prisma.round.create({
        data: {
          groupId: group.id,
          scheduledAt: new Date(Date.now() - (20 - i * 10) * DAY_MS),
          status: 'CLOSED',
          whiteGoals: 1,
          blackGoals: 0,
          teamPlayers: {
            create: [
              {
                membershipId: ref.membership.id,
                team: 'WHITE',
                position: 'MIDFIELDER',
                roundScore: score,
              },
            ],
          },
        },
      });
    }
    return { group, admin, ref, novo, scores };
  }

  const roster = async (groupId: string, userId: string) => {
    const res = await request(server())
      .get(`/api/groups/${groupId}/roster`)
      .set('Cookie', as(userId))
      .expect(200);
    return res.body as RosterMember[];
  };

  it('C3: membro sem rodada encerrada → a nota mostrada é a inicial', async () => {
    const { group, admin, novo } = await setup();

    const list = await roster(group.id, admin.user.id);

    const row = list.find((m) => m.id === novo.membership.id);
    expect(rosterMemberSchema.safeParse(row).success).toBe(true);
    expect(row).toMatchObject({ initialRating: 7.5, referenceRating: 7.5 });
  });

  it('C4: com notas de rodada encerrada → média das 5 últimas com a inicial completando, igual à do ranking', async () => {
    const { group, admin, ref, scores } = await setup();

    const list = await roster(group.id, admin.user.id);

    const row = list.find((m) => m.id === ref.membership.id);
    // (8 + 9 + 3 × inicial 6) / 5 = 7
    expect(row?.referenceRating).toBe(referenceRating(6, scores));
    expect(row?.referenceRating).toBe(7);
    expect(row?.initialRating).toBe(6);
    const stats = await request(server())
      .get(`/api/groups/${group.id}/members/${ref.membership.id}/stats`)
      .set('Cookie', as(admin.user.id))
      .expect(200);
    expect(row?.referenceRating).toBe(stats.body.referenceRating);
  });

  it('C5: editar e reativar um membro devolve a linha do Elenco com a nota de referência', async () => {
    const { group, admin, ref } = await setup();
    const url = `/api/groups/${group.id}/members/${ref.membership.id}`;

    const edited = await request(server())
      .patch(url)
      .set('Cookie', as(admin.user.id))
      .send({ initialRating: 8 })
      .expect(200);
    // A inicial nova completa as 3 que faltam: (8 + 9 + 3 × 8) / 5 = 8,2.
    expect(rosterMemberSchema.safeParse(edited.body).success).toBe(true);
    expect(edited.body).toMatchObject({ initialRating: 8, referenceRating: 8.2 });

    await request(server())
      .patch(url)
      .set('Cookie', as(admin.user.id))
      .send({ active: false })
      .expect(200);
    const reactivated = await request(server())
      .patch(url)
      .set('Cookie', as(admin.user.id))
      .send({ active: true })
      .expect(200);
    expect(rosterMemberSchema.safeParse(reactivated.body).success).toBe(true);
    expect(reactivated.body).toMatchObject({ active: true, referenceRating: 8.2 });
  });
});
