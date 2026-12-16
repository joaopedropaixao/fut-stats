/**
 * O Papai Noel pixel do recado (desenho nosso, do zero, no traço do corpo grande 16 x 24 dos bonequinhos): gorro
 * vermelho com pompom, barba branca, boca aberta (dando o recado), mão levantada ao lado da cabeça, roupa vermelha com
 * cinto e fivela de ouro, botas. Letras: `K` contorno, `R` vermelho, `r` sombra, `W` branco (pelúcia e barba), `s` pele,
 * `M` o dentro da boca e `Y` o ouro da fivela.
 */
export const SANTA = [
  '....KWWK........',
  '....KWWK........',
  '...KRRRRK.......',
  '..KRRRRRRK......',
  '.KRRRRRRRrK.....',
  '.KWWWWWWWWK.....',
  '.KssssssssKKKKKK',
  '.KsKssssKsKKsssK',
  '.KssssrrssKKsssK',
  '.KWWWWWWWWKKsssK',
  '.KWWMMMMWWKKWWWK',
  '.KWWWMMWWWKKRRRK',
  '..KWWWWWWK.KRRRK',
  '...KWWWWK..KRRRK',
  '.KRRRRWWRRRRRRK.',
  'KRRKRRRRRRRRRRRK',
  'KRRKRRRRRRRRRRRK',
  'KWWKRRRRRRRRRRRK',
  '.KKKKKKKYYKKKKK.',
  '..KRRRRRRRRRRK..',
  '..KWWWWWWWWWWK..',
  '...KRRRKKRRRK...',
  '...KRRRKKRRRK...',
  '..KKKKKKKKKKKK..',
] as const;

export const SANTA_PALETTE: Record<string, string> = {
  K: 'var(--color-outline)',
  R: 'var(--color-xmas-red)',
  r: 'var(--color-xmas-red-shadow)',
  W: 'var(--color-snow)',
  s: 'var(--color-skin-2)',
  M: 'var(--color-xmas-red-shadow)',
  Y: 'var(--color-gold)',
};
