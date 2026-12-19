import { describe, expect, it } from 'vitest';
import { isInSeason, seasonNumber, seasonOf, seasonRange } from './season';

describe('season', () => {
  it('V1: a temporada é o ano da data marcada no fuso de Brasília', () => {
    // 31 dez 23h30 em Brasília = 1 jan 02h30 UTC: ainda é 2026.
    expect(seasonOf(new Date('2027-01-01T02:30:00.000Z'))).toBe(2026);
    // 1 jan 00h30 em Brasília = 03h30 UTC: já é 2027.
    expect(seasonOf(new Date('2027-01-01T03:30:00.000Z'))).toBe(2027);
    expect(seasonOf(new Date('2026-06-15T12:00:00.000Z'))).toBe(2026);
  });

  it('V1: só entram as rodadas do ano pela data marcada em Brasília', () => {
    const dates = {
      dezembro: new Date('2026-12-19T12:00:00.000Z'),
      viradaDentro: new Date('2027-01-01T02:30:00.000Z'), // 31 dez 23h30 em Brasília
      viradaFora: new Date('2027-01-01T03:30:00.000Z'), // 1 jan 00h30 em Brasília
      janeiro: new Date('2027-01-09T12:00:00.000Z'),
    };
    const inside = Object.entries(dates)
      .filter(([, date]) => isInSeason(date, 2026))
      .map(([key]) => key);
    expect(inside).toEqual(['dezembro', 'viradaDentro']);
  });

  it('seasonRange: começa em 1 jan 00h de Brasília e termina (exclusivo) em 1 jan do ano seguinte', () => {
    const { start, end } = seasonRange(2026);
    expect(start.toISOString()).toBe('2026-01-01T03:00:00.000Z');
    expect(end.toISOString()).toBe('2027-01-01T03:00:00.000Z');
    expect(isInSeason(start, 2026)).toBe(true);
    expect(isInSeason(end, 2026)).toBe(false);
    expect(new Date(start.getTime() - 1).getTime()).toBeLessThan(start.getTime());
    expect(isInSeason(new Date(start.getTime() - 1), 2026)).toBe(false);
  });

  it('V2: o número da temporada conta a partir da primeira rodada do grupo', () => {
    expect(seasonNumber(2026, 2026)).toBe(1);
    expect(seasonNumber(2027, 2026)).toBe(2);
    expect(seasonNumber(2028, 2026)).toBe(3);
  });

  it('V2: grupo sem rodada, ou temporada anterior à primeira, é a Temporada 1', () => {
    expect(seasonNumber(2026, null)).toBe(1);
    expect(seasonNumber(2025, 2026)).toBe(1);
  });
});
