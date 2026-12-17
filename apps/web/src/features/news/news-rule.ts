import type { Announcement } from './announcements';

/**
 * Qual aviso a janela de novidades mostra agora. Só os não vistos e ainda valendo (`until` não passou) contam; com
 * mais de um, só o mais novo (o último da lista) aparece e todos os não vistos ficam como vistos (`markSeen`). Não
 * confere onde o jogador está (isso é de `use-news.ts`): é só a regra.
 */
export function pickAnnouncement(
  list: readonly Announcement[],
  seen: ReadonlySet<string>,
  now: Date,
): { show: Announcement | null; markSeen: string[] } {
  const fresh = list.filter(
    (a) => !seen.has(a.id) && (a.until === undefined || now.getTime() <= a.until.getTime()),
  );
  const show = fresh.at(-1) ?? null;
  return { show, markSeen: show ? fresh.map((a) => a.id) : [] };
}
