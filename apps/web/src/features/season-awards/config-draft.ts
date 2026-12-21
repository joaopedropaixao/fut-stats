import {
  SEASON_AWARDS_DEADLINE_DEFAULT_DAYS,
  type OpenSeasonAwardsInput,
  type SeasonAwardConfig,
  type UpdateSeasonAwardsInput,
} from '@fut-stats/shared';

/** O que o admin está mexendo: liga/desliga e escolhas de cada prêmio e o prazo. */
export type ConfigDraft = {
  entries: Record<string, { enabled: boolean; picks: number }>;
  deadline: Date;
};

/** Sugestão de prazo: 7 dias a partir de agora, às 23h59 do dia (hora do aparelho). Só um ponto de partida. */
export function suggestedDeadline(now: Date): Date {
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + SEASON_AWARDS_DEADLINE_DEFAULT_DAYS,
    23,
    59,
  );
}

export function initDraft(
  config: readonly SeasonAwardConfig[],
  deadline: string | null,
  now: Date,
): ConfigDraft {
  return {
    entries: Object.fromEntries(
      config.map((c) => [c.category, { enabled: c.enabled, picks: c.picks }]),
    ),
    deadline: deadline ? new Date(deadline) : suggestedDeadline(now),
  };
}

/** Só o que mudou em relação à configuração de partida (a API entende o que não vem como "fica como está"). */
function changes(
  base: readonly SeasonAwardConfig[],
  draft: ConfigDraft,
  lockedVoteCategories: boolean,
): NonNullable<OpenSeasonAwardsInput['categories']> {
  const out: NonNullable<OpenSeasonAwardsInput['categories']> = [];
  for (const config of base) {
    if (lockedVoteCategories && config.source === 'VOTE') continue;
    const entry = draft.entries[config.category];
    if (!entry) continue;
    const enabled = entry.enabled !== config.enabled ? entry.enabled : undefined;
    const picks =
      config.source === 'VOTE' && entry.picks !== config.picks ? entry.picks : undefined;
    if (enabled !== undefined || picks !== undefined) {
      out.push({
        category: config.category,
        ...(enabled !== undefined ? { enabled } : {}),
        ...(picks !== undefined ? { picks } : {}),
      });
    }
  }
  return out;
}

/** O corpo de "Abrir a votação". */
export function toOpenInput(
  base: readonly SeasonAwardConfig[],
  draft: ConfigDraft,
): OpenSeasonAwardsInput {
  return {
    deadline: draft.deadline.toISOString(),
    categories: changes(base, draft, false),
  };
}

/**
 * O corpo de "Salvar ajustes" (a votação já aberta): só o que mudou. Com cédula enviada, as categorias da votação
 * ficam fora (a API recusa), e o resto segue.
 */
export function toUpdateInput(
  base: readonly SeasonAwardConfig[],
  baseDeadline: string | null,
  draft: ConfigDraft,
  lockedVoteCategories: boolean,
): UpdateSeasonAwardsInput {
  const categories = changes(base, draft, lockedVoteCategories);
  const deadlineChanged =
    baseDeadline === null || new Date(baseDeadline).getTime() !== draft.deadline.getTime();
  return {
    ...(deadlineChanged ? { deadline: draft.deadline.toISOString() } : {}),
    ...(categories.length > 0 ? { categories } : {}),
  };
}

export function hasUpdate(input: UpdateSeasonAwardsInput): boolean {
  return Object.keys(input).length > 0;
}
