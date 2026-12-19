import {
  SEASON_AWARD_DEFAULTS,
  SEASON_AWARD_PICKS_MAX,
  SEASON_AWARD_PICKS_MIN,
  SEASON_AWARD_REVEAL_ORDER,
  SEASON_AWARDS_CONFIG_ERRORS,
  SEASON_AWARDS_DEADLINE_MAX_DAYS,
  SEASON_AWARDS_DEADLINE_MIN_HOURS,
  type SeasonAwardCategory,
  type SeasonAwardsConfigError,
} from './categories';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** A configuração de um prêmio, como o admin a deixa ao abrir (e como fica gravada em `SeasonAwardsCategory`). */
export interface AwardsConfigEntry {
  category: SeasonAwardCategory;
  enabled: boolean;
  /** Escolhas na cédula; nos prêmios dos números é sempre 1. */
  picks: number;
}

/** O que o admin muda do padrão: só as categorias que vierem (o resto fica como está). */
export interface AwardsConfigChange {
  categories?: readonly { category: SeasonAwardCategory; enabled?: boolean; picks?: number }[];
}

/** Padrão do spec: as 14 na ordem de liberação, tudo ligado. */
export function defaultAwardsConfig(): AwardsConfigEntry[] {
  return SEASON_AWARD_DEFAULTS.map(({ category, enabled, picks }) => ({
    category,
    enabled,
    picks,
  }));
}

/**
 * Aplica a mudança do admin sobre a configuração atual: devolve uma cópia. Escolhas só mudam nas categorias da votação
 * (nos números é sempre 1).
 */
export function applyAwardsConfig(
  base: readonly AwardsConfigEntry[],
  change: AwardsConfigChange,
): AwardsConfigEntry[] {
  const source = new Map(SEASON_AWARD_DEFAULTS.map((d) => [d.category, d.source]));
  return base.map((entry) => {
    const next = { ...entry };
    for (const item of change.categories ?? []) {
      if (item.category !== entry.category) continue;
      if (item.enabled !== undefined) next.enabled = item.enabled;
      if (item.picks !== undefined && source.get(entry.category) === 'VOTE')
        next.picks = item.picks;
    }
    return next;
  });
}

/**
 * Confere a configuração da premiação (e o prazo, quando vem). Devolve os problemas, sem repetir, na ordem de
 * `SEASON_AWARDS_CONFIG_ERRORS`. Prazo: de 1 hora a 30 dias a partir de `now`.
 */
export function validateAwardsConfig(
  config: readonly AwardsConfigEntry[],
  { now, deadline }: { now: Date; deadline?: Date },
): SeasonAwardsConfigError[] {
  const errors = new Set<SeasonAwardsConfigError>();
  if (deadline) {
    const ms = deadline.getTime() - now.getTime();
    const valid =
      Number.isFinite(ms) &&
      ms >= SEASON_AWARDS_DEADLINE_MIN_HOURS * HOUR_MS &&
      ms <= SEASON_AWARDS_DEADLINE_MAX_DAYS * DAY_MS;
    if (!valid) errors.add('INVALID_DEADLINE');
  }
  const voteSource = new Map(SEASON_AWARD_DEFAULTS.map((d) => [d.category, d.source === 'VOTE']));
  for (const entry of config) {
    if (!voteSource.get(entry.category)) continue;
    const valid =
      Number.isInteger(entry.picks) &&
      entry.picks >= SEASON_AWARD_PICKS_MIN &&
      entry.picks <= SEASON_AWARD_PICKS_MAX;
    if (!valid) errors.add('INVALID_PICKS');
  }
  if (!config.some((entry) => entry.enabled)) errors.add('NO_CATEGORIES');
  return SEASON_AWARDS_CONFIG_ERRORS.filter((code) => errors.has(code));
}

/** Os prêmios ligados que ainda estão trancados, na ordem fixa de liberação. */
export function revealableCategories(
  state: readonly { category: SeasonAwardCategory; enabled: boolean; revealed: boolean }[],
): SeasonAwardCategory[] {
  const pending = new Set(state.filter((s) => s.enabled && !s.revealed).map((s) => s.category));
  return SEASON_AWARD_REVEAL_ORDER.filter((category) => pending.has(category));
}
