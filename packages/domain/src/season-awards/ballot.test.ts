import { describe, expect, it } from 'vitest';
import type { PlayerType, Position } from '../core';
import {
  awardsBallotSheet,
  awardsCandidates,
  awardsVoters,
  parseAwardsBallot,
  validateAwardsBallot,
  type AwardsMember,
} from './ballot';
import { SEASON_AWARD_DEFAULTS, type SeasonAwardVoteCategory } from './categories';

const member = (
  id: string,
  over: Partial<AwardsMember> & { position?: Position; type?: PlayerType } = {},
): AwardsMember => ({
  id,
  nickname: id,
  active: true,
  hasAccount: true,
  playerType: over.type ?? 'MONTHLY',
  primaryPosition: over.position ?? 'MIDFIELDER',
  games: 3,
  ...over,
});

const rule = (category: string) => {
  const found = SEASON_AWARD_DEFAULTS.find((d) => d.category === category)!;
  return { candidates: found.candidates, position: found.position };
};

describe('awardsVoters', () => {
  it('só ativos com conta votam, tenham jogado ou não', () => {
    const voters = awardsVoters([
      member('a'),
      member('b', { active: false }),
      member('c', { hasAccount: false }),
      member('d', { games: 0 }),
    ]);
    expect(voters).toEqual(['a', 'd']);
  });
});

describe('awardsCandidates', () => {
  const members = [
    member('gk', { position: 'GOALKEEPER' }),
    member('df1', { position: 'DEFENDER' }),
    member('df2', { position: 'DEFENDER', type: 'CASUAL' }),
    member('guest', { position: 'DEFENDER', type: 'CASUAL', hasAccount: false }),
    member('off', { position: 'DEFENDER', active: false }),
    member('bench', { position: 'DEFENDER', games: 0 }),
    member('mid'),
  ];

  it('V3: posição principal, ativos com ao menos 1 jogo na temporada; convidado entra, inativo e quem não jogou não', () => {
    const ids = awardsCandidates(members, rule('DEFENDERS')).map((m) => m.id);
    expect(ids.sort()).toEqual(['df1', 'df2', 'guest']);
    expect(awardsCandidates(members, rule('GOALKEEPER')).map((m) => m.id)).toEqual(['gk']);
  });

  it('V3: ANY ignora a posição', () => {
    const ids = awardsCandidates(members, rule('PLAYER_OF_THE_YEAR')).map((m) => m.id);
    expect(ids.sort()).toEqual(['df1', 'df2', 'gk', 'guest', 'mid']);
  });

  it('V3: CASUAL só avulsos (convidado é avulso e entra; mensalista não)', () => {
    const ids = awardsCandidates(members, { candidates: 'CASUAL', position: null }).map(
      (m) => m.id,
    );
    expect(ids.sort()).toEqual(['df2', 'guest']);
    expect(
      awardsCandidates(members, rule('CASUAL_OF_THE_YEAR'))
        .map((m) => m.id)
        .sort(),
    ).toEqual(['df2', 'guest']);
  });

  it('V3: Revelação do Ano é ANY (mensalistas e avulsos juntos, convidado incluído)', () => {
    const ids = awardsCandidates(members, rule('BREAKTHROUGH')).map((m) => m.id);
    expect(ids.sort()).toEqual(['df1', 'df2', 'gk', 'guest', 'mid']);
  });

  it('excludeId tira o próprio votante', () => {
    const ids = awardsCandidates(members, rule('DEFENDERS'), { excludeId: 'df1' }).map((m) => m.id);
    expect(ids.sort()).toEqual(['df2', 'guest']);
  });

  it('sem regra (categoria dos números) ninguém é candidato', () => {
    expect(awardsCandidates(members, { candidates: null, position: null })).toEqual([]);
  });
});

describe('cédula padrão', () => {
  it('as 8 categorias da votação ligadas por padrão pedem a escolha de cada uma (2 zagueiros, 2 alas)', () => {
    const categories = SEASON_AWARD_DEFAULTS.filter((d) => d.source === 'VOTE' && d.enabled).map(
      (d) => ({
        category: d.category as SeasonAwardVoteCategory,
        picks: d.picks,
        candidateIds: ['a', 'b', 'c', 'me'],
      }),
    );
    expect(categories).toHaveLength(8);
    const sheet = awardsBallotSheet({ voterId: 'me', categories });
    expect(sheet.map((c) => [c.category, c.picks])).toEqual([
      ['GOALKEEPER', 1],
      ['DEFENDERS', 2],
      ['WINGERS', 2],
      ['MIDFIELDER', 1],
      ['FORWARD', 1],
      ['CASUAL_OF_THE_YEAR', 1],
      ['BREAKTHROUGH', 1],
      ['PLAYER_OF_THE_YEAR', 1],
    ]);
    const picks = sheet.map((c) => ({
      category: c.category,
      candidateIds: c.candidateIds.slice(0, c.picks),
    }));
    expect(validateAwardsBallot(picks, { voterId: 'me', categories })).toEqual([]);
  });
});

