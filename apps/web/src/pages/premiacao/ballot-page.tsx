import {
  SEASON_AWARDS_ERROR_LABELS,
  seasonParamSchema,
  type SeasonAwardsView,
} from '@fut-stats/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '../../components/ui/button';
import { PixelText } from '../../components/ui/pixel-text';
import { ErrorState, SkeletonList } from '../../components/ui/states';
import { useCurrentGroup } from '../../features/group/use-current-group';
import { RouteButton } from '../../features/rounds/route-button';
import { BallotSent } from '../../features/season-awards/ballot-sent';
import {
  canAdvance,
  chosenCount,
  goTo,
  initBallot,
  isLastStep,
  picksNeeded,
  toSubmit,
  togglePick,
  type BallotState,
} from '../../features/season-awards/ballot-flow';
import { CandidateGrid } from '../../features/season-awards/candidate-grid';
import { DeadlineLine } from '../../features/season-awards/deadline-line';
import { FormError } from '../../features/season-awards/config-form';
import { awardsErrorMessage } from '../../features/season-awards/error-text';
import { useSeasonAwards, useSeasonAwardsActions } from '../../features/season-awards/queries';
import { AwardsFrame } from '../../features/season-awards/awards-frame';
import { ApiError } from '../../lib/api';
import { cn } from '../../lib/cn';

/** /premiacao/:season/votar: a cédula, uma categoria por vez, e no fim o resumo do voto enviado. */
export function BallotPage() {
  const { season: param } = useParams();
  const { group } = useCurrentGroup();
  const parsed = seasonParamSchema.safeParse(param);
  if (!group) return null;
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
      {parsed.success ? (
        <Content groupId={group.id} season={parsed.data} />
      ) : (
        <ErrorState
          title={SEASON_AWARDS_ERROR_LABELS.INVALID_SEASON}
          message="Esse endereço não é de uma temporada. Volte para o início."
        />
      )}
    </>
  );
}

function Content({ groupId, season }: { groupId: string; season: number }) {
  const awards = useSeasonAwards(groupId, season);
  const view = awards.data;
  return (
    <>
      <header className="flex flex-col gap-2">
        <title>Melhores do ano · Fut Stats</title>
        <PixelText as="h1" size={24} wrap className="outline-none">
          Melhores do ano
        </PixelText>
        {view && view.deadline && view.status === 'VOTING' && (
          <>
            <PixelText wrap className="text-gold">{`Temporada ${view.seasonNumber}`}</PixelText>
            <DeadlineLine deadline={view.deadline} className="text-text-muted" />
          </>
        )}
      </header>
      {awards.isError && !view ? (
        awards.error instanceof ApiError && awards.error.status === 404 ? (
          <ErrorState
            title="Premiação não encontrada"
            message="Ela não existe neste grupo, ou você não está ativo nele."
          />
        ) : (
          <ErrorState
            title="Não deu para abrir a votação"
            message="Confira a internet e tente de novo."
            onRetry={() => void awards.refetch()}
            retrying={awards.isFetching}
          />
        )
      ) : !view ? (
        <SkeletonList rows={3} label="Carregando a votação" />
      ) : (
        <Loaded groupId={groupId} season={season} view={view} />
      )}
    </>
  );
}

function Loaded({
  groupId,
  season,
  view,
}: {
  groupId: string;
  season: number;
  view: SeasonAwardsView;
}) {
  const back = `/premiacao/${season}`;
  if (view.status !== 'VOTING') {
    return (
      <Blocked
        title={
          view.status === 'CLOSED'
            ? SEASON_AWARDS_ERROR_LABELS.AWARDS_CLOSED
            : SEASON_AWARDS_ERROR_LABELS.AWARDS_NOT_OPEN
        }
        message={
          view.status === 'CLOSED'
            ? 'Os prêmios ficam guardados até a confraternização.'
            : 'Quando o admin abrir, você escolhe os melhores por aqui.'
        }
        back={back}
      />
    );
  }
  if (!view.me.canVote) {
    return (
      <Blocked
        title={SEASON_AWARDS_ERROR_LABELS.NOT_A_VOTER}
        message="Só vota quem tem conta e está ativo na pelada."
        back={back}
      />
    );
  }
  if (view.ballot.length === 0) {
    return (
      <Blocked
        title="Ainda não há quem escolher"
        message="Aparecem os ativos que jogaram na temporada. Volte quando houver rodada encerrada."
        back={back}
      />
    );
  }
  return <Flow groupId={groupId} season={season} view={view} />;
}

