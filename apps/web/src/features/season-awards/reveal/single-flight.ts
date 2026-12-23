/**
 * Um pedido por vez: enquanto `done` não é chamado, outra chamada não dispara nada. Vale já no segundo clique, antes
 * de a tecla redesenhar como carregando.
 */
export function singleFlight<T>(start: (input: T, done: () => void) => void) {
  let busy = false;
  return (input: T): boolean => {
    if (busy) return false;
    busy = true;
    start(input, () => {
      busy = false;
    });
    return true;
  };
}
