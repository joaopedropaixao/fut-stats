import { SEASON_AWARD_LABELS, type SeasonAwardsView } from '@fut-stats/shared';
import { useState } from 'react';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Icon } from '../../components/ui/icons';
import { PixelText } from '../../components/ui/pixel-text';
import { Meter } from '../voting/meter';
import { RouteButton } from '../rounds/route-button';
import { AwardsFrame, MOMENT_SHADOW } from './awards-frame';
import { hasUpdate, initDraft, toOpenInput, toUpdateInput, type ConfigDraft } from './config-draft';
import { ConfigForm, FormError } from './config-form';
import { DeadlineLine } from './deadline-line';
import { awardsClosesInLabel } from './deadline-label';
import { awardsErrorMessage } from './error-text';
import type { useSeasonAwardsActions } from './queries';

type Actions = ReturnType<typeof useSeasonAwardsActions>;

/** Os prêmios em jogo (os ligados), para quem só acompanha: dos números e da votação. */
export function PrizeList({ view }: { view: SeasonAwardsView }) {
  const enabled = view.config.filter((c) => c.enabled);
  if (enabled.length === 0) return null;
  return (
    <section aria-labelledby="premios" className="flex flex-col gap-3">
      <PixelText as="h2" id="premios" size={24}>
        Os prêmios
      </PixelText>
      <ul
        className="moment-frame animate-moment-in flex flex-col bg-surface"
        style={{ boxShadow: MOMENT_SHADOW }}
      >
        {enabled.map((c, i) => (
          <li
            key={c.category}
            className={
              i > 0
                ? 'flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 shadow-[inset_0_2px_0_0_var(--color-border)]'
                : 'flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2'
            }
          >
            <PixelText wrap>{SEASON_AWARD_LABELS[c.category]}</PixelText>
            <PixelText className="shrink-0 text-text-muted">
              {c.source === 'DATA' ? 'Dos números' : 'Da votação'}
            </PixelText>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Antes de abrir: o admin configura e abre; os outros esperam. */
export function NotOpenPanel({ view, actions }: { view: SeasonAwardsView; actions: Actions }) {
  const [draft, setDraft] = useState<ConfigDraft>(() =>
    initDraft(view.config, view.deadline, new Date()),
  );
  if (!view.permissions.open) {
    return (
      <AwardsFrame label="A votação ainda não abriu" title="Em breve">
        <p className="text-sm text-text-muted">
          A votação dos melhores do ano ainda não abriu. Quando o admin abrir, você escolhe os
          melhores da temporada por aqui.
        </p>
        <RouteButton to="/" variant="outline" size={52} label="Voltar para o início" block />
      </AwardsFrame>
    );
  }
  return (
    <AwardsFrame label="Abrir a votação" title="Abrir a votação">
      <p className="text-sm text-text-muted">
        Quem tem conta e está ativo vota. A votação fecha sozinha no prazo, e os prêmios só aparecem
        quando você liberar na confraternização.
      </p>
      <ConfigForm
        config={view.config}
        draft={draft}
        onDraft={setDraft}
        canEdit
        canEditCategories
        deadlineHint="Sugestão: 7 dias a partir de hoje. Dá para mudar enquanto estiver aberta."
      />
      {actions.open.isError && (
        <FormError
          message={awardsErrorMessage(actions.open.error, 'Não deu para abrir a votação.')}
        />
      )}
      <Button
        label="Abrir votação"
        block
        loading={actions.open.isPending}
        onClick={() => actions.open.mutate(toOpenInput(view.config, draft))}
      />
    </AwardsFrame>
  );
}

/** Votação aberta: o prazo, quantos votaram e a tecla de votar (para quem vota). */
export function VotingPanel({
  view,
  remaining,
}: {
  view: SeasonAwardsView;
  remaining: number | null;
}) {
  const { me } = view;
  return (
    <AwardsFrame
      label="Votação aberta"
      title="Votação aberta"
      aside={
        remaining !== null && remaining > 0 ? (
          <Badge variant="deadline" label={awardsClosesInLabel(remaining)} neutralIcon />
        ) : undefined
      }
    >
      {view.deadline && <DeadlineLine deadline={view.deadline} className="text-gold" />}
      {!view.permissions.close && (
        <Meter voted={view.progress.voted} total={view.progress.total} tone="gold" />
      )}
      {me.canVote ? (
        <>
          {me.voted && (
            <span className="inline-flex items-center gap-2 text-text">
              <Icon name="check" size={18} strokeWidth={3} />
              <PixelText>Você já votou</PixelText>
            </span>
          )}
          <p className="text-sm text-text-muted">
            Ninguém vê em quem você votou. Dá para mudar até o fim do prazo.
          </p>
          <RouteButton
            to={`/premiacao/${view.season}/votar`}
            label={me.voted ? 'Mudar meu voto' : 'Votar'}
            block
          />
        </>
      ) : (
        <p className="text-sm text-text-muted">
          Só vota quem tem conta e está ativo na pelada. Você acompanha por aqui.
        </p>
      )}
    </AwardsFrame>
  );
}

/** Os ajustes do admin com a votação aberta: prazo (adiar), prêmios dos números e, até o 1º voto, os da votação. */
export function EditPanel({
  view,
  actions,
  onSaved,
}: {
  view: SeasonAwardsView;
  actions: Actions;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<ConfigDraft>(() =>
    initDraft(view.config, view.deadline, new Date()),
  );
  const input = toUpdateInput(view.config, view.deadline, draft, !view.permissions.editCategories);
  return (
    <section
      aria-label="Ajustes da votação"
      className="moment-frame animate-moment-in flex flex-col gap-5 bg-surface-raised p-4"
      style={{ boxShadow: MOMENT_SHADOW }}
    >
      <PixelText as="h2" size={24} wrap>
        Ajustes
      </PixelText>
      <ConfigForm
        config={view.config}
        draft={draft}
        onDraft={setDraft}
        canEdit={view.permissions.edit}
        canEditCategories={view.permissions.editCategories}
        deadlineHint="Dá para adiar o prazo enquanto a votação estiver aberta."
      />
      {actions.update.isError && (
        <FormError message={awardsErrorMessage(actions.update.error, 'Não deu para salvar.')} />
      )}
      <Button
        variant="outline"
        size={52}
        icon="check"
        label="Salvar ajustes"
        block
        disabled={!hasUpdate(input)}
        loading={actions.update.isPending}
        onClick={() => actions.update.mutate(input, { onSuccess: onSaved })}
      />
    </section>
  );
}

/** Votação fechada: o resultado fica guardado; o admin libera na confraternização (a tela de liberar vem na próxima entrega). */
export function ClosedPanel({ view }: { view: SeasonAwardsView }) {
  const revealed = view.revealStarted;
  return (
    <AwardsFrame
      label={revealed ? 'Premiação liberada' : 'Prêmios guardados até a confraternização'}
      title={revealed ? 'Premiação liberada' : 'Votação encerrada'}
    >
      <span className="inline-flex items-start gap-2 text-gold">
        <Icon name="lock" size={18} className="mt-0.5 shrink-0" />
        <PixelText wrap>
          {revealed ? 'Já tem prêmio liberado' : 'Prêmios guardados até a confraternização'}
        </PixelText>
      </span>
      <p className="text-sm text-text-muted">
        {view.endReason === 'ADMIN_CLOSED'
          ? 'O admin encerrou a votação.'
          : 'A votação fechou no prazo.'}{' '}
        {`${view.progress.voted} de ${view.progress.total} votaram.${revealed ? '' : ' Ninguém vê o resultado antes de o admin liberar.'}`}
      </p>
      {view.permissions.reveal && (
        <p className="text-sm text-text-muted">
          Na confraternização, o admin libera os prêmios por aqui.
        </p>
      )}
    </AwardsFrame>
  );
}
