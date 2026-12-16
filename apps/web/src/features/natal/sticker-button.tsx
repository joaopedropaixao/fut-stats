import type { PlayerProfile } from '@fut-stats/shared';
import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { useChristmas } from '../../lib/natal';
import {
  stickerData,
  stickerFileName,
  STICKER_BUTTON_LABEL,
  stickerShareText,
} from './sticker-data';
import { downloadFile, shareOrDownload } from './sticker-share';

/**
 * "Figurinha de Natal" (edição de Natal, só no período): gera a imagem 1080 x 1350 com os números do perfil (canvas,
 * em outro pedaço de JS, só na hora) e abre o compartilhar do aparelho; sem suporte, baixa o PNG. Cancelar não faz
 * nada; o erro diz que não deu e deixa tentar de novo, como a imagem do pacote. Botão de contorno (a tecla amarela
 * é da ação principal da tela).
 */
export function StickerButton({ profile, mine }: { profile: PlayerProfile; mine: boolean }) {
  const christmas = useChristmas();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!christmas) return null;

  const make = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const data = stickerData(profile);
      const { renderStickerPng } = await import('./sticker-card');
      const blob = await renderStickerPng(data);
      const file = new File([blob], stickerFileName(profile.nickname), { type: 'image/png' });
      await shareOrDownload(file, stickerShareText(profile.nickname, mine), {
        nav: navigator,
        download: downloadFile,
      });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Button
        label={STICKER_BUTTON_LABEL}
        variant="outline"
        size={48}
        block
        loading={busy}
        onClick={() => void make()}
      />
      {failed && (
        <p role="alert" className="pt-2 text-sm text-danger">
          Não deu para gerar a figurinha. Tente de novo.
        </p>
      )}
    </div>
  );
}
