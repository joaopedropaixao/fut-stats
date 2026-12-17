import { describe, expect, it } from 'vitest';
import { SANTA_A, SANTA_B, SANTA_FRAMES, SANTA_PALETTE } from './santa-art';

const col = (row: string, from: number, to: number) => row.slice(from, to);

describe('o Papai Noel pixel do recado (nosso, 20 x 23: o corpo no traço de 16 x 24 dos bonequinhos e 4 colunas para o braço)', () => {
  it.each([
    ['A', SANTA_A],
    ['B', SANTA_B],
  ])('quadro %s: 20 x 23 (o desenho aprovado) e só letras da paleta', (_name, frame) => {
    expect(frame).toHaveLength(23);
    expect(frame.every((row) => row.length === 20)).toBe(true);
    for (const c of frame.join('')) if (c !== '.') expect(SANTA_PALETTE).toHaveProperty(c);
  });

  it('os quadros são A e B, nessa ordem (o aceno alterna entre eles)', () => {
    expect(SANTA_FRAMES).toEqual([SANTA_A, SANTA_B]);
  });

  it('tem gorro vermelho com pompom, barba branca, boca aberta, cinto com fivela e botas marrons', () => {
    const map = SANTA_A.join('');
    expect(SANTA_A.slice(0, 3).join('')).toMatch(/R/);
    expect(SANTA_A.slice(0, 2).join('')).toMatch(/W/);
    expect(SANTA_A.slice(5, 10).join('')).toMatch(/W/);
    expect(SANTA_A[8]).toMatch(/M{4}/);
    expect(map).toMatch(/Y/);
    expect(SANTA_A[16]).toMatch(/YY/);
    expect(SANTA_A[21]).toMatch(/B{5}/);
    expect(SANTA_A.at(-1)).toMatch(/^\.\.K+\.\.\.\.$/);
  });

  it('a cabeça (linhas 3 a 9, colunas 3 a 12) e as pernas e botas (linhas 17 a 22) são simétricas', () => {
    const mirrored = (row: string, from: number, to: number) =>
      col(row, from, to) === [...col(row, from, to)].toReversed().join('');
    for (let y = 3; y <= 9; y++)
      expect(mirrored(SANTA_A[y]!, 3, 13), `cabeça, linha ${y}`).toBe(true);
    for (let y = 18; y <= 20; y++)
      expect(mirrored(SANTA_A[y]!, 3, 15), `pernas, linha ${y}`).toBe(true);
    for (const y of [21, 22]) expect(mirrored(SANTA_A[y]!, 2, 16), `botas, linha ${y}`).toBe(true);
  });

  it('dá o recado: o braço sobe do ombro, dobra, e a mão aberta (pele) fica ao lado da cabeça', () => {
    const hand = SANTA_A.slice(2, 8).map((row) => col(row, 14, 20));
    expect(hand.join('')).toMatch(/s{3}/);
    // o punho branco e o antebraço vermelho
    expect(SANTA_A[7]).toMatch(/KWWK/);
    expect(SANTA_A[8]).toMatch(/KRRK/);
  });

  it('aceno: os quadros A e B só diferem no braço (linhas 2 a 9, da coluna 14 em diante); a cabeça, o ombro e o resto são iguais', () => {
    const changed = SANTA_A.flatMap((row, y) => (row === SANTA_B[y] ? [] : [y]));
    expect(changed.length).toBeGreaterThan(0);
    for (const y of changed) {
      expect(y).toBeGreaterThanOrEqual(2);
      expect(y).toBeLessThanOrEqual(9);
      expect(col(SANTA_A[y]!, 0, 14), `linha ${y}`).toBe(col(SANTA_B[y]!, 0, 14));
    }
    // fora das linhas do braço, nada muda
    expect(SANTA_A.slice(10)).toEqual(SANTA_B.slice(10));
    expect(SANTA_A.slice(0, 2)).toEqual(SANTA_B.slice(0, 2));
  });

  it('aceno: no quadro B a mão e o antebraço estão uma coluna para a direita', () => {
    // a coluna do punho branco: A na 15-16, B na 16-17
    expect(SANTA_A[7]!.indexOf('KWWK')).toBe(15);
    expect(SANTA_B[7]!.indexOf('KWWK')).toBe(16);
    expect(SANTA_A[8]!.indexOf('KRRK')).toBe(15);
    expect(SANTA_B[8]!.indexOf('KRRK')).toBe(16);
  });

  it('sem pelo, focinho nem marca: só vermelho, branco, pele, ouro, preto e o marrom das botas', () => {
    expect(Object.keys(SANTA_PALETTE).sort()).toEqual(
      ['B', 'K', 'M', 'R', 'W', 'Y', 'r', 's'].sort(),
    );
    expect(SANTA_PALETTE.B).toBe('#4a2c17');
  });

  it('não mostra o duende: nenhum verde nem o vermelho dos olhos do vilão', () => {
    const colors = Object.values(SANTA_PALETTE).join(' ');
    expect(colors).not.toMatch(/#5fa040|#3d7a2a|#ff3b3b|#737a84/i);
  });

  it('o ombro (linha 10) é igual nos dois quadros e sem buraco entre o corpo e o braço, nem no quadro B', () => {
    expect(SANTA_B[10]).toBe(SANTA_A[10]);
    for (const frame of SANTA_FRAMES) {
      // do contorno da esquerda ao da direita, sem pixel vazio no meio
      const row = frame[10]!;
      expect(row.slice(row.indexOf('K'), row.lastIndexOf('K') + 1)).not.toContain('.');
    }
  });
});
