import {
  seasonAwardsResultSchema,
  seasonAwardsSummarySchema,
  seasonAwardsViewSchema,
  SEASON_AWARD_CATEGORIES,
  type SeasonAwardsResult,
  type SeasonAwardsView,
} from '@fut-stats/shared';
import request from 'supertest';
import { PushSender } from '../push/push-sender';
import { NotificationsService } from '../push/notifications.service';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { disableVapid, enableVapid, FakePushSender } from '../test/fake-push-sender';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';
import { SeasonAwardsService } from './season-awards.service';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const SEASON = 2026;

interface Person {
  key: string;
  userId: string | null;
  membershipId: string;
  cookie: string;
}

const iso = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString();

/**
 * Grupo da premiação: 3 rodadas encerradas em 2026 (e uma em jan 2027, que não conta) com posições variadas.
 * Ana (admin, atacante), Bia (goleira), Caio, Davi (zagueiros), Edu (ala), Fabi (meio), Gui (atacante avulso), Zeca
 * (convidado, zagueiro avulso), Hugo (inativo, goleiro, jogou) e Ivo (ativo, nunca jogou: vota mas não concorre).
 */
describe('premiação da temporada: votação e liberação', () => {
  let t: TestApp;
  let sender: FakePushSender;

  beforeAll(async () => {
    enableVapid();
    t = await createTestApp({ overrides: [{ provide: PushSender, useClass: FakePushSender }] });
    sender = t.app.get<FakePushSender>(PushSender);
  });

  beforeEach(async () => {
    await resetDatabase(t.prisma);
    sender.reset();
  });

  afterAll(async () => {
    await t.app.close();
    disableVapid();
  });

  const server = () => t.app.getHttpServer();
  const settle = () => t.app.get(NotificationsService).whenIdle();

  async function setup() {
    const group = await createGroup(t, { name: 'Pelada do Sábado' });
    const people: Record<string, Person> = {};
    const add = async (
      key: string,
      data: Parameters<typeof addMember>[3],
      endpoint = true,
    ): Promise<Person> => {
      const user = await createUser(t);
      const member = await addMember(t, user.id, group.id, { nickname: key, ...data });
      if (endpoint) {
        await t.prisma.pushSubscription.create({
          data: {
            userId: user.id,
            endpoint: `https://fcm.googleapis.com/fcm/send/${key}-${group.id}`,
            p256dh: 'p',
            auth: 'a',
          },
        });
      }
      return (people[key] = {
        key,
        userId: user.id,
        membershipId: member.id,
        cookie: loginAs(t, user.id),
      });
    };
    const ana = await add('Ana', { role: 'ADMIN', primaryPosition: 'FORWARD' });
    const bia = await add('Bia', { primaryPosition: 'GOALKEEPER' });
    const caio = await add('Caio', { primaryPosition: 'DEFENDER' });
    const davi = await add('Davi', { primaryPosition: 'DEFENDER' });
    const edu = await add('Edu', { primaryPosition: 'WINGER' });
    const fabi = await add('Fabi', { primaryPosition: 'MIDFIELDER' });
    const gui = await add('Gui', { primaryPosition: 'FORWARD', playerType: 'CASUAL' });
    const hugo = await add('Hugo', { primaryPosition: 'GOALKEEPER', active: false });
    const ivo = await add('Ivo', { primaryPosition: 'MIDFIELDER' });
    const zeca = await t.prisma.membership.create({
      data: {
        groupId: group.id,
        userId: null,
        nickname: 'Zeca',
        primaryPosition: 'DEFENDER',
        initialRating: 6,
        playerType: 'CASUAL',
      },
    });
    people['Zeca'] = { key: 'Zeca', userId: null, membershipId: zeca.id, cookie: '' };

    const id = (p: Person) => p.membershipId;
    const roster = [
      { p: ana, team: 'WHITE', position: 'FORWARD' },
      { p: bia, team: 'WHITE', position: 'GOALKEEPER' },
      { p: caio, team: 'WHITE', position: 'DEFENDER' },
      { p: davi, team: 'WHITE', position: 'DEFENDER' },
      { p: edu, team: 'WHITE', position: 'WINGER' },
      { p: fabi, team: 'BLACK', position: 'MIDFIELDER' },
      { p: gui, team: 'BLACK', position: 'FORWARD' },
      { p: people['Zeca']!, team: 'BLACK', position: 'DEFENDER' },
      { p: hugo, team: 'BLACK', position: 'GOALKEEPER' },
    ] as const;
    const scores: Record<string, number[]> = {
      Ana: [8, 9, 8.5],
      Bia: [7, 7, 7],
      Caio: [6, 6, 6],
      Davi: [6.5, 6.5, 6.5],
      Edu: [7.5, 7.5, 7.5],
      Fabi: [7, 7, 7],
      Gui: [5, 5, 5],
      Zeca: [5.5, 5.5, 5.5],
      Hugo: [6, 6, 6],
    };
    const rounds = [
      { at: '2026-03-07T12:00:00.000Z', white: 3, black: 1 },
      { at: '2026-04-11T12:00:00.000Z', white: 2, black: 1 },
      { at: '2026-05-16T12:00:00.000Z', white: 1, black: 1 },
    ];
    const events: Record<number, { who: Person; type: 'GOAL' | 'ASSIST'; n: number }[]> = {
      0: [
        { who: ana, type: 'GOAL', n: 3 },
        { who: fabi, type: 'ASSIST', n: 2 },
      ],
      1: [{ who: ana, type: 'GOAL', n: 2 }],
      2: [{ who: edu, type: 'GOAL', n: 3 }],
    };
    for (const [i, r] of rounds.entries()) {
      const round = await t.prisma.round.create({
        data: {
          groupId: group.id,
          scheduledAt: new Date(r.at),
          status: 'CLOSED',
          whiteGoals: r.white,
          blackGoals: r.black,
          closedAt: new Date(r.at),
          votingEndReason: 'ADMIN_CLOSED',
          teamPlayers: {
            create: roster.map(({ p, team, position }) => ({
              membershipId: id(p),
              team,
              position,
              roundScore: scores[p.key]![i]!,
              isMvp: p.key === 'Ana' && i < 2,
            })),
          },
        },
      });
      await t.prisma.matchEvent.createMany({
        data: (events[i] ?? []).flatMap((e) =>
          Array.from({ length: e.n }, () => ({
            roundId: round.id,
            membershipId: id(e.who),
            type: e.type,
            createdById: id(ana),
          })),
        ),
      });
    }
    // Janeiro de 2027: 1 jan 00h30 em Brasília não conta na Temporada 1; o Edu faria 10 gols.
    const jan = await t.prisma.round.create({
      data: {
        groupId: group.id,
        scheduledAt: new Date('2027-01-01T03:30:00.000Z'),
        status: 'CLOSED',
        whiteGoals: 10,
        blackGoals: 0,
        closedAt: new Date('2027-01-02T12:00:00.000Z'),
        votingEndReason: 'ADMIN_CLOSED',
        teamPlayers: {
          create: [{ membershipId: id(edu), team: 'WHITE', position: 'WINGER', roundScore: 10 }],
        },
      },
    });
    await t.prisma.matchEvent.createMany({
      data: Array.from({ length: 10 }, () => ({
        roundId: jan.id,
        membershipId: id(edu),
        type: 'GOAL' as const,
        createdById: id(ana),
      })),
    });

    // Outro grupo: quem é só de lá não vê nada deste.
    const otherGroup = await createGroup(t);
    const outsiderUser = await createUser(t);
    await addMember(t, outsiderUser.id, otherGroup.id, { role: 'ADMIN' });
    const outsider: Person = {
      key: 'Fora',
      userId: outsiderUser.id,
      membershipId: 'x',
      cookie: loginAs(t, outsiderUser.id),
    };
    return {
      group,
      people,
      ana,
      bia,
      caio,
      davi,
      edu,
      fabi,
      gui,
      hugo,
      ivo,
      zeca: people['Zeca']!,
      outsider,
    };
  }

  type Ctx = Awaited<ReturnType<typeof setup>>;

  const base = (c: Ctx) => `/api/groups/${c.group.id}/season-awards`;
  const get = (c: Ctx, who: Person, path = `/${SEASON}`) =>
    request(server())
      .get(base(c) + path)
      .set('Cookie', who.cookie);
  const post = (c: Ctx, who: Person, path: string, body: object = {}) =>
    request(server())
      .post(base(c) + path)
      .set('Cookie', who.cookie)
      .send(body);
  const patch = (c: Ctx, who: Person, body: object) =>
    request(server())
      .patch(`${base(c)}/${SEASON}`)
      .set('Cookie', who.cookie)
      .send(body);
  const put = (c: Ctx, who: Person, body: object) =>
    request(server())
      .put(`${base(c)}/${SEASON}/ballot`)
      .set('Cookie', who.cookie)
      .send(body);

  const open = (c: Ctx, body: object = { deadline: iso(7 * DAY_MS) }) =>
    post(c, c.ana, `/${SEASON}/open`, body);

  /** Cédula válida a partir do que a tela mostra: as primeiras escolhas de cada categoria (ou as de `choose`). */
  async function ballotOf(
    c: Ctx,
    who: Person,
    choose: (category: string, ids: string[]) => string[] = (_, ids) => ids,
  ) {
    const view = (await get(c, who)).body as SeasonAwardsView;
    return {
      picks: view.ballot.map((b) => ({
        category: b.category,
        candidateIds: choose(
          b.category,
          b.candidates.map((cand) => cand.membershipId),
        ).slice(0, b.picks),
      })),
    };
  }

  const vote = async (c: Ctx, who: Person, choose?: Parameters<typeof ballotOf>[2]) =>
    put(c, who, await ballotOf(c, who, choose));

  /** Abre, deixa o grupo votar do jeito que o teste quer e vence o prazo (o relógio do banco, não o do teste). */
  const expire = (c: Ctx) =>
    t.prisma.seasonAwards.update({
      where: { groupId_season: { groupId: c.group.id, season: SEASON } },
      data: { deadline: new Date(Date.now() - 1000) },
    });

  const winnerCount = (c: Ctx) =>
    t.prisma.seasonAwardWinner.count({ where: { awards: { groupId: c.group.id } } });

  describe('abrir', () => {
    it('V9: o admin abre com o padrão: 201, VOTING, categorias padrão e push AWARDS_OPENED a quem vota (sem o admin)', async () => {
      const c = await setup();
      const res = await open(c);
      expect(res.status).toBe(201);
      const view = seasonAwardsViewSchema.parse(res.body);
      expect(view).toMatchObject({
        season: SEASON,
        seasonNumber: 1,
        status: 'VOTING',
        hasBallots: false,
        revealStarted: false,
        endReason: null,
        closedAt: null,
      });
      expect(view.config.map((x) => x.category)).toEqual([...SEASON_AWARD_CATEGORIES]);
      expect(view.config).toHaveLength(14);
      expect(view.config.every((x) => x.enabled)).toBe(true);
      expect(view.config.find((x) => x.category === 'DEFENDERS')).toMatchObject({
        source: 'VOTE',
        picks: 2,
        label: 'Melhores zagueiros',
      });
      expect(view.config.find((x) => x.category === 'TOP_SCORER')).toMatchObject({
        source: 'DATA',
        picks: 1,
        label: 'Artilheiro',
      });
      // Ana (admin), Bia, Caio, Davi, Edu, Fabi, Gui, Hugo (inativo) e Ivo têm aparelho; o convidado não tem conta.
      expect(view.progress).toEqual({ voted: 0, total: 8 });
      expect(view.permissions).toEqual({
        open: false,
        edit: true,
        editCategories: true,
        close: true,
        reveal: false,
      });

      await settle();
      const sent = sender.sent.map((s) => s.endpoint).sort();
      expect(sent).toEqual(
        ['Bia', 'Caio', 'Davi', 'Edu', 'Fabi', 'Gui', 'Ivo']
          .map((k) => `https://fcm.googleapis.com/fcm/send/${k}-${c.group.id}`)
          .sort(),
      );
      expect(sender.sent[0]!.payload).toMatchObject({
        type: 'AWARDS_OPENED',
        title: 'Pelada do Sábado',
        url: `/premiacao/${SEASON}?grupo=${encodeURIComponent(c.group.id)}`,
        tag: `AWARDS_OPENED:${c.group.id}:${SEASON}`,
      });
    });

    it('V9: o admin muda o padrão ao abrir (categorias ligadas e vagas)', async () => {
      const c = await setup();
      const res = await open(c, {
        deadline: iso(3 * DAY_MS),
        categories: [
          { category: 'TOP_ASSISTS', enabled: false },
          { category: 'WINGERS', picks: 1 },
          { category: 'BREAKTHROUGH', enabled: false },
        ],
      });
      expect(res.status).toBe(201);
      const config = new Map((res.body as SeasonAwardsView).config.map((x) => [x.category, x]));
      expect(config.get('TOP_ASSISTS')?.enabled).toBe(false);
      expect(config.get('WINGERS')?.picks).toBe(1);
      expect(config.get('BREAKTHROUGH')?.enabled).toBe(false);
    });

    it('V10: jogador não abre (403 NOT_ADMIN)', async () => {
      const c = await setup();
      const res = await post(c, c.bia, `/${SEASON}/open`, { deadline: iso(DAY_MS) });
      expect(res.status).toBe(403);
      expect(res.body).toMatchObject({ code: 'NOT_ADMIN' });
    });

    it('V10: configuração inválida é 400 com o código', async () => {
      const c = await setup();
      const bad = async (body: object) => (await open(c, body)).body as { code: string };
      expect(await bad({ deadline: iso(-HOUR_MS) })).toMatchObject({ code: 'INVALID_DEADLINE' });
      expect(await bad({ deadline: iso(HOUR_MS / 2) })).toMatchObject({ code: 'INVALID_DEADLINE' });
      expect(await bad({ deadline: iso(31 * DAY_MS) })).toMatchObject({ code: 'INVALID_DEADLINE' });
      expect(
        await bad({ deadline: iso(DAY_MS), categories: [{ category: 'DEFENDERS', picks: 4 }] }),
      ).toMatchObject({ code: 'INVALID_PICKS' });
      expect(
        await bad({
          deadline: iso(DAY_MS),
          categories: SEASON_AWARD_CATEGORIES.map((category) => ({ category, enabled: false })),
        }),
      ).toMatchObject({ code: 'NO_CATEGORIES' });
      const res = await open(c, { deadline: 'amanhã' });
      expect(res.status).toBe(400);
      expect(await t.prisma.seasonAwards.count()).toBe(0);
    });

    it('V10: segunda abertura é 409 AWARDS_ALREADY_OPEN', async () => {
      const c = await setup();
      expect((await open(c)).status).toBe(201);
      const again = await open(c);
      expect(again.status).toBe(409);
      expect(again.body).toMatchObject({ code: 'AWARDS_ALREADY_OPEN' });
      expect(await t.prisma.seasonAwards.count()).toBe(1);
    });

    it('V10: temporada que ainda não começou é 400 SEASON_NOT_STARTED; temporada inválida, INVALID_SEASON', async () => {
      const c = await setup();
      const future = await post(c, c.ana, '/2100/open', { deadline: iso(DAY_MS) });
      expect(future.status).toBe(400);
      expect(future.body).toMatchObject({ code: 'SEASON_NOT_STARTED' });
      const invalid = await get(c, c.ana, '/abc');
      expect(invalid.status).toBe(400);
      expect(invalid.body).toMatchObject({ code: 'INVALID_SEASON' });
    });

    it('antes de abrir, a tela mostra NOT_OPEN com o padrão e o admin pode abrir', async () => {
      const c = await setup();
      const admin = seasonAwardsViewSchema.parse((await get(c, c.ana)).body);
      expect(admin).toMatchObject({
        status: 'NOT_OPEN',
        deadline: null,
        ballot: [],
        pending: null,
      });
      expect(admin.permissions.open).toBe(true);
      const player = seasonAwardsViewSchema.parse((await get(c, c.bia)).body);
      expect(player.permissions.open).toBe(false);
      expect((await get(c, c.ana, '/current')).body).toBeNull();
    });
  });

  describe('votar', () => {
    it('V11: o jogador manda a cédula e depois outra; vale a última e o "X de Y" conta 1', async () => {
      const c = await setup();
      await open(c);
      const first = await vote(c, c.bia);
      expect(first.status).toBe(200);
      const view = seasonAwardsViewSchema.parse(first.body);
      expect(view.me).toMatchObject({ voted: true, canVote: true });
      expect(view.progress).toEqual({ voted: 1, total: 8 });

      const second = await vote(c, c.bia, (_, ids) => [...ids].reverse());
      expect(second.status).toBe(200);
      const after = seasonAwardsViewSchema.parse(second.body);
      expect(after.progress).toEqual({ voted: 1, total: 8 });
      const defenders = after.me.picks!.find((p) => p.category === 'DEFENDERS')!;
      expect(defenders.candidateIds).toEqual([c.zeca.membershipId, c.davi.membershipId]);
      // Só uma cédula e 7 escolhas gravadas por categoria da cédula dela (sem a vaga que ela mesma ocuparia).
      expect(await t.prisma.seasonAwardsBallot.count()).toBe(1);
      expect(await t.prisma.seasonAwardsPick.count({ where: { category: 'DEFENDERS' } })).toBe(2);
    });

    it('V3 (API): a cédula tem só quem joga na temporada, pela posição principal, sem o próprio votante', async () => {
      const c = await setup();
      await open(c);
      const view = seasonAwardsViewSchema.parse((await get(c, c.caio)).body);
      const cat = (name: string) =>
        view.ballot.find((b) => b.category === name)?.candidates.map((x) => x.nickname);
      expect(cat('GOALKEEPER')).toEqual(['Bia']); // Hugo é inativo
      expect(cat('DEFENDERS')).toEqual(['Davi', 'Zeca']); // sem o próprio Caio
      expect(cat('WINGERS')).toEqual(['Edu']);
      expect(view.ballot.find((b) => b.category === 'WINGERS')?.picks).toBe(1); // só há 1 candidato
      expect(cat('MIDFIELDER')).toEqual(['Fabi']); // Ivo nunca jogou
      expect(cat('FORWARD')).toEqual(['Ana', 'Gui']);
      expect(cat('CASUAL_OF_THE_YEAR')).toEqual(['Gui', 'Zeca']); // só avulsos; o convidado entra
      expect(
        view.ballot.find((b) => b.category === 'CASUAL_OF_THE_YEAR')!.candidates[1]!.guest,
      ).toBe(true);
      expect(cat('BREAKTHROUGH')).toHaveLength(7);
      expect(cat('PLAYER_OF_THE_YEAR')).toHaveLength(7);
      // Quem é a única opção da categoria não a recebe: Bia sem goleiro, Edu sem ala.
      const bia = seasonAwardsViewSchema.parse((await get(c, c.bia)).body);
      expect(bia.ballot.map((b) => b.category)).not.toContain('GOALKEEPER');
      const edu = seasonAwardsViewSchema.parse((await get(c, c.edu)).body);
      expect(edu.ballot.map((b) => b.category)).not.toContain('WINGERS');
    });

    it('V4 (API): cédula inválida é 400 com o código e todos os problemas', async () => {
      const c = await setup();
      await open(c);
      const ok = await ballotOf(c, c.caio);
      const picks = ok.picks
        .filter((p) => p.category !== 'FORWARD')
        .map((p) => {
          if (p.category === 'DEFENDERS') return { ...p, candidateIds: [p.candidateIds[0]!] };
          if (p.category === 'GOALKEEPER') return { ...p, candidateIds: [c.caio.membershipId] };
          return p;
        });
      const res = await put(c, c.caio, { picks });
      expect(res.status).toBe(400);
      const codes = (res.body as { issues: { code: string }[] }).issues.map((i) => i.code);
      expect(codes).toEqual(
        expect.arrayContaining(['WRONG_PICK_COUNT', 'SELF_VOTE', 'MISSING_CATEGORY']),
      );
      expect(res.body).toMatchObject({ code: expect.any(String), message: expect.any(String) });
      expect(await t.prisma.seasonAwardsBallot.count()).toBe(0);
    });

    it('V4 (API): com menos candidatos que escolhas, a cédula exige o mínimo (alas 2 e só o Edu concorre: pede 1)', async () => {
      const c = await setup();
      await open(c);
      const view = seasonAwardsViewSchema.parse((await get(c, c.caio)).body);
      expect(view.ballot.find((b) => b.category === 'WINGERS')).toMatchObject({ picks: 1 });
      const ok = await ballotOf(c, c.caio);
      const wingers = ok.picks.find((p) => p.category === 'WINGERS')!;
      expect(wingers.candidateIds).toEqual([c.edu.membershipId]);
      expect((await put(c, c.caio, ok)).status).toBe(200);

      const two = ok.picks.map((p) =>
        p.category === 'WINGERS'
          ? { ...p, candidateIds: [c.edu.membershipId, c.fabi.membershipId] }
          : p,
      );
      const res = await put(c, c.caio, { picks: two });
      expect(res.status).toBe(400);
      const codes = (res.body as { issues: { code: string }[] }).issues.map((i) => i.code);
      expect(codes).toEqual(expect.arrayContaining(['WRONG_PICK_COUNT', 'NOT_A_CANDIDATE']));
    });

    it('V4 (API): voto em quem não concorre e candidato repetido', async () => {
      const c = await setup();
      await open(c);
      const ok = await ballotOf(c, c.caio);
      const bad = ok.picks.map((p) => {
        if (p.category === 'FORWARD') return { ...p, candidateIds: [c.ivo.membershipId] };
        if (p.category === 'DEFENDERS')
          return { ...p, candidateIds: [c.davi.membershipId, c.davi.membershipId] };
        return p;
      });
      const res = await put(c, c.caio, { picks: bad });
      expect(res.status).toBe(400);
      const codes = (res.body as { issues: { code: string }[] }).issues.map((i) => i.code);
      expect(codes).toEqual(expect.arrayContaining(['NOT_A_CANDIDATE', 'DUPLICATE_PICK']));
    });

    it('V12: inativo e usuário de outro grupo levam 404 ao ler e ao votar', async () => {
      const c = await setup();
      await open(c);
      for (const who of [c.hugo, c.outsider]) {
        expect((await get(c, who)).status).toBe(404);
        expect((await get(c, who, '/current')).status).toBe(404);
        expect((await get(c, who, `/${SEASON}/result`)).status).toBe(404);
        expect((await put(c, who, { picks: [] })).status).toBe(404);
        expect((await post(c, who, `/${SEASON}/open`, { deadline: iso(DAY_MS) })).status).toBe(404);
      }
    });

    it('votar sem premiação aberta é 409 AWARDS_NOT_OPEN', async () => {
      const c = await setup();
      const res = await put(c, c.bia, { picks: [] });
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({ code: 'AWARDS_NOT_OPEN' });
    });

    it('V13: prazo vencido e ninguém fechou: o voto fecha (DEADLINE_PASSED), grava os vencedores e responde 409 AWARDS_CLOSED', async () => {
      const c = await setup();
      await open(c);
      const ballot = await ballotOf(c, c.bia);
      await expire(c);
      const res = await put(c, c.bia, ballot);
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({ code: 'AWARDS_CLOSED' });
      const awards = await t.prisma.seasonAwards.findFirstOrThrow({
        where: { groupId: c.group.id },
      });
      expect(awards.closedAt).not.toBeNull();
      expect(awards.endReason).toBe('DEADLINE_PASSED');
      expect(await winnerCount(c)).toBeGreaterThan(0);
      // O voto recusado não foi gravado.
      expect(await t.prisma.seasonAwardsBallot.count()).toBe(0);
    });

    it('V13: quem abre a tela depois do prazo também fecha', async () => {
      const c = await setup();
      await open(c);
      await expire(c);
      const view = seasonAwardsViewSchema.parse((await get(c, c.bia)).body);
      expect(view.status).toBe('CLOSED');
      expect(view.endReason).toBe('DEADLINE_PASSED');
    });

    it('V14: prazo vencido, GET e tick ao mesmo tempo: um fechamento só, vencedores gravados uma vez', async () => {
      const c = await setup();
      await open(c);
      await vote(c, c.bia);
      await vote(c, c.caio);
      await expire(c);
      const service = t.app.get(SeasonAwardsService);
      const results = await Promise.all([
        get(c, c.bia),
        get(c, c.ana),
        service.closeDue(new Date()),
        get(c, c.caio, `/${SEASON}/result`),
        service.closeDue(new Date()),
      ]);
      expect(results[0].status).toBe(200);
      expect(results[1].status).toBe(200);
      expect(results[3].status).toBe(200);
      const closed = [results[2], results[4]] as { closed: number; failed: number }[];
      expect(closed.every((r) => r.failed === 0)).toBe(true);
      expect(closed[0]!.closed + closed[1]!.closed).toBeLessThanOrEqual(1);
      const rows = await t.prisma.seasonAwardWinner.findMany({
        where: { awards: { groupId: c.group.id } },
        select: { category: true, membershipId: true },
      });
      expect(new Set(rows.map((r) => `${r.category}:${r.membershipId}`)).size).toBe(rows.length);
      // Fechar de novo não grava nada a mais.
      const before = rows.length;
      await service.closeDue(new Date());
      await get(c, c.ana);
      expect(await winnerCount(c)).toBe(before);
    });

    it('o despertador (closeDue) fecha a votação vencida e conta uma', async () => {
      const c = await setup();
      await open(c);
      const service = t.app.get(SeasonAwardsService);
      expect(await service.closeDue(new Date())).toEqual({ closed: 0, failed: 0 });
      await expire(c);
      expect(await service.closeDue(new Date())).toEqual({ closed: 1, failed: 0 });
      expect(await service.closeDue(new Date())).toEqual({ closed: 0, failed: 0 });
    });
  });

  describe('configurar enquanto aberta', () => {
    it('V15: o admin adia o prazo; muda categorias sem votos; com 1 voto, só os dos números', async () => {
      const c = await setup();
      await open(c);
      const newDeadline = iso(10 * DAY_MS);
      const moved = await patch(c, c.ana, { deadline: newDeadline });
      expect(moved.status).toBe(200);
      expect((moved.body as SeasonAwardsView).deadline).toBe(newDeadline);

      const edited = await patch(c, c.ana, {
        categories: [
          { category: 'WINGERS', enabled: false },
          { category: 'DEFENDERS', picks: 3 },
          { category: 'TOP_ASSISTS', enabled: false },
        ],
      });
      expect(edited.status).toBe(200);
      const config = new Map((edited.body as SeasonAwardsView).config.map((x) => [x.category, x]));
      expect(config.get('WINGERS')?.enabled).toBe(false);
      expect(config.get('DEFENDERS')?.picks).toBe(3);
      expect(config.get('TOP_ASSISTS')?.enabled).toBe(false);

      expect((await vote(c, c.bia)).status).toBe(200);
      const blocked = await patch(c, c.ana, {
        categories: [{ category: 'FORWARD', enabled: false }],
      });
      expect(blocked.status).toBe(409);
      expect(blocked.body).toMatchObject({ code: 'AWARDS_HAS_BALLOTS' });
      const sameValue = await patch(c, c.ana, {
        categories: [{ category: 'FORWARD', enabled: true }],
      });
      expect(sameValue.status).toBe(200);
      const dataOnly = await patch(c, c.ana, {
        categories: [{ category: 'MOST_WINS', enabled: false }],
      });
      expect(dataOnly.status).toBe(200);
      const view = dataOnly.body as SeasonAwardsView;
      expect(view.hasBallots).toBe(true);
      expect(view.permissions.editCategories).toBe(false);
      expect(view.permissions.edit).toBe(true);
    });

    it('V15: configuração inválida, jogador, fora do momento', async () => {
      const c = await setup();
      expect((await patch(c, c.ana, { deadline: iso(DAY_MS) })).body).toMatchObject({
        code: 'AWARDS_NOT_OPEN',
      });
      await open(c);
      const player = await patch(c, c.bia, { deadline: iso(DAY_MS) });
      expect(player.status).toBe(403);
      expect(player.body).toMatchObject({ code: 'NOT_ADMIN' });
      const bad = await patch(c, c.ana, { deadline: iso(-DAY_MS) });
      expect(bad.status).toBe(400);
      expect(bad.body).toMatchObject({ code: 'INVALID_DEADLINE' });
      await post(c, c.ana, `/${SEASON}/close`);
      const closed = await patch(c, c.ana, { deadline: iso(DAY_MS) });
      expect(closed.status).toBe(409);
      expect(closed.body).toMatchObject({ code: 'AWARDS_CLOSED' });
    });

    it('V16: o admin encerra antes do prazo: CLOSED com ADMIN_CLOSED', async () => {
      const c = await setup();
      await open(c);
      await vote(c, c.bia);
      const res = await post(c, c.ana, `/${SEASON}/close`);
      expect(res.status).toBe(200);
      const view = seasonAwardsViewSchema.parse(res.body);
      expect(view).toMatchObject({ status: 'CLOSED', endReason: 'ADMIN_CLOSED' });
      expect(view.closedAt).not.toBeNull();
      expect(view.permissions).toMatchObject({ edit: false, close: false, reveal: true });
      // Não fecha quando todos votam, só no prazo ou pelo admin; já fechada, fechar de novo é 409.
      const again = await post(c, c.ana, `/${SEASON}/close`);
      expect(again.status).toBe(409);
      expect(again.body).toMatchObject({ code: 'AWARDS_CLOSED' });
      expect((await post(c, c.bia, `/${SEASON}/close`)).status).toBe(403);
    });

    it('fechar sem abrir é 409 AWARDS_NOT_OPEN', async () => {
      const c = await setup();
      const res = await post(c, c.ana, `/${SEASON}/close`);
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({ code: 'AWARDS_NOT_OPEN' });
    });

    it('depois de fechada ninguém mais vota (409 AWARDS_CLOSED)', async () => {
      const c = await setup();
      await open(c);
      const ballot = await ballotOf(c, c.bia);
      await post(c, c.ana, `/${SEASON}/close`);
      const res = await put(c, c.bia, ballot);
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({ code: 'AWARDS_CLOSED' });
    });
  });

  describe('apuração e resultado', () => {
    /** Votação com resultado conhecido: Caio e Davi levam zagueiro; Fabi o meio; Gui o avulso. */
    async function closedWithVotes() {
      const c = await setup();
      await open(c);
      const byVoter: Record<string, (category: string, ids: string[]) => string[]> = {};
      const prefer =
        (names: Record<string, string[]>) =>
        (category: string, ids: string[]): string[] => {
          const want = (names[category] ?? []).map((n) => c.people[n]!.membershipId);
          return [...want, ...ids.filter((x) => !want.includes(x))];
        };
      byVoter['Bia'] = prefer({
        DEFENDERS: ['Caio', 'Davi'],
        CASUAL_OF_THE_YEAR: ['Gui'],
        PLAYER_OF_THE_YEAR: ['Ana'],
      });
      byVoter['Edu'] = prefer({
        DEFENDERS: ['Caio', 'Zeca'],
        CASUAL_OF_THE_YEAR: ['Gui'],
        PLAYER_OF_THE_YEAR: ['Ana'],
      });
      byVoter['Ivo'] = prefer({
        DEFENDERS: ['Davi', 'Caio'],
        CASUAL_OF_THE_YEAR: ['Zeca'],
        PLAYER_OF_THE_YEAR: ['Edu'],
      });
      for (const name of ['Bia', 'Edu', 'Ivo']) {
        const res = await vote(c, c.people[name]!, byVoter[name]);
        expect(res.status).toBe(200);
      }
      const closed = await post(c, c.ana, `/${SEASON}/close`);
      expect(closed.status).toBe(200);
      return c;
    }

    it('V17: fechada e nada liberado: o resultado traz todas as categorias trancadas e nenhum vencedor (jogador e admin)', async () => {
      const c = await closedWithVotes();
      for (const who of [c.bia, c.ana]) {
        const res = await get(c, who, `/${SEASON}/result`);
        expect(res.status).toBe(200);
        const result = seasonAwardsResultSchema.parse(res.body);
        expect(result.awards.map((a) => a.category)).toEqual([...SEASON_AWARD_CATEGORIES]);
        expect(
          result.awards.every((a) => !a.revealed && a.winners === null && a.podium === null),
        ).toBe(true);
        expect(result.votes).toEqual({ voted: 3, total: 8 });
      }
    });

    it('V17: o resultado antes do fechamento é 409 AWARDS_NOT_CLOSED', async () => {
      const c = await setup();
      expect((await get(c, c.bia, `/${SEASON}/result`)).body).toMatchObject({
        code: 'AWARDS_NOT_CLOSED',
      });
      await open(c);
      const res = await get(c, c.bia, `/${SEASON}/result`);
      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({ code: 'AWARDS_NOT_CLOSED' });
    });

    it('V18: liberar um prêmio abre só o Artilheiro e avisa uma vez; depois liberar tudo não avisa de novo', async () => {
      const c = await closedWithVotes();
      await settle();
      sender.reset();

      const first = await post(c, c.ana, `/${SEASON}/reveal`, { category: 'TOP_SCORER' });
      expect(first.status).toBe(200);
      const one = seasonAwardsResultSchema.parse(first.body);
      expect(one.awards.filter((a) => a.revealed).map((a) => a.category)).toEqual(['TOP_SCORER']);
      const scorer = one.awards.find((a) => a.category === 'TOP_SCORER')!;
      expect(scorer.winners).toHaveLength(1);
      expect(scorer.winners![0]).toMatchObject({
        nickname: 'Ana',
        rank: 1,
        value: 5,
        votes: null,
        isMe: true,
      });
      expect(scorer.podium!.map((w) => [w.nickname, w.rank, w.value])).toEqual([
        ['Ana', 1, 5],
        ['Edu', 2, 3],
      ]);
      expect(one.awards.find((a) => a.category === 'GOALKEEPER')!.winners).toBeNull();

      await settle();
      // Todos os ativos com aparelho, sem exclusão de ator (a festa é de todos).
      expect(sender.sent).toHaveLength(8);
      expect(sender.sent[0]!.payload).toMatchObject({
        type: 'AWARDS_REVEALED',
        url: `/premiacao/${SEASON}?grupo=${encodeURIComponent(c.group.id)}`,
        tag: `AWARDS_REVEALED:${c.group.id}:${SEASON}`,
      });
      expect(sender.sent[0]!.payload.body).not.toContain('Ana');
      sender.reset();

      const rest = await post(c, c.ana, `/${SEASON}/reveal`);
      expect(rest.status).toBe(200);
      const all = seasonAwardsResultSchema.parse(rest.body);
      expect(all.awards.every((a) => a.revealed && a.winners !== null)).toBe(true);
      await settle();
      expect(sender.sent).toHaveLength(0);

      // Vencedores da votação, com os votos: Caio levou 3, Davi 2 (Zeca 1) nos zagueiros.
      const defenders = all.awards.find((a) => a.category === 'DEFENDERS')!;
      expect(defenders.winners!.map((w) => [w.nickname, w.votes])).toEqual([
        ['Caio', 3],
        ['Davi', 2],
      ]);
      expect(defenders.podium).toBeNull();
      const casual = all.awards.find((a) => a.category === 'CASUAL_OF_THE_YEAR')!;
      expect(casual.winners!.map((w) => [w.nickname, w.votes])).toEqual([['Gui', 2]]);
      expect(
        all.awards.find((a) => a.category === 'PLAYER_OF_THE_YEAR')!.winners![0],
      ).toMatchObject({
        nickname: 'Ana',
        votes: 2,
        isMe: true,
      });
      // Só uma ala concorre (o Edu): ele leva os votos de quem pôde votar nele (os outros dois).
      expect(
        all.awards
          .find((a) => a.category === 'WINGERS')!
          .winners!.map((w) => [w.nickname, w.votes]),
      ).toEqual([['Edu', 2]]);
      // Só há uma goleira (a Bia): leva os votos de quem pôde votar nela.
      expect(
        all.awards
          .find((a) => a.category === 'GOALKEEPER')!
          .winners!.map((w) => [w.nickname, w.votes]),
      ).toEqual([['Bia', 2]]);
    });

    it('V1 (API): os números são só da temporada (a rodada de jan 2027 não conta) e os do Ranking são respeitados', async () => {
      const c = await closedWithVotes();
      const res = await post(c, c.ana, `/${SEASON}/reveal`);
      const result = res.body as SeasonAwardsResult;
      const award = (category: string) => result.awards.find((a) => a.category === category)!;
      // Edu fez 10 gols em jan 2027; na Temporada 1 ele tem 3.
      expect(award('TOP_SCORER').podium!.find((w) => w.nickname === 'Edu')?.value).toBe(3);
      expect(award('TOP_ASSISTS').winners![0]).toMatchObject({ nickname: 'Fabi', value: 2 });
      // Paredão: a goleira Bia sofreu 1 gol por jogo (Hugo, inativo, e o goleiro fora do ranking não entram).
      expect(award('TOP_GOALKEEPER').winners![0]).toMatchObject({ nickname: 'Bia' });
      // Melhor nota: Ana (8,5) em 1º; o 10 do Edu em jan 2027 não conta.
      expect(award('BEST_RATING').podium!.map((w) => [w.nickname, w.rank, w.value])).toEqual([
        ['Ana', 1, 8.5],
        ['Edu', 2, 7.5],
        ['Bia', 3, 7],
        ['Fabi', 3, 7],
      ]);
      expect(award('BEST_RATING').winners!.map((w) => w.nickname)).toEqual(['Ana']);
      expect(award('MOST_MVPS').winners![0]).toMatchObject({ nickname: 'Ana', value: 2 });
    });

    it('V18: o resultado é congelado ao fechar: rodada nova depois do fechamento não muda os vencedores', async () => {
      const c = await closedWithVotes();
      const late = await t.prisma.round.create({
        data: {
          groupId: c.group.id,
          scheduledAt: new Date('2026-06-20T12:00:00.000Z'),
          status: 'CLOSED',
          whiteGoals: 20,
          blackGoals: 0,
          closedAt: new Date('2026-06-21T12:00:00.000Z'),
          votingEndReason: 'ADMIN_CLOSED',
          teamPlayers: {
            create: [{ membershipId: c.edu.membershipId, team: 'WHITE', position: 'WINGER' }],
          },
        },
      });
      await t.prisma.matchEvent.createMany({
        data: Array.from({ length: 20 }, () => ({
          roundId: late.id,
          membershipId: c.edu.membershipId,
          type: 'GOAL' as const,
          createdById: c.ana.membershipId,
        })),
      });
      const result = (await post(c, c.ana, `/${SEASON}/reveal`)).body as SeasonAwardsResult;
      const scorer = result.awards.find((a) => a.category === 'TOP_SCORER')!;
      expect(scorer.winners!.map((w) => [w.nickname, w.value])).toEqual([['Ana', 5]]);
    });

    it('V19: jogador não libera (403), votação aberta é 409 AWARDS_NOT_CLOSED e prêmio já liberado é 409 AWARD_ALREADY_REVEALED', async () => {
      const c = await setup();
      await open(c);
      expect((await post(c, c.bia, `/${SEASON}/reveal`)).status).toBe(403);
      const notClosed = await post(c, c.ana, `/${SEASON}/reveal`);
      expect(notClosed.status).toBe(409);
      expect(notClosed.body).toMatchObject({ code: 'AWARDS_NOT_CLOSED' });
      await post(c, c.ana, `/${SEASON}/close`);

      expect((await post(c, c.bia, `/${SEASON}/reveal`)).body).toMatchObject({ code: 'NOT_ADMIN' });
      expect((await post(c, c.ana, `/${SEASON}/reveal`, { category: 'MOST_WINS' })).status).toBe(
        200,
      );
      const again = await post(c, c.ana, `/${SEASON}/reveal`, { category: 'MOST_WINS' });
      expect(again.status).toBe(409);
      expect(again.body).toMatchObject({ code: 'AWARD_ALREADY_REVEALED' });
      expect((await post(c, c.ana, `/${SEASON}/reveal`)).status).toBe(200);
      const none = await post(c, c.ana, `/${SEASON}/reveal`);
      expect(none.status).toBe(409);
      expect(none.body).toMatchObject({ code: 'AWARD_ALREADY_REVEALED' });
    });

    it('V19: categoria desconhecida ou desligada é 400 UNKNOWN_CATEGORY', async () => {
      const c = await setup();
      await open(c, {
        deadline: iso(DAY_MS),
        categories: [{ category: 'BREAKTHROUGH', enabled: false }],
      });
      await post(c, c.ana, `/${SEASON}/close`);
      const off = await post(c, c.ana, `/${SEASON}/reveal`, { category: 'BREAKTHROUGH' });
      expect(off.status).toBe(400);
      expect(off.body).toMatchObject({ code: 'UNKNOWN_CATEGORY' });
      const unknown = await post(c, c.ana, `/${SEASON}/reveal`, { category: 'NADA' });
      expect(unknown.status).toBe(400);
      expect(unknown.body).toMatchObject({ code: 'UNKNOWN_CATEGORY' });
      const notText = await post(c, c.ana, `/${SEASON}/reveal`, { category: 42 });
      expect(notText.body).toMatchObject({ code: 'UNKNOWN_CATEGORY' });
    });

    it('V6 (API): sem cédula nenhuma, os prêmios da votação ficam sem vencedor e os dos números saem', async () => {
      const c = await setup();
      await open(c);
      await post(c, c.ana, `/${SEASON}/close`);
      const res = await post(c, c.ana, `/${SEASON}/reveal`);
      const result = res.body as SeasonAwardsResult;
      expect(
        result.awards.filter((a) => a.source === 'VOTE').every((a) => a.winners!.length === 0),
      ).toBe(true);
      expect(result.awards.find((a) => a.category === 'TOP_SCORER')!.winners).toHaveLength(1);
      expect(result.votes).toEqual({ voted: 0, total: 8 });
    });
  });

  describe('anonimato', () => {
    it('V20: nenhuma rota devolve o voto de outra pessoa; o admin vê só quem falta, nunca o voto', async () => {
      const c = await setup();
      await open(c);
      await vote(c, c.bia, (_, ids) => [...ids].reverse());
      await vote(c, c.caio);

      const adminView = (await get(c, c.ana)).body as SeasonAwardsView;
      expect(adminView.me.picks).toBeNull();
      expect(adminView.progress).toEqual({ voted: 2, total: 8 });
      expect(adminView.pending!.map((p) => p.nickname)).toEqual(
        ['Davi', 'Edu', 'Fabi', 'Gui', 'Ivo', 'Ana'].sort(),
      );
      expect(Object.keys(adminView.pending![0]!).sort()).toEqual([
        'avatar',
        'membershipId',
        'nickname',
      ]);
      // A cédula de quem vê traz candidatos, nunca escolhas dos outros.
      for (const key of ['voterId', 'ballots', 'votes']) {
        expect(JSON.stringify(adminView)).not.toContain(`"${key}"`);
      }

      const biaView = (await get(c, c.bia)).body as SeasonAwardsView;
      const caioView = (await get(c, c.caio)).body as SeasonAwardsView;
      expect(biaView.me.picks).not.toEqual(caioView.me.picks);
      expect(biaView.pending).toBeNull();
      expect(caioView.pending).toBeNull();
      const edu = (await get(c, c.edu)).body as SeasonAwardsView;
      expect(edu.me).toMatchObject({ voted: false, picks: null });

      // Fechada: o resultado traz os vencedores e a contagem, nunca quem votou em quem.
      await post(c, c.ana, `/${SEASON}/close`);
      await post(c, c.ana, `/${SEASON}/reveal`);
      const result = JSON.stringify((await get(c, c.edu, `/${SEASON}/result`)).body);
      expect(result).not.toContain('voterId');
      const closedAdmin = (await get(c, c.ana)).body as SeasonAwardsView;
      expect(closedAdmin.pending).toBeNull();
      expect(closedAdmin.ballot).toEqual([]);
    });
  });

  describe('card do Início (current)', () => {
    it('acompanha o ciclo: votando, fechada, liberada e some 14 dias depois', async () => {
      const c = await setup();
      await open(c);
      await vote(c, c.bia);
      const voting = seasonAwardsSummarySchema.parse((await get(c, c.bia, '/current')).body)!;
      expect(voting).toMatchObject({
        season: SEASON,
        seasonNumber: 1,
        status: 'VOTING',
        progress: { voted: 1, total: 8 },
        me: { canVote: true, voted: true },
      });
      const other = seasonAwardsSummarySchema.parse((await get(c, c.caio, '/current')).body)!;
      expect(other.me).toEqual({ canVote: true, voted: false });

      await post(c, c.ana, `/${SEASON}/close`);
      expect((await get(c, c.bia, '/current')).body).toMatchObject({ status: 'CLOSED' });
      await post(c, c.ana, `/${SEASON}/reveal`, { category: 'TOP_SCORER' });
      expect((await get(c, c.bia, '/current')).body).toMatchObject({ status: 'REVEALED' });

      await t.prisma.seasonAwardsCategory.updateMany({
        data: { revealedAt: new Date(Date.now() - 15 * DAY_MS) },
        where: { revealedAt: { not: null } },
      });
      expect((await get(c, c.bia, '/current')).body).toBeNull();
    });

    it('o card de outro grupo não vaza a premiação: cada grupo vê só a sua', async () => {
      const c = await setup();
      await open(c);
      expect((await get(c, c.outsider, '/current')).status).toBe(404);
      const own = await t.prisma.seasonAwards.count({ where: { groupId: c.group.id } });
      expect(own).toBe(1);
    });
  });
});