describe('cédula', () => {
  const sheetInput = [
    { category: 'GOALKEEPER', picks: 1, candidateIds: ['gk1', 'gk2', 'me'] },
    { category: 'DEFENDERS', picks: 2, candidateIds: ['d1', 'd2', 'd3'] },
    { category: 'FORWARD', picks: 1, candidateIds: ['me'] },
    { category: 'PLAYER_OF_THE_YEAR', picks: 1, candidateIds: ['gk1', 'd1', 'me'] },
  ] as const;
  const ctx = { voterId: 'me', categories: sheetInput };

  const valid = [
    { category: 'GOALKEEPER', candidateIds: ['gk1'] },
    { category: 'DEFENDERS', candidateIds: ['d1', 'd3'] },
    { category: 'PLAYER_OF_THE_YEAR', candidateIds: ['d1'] },
  ] as const;

  it('V24: a cédula deixa de fora a categoria sem candidato (sem contar o votante) e tira o votante das listas', () => {
    const sheet = awardsBallotSheet(ctx);
    expect(sheet.map((c) => c.category)).toEqual(['GOALKEEPER', 'DEFENDERS', 'PLAYER_OF_THE_YEAR']);
    expect(sheet[0]!.candidateIds).toEqual(['gk1', 'gk2']);
  });

  it('com menos candidatos que vagas, a cédula pede os que existem', () => {
    const sheet = awardsBallotSheet({
      voterId: 'me',
      categories: [{ category: 'DEFENDERS', picks: 3, candidateIds: ['d1', 'd2', 'me'] }],
    });
    expect(sheet[0]!.picks).toBe(2);
    expect(
      validateAwardsBallot([{ category: 'DEFENDERS', candidateIds: ['d1', 'd2'] }], {
        voterId: 'me',
        categories: [{ category: 'DEFENDERS', picks: 3, candidateIds: ['d1', 'd2', 'me'] }],
      }),
    ).toEqual([]);
  });

  it('V4: cédula completa é válida', () => {
    expect(validateAwardsBallot(valid, ctx)).toEqual([]);
  });

  it('V4: acusa MISSING_CATEGORY, WRONG_PICK_COUNT, SELF_VOTE, NOT_A_CANDIDATE, DUPLICATE_PICK e UNKNOWN_CATEGORY de uma vez', () => {
    const issues = validateAwardsBallot(
      [
        { category: 'DEFENDERS', candidateIds: ['d1'] }, // 1 zagueiro onde pedem 2
        { category: 'GOALKEEPER', candidateIds: ['me'] }, // voto em si
        { category: 'WINGERS', candidateIds: ['w1', 'w2'] }, // categoria desligada (fora da cédula)
        // PLAYER_OF_THE_YEAR falta
      ],
      ctx,
    );
    expect(issues).toEqual([
      { category: 'DEFENDERS', code: 'WRONG_PICK_COUNT' },
      { category: 'GOALKEEPER', code: 'SELF_VOTE', candidateId: 'me' },
      { category: 'WINGERS', code: 'UNKNOWN_CATEGORY' },
      { category: 'PLAYER_OF_THE_YEAR', code: 'MISSING_CATEGORY' },
    ]);

    const more = validateAwardsBallot(
      [
        { category: 'GOALKEEPER', candidateIds: ['ninguem'] },
        { category: 'DEFENDERS', candidateIds: ['d1', 'd1'] },
        { category: 'PLAYER_OF_THE_YEAR', candidateIds: ['d1'] },
      ],
      ctx,
    );
    expect(more).toEqual([
      { category: 'GOALKEEPER', code: 'NOT_A_CANDIDATE', candidateId: 'ninguem' },
      { category: 'DEFENDERS', code: 'DUPLICATE_PICK', candidateId: 'd1' },
    ]);
  });

  it('V4: categoria enviada duas vezes conta como repetida', () => {
    const issues = validateAwardsBallot(
      [...valid, { category: 'GOALKEEPER', candidateIds: ['gk2'] }],
      ctx,
    );
    expect(issues).toEqual([{ category: 'GOALKEEPER', code: 'DUPLICATE_PICK' }]);
  });

  it('V4: cédula vazia falta tudo', () => {
    expect(validateAwardsBallot([], ctx).map((i) => i.code)).toEqual([
      'MISSING_CATEGORY',
      'MISSING_CATEGORY',
      'MISSING_CATEGORY',
    ]);
  });

  it('parseAwardsBallot devolve a cédula carimbada na ordem da votação, ou os problemas', () => {
    const shuffled = [valid[2], valid[0], valid[1]];
    const ok = parseAwardsBallot(shuffled, ctx);
    expect(ok).toEqual({
      ok: true,
      value: {
        voterId: 'me',
        picks: [
          { category: 'GOALKEEPER', candidateIds: ['gk1'] },
          { category: 'DEFENDERS', candidateIds: ['d1', 'd3'] },
          { category: 'PLAYER_OF_THE_YEAR', candidateIds: ['d1'] },
        ],
      },
    });
    const bad = parseAwardsBallot([], ctx);
    expect(bad.ok).toBe(false);
  });
});
