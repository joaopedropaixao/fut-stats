import { describe, expect, it } from 'vitest';
import { ApiError } from '../../lib/api';
import { awardsErrorCode, awardsErrorMessage } from './error-text';

const error = (status: number, code?: string, message?: string) =>
  new ApiError(status, '/x', code || message ? { code, message } : undefined);

describe('erros da premiação em português', () => {
  it('o código do contrato vira o texto do contrato', () => {
    expect(awardsErrorMessage(error(409, 'AWARDS_HAS_BALLOTS'), 'x')).toBe(
      'Já tem voto: as categorias da votação não mudam mais',
    );
    expect(awardsErrorMessage(error(400, 'INVALID_DEADLINE'), 'x')).toContain('1 hora a 30 dias');
    expect(awardsErrorMessage(error(400, 'SELF_VOTE'), 'x')).toBe('Você não pode votar em você');
  });

  it('código desconhecido cai na mensagem da API, e sem nada, no texto de reserva', () => {
    expect(awardsErrorMessage(error(400, 'OUTRO', 'Do servidor'), 'reserva')).toBe('Do servidor');
    expect(awardsErrorMessage(new Error('rede'), 'reserva')).toBe('reserva');
  });

  it('expõe o código', () => {
    expect(awardsErrorCode(error(409, 'AWARDS_CLOSED'))).toBe('AWARDS_CLOSED');
    expect(awardsErrorCode(new Error('x'))).toBeUndefined();
  });
});
