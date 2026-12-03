import { createGuestSchema, type CreateGuestInput } from '@fut-stats/shared';
import type { Position } from '../group/position-picker';

/** A nota com que o convidado entra, no meio da escala (o admin ajusta no − / +). */
export const GUEST_DEFAULT_RATING = 6;

export type GuestFormValues = {
  nickname: string;
  position: Position | null;
  rating: number;
};

export type GuestFormErrors = { nickname?: string; primaryPosition?: string };

/** O formulário do convidado vira o corpo do POST (validado pelo contrato) ou os erros por campo. */
export function validateGuestForm(
  values: GuestFormValues,
): { data: CreateGuestInput } | { errors: GuestFormErrors } {
  if (values.position === null) {
    const nickname = createGuestSchema.shape.nickname.safeParse(values.nickname.trim());
    return {
      errors: {
        ...(nickname.success ? {} : { nickname: nickname.error.issues[0]?.message }),
        primaryPosition: 'Escolha a posição do convidado',
      },
    };
  }
  const parsed = createGuestSchema.safeParse({
    nickname: values.nickname.trim(),
    primaryPosition: values.position,
    initialRating: values.rating,
  });
  if (parsed.success) return { data: parsed.data };
  const issue = (field: string) => parsed.error.issues.find((i) => i.path[0] === field)?.message;
  return { errors: { nickname: issue('nickname'), primaryPosition: issue('primaryPosition') } };
}
