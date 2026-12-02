import { NICKNAME_TAKEN_LABEL, type RosterMember, type UpdateMemberInput } from '@fut-stats/shared';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { PixelText } from '../../components/ui/pixel-text';
import { Sheet } from '../../components/ui/sheet';
import { Switch } from '../../components/ui/switch';
import { EmptyState, ErrorState, SkeletonList } from '../../components/ui/states';
import { useFlashNotice } from '../../features/group/flash';
import {
  useChangeRosterMember,
  useGroupSettings,
  useRoster,
  useUpdateGroupSettings,
} from '../../features/group/members';
import { ClaimLinkSheet } from '../../features/guests/claim-link-sheet';
import { RosterRow } from '../../features/group/roster-row';
import { splitRoster } from '../../features/group/roster-state';
import { useCurrentGroup } from '../../features/group/use-current-group';
import { ApiError, apiErrorMessage } from '../../lib/api';
import { RouteButton } from '../../features/rounds/route-button';

/** `/elenco`: o admin vê todos os membros (mensalistas, avulsos e inativos) e age pelo menu ⋯ de cada linha. */
export function RosterPage() {
  const { group } = useCurrentGroup();
  if (!group) return null;
  // O jogador comum não tem Elenco: volta ao Perfil (a API já responde 403)
  if (group.role !== 'ADMIN') return <Navigate to="/perfil" replace />;
  return <Roster groupId={group.id} groupName={group.name} myMembershipId={group.membershipId} />;
}

type Change = Pick<UpdateMemberInput, 'role' | 'active' | 'playerType'>;

