import { DEFAULT_AVATAR, type PlayerAvatar } from '@fut-stats/domain';
import { memberSchema, meResponseSchema } from '@fut-stats/shared';
import request from 'supertest';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';

const BEARDED: PlayerAvatar = {
  skin: 'BROWN',
  hair: 'BALD',
  hairColor: 'GRAY',
  beard: 'MUSTACHE_GOATEE',
  shirt: 'WHITE_RED_BLACK_BAND',
};

/** Barba e camiseta no bonequinho (fatia bonecos-v1-2): cenários C2 a C6. */
describe('bonequinho: barba e camiseta', () => {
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

  async function setup() {
    const group = await createGroup(t);
    const make = async (nickname: string, role: 'ADMIN' | 'PLAYER' = 'PLAYER') => {
      const user = await createUser(t);
      const membership = await addMember(t, user.id, group.id, { nickname, role });
      return { user, membership };
    };
    const admin = await make('Admin', 'ADMIN');
    const ze = await make('Zé');
    const beto = await make('Beto');
    return { group, admin, ze, beto };
  }

  const patchUrl = (groupId: string, membershipId: string) =>
    `/api/groups/${groupId}/members/${membershipId}`;
  const stored = (membershipId: string) =>
    t.prisma.membership.findUniqueOrThrow({ where: { id: membershipId } });

  it('C2: quem já existia (linha sem as colunas novas) fica NONE/NEUTRAL e nada mais muda', async () => {
    const { ze } = await setup();

    expect(await stored(ze.membership.id)).toMatchObject({
      nickname: 'Zé',
      role: 'PLAYER',
      avatarSkin: 'TAN',
      avatarHair: 'SHORT',
      avatarHairColor: 'BLACK',
      avatarBeard: 'NONE',
      avatarShirt: 'NEUTRAL',
    });
    const me = await request(server()).get('/api/me').set('Cookie', as(ze.user.id)).expect(200);
    expect(me.body.groups[0].avatar).toEqual(DEFAULT_AVATAR);
  });

  it('C3: o próprio jogador troca o boneco completo; roster, ranking, feed, rodada e /me devolvem o mesmo', async () => {
    const { group, admin, ze } = await setup();
    const round = await t.prisma.round.create({
      data: { groupId: group.id, scheduledAt: new Date('2026-12-08T23:00:00Z') },
    });
    await t.prisma.post.create({
      data: { groupId: group.id, authorId: ze.membership.id, body: 'Resenha do Zé' },
    });

    const res = await request(server())
      .patch(patchUrl(group.id, ze.membership.id))
      .set('Cookie', as(ze.user.id))
      .send({ avatar: BEARDED })
      .expect(200);
    expect(memberSchema.safeParse(res.body).success).toBe(true);
    expect(res.body.avatar).toEqual(BEARDED);
    expect(await stored(ze.membership.id)).toMatchObject({
      avatarBeard: 'MUSTACHE_GOATEE',
      avatarShirt: 'WHITE_RED_BLACK_BAND',
    });

    const get = (path: string) =>
      request(server()).get(`/api/groups/${group.id}${path}`).set('Cookie', as(admin.user.id));
    const mine = (list: { membershipId?: string; id?: string; avatar: unknown }[]) =>
      list.find((m) => (m.membershipId ?? m.id) === ze.membership.id)?.avatar;

    expect(mine((await get('/members').expect(200)).body)).toEqual(BEARDED);
    expect(mine((await get('/roster').expect(200)).body)).toEqual(BEARDED);
    expect(mine((await get('/ranking').expect(200)).body.players)).toEqual(BEARDED);
    const detail = (await get(`/rounds/${round.id}`).expect(200)).body.attendance;
    expect(mine([...detail.pending, ...detail.confirmed, ...detail.declined])).toEqual(BEARDED);
    const posts = (await get('/posts').expect(200)).body;
    expect(posts.items[0].author.avatar).toEqual(BEARDED);

    const me = await request(server()).get('/api/me').set('Cookie', as(ze.user.id)).expect(200);
    expect(meResponseSchema.safeParse(me.body).success).toBe(true);
    expect(me.body.groups[0].avatar).toEqual(BEARDED);
  });

  it('C3: o admin também troca a barba e a camiseta de outro membro', async () => {
    const { group, admin, beto } = await setup();

    await request(server())
      .patch(patchUrl(group.id, beto.membership.id))
      .set('Cookie', as(admin.user.id))
      .send({ avatar: BEARDED })
      .expect(200);

    expect(await stored(beto.membership.id)).toMatchObject({
      avatarBeard: 'MUSTACHE_GOATEE',
      avatarShirt: 'WHITE_RED_BLACK_BAND',
    });
  });

  it('C4: cliente antigo (só pele e cabelo) ao entrar, criar e editar fica com NONE/NEUTRAL', async () => {
    const { group, ze } = await setup();
    const old = { skin: 'DARK', hair: 'AFRO', hairColor: 'RED' };

    const owner = await createUser(t);
    const created = await request(server())
      .post('/api/groups')
      .set('Cookie', as(owner.id))
      .send({ name: 'Pelada velha', nickname: 'Dono', primaryPosition: 'FORWARD', avatar: old })
      .expect(201);
    expect((await stored(created.body.membershipId)).avatarShirt).toBe('NEUTRAL');
    expect((await stored(created.body.membershipId)).avatarBeard).toBe('NONE');

    const newcomer = await createUser(t);
    const joined = await request(server())
      .post(`/api/invites/${group.inviteCode}/join`)
      .set('Cookie', as(newcomer.id))
      .send({ nickname: 'Novato', primaryPosition: 'DEFENDER', avatar: old })
      .expect(201);
    expect(await stored(joined.body.membershipId)).toMatchObject({
      avatarHair: 'AFRO',
      avatarBeard: 'NONE',
      avatarShirt: 'NEUTRAL',
    });

    // o PWA em cache edita o perfil sem saber das colunas novas: volta ao padrão, sem erro
    const res = await request(server())
      .patch(patchUrl(group.id, ze.membership.id))
      .set('Cookie', as(ze.user.id))
      .send({ avatar: old })
      .expect(200);
    expect(res.body.avatar).toEqual({ ...old, beard: 'NONE', shirt: 'NEUTRAL' });
  });

  it('C5: barba ou camiseta fora da lista → 400 e nada muda', async () => {
    const { group, ze } = await setup();
    const patch = (avatar: object) =>
      request(server())
        .patch(patchUrl(group.id, ze.membership.id))
        .set('Cookie', as(ze.user.id))
        .send({ avatar });

    await patch({ ...BEARDED, beard: 'BEARD_X' }).expect(400);
    await patch({ ...BEARDED, shirt: 'FLAMENGO' }).expect(400);

    const user = await createUser(t);
    await request(server())
      .post('/api/groups')
      .set('Cookie', as(user.id))
      .send({
        name: 'Pelada',
        nickname: 'Zé',
        primaryPosition: 'FORWARD',
        avatar: { ...BEARDED, shirt: 'FLAMENGO' },
      })
      .expect(400);

    expect(await stored(ze.membership.id)).toMatchObject({
      avatarBeard: 'NONE',
      avatarShirt: 'NEUTRAL',
    });
  });

  it('C6: usuário de outro grupo não muda o boneco de um membro deste grupo', async () => {
    const { group, ze } = await setup();
    const otherGroup = await createGroup(t);
    const stranger = await createUser(t);
    await addMember(t, stranger.id, otherGroup.id, { role: 'ADMIN', nickname: 'Forasteiro' });

    const res = await request(server())
      .patch(patchUrl(group.id, ze.membership.id))
      .set('Cookie', as(stranger.id))
      .send({ avatar: BEARDED });

    expect([403, 404]).toContain(res.status);
    expect(await stored(ze.membership.id)).toMatchObject({
      avatarBeard: 'NONE',
      avatarShirt: 'NEUTRAL',
    });
  });
});
