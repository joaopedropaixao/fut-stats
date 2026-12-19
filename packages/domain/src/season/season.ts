/**
 * Temporada = o ano civil, no fuso de Brasília (UTC-3, sem horário de verão desde 2019). A rodada entra na temporada
 * pela data marcada (`scheduledAt`). A fatia `temporadas` reaproveita estas funções.
 */
const BRASILIA_OFFSET_MS = -3 * 60 * 60 * 1000;

/** A temporada (ano) de uma data, no relógio de Brasília. */
export function seasonOf(date: Date): number {
  return new Date(date.getTime() + BRASILIA_OFFSET_MS).getUTCFullYear();
}

/** De 1 jan 00h (Brasília) da temporada até 1 jan 00h da seguinte (`end` é exclusivo). */
export function seasonRange(season: number): { start: Date; end: Date } {
  return {
    start: new Date(Date.UTC(season, 0, 1) - BRASILIA_OFFSET_MS),
    end: new Date(Date.UTC(season + 1, 0, 1) - BRASILIA_OFFSET_MS),
  };
}

/** A data cai na temporada? */
export function isInSeason(date: Date, season: number): boolean {
  return seasonOf(date) === season;
}

/**
 * "Temporada N": `season − ano da primeira rodada do grupo + 1`. Sem rodada (`null`), ou temporada anterior à
 * primeira, é a Temporada 1.
 */
export function seasonNumber(season: number, firstSeason: number | null): number {
  return firstSeason === null ? 1 : Math.max(1, season - firstSeason + 1);
}
