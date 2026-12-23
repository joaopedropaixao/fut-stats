import {
  SEASON_AWARDS_ERROR_LABELS,
  seasonParamSchema,
  type SeasonAwardsView,
} from '@fut-stats/shared';
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { ErrorState, SkeletonList } from '../../components/ui/states';
import { PixelText } from '../../components/ui/pixel-text';
import { useNotice } from '../../components/ui/use-notice';
import { useCurrentGroup } from '../../features/group/use-current-group';
import { RouteButton } from '../../features/rounds/route-button';
import { AdminPanel } from '../../features/season-awards/admin-panel';
import { awardsErrorMessage } from '../../features/season-awards/error-text';
import {
  ClosedPanel,
  EditPanel,
  NotOpenPanel,
  PrizeList,
  VotingPanel,
} from '../../features/season-awards/panels';
import { useSeasonAwards, useSeasonAwardsActions } from '../../features/season-awards/queries';
import { ApiError } from '../../lib/api';

/** /premiacao/:season: configurar e abrir (admin), acompanhar a votação, votar e, fechada, os prêmios guardados. */
export function AwardsPage() {
  const { season: param } = useParams();
  const { group } = useCurrentGroup();
  const parsed = seasonParamSchema.safeParse(param);
  if (!group) return null;
  return (
    <>
      <RouteButton
        to="/perfil"
        label="Perfil"
        icon="chevronLeft"
        variant="outline"
        size={44}
        className="self-start"
      />
      {parsed.success ? (
        <Content groupId={group.id} season={parsed.data} />
      ) : (
        <>
          <Heading season={null} seasonNumber={null} />
          <ErrorState
            title={SEASON_AWARDS_ERROR_LABELS.INVALID_SEASON}
            message="Esse endereço não é de uma temporada. Volte para o início."
          />
        </>
      )}
    </>
  );
}

function Heading({ season, seasonNumber }: { season: number | null; seasonNumber: number | null }) {
  return (
    <header className="flex flex-col gap-2">
      <title>Premiação · Fut Stats</title>
      <PixelText as="h1" size={24} wrap className="outline-none">
        Premiação
      </PixelText>
      {season !== null && seasonNumber !== null && (
        <PixelText wrap className="text-gold">{`Temporada ${seasonNumber} · ${season}`}</PixelText>
      )}
    </header>
  );
}

function Content({ groupId, season }: { groupId: string; season: number }) {
  const awards = useSeasonAwards(groupId, season);
  const view = awards.data;
  // Já tem prêmio liberado: o aviso, o push e o Perfil caem direto nos pacotinhos
  if (view?.revealStarted) return <Navigate to={`/premiacao/${season}/abrir`} replace />;
  return (
    <>
      <Heading season={season} seasonNumber={view?.seasonNumber ?? null} />
      {awards.isError && !view ? (
        awards.error instanceof ApiError && awards.error.status === 404 ? (
          <ErrorState
            title="Premiação não encontrada"
            message="Ela não existe neste grupo, ou você não está ativo nele."
          />
        ) : (
          <ErrorState
            title="Não deu para abrir a premiação"
            message="Confira a internet e tente de novo."
            onRetry={() => void awards.refetch()}
            retrying={awards.isFetching}
          />
        )
      ) : !view ? (
        <SkeletonList rows={3} label="Carregando a premiação" />
      ) : (
        <Loaded groupId={groupId} season={season} view={view} updatedAt={awards.dataUpdatedAt} />
      )}
    </>
  );
}

/** Quanto falta para o prazo (ms), no relógio da API (o do aparelho pode estar errado), recontado a cada 20 s. */
function useRemaining(view: SeasonAwardsView, updatedAt: number): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(timer);
  }, []);
  if (view.deadline === null) return null;
  const offset = Date.parse(view.serverTime) - updatedAt;
  return Date.parse(view.deadline) - (now + offset);
}

function Loaded({
  groupId,
  season,
  view,
  updatedAt,
}: {
  groupId: string;
  season: number;
  view: SeasonAwardsView;
  updatedAt: number;
}) {
  const actions = useSeasonAwardsActions(groupId, season);
  const notice = useNotice();
  const remaining = useRemaining(view, updatedAt);

  // Abriu: a tela já virou a da votação aberta; o aviso confirma
  const { show } = notice;
  const opened = actions.open.isSuccess;
  useEffect(() => {
    if (opened) show({ kind: 'success', title: 'Votação aberta' });
  }, [opened, show]);

  const fail = (error: unknown) =>
    notice.show({
      kind: 'error',
      title: 'Não deu certo',
      message: awardsErrorMessage(error, 'Confira a internet e tente de novo.'),
    });

  return (
    <div className="flex flex-col gap-6 pb-4">
      {view.status === 'NOT_OPEN' && <NotOpenPanel view={view} actions={actions} />}
      {view.status === 'VOTING' && (
        <>
          <VotingPanel view={view} remaining={remaining} />
          {/* Para o admin, os ajustes já listam todos os prêmios */}
          {!view.permissions.edit && <PrizeList view={view} />}
          {view.permissions.close && (
            <AdminPanel
              view={view}
              closing={actions.close.isPending}
              onClose={() => actions.close.mutate(undefined, { onError: fail })}
            >
              {view.permissions.edit && (
                <EditPanel
                  view={view}
                  actions={actions}
                  onSaved={() => notice.show({ kind: 'success', title: 'Ajustes salvos' })}
                />
              )}
            </AdminPanel>
          )}
        </>
      )}
      {view.status === 'CLOSED' && (
        <>
          <ClosedPanel view={view} />
          <PrizeList view={view} />
        </>
      )}
      {notice.node}
    </div>
  );
}
