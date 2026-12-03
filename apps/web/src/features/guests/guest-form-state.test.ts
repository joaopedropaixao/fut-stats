import { describe, expect, it } from 'vitest';
import { GUEST_DEFAULT_RATING, validateGuestForm } from './guest-form-state';

describe('validateGuestForm', () => {
  it('apelido, posição e nota válidos viram o corpo do POST (apelido sem espaço nas pontas)', () => {
    expect(
      validateGuestForm({
        nickname: '  Zé ',
        position: 'GOALKEEPER',
        rating: GUEST_DEFAULT_RATING,
      }),
    ).toEqual({ data: { nickname: 'Zé', primaryPosition: 'GOALKEEPER', initialRating: 6 } });
  });

  it('sem posição: pede a posição, sem ir à API', () => {
    const result = validateGuestForm({ nickname: 'Zé', position: null, rating: 6 });
    expect(result).toEqual({ errors: { primaryPosition: 'Escolha a posição do convidado' } });
  });

  it('apelido vazio ou maior que 10 letras: erro no campo do apelido (a regra é do contrato)', () => {
    const empty = validateGuestForm({ nickname: '   ', position: 'FORWARD', rating: 6 });
    const long = validateGuestForm({ nickname: 'Apelidogrande', position: 'FORWARD', rating: 6 });
    expect('errors' in empty && empty.errors.nickname).toBeTruthy();
    expect('errors' in long && long.errors.nickname).toBeTruthy();
  });

  it('apelido e posição faltando: os dois erros de uma vez', () => {
    const result = validateGuestForm({ nickname: '', position: null, rating: 6 });
    expect('errors' in result && result.errors.nickname).toBeTruthy();
    expect('errors' in result && result.errors.primaryPosition).toBeTruthy();
  });
});
