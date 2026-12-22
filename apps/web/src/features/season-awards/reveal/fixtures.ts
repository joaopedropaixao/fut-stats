import {
  SEASON_AWARD_LABELS,
  SEASON_AWARD_REVEAL_ORDER,
  seasonAwardSourceSchema,
  type SeasonAwardCategory,
  type SeasonAwardResult,
  type SeasonAwardsResult,
  type SeasonAwardWinner,
} from '@fut-stats/shared';
import { DEFAULT_AVATAR } from '../../../lib/avatar';

/** Dados de teste da revelação (só os testes importam). */
export const winner = (
  nickname: string,
  over: Partial<SeasonAwardWinner> = {},
): SeasonAwardWinner => ({
  membershipId: nickname.toLowerCase(),
  nickname,
  avatar: DEFAULT_AVATAR,
  primaryPosition: 'FORWARD',
  rank: 1,
  value: null,
  votes: null,
  isMe: false,
  ...over,
});

const DATA = [
  'TOP_SCORER',
  'TOP_ASSISTS',
  'TOP_GOALKEEPER',
  'MOST_WINS',
  'MOST_MVPS',
  'BEST_RATING',
];

export function award(
  category: SeasonAwardCategory,
  over: Partial<SeasonAwardResult> = {},
): SeasonAwardResult {
  const revealed = over.winners !== undefined && over.winners !== null;
  return {
    category,
    source: seasonAwardSourceSchema.parse(DATA.includes(category) ? 'DATA' : 'VOTE'),
    label: SEASON_AWARD_LABELS[category],
    picks: 1,
    revealed,
    revealedAt: revealed ? '2027-01-17T18:00:00.000Z' : null,
    winners: null,
    podium: null,
    ...over,
  };
}

/** Os 14, com os de `open` liberados. */
export function result(
  open: Partial<Record<SeasonAwardCategory, SeasonAwardWinner[]>> = {},
  isAdmin = false,
): SeasonAwardsResult {
  return {
    season: 2026,
    seasonNumber: 1,
    closedAt: '2027-01-16T02:59:00.000Z',
    votes: { voted: 12, total: 18 },
    awards: SEASON_AWARD_REVEAL_ORDER.map((c) => award(c, open[c] ? { winners: open[c] } : {})),
    me: { membershipId: 'eu', isAdmin },
  };
}
