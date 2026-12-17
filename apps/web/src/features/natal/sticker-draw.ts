import { HAT_PALETTE } from '../../components/ui/pixel-avatar-parts';
import { bodyLargeMap, bodyLargePalette } from '../../components/ui/pixel-body-large-maps';
import {
  dunesCells,
  furCells,
  GROUND_ROWS,
  seeded,
  STAR,
  XMAS_PALETTE,
  type Cell,
} from '../../components/ui/christmas-art';
import { resolveColor, text } from '../pack/share-draw';
import { STICKER_EDITION, type StickerData } from './sticker-data';

/** A figurinha de Natal: 1080 x 1350 (a proporção do Compartilhar do pacote), desenhada em px de canvas. */
export const STICKER_W = 1080;
export const STICKER_H = 1350;

const FRAME = { x: 40, y: 40, w: 1000, h: 1270 };
const FACE = { x: 84, y: 130, w: 912, h: 1140 };

/**
 * Onde a neve termina e onde o texto começa: o apelido desce o bastante para o acento da maiúscula (til, agudo,
 * circunflexo: sobe até ~40% do corpo acima do topo da linha) ficar inteiro abaixo da faixa de neve.
 */
export const STICKER_LAYOUT = { snowBottom: 634, nicknameY: 668, positionY: 744 } as const;

const color = (token: string) => resolveColor(token);

function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

/** Células de pixel (`[x, y, w, h, cor]` em unidades) ampliadas por `scale` a partir de `(ox, oy)`. */
function drawCells(
  ctx: CanvasRenderingContext2D,
  cells: readonly Cell[],
  ox: number,
  oy: number,
  scale: number,
) {
  for (const [x, y, w, h, fill] of cells) {
    rect(ctx, ox + x * scale, oy + y * scale, w * scale, h * scale, color(fill));
  }
}

/** Um mapa de letras ampliado por `scale`; letra fora da paleta (e `.`) é vazio. */
function drawMap(
  ctx: CanvasRenderingContext2D,
  map: readonly string[],
  palette: Record<string, string>,
  ox: number,
  oy: number,
  scale: number,
) {
  map.forEach((line, y) =>
    [...line].forEach((ch, x) => {
      const fill = palette[ch];
      if (fill) rect(ctx, ox + x * scale, oy + y * scale, scale, scale, color(fill));
    }),
  );
}

/** O palco de fora: noite com o holofote vermelho do tema, o tabuleiro discreto e a neve nas margens. */
function drawBackground(ctx: CanvasRenderingContext2D) {
  const bg = ctx.createLinearGradient(0, 0, 0, STICKER_H);
  bg.addColorStop(0, '#1a0a10');
  bg.addColorStop(0.5, color('var(--color-bg-night)'));
  bg.addColorStop(1, '#070a08');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STICKER_W, STICKER_H);
  const glow = ctx.createRadialGradient(540, 0, 20, 540, 0, 900);
  glow.addColorStop(0, 'rgba(210,0,31,0.55)');
  glow.addColorStop(1, 'rgba(210,0,31,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STICKER_W, STICKER_H);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < STICKER_H; y += 16) {
    for (let x = (y / 16) % 2 === 0 ? 0 : 16; x < STICKER_W; x += 32) ctx.fillRect(x, y, 16, 16);
  }
  // Neve nas margens da moldura
  const r = seeded(21);
  ctx.fillStyle = color('var(--color-snow)');
  for (let i = 0; i < 46; i++) {
    const big = r() < 0.3;
    const size = big ? 8 : 4;
    const left = r() < 0.5;
    const x = left ? Math.floor(r() * 28) : STICKER_W - 28 + Math.floor(r() * 24);
    const y = Math.floor(r() * STICKER_H);
    ctx.globalAlpha = big ? 0.7 : 0.45;
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
}

/** A moldura vermelha com a pelúcia em cima, o miolo (gramado à noite) e o cone de luz atrás do bonequinho. */
function drawFrame(ctx: CanvasRenderingContext2D) {
  rect(ctx, FRAME.x + 14, FRAME.y + 14, FRAME.w, FRAME.h, '#000');
  rect(ctx, FRAME.x - 4, FRAME.y - 4, FRAME.w + 8, FRAME.h + 8, '#000');
  rect(ctx, FRAME.x, FRAME.y, FRAME.w, FRAME.h, color('var(--color-xmas-red)'));
  // o friso mais escuro por dentro, no vermelho de sombra
  rect(
    ctx,
    FRAME.x + 20,
    FRAME.y + 20,
    FRAME.w - 40,
    FRAME.h - 40,
    color('var(--color-xmas-red-shadow)'),
  );
  // o miolo
  rect(ctx, FACE.x - 6, FACE.y - 6, FACE.w + 12, FACE.h + 12, color('var(--color-text)'));
  rect(ctx, FACE.x - 2, FACE.y - 2, FACE.w + 4, FACE.h + 4, '#000');
  const face = ctx.createLinearGradient(0, FACE.y, 0, FACE.y + FACE.h);
  face.addColorStop(0, color('var(--color-surface-night)'));
  face.addColorStop(0.55, color('var(--color-bg)'));
  face.addColorStop(1, color('var(--color-surface)'));
  ctx.fillStyle = face;
  ctx.fillRect(FACE.x, FACE.y, FACE.w, FACE.h);
  const cone = ctx.createRadialGradient(540, 420, 20, 540, 420, 420);
  cone.addColorStop(0, 'rgba(255,238,176,0.30)');
  cone.addColorStop(1, 'rgba(255,238,176,0)');
  ctx.fillStyle = cone;
  ctx.fillRect(FACE.x, FACE.y, FACE.w, 640);
  // a pelúcia em cima da moldura (gomos de 8 px)
  drawCells(
    ctx,
    furCells(Math.ceil(FRAME.w / 8)).filter(([x]) => x * 8 < FRAME.w),
    FRAME.x,
    FRAME.y,
    8,
  );
}

