import {
  NOT_OWN_POST_LABEL,
  POST_DAILY_LIMIT_LABEL,
  postListSchema,
  postSchema,
  pushPayloadSchema,
} from '@fut-stats/shared';
import { brasiliaDayStart } from '@fut-stats/domain';
import request from 'supertest';
import { NotificationsService } from '../push/notifications.service';
import { PushSender } from '../push/push-sender';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { disableVapid, enableVapid, FakePushSender } from '../test/fake-push-sender';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';

const HOUR_MS = 60 * 60 * 1000;

interface Person {
  userId: string;
  membershipId: string;
  cookie: string;
}

let seq = 0;

/** Helpers comuns às duas apps de teste (com e sem push). */
function helpers(t: TestApp) {
  const server = () => t.app.getHttpServer();

  /**
   * Grupo "Pelada do Sábado" com a admin Ana, o mensalista Caio, o avulso Davi e a mensalista Eva. Cada um com um
   * aparelho assinado (`endpoint`).
   */
  async function setup() {
    const group = await createGroup(t, { name: 'Pelada do Sábado' });
    const person = async (
      nickname: string,
      role: 'ADMIN' | 'PLAYER',
      playerType: 'MONTHLY' | 'CASUAL' = 'MONTHLY',
    ): Promise<Person & { endpoint: string }> => {
      const user = await createUser(t);
      const member = await addMember(t, user.id, group.id, { nickname, role, playerType });
      seq += 1;
      const endpoint = `https://fcm.googleapis.com/fcm/send/resenha-${seq}`;
      await t.prisma.pushSubscription.create({
        data: { userId: user.id, endpoint, p256dh: 'p256dh', auth: 'auth' },
      });
      return { userId: user.id, membershipId: member.id, cookie: loginAs(t, user.id), endpoint };
    };
    return {
      group,
      person,
      ana: await person('Ana', 'ADMIN'),
      caio: await person('Caio', 'PLAYER', 'MONTHLY'),
      davi: await person('Davi', 'PLAYER', 'CASUAL'),
      eva: await person('Eva', 'PLAYER', 'MONTHLY'),
    };
  }
  type Ctx = Awaited<ReturnType<typeof setup>>;

  const base = (c: Ctx) => `/api/groups/${c.group.id}/posts`;
  const createPost = (c: Ctx, who: Person, body: object = { body: 'Foi um jogaço.' }) =>
    request(server()).post(base(c)).set('Cookie', who.cookie).send(body);
  const editPost = (c: Ctx, who: Person, postId: string, body: object = { body: 'Editada.' }) =>
    request(server())
      .patch(`${base(c)}/${postId}`)
      .set('Cookie', who.cookie)
      .send(body);
  const deletePost = (c: Ctx, who: Person, postId: string) =>
    request(server())
      .delete(`${base(c)}/${postId}`)
      .set('Cookie', who.cookie);
  const listPosts = (c: Ctx, who: Person) =>
    request(server()).get(base(c)).set('Cookie', who.cookie);

  /** Resenha direto no banco, sem o registro (para testar o que não é a criação). */
  const seedPost = (c: Ctx, author: Person, data: { title?: string | null; body?: string } = {}) =>
    t.prisma.post.create({
      data: {
        groupId: c.group.id,
        authorId: author.membershipId,
        title: data.title === undefined ? 'Resenha' : data.title,
        body: data.body ?? 'Foi um jogaço.',
      },
    });

  /** Linhas `POST_CREATED` do registro, como se o jogador tivesse publicado `count` resenhas em `at`. */
  async function logPublished(c: Ctx, who: Person, count: number, at: Date) {
    await t.prisma.auditLog.createMany({
      data: Array.from({ length: count }, () => ({
        groupId: c.group.id,
        actorId: who.membershipId,
        action: 'POST_CREATED' as const,
        createdAt: at,
      })),
    });
  }

  const countLogs = (c: Ctx, action: 'POST_CREATED' | 'POST_EDITED' | 'POST_DELETED') =>
    t.prisma.auditLog.count({ where: { groupId: c.group.id, action } });

  return {
    server,
    setup,
    base,
    createPost,
    editPost,
    deletePost,
    listPosts,
    seedPost,
    logPublished,
    countLogs,
  };
}

