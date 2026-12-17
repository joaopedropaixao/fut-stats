import { describe, expect, it } from 'vitest';
import { blockNews, isNewsBlocked } from './news-busy';

describe('quando a janela de novidades espera (C38)', () => {
  it('enquanto houver uma gaveta, janela ou a abertura do presente na tela, a janela espera', () => {
    expect(isNewsBlocked()).toBe(false);
    const releaseSheet = blockNews();
    const releasePack = blockNews();
    expect(isNewsBlocked()).toBe(true);
    releaseSheet();
    expect(isNewsBlocked()).toBe(true);
    releasePack();
    expect(isNewsBlocked()).toBe(false);
  });

  it('soltar duas vezes não desconta de outro bloqueio', () => {
    const a = blockNews();
    const b = blockNews();
    a();
    a();
    expect(isNewsBlocked()).toBe(true);
    b();
    expect(isNewsBlocked()).toBe(false);
  });
});
