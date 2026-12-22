import type { SeasonAwardCategory } from '@fut-stats/shared';

/**
 * O que o aparelho lembra da revelação, por grupo e temporada: se o pacote principal já foi visto e quais pacotinhos
 * foram abertos. Sem armazenamento (modo privado, bloqueado, cheio), nada quebra: lê como "não vi".
 */
const base = (groupId: string, season: number) => `fut-stats:premiacao:${groupId}:${season}`;
const packKey = (groupId: string, season: number) => `${base(groupId, season)}:pacote`;
const openedKey = (groupId: string, season: number) => `${base(groupId, season)}:abertos`;

type Reader = Pick<Storage, 'getItem'>;
type Writer = Pick<Storage, 'getItem' | 'setItem'>;

export function hasSeenMainPack(groupId: string, season: number, storage?: Reader): boolean {
  try {
    return (storage ?? window.localStorage).getItem(packKey(groupId, season)) === '1';
  } catch {
    return false;
  }
}

export function markMainPackSeen(groupId: string, season: number, storage?: Writer): void {
  try {
    (storage ?? window.localStorage).setItem(packKey(groupId, season), '1');
  } catch {
    // sem armazenamento: o pacote aparece de novo na próxima vez
  }
}

export function openedCategories(
  groupId: string,
  season: number,
  storage?: Reader,
): ReadonlySet<string> {
  try {
    const raw = (storage ?? window.localStorage).getItem(openedKey(groupId, season));
    return new Set(raw ? raw.split(',') : []);
  } catch {
    return new Set();
  }
}

export function markOpened(
  groupId: string,
  season: number,
  category: SeasonAwardCategory,
  storage?: Writer,
): void {
  try {
    const target = storage ?? window.localStorage;
    const next = new Set(openedCategories(groupId, season, target)).add(category);
    target.setItem(openedKey(groupId, season), [...next].join(','));
  } catch {
    // sem armazenamento: o pacotinho volta a aparecer como liberado
  }
}
