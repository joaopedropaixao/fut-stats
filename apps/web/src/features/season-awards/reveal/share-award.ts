import { shareCard, type ShareEnv } from '../../pack/share';

export type ShareAwardEnv = Pick<ShareEnv, 'nav'> & { download: (file: File) => void };

/**
 * Compartilhar a carta do prêmio: o sistema com a imagem; sem ele (ou se não aceita arquivo), baixa a imagem.
 * Cancelar não faz nada.
 */
export async function shareAward(
  text: string,
  makeFile: () => Promise<File>,
  env: ShareAwardEnv,
): Promise<'files' | 'download' | 'cancelled'> {
  const { nav } = env;
  let file: File | null = null;
  const make = async () => (file ??= await makeFile());
  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    if (nav.canShare({ files: [await make()] })) {
      const outcome = await shareCard(text, make, { nav, open: () => {} });
      return outcome === 'cancelled' ? 'cancelled' : 'files';
    }
  }
  env.download(await make());
  return 'download';
}
