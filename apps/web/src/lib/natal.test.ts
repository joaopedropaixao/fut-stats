import { describe, expect, it } from 'vitest';
import { CHRISTMAS_END, isChristmasSeason } from './natal';

describe('isChristmasSeason (edição de Natal)', () => {
  it('C1: em 16 dez 2026 é Natal', () => {
    expect(isChristmasSeason(new Date('2026-12-16T15:00:00-03:00'))).toBe(true);
  });

  it('C2: em 6 jan 2027, 23h59m59s de Brasília, ainda é Natal', () => {
    expect(isChristmasSeason(new Date('2027-01-06T23:59:59-03:00'))).toBe(true);
  });

  it('C3: em 7 jan 2027, 00h00 de Brasília, acabou', () => {
    expect(isChristmasSeason(new Date('2027-01-07T00:00:00-03:00'))).toBe(false);
  });

  it('o fim padrão é 6 jan 2027 23h59m59,999s de Brasília', () => {
    expect(CHRISTMAS_END.toISOString()).toBe('2027-01-07T02:59:59.999Z');
    expect(isChristmasSeason(CHRISTMAS_END)).toBe(true);
    expect(isChristmasSeason(new Date(CHRISTMAS_END.getTime() + 1))).toBe(false);
  });

  it('não tem data de início: qualquer momento antes do fim vale', () => {
    expect(isChristmasSeason(new Date('2020-01-01T00:00:00Z'))).toBe(true);
  });

  it('C4: o fim configurado vale no lugar do padrão', () => {
    const end = new Date('2026-12-25T23:59:59-03:00');
    expect(isChristmasSeason(new Date('2026-12-25T12:00:00-03:00'), { end })).toBe(true);
    expect(isChristmasSeason(new Date('2026-12-26T00:00:00-03:00'), { end })).toBe(false);
    // o mesmo instante, com o fim padrão, ainda é Natal
    expect(isChristmasSeason(new Date('2026-12-26T00:00:00-03:00'))).toBe(true);
  });
});
