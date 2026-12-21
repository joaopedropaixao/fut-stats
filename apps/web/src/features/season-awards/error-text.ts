import {
  AWARDS_BALLOT_ISSUE_LABELS,
  SEASON_AWARDS_CONFIG_ERROR_LABELS,
  SEASON_AWARDS_ERROR_LABELS,
} from '@fut-stats/shared';
import { ApiError, apiErrorMessage } from '../../lib/api';

const LABELS: Readonly<Record<string, string>> = {
  ...SEASON_AWARDS_ERROR_LABELS,
  ...SEASON_AWARDS_CONFIG_ERROR_LABELS,
  ...AWARDS_BALLOT_ISSUE_LABELS,
};

/** O código da API em português (o texto vem do contrato); sem código conhecido, a mensagem dela, senão o `fallback`. */
export function awardsErrorMessage(err: unknown, fallback: string): string {
  const code = err instanceof ApiError ? err.body?.code : undefined;
  const label = code ? LABELS[code] : undefined;
  return label ?? apiErrorMessage(err, fallback);
}

/** O código de erro que a API mandou, se mandou. */
export function awardsErrorCode(err: unknown): string | undefined {
  return err instanceof ApiError ? err.body?.code : undefined;
}
