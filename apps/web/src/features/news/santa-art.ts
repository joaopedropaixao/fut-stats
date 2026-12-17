/**
 * O Papai Noel pixel do recado (desenho nosso, do zero, aprovado pelo dono em 17 dez 2026; protótipo
 * `docs/design/prints/natal/prototipo/gen-santa.mjs`): 20 x 23, o corpo no traço de 16 x 24 dos bonequinhos e 4
 * colunas a mais para o braço levantado. Cabeça de 12 de largura com gorro e pompom, barba branca, boca aberta; ombros
 * em linha; o braço direito sobe do ombro, dobra no cotovelo, punho branco e mão aberta; o esquerdo relaxado, com a
 * mão na cintura; cinto com fivela no meio; botas. Letras: `K` contorno, `R` vermelho, `r` sombra, `W` branco (pelúcia e
 * barba), `s` pele, `M` o dentro da boca, `Y` o ouro da fivela e `B` o marrom das botas.
 */
export const SANTA_A = [
  '.....KKKKKKKWW......',
  '....KRRRRRRrWW......',
  '...KRRRRRRRRrK.KKK..',
  '...KWWWWWWWWK..KsssK',
  '...KssssssssK..KsssK',
  '...KssKssKssKKsssssK',
  '...KWssrrssWK..KsssK',
  '...KWWWWWWWWK..KWWK.',
  '...KWWMMMMWWK..KRRK.',
  '....KWWWWWWK...KRRK.',
  '.KRRRRRWWRRRRRRRRRK.',
  '.KRRRRRRRRRRRRRRRRK.',
  'KRRKRRRRRRRRRRKKKKK.',
  'KRRKRRRRRRRRRRK.....',
  'KRRKRRRRRRRRRRK.....',
  'KWWKRRRRRRRRRRK.....',
  'KssKKKKYYKKKKKK.....',
  '.KKKRRRRRRRRRRK.....',
  '...KWWWWWWWWWWK.....',
  '...KRRRRKKRRRRK.....',
  '...KRRRRKKRRRRK.....',
  '..KBBBBBKKBBBBBK....',
  '..KKKKKKKKKKKKKK....',
] as const;

/**
 * O quadro B do aceno: a mão e o antebraço (linhas 2 a 10, da coluna 14 em diante) uma coluna para a direita; o resto é
 * igual ao A. A janela alterna A e B em degraus (parada no A com "reduzir movimento").
 */
export const SANTA_B = SANTA_A.map((row, y) =>
  y < 2 || y > 10 ? row : `${row.slice(0, 14)}.${row.slice(14, 19)}`,
);

/** Os dois quadros do aceno, na ordem. */
export const SANTA_FRAMES = [SANTA_A, SANTA_B] as const;

export const SANTA_PALETTE: Record<string, string> = {
  K: 'var(--color-outline)',
  R: 'var(--color-xmas-red)',
  r: 'var(--color-xmas-red-shadow)',
  W: 'var(--color-snow)',
  s: 'var(--color-skin-2)',
  M: 'var(--color-xmas-red-shadow)',
  Y: 'var(--color-gold)',
  // O marrom das botas só existe aqui (o desenho do Papai Noel): sem token
  B: '#4a2c17',
};
