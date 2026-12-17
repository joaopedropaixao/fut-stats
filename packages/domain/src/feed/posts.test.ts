import { describe, expect, it } from 'vitest';
import {
  brasiliaDayStart,
  canDeleteComment,
  canManagePost,
  COMMENT_MAX_LENGTH,
  POST_BODY_MAX_LENGTH,
  POST_TITLE_MAX_LENGTH,
  POSTS_PER_DAY,
  postsLeftToday,
  validateCommentText,
  validatePostInput,
} from './posts';

describe('validatePostInput', () => {
  const body = 'Foi um jogaço.';

  it('C5: título com 61 caracteres', () => {
    expect(validatePostInput({ title: 'a'.repeat(POST_TITLE_MAX_LENGTH + 1), body })).toEqual([
      'TITLE_TOO_LONG',
    ]);
  });

  it('C5: título com 60 caracteres e sem título valem', () => {
    expect(validatePostInput({ title: 'a'.repeat(POST_TITLE_MAX_LENGTH), body })).toEqual([]);
    expect(validatePostInput({ title: null, body })).toEqual([]);
  });

  it('C5: texto vazio (só espaços e quebras)', () => {
    expect(validatePostInput({ title: null, body: '' })).toEqual(['BODY_EMPTY']);
    expect(validatePostInput({ title: null, body: '   ' })).toEqual(['BODY_EMPTY']);
    expect(validatePostInput({ title: null, body: ' \n \n ' })).toEqual(['BODY_EMPTY']);
  });

  it('C5: texto com 1001 caracteres; 1000 vale', () => {
    expect(validatePostInput({ title: null, body: 'a'.repeat(POST_BODY_MAX_LENGTH + 1) })).toEqual([
      'BODY_TOO_LONG',
    ]);
    expect(validatePostInput({ title: null, body: 'a'.repeat(POST_BODY_MAX_LENGTH) })).toEqual([]);
  });

  it('C5: texto com \\0 e outros caracteres de controle', () => {
    expect(validatePostInput({ title: null, body: 'oi\0tchau' })).toEqual(['INVALID_CHARACTERS']);
    expect(validatePostInput({ title: null, body: 'oi\ttchau' })).toEqual(['INVALID_CHARACTERS']);
    expect(validatePostInput({ title: null, body: 'oi​tchau' })).toEqual(['INVALID_CHARACTERS']);
  });

  it('C5: texto com quebra de linha vale (\\n, \\r\\n e linha em branco)', () => {
    expect(validatePostInput({ title: null, body: 'linha 1\nlinha 2' })).toEqual([]);
    expect(validatePostInput({ title: null, body: 'linha 1\r\nlinha 2' })).toEqual([]);
    expect(validatePostInput({ title: null, body: 'um\n\ndois' })).toEqual([]);
  });

  it('quebra de linha conta como um caractere no limite', () => {
    const exato = `${'a'.repeat(499)}\n${'b'.repeat(500)}`;
    expect(validatePostInput({ title: null, body: exato })).toEqual([]);
    expect(validatePostInput({ title: null, body: `${exato}c` })).toEqual(['BODY_TOO_LONG']);
  });

  it('CR solto (sem LF) é inválido', () => {
    expect(validatePostInput({ title: null, body: 'a\rb' })).toEqual(['INVALID_CHARACTERS']);
  });

  it('título não aceita quebra de linha', () => {
    expect(validatePostInput({ title: 'a\nb', body })).toEqual(['INVALID_CHARACTERS']);
  });

  it('emoji composto conta como um caractere', () => {
    const familia = '👨‍👩‍👧‍👦';
    expect(
      validatePostInput({
        title: familia.repeat(POST_TITLE_MAX_LENGTH),
        body: familia.repeat(POST_BODY_MAX_LENGTH),
      }),
    ).toEqual([]);
  });

  it('junta os erros do título e do texto', () => {
    expect(validatePostInput({ title: 'a'.repeat(61), body: ' ' }).sort()).toEqual([
      'BODY_EMPTY',
      'TITLE_TOO_LONG',
    ]);
  });
});

