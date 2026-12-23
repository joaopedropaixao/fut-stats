import {
  seasonAwardsResultSchema,
  type RevealSeasonAwardsInput,
  type SeasonAwardsResult,
} from '@fut-stats/shared';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../../../lib/api';
import { awardsErrorCode, awardsErrorMessage } from '../error-text';
import { seasonAwardsCurrentKey, seasonAwardsViewKey } from '../queries';
import { releaseInOrder } from './release-sequence';
import type { TeamCategory } from './reveal-logic';

/** Enquanto há prêmio trancado e a tela está aberta: o admin libera e o cadeado sai nos celulares do grupo. */
export const LOCKED_REFRESH_MS = 10_000;

const path = (groupId: string, season: number) => `/groups/${groupId}/season-awards/${season}`;
export const resultKey = (groupId: string, season: number) =>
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

/** Um prêmio, todos os que faltam (`{}`) ou as posições da Seleção, uma chamada por vez. */
export type RevealRequest = RevealSeasonAwardsInput | { sequence: TeamCategory[] };

/** A resposta é o resultado novo (nenhuma, se na Seleção outro admin já tinha liberado tudo). */
export function revealMutationOptions(queryClient: QueryClient, groupId: string, season: number) {
  const post = (input: RevealSeasonAwardsInput) =>
    apiPost(`${path(groupId, season)}/reveal`, seasonAwardsResultSchema, input);
  const refetch = () =>
    void queryClient.invalidateQueries({ queryKey: resultKey(groupId, season) });
  return {
    mutationFn: (input: RevealRequest): Promise<SeasonAwardsResult | null> =>
      'sequence' in input
        ? releaseInOrder(
            input.sequence,
            (category) => post({ category }),
            (error) => awardsErrorCode(error) === 'AWARD_ALREADY_REVEALED',
          )
        : post(input),
    onSuccess: (result: SeasonAwardsResult | null) => {
      if (result) queryClient.setQueryData(resultKey(groupId, season), result);
      else refetch();
      void queryClient.invalidateQueries({
        queryKey: seasonAwardsCurrentKey(groupId),
        exact: true,
      });
    },
    // Outro admin liberou antes, ou a sequência parou no meio: a verdade é a do servidor
    onError: refetch,
  };
}

/** O erro da liberação, em texto. */
export const revealErrorText = (error: unknown) =>
  awardsErrorMessage(error, 'Confira a internet e tente de novo.');

export function useRevealAwards(groupId: string, season: number) {
  const queryClient = useQueryClient();
  return useMutation(revealMutationOptions(queryClient, groupId, season));
}
