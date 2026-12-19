import { FORMATION } from '../core/formation';
import type { Position } from '../core/position';

/**
 * Prêmios da premiação da temporada (Melhores do ano; spec `docs/specs/melhores-do-ano.md`). Igual ao enum
 * `SeasonAwardCategory` do banco. Os 6 primeiros saem dos números da temporada; os outros, da votação do grupo.
 */
export const SEASON_AWARD_DATA_CATEGORIES = [
  'TOP_SCORER',
  'TOP_ASSISTS',
  'TOP_GOALKEEPER',
  'MOST_WINS',
  'MOST_MVPS',
  'BEST_RATING',
] as const;

/** As de posição formam o time da temporada (do goleiro ao atacante); depois a menção honrosa e o Craque do ano. */
export const SEASON_AWARD_VOTE_CATEGORIES = [
  'GOALKEEPER',
  'DEFENDERS',
  'WINGERS',
  'MIDFIELDER',
  'FORWARD',
  'HONORABLE_MENTION',
  'PLAYER_OF_THE_YEAR',
] as const;

export const SEASON_AWARD_CATEGORIES = [
  ...SEASON_AWARD_DATA_CATEGORIES,
  ...SEASON_AWARD_VOTE_CATEGORIES,
] as const;

export type SeasonAwardDataCategory = (typeof SEASON_AWARD_DATA_CATEGORIES)[number];
export type SeasonAwardVoteCategory = (typeof SEASON_AWARD_VOTE_CATEGORIES)[number];
export type SeasonAwardCategory = (typeof SEASON_AWARD_CATEGORIES)[number];

export const SEASON_AWARD_SOURCES = ['DATA', 'VOTE'] as const;
export type SeasonAwardSource = (typeof SEASON_AWARD_SOURCES)[number];

/** Quem pode ser votado numa categoria: pela posição principal, qualquer candidato ou só avulsos. */
export const SEASON_AWARD_CANDIDATE_RULES = ['POSITION', 'ANY', 'CASUAL'] as const;
export type SeasonAwardCandidateRule = (typeof SEASON_AWARD_CANDIDATE_RULES)[number];

/** Ordem fixa de liberação na festa: os números, o time da goleira ao ataque, a menção honrosa e o Craque do ano. */
export const SEASON_AWARD_REVEAL_ORDER: readonly SeasonAwardCategory[] = SEASON_AWARD_CATEGORIES;

/** Escolhas por categoria da votação: de 1 a 3 (configurável pelo admin). */
export const SEASON_AWARD_PICKS_MIN = 1;
export const SEASON_AWARD_PICKS_MAX = 3;
/** Nome da menção honrosa: até 24 letras. */
export const SEASON_AWARD_LABEL_MAX = 24;
/** Prazo da votação: no mínimo 1 hora e no máximo 30 dias a partir de agora; sugestão de 7 dias. */
export const SEASON_AWARDS_DEADLINE_MIN_HOURS = 1;
export const SEASON_AWARDS_DEADLINE_MAX_DAYS = 30;
export const SEASON_AWARDS_DEADLINE_DEFAULT_DAYS = 7;

export interface SeasonAwardDefault {
  category: SeasonAwardCategory;
  source: SeasonAwardSource;
  enabled: boolean;
  /** Escolhas na cédula (só nas da votação; 1 nos dados). */
  picks: number;
  /** Só nas da votação. */
  candidates: SeasonAwardCandidateRule | null;
  /** Posição das categorias de posição. */
  position: Position | null;
}

const POSITION_OF: Partial<Record<SeasonAwardVoteCategory, Position>> = {
  GOALKEEPER: 'GOALKEEPER',
  DEFENDERS: 'DEFENDER',
  WINGERS: 'WINGER',
  MIDFIELDER: 'MIDFIELDER',
  FORWARD: 'FORWARD',
};

/**
 * Configuração padrão de cada prêmio. Tudo ligado menos a menção honrosa (critério ainda a definir pelo dono: até lá,
 * `ANY`). As vagas de posição vêm da `FORMATION` (2 zagueiros, 2 alas).
 */
export const SEASON_AWARD_DEFAULTS: readonly SeasonAwardDefault[] = SEASON_AWARD_CATEGORIES.map(
  (category): SeasonAwardDefault => {
    if ((SEASON_AWARD_DATA_CATEGORIES as readonly string[]).includes(category)) {
      return {
        category,
        source: 'DATA',
        enabled: true,
        picks: 1,
        candidates: null,
        position: null,
      };
    }
    const position = POSITION_OF[category as SeasonAwardVoteCategory] ?? null;
    return {
      category,
      source: 'VOTE',
      enabled: category !== 'HONORABLE_MENTION',
      picks: position ? FORMATION[position] : 1,
      candidates: position ? 'POSITION' : 'ANY',
      position,
    };
  },
);

export function isSeasonAwardCategory(value: unknown): value is SeasonAwardCategory {
  return (
    typeof value === 'string' && (SEASON_AWARD_CATEGORIES as readonly string[]).includes(value)
  );
}

export function seasonAwardSource(category: SeasonAwardCategory): SeasonAwardSource {
  return (SEASON_AWARD_DATA_CATEGORIES as readonly string[]).includes(category) ? 'DATA' : 'VOTE';
}

/** Problemas da configuração (`validateAwardsConfig`, a implementar). */
export const SEASON_AWARDS_CONFIG_ERRORS = [
  'INVALID_DEADLINE',
  'INVALID_PICKS',
  'INVALID_LABEL',
  'NO_CATEGORIES',
] as const;
export type SeasonAwardsConfigError = (typeof SEASON_AWARDS_CONFIG_ERRORS)[number];

/** Problemas da cédula (`validateAwardsBallot`, a implementar). */
export const AWARDS_BALLOT_ERRORS = [
  'MISSING_CATEGORY',
  'UNKNOWN_CATEGORY',
  'WRONG_PICK_COUNT',
  'SELF_VOTE',
  'NOT_A_CANDIDATE',
  'DUPLICATE_PICK',
] as const;
export type AwardsBallotError = (typeof AWARDS_BALLOT_ERRORS)[number];
