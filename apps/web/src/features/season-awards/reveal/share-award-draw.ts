import type { SeasonAwardResult, SeasonAwardWinner } from '@fut-stats/shared';
import { bodyLargeMap, bodyLargePalette } from '../../../components/ui/pixel-body-large-maps';
import { pixelDigitsPath } from '../../../components/ui/pixel-glyphs';
import { resolveColor, text } from '../../pack/share-draw';
import { EMBLEMS } from './emblems';
import {
  awardNumber,
  cardTitle,
  formatAwardValue,
  isTeamCategory,
  isTie,
  teamSlots,
  unitOf,
  votesLine,
  winnerNumber,
} from './reveal-logic';
import { emblemPalette, frameColor, THEMES, type AwardTheme } from './theme';

export const SHARE_WIDTH = 1080;
export const SHARE_HEIGHT = 1350;
/** A carta é desenhada em 300 de largura e ampliada 3x (inteiro: o pixel art não fraciona). */
const CARD_W = 300;
const SCALE = 3;
const HEADER = 48;

type Context = CanvasRenderingContext2D;
type Meta = { season: number; seasonNumber: number; groupName: string };

/** A imagem do Compartilhar do prêmio: faixa do app, a carta inteira no centro e o grupo embaixo. Sem VOCÊ!. */
export async function renderAwardPng(award: SeasonAwardResult, meta: Meta): Promise<Blob> {
  try {
    await document.fonts.load('700 16px Silkscreen');
    await document.fonts.ready;
  } catch {
    // sem a fonte, o canvas usa a reserva
  }
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_WIDTH;
  canvas.height = SHARE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas indisponível');
  ctx.imageSmoothingEnabled = false;
  drawAward(ctx, award, meta);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('sem imagem'))), 'image/png'),
  );
}

function drawAward(ctx: Context, award: SeasonAwardResult, meta: Meta) {
  const theme = THEMES[award.category];
  drawStage(ctx, theme);

  // Faixa do app em cima e o grupo embaixo
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, SHARE_WIDTH, 90);
  ctx.fillRect(0, SHARE_HEIGHT - 80, SHARE_WIDTH, 80);
  text(ctx, 'Fut Stats', 36, 30, { size: 32, color: '#fff' });
  text(ctx, `Melhores do ano · T${meta.seasonNumber}`, SHARE_WIDTH - 36, 30, {
    size: 32,
    color: '#e8a93a',
    align: 'right',
  });
  text(
    ctx,
    `${meta.groupName} · Temporada ${meta.seasonNumber} · ${meta.season}`,
    SHARE_WIDTH / 2,
    SHARE_HEIGHT - 52,
    { size: 28, color: '#e8a93a', align: 'center', maxWidth: SHARE_WIDTH - 60 },
  );

  const height = cardHeight(award);
  ctx.save();
  // Centralizada entre as duas faixas
  ctx.translate(
    (SHARE_WIDTH - CARD_W * SCALE) / 2,
    90 + Math.max(12, Math.round((SHARE_HEIGHT - 170 - height * SCALE) / 2)),
  );
  ctx.scale(SCALE, SCALE);
  drawCard(ctx, award, meta, height);
  ctx.restore();
}

function cardHeight(award: SeasonAwardResult): number {
  if (isTeamCategory(award.category)) return 390;
  if (award.category === 'BEST_RATING') return 372;
  return 348;
}

