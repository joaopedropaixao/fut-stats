import type { SpriteMap } from '../../components/ui/pixel-sprite-maps';

const W = 22;
const H = 28;
/** A tampa (as 6 primeiras linhas) é a peça que sai no rasgo, como no pacote. */
export const GIFT_FLAP_ROWS = 6;

/**
 * O presente de Natal (edição de Natal, `lib/natal.ts`): no período ele ocupa o lugar do pacote na abertura, com o mesmo
 * tamanho (22 x 28) e as mesmas 6 linhas de cima como tampa, para a animação de hoje (tremer, a tampa girando, a luz)
 * valer igual. Caixa vermelha com brilho nas colunas 1-2 e sombra nas 18-19, fita dourada vertical (colunas 9-12) e
 * horizontal (linhas 10-11), laço em cima da tampa (linhas 0-2) e a etiqueta creme das linhas 16-21 (colunas 3-18),
 * onde ficam os textos "CRAQUE" e "RODADA N". Letras: `K` contorno, `R` vermelho, `H` brilho, `r` sombra, `L`, `O` e
 * `S` o ouro (brilho, base e sombra) e `C` o creme da etiqueta.
 */
function buildGift(): string[] {
  const ribbon = (x: number) => (x === 9 ? 'L' : x === 12 ? 'S' : 'O');
  const red = (x: number) => (x <= 2 ? 'H' : x >= 18 ? 'r' : 'R');
  const row = (x: number) =>
    x === 0 || x === W - 1 ? 'K' : x >= 9 && x <= 12 ? ribbon(x) : red(x);
  const box = Array.from({ length: W }, (_, x) => row(x)).join('');
  const band = (letter: string) => `K${letter.repeat(W - 2)}K`;
  const edge = 'K'.repeat(W);
  const rows = [
    '.....KKKK....KKKK.....',
    '....KOLLOK..KOLLOK....',
    // a base dos laços e o nó, sobre a borda de cima da tampa
    'KKKKKOSSOLOOSOSSOKKKKK',
    box,
    box,
    edge,
    ...Array.from({ length: H - GIFT_FLAP_ROWS - 1 }, () => box),
    edge,
  ];
  rows[10] = band('O');
  rows[11] = band('S');
  // A etiqueta: contorno preto e miolo creme
  for (let y = 16; y <= 21; y++) {
    const border = y === 16 || y === 21;
    const label = border ? 'K'.repeat(18) : `K${'C'.repeat(16)}K`;
    rows[y] = `${rows[y]!.slice(0, 2)}${label}${rows[y]!.slice(20)}`;
  }
  return rows;
}

export const GIFT_MAP: SpriteMap = buildGift();

export const GIFT_PALETTE = {
  K: 'var(--color-outline)',
  R: 'var(--color-xmas-red)',
  // O brilho do vermelho só existe aqui (o spec dá o hex): não é cor de controle
  H: '#ff4d5e',
  r: 'var(--color-xmas-red-shadow)',
  L: 'var(--color-gold-light)',
  O: 'var(--color-gold)',
  S: 'var(--color-gold-shadow)',
  C: 'var(--color-text)',
};
