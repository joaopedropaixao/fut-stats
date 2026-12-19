import {
  SEASON_AWARD_LABELS,
  SEASON_AWARDS_ERROR_LABELS,
  type SeasonAwardConfig,
} from '@fut-stats/shared';
import type { ReactNode } from 'react';
import { DateTimeField } from '../../components/ui/date-time-field';
import { Icon } from '../../components/ui/icons';
import { PixelText } from '../../components/ui/pixel-text';
import { Switch } from '../../components/ui/switch';
import { cn } from '../../lib/cn';
import type { ConfigDraft } from './config-draft';
import { PicksStepper } from './picks-stepper';

/** O prazo vai até 30 dias (a API confere): a lista de dias do campo cobre o mês. */
const DAYS_AHEAD = 31;

type ConfigFormProps = {
  config: readonly SeasonAwardConfig[];
  draft: ConfigDraft;
  onDraft: (draft: ConfigDraft) => void;
  /** Os 6 dos números e o prazo mudam (admin com a votação por abrir ou aberta). */
  canEdit: boolean;
  /** As categorias da votação mudam (por abrir, ou aberta e sem nenhuma cédula). */
  canEditCategories: boolean;
  deadlineHint: string;
};

/**
 * O que o admin configura: o prazo, os prêmios dos números (liga/desliga) e os da votação (liga/desliga, escolhas
 * de 1 a 3 e o nome da menção honrosa). Depois do 1º voto as da votação ficam travadas, com o aviso. Quem confere
 * o que vale (prazo, quantidade, nome) é a API: aqui só aparece o que ela respondeu.
 */
export function ConfigForm({
  config,
  draft,
  onDraft,
  canEdit,
  canEditCategories,
  deadlineHint,
}: ConfigFormProps) {
  const data = config.filter((c) => c.source === 'DATA');
  const vote = config.filter((c) => c.source === 'VOTE');
  const entry = (category: string) => draft.entries[category] ?? { enabled: false, picks: 1 };
  const setEntry = (category: string, next: Partial<{ enabled: boolean; picks: number }>) =>
    onDraft({
      ...draft,
      entries: { ...draft.entries, [category]: { ...entry(category), ...next } },
    });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <PixelText as="h3" className="text-text-muted">
          Fecha em
        </PixelText>
        <DateTimeField
          value={draft.deadline}
          onChange={(deadline) => onDraft({ ...draft, deadline })}
          daysAhead={DAYS_AHEAD}
        />
        <p className="text-caption text-text-muted">{deadlineHint}</p>
      </div>

      <Group title="Prêmios dos números" note="Saem das estatísticas da temporada.">
        {data.map((c, i) => (
          <Switch
            key={c.category}
            label={SEASON_AWARD_LABELS[c.category]}
            checked={entry(c.category).enabled}
            disabled={!canEdit}
            onCheckedChange={(enabled) => setEntry(c.category, { enabled })}
            className={cn(i > 0 && 'shadow-[inset_0_2px_0_0_var(--color-border)]')}
          />
        ))}
      </Group>

      <Group title="Prêmios da votação" note="O grupo escolhe, e o voto é secreto.">
        {!canEditCategories && (
          <p className="flex items-start gap-2 bg-surface-3 px-4 py-3 text-sm text-text">
            <Icon name="lock" size={16} className="mt-0.5 shrink-0" />
            {SEASON_AWARDS_ERROR_LABELS.AWARDS_HAS_BALLOTS}
          </p>
        )}
        {vote.map((c, i) => {
          const current = entry(c.category);
          return (
            <div
              key={c.category}
              className={cn(
                'flex flex-col',
                (i > 0 || !canEditCategories) && 'shadow-[inset_0_2px_0_0_var(--color-border)]',
              )}
            >
              <Switch
                label={SEASON_AWARD_LABELS[c.category]}
                checked={current.enabled}
                disabled={!canEditCategories}
                onCheckedChange={(enabled) => setEntry(c.category, { enabled })}
              />
              {current.enabled && (
                <div className="flex flex-col gap-4 px-4 pb-4">
                  <PicksStepper
                    label={SEASON_AWARD_LABELS[c.category]}
                    value={current.picks}
                    disabled={!canEditCategories}
                    onChange={(picks) => setEntry(c.category, { picks })}
                  />
                </div>
              )}
            </div>
          );
        })}
      </Group>
    </div>
  );
}

function Group({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <PixelText as="h3" wrap>
          {title}
        </PixelText>
        <p className="text-caption text-text-muted">{note}</p>
      </div>
      <div className="flex flex-col bg-surface shadow-card">{children}</div>
    </section>
  );
}

/** Erro de uma tentativa (abrir ou salvar), com o ícone e o texto: nunca só cor. */
export function FormError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 bg-danger/8 p-3 text-sm text-[#fca5a5] shadow-[inset_0_0_0_2px_var(--color-danger)]"
    >
      <Icon name="error" size={18} strokeWidth={2.2} className="mt-0.5 shrink-0 text-[#f87171]" />
      {message}
    </p>
  );
}
