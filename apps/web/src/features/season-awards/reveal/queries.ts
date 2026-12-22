import {
  seasonAwardsResultSchema,
  type RevealSeasonAwardsInput,
  type SeasonAwardsResult,
} from '@fut-stats/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../../../lib/api';
import { seasonAwardsCurrentKey, seasonAwardsViewKey } from '../queries';

/** Enquanto há prêmio trancado e a tela está aberta: o admin libera e o cadeado sai nos celulares do grupo. */
export const LOCKED_REFRESH_MS = 10_000;

const path = (groupId: string, season: number) => `/groups/${groupId}/season-awards/${season}`;
const resultKey = (groupId: string, season: number) =>
  [...seasonAwardsViewKey(groupId, season), 'result'] as const;

export function useSeasonAwardsResult(groupId: string, season: number) {
  return useQuery({
    queryKey: resultKey(groupId, season),
    queryFn: ({ signal }) =>
      apiGet(`${path(groupId, season)}/result`, seasonAwardsResultSchema, { signal }),
    refetchOnWindowFocus: true,
    refetchInterval: (query) =>
      query.state.data?.awards.some((a) => !a.revealed) ? LOCKED_REFRESH_MS : false,
  });
}

/** Libera um prêmio (ou todos os que faltam): a resposta é o resultado novo. */
export function useRevealAwards(groupId: string, season: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RevealSeasonAwardsInput) =>
      apiPost(`${path(groupId, season)}/reveal`, seasonAwardsResultSchema, input),
    onSuccess: (result: SeasonAwardsResult) => {
      queryClient.setQueryData(resultKey(groupId, season), result);
      void queryClient.invalidateQueries({
        queryKey: seasonAwardsCurrentKey(groupId),
        exact: true,
      });
    },
    // Outro admin liberou antes: a verdade é a do servidor
    onError: () => void queryClient.invalidateQueries({ queryKey: resultKey(groupId, season) }),
  });
}