function Roster({
  groupId,
  groupName,
  myMembershipId,
}: {
  groupId: string;
  groupName: string;
  myMembershipId: string;
}) {
  const roster = useRoster(groupId);
  const change = useChangeRosterMember(groupId);
  const settings = useGroupSettings(groupId);
  const updateSettings = useUpdateGroupSettings(groupId);
  const notice = useFlashNotice();
  const navigate = useNavigate();
  const [removing, setRemoving] = useState<RosterMember | null>(null);
  const [inviting, setInviting] = useState<RosterMember | null>(null);

  const edit = (member: RosterMember) => void navigate(`/elenco/${member.id}`);

  /** Aplica a mudança na hora; o aviso fala o que aconteceu (com Desfazer) ou por que não deu. */
  async function apply(member: RosterMember, patch: Change, title: string, undo?: Change) {
    try {
      await change.mutateAsync({ membershipId: member.id, change: patch });
      notice.show({
        kind: 'success',
        title,
        onUndo: undo
          ? () =>
              void change.mutateAsync({ membershipId: member.id, change: undo }).catch((error) =>
                notice.show({
                  kind: 'error',
                  title: 'Não deu certo',
                  message: apiErrorMessage(error, 'Confira a internet e tente de novo.'),
                }),
              )
          : undefined,
      });
    } catch (error) {
      const taken =
        error instanceof ApiError && error.status === 409 && error.body?.code === 'NICKNAME_TAKEN';
      notice.show({
        kind: 'error',
        title: taken ? 'Apelido em uso' : 'Não deu certo',
        message: taken
          ? `${error.body?.message ?? NICKNAME_TAKEN_LABEL}. Edite o apelido para reativar.`
          : apiErrorMessage(error, 'Confira a internet e tente de novo.'),
        onUndo: taken ? () => edit(member) : undefined,
        actionLabel: taken ? 'Editar' : undefined,
      });
    }
  }

  const { data } = roster;
  const { monthly, casual, guests, inactive } = data
    ? splitRoster(data)
    : { monthly: [], casual: [], guests: [], inactive: [] };

  /** O interruptor do grupo: grava na hora; o erro vira aviso e o botão volta ao que a API guardou. */
  function toggleCasualsInRanking(next: boolean) {
    updateSettings.mutate(
      { casualsInRanking: next },
      {
        onSuccess: () =>
          notice.show({
            kind: 'success',
            title: next ? 'Avulsos entram no ranking' : 'Avulsos saem do ranking',
          }),
        onError: (error) =>
          notice.show({
            kind: 'error',
            title: 'Não deu certo',
            message: apiErrorMessage(error, 'Confira a internet e tente de novo.'),
          }),
      },
    );
  }

  const rows = (members: RosterMember[]) => (
    <ul className="flex flex-col bg-surface shadow-card">
      {members.map((member) => (
        <RosterRow
          key={member.id}
          member={member}
          mine={member.id === myMembershipId}
          onEdit={() => edit(member)}
          onToggleAdmin={() =>
            member.role === 'ADMIN'
              ? void apply(member, { role: 'PLAYER' }, `${member.nickname} não é mais admin`, {
                  role: 'ADMIN',
                })
              : void apply(member, { role: 'ADMIN' }, `${member.nickname} agora é admin`, {
                  role: 'PLAYER',
                })
          }
          onTogglePlayerType={() =>
            member.playerType === 'CASUAL'
              ? void apply(
                  member,
                  { playerType: 'MONTHLY' },
                  `${member.nickname} virou mensalista`,
                  {
                    playerType: 'CASUAL',
                  },
                )
              : void apply(member, { playerType: 'CASUAL' }, `${member.nickname} virou avulso`, {
                  playerType: 'MONTHLY',
                })
          }
          onRemove={() => setRemoving(member)}
          onInvite={() => setInviting(member)}
          onReactivate={() =>
            void apply(member, { active: true }, `${member.nickname} voltou ao elenco`, {
              active: false,
            })
          }
        />
      ))}
    </ul>
  );

  return (
    <>
      <title>Elenco · Fut Stats</title>
      <RouteButton
        to="/perfil"
        label="Perfil"
        icon="chevronLeft"
        variant="outline"
        size={44}
        className="self-start"
      />
      <PixelText as="h1" size={24} wrap className="outline-none">
        Elenco
      </PixelText>
      {roster.isError ? (
        <ErrorState
          title="Não deu para carregar o elenco"
          message="Confira a internet e tente de novo."
          onRetry={() => void roster.refetch()}
          retrying={roster.isFetching}
        />
      ) : !data ? (
        <SkeletonList rows={5} label="Carregando o elenco" />
      ) : data.length === 0 ? (
        <EmptyState title="Elenco vazio" message="Convide a turma pelo link do Perfil." />
      ) : (
        <>
          <section className="flex flex-col gap-2">
            <h2>
              <PixelText>{`Mensalistas · ${monthly.length}`}</PixelText>
            </h2>
            {rows(monthly)}
          </section>
          <section className="flex flex-col gap-2">
            <h2>
              <PixelText>{`Avulsos · ${casual.length}`}</PixelText>
            </h2>
            <div className="bg-surface shadow-card">
              <Switch
                label="Aparecem no ranking"
                checked={settings.data?.casualsInRanking ?? false}
                loading={settings.isPending || updateSettings.isPending}
                disabled={!settings.data}
                onCheckedChange={toggleCasualsInRanking}
              />
            </div>
            {casual.length > 0 && rows(casual)}
          </section>
          {guests.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2>
                <PixelText>{`Convidados · ${guests.length}`}</PixelText>
              </h2>
              {rows(guests)}
            </section>
          )}
          {inactive.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2>
                <PixelText className="text-text-muted">{`Inativos · ${inactive.length}`}</PixelText>
              </h2>
              {rows(inactive)}
            </section>
          )}
        </>
      )}
      {removing && (
        <Sheet
          title={`${removing.guest ? 'Desativar' : 'Remover'} ${removing.nickname}?`}
          onClose={() => setRemoving(null)}
          actions={(close) => (
            <>
              <Button
                variant="outline"
                size={52}
                label="Voltar"
                className="flex-1"
                onClick={close}
              />
              <Button
                variant="danger"
                size={52}
                icon="trash"
                label={removing.guest ? 'Desativar' : 'Remover'}
                className="flex-1"
                onClick={() => {
                  const member = removing;
                  close();
                  void apply(member, { active: false }, `${member.nickname} saiu do elenco`, {
                    active: true,
                  });
                }}
              />
            </>
          )}
        >
          <p>
            {removing.guest
              ? 'Ele sai do elenco e não aparece mais para escalar. O histórico dele fica. Dá para reativar depois.'
              : 'Ele sai do elenco e perde o acesso. O histórico dele fica. Dá para reativar depois.'}
          </p>
        </Sheet>
      )}
      {inviting && (
        <ClaimLinkSheet
          groupId={groupId}
          groupName={groupName}
          member={inviting}
          onClose={() => setInviting(null)}
        />
      )}
      {notice.node}
    </>
  );
}
