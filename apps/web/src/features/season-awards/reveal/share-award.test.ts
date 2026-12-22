import { describe, expect, it, vi } from 'vitest';
import { shareAward } from './share-award';

const file = () => Promise.resolve(new File(['x'], 'premio.png', { type: 'image/png' }));

describe('compartilhar o prêmio (R9)', () => {
  it('com Web Share de arquivo, manda a imagem', async () => {
    const share = vi.fn(() => Promise.resolve());
    const download = vi.fn();
    const out = await shareAward('oi', file, { nav: { share, canShare: () => true }, download });
    expect(out).toBe('files');
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ text: 'oi' }));
    expect(download).not.toHaveBeenCalled();
  });

  it('sem Web Share, ou sem aceitar arquivo, baixa a imagem', async () => {
    for (const nav of [{}, { share: vi.fn(), canShare: () => false }]) {
      const download = vi.fn();
      expect(await shareAward('oi', file, { nav, download })).toBe('download');
      expect(download).toHaveBeenCalledOnce();
    }
  });

  it('cancelar não baixa nem dá erro', async () => {
    const download = vi.fn();
    const share = () => Promise.reject(new DOMException('cancelou', 'AbortError'));
    const out = await shareAward('oi', file, { nav: { share, canShare: () => true }, download });
    expect(out).toBe('cancelled');
    expect(download).not.toHaveBeenCalled();
  });
});
