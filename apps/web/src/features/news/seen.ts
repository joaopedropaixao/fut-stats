/**
 * O "já vi" da janela de novidades: os `id`s dos avisos que este aparelho já mostrou, no `localStorage`. Se o storage
 * não existe ou falha (aba anônima restrita), vale só nesta sessão (memória): aparece uma vez e não de novo.
 */
export const NEWS_SEEN_KEY = 'fut-stats:novidades-vistas';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

let session = new Set<string>();

/** Para os testes: esquece o "já vi" da sessão. */
export function resetSessionSeen(): void {
  session = new Set();
}

function defaultStore(): Store | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Os `id`s já vistos (os do aparelho e os desta sessão). */
export function readSeen(store: Store | undefined = defaultStore()): Set<string> {
  const seen = new Set(session);
  if (!store) return seen;
  try {
    const parsed: unknown = JSON.parse(store.getItem(NEWS_SEEN_KEY) ?? '[]');
    if (Array.isArray(parsed)) for (const id of parsed) if (typeof id === 'string') seen.add(id);
  } catch {
    // valor corrompido ou storage com erro: vale a sessão
  }
  return seen;
}

/** Marca os `id`s como vistos (no aparelho e na sessão). */
export function markSeen(ids: readonly string[], store: Store | undefined = defaultStore()): void {
  for (const id of ids) session.add(id);
  if (!store) return;
  try {
    const all = new Set<string>();
    try {
      const parsed: unknown = JSON.parse(store.getItem(NEWS_SEEN_KEY) ?? '[]');
      if (Array.isArray(parsed)) for (const id of parsed) if (typeof id === 'string') all.add(id);
    } catch {
      // começa de uma lista nova
    }
    for (const id of ids) all.add(id);
    store.setItem(NEWS_SEEN_KEY, JSON.stringify([...all]));
  } catch {
    // sem storage: fica só na sessão
  }
}
