import { describe, expect, it } from 'vitest';
import { ratingPhrase } from './rating-phrase';

describe('C1: frase da nota (ajustes-v1-2)', () => {
  it.each([
    [0, 'Dia pra esquecer'],
    [3, 'Dia pra esquecer'],
    [3.5, 'Ficou devendo'],
    [5, 'Ficou devendo'],
    [5.5, 'Jogou normal'],
    [6, 'Jogou normal'],
    [6.5, 'Fez o seu'],
    [7, 'Fez o seu'],
    [7.5, 'Jogou bem'],
    [8, 'Jogou bem'],
    [8.5, 'Jogou muito'],
    [9, 'Jogou muito'],
    [9.5, 'Monstro'],
    [10, 'Lendário'],
  ])('nota %s: %s', (value, phrase) => {
    expect(ratingPhrase(value)).toBe(phrase);
  });
});
