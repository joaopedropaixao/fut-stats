import { SEASON_AWARDS_ERROR_LABELS, seasonParamSchema } from '@fut-stats/shared';
import { useParams } from 'react-router';
import { ErrorState, SkeletonList } from '../../components/ui/states';
import { useCurrentGroup } from '../../features/group/use-current-group';
import { RouteButton } from '../../features/rounds/route-button';
import { useSeasonAwardsResult } from '../../features/season-awards/reveal/queries';
import { RevealFlow } from '../../features/season-awards/reveal/reveal-flow';
import { ApiError } from '../../lib/api';

/** /premiacao/:season/abrir: o pacote dos Melhores do ano e os pacotinhos, um por prêmio. */
export function RevealPage() {
  const { season: param } = useParams();
  const { group } = useCurrentGroup();
  const parsed = seasonParamSchema.safeParse(param);
  if (!group) return null;
  return (
    <>
      <title>Melhores do ano · Fut Stats</title>
      {parsed.success ? (
        <Content key={group.id} groupId={group.id} groupName={group.name} season={parsed.data} />
      ) : (
        <ErrorState
          title={SEASON_AWARDS_ERROR_LABELS.INVALID_SEASON}
          message="Esse endereço não é de uma temporada. Volte para o início."
        />
      )}
    </>
  );
}

function Content({
  groupId,
  groupName,
  season,
}: {
  groupId: string;
  groupName: string;
  season: number;
}) {
  const result = useSeasonAwardsResult(groupId, season);
  if (result.data) {
    return (
      <RevealFlow groupId={groupId} groupName={groupName} season={season} result={result.data} />
    );
  }
  const status = result.error instanceof ApiError ? result.error.status : null;
  return (
    <>
      <RouteButton
        to="/"
        label="Início"
        icon="chevronLeft"
        variant="outline"
        size={44}
        className="self-start"
      />
      {result.isError ? (
        status === 409 || status === 404 ? (
          <ErrorState
            title={
              status === 409
                ? SEASON_AWARDS_ERROR_LABELS.AWARDS_NOT_CLOSED
                : 'Premiação não encontrada'
            }
            message={
              status === 409
                ? 'Os pacotinhos aparecem depois que a votação fechar.'
                : 'Ela não existe neste grupo, ou você não está ativo nele.'
            }
          />
        ) : (
          <ErrorState
            title="Não deu para abrir a premiação"
            message="Confira a internet e tente de novo."
            onRetry={() => void result.refetch()}
            retrying={result.isFetching}
          />
        )
      ) : (
        <SkeletonList rows={3} label="Carregando a premiação" />
      )}
    </>
  );
}
