/**
 * "Liberar a Seleção": um `reveal` por posição, um de cada vez. Quem já foi liberado por outro admin é pulado; outra
 * falha para a sequência e sobe. Devolve a última resposta (nula se todas já estavam liberadas).
 */
export async function releaseInOrder<C, R>(
  categories: readonly C[],
  reveal: (category: C) => Promise<R>,
  isAlreadyRevealed: (error: unknown) => boolean,
): Promise<R | null> {
  let last: R | null = null;
  for (const category of categories) {
    try {
      last = await reveal(category);
    } catch (error) {
      if (!isAlreadyRevealed(error)) throw error;
    }
  }
  return last;
}
