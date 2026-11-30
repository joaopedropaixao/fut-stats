import { groupResponseSchema, rosterMemberSchema } from '@fut-stats/shared';
import request from 'supertest';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';

describe('tipos de jogador: mensalista e avulso', () => {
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
  const memberUrl = (groupId: string, membershipId: string) =>
    `/api/groups/${groupId}/members/${membershipId}`;

  /** Um grupo com admin, um mensalista (Zé), um avulso (Beto) e um inativo avulso (Sumido). */
  async function setup() {
    const group = await createGroup(t);
    const make = async (nickname: string, data: Parameters<typeof addMember>[3] = {}) => {
      const user = await createUser(t);
      const membership = await addMember(t, user.id, group.id, { nickname, ...data });
      return { user, membership };
    };
    const admin = await make('Admin', { role: 'ADMIN' });
    const ze = await make('Zé');
    const beto = await make('Beto', { playerType: 'CASUAL' });
    const sumido = await make('Sumido', { active: false, playerType: 'CASUAL' });
    return { group, admin, ze, beto, sumido, make };
  }

  const typeOf = async (membershipId: string) =>
    (await t.prisma.membership.findUniqueOrThrow({ where: { id: membershipId } })).playerType;

  it('C3: membro e grupo criados sem informar nada nascem Mensalista e sem avulsos no ranking (padrão da migration)', async () => {
    const group = await createGroup(t);
    const user = await createUser(t);
    const membership = await addMember(t, user.id, group.id);

    expect(membership.playerType).toBe('MONTHLY');
    expect(group.casualsInRanking).toBe(false);
  });

  describe('PATCH /api/groups/:groupId/members/:membershipId com playerType', () => {
    it('C10: o admin vira o mensalista em avulso; a resposta é o RosterMember e a linha é gravada', async () => {
      const { group, admin, ze } = await setup();

      const res = await request(server())
        .patch(memberUrl(group.id, ze.membership.id))
        .set('Cookie', as(admin.user.id))
        .send({ playerType: 'CASUAL' })
        .expect(200);

      expect(rosterMemberSchema.safeParse(res.body).success).toBe(true);
      expect(res.body).toMatchObject({ id: ze.membership.id, playerType: 'CASUAL', active: true });
      expect(await typeOf(ze.membership.id)).toBe('CASUAL');
    });

    it('C10: o admin pode mudar o próprio tipo (não passa pela regra do papel/ativo)', async () => {
      const { group, admin } = await setup();

      const res = await request(server())
        .patch(memberUrl(group.id, admin.membership.id))
        .set('Cookie', as(admin.user.id))
        .send({ playerType: 'CASUAL' })
        .expect(200);

      expect(res.body.playerType).toBe('CASUAL');
    });

    it('C10: tipo inválido → 400', async () => {
      const { group, admin, ze } = await setup();
      await request(server())
        .patch(memberUrl(group.id, ze.membership.id))
        .set('Cookie', as(admin.user.id))
        .send({ playerType: 'INACTIVE' })
        .expect(400);
    });

    it('C11: jogador comum mudando o tipo de outro ou o próprio → 403 NOT_ADMIN, nada gravado', async () => {
      const { group, ze, beto } = await setup();

      const other = await request(server())
        .patch(memberUrl(group.id, beto.membership.id))
        .set('Cookie', as(ze.user.id))
        .send({ playerType: 'MONTHLY' })
        .expect(403);
      const own = await request(server())
        .patch(memberUrl(group.id, ze.membership.id))
        .set('Cookie', as(ze.user.id))
        .send({ playerType: 'CASUAL', nickname: 'Novo' })
        .expect(403);

      // Mudar o tipo de outro cai antes na regra "só o próprio perfil"; o próprio, na regra de campo só do admin.
      expect(other.body.code).toBe('NOT_OWN_PROFILE');
      expect(own.body.code).toBe('NOT_ADMIN');
      expect(await typeOf(beto.membership.id)).toBe('CASUAL');
      expect(await typeOf(ze.membership.id)).toBe('MONTHLY');
      const stored = await t.prisma.membership.findUniqueOrThrow({
        where: { id: ze.membership.id },
      });
      expect(stored.nickname).toBe('Zé');
    });

    it('C12: admin de outro grupo → 404; membro de outro grupo no meu grupo → 404', async () => {
      const { group, admin, ze } = await setup();
      const other = await setup();

      await request(server())
        .patch(memberUrl(group.id, ze.membership.id))
        .set('Cookie', as(other.admin.user.id))
        .send({ playerType: 'CASUAL' })
        .expect(404);
      await request(server())
        .patch(memberUrl(group.id, other.ze.membership.id))
        .set('Cookie', as(admin.user.id))
        .send({ playerType: 'CASUAL' })
        .expect(404);

      expect(await typeOf(ze.membership.id)).toBe('MONTHLY');
      expect(await typeOf(other.ze.membership.id)).toBe('MONTHLY');
    });

    it('C17: reativar o inativo avulso o devolve como Avulso', async () => {
      const { group, admin, sumido } = await setup();

      const res = await request(server())
        .patch(memberUrl(group.id, sumido.membership.id))
        .set('Cookie', as(admin.user.id))
        .send({ active: true })
        .expect(200);

      expect(res.body).toMatchObject({ active: true, playerType: 'CASUAL' });
      expect(await typeOf(sumido.membership.id)).toBe('CASUAL');
    });

    it('o inativo guarda o tipo ao ser desativado', async () => {
      const { group, admin, ze } = await setup();
      await request(server())
        .patch(memberUrl(group.id, ze.membership.id))
        .set('Cookie', as(admin.user.id))
        .send({ active: false })
        .expect(200);
      expect(await typeOf(ze.membership.id)).toBe('MONTHLY');
    });
  });

  describe('GET /api/groups/:groupId/roster', () => {
    it('traz o playerType de cada membro, inclusive do inativo', async () => {
      const { group, admin, ze, beto, sumido } = await setup();

      const res = await request(server())
        .get(`/api/groups/${group.id}/roster`)
        .set('Cookie', as(admin.user.id))
        .expect(200);

      const types = Object.fromEntries(res.body.map((m: { id: string }) => [m.id, m]));
      expect(types[admin.membership.id].playerType).toBe('MONTHLY');
      expect(types[ze.membership.id].playerType).toBe('MONTHLY');
      expect(types[beto.membership.id].playerType).toBe('CASUAL');
      expect(types[sumido.membership.id]).toMatchObject({ playerType: 'CASUAL', active: false });
    });
  });

  describe('PATCH /api/groups/:groupId', () => {
    const patch = (groupId: string, userId: string, body: object = { casualsInRanking: true }) =>
      request(server()).patch(`/api/groups/${groupId}`).set('Cookie', as(userId)).send(body);

    it('C13: o admin liga e desliga o interruptor; a resposta é o GroupResponse', async () => {
      const { group, admin } = await setup();

      const on = await patch(group.id, admin.user.id).expect(200);
      expect(groupResponseSchema.safeParse(on.body).success).toBe(true);
      expect(on.body).toMatchObject({
        id: group.id,
        role: 'ADMIN',
        membershipId: admin.membership.id,
        casualsInRanking: true,
      });
      expect(
        (await t.prisma.group.findUniqueOrThrow({ where: { id: group.id } })).casualsInRanking,
      ).toBe(true);

      const off = await patch(group.id, admin.user.id, { casualsInRanking: false }).expect(200);
      expect(off.body.casualsInRanking).toBe(false);
    });

    it('C13: GET /groups/:groupId traz o interruptor para qualquer membro', async () => {
      const { group, admin, ze } = await setup();
      await patch(group.id, admin.user.id).expect(200);

      const res = await request(server())
        .get(`/api/groups/${group.id}`)
        .set('Cookie', as(ze.user.id))
        .expect(200);

      expect(res.body.casualsInRanking).toBe(true);
    });

    it('C13: corpo inválido → 400', async () => {
      const { group, admin } = await setup();
      await patch(group.id, admin.user.id, { casualsInRanking: 'sim' }).expect(400);
      await patch(group.id, admin.user.id, {}).expect(400);
    });

    it('C14: jogador comum → 403 NOT_ADMIN, nada gravado', async () => {
      const { group, ze } = await setup();

      const res = await patch(group.id, ze.user.id).expect(403);

      expect(res.body.code).toBe('NOT_ADMIN');
      expect(
        (await t.prisma.group.findUniqueOrThrow({ where: { id: group.id } })).casualsInRanking,
      ).toBe(false);
    });

    it('C14: admin de outro grupo e quem não é membro → 404, nada gravado', async () => {
      const { group } = await setup();
      const other = await setup();
      const stranger = await createUser(t);

      await patch(group.id, other.admin.user.id).expect(404);
      await patch(group.id, stranger.id).expect(404);

      expect(
        (await t.prisma.group.findUniqueOrThrow({ where: { id: group.id } })).casualsInRanking,
      ).toBe(false);
    });

    it('sem sessão → 401', async () => {
      const { group } = await setup();
      await request(server())
        .patch(`/api/groups/${group.id}`)
        .send({ casualsInRanking: true })
        .expect(401);
    });
  });

  describe('quem nasce com qual tipo', () => {
    const entry = { nickname: 'Baixinho', primaryPosition: 'DEFENDER' };

    it('C15: quem entra pelo convite nasce Avulso; o grupo traz o interruptor', async () => {
      const group = await createGroup(t);
      const admin = await createUser(t);
      await addMember(t, admin.id, group.id, { role: 'ADMIN' });
      const user = await createUser(t);

      const res = await request(server())
        .post(`/api/invites/${group.inviteCode}/join`)
        .set('Cookie', as(user.id))
        .send(entry)
        .expect(201);

      expect(groupResponseSchema.safeParse(res.body).success).toBe(true);
      expect(res.body.casualsInRanking).toBe(false);
      const created = await t.prisma.membership.findUniqueOrThrow({
        where: { userId_groupId: { userId: user.id, groupId: group.id } },
      });
      expect(created.playerType).toBe('CASUAL');
    });

    it('C15: quem já é membro e entra de novo não muda de tipo', async () => {
      const group = await createGroup(t);
      const user = await createUser(t);
      await addMember(t, user.id, group.id, { playerType: 'MONTHLY' });

      await request(server())
        .post(`/api/invites/${group.inviteCode}/join`)
        .set('Cookie', as(user.id))
        .send(entry)
        .expect(200);

      const stored = await t.prisma.membership.findUniqueOrThrow({
        where: { userId_groupId: { userId: user.id, groupId: group.id } },
      });
      expect(stored.playerType).toBe('MONTHLY');
    });

    it('C16: quem cria o grupo nasce Mensalista (e admin)', async () => {
      const user = await createUser(t);

      const res = await request(server())
        .post('/api/groups')
        .set('Cookie', as(user.id))
        .send({ name: 'Pelada Nova', ...entry })
        .expect(201);

      expect(res.body.casualsInRanking).toBe(false);
      const created = await t.prisma.membership.findUniqueOrThrow({
        where: { userId_groupId: { userId: user.id, groupId: res.body.id } },
      });
      expect(created).toMatchObject({ playerType: 'MONTHLY', role: 'ADMIN' });
    });
  });
});
