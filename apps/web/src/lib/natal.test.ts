import { describe, expect, it } from 'vitest';
import {
  CHRISTMAS_END,
  CHRISTMAS_RESULTS_START,
  isChristmasResult,
  isChristmasSeason,
} from './natal';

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

describe('resultado de Natal: só partida a partir de 17 dez 2026, 00h00 de Brasília (C44, C45, C46)', () => {
  const NOW = new Date('2026-12-20T12:00:00-03:00');

  it('o começo padrão é 17 dez 2026, 00h00 de Brasília (03h00 UTC)', () => {
    expect(CHRISTMAS_RESULTS_START.toISOString()).toBe('2026-12-17T03:00:00.000Z');
  });

  it('C44: partida em 16 dez às 23h59 de Brasília não é resultado de Natal', () => {
    expect(isChristmasResult(new Date('2026-12-16T23:59:59-03:00'), NOW)).toBe(false);
  });

  it('C45: partida em 17 dez às 00h00 de Brasília é resultado de Natal', () => {
    expect(isChristmasResult(new Date('2026-12-17T00:00:00-03:00'), NOW)).toBe(true);
    expect(isChristmasResult(new Date('2026-12-17T03:00:00.000Z'), NOW)).toBe(true);
    expect(isChristmasResult(new Date('2026-12-30T20:00:00-03:00'), NOW)).toBe(true);
  });

  it('C46: depois de 6 jan o resultado volta ao normal, mesmo de partida de Natal', () => {
    const match = new Date('2026-12-24T20:00:00-03:00');
    expect(isChristmasResult(match, new Date('2027-01-06T23:59:59-03:00'))).toBe(true);
    expect(isChristmasResult(match, new Date('2027-01-07T00:00:00-03:00'))).toBe(false);
  });

  it('aceita a data da partida em texto ISO (como a API manda)', () => {
    expect(isChristmasResult('2026-12-17T03:00:00.000Z', NOW)).toBe(true);
    expect(isChristmasResult('2026-12-17T02:59:59.999Z', NOW)).toBe(false);
  });

  it('o começo e o fim são parâmetros', () => {
    const config = {
      start: new Date('2026-12-24T00:00:00-03:00'),
      end: new Date('2026-12-26T23:59:59-03:00'),
    };
    expect(isChristmasResult(new Date('2026-12-23T20:00:00-03:00'), NOW, config)).toBe(false);
    expect(isChristmasResult(new Date('2026-12-24T20:00:00-03:00'), NOW, config)).toBe(true);
    expect(
      isChristmasResult(
        new Date('2026-12-24T20:00:00-03:00'),
        new Date('2026-12-27T00:00:00-03:00'),
        config,
      ),
    ).toBe(false);
  });

  it('data inválida da partida não é resultado de Natal', () => {
    expect(isChristmasResult('lixo', NOW)).toBe(false);
  });
});