function drawStage(ctx: Context, theme: AwardTheme) {
  ctx.fillStyle = '#0a0f0c';
  ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT);
  const cx = SHARE_WIDTH / 2;
  const cy = SHARE_HEIGHT * 0.45;
  ctx.fillStyle = `${theme.mid}55`;
  for (let angle = 0; angle < 360; angle += 18) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 1200, (angle * Math.PI) / 180, ((angle + 7) * Math.PI) / 180);
    ctx.closePath();
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(cx, cy, 40, cx, cy, 640);
  glow.addColorStop(0, `${theme.mid}aa`);
  glow.addColorStop(1, `${theme.mid}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT);
}

/** O fundo do prêmio, em retângulos (o canvas não lê o gradiente em CSS). */
function drawPattern(ctx: Context, theme: AwardTheme, w: number, h: number) {
  const { light, mid, dark, pattern } = theme;
  const fill = (color: string, x: number, y: number, width: number, height: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  fill(pattern === 'pitch' ? '#226238' : mid, 0, 0, w, h);
  if (pattern === 'pitch') for (let y = 0; y < h; y += 28) fill('#1b4f2d', 0, y, w, 14);
  if (pattern === 'stripes') for (let x = 12; x < w; x += 16) fill(dark, x, 0, 4, h);
  if (pattern === 'bricks') {
    for (let y = 0; y < h; y += 12) fill(dark, 0, y, w, 2);
    for (let x = 0; x < w; x += 20) fill(dark, x, 0, 2, h);
  }
  if (pattern === 'grid') {
    for (let y = 0; y < h; y += 10) fill(`${light}55`, 0, y, w, 2);
    for (let x = 0; x < w; x += 10) fill(`${light}55`, x, 0, 2, h);
  }
  if (pattern === 'dots' || pattern === 'stars' || pattern === 'lights') {
    const step = pattern === 'dots' ? 12 : 14;
    for (let y = 6; y < h; y += step) for (let x = 6; x < w; x += step) fill(light, x, y, 3, 3);
  }
  if (pattern === 'flames' || pattern === 'thin') {
    ctx.strokeStyle = dark;
    ctx.lineWidth = pattern === 'thin' ? 2 : 4;
    const step = pattern === 'thin' ? 10 : 16;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (pattern === 'thin' ? h : h * 0.58), h);
      ctx.stroke();
    }
  }
  if (pattern === 'holo') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, dark);
    g.addColorStop(0.4, mid);
    g.addColorStop(0.55, '#9b6bff');
    g.addColorStop(0.7, mid);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function sprite(
  ctx: Context,
  map: readonly string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  scale: number,
) {
  map.forEach((line, row) =>
    [...line].forEach((c, col) => {
      const color = palette[c];
      if (!color) return;
      ctx.fillStyle = resolveColor(color);
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }),
  );
}

/** O boneco grande (16 x 24), centrado em `cx`, sem gorro. */
function body(ctx: Context, w: SeasonAwardWinner, cx: number, y: number, scale: number) {
  sprite(
    ctx,
    bodyLargeMap(w.avatar, null, false),
    bodyLargePalette(w.avatar, null),
    cx - 8 * scale,
    y,
    scale,
  );
}

function digits(ctx: Context, value: string, x: number, y: number, scale: number) {
  const { d, width } = pixelDigitsPath(value);
  for (const [dx, color] of [
    [3, '#000'],
    [0, '#fff'],
  ] as const) {
    ctx.save();
    ctx.translate(x + dx, y + dx);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
    ctx.restore();
  }
  return width * scale;
}

/** Apelido numa linha só: encolhe até caber. */
function name(
  ctx: Context,
  value: string,
  x: number,
  y: number,
  size: number,
  maxWidth: number,
  align: CanvasTextAlign,
  color = '#fff',
) {
  let s = size;
  ctx.font = `700 ${s}px Silkscreen, monospace`;
  while (s > 8 && ctx.measureText(value.toUpperCase()).width > maxWidth) {
    s -= 1;
    ctx.font = `700 ${s}px Silkscreen, monospace`;
  }
  text(ctx, value, x, y, { size: s, color, align, maxWidth });
}

function drawCard(ctx: Context, award: SeasonAwardResult, meta: Meta, h: number) {
  const theme = THEMES[award.category];
  const w = CARD_W;
  ctx.fillStyle = '#000';
  ctx.fillRect(8, 8, w, h);
  drawPattern(ctx, theme, w, h);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  ctx.strokeStyle = theme.team || theme.special ? frameColor(theme) : '#000';
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Cabeçalho
  ctx.fillStyle = theme.team ? '#000' : theme.dark;
  ctx.fillRect(4, 4, w - 8, HEADER - 8);
  ctx.fillStyle = '#000';
  ctx.fillRect(4, HEADER - 4, w - 8, 4);
  sprite(ctx, EMBLEMS[theme.emblem], emblemPalette(theme), 14, 10, 2);
  name(ctx, cardTitle(award), 46, 15, 16, w - 62, 'left', theme.team ? '#fff' : theme.light);

  // Miolo
  const top = HEADER + 10;
  const bottom = h - 14;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(14, top, w - 28, bottom - top);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#000';
  ctx.strokeRect(15.5, top + 1.5, w - 31, bottom - top - 3);

  const winners = award.winners ?? [];
  const first = winners[0];
  if (!first) return;
  if (isTeamCategory(award.category)) {
    drawTeam(ctx, award, top);
    return;
  }
  const width = digits(ctx, awardNumber(award), 26, top + 10, 5);
  const unit =
    award.category === 'BEST_RATING'
      ? 'média'
      : unitOf(award.category, winnerNumber(award.category, first));
  name(ctx, unit, 34 + width, top + 36, 14, w - 50 - width, 'left');

  if (award.category === 'BEST_RATING') {
    drawPodium(ctx, award, top);
    return;
  }
  if (winners.length === 1) {
    body(ctx, first, w / 2, top + 64, 6);
    name(ctx, first.nickname, 26, bottom - 48, 24, w - 52, 'left');
    name(
      ctx,
      `Temporada ${meta.seasonNumber} · ${meta.season}`,
      26,
      bottom - 20,
      12,
      w - 52,
      'left',
    );
    return;
  }
  const column = (w - 40) / winners.length;
  const scale = winners.length > 2 ? 3 : 4;
  winners.forEach((winner, i) => {
    const cx = 20 + column * (i + 0.5);
    body(ctx, winner, cx, top + 78, scale);
    name(ctx, winner.nickname, cx, top + 86 + 24 * scale, 16, column - 6, 'center');
  });
  if (isTie(award)) {
    name(ctx, `${winners.length} empatados`, w / 2, bottom - 24, 14, w - 52, 'center', '#facc15');
  }
}

function drawPodium(ctx: Context, award: SeasonAwardResult, top: number) {
  const podium = award.podium?.length ? award.podium : (award.winners ?? []);
  const blocks = [
    { rank: 2, cx: 64, height: 54, color: '#e6ecf5' },
    { rank: 1, cx: 150, height: 84, color: '#f4d65e' },
    { rank: 3, cx: 236, height: 34, color: '#e6ecf5' },
  ];
  const floor = top + 264;
  for (const block of blocks) {
    const players = podium.filter((p) => p.rank === block.rank);
    const player = players[0];
    if (!player) continue;
    const y = floor - block.height;
    ctx.fillStyle = block.color;
    ctx.fillRect(block.cx - 41, y, 82, block.height);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(block.cx - 41, y, 82, block.height);
    text(ctx, `${block.rank}º`, block.cx, y + 8, { size: 16, color: '#111', align: 'center' });
    const main = block.rank === 1;
    const scale = main ? 3 : 2;
    body(ctx, player, block.cx, y - 43 - 24 * scale, scale);
    const label = players.map((p) => p.nickname).join(' · ');
    name(ctx, label, block.cx, y - 39, 13, 84, 'center', main ? '#facc15' : '#fff');
    const value = formatAwardValue('BEST_RATING', player.value ?? 0);
    const { width } = pixelDigitsPath(value);
    digits(ctx, value, block.cx - width, y - 24, 2);
  }
  name(ctx, 'O prêmio é do 1º', CARD_W / 2, floor + 14, 12, CARD_W - 52, 'center');
}

function drawTeam(ctx: Context, award: SeasonAwardResult, top: number) {
  if (!isTeamCategory(award.category)) return;
  const winners = award.winners ?? [];
  const pitch = { x: 28, y: top + 10, w: CARD_W - 56, h: 252 };
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(pitch.x, pitch.y, pitch.w, pitch.h);
  const spots = [
    [0.5, 30],
    [0.14, 92],
    [0.5, 106],
    [0.86, 92],
    [0.29, 168],
    [0.71, 168],
    [0.5, 222],
  ] as const;
  teamSlots(award.category, winners).forEach((slot, i) => {
    const [rx, dy] = spots[i]!;
    const cx = pitch.x + pitch.w * rx;
    const cy = pitch.y + dy;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    if (slot.winners.length === 0) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, slot.tag, cx, cy - 6, {
        size: 10,
        color: 'rgba(255,255,255,0.6)',
        align: 'center',
      });
      return;
    }
    ctx.fillStyle = '#101712';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Cabeça e ombros do boneco (as 14 primeiras linhas), dentro do círculo
    const offsets = slot.winners.length > 1 ? [-10, 10] : [0];
    slot.winners.slice(0, 2).forEach((winner, j) => {
      sprite(
        ctx,
        bodyLargeMap(winner.avatar, null, false).slice(0, 14),
        bodyLargePalette(winner.avatar, null),
        cx + offsets[j]! - 16,
        cy - 16,
        2,
      );
    });
  });
  const names = winners.map((winner) => winner.nickname).join(' · ');
  name(
    ctx,
    names,
    CARD_W / 2,
    pitch.y + pitch.h + 12,
    winners.length > 1 ? 16 : 22,
    CARD_W - 52,
    'center',
  );
  name(
    ctx,
    votesLine(award),
    CARD_W / 2,
    pitch.y + pitch.h + 40,
    11,
    CARD_W - 52,
    'center',
    '#facc15',
  );
}
