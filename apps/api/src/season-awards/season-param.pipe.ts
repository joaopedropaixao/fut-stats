import { BadRequestException, type PipeTransform } from '@nestjs/common';
import { SEASON_AWARDS_ERROR_LABELS, seasonParamSchema } from '@fut-stats/shared';

/** `:season` da rota: o ano inteiro; senão 400 `INVALID_SEASON`. */
export class SeasonParamPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const result = seasonParamSchema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        code: 'INVALID_SEASON',
        message: SEASON_AWARDS_ERROR_LABELS.INVALID_SEASON,
      });
    }
    return result.data;
  }
}
