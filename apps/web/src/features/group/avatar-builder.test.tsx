import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR } from '../../lib/avatar';
import { AvatarBuilder } from './avatar-builder';

const html = (value = DEFAULT_AVATAR) =>
  renderToString(<AvatarBuilder value={value} onChange={() => {}} nickname="Zé" />);

describe('AvatarBuilder: barba e camiseta', () => {
  it('tem as linhas Barba e Camiseta, com todas as opções, e a cor vira "Cor do cabelo e da barba"', () => {
    const out = html();
    expect(out).toContain('Barba');
    expect(out).toContain('Camiseta');
    expect(out).toContain('Cor do cabelo e da barba');
    for (const label of [
      'Sem barba',
      'Bigode',
      'Cavanhaque',
      'Bigode e cavanhaque',
      'Barba cheia',
    ]) {
      expect(out).toContain(`aria-label="${label}"`);
    }
    // 5 peles + 6 cabelos + 5 barbas + 5 cores + 16 camisetas
    expect(out.match(/type="radio"/g)).toHaveLength(37);
    expect(out).toContain('aria-label="Listrada preto e branco"');
    expect(out).not.toMatch(/Flamengo|Corinthians|Palmeiras/);
  });

  it('C12: careca sem barba trava a cor só com o cadeado (sem frase); com barba, a cor fica ativa', () => {
    const bald = html({ ...DEFAULT_AVATAR, hair: 'BALD' });
    expect(bald).toContain('data-cadeado');
    expect(bald).not.toContain('Careca não tem cor');
    expect(bald).toContain('aria-disabled="true"');

    const baldBeard = html({ ...DEFAULT_AVATAR, hair: 'BALD', beard: 'FULL' });
    expect(baldBeard).not.toContain('data-cadeado');
    expect(baldBeard).not.toContain('aria-disabled');
  });

  it('o leitor de tela ouve barba e camiseta', () => {
    const out = html({ ...DEFAULT_AVATAR, beard: 'GOATEE', shirt: 'BLUE_WHITE_STRIPES' });
    expect(out).toContain('cavanhaque, camiseta listrada azul e branco');
  });
});
