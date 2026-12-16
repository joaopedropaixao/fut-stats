export type StickerShareOutcome = 'shared' | 'downloaded' | 'cancelled';

export type StickerShareEnv = {
  /** `navigator.share` e `navigator.canShare`, quando existem. */
  nav: {
    share?: (data: ShareData) => Promise<void>;
    canShare?: (data: ShareData) => boolean;
  };
  /** Baixa o arquivo (sem compartilhar de arquivo no aparelho). */
  download: (file: File) => void;
};

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/**
 * Manda a figurinha: o compartilhar do aparelho com a imagem (`navigator.share` com arquivo) ou, sem suporte, baixa o
 * PNG. Cancelar não é erro (nada acontece); outro erro sobe para a tela dizer que não deu.
 */
export async function shareOrDownload(
  file: File,
  text: string,
  env: StickerShareEnv,
): Promise<StickerShareOutcome> {
  const { nav } = env;
  if (typeof nav.share !== 'function' || typeof nav.canShare !== 'function') {
    env.download(file);
    return 'downloaded';
  }
  if (!nav.canShare({ files: [file] })) {
    env.download(file);
    return 'downloaded';
  }
  try {
    await nav.share({ files: [file], text });
    return 'shared';
  } catch (e) {
    if (isAbort(e)) return 'cancelled';
    throw e;
  }
}

/** Baixa o arquivo pelo navegador (um link temporário). */
export function downloadFile(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
