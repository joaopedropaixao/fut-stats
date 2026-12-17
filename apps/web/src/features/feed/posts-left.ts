import { ApiError } from '../../lib/api';

/** "Você ainda pode publicar N resenha(s) hoje." para o jogador com vaga (N vem da API: `postsLeftToday`). */
export function postsLeftText(left: number): string {
  return `Você ainda pode publicar ${left} ${left === 1 ? 'resenha' : 'resenhas'} hoje.`;
}

/** O Publicar recebeu 409 `POST_DAILY_LIMIT`: o jogador já publicou as resenhas do dia. */
export function isDailyLimitError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 409 && err.body?.code === 'POST_DAILY_LIMIT';
}

/**
 * A linha de vagas aparece só para o jogador com vaga (`null` é admin, sem limite) e some assim que o Publicar
 * esbarra no limite: "ainda pode publicar 1" junto de "Você já publicou 2 resenhas hoje." seria contraditório.
 */
export function showPostsLeft(
  postsLeft: number | null | undefined,
  limitReached: boolean,
): boolean {
  return !limitReached && postsLeft != null && postsLeft > 0;
}