describe('resenha-aberta: todo jogador escreve, com limite e aviso', () => {
  let t: TestApp;
  let sender: FakePushSender;
  let notifications: NotificationsService;
  let h: ReturnType<typeof helpers>;

  beforeAll(async () => {
    enableVapid();
    t = await createTestApp({ overrides: [{ provide: PushSender, useClass: FakePushSender }] });
    sender = t.app.get<FakePushSender>(PushSender);
    notifications = t.app.get(NotificationsService);
    h = helpers(t);
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
    sender.reset();
  });

  afterAll(async () => {
    await t.app.close();
    disableVapid();
  });

  /** O dia de Brasília de agora e um instante de "ontem" (1 hora antes de o dia começar). */
  const today = () => brasiliaDayStart(new Date());
  const yesterday = () => new Date(today().getTime() - HOUR_MS);

  describe('criar', () => {
    it('resenha-aberta C5: mensalista e avulso publicam (201), são o autor e deixam `POST_CREATED`', async () => {
      const c = await h.setup();
      for (const [who, nickname] of [
        [c.caio, 'Caio'],
        [c.davi, 'Davi'],
      ] as const) {
        const res = await h
          .createPost(c, who, { title: `de ${nickname}`, body: 'Texto.' })
          .expect(201);
        expect(postSchema.safeParse(res.body).success).toBe(true);
        expect(res.body).toMatchObject({
          title: `de ${nickname}`,
          author: { membershipId: who.membershipId, nickname, role: 'PLAYER' },
          canManage: true,
        });
        const logs = await t.prisma.auditLog.findMany({
          where: { actorId: who.membershipId, action: 'POST_CREATED' },
        });
        expect(logs).toHaveLength(1);
        expect(logs[0]).toMatchObject({
          groupId: c.group.id,
          postId: res.body.id,
          before: null,
          after: { postId: res.body.id, title: `de ${nickname}`, body: 'Texto.' },
        });
      }
      expect(await t.prisma.post.count()).toBe(2);
    });

    it('resenha-aberta C6: com 2 publicadas hoje (uma apagada) a 3ª dá 409 POST_DAILY_LIMIT e nada é gravado', async () => {
      const c = await h.setup();
      const first = await h.createPost(c, c.caio, { body: 'Primeira.' }).expect(201);
      await h.createPost(c, c.caio, { body: 'Segunda.' }).expect(201);
      // Apagar não devolve a vaga.
      await h.deletePost(c, c.caio, first.body.id).expect(204);
      expect(await t.prisma.post.count()).toBe(1);

      const res = await h.createPost(c, c.caio, { body: 'Terceira.' }).expect(409);
      expect(res.body).toMatchObject({ code: 'POST_DAILY_LIMIT', message: POST_DAILY_LIMIT_LABEL });
      expect(await t.prisma.post.count()).toBe(1);
      expect(await h.countLogs(c, 'POST_CREATED')).toBe(2);
      // O limite é por jogador: outro ainda publica.
      await h.createPost(c, c.davi).expect(201);
    });

    it('resenha-aberta C6: a resenha apagada pelo admin também conta para o jogador', async () => {
      const c = await h.setup();
      const a = await h.createPost(c, c.caio).expect(201);
      await h.createPost(c, c.caio).expect(201);
      await h.deletePost(c, c.ana, a.body.id).expect(204);
      await h.createPost(c, c.caio).expect(409);
    });

    it('resenha-aberta C7: 2 publicadas ontem (Brasília) não contam; a virada é exata às 00h00 de Brasília', async () => {
      const c = await h.setup();
      await h.logPublished(c, c.caio, 2, yesterday());
      await h.createPost(c, c.caio).expect(201);
      await h.createPost(c, c.caio).expect(201);
      await h.createPost(c, c.caio).expect(409);

      // Duas gravadas exatamente às 00h00 de hoje já são de hoje.
      await h.logPublished(c, c.davi, 2, today());
      const res = await h.createPost(c, c.davi).expect(409);
      expect(res.body.code).toBe('POST_DAILY_LIMIT');
    });

    it('resenha-aberta C8: admin com 3 publicadas hoje ainda publica', async () => {
      const c = await h.setup();
      for (let i = 0; i < 3; i += 1) await h.createPost(c, c.ana).expect(201);
      await h.createPost(c, c.ana).expect(201);
      expect(await h.countLogs(c, 'POST_CREATED')).toBe(4);
    });

    it('resenha-aberta C8: quem deixa de ser admin passa a ter limite (contando o do dia) e quem vira admin fica sem', async () => {
      const c = await h.setup();
      for (let i = 0; i < 3; i += 1) await h.createPost(c, c.ana).expect(201);
      await t.prisma.membership.update({
        where: { id: c.ana.membershipId },
        data: { role: 'PLAYER' },
      });
      await h.createPost(c, c.ana).expect(409);

      await h.createPost(c, c.caio).expect(201);
      await h.createPost(c, c.caio).expect(201);
      await t.prisma.membership.update({
        where: { id: c.caio.membershipId },
        data: { role: 'ADMIN' },
      });
      await h.createPost(c, c.caio).expect(201);
    });

    it('resenha-aberta C9: jogador com 1 publicada e dois POST juntos: um 201 e um 409', async () => {
      const c = await h.setup();
      await h.createPost(c, c.caio).expect(201);

      const results = await Promise.all([
        h.createPost(c, c.caio, { body: 'A' }),
        h.createPost(c, c.caio, { body: 'B' }),
      ]);
      expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
      expect(await t.prisma.post.count()).toBe(2);
      expect(await h.countLogs(c, 'POST_CREATED')).toBe(2);
    });

    it('resenha-aberta C9: jogador sem nenhuma e 5 POST juntos: dois 201 e três 409', async () => {
      const c = await h.setup();
      const results = await Promise.all(
        Array.from({ length: 5 }, (_, i) => h.createPost(c, c.davi, { body: `Resenha ${i}` })),
      );
      expect(results.map((r) => r.status).sort()).toEqual([201, 201, 409, 409, 409]);
      expect(await t.prisma.post.count()).toBe(2);
    });
  });

  describe('editar e apagar', () => {
    it('resenha-aberta C10: o jogador edita (200) e apaga (204) a própria, com ele como ator do registro', async () => {
      const c = await h.setup();
      const post = await h
        .createPost(c, c.caio, { title: 'Antes', body: 'Texto antes.' })
        .expect(201);

      const edited = await h
        .editPost(c, c.caio, post.body.id, { title: 'Depois', body: 'Texto depois.' })
        .expect(200);
      expect(edited.body).toMatchObject({
        title: 'Depois',
        body: 'Texto depois.',
        author: { membershipId: c.caio.membershipId },
        canManage: true,
      });
      expect(edited.body.editedAt).not.toBeNull();
      const editLog = await t.prisma.auditLog.findFirstOrThrow({
        where: { action: 'POST_EDITED' },
      });
      expect(editLog).toMatchObject({
        actorId: c.caio.membershipId,
        postId: post.body.id,
        before: { postId: post.body.id, title: 'Antes', body: 'Texto antes.' },
        after: { postId: post.body.id, title: 'Depois', body: 'Texto depois.' },
      });

      await h.deletePost(c, c.caio, post.body.id).expect(204);
      expect(await t.prisma.post.count()).toBe(0);
      const deleteLog = await t.prisma.auditLog.findFirstOrThrow({
        where: { action: 'POST_DELETED' },
      });
      expect(deleteLog).toMatchObject({
        actorId: c.caio.membershipId,
        postId: post.body.id,
        before: { authorId: c.caio.membershipId, title: 'Depois', body: 'Texto depois.' },
      });
    });

    it('resenha-aberta C11: o jogador não edita nem apaga a resenha de outro (admin ou jogador): 403 NOT_OWN_POST e nada muda', async () => {
      const c = await h.setup();
      const ofAdmin = await h.seedPost(c, c.ana);
      const ofPlayer = await h.seedPost(c, c.davi);

      for (const post of [ofAdmin, ofPlayer]) {
        const patch = await h.editPost(c, c.caio, post.id).expect(403);
        expect(patch.body).toMatchObject({ code: 'NOT_OWN_POST', message: NOT_OWN_POST_LABEL });
        const del = await h.deletePost(c, c.caio, post.id).expect(403);
        expect(del.body).toMatchObject({ code: 'NOT_OWN_POST', message: NOT_OWN_POST_LABEL });
      }

      const rows = await t.prisma.post.findMany();
      expect(rows).toHaveLength(2);
      expect(rows.every((row) => row.body === 'Foi um jogaço.' && row.editedAt === null)).toBe(
        true,
      );
      expect(await t.prisma.auditLog.count()).toBe(0);
    });

    it('resenha-aberta C12: o admin edita (200) e apaga (204) a resenha de um jogador; o autor continua o jogador e o admin é o ator', async () => {
      const c = await h.setup();
      const post = await h
        .createPost(c, c.caio, { title: 'Do Caio', body: 'Texto do Caio.' })
        .expect(201);

      const edited = await h.editPost(c, c.ana, post.body.id, { body: 'Moderada.' }).expect(200);
      expect(edited.body).toMatchObject({
        body: 'Moderada.',
        author: { membershipId: c.caio.membershipId, nickname: 'Caio' },
        canManage: true,
      });
      const editLog = await t.prisma.auditLog.findFirstOrThrow({
        where: { action: 'POST_EDITED' },
      });
      expect(editLog.actorId).toBe(c.ana.membershipId);

      await h.deletePost(c, c.ana, post.body.id).expect(204);
      const deleteLog = await t.prisma.auditLog.findFirstOrThrow({
        where: { action: 'POST_DELETED' },
      });
      expect(deleteLog).toMatchObject({
        actorId: c.ana.membershipId,
        before: { authorId: c.caio.membershipId, body: 'Moderada.' },
      });
    });
  });

  describe('lista', () => {
    it('resenha-aberta C13: o jogador tem `canManage` só nas próprias e `postsLeftToday` de 2 a 0; o admin, em todas e `null`', async () => {
      const c = await h.setup();
      const ofAdmin = await h.seedPost(c, c.ana, { title: 'Da Ana' });
      const empty = await h.listPosts(c, c.caio).expect(200);
      expect(empty.body.postsLeftToday).toBe(2);

      const mine = await h.createPost(c, c.caio, { title: 'Do Caio', body: 'x' }).expect(201);
      const ofDavi = await h.seedPost(c, c.davi, { title: 'Do Davi' });

      const asPlayer = await h.listPosts(c, c.caio).expect(200);
      expect(postListSchema.safeParse(asPlayer.body).success).toBe(true);
      expect(asPlayer.body.postsLeftToday).toBe(1);
      const canManage = Object.fromEntries(
        asPlayer.body.items.map((p: { id: string; canManage: boolean }) => [p.id, p.canManage]),
      );
      expect(canManage).toEqual({ [mine.body.id]: true, [ofAdmin.id]: false, [ofDavi.id]: false });

      await h.createPost(c, c.caio).expect(201);
      expect((await h.listPosts(c, c.caio).expect(200)).body.postsLeftToday).toBe(0);
      // Apagar não devolve a vaga.
      await h.deletePost(c, c.caio, mine.body.id).expect(204);
      expect((await h.listPosts(c, c.caio).expect(200)).body.postsLeftToday).toBe(0);
      // Os outros não são afetados.
      expect((await h.listPosts(c, c.eva).expect(200)).body.postsLeftToday).toBe(2);

      const asAdmin = await h.listPosts(c, c.ana).expect(200);
      expect(asAdmin.body.postsLeftToday).toBeNull();
      expect(asAdmin.body.items.length).toBeGreaterThan(0);
      expect(asAdmin.body.items.every((p: { canManage: boolean }) => p.canManage)).toBe(true);
    });

    it('resenha-aberta C13: as publicadas de ontem não diminuem as vagas de hoje', async () => {
      const c = await h.setup();
      await h.logPublished(c, c.caio, 2, yesterday());
      expect((await h.listPosts(c, c.caio).expect(200)).body.postsLeftToday).toBe(2);
    });

    it('resenha-aberta C15: autor desativado depois: a resenha continua com o nome e o bonequinho dele', async () => {
      const c = await h.setup();
      await t.prisma.membership.update({
        where: { id: c.caio.membershipId },
        data: { avatarSkin: 'DARK', avatarHair: 'AFRO', avatarHairColor: 'RED' },
      });
      await h.createPost(c, c.caio, { title: 'Antes de sair', body: 'x' }).expect(201);
      await t.prisma.membership.update({
        where: { id: c.caio.membershipId },
        data: { active: false },
      });

      const res = await h.listPosts(c, c.eva).expect(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0]).toMatchObject({
        title: 'Antes de sair',
        author: {
          membershipId: c.caio.membershipId,
          nickname: 'Caio',
          avatar: { skin: 'DARK', hair: 'AFRO', hairColor: 'RED' },
        },
        canManage: false,
      });
      // O admin ainda modera a resenha dele.
      const asAdmin = await h.listPosts(c, c.ana).expect(200);
      expect(asAdmin.body.items[0].canManage).toBe(true);
    });
  });

  describe('acesso', () => {
    it('resenha-aberta C14: membro inativo e usuário de outro grupo recebem 404 em POST, PATCH e DELETE', async () => {
      const c = await h.setup();
      const post = await h.seedPost(c, c.caio);
      const inactive = await createUser(t);
      await addMember(t, inactive.id, c.group.id, { active: false });
      const other = await h.setup();
      const stranger = await createUser(t);

      for (const cookie of [
        loginAs(t, inactive.id),
        other.caio.cookie,
        other.ana.cookie,
        loginAs(t, stranger.id),
      ]) {
        const url = h.base(c);
        await request(h.server()).post(url).set('Cookie', cookie).send({ body: 'x' }).expect(404);
        await request(h.server())
          .patch(`${url}/${post.id}`)
          .set('Cookie', cookie)
          .send({ body: 'x' })
          .expect(404);
        await request(h.server()).delete(`${url}/${post.id}`).set('Cookie', cookie).expect(404);
      }
      expect(await t.prisma.post.count()).toBe(1);
      expect(await t.prisma.auditLog.count()).toBe(0);
      await request(h.server()).post(h.base(c)).send({ body: 'x' }).expect(401);
    });

    it('resenha-aberta C14: resenha de outro grupo dá 404 (não 403) a quem é jogador no próprio grupo', async () => {
      const c = await h.setup();
      const other = await h.setup();
      const foreign = await h.seedPost(other, other.davi);

      // Pelo grupo da própria rota, com o id da resenha de outro grupo.
      await request(h.server())
        .patch(`${h.base(c)}/${foreign.id}`)
        .set('Cookie', c.caio.cookie)
        .send({ body: 'x' })
        .expect(404);
      await request(h.server())
        .delete(`${h.base(c)}/${foreign.id}`)
        .set('Cookie', c.caio.cookie)
        .expect(404);
      expect(await t.prisma.post.count({ where: { id: foreign.id } })).toBe(1);
    });
  });

  describe('aviso (push)', () => {
    /** Aguarda o aviso disparado pela publicação (que sai depois da resposta). */
    const settle = () => notifications.whenIdle();

    it('resenha-aberta C16: jogador publica: avisa os 3 outros ativos, nunca o autor nem o inativo, com apelido e título', async () => {
      const c = await h.setup();
      const inactive = await c.person('Fora', 'PLAYER');
      await t.prisma.membership.update({
        where: { id: inactive.membershipId },
        data: { active: false },
      });

      const res = await h
        .createPost(c, c.caio, { title: 'Que jogo, rapaziada', body: 'Texto.' })
        .expect(201);
      await settle();

      expect(sender.sent.map((s) => s.endpoint).sort()).toEqual(
        [c.ana.endpoint, c.davi.endpoint, c.eva.endpoint].sort(),
      );
      const payload = sender.sent[0]!.payload;
      expect(pushPayloadSchema.safeParse(payload).success).toBe(true);
      expect(payload).toEqual({
        type: 'POST_PUBLISHED',
        title: 'Pelada do Sábado',
        body: 'Caio publicou uma resenha: "Que jogo, rapaziada"',
        url: `/?grupo=${c.group.id}`,
        tag: `POST_PUBLISHED:${res.body.id}`,
      });
    });

    it('resenha-aberta C16: o aviso ignora o convidado (sem conta) e não vai para membros de outro grupo', async () => {
      const c = await h.setup();
      await t.prisma.membership.create({
        data: {
          groupId: c.group.id,
          userId: null,
          nickname: 'Convidado',
          primaryPosition: 'MIDFIELDER',
          secondaryPositions: [],
          initialRating: 6,
        },
      });
      const other = await h.setup();

      await h.createPost(c, c.caio).expect(201);
      await settle();

      const endpoints = sender.sent.map((s) => s.endpoint);
      expect(endpoints).not.toContain(other.ana.endpoint);
      expect(endpoints).not.toContain(other.caio.endpoint);
      expect(endpoints).toHaveLength(3);
    });

    it('resenha-aberta C17: o admin também avisa o grupo (todos menos ele); sem título o texto é o de "no Feed"', async () => {
      const c = await h.setup();
      await h.createPost(c, c.ana, { body: 'Só o texto.' }).expect(201);
      await settle();

      expect(sender.sent.map((s) => s.endpoint).sort()).toEqual(
        [c.caio.endpoint, c.davi.endpoint, c.eva.endpoint].sort(),
      );
      expect(sender.sent[0]!.payload.body).toBe('Ana publicou uma resenha no Feed.');
    });

    it('resenha-aberta C19: editar não avisa ninguém (nem quando o admin edita a de um jogador)', async () => {
      const c = await h.setup();
      const post = await h.createPost(c, c.caio).expect(201);
      await settle();
      sender.reset();

      await h.editPost(c, c.caio, post.body.id).expect(200);
      await h.editPost(c, c.ana, post.body.id, { body: 'Moderada.' }).expect(200);
      await settle();
      expect(sender.sent).toHaveLength(0);
    });

    it('resenha-aberta C19: a publicação recusada pelo limite (409) não avisa ninguém', async () => {
      const c = await h.setup();
      await h.logPublished(c, c.caio, 2, today());
      await h.createPost(c, c.caio).expect(409);
      await settle();
      expect(sender.sent).toHaveLength(0);
    });

    it('resenha-aberta C20: se o envio falha, a resenha é publicada (201) do mesmo jeito', async () => {
      const c = await h.setup();
      for (const who of [c.ana, c.davi, c.eva]) sender.answers.set(who.endpoint, 'error');

      const res = await h.createPost(c, c.caio, { body: 'Publica mesmo assim.' }).expect(201);
      await settle();

      expect(res.body.body).toBe('Publica mesmo assim.');
      expect(await t.prisma.post.count()).toBe(1);
      expect(await h.countLogs(c, 'POST_CREATED')).toBe(1);
    });

    it('resenha-aberta C20: um aparelho que respondeu "sumiu" tem a assinatura apagada, e a resenha segue publicada', async () => {
      const c = await h.setup();
      sender.answers.set(c.eva.endpoint, 'gone');
      await h.createPost(c, c.caio).expect(201);
      await settle();
      expect(await t.prisma.pushSubscription.count({ where: { endpoint: c.eva.endpoint } })).toBe(
        0,
      );
      expect(await t.prisma.pushSubscription.count({ where: { endpoint: c.davi.endpoint } })).toBe(
        1,
      );
    });
  });
});

describe('resenha-aberta: com o push desligado', () => {
  let t: TestApp;
  let sender: FakePushSender;
  let h: ReturnType<typeof helpers>;

  beforeAll(async () => {
    disableVapid();
    t = await createTestApp({ overrides: [{ provide: PushSender, useClass: FakePushSender }] });
    sender = t.app.get<FakePushSender>(PushSender);
    h = helpers(t);
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
  });

  afterAll(async () => {
    await t.app.close();
  });

  it('resenha-aberta C20: com o push desligado a resenha é publicada (201) e nada é enviado', async () => {
    const c = await h.setup();
    const res = await h.createPost(c, c.caio, { body: 'Sem aviso.' }).expect(201);
    await t.app.get(NotificationsService).whenIdle();

    expect(res.body.body).toBe('Sem aviso.');
    expect(await t.prisma.post.count()).toBe(1);
    expect(sender.sent).toHaveLength(0);
  });
});
