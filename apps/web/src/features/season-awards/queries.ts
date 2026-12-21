import {
  seasonAwardsSummarySchema,
  seasonAwardsViewSchema,
  type OpenSeasonAwardsInput,
  type SeasonAwardsView,
  type SubmitAwardsBallotInput,
  type UpdateSeasonAwardsInput,
} from '@fut-stats/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPatch, apiPost, apiPut } from '../../lib/api';

const awardsPath = (groupId: string) => `/groups/${groupId}/season-awards`;

export const seasonAwardsKey = (groupId: string) => ['season-awards', groupId] as const;
export const seasonAwardsCurrentKey = (groupId: string) =>
  [...seasonAwardsKey(groupId), 'current'] as const;
export const seasonAwardsViewKey = (groupId: string, season: number) =>
  [...seasonAwardsKey(groupId), season] as const;

/** Votação aberta: confere o andamento a cada 30 s (e ao voltar para a aba). Fechada ou por abrir, nada muda sozinho. */
const VOTING_REFRESH_MS = 30_000;

/** O card do Início: a premiação em andamento do grupo, ou `null` (o início segue sem o card). */
export function useSeasonAwardsCurrent(groupId: string) {
  return useQuery({
    queryKey: seasonAwardsCurrentKey(groupId),
    queryFn: ({ signal }) =>
      apiGet(`${awardsPath(groupId)}/current`, seasonAwardsSummarySchema, { signal }),
    enabled: groupId !== '',
    refetchOnWindowFocus: true,
  });
}

/** A premiação de uma temporada (a tela inteira vem dela: estado, configuração, cédula e permissões). */
export function useSeasonAwards(groupId: string, season: number | null) {
  return useQuery({
    queryKey: seasonAwardsViewKey(groupId, season ?? 0),
    queryFn: ({ signal }) =>
      apiGet(`${awardsPath(groupId)}/${season}`, seasonAwardsViewSchema, { signal }),
    enabled: season !== null,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => (query.state.data?.status === 'VOTING' ? VOTING_REFRESH_MS : false),
  });
}

/** Abrir, ajustar, votar e encerrar devolvem a visão nova: troca o cache e refaz o card do Início. */
export function useSeasonAwardsActions(groupId: string, season: number) {
  const queryClient = useQueryClient();
  const path = `${awardsPath(groupId)}/${season}`;
  const setView = (view: SeasonAwardsView) => {
    queryClient.setQueryData(seasonAwardsViewKey(groupId, season), view);
    void queryClient.invalidateQueries({
      queryKey: seasonAwardsCurrentKey(groupId),
      exact: true,
    });
  };
  // Votou ou ajustou com a visão velha (fechou, mudou): a do servidor é a que vale
  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: seasonAwardsViewKey(groupId, season) });

  return {
    open: useMutation({
      mutationFn: (input: OpenSeasonAwardsInput) =>
        apiPost(`${path}/open`, seasonAwardsViewSchema, input),
      onSuccess: setView,
    }),
    update: useMutation({
      mutationFn: (input: UpdateSeasonAwardsInput) => apiPatch(path, seasonAwardsViewSchema, input),
      onSuccess: setView,
      onError: refresh,
    }),
    submit: useMutation({
      mutationFn: (input: SubmitAwardsBallotInput) =>
        apiPut(`${path}/ballot`, seasonAwardsViewSchema, input),
      onSuccess: setView,
      onError: refresh,
    }),
    close: useMutation({
      mutationFn: () => apiPost(`${path}/close`, seasonAwardsViewSchema),
      onSuccess: setView,
      onError: refresh,
    }),
  };
}
