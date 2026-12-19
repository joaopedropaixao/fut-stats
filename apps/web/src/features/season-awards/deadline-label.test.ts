import { describe, expect, it } from 'vitest';
import { awardsClosesInLabel } from './deadline-label';

const H = 3_600_000;

describe('prazo da votação em dias', () => {
  it('conta em dias a partir de 24 h, com a concordância certa', () => {
    expect(awardsClosesInLabel(24 * H)).toBe('Fecha em 1 dia');
    expect(awardsClosesInLabel(47 * H)).toBe('Fecha em 1 dia');
    expect(awardsClosesInLabel(48 * H)).toBe('Fecha em 2 dias');
    expect(awardsClosesInLabel(7 * 24 * H)).toBe('Fecha em 7 dias');
  });

  it('no último dia volta às horas e minutos', () => {
    expect(awardsClosesInLabel(5 * H)).toBe('Fecha em 5 h');
    expect(awardsClosesInLabel(42 * 60_000)).toBe('Fecha em 42 min');
    expect(awardsClosesInLabel(0)).toBe('Prazo acabando');
  });
});
