import { closesInLabel } from '../voting/deadline';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/**
 * "Fecha em 3 dias" (2 dias ou mais), "Fecha em 1 dia", e na última hora o mesmo de sempre ("Fecha em 5 h",
 * "Fecha em 42 min"). A votação dura dias, então "168 h" não serve.
 */
export function awardsClosesInLabel(ms: number): string {
  if (ms >= DAY) {
    const days = Math.floor(ms / DAY);
    return `Fecha em ${days} ${days === 1 ? 'dia' : 'dias'}`;
  }
  return closesInLabel(ms);
}
