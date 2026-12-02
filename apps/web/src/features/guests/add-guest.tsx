import { POSITION_LABELS, type RoundDetail } from '@fut-stats/shared';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { PixelText } from '../../components/ui/pixel-text';
import { Sheet } from '../../components/ui/sheet';
import { TextField } from '../../components/ui/text-field';
import { apiErrorMessage } from '../../lib/api';
import { FieldErrorNotice } from '../group/field-error-notice';
import { useRoster } from '../group/members';
import { PositionPicker } from '../group/position-picker';
import { RatingStepper } from '../group/rating-stepper';
import { nicknameTakenMessage } from '../group/use-enter-group';
import { useRevealFieldError } from '../group/use-reveal-field-error';
import { MemberAvatar } from '../rounds/member-avatar';
import { useSetAttendance } from '../rounds/queries';
import {
  GUEST_DEFAULT_RATING,
  validateGuestForm,
  type GuestFormErrors,
  type GuestFormValues,
} from './guest-form-state';
import { useCreateGuest } from './queries';

/**
 * "+ CONVIDADO" na montagem dos times (admin): o botão de contorno e a gaveta. Só aparece enquanto o admin pode
 * marcar presença (rodada agendada ou com os times publicados); a API confere de novo.
 */
export function AddGuest({ groupId, round }: { groupId: string; round: RoundDetail }) {
  const [open, setOpen] = useState(false);
  if (!round.permissions.setAnyAttendance) return null;
  return (
    <>
      <Button
        variant="outline"
        size={52}
        icon="plus"
        label="Convidado"
        aria-label="Adicionar convidado"
        block
        onClick={() => setOpen(true)}
      />
      {open && <AddGuestSheet groupId={groupId} round={round} onClose={() => setOpen(false)} />}
    </>
  );
}

function AddGuestSheet({
  groupId,
  round,
  onClose,
}: {
  groupId: string;
  round: RoundDetail;
  onClose: () => void;
}) {
  const roster = useRoster(groupId);
  const create = useCreateGuest(groupId, round.id);
  const confirm = useSetAttendance(groupId, round.id);
  const [values, setValues] = useState<GuestFormValues>({
    nickname: '',
    position: null,
    rating: GUEST_DEFAULT_RATING,
  });
  const [errors, setErrors] = useState<GuestFormErrors>({});

  // Convidados ativos que já passaram por outra rodada e ainda não estão confirmados nesta
  const going = new Set(round.attendance.confirmed.map((m) => m.membershipId));
  const already = (roster.data ?? []).filter((m) => m.guest && m.active && !going.has(m.id));

  const takenMessage = nicknameTakenMessage(create.error);
  const fieldErrors = {
    nickname: errors.nickname ?? takenMessage,
    primaryPosition: errors.primaryPosition,
  };
  const { formRef, failed, notice } = useRevealFieldError(
    ['nickname', 'primaryPosition'],
    fieldErrors,
    takenMessage ? create.error : null,
  );

  const patch = (next: Partial<GuestFormValues>, clear?: keyof GuestFormErrors) => {
    setValues((current) => ({ ...current, ...next }));
    if (clear) setErrors((current) => ({ ...current, [clear]: undefined }));
    create.reset();
  };

  function submit(event?: FormEvent) {
    event?.preventDefault();
    const result = validateGuestForm(values);
    if ('errors' in result) {
      setErrors(result.errors);
      failed();
      return;
    }
    setErrors({});
    create.mutate(result.data, { onSuccess: onClose });
  }

  return (
    <Sheet
      title="Adicionar convidado"
      onClose={onClose}
      focusFirstButton={false}
      actions={(close) => (
        <>
          <Button variant="outline" size={52} label="Voltar" className="flex-1" onClick={close} />
          <Button
            size={52}
            label="Adicionar"
            className="flex-1"
            loading={create.isPending}
            onClick={() => submit()}
          />
        </>
      )}
    >
      <div className="flex flex-col gap-5">
        {already.length > 0 && (
          <section aria-label="Já vieram" className="flex flex-col gap-3">
            <PixelText as="h3">Já vieram:</PixelText>
            <ul className="flex flex-wrap gap-2">
              {already.map((guest) => (
                <li key={guest.id}>
                  <button
                    type="button"
                    disabled={confirm.isPending}
                    aria-label={`${guest.nickname}, ${POSITION_LABELS[guest.primaryPosition]}: confirmar nesta rodada`}
                    onClick={() =>
                      confirm.mutate(
                        { membershipId: guest.id, confirmed: true },
                        { onSuccess: onClose },
                      )
                    }
                    className="flex h-12 items-center gap-2 bg-surface-raised pr-3 pl-1 text-text shadow-card active:bg-highlight"
                  >
                    <MemberAvatar nickname={guest.nickname} avatar={guest.avatar} />
                    <PixelText>{guest.nickname}</PixelText>
                  </button>
                </li>
              ))}
            </ul>
            {confirm.isError && (
              <p role="alert" className="text-sm text-[#fca5a5]">
                {apiErrorMessage(confirm.error, 'Não deu para confirmar agora. Tente de novo.')}
              </p>
            )}
            <div className="flex items-center gap-3 text-text-muted" aria-hidden>
              <span className="h-0.5 flex-1 bg-border" />
              <PixelText>ou novo</PixelText>
              <span className="h-0.5 flex-1 bg-border" />
            </div>
          </section>
        )}

        <form
          ref={formRef}
          noValidate
          aria-label="Novo convidado"
          onSubmit={submit}
          className="flex flex-col gap-5"
        >
          <TextField
            label="Apelido"
            hint="Até 10 letras."
            value={values.nickname}
            onChange={(e) => patch({ nickname: e.target.value }, 'nickname')}
            autoCapitalize="words"
            autoComplete="off"
            error={fieldErrors.nickname}
            data-field="nickname"
          />
          <PositionPicker
            label="Posição"
            value={values.position}
            error={fieldErrors.primaryPosition}
            onChange={(position) => patch({ position }, 'primaryPosition')}
          />
          <RatingStepper
            label="Nota"
            value={values.rating}
            onChange={(rating) => patch({ rating })}
          />
          {create.isError && !takenMessage && (
            <p role="alert" className="text-sm text-[#fca5a5]">
              {apiErrorMessage(create.error, 'Não deu para adicionar agora. Tente de novo.')}
            </p>
          )}
          <FieldErrorNotice message={notice} />
          {/* Enter no apelido envia, sem uma segunda tecla no formulário (a de baixo é a da gaveta) */}
          <button type="submit" hidden />
        </form>
      </div>
    </Sheet>
  );
}
