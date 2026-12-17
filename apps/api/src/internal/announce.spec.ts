import { Logger } from '@nestjs/common';
import { announcePushResultSchema } from '@fut-stats/shared';
import request from 'supertest';
import { PushSender } from '../push/push-sender';
import { createUser } from '../test/auth';
import { disableVapid, enableVapid, FakePushSender } from '../test/fake-push-sender';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';
import { InternalModule } from './internal.module';

const SECRET = 'segredo-do-despertador-dos-testes-0123456789';
const bearer = `Bearer ${SECRET}`;
const alive = 'https://fcm.googleapis.com/fcm/send/viva';
const alive2 = 'https://updates.push.services.mozilla.com/wpush/v2/viva-2';
const dead = 'https://fcm.googleapis.com/fcm/send/morta';
const broken = 'https://web.push.apple.com/quebrada';

const valid = { title: 'Ho ho ho! O Natal chegou', body: 'Tem novidade no app.', url: '/' };

/** Aviso geral da release (natal, item 6): `POST /api/internal/announce`, só à mão, com o sender falso. */
describe('aviso da release: POST /api/internal/announce', () => {
  let t: TestApp;
  let sender: FakePushSender;

  beforeAll(async () => {
    enableVapid();
    t = await createTestApp({
      imports: [InternalModule.forEnvironment(SECRET)],
      overrides: [{ provide: PushSender, useClass: FakePushSender }],
    });
    sender = t.app.get<FakePushSender>(PushSender);
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
    sender.reset();
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await t.app.close();
    disableVapid();
  });

  const announce = () => request(t.app.getHttpServer()).post('/api/internal/announce');

  async function subscribe(endpoint: string, userId?: string) {
    const owner = userId ?? (await createUser(t)).id;
    await t.prisma.pushSubscription.create({
      data: { userId: owner, endpoint, p256dh: 'p', auth: 'a' },
    });
  }

  it('C40: sem segredo, com segredo errado ou com outro esquema: 401 e nada enviado', async () => {
    await subscribe(alive);
    await announce().send(valid).expect(401);
    await announce().set('Authorization', 'Bearer errado').send(valid).expect(401);
    await announce().set('Authorization', `Basic ${SECRET}`).send(valid).expect(401);
    await announce().query({ secret: SECRET }).send(valid).expect(401);
    expect(sender.sent).toHaveLength(0);
    expect(await t.prisma.pushSubscription.count()).toBe(1);
  });

  it('C41: título vazio ou longo demais, texto vazio ou longo, url que não começa com "/": 400 e nada enviado', async () => {
    await subscribe(alive);
    const bad = [
      { ...valid, title: '' },
      { ...valid, title: '   ' },
      { ...valid, title: 'a'.repeat(61) },
      { ...valid, body: '' },
      { ...valid, body: 'b'.repeat(161) },
      { ...valid, url: 'rodadas' },
      { ...valid, url: 'https://exemplo.com/' },
      { ...valid, url: '//exemplo.com' },
      { body: valid.body },
    ];
    for (const body of bad) {
      const res = await announce().set('Authorization', bearer).send(body).expect(400);
      expect({ body, message: res.body.message }).toEqual({ body, message: 'Dados inválidos' });
    }
    expect(sender.sent).toHaveLength(0);
    expect(await t.prisma.pushSubscription.count()).toBe(1);
  });

  it('C42: 4 assinaturas (2 vivas, uma morta, uma com falha): envia às vivas com título, texto e url, apaga a morta, registra a falha e responde { sent, failed, removed }', async () => {
    const shared = await createUser(t);
    await subscribe(alive, shared.id);
    await subscribe(alive2, shared.id); // o mesmo usuário com dois aparelhos: cada um recebe
    await subscribe(dead);
    await subscribe(broken);
    sender.answers.set(dead, 'gone');
    sender.answers.set(broken, 'rejected');
    const logged = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    const res = await announce()
      .set('Authorization', bearer)
      .send({ ...valid, url: '/jogos?x=1' })
      .expect(200);

    expect(announcePushResultSchema.parse(res.body)).toEqual({ sent: 2, failed: 1, removed: 1 });
    expect(sender.sent.map((s) => s.endpoint).sort()).toEqual([alive, alive2].sort());
    for (const { payload } of sender.sent)
      expect(payload).toMatchObject({
        type: 'ANNOUNCEMENT',
        title: valid.title,
        body: valid.body,
        url: '/jogos?x=1',
        tag: 'ANNOUNCEMENT',
      });
    const left = await t.prisma.pushSubscription.findMany({ select: { endpoint: true } });
    expect(left.map((s) => s.endpoint).sort()).toEqual([alive, alive2, broken].sort());
    expect(logged).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'push-announce-failed',
        name: 'WebPushError',
        statusCode: 429,
      }),
    );
    expect(JSON.stringify(logged.mock.calls)).not.toContain(broken);
  });

  it('C42: sem url usa "/" e sem nenhuma assinatura responde zeros', async () => {
    const empty = await announce()
      .set('Authorization', bearer)
      .send({ title: valid.title, body: valid.body })
      .expect(200);
    expect(empty.body).toEqual({ sent: 0, failed: 0, removed: 0 });

    await subscribe(alive);
    await announce()
      .set('Authorization', bearer)
      .send({ title: valid.title, body: valid.body })
      .expect(200);
    expect(sender.sent[0]?.payload.url).toBe('/');
  });

  it('com o push desligado (sem VAPID) responde 503 PUSH_DISABLED: o aviso não parece enviado', async () => {
    disableVapid();
    const off = await createTestApp({
      imports: [InternalModule.forEnvironment(SECRET)],
      overrides: [{ provide: PushSender, useClass: FakePushSender }],
    });
    try {
      const res = await request(off.app.getHttpServer())
        .post('/api/internal/announce')
        .set('Authorization', bearer)
        .send(valid)
        .expect(503);
      expect(res.body).toMatchObject({ code: 'PUSH_DISABLED' });
    } finally {
      await off.app.close();
      enableVapid();
    }
  });
});
