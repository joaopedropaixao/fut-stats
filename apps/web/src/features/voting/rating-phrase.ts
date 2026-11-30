/**
 * A frase curta que acompanha a nota (texto de tela, não regra de negócio). Faixas de `ajustes-v1-2`
 * (30 nov 2026): 0 a 3, 3,5 a 5, 5,5 a 6, 6,5 a 7, 7,5 a 8, 8,5 a 9, 9,5 e 10 (a nota anda de 0,5 em 0,5).
 */
const BANDS: readonly { upTo: number; phrase: string }[] = [
  { upTo: 3, phrase: 'Dia pra esquecer' },
  { upTo: 5, phrase: 'Ficou devendo' },
  { upTo: 6, phrase: 'Jogou normal' },
  { upTo: 7, phrase: 'Fez o seu' },
  { upTo: 8, phrase: 'Jogou bem' },
  { upTo: 9, phrase: 'Jogou muito' },
  { upTo: 9.5, phrase: 'Monstro' },
];

export function ratingPhrase(value: number): string {
  return BANDS.find((band) => value <= band.upTo)?.phrase ?? 'Lendário';
}
