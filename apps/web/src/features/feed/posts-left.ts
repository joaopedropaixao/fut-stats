/** "Você ainda pode publicar N resenha(s) hoje." para o jogador com vaga (N vem da API: `postsLeftToday`). */
export function postsLeftText(left: number): string {
  return `Você ainda pode publicar ${left} ${left === 1 ? 'resenha' : 'resenhas'} hoje.`;
}
