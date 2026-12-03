import {
  guestClaimLinkSchema,
  guestClaimPreviewSchema,
  guestClaimResultSchema,
  rosterMemberSchema,
  type CreateGuestInput,
} from '@fut-stats/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../../lib/api';
import { refreshMembers } from '../group/members';
import { useAfterEnter } from '../group/use-enter-group';

/** Cria o convidado já confirmado na rodada (admin). A lista, a presença e os times refazem a partir da API. */
export function useCreateGuest(groupId: string, roundId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateGuestInput) =>
      apiPost(`/groups/${groupId}/rounds/${roundId}/guests`, rosterMemberSchema, input),
    onSuccess: () => refreshMembers(queryClient, groupId),
  });
}

/** Gera (ou troca) o código do link de vínculo do convidado: o link anterior para de valer. */
export function useGuestClaimLink(groupId: string, membershipId: string) {
  return useMutation({
    mutationFn: () =>
      apiPost(`/groups/${groupId}/members/${membershipId}/claim-link`, guestClaimLinkSchema),
  });
}

/** A chave da prévia do vínculo: a consulta e o "Tentar de novo" da espera usam a mesma. */
export const guestClaimKey = (code: string) => ['guest-claim', code] as const;

/** Prévia do vínculo ("Você é o Zé da Pelada X?"); só para quem está logado. */
export function useGuestClaimPreview(code: string, enabled: boolean) {
  return useQuery({
    queryKey: guestClaimKey(code),
    queryFn: ({ signal }) =>
      apiGet(`/guest-claims/${encodeURIComponent(code)}`, guestClaimPreviewSchema, { signal }),
    enabled,
    retry: false,
  });
}

/** Assume o convidado: a conta passa a ser aquele jogador e o grupo entra na sessão. */
export function useClaimGuest(code: string) {
  const afterEnter = useAfterEnter();
  return useMutation({
    mutationFn: () => apiPost(`/guest-claims/${encodeURIComponent(code)}`, guestClaimResultSchema),
    onSuccess: (result) => afterEnter(result.groupId),
  });
}
