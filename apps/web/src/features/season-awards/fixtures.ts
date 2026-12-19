import type {
  AwardsCandidate,
  SeasonAwardConfig,
  SeasonAwardsView,
  SeasonAwardsSummary,
} from '@fut-stats/shared';
import { DEFAULT_AVATAR } from '../../lib/avatar';

/** Dados de teste da premiação (só os testes importam). */
export const avatar: AwardsCandidate['avatar'] = DEFAULT_AVATAR;

export const candidate = (id: string, guest = false): AwardsCandidate => ({
  membershipId: id,
  nickname: id.toUpperCase(),
  avatar,
  primaryPosition: 'DEFENDER',
  guest,
});

type Ballot = SeasonAwardsView['ballot'];

export const ballot = (): Ballot => [
  {
    category: 'GOALKEEPER',
    label: 'Melhor goleiro',
    picks: 1,
    candidates: [candidate('paredao'), candidate('zeca')],
  },
  {
    category: 'DEFENDERS',
    label: 'Melhores zagueiros',
    picks: 2,
    candidates: [candidate('rafa'), candidate('tiao'), candidate('nico', true)],
  },
];

export const config = (): SeasonAwardConfig[] => [
  { category: 'TOP_SCORER', source: 'DATA', enabled: true, picks: 1, label: 'Artilheiro' },
  { category: 'GOALKEEPER', source: 'VOTE', enabled: true, picks: 1, label: 'Melhor goleiro' },
  { category: 'DEFENDERS', source: 'VOTE', enabled: true, picks: 2, label: 'Melhores zagueiros' },
  { category: 'FORWARD', source: 'VOTE', enabled: false, picks: 1, label: 'Melhor atacante' },
];

export const summary = (over: Partial<NonNullable<SeasonAwardsSummary>> = {}) =>
  ({
    season: 2026,
    seasonNumber: 1,
    status: 'VOTING',
    deadline: '2027-01-09T02:59:00.000Z',
    progress: { voted: 12, total: 18 },
    me: { canVote: true, voted: false },
    ...over,
  }) satisfies SeasonAwardsSummary;
