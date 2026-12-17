import type { Post } from '@fut-stats/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PostCard } from './post-card';
import { postMenuActions } from './post-menu';

const post = (canManage: boolean): Post => ({
  id: 'p1',
  title: 'Que jogo, rapaziada',
  body: 'texto',
  author: {
    membershipId: 'm1',
    nickname: 'Dedé',
    avatar: { skin: 'TAN', hair: 'SHORT', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
    role: 'PLAYER',
  },
  createdAt: '2026-12-17T12:00:00.000Z',
  editedAt: null,
  reactions: { BALL: 0, CATFISH: 0, OSS: 0, YELLOW_CARD: 0, POPCORN: 0 },
  myReaction: null,
  commentCount: 0,
  canManage,
});

const render = (canManage: boolean) =>
  renderToString(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <PostCard groupId="g1" post={post(canManage)} index={0} notify={() => {}} />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe('"⋯" da resenha (C21)', () => {
  it('quem pode gerenciar vê editar, compartilhar e apagar; os outros, só compartilhar', () => {
    expect(postMenuActions(true)).toEqual(['edit', 'share', 'delete']);
    expect(postMenuActions(false)).toEqual(['share']);
  });

  it('o "⋯" aparece em todo card, com canManage ou sem', () => {
    for (const canManage of [true, false])
      expect(render(canManage)).toContain('aria-label="Mais opções da resenha de Dedé"');
  });
});
