import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_AVATAR } from '../../lib/avatar';
import { useChristmas } from '../../lib/natal';
import { PixelFace } from '../../components/ui/pixel-face';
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

describe('AvatarBuilder: sem gorro de Natal (a pessoa escolhe o cabelo)', () => {
  it('no período, o boneco grande e as amostras de cabelo, barba e camiseta ficam sem gorro', () => {
    vi.mocked(useChristmas).mockReturnValue(true);
    try {
      expect(html()).not.toContain('var(--color-xmas-red)');
      // o resto do app, no mesmo período, segue com gorro
      expect(renderToString(<PixelFace avatar={DEFAULT_AVATAR} />)).toContain(
        'var(--color-xmas-red)',
      );
    } finally {
      vi.mocked(useChristmas).mockReturnValue(false);
    }
  });
});
