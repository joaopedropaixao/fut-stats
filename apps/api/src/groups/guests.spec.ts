import {
  lineupSchema,
  lineupSuggestionSchema,
  memberSchema,
  rankingSchema,
  roundDetailSchema,
  rosterMemberSchema,
  roundResultSchema,
  votingViewSchema,
  type Ranking,
  type RoundDetail,
  type VotingView,
} from '@fut-stats/shared';
import request from 'supertest';
import type { Position, RoundStatus, Team } from '../generated/prisma/enums';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

describe('convidados: membro sem conta, votação, ranking e vínculo', () => {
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

  /** Grupo com admin e jogador, mais um admin de outro grupo; a rodada nasce agendada. */
  async function setup(status: RoundStatus = 'SCHEDULED') {
    const group = await createGroup(t);
    const adminUser = await createUser(t);
    const playerUser = await createUser(t);
    const admin = await addMember(t, adminUser.id, group.id, { role: 'ADMIN', nickname: 'Admin' });
    const player = await addMember(t, playerUser.id, group.id, { nickname: 'Jogador' });
    const round = await t.prisma.round.create({
      data: { groupId: group.id, scheduledAt: new Date(Date.now() + DAY_MS), status },
    });
    const otherGroup = await createGroup(t);
    const otherAdminUser = await createUser(t);
    await addMember(t, otherAdminUser.id, otherGroup.id, { role: 'ADMIN', nickname: 'OutroAdm' });
    return { group, adminUser, playerUser, admin, player, round, otherGroup, otherAdminUser };
  }
  type Setup = Awaited<ReturnType<typeof setup>>;

  const guestBody = (over: object = {}) => ({
    nickname: 'Zé',
    primaryPosition: 'GOALKEEPER',
    initialRating: 7.5,
    ...over,
  });
  const postGuest = (groupId: string, roundId: string, userId: string, body: object) =>
    request(server())
      .post(`/api/groups/${groupId}/rounds/${roundId}/guests`)
      .set('Cookie', as(userId))
      .send(body);
  const roundDetail = (s: Setup, roundId: string, userId: string) =>
    request(server()).get(`/api/groups/${s.group.id}/rounds/${roundId}`).set('Cookie', as(userId));

  describe('criar convidado (POST .../rounds/:roundId/guests)', () => {
    it.each(['SCHEDULED', 'TEAMS_PUBLISHED'] as const)(
      'C1: admin cria o convidado com a rodada %s: membership sem conta, Avulso, ativa e confirmada',
      async (status) => {
        const s = await setup(status);

        const res = await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody()).expect(
          201,
        );

        expect(rosterMemberSchema.safeParse(res.body).success).toBe(true);
        expect(res.body).toMatchObject({
          nickname: 'Zé',
          primaryPosition: 'GOALKEEPER',
          initialRating: 7.5,
          playerType: 'CASUAL',
          role: 'PLAYER',
          active: true,
          guest: true,
          isHiredGoalkeeper: false,
        });
        const row = await t.prisma.membership.findUniqueOrThrow({ where: { id: res.body.id } });
        expect(row).toMatchObject({ userId: null, claimCode: null, groupId: s.group.id });
        const attendance = await t.prisma.attendance.findUniqueOrThrow({
          where: { roundId_membershipId: { roundId: s.round.id, membershipId: row.id } },
        });
        expect(attendance.confirmed).toBe(true);

        // a rodada mostra o convidado entre os confirmados, com o selo
        const detail = await roundDetail(s, s.round.id, s.playerUser.id).expect(200);
        expect(roundDetailSchema.safeParse(detail.body).success).toBe(true);
        const confirmed = (detail.body as RoundDetail).attendance.confirmed;
        expect(confirmed.find((m) => m.membershipId === row.id)).toMatchObject({
          nickname: 'Zé',
          guest: true,
        });
        // e a rodada continua no mesmo status (não obriga a despublicar)
        expect((await t.prisma.round.findUniqueOrThrow({ where: { id: s.round.id } })).status).toBe(
          status,
        );
        // o convidado aparece nos membros do grupo, também com o selo
        const members = await request(server())
          .get(`/api/groups/${s.group.id}/members`)
          .set('Cookie', as(s.playerUser.id))
          .expect(200);
        expect(members.body.every((m: unknown) => memberSchema.safeParse(m).success)).toBe(true);
        expect(members.body.find((m: { id: string }) => m.id === row.id).guest).toBe(true);
        expect(members.body.find((m: { id: string }) => m.id === s.player.id).guest).toBe(false);
      },
    );

    it('C1: com os times publicados o convidado aparece como disponível para escalar (sem time)', async () => {
      const s = await setup('TEAMS_PUBLISHED');
      const res = await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody()).expect(201);

      const lineup = await request(server())
        .get(`/api/groups/${s.group.id}/rounds/${s.round.id}/lineup`)
        .set('Cookie', as(s.adminUser.id))
        .expect(200);
      expect(lineupSchema.safeParse(lineup.body).success).toBe(true);
      const unassigned = lineup.body.unassigned as { membershipId: string; guest: boolean }[];
      expect(unassigned.find((m) => m.membershipId === res.body.id)?.guest).toBe(true);
    });

    it('C2: jogador (não admin) recebe 403 e nada é criado', async () => {
      const s = await setup();
      await postGuest(s.group.id, s.round.id, s.playerUser.id, guestBody()).expect(403);
      expect(await t.prisma.membership.count({ where: { userId: null } })).toBe(0);
    });

    it('C3: admin de outro grupo e rodada de outro grupo recebem 404', async () => {
      const s = await setup();
      // admin de outro grupo na rota deste grupo
      await postGuest(s.group.id, s.round.id, s.otherAdminUser.id, guestBody()).expect(404);
      // admin do próprio grupo com a rodada de outro grupo
      const foreign = await t.prisma.round.create({
        data: { groupId: s.otherGroup.id, scheduledAt: new Date(Date.now() + DAY_MS) },
      });
      await postGuest(s.group.id, foreign.id, s.adminUser.id, guestBody()).expect(404);
      // rodada inexistente
      await postGuest(s.group.id, 'nao-existe', s.adminUser.id, guestBody()).expect(404);
      expect(await t.prisma.membership.count({ where: { userId: null } })).toBe(0);
    });

    it('C4: apelido de um ativo do grupo (ignora maiúscula e acento) recebe 409 NICKNAME_TAKEN', async () => {
      const s = await setup();
      await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody({ nickname: 'jogadór' }))
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('NICKNAME_TAKEN'));
      expect(await t.prisma.membership.count({ where: { userId: null } })).toBe(0);

      // convidado também prende o apelido
      await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody()).expect(201);
      await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody({ nickname: 'ZÉ' }))
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('NICKNAME_TAKEN'));
    });

    it.each(['IN_PROGRESS', 'POST_MATCH', 'VOTING', 'CLOSED'] as const)(
      'C5: rodada %s recebe 409 ATTENDANCE_CLOSED (a presença fechada)',
      async (status) => {
        const s = await setup(status);
        await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody())
          .expect(409)
          .expect((res) => expect(res.body.code).toBe('ATTENDANCE_CLOSED'));
        expect(await t.prisma.membership.count({ where: { userId: null } })).toBe(0);
      },
    );

    it.each([
      ['apelido vazio', { nickname: '  ' }],
      ['apelido com mais de 10', { nickname: 'Apelidogrande' }],
      ['nota acima de 10', { initialRating: 10.5 }],
      ['nota abaixo de 0', { initialRating: -0.5 }],
      ['nota fora do passo de 0,5', { initialRating: 6.3 }],
      ['posição inválida', { primaryPosition: 'COACH' }],
      ['sem posição', { primaryPosition: undefined }],
      ['sem nota', { initialRating: undefined }],
    ])('C6: %s recebe 400', async (_name, over) => {
      const s = await setup();
      await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody(over)).expect(400);
      expect(await t.prisma.membership.count({ where: { userId: null } })).toBe(0);
    });
  });

  describe('presença de convidado', () => {
    it('C7: convidado que já veio é confirmado em outra rodada pela rota de presença; nunca cai em "não responderam"', async () => {
      const s = await setup();
      const created = await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody()).expect(
        201,
      );
      const guestId = created.body.id as string;
      const second = await t.prisma.round.create({
        data: { groupId: s.group.id, scheduledAt: new Date(Date.now() + 8 * DAY_MS) },
      });

      // sem presença marcada na outra rodada: não está em "não responderam" (nem em lugar nenhum)
      const before = await roundDetail(s, second.id, s.adminUser.id).expect(200);
      const lists = (before.body as RoundDetail).attendance;
      const ids = (xs: { membershipId: string }[]) => xs.map((m) => m.membershipId);
      expect(ids(lists.pending)).not.toContain(guestId);
      expect(ids(lists.pending)).toEqual(expect.arrayContaining([s.admin.id, s.player.id]));
      expect(ids(lists.confirmed)).not.toContain(guestId);
      expect(ids(lists.declined)).not.toContain(guestId);
      // o jogador com conta que não respondeu segue em "não responderam"
      expect(before.body.confirmedCount).toBe(0);

      // o admin confirma o convidado na outra rodada pela rota que já existe
      const put = (confirmed: boolean) =>
        request(server())
          .put(`/api/groups/${s.group.id}/rounds/${second.id}/attendances/${guestId}`)
          .set('Cookie', as(s.adminUser.id))
          .send({ confirmed });
      const confirmed = await put(true).expect(200);
      expect(ids((confirmed.body as RoundDetail).attendance.confirmed)).toContain(guestId);
      expect(confirmed.body.confirmedCount).toBe(1);

      // desconfirmou: vai para "não vou" e continua fora de "não responderam"
      const declined = await put(false).expect(200);
      expect(ids((declined.body as RoundDetail).attendance.declined)).toContain(guestId);
      expect(ids((declined.body as RoundDetail).attendance.pending)).not.toContain(guestId);

      // jogador comum não mexe na presença do convidado
      await request(server())
        .put(`/api/groups/${s.group.id}/rounds/${second.id}/attendances/${guestId}`)
        .set('Cookie', as(s.playerUser.id))
        .send({ confirmed: true })
        .expect(403);
    });
  });

  describe('seletor de times', () => {
    /** 2 goleiros, 4 zagueiros, 4 alas, 3 meias e 3 atacantes: fecha o 1-2-3-1 com 16 (um goleiro vem como convidado). */
    const POSITIONS_16: Position[] = [
      'GOALKEEPER',
      ...Array<Position>(4).fill('DEFENDER'),
      ...Array<Position>(4).fill('WINGER'),
      ...Array<Position>(3).fill('MIDFIELDER'),
      ...Array<Position>(3).fill('FORWARD'),
    ];

    it('C8: convidado goleiro confirmado entra no seletor, é escalado e publicado com a nota inicial no equilíbrio', async () => {
      const s = await setup();
      // o admin e o jogador viram os 2 primeiros da lista; completa com contas até 15
      const accountIds = [s.admin.id, s.player.id];
      for (let i = 0; i < 13; i += 1) {
        const user = await createUser(t);
        accountIds.push((await addMember(t, user.id, s.group.id, { nickname: `P${i}` })).id);
      }
      for (const [i, id] of accountIds.entries()) {
        await t.prisma.membership.update({
          where: { id },
          data: { primaryPosition: POSITIONS_16[i]! },
        });
      }
      await t.prisma.attendance.createMany({
        data: accountIds.map((membershipId) => ({
          roundId: s.round.id,
          membershipId,
          confirmed: true,
        })),
      });
      const created = await postGuest(
        s.group.id,
        s.round.id,
        s.adminUser.id,
        guestBody({ nickname: 'Goleiro', initialRating: 9 }),
      ).expect(201);
      const guestId = created.body.id as string;

      const base = `/api/groups/${s.group.id}/rounds/${s.round.id}/lineup`;
      const suggestion = await request(server())
        .post(`${base}/suggestion`)
        .set('Cookie', as(s.adminUser.id))
        .send({})
        .expect(200);
      expect(lineupSuggestionSchema.safeParse(suggestion.body).success).toBe(true);
      const { teams } = suggestion.body as {
        teams: Record<
          'WHITE' | 'BLACK',
          { starters: { membershipId: string; position: string }[] }
        >;
      };
      const guestSlot = [...teams.WHITE.starters, ...teams.BLACK.starters].find(
        (x) => x.membershipId === guestId,
      );
      expect(guestSlot).toEqual({ membershipId: guestId, position: 'GOALKEEPER' });

      await request(server())
        .put(base)
        .set('Cookie', as(s.adminUser.id))
        .send(suggestion.body.teams)
        .expect(200);
      const published = await request(server())
        .post(`${base}/publish`)
        .set('Cookie', as(s.adminUser.id))
        .expect(200);
      expect(lineupSchema.safeParse(published.body).success).toBe(true);
      expect(published.body.published).toBe(true);

      const row = await t.prisma.teamPlayer.findFirstOrThrow({
        where: { roundId: s.round.id, membershipId: guestId },
      });
      expect(row).toMatchObject({ position: 'GOALKEEPER', isReserve: false });
      // o jogador comum vê o convidado escalado, com o selo e a nota inicial como nota (sem histórico)
      const seen = await request(server()).get(base).set('Cookie', as(s.playerUser.id)).expect(200);
      const players = [...seen.body.teams.WHITE.starters, ...seen.body.teams.BLACK.starters];
      expect(
        players.find((p: { membershipId: string }) => p.membershipId === guestId),
      ).toMatchObject({ guest: true, rating: 9, nickname: 'Goleiro' });
    });
  });

  describe('votação, resultado, ranking e perfil', () => {
    const ROSTER = [
      { key: 'w1', nickname: 'Alfa', team: 'WHITE', position: 'GOALKEEPER' },
      { key: 'w2', nickname: 'Bruno', team: 'WHITE', position: 'DEFENDER' },
      { key: 'w3', nickname: 'Caio', team: 'WHITE', position: 'FORWARD' },
      { key: 'b1', nickname: 'Edu', team: 'BLACK', position: 'GOALKEEPER' },
      { key: 'b2', nickname: 'Fabio', team: 'BLACK', position: 'DEFENDER' },
      { key: 'b3', nickname: 'Gui', team: 'BLACK', position: 'FORWARD' },
    ] as const satisfies readonly {
      key: string;
      nickname: string;
      team: Team;
      position: Position;
    }[];
    type Key = (typeof ROSTER)[number]['key'];
    const VOTERS: Key[] = ROSTER.map((p) => p.key);

    /** 6 jogadores com conta (Alfa é admin) e o convidado Zeca no Branco, votação aberta há 1 hora. */
    async function votingSetup(opts: { casualsInRanking?: boolean } = {}) {
      const group = await createGroup(t, opts);
      const people = {} as Record<Key, { userId: string; membershipId: string }>;
      for (const p of ROSTER) {
        const user = await createUser(t);
        const m = await addMember(t, user.id, group.id, {
          nickname: p.nickname,
          role: p.key === 'w1' ? 'ADMIN' : 'PLAYER',
          primaryPosition: p.position,
        });
        people[p.key] = { userId: user.id, membershipId: m.id };
      }
      const guest = await t.prisma.membership.create({
        data: {
          groupId: group.id,
          userId: null,
          nickname: 'Zeca',
          primaryPosition: 'MIDFIELDER',
          initialRating: 7,
          playerType: 'CASUAL',
        },
      });
      const round = await t.prisma.round.create({
        data: {
          groupId: group.id,
          scheduledAt: new Date(Date.now() - 2 * DAY_MS),
          status: 'VOTING',
          whiteGoals: 2,
          blackGoals: 1,
          votingOpenedAt: new Date(Date.now() - HOUR_MS),
          teamPlayers: {
            create: [
              ...ROSTER.map((p) => ({
                membershipId: people[p.key].membershipId,
                team: p.team,
                position: p.position,
                isReserve: false,
              })),
              { membershipId: guest.id, team: 'WHITE' as const, position: 'MIDFIELDER' as const },
            ],
          },
        },
      });
      // o convidado fez 2 gols e 1 assistência pelo Branco; o Gui fez o do Preto (os gols batem com o placar 2 x 1)
      await t.prisma.matchEvent.createMany({
        data: [
          { type: 'GOAL', membershipId: guest.id },
          { type: 'GOAL', membershipId: guest.id },
          { type: 'ASSIST', membershipId: guest.id },
          { type: 'GOAL', membershipId: people.b3.membershipId },
        ].map((e) => ({
          roundId: round.id,
          createdById: people.w1.membershipId,
          ...e,
        })) as never,
      });
      return { group, people, guest, round };
    }
    type V = Awaited<ReturnType<typeof votingSetup>>;

    const votingUrl = (v: V) => `/api/groups/${v.group.id}/rounds/${v.round.id}/voting`;
    const viewAs = (v: V, key: Key) =>
      request(server()).get(votingUrl(v)).set('Cookie', as(v.people[key].userId));
    /** Todos dão 6 aos outros, mais o convidado com 8; o Zeca é Craque; o Perna de Pau é o Gui (o Gui vota no Fabio). */
    const castVote = (v: V, key: Key) => {
      const self = v.people[key].membershipId;
      const targets = [...VOTERS.map((k) => v.people[k].membershipId), v.guest.id].filter(
        (id) => id !== self,
      );
      return request(server())
        .put(`${votingUrl(v)}/vote`)
        .set('Cookie', as(v.people[key].userId))
        .send({
          ratings: targets.map((targetId) => ({
            targetId,
            value: targetId === v.guest.id ? 8 : 6,
          })),
          mvpId: v.guest.id,
          flopId: key === 'b3' ? v.people.b2.membershipId : v.people.b3.membershipId,
        });
    };

    it('C9: convidado aparece em players com o selo, é votado e não conta em progress.total nem no "falta votar" do admin', async () => {
      const v = await votingSetup();

      const res = await viewAs(v, 'b1').expect(200);
      const view = res.body as VotingView;
      expect(votingViewSchema.safeParse(view).success).toBe(true);
      expect(view.players).toHaveLength(7);
      expect(view.players.find((p) => p.membershipId === v.guest.id)).toMatchObject({
        nickname: 'Zeca',
        guest: true,
      });
      expect(view.players.filter((p) => p.guest)).toHaveLength(1);
      expect(view.progress).toEqual({ voted: 0, total: 6 });

      const admin = (await viewAs(v, 'w1').expect(200)).body as VotingView;
      expect(admin.pending).toHaveLength(6);
      expect(admin.pending!.map((p) => p.membershipId)).not.toContain(v.guest.id);

      // dá nota ao convidado e o escolhe Craque
      await castVote(v, 'b1').expect(200);
      const after = (await viewAs(v, 'b1').expect(200)).body as VotingView;
      expect(after.progress).toEqual({ voted: 1, total: 6 });
      expect(after.me.vote!.ratings.find((r) => r.targetId === v.guest.id)?.value).toBe(8);
      expect(after.me.vote!.mvpId).toBe(v.guest.id);
    });

    it('C10: quando todos com conta votaram, fecha ALL_VOTED sem esperar o convidado; antes disso segue aberta', async () => {
      const v = await votingSetup();
      for (const key of VOTERS.slice(0, 5)) await castVote(v, key).expect(200);
      expect((await t.prisma.round.findUniqueOrThrow({ where: { id: v.round.id } })).status).toBe(
        'VOTING',
      );

      const last = await castVote(v, VOTERS[5]!).expect(200);
      expect(last.body).toMatchObject({ status: 'CLOSED', closeReason: 'ALL_VOTED' });
      expect((await t.prisma.round.findUniqueOrThrow({ where: { id: v.round.id } })).status).toBe(
        'CLOSED',
      );
    });

    it('C11: depois de fechar, resultado, histórico e perfil trazem notas, lances e prêmios do convidado', async () => {
      const v = await votingSetup({ casualsInRanking: true });
      for (const key of VOTERS) await castVote(v, key).expect(200);

      const result = await request(server())
        .get(`/api/groups/${v.group.id}/rounds/${v.round.id}/voting/result`)
        .set('Cookie', as(v.people.b1.userId))
        .expect(200);
      expect(roundResultSchema.safeParse(result.body).success).toBe(true);
      const zeca = result.body.players.find(
        (p: { membershipId: string }) => p.membershipId === v.guest.id,
      );
      expect(zeca).toMatchObject({
        guest: true,
        score: 8,
        ratingsCount: 6,
        goals: 2,
        assists: 1,
        isMvp: true,
      });
      expect(result.body.votes).toEqual({ voted: 6, total: 6 });

      const history = await request(server())
        .get(`/api/groups/${v.group.id}/history`)
        .set('Cookie', as(v.people.b1.userId))
        .expect(200);
      expect(
        history.body.items[0].mvps.map((m: { membershipId: string }) => m.membershipId),
      ).toEqual([v.guest.id]);

      const stats = await request(server())
        .get(`/api/groups/${v.group.id}/members/${v.guest.id}/stats`)
        .set('Cookie', as(v.people.b1.userId))
        .expect(200);
      expect(stats.body.stats).toMatchObject({ games: 1, goals: 2, assists: 1, mvps: 1 });
      expect(stats.body.stats.average).toBe(8);
    });

    it('C12: com casualsInRanking desligado o convidado fica fora do ranking (perfil 200 sem posição); ligado, entra com as notas', async () => {
      const off = await votingSetup({ casualsInRanking: false });
      for (const key of VOTERS) await castVote(off, key).expect(200);
      const rankingOff = await request(server())
        .get(`/api/groups/${off.group.id}/ranking`)
        .set('Cookie', as(off.people.b1.userId))
        .expect(200);
      expect(rankingSchema.safeParse(rankingOff.body).success).toBe(true);
      expect((rankingOff.body as Ranking).players.map((p) => p.membershipId)).not.toContain(
        off.guest.id,
      );
      const profile = await request(server())
        .get(`/api/groups/${off.group.id}/members/${off.guest.id}/stats`)
        .set('Cookie', as(off.people.b1.userId))
        .expect(200);
      expect(profile.body).toMatchObject({ rank: null, positionRank: null, trend: null });
      expect(profile.body.stats.games).toBe(1);

      const on = await votingSetup({ casualsInRanking: true });
      for (const key of VOTERS) await castVote(on, key).expect(200);
      const rankingOn = await request(server())
        .get(`/api/groups/${on.group.id}/ranking`)
        .set('Cookie', as(on.people.b1.userId))
        .expect(200);
      const zeca = (rankingOn.body as Ranking).players.find((p) => p.membershipId === on.guest.id);
      expect(zeca).toBeDefined();
      expect(zeca!.stats).toMatchObject({ games: 1, ratedGames: 1, average: 8, mvps: 1 });
    });
  });

  describe('editar e desativar convidado', () => {
    async function guestOf(s: Setup) {
      const res = await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody()).expect(201);
      return res.body.id as string;
    }
    const patch = (s: Setup, id: string, body: object) =>
      request(server())
        .patch(`/api/groups/${s.group.id}/members/${id}`)
        .set('Cookie', as(s.adminUser.id))
        .send(body);

    it('C14: mudar o tipo do convidado recebe 409 GUEST_TYPE_FIXED; repetir Avulso e o resto da edição valem', async () => {
      const s = await setup();
      const id = await guestOf(s);

      await patch(s, id, { playerType: 'MONTHLY' })
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('GUEST_TYPE_FIXED'));
      expect((await t.prisma.membership.findUniqueOrThrow({ where: { id } })).playerType).toBe(
        'CASUAL',
      );

      const ok = await patch(s, id, { playerType: 'CASUAL', nickname: 'Zezão', initialRating: 5 });
      expect(ok.status).toBe(200);
      expect(ok.body).toMatchObject({ nickname: 'Zezão', initialRating: 5, guest: true });
    });

    it('C14: desativar o convidado apaga o código do link; gerar link de inativo é 409 MEMBERSHIP_INACTIVE', async () => {
      const s = await setup();
      const id = await guestOf(s);
      const link = await request(server())
        .post(`/api/groups/${s.group.id}/members/${id}/claim-link`)
        .set('Cookie', as(s.adminUser.id))
        .expect(200);
      expect(link.body.code).toEqual(expect.any(String));
      expect((await t.prisma.membership.findUniqueOrThrow({ where: { id } })).claimCode).toBe(
        link.body.code,
      );

      await patch(s, id, { active: false }).expect(200);
      expect((await t.prisma.membership.findUniqueOrThrow({ where: { id } })).claimCode).toBeNull();
      await request(server())
        .get(`/api/guest-claims/${link.body.code}`)
        .set('Cookie', as(s.playerUser.id))
        .expect(404);
      await request(server())
        .post(`/api/groups/${s.group.id}/members/${id}/claim-link`)
        .set('Cookie', as(s.adminUser.id))
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('MEMBERSHIP_INACTIVE'));
    });
  });

  describe('link de vínculo', () => {
    async function guestOf(s: Setup) {
      const res = await postGuest(s.group.id, s.round.id, s.adminUser.id, guestBody()).expect(201);
      return res.body.id as string;
    }
    const claimLink = (groupId: string, membershipId: string, userId: string) =>
      request(server())
        .post(`/api/groups/${groupId}/members/${membershipId}/claim-link`)
        .set('Cookie', as(userId));

    it('C14: admin gera o código; gerar de novo troca o código e o antigo deixa de valer', async () => {
      const s = await setup();
      const id = await guestOf(s);

      const first = await claimLink(s.group.id, id, s.adminUser.id).expect(200);
      const second = await claimLink(s.group.id, id, s.adminUser.id).expect(200);
      expect(first.body.code).not.toBe(second.body.code);
      await request(server())
        .get(`/api/guest-claims/${first.body.code}`)
        .set('Cookie', as(s.playerUser.id))
        .expect(404);
      await request(server())
        .get(`/api/guest-claims/${second.body.code}`)
        .set('Cookie', as(s.playerUser.id))
        .expect(200);
    });

    it('C15: jogador recebe 403; membro com conta 409 NOT_A_GUEST; membro de outro grupo 404', async () => {
      const s = await setup();
      const id = await guestOf(s);
      await claimLink(s.group.id, id, s.playerUser.id).expect(403);
      await claimLink(s.group.id, s.player.id, s.adminUser.id)
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('NOT_A_GUEST'));
      await claimLink(s.group.id, id, s.otherAdminUser.id).expect(404);
      // o admin de outro grupo com o próprio groupId não alcança o convidado deste
      await claimLink(s.otherGroup.id, id, s.otherAdminUser.id).expect(404);
      expect((await t.prisma.membership.findUniqueOrThrow({ where: { id } })).claimCode).toBeNull();
    });

    it('C16: quem não é do grupo vê a prévia e vincula: a mesma membership ganha a conta, com histórico, e o código some', async () => {
      const s = await setup();
      const id = await guestOf(s);
      // histórico do convidado: escalado, nota recebida, lance e presença
      const closed = await t.prisma.round.create({
        data: {
          groupId: s.group.id,
          scheduledAt: new Date(Date.now() - 9 * DAY_MS),
          status: 'CLOSED',
          teamPlayers: {
            create: [
              { membershipId: id, team: 'WHITE', position: 'GOALKEEPER', roundScore: 7 },
              { membershipId: s.player.id, team: 'BLACK', position: 'DEFENDER' },
            ],
          },
          attendances: { create: { membershipId: id, confirmed: true } },
        },
      });
      const vote = await t.prisma.vote.create({
        data: { roundId: closed.id, voterId: s.player.id, mvpId: id, flopId: s.player.id },
      });
      await t.prisma.rating.create({ data: { voteId: vote.id, targetId: id, value: 7 } });
      await t.prisma.matchEvent.create({
        data: { roundId: closed.id, membershipId: id, type: 'GOAL', createdById: s.admin.id },
      });
      const { code } = (await claimLink(s.group.id, id, s.adminUser.id).expect(200)).body;

      const newcomer = await createUser(t);
      const preview = await request(server())
        .get(`/api/guest-claims/${code}`)
        .set('Cookie', as(newcomer.id))
        .expect(200);
      expect(preview.body).toEqual({
        groupName: s.group.name,
        nickname: 'Zé',
        primaryPosition: 'GOALKEEPER',
      });

      const res = await request(server())
        .post(`/api/guest-claims/${code}`)
        .set('Cookie', as(newcomer.id))
        .expect(200);
      expect(res.body).toEqual({ groupId: s.group.id });

      const row = await t.prisma.membership.findUniqueOrThrow({ where: { id } });
      expect(row).toMatchObject({ userId: newcomer.id, claimCode: null, active: true });
      expect(await t.prisma.membership.count({ where: { groupId: s.group.id } })).toBe(3);
      // o histórico é o mesmo (mesmo id): escalação, nota, lance, presenças
      expect(await t.prisma.teamPlayer.count({ where: { membershipId: id } })).toBe(1);
      expect(await t.prisma.rating.count({ where: { targetId: id } })).toBe(1);
      expect(await t.prisma.vote.count({ where: { mvpId: id } })).toBe(1);
      expect(await t.prisma.matchEvent.count({ where: { membershipId: id } })).toBe(1);
      expect(await t.prisma.attendance.count({ where: { membershipId: id } })).toBe(2);
      // agora ele entra no grupo como o jogador e deixou de ser convidado
      const me = await request(server())
        .get(`/api/groups/${s.group.id}`)
        .set('Cookie', as(newcomer.id))
        .expect(200);
      expect(me.body).toMatchObject({ membershipId: id, nickname: 'Zé' });
      const members = await request(server())
        .get(`/api/groups/${s.group.id}/members`)
        .set('Cookie', as(newcomer.id))
        .expect(200);
      expect(members.body.find((m: { id: string }) => m.id === id).guest).toBe(false);
      // o código é de uma vez só
      await request(server())
        .get(`/api/guest-claims/${code}`)
        .set('Cookie', as(newcomer.id))
        .expect(404);
      const another = await createUser(t);
      await request(server())
        .post(`/api/guest-claims/${code}`)
        .set('Cookie', as(another.id))
        .expect(404);
    });

    it('C17: quem já entrou pelo convite e não jogou nada: a membership dele fica inativa e sem conta, e ele assume o convidado', async () => {
      const s = await setup();
      const id = await guestOf(s);
      const newcomer = await createUser(t);
      const empty = await addMember(t, newcomer.id, s.group.id, {
        nickname: 'Novato',
        playerType: 'CASUAL',
      });
      // presença sem jogar não é histórico
      await t.prisma.attendance.create({
        data: { roundId: s.round.id, membershipId: empty.id, confirmed: false },
      });
      const { code } = (await claimLink(s.group.id, id, s.adminUser.id).expect(200)).body;

      await request(server())
        .post(`/api/guest-claims/${code}`)
        .set('Cookie', as(newcomer.id))
        .expect(200)
        .expect((res) => expect(res.body).toEqual({ groupId: s.group.id }));

      expect(
        await t.prisma.membership.findUniqueOrThrow({ where: { id: empty.id } }),
      ).toMatchObject({ active: false, userId: null });
      expect(await t.prisma.membership.findUniqueOrThrow({ where: { id } })).toMatchObject({
        userId: newcomer.id,
        claimCode: null,
        active: true,
      });
    });

    it('C18: quem já tem histórico no grupo recebe 409 ALREADY_MEMBER e nada muda; código usado ou inválido é 404', async () => {
      const s = await setup();
      const id = await guestOf(s);
      const veteran = await createUser(t);
      const old = await addMember(t, veteran.id, s.group.id, { nickname: 'Veterano' });
      const closed = await t.prisma.round.create({
        data: {
          groupId: s.group.id,
          scheduledAt: new Date(Date.now() - 9 * DAY_MS),
          status: 'CLOSED',
          teamPlayers: { create: { membershipId: old.id, team: 'WHITE', position: 'DEFENDER' } },
        },
      });
      expect(closed.id).toBeTruthy();
      const { code } = (await claimLink(s.group.id, id, s.adminUser.id).expect(200)).body;

      await request(server())
        .post(`/api/guest-claims/${code}`)
        .set('Cookie', as(veteran.id))
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('ALREADY_MEMBER'));
      expect(await t.prisma.membership.findUniqueOrThrow({ where: { id: old.id } })).toMatchObject({
        active: true,
        userId: veteran.id,
      });
      expect(await t.prisma.membership.findUniqueOrThrow({ where: { id } })).toMatchObject({
        userId: null,
        claimCode: code,
      });

      // o admin do grupo (mesmo sem histórico) também não solta a conta dele
      await request(server())
        .post(`/api/guest-claims/${code}`)
        .set('Cookie', as(s.adminUser.id))
        .expect(409)
        .expect((res) => expect(res.body.code).toBe('ALREADY_MEMBER'));

      await request(server())
        .get('/api/guest-claims/codigo-que-nao-existe')
        .set('Cookie', as(veteran.id))
        .expect(404);
      await request(server())
        .post('/api/guest-claims/codigo-que-nao-existe')
        .set('Cookie', as(veteran.id))
        .expect(404);
    });

    it('C16: sem sessão não vincula (401)', async () => {
      await request(server()).get('/api/guest-claims/qualquer').expect(401);
      await request(server()).post('/api/guest-claims/qualquer').expect(401);
    });
  });
});
