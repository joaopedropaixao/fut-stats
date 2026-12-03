import { addMember, createGroup, createUser } from '../test/auth';
import { disableVapid, enableVapid, FakePushSender } from '../test/fake-push-sender';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';
import { NotificationsService } from './notifications.service';
import { PushSender } from './push-sender';

describe('push: convidado (sem conta) nunca recebe aviso', () => {
  let t: TestApp;
  let sender: FakePushSender;
  let notifications: NotificationsService;

  beforeAll(async () => {
    enableVapid();
    t = await createTestApp({ overrides: [{ provide: PushSender, useClass: FakePushSender }] });
    sender = t.app.get<FakePushSender>(PushSender);
    notifications = t.app.get(NotificationsService);
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
    sender.reset();
  });

  afterAll(async () => {
    await t.app.close();
    disableVapid();
  });

  async function setup() {
    const group = await createGroup(t, { name: 'Pelada do Sábado' });
    const admin = await createUser(t);
    const adminMember = await addMember(t, admin.id, group.id, { role: 'ADMIN' });
    const player = await createUser(t);
    const playerMember = await addMember(t, player.id, group.id, { nickname: 'Ana' });
    const endpoints = ['https://fcm.googleapis.com/fcm/send/guest-test-1'];
    await t.prisma.pushSubscription.create({
      data: { userId: player.id, endpoint: endpoints[0]!, p256dh: 'p256dh', auth: 'auth' },
    });
    const guest = await t.prisma.membership.create({
      data: {
        groupId: group.id,
        userId: null,
        nickname: 'Zeca',
        primaryPosition: 'GOALKEEPER',
        initialRating: 6,
        playerType: 'CASUAL',
      },
    });
    const round = await t.prisma.round.create({
      data: {
        groupId: group.id,
        scheduledAt: new Date('2026-10-24T12:00:00.000Z'),
        votingOpenedAt: new Date(),
        teamPlayers: {
          create: [
            { membershipId: playerMember.id, team: 'WHITE', position: 'DEFENDER' },
            { membershipId: guest.id, team: 'BLACK', position: 'GOALKEEPER' },
          ],
        },
      },
    });
    return { group, adminMember, round, endpoints };
  }

  it.each(['ROUND_CREATED', 'TEAMS_PUBLISHED', 'VOTING_OPENED', 'RESULT_OUT'] as const)(
    'C13: %s com convidado na lista e na escalação vai só para quem tem conta, sem quebrar o envio',
    async (type) => {
      const { group, round, adminMember, endpoints } = await setup();

      notifications.notify(type, {
        groupId: group.id,
        roundId: round.id,
        actorId: adminMember.id,
      });
      await notifications.whenIdle();

      expect(sender.sent.map((s) => s.endpoint)).toEqual(endpoints);
    },
  );
});
