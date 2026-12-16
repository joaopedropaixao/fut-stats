import { drawSticker, STICKER_H, STICKER_W } from './sticker-draw';
import type { StickerData } from './sticker-data';

/** Desenha a figurinha de Natal e devolve o PNG (1080 x 1350). Carregado só na hora de compartilhar. */
export async function renderStickerPng(data: StickerData): Promise<Blob> {
  // A fonte pixel precisa estar carregada antes de desenhar o texto
  try {
    await document.fonts.load('700 16px Silkscreen');
    await document.fonts.ready;
  } catch {
    // sem a fonte, o canvas usa a reserva (monoespaçada)
  }
  const canvas = document.createElement('canvas');
  canvas.width = STICKER_W;
  canvas.height = STICKER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas indisponível');
  drawSticker(ctx, data);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('sem imagem'))), 'image/png'),
  );
}