function Blocked({ title, message, back }: { title: string; message: string; back: string }) {
  return (
    <div className="flex flex-col gap-3">
      <ErrorState title={title} message={message} />
      <RouteButton to={back} label="Ver a premiação" variant="outline" size={52} block />
    </div>
  );
}

/** Votar (uma categoria por vez) e, enviado, o resumo com "Mudar meu voto". */
function Flow({
  groupId,
  season,
  view,
}: {
  groupId: string;
  season: number;
  view: SeasonAwardsView;
}) {
  const navigate = useNavigate();
  const actions = useSeasonAwardsActions(groupId, season);
  const [state, setState] = useState<BallotState>(() => initBallot(view.ballot, view.me.picks));
  // Quem já votou abre no resumo; "Mudar meu voto" volta para os passos, partindo do voto enviado
  const [editing, setEditing] = useState(!view.me.voted);
  const category = view.ballot[state.step];

  if (!editing && view.me.voted) {
    return (
      <BallotSent
        view={view}
        onChange={() => {
          setState(initBallot(view.ballot, view.me.picks));
          setEditing(true);
        }}
      />
    );
  }
  if (!category) return null;

  const needed = picksNeeded(category);
  const chosen = chosenCount(state, category);
  const last = isLastStep(state, view.ballot);

  function previous() {
    if (state.step > 0) setState(goTo(state, state.step - 1, view.ballot));
    else if (view.me.voted) setEditing(false);
    else void navigate(`/premiacao/${season}`);
  }

  function next() {
    if (!canAdvance(state, view.ballot)) return;
    if (!last) {
      setState(goTo(state, state.step + 1, view.ballot));
      return;
    }
    actions.submit.mutate(toSubmit(state, view.ballot), { onSuccess: () => setEditing(false) });
  }

  return (
    <AwardsFrame
      key={category.category}
      label={category.label}
      title={category.label}
      aside={
        <PixelText className="text-text-muted">{`${state.step + 1} de ${view.ballot.length}`}</PixelText>
      }
    >
      <StepStrip current={state.step} total={view.ballot.length} />
      <PixelText wrap className="text-gold">
        {`Escolha ${needed} · ${chosen} ${chosen === 1 ? 'escolhido' : 'escolhidos'}`}
      </PixelText>
      <CandidateGrid
        label={category.label}
        candidates={category.candidates}
        chosen={state.picks[category.category] ?? []}
        onToggle={(id) => setState(togglePick(state, category, id))}
      />
      <p className="text-caption text-text-muted">
        Toque no rosto para escolher e toque de novo para tirar. Você não aparece na lista, e
        ninguém vê o seu voto.
      </p>
      {actions.submit.isError && (
        <FormError
          message={awardsErrorMessage(actions.submit.error, 'Não deu para enviar o voto.')}
        />
      )}
      {/* Em tela estreita as duas teclas empilham (a de avançar em cima): lado a lado não cabe "Próxima" em 320 px */}
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
        <Button
          variant="outline"
          size={52}
          label="Voltar"
          className="order-2 min-[400px]:order-1"
          onClick={previous}
        />
        <Button
          label={last ? 'Enviar voto' : 'Próxima'}
          className="order-1 min-[400px]:order-2"
          disabled={!canAdvance(state, view.ballot)}
          loading={actions.submit.isPending}
          onClick={next}
        />
      </div>
    </AwardsFrame>
  );
}

/** A faixa de passos: um quadradinho comprido por categoria (feito, atual, falta), com o texto para leitor de tela. */
function StepStrip({ current, total }: { current: number; total: number }) {
  return (
    <div role="img" aria-label={`Passo ${current + 1} de ${total}`} className="flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn(
            'h-2 flex-1',
            i < current ? 'bg-text' : i === current ? 'bg-gold' : 'bg-track',
          )}
        />
      ))}
    </div>
  );
}
