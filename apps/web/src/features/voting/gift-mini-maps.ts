/**
 * O presente em miniatura (11 x 13, o mesmo desenho do presente da abertura, `pack-sprites.tsx`): no período do Natal
 * ele ocupa o lugar do pacote no aviso do resultado. Letras: `K` contorno, `R` vermelho, `H` brilho, `r` sombra e `L`,
 * `O`, `S` o ouro da fita e do laço.
 */
export const GIFT_MINI = [
  '..KKK.KKK..',
  '.KOLOKOLOK.',
  'KKKKLOSKKKK',
  'KHRRLOSRRrK',
  'KHRRLOSRRrK',
  'KHRRLOSRRrK',
  'KOOOOOOOOOK',
  'KSSSSSSSSSK',
  'KHRRLOSRRrK',
  'KHRRLOSRRrK',
  'KHRRLOSRRrK',
  'KHRRLOSRRrK',
  'KKKKKKKKKKK',
] as const;

export const GIFT_COLORS: Record<string, string> = {
  K: 'var(--color-outline)',
  R: 'var(--color-xmas-red)',
  H: '#ff4d5e',
  r: 'var(--color-xmas-red-shadow)',
  L: 'var(--color-gold-light)',
  O: 'var(--color-gold)',
  S: 'var(--color-gold-shadow)',
};
