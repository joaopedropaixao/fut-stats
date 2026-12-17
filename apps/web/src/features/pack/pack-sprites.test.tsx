import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChristmasResultProvider } from '../../lib/natal-result-provider';
import { GIFT_FLAP_ROWS, GIFT_MAP, GIFT_PALETTE } from './gift-maps';
import { PackBody, PackFlap, PackSprite } from './pack-sprites';

describe('presente de Natal no lugar do pacote (C19)', () => {
  it('tem o mesmo tamanho do pacote (22 x 28) e a mesma tampa de 6 linhas', () => {
    expect(GIFT_MAP).toHaveLength(28);
    expect(GIFT_MAP.every((row) => row.length === 22)).toBe(true);
    expect(GIFT_FLAP_ROWS).toBe(6);
  });

  it('só usa letras da paleta, com o brilho nas colunas 1-2 e a sombra nas 18-19 do corpo', () => {
    for (const c of GIFT_MAP.join('')) if (c !== '.') expect(GIFT_PALETTE).toHaveProperty(c);
    for (const y of [7, 8, 13, 14, 15, 22, 24]) {
      const row = GIFT_MAP[y]!;
      expect(row.slice(1, 3), `linha ${y}`).toBe('HH');
      expect(row.slice(18, 20), `linha ${y}`).toBe('rr');
      expect(row[0]).toBe('K');
      expect(row[21]).toBe('K');
    }
  });

  it('tem a fita dourada vertical nas colunas 9-12 e a horizontal nas linhas 10-11', () => {
    for (const y of [3, 4, 7, 8, 13, 14, 15, 22, 24, 26]) {
      expect(GIFT_MAP[y]!.slice(9, 13), `linha ${y}`).toMatch(/^[LOS]{4}$/);
    }
    for (const y of [10, 11])
      expect(GIFT_MAP[y]!.slice(1, 21), `linha ${y}`).toMatch(/^[LOS]{20}$/);
  });

  it('tem o laço dourado nas linhas 0 a 2, em cima da tampa', () => {
    for (const y of [0, 1, 2]) expect(GIFT_MAP[y]).toMatch(/[KOLS]/);
    expect(GIFT_MAP.slice(0, 2).join('')).toMatch(/O/);
    // o laço fica no meio: as pontas da linha 0 e 1 estão vazias
    expect(GIFT_MAP[0]!.slice(0, 4)).toBe('....');
    expect(GIFT_MAP[1]!.slice(18)).toBe('....');
  });

  it('a etiqueta creme com contorno preto ocupa as linhas 16 a 21, colunas 2 a 19 (cabe "RODADA 999")', () => {
    for (let y = 16; y <= 21; y++) {
      const label = GIFT_MAP[y]!.slice(2, 20);
      expect(label[0]).toBe('K');
      expect(label[17]).toBe('K');
      if (y === 16 || y === 21) expect(label).toBe('K'.repeat(18));
      else expect(label.slice(1, 17)).toBe('C'.repeat(16));
    }
    // fora das linhas da etiqueta não há creme
    expect(GIFT_MAP.slice(0, 16).join('')).not.toContain('C');
    expect(GIFT_MAP.slice(22).join('')).not.toContain('C');
  });

  it('o vermelho do presente é o de Natal e a etiqueta o creme do texto', () => {
    expect(GIFT_PALETTE.R).toBe('var(--color-xmas-red)');
    expect(GIFT_PALETTE.r).toBe('var(--color-xmas-red-shadow)');
    expect(GIFT_PALETTE.H).toBe('#ff4d5e');
    expect(GIFT_PALETTE.C).toBe('var(--color-text)');
    expect(GIFT_PALETTE.O).toBe('var(--color-gold)');
  });
});

describe('PackSprite, PackFlap e PackBody', () => {
  const gold = 'var(--color-gold-shadow)';

  it('sem o resultado de Natal, o pacote dourado de hoje', () => {
    for (const el of [<PackSprite />, <PackFlap />, <PackBody />]) {
      const html = renderToString(el);
      expect(html).toContain(gold);
      expect(html).not.toContain('var(--color-xmas-red)');
    }
  });

  it('no resultado de Natal, o presente, nos mesmos tamanhos (176 x 224; tampa 176 x 48; corpo 176 x 176)', () => {
    const inGift = (el: React.ReactElement) =>
      renderToString(<ChristmasResultProvider value>{el}</ChristmasResultProvider>);
    const sprite = inGift(<PackSprite />);
    expect(sprite).toContain('var(--color-xmas-red)');
    expect(sprite).toContain('width="176" height="224"');
    expect(inGift(<PackFlap />)).toContain('width="176" height="48"');
    expect(inGift(<PackBody />)).toContain('width="176" height="176"');
  });
});
