import { describe, expect, it } from 'vitest';
import { SANTA, SANTA_PALETTE } from './santa-art';

describe('o Papai Noel pixel do recado (nosso, 16 x 24, no traço dos bonequinhos)', () => {
  it('tem a grade do corpo grande (16 x 24) e só letras da paleta', () => {
    expect(SANTA).toHaveLength(24);
    expect(SANTA.every((row) => row.length === 16)).toBe(true);
    for (const c of SANTA.join('')) if (c !== '.') expect(SANTA_PALETTE).toHaveProperty(c);
  });

  it('tem gorro vermelho com pompom, barba branca, boca aberta, cinto com fivela e botas', () => {
    const map = SANTA.join('');
    expect(SANTA.slice(0, 5).join('')).toMatch(/R/);
    expect(SANTA.slice(0, 2).join('')).toMatch(/W/);
    expect(SANTA.slice(9, 14).join('')).toMatch(/W/);
    expect(SANTA.slice(10, 12).join('')).toMatch(/M/);
    expect(map).toMatch(/Y/);
    expect(SANTA[18]).toMatch(/K{5}/);
    expect(SANTA.at(-1)).toMatch(/^\.\.K+\.\.$/);
  });

  it('dá o recado: a mão levantada ao lado da cabeça (linhas 6 a 10, colunas 11 a 15)', () => {
    const hand = SANTA.slice(6, 11).map((row) => row.slice(11, 16));
    expect(hand.join('')).toMatch(/s{3}/);
    expect(hand[4]).toMatch(/W/);
  });

  it('sem pelo, focinho nem marca: só vermelho, branco, pele, ouro e preto', () => {
    expect(Object.keys(SANTA_PALETTE).sort()).toEqual(['K', 'M', 'R', 'W', 'Y', 'r', 's'].sort());
  });

  it('não mostra o duende: nenhum verde nem o vermelho dos olhos do vilão', () => {
    const colors = Object.values(SANTA_PALETTE).join(' ');
    expect(colors).not.toMatch(/#5fa040|#3d7a2a|#ff3b3b|#737a84/i);
  });
});
