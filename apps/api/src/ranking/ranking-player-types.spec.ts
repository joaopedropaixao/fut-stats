import { playerProfileSchema, rankingSchema, type Ranking } from '@fut-stats/shared';
import request from 'supertest';
import type { MatchEventType, Position, Team } from '../generated/prisma/enums';
import { addMember, createGroup, createUser, loginAs } from '../test/auth';
import { createTestApp, resetDatabase, type TestApp } from '../test/test-app';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('ranking com tipos de jogador (mensalista e avulso)', () => {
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
  const get = (path: string, userId: string) =>
    request(server()).get(path).set('Cookie', as(userId));
  const rankingOf = async (groupId: string, userId: string): Promise<Ranking> => {
    const res = await get(`/api/groups/${groupId}/ranking`, userId).expect(200);
    expect(rankingSchema.safeParse(res.body).success).toBe(true);
    return res.body;
  };

  /**
   * Grupo com 2 rodadas encerradas, todos jogando as duas (branco 3 x 1 preto):
   * - mensalistas ativos: Ana (admin, nota 8, 1 gol por rodada), Beto (7), Caio (6) e Rui (goleiro, 6, no preto);
   * - avulsos ativos: Pedro (atacante, nota 9, 3 gols por rodada: seria o artilheiro) e Gil (goleiro, 8,5, no branco:
   *   seria o melhor goleiro);
   * - Duda: mensalista inativo, nota 9,5 e 5 gols por rodada.
   */
  async function setup(opts: { casualsInRanking?: boolean } = {}) {
    const group = await createGroup(t, opts);
    const make = async (
      nickname: string,
      data: NonNullable<Parameters<typeof addMember>[3]>,
      team: Team,
      score: number,
      goals: number,
      position: Position = data.primaryPosition ?? 'MIDFIELDER',
    ) => {
      const user = await createUser(t);
      const membership = await addMember(t, user.id, group.id, { nickname, ...data });
      return { user, id: membership.id, team, score, goals, position };
    };
    const people = [
      await make('Ana', { role: 'ADMIN' }, 'WHITE', 8, 1),
      await make('Beto', {}, 'WHITE', 7, 0),
      await make('Caio', {}, 'BLACK', 6, 0),
      await make('Rui', { primaryPosition: 'GOALKEEPER' }, 'BLACK', 6, 0),
      await make('Pedro', { playerType: 'CASUAL', primaryPosition: 'FORWARD' }, 'WHITE', 9, 3),
      await make('Gil', { playerType: 'CASUAL', primaryPosition: 'GOALKEEPER' }, 'WHITE', 8.5, 0),
      await make('Duda', { active: false }, 'BLACK', 9.5, 5),
    ];
    const [ana, beto, caio, rui, pedro, gil, duda] = people as [
      (typeof people)[number],
      (typeof people)[number],
      (typeof people)[number],
      (typeof people)[number],
      (typeof people)[number],
      (typeof people)[number],
      (typeof people)[number],
    ];

    for (const daysAgo of [14, 7]) {
      const events: { id: string; type: MatchEventType }[] = people.flatMap((p) =>
        Array.from({ length: p.goals }, () => ({ id: p.id, type: 'GOAL' as const })),
      );
      await t.prisma.round.create({
        data: {
          groupId: group.id,
          scheduledAt: new Date(Date.now() - daysAgo * DAY_MS),
          status: 'CLOSED',
          whiteGoals: 3,
          blackGoals: 1,
          teamPlayers: {
            create: people.map((p) => ({
              membershipId: p.id,
              team: p.team,
              position: p.position,
              roundScore: p.score,
            })),
          },
          matchEvents: {
            create: events.map((e) => ({ membershipId: e.id, type: e.type, createdById: e.id })),
          },
        },
      });
    }
    return { group, ana, beto, caio, rui, pedro, gil, duda };
  }

  const nicknames = (ranking: Ranking) => ranking.players.map((p) => p.nickname);
  const byNickname = (ranking: Ranking, nickname: string) =>
    ranking.players.find((p) => p.nickname === nickname)!;
  const entriesOf = (ranking: Ranking, category: string) =>
    ranking.records.find((r) => r.category === category)!.entries;

  it('C4: interruptor desligado, a lista e as posições são só dos mensalistas ativos', async () => {
    const { group, ana } = await setup();

    const ranking = await rankingOf(group.id, ana.user.id);

    expect(nicknames(ranking)).toEqual(['Ana', 'Beto', 'Caio', 'Rui']);
    expect(ranking.players.map((p) => p.rank)).toEqual([1, 2, 3, 3]);
    // Posição por função: Rui é o único goleiro elegível, então é o 1º dos goleiros.
    expect(byNickname(ranking, 'Rui').positionRank).toBe(1);
    expect(byNickname(ranking, 'Ana').trend).toBe(0);
  });

  it('C5: interruptor ligado, o avulso aparece com posição; o inativo segue fora', async () => {
    const { group, ana } = await setup({ casualsInRanking: true });

    const ranking = await rankingOf(group.id, ana.user.id);

    expect(nicknames(ranking)).toEqual(['Pedro', 'Gil', 'Ana', 'Beto', 'Caio', 'Rui']);
    expect(ranking.players.map((p) => p.rank)).toEqual([1, 2, 3, 4, 5, 5]);
    expect(byNickname(ranking, 'Pedro')).toMatchObject({ positionRank: 1, trend: 0 });
    expect(byNickname(ranking, 'Gil').positionRank).toBe(1);
    expect(byNickname(ranking, 'Rui').positionRank).toBe(2);
    expect(nicknames(ranking)).not.toContain('Duda');
  });

  it('C6: o avulso que seria o artilheiro não entra nos Recordes nem leva o selo (desligado)', async () => {
    const { group, ana, pedro } = await setup();

    const ranking = await rankingOf(group.id, ana.user.id);

    expect(entriesOf(ranking, 'GOALS')).toEqual([{ membershipId: ana.id, rank: 1, value: 2 }]);
    expect(byNickname(ranking, 'Ana').badges).toEqual(['TOP_SCORER']);
    const everyone = ranking.records.flatMap((r) => r.entries.map((e) => e.membershipId));
    expect(everyone).not.toContain(pedro.id);
  });

  it('C6: com o interruptor ligado o avulso passa a concorrer e leva o selo', async () => {
    const { group, ana, pedro } = await setup({ casualsInRanking: true });

    const ranking = await rankingOf(group.id, ana.user.id);

    expect(entriesOf(ranking, 'GOALS')).toEqual([
      { membershipId: pedro.id, rank: 1, value: 6 },
      { membershipId: ana.id, rank: 2, value: 2 },
    ]);
    expect(byNickname(ranking, 'Pedro').badges).toEqual(['TOP_SCORER']);
    expect(byNickname(ranking, 'Ana').badges).toEqual([]);
  });

  it('C7: o avulso que seria o melhor goleiro fica fora do Paredão (desligado) e entra (ligado)', async () => {
    const off = await setup();
    const rankingOff = await rankingOf(off.group.id, off.ana.user.id);
    expect(entriesOf(rankingOff, 'GOALKEEPER')).toEqual([
      { membershipId: off.rui.id, rank: 1, value: 3 },
    ]);
    expect(byNickname(rankingOff, 'Rui').badges).toEqual(['TOP_GOALKEEPER']);

    const on = await setup({ casualsInRanking: true });
    const rankingOn = await rankingOf(on.group.id, on.ana.user.id);
    expect(entriesOf(rankingOn, 'GOALKEEPER')).toEqual([
      { membershipId: on.gil.id, rank: 1, value: 1 },
      { membershipId: on.rui.id, rank: 2, value: 3 },
    ]);
  });

  it('C8: me.inRanking é false para o avulso com o interruptor desligado, true para o mensalista', async () => {
    const { group, ana, pedro } = await setup();

    const asCasual = await rankingOf(group.id, pedro.user.id);
    const asMonthly = await rankingOf(group.id, ana.user.id);

    expect(asCasual.me).toEqual({ membershipId: pedro.id, inRanking: false });
    expect(asMonthly.me).toEqual({ membershipId: ana.id, inRanking: true });
  });

  it('C8: ligado o interruptor, o avulso passa a estar no ranking', async () => {
    const { group, pedro } = await setup({ casualsInRanking: true });

    const ranking = await rankingOf(group.id, pedro.user.id);

    expect(ranking.me).toEqual({ membershipId: pedro.id, inRanking: true });
  });

  it('C9: o Perfil do avulso fora do ranking traz as estatísticas, sem posição, tendência nem selo', async () => {
    const { group, ana, pedro } = await setup();

    for (const viewer of [ana, pedro]) {
      const res = await get(
        `/api/groups/${group.id}/members/${pedro.id}/stats`,
        viewer.user.id,
      ).expect(200);
      expect(playerProfileSchema.safeParse(res.body).success).toBe(true);
      expect(res.body).toMatchObject({
        nickname: 'Pedro',
        rank: null,
        positionRank: null,
        trend: null,
        badges: [],
        inRanking: false,
        stats: { games: 2, goals: 6, average: 9, wins: 2 },
      });
      expect(res.body.lastRounds).toHaveLength(2);
    }
  });

  it('C9: o goleiro avulso fora do ranking mantém os números de goleiro no Perfil', async () => {
    const { group, ana, gil } = await setup();

    const res = await get(`/api/groups/${group.id}/members/${gil.id}/stats`, ana.user.id).expect(
      200,
    );

    expect(res.body).toMatchObject({ rank: null, badges: [] });
    expect(res.body.stats.goalkeeper).toMatchObject({ games: 2, conceded: 2 });
  });

  it('C9: com o interruptor ligado o Perfil do avulso traz posição e selo', async () => {
    const { group, ana, pedro } = await setup({ casualsInRanking: true });

    const res = await get(`/api/groups/${group.id}/members/${pedro.id}/stats`, ana.user.id).expect(
      200,
    );

    expect(res.body).toMatchObject({
      rank: 1,
      positionRank: 1,
      badges: ['TOP_SCORER'],
      inRanking: true,
    });
  });

  it('C9: o Perfil do mensalista traz inRanking true', async () => {
    const { group, ana } = await setup();

    const res = await get(`/api/groups/${group.id}/members/${ana.id}/stats`, ana.user.id).expect(
      200,
    );

    expect(res.body).toMatchObject({ nickname: 'Ana', inRanking: true });
  });

  it('o Perfil do inativo segue 404 e o de outro grupo também', async () => {
    const { group, ana, duda } = await setup();
    const other = await setup();

    await get(`/api/groups/${group.id}/members/${duda.id}/stats`, ana.user.id).expect(404);
    await get(`/api/groups/${group.id}/members/${other.pedro.id}/stats`, ana.user.id).expect(404);
    await get(`/api/groups/${other.group.id}/ranking`, ana.user.id).expect(404);
  });

  it('as estatísticas do avulso não mudam as posições dos mensalistas (ele não empurra ninguém)', async () => {
    const { group, ana } = await setup();

    const ranking = await rankingOf(group.id, ana.user.id);

    expect(byNickname(ranking, 'Ana').rank).toBe(1);
    expect(byNickname(ranking, 'Beto').rank).toBe(2);
  });
});
