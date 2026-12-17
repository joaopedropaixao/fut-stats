import { describe, expect, it, vi } from 'vitest';
import { shareOrDownload } from './sticker-share';

const file = new File(['x'], 'figurinha.png', { type: 'image/png' });

describe('compartilhar ou baixar a figurinha (C27)', () => {
  it('com o compartilhar do aparelho aceitando arquivo, abre o compartilhar com a imagem', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const download = vi.fn();
    const out = await shareOrDownload(file, 'texto', {
      nav: { share, canShare: () => true },
      download,
    });
    expect(out).toBe('shared');
    expect(share).toHaveBeenCalledWith({ files: [file], text: 'texto' });
    expect(download).not.toHaveBeenCalled();
  });

  it('sem suporte a compartilhar, baixa o PNG', async () => {
    const download = vi.fn();
    expect(await shareOrDownload(file, 'texto', { nav: {}, download })).toBe('downloaded');
    expect(download).toHaveBeenCalledWith(file);
  });

  it('o aparelho não aceita arquivo: baixa o PNG', async () => {
    const download = vi.fn();
    const out = await shareOrDownload(file, 'texto', {
      nav: { share: vi.fn(), canShare: () => false },
      download,
    });
    expect(out).toBe('downloaded');
  });

  it('cancelar o compartilhar não é erro e não baixa', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('cancelou', 'AbortError'));
    const download = vi.fn();
    const out = await shareOrDownload(file, 'texto', {
      nav: { share, canShare: () => true },
      download,
    });
    expect(out).toBe('cancelled');
    expect(download).not.toHaveBeenCalled();
  });

  it('outro erro do compartilhar sobe (a tela mostra "Não deu para compartilhar")', async () => {
    const share = vi.fn().mockRejectedValue(new Error('falhou'));
    await expect(
      shareOrDownload(file, 'texto', { nav: { share, canShare: () => true }, download: vi.fn() }),
    ).rejects.toThrow('falhou');
  });
});
