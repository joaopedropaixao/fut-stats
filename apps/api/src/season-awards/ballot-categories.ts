import {
  awardsCandidates,
  SEASON_AWARD_DEFAULTS,
  seasonAwardSource,
  type AwardsBallotCategory,
  type AwardsConfigEntry,
  type SeasonAwardCategory,
  type SeasonAwardVoteCategory,
} from '@fut-stats/domain';
import type { SeasonMember } from './season-data';

/** Quem concorre numa categoria (posição principal, qualquer um ou só avulsos), do `SEASON_AWARD_DEFAULTS`. */
export function ruleOf(category: SeasonAwardCategory) {
  const found = SEASON_AWARD_DEFAULTS.find((d) => d.category === category)!;
  return { candidates: found.candidates, position: found.position };
}

/** As categorias da votação ligadas, cada uma com todos os candidatos (inclusive o votante, se concorrer). */
export function ballotCategories(
  config: readonly AwardsConfigEntry[],
  members: readonly SeasonMember[],
): AwardsBallotCategory[] {
  return config
    .filter((c) => c.enabled && seasonAwardSource(c.category) === 'VOTE')
    .map((c) => ({
      category: c.category as SeasonAwardVoteCategory,
      picks: c.picks,
      candidateIds: awardsCandidates(members, ruleOf(c.category)).map((m) => m.id),
    }));
}
