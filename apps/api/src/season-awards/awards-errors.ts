import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { SEASON_AWARDS_ERROR_LABELS, type SeasonAwardsError } from '@fut-stats/shared';

/** Quem pode (admin, votante) sai como 403; temporada inválida e prêmio desconhecido, como 400; o momento, como 409. */
const FORBIDDEN_CODES: ReadonlySet<string> = new Set(['NOT_ADMIN', 'NOT_A_VOTER']);
const BAD_REQUEST_CODES: ReadonlySet<string> = new Set([
  'INVALID_SEASON',
  'SEASON_NOT_STARTED',
  'UNKNOWN_CATEGORY',
]);

export function awardsError(code: SeasonAwardsError) {
  const body = { code, message: SEASON_AWARDS_ERROR_LABELS[code] };
  if (FORBIDDEN_CODES.has(code)) return new ForbiddenException(body);
  if (BAD_REQUEST_CODES.has(code)) return new BadRequestException(body);
  return new ConflictException(body);
}