describe('validateCommentText', () => {
  it('C6: comentário vazio', () => {
    expect(validateCommentText('')).toBe('EMPTY');
    expect(validateCommentText('   ')).toBe('EMPTY');
  });

  it('C6: comentário com 281 caracteres; 280 vale', () => {
    expect(validateCommentText('a'.repeat(COMMENT_MAX_LENGTH + 1))).toBe('TOO_LONG');
    expect(validateCommentText('a'.repeat(COMMENT_MAX_LENGTH))).toBeNull();
  });

  it('C6: emoji composto conta 1', () => {
    expect(validateCommentText('👨‍👩‍👧‍👦'.repeat(COMMENT_MAX_LENGTH))).toBeNull();
    expect(validateCommentText('👨‍👩‍👧‍👦'.repeat(COMMENT_MAX_LENGTH + 1))).toBe('TOO_LONG');
  });

  it('C6: quebra de linha vale; caractere inválido não', () => {
    expect(validateCommentText('boa\nresenha')).toBeNull();
    expect(validateCommentText('boa\0resenha')).toBe('INVALID_CHARACTERS');
  });
});

describe('permissões', () => {
  const admin = { id: 'a1', isAdmin: true };
  const player = { id: 'p1', isAdmin: false };

  it('resenha-aberta C1: admin gerencia qualquer resenha; o autor, a própria; outro jogador, nenhuma', () => {
    expect(canManagePost(admin, 'p9')).toBe(true);
    expect(canManagePost(admin, 'a1')).toBe(true);
    expect(canManagePost(player, 'p1')).toBe(true);
    expect(canManagePost(player, 'p2')).toBe(false);
  });

  it('C7: o autor e o admin apagam o comentário; outro jogador não', () => {
    expect(canDeleteComment(player, 'p1')).toBe(true);
    expect(canDeleteComment(admin, 'p1')).toBe(true);
    expect(canDeleteComment(player, 'p2')).toBe(false);
  });
});

describe('limite diário de resenhas (resenha-aberta)', () => {
  const admin = { id: 'a1', isAdmin: true };
  const player = { id: 'p1', isAdmin: false };

  it('resenha-aberta C2: o limite padrão é 2; jogador com 0, 1, 2 e 3 publicadas tem 2, 1, 0 e 0 vagas', () => {
    expect(POSTS_PER_DAY).toBe(2);
    expect([0, 1, 2, 3].map((published) => postsLeftToday(player, published))).toEqual([
      2, 1, 0, 0,
    ]);
  });

  it('resenha-aberta C2: admin não tem limite (null), mesmo com 5 publicadas', () => {
    expect(postsLeftToday(admin, 0)).toBeNull();
    expect(postsLeftToday(admin, 5)).toBeNull();
  });

  it('resenha-aberta C3: respeita o limite configurado', () => {
    expect(
      [0, 2, 3, 4].map((published) => postsLeftToday(player, published, { dailyLimit: 3 })),
    ).toEqual([3, 1, 0, 0]);
    expect(postsLeftToday(admin, 9, { dailyLimit: 3 })).toBeNull();
  });
});

describe('brasiliaDayStart', () => {
  it('resenha-aberta C4: 00h00 de Brasília (UTC-3) do dia de `now`', () => {
    const start = (iso: string) => brasiliaDayStart(new Date(iso)).toISOString();
    expect(start('2026-12-17T02:59:59.999Z')).toBe('2026-12-16T03:00:00.000Z');
    expect(start('2026-12-17T03:00:00.000Z')).toBe('2026-12-17T03:00:00.000Z');
    expect(start('2026-12-18T02:59:00.000Z')).toBe('2026-12-17T03:00:00.000Z');
  });

  it('resenha-aberta C4: não muda a data recebida e vale na virada de mês e de ano', () => {
    const now = new Date('2027-01-01T01:00:00.000Z');
    expect(brasiliaDayStart(now).toISOString()).toBe('2026-12-31T03:00:00.000Z');
    expect(now.toISOString()).toBe('2027-01-01T01:00:00.000Z');
  });
});