/** Um quadradinho de número: rótulo pequeno e o valor grande, com contorno e sombra dura. */
function drawTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  value: string,
) {
  const w = 272;
  const h = 118;
  rect(ctx, x + 6, y + 6, w, h, '#000');
  rect(ctx, x, y, w, h, color('var(--color-border-strong)'));
  rect(ctx, x + 4, y + 4, w - 8, h - 8, color('var(--color-surface)'));
  text(ctx, label, x + w / 2, y + 14, {
    size: 20,
    color: color('var(--color-text-muted)'),
    align: 'center',
    maxWidth: w - 16,
  });
  text(ctx, value, x + w / 2, y + 52, {
    size: 48,
    color: color('var(--color-text)'),
    align: 'center',
  });
}

/** O selo "EDIÇÃO LIMITADA · NATAL 2026": vermelho, contorno preto e sombra dura. */
function drawEditionSeal(ctx: CanvasRenderingContext2D, y: number) {
  ctx.font = '700 32px Silkscreen, monospace';
  const label = STICKER_EDITION.toUpperCase();
  const w = Math.ceil(ctx.measureText(label).width) + 56;
  const h = 64;
  const x = Math.round((STICKER_W - w) / 2);
  rect(ctx, x + 8, y + 8, w, h, '#000');
  rect(ctx, x - 4, y - 4, w + 8, h + 8, '#000');
  rect(ctx, x, y, w, h, color('var(--color-xmas-red)'));
  text(ctx, label, STICKER_W / 2, y + 16, {
    size: 32,
    color: color('var(--color-snow)'),
    align: 'center',
  });
}

/**
 * Desenha a figurinha de Natal "Natal 2026": moldura vermelha com pelúcia e neve, o bonequinho de gorro em corpo
 * grande, apelido, posição, ranking, média e os cinco números do perfil, com o selo da edição embaixo.
 */
export function drawSticker(ctx: CanvasRenderingContext2D, data: StickerData) {
  ctx.imageSmoothingEnabled = false;
  drawBackground(ctx);
  drawFrame(ctx);

  // O título e as duas estrelinhas
  const gold = color('var(--color-gold)');
  text(ctx, 'Natal 2026', STICKER_W / 2, 152, { size: 64, color: gold, align: 'center' });
  drawMap(ctx, STAR, XMAS_PALETTE, 150, 160, 6);
  drawMap(ctx, STAR, XMAS_PALETTE, STICKER_W - 150 - 7 * 6, 160, 6);

  // O chão de neve e o bonequinho de gorro (corpo grande 16 x 24 na escala 16)
  const dunes = dunesCells(Math.ceil(FACE.w / 6)).filter(([x]) => x * 6 < FACE.w);
  drawCells(ctx, dunes, FACE.x, 616 - GROUND_ROWS * 6 + 18, 6);
  const scale = 16;
  const palette = { ...bodyLargePalette(data.avatar, null), ...HAT_PALETTE };
  drawMap(
    ctx,
    bodyLargeMap(data.avatar, null, true),
    palette,
    Math.round((STICKER_W - 16 * scale) / 2),
    232,
    scale,
  );

  // Apelido, posição e ranking
  text(ctx, data.nickname, STICKER_W / 2, STICKER_LAYOUT.nicknameY, {
    size: 72,
    color: color('var(--color-text)'),
    align: 'center',
    maxWidth: 820,
  });
  text(ctx, data.position, STICKER_W / 2 - 200, STICKER_LAYOUT.positionY, {
    size: 32,
    color: gold,
    align: 'center',
    maxWidth: 380,
  });
  text(ctx, data.rank, STICKER_W / 2 + 200, STICKER_LAYOUT.positionY, {
    size: 32,
    color: color('var(--color-text)'),
    align: 'center',
    maxWidth: 380,
  });

  // A média
  text(ctx, 'Média', STICKER_W / 2, 792, {
    size: 28,
    color: color('var(--color-text-muted)'),
    align: 'center',
  });
  text(ctx, data.average, STICKER_W / 2, 826, { size: 88, color: gold, align: 'center' });

  // Os cinco números: três em cima e dois embaixo, centralizados
  const [a, b, c, d, e] = data.stats as [
    StickerData['stats'][number],
    StickerData['stats'][number],
    StickerData['stats'][number],
    StickerData['stats'][number],
    StickerData['stats'][number],
  ];
  const left = Math.round((STICKER_W - (3 * 272 + 2 * 16)) / 2);
  [a, b, c].forEach((s, i) => drawTile(ctx, left + i * (272 + 16), 940, s.label, s.value));
  const left2 = Math.round((STICKER_W - (2 * 272 + 16)) / 2);
  [d, e].forEach((s, i) => drawTile(ctx, left2 + i * (272 + 16), 1070, s.label, s.value));

  // O selo da edição e a marca, na faixa vermelha de baixo
  drawEditionSeal(ctx, 1204);
  text(ctx, 'Fut Stats', STICKER_W / 2, 1282, {
    size: 20,
    color: color('var(--color-snow)'),
    align: 'center',
  });
}
