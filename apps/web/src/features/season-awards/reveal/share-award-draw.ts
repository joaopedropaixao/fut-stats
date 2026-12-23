import {
  SEASON_AWARD_LABELS,
  type SeasonAwardResult,
  type SeasonAwardWinner,
} from '@fut-stats/shared';
import { bodyLargeMap, bodyLargePalette } from '../../../components/ui/pixel-body-large-maps';
import { pixelDigitsPath } from '../../../components/ui/pixel-glyphs';
import { resolveColor, text } from '../../pack/share-draw';
import { crouchMap, crouchPalette } from './crouch-map';
import { EMBLEMS } from './emblems';
import { awardNumber, formatAwardValue, isTie, unitOf, winnerNumber } from './reveal-logic';
import { photoCaption, photoPlayers, type PhotoGroup, type TeamPhoto } from './selection';
import { emblemPalette, frameColor, SELECTION_THEME, THEMES, type AwardTheme } from './theme';

export const SHARE_WIDTH = 1080;
export const SHARE_HEIGHT = 1350;
/** A carta é desenhada em 300 de largura e ampliada 3x (inteiro: o pixel art não fraciona). */
const CARD_W = 300;
const SCALE = 3;
const HEADER = 48;

type Context = CanvasRenderingContext2D;
type Meta = { season: number; seasonNumber: number; groupName: string };

/** A imagem do Compartilhar do prêmio: faixa do app, a carta inteira no centro e o grupo embaixo. Sem VOCÊ!. */
export function renderAwardPng(award: SeasonAwardResult, meta: Meta): Promise<Blob> {
  return renderPng((ctx) => drawAward(ctx, award, meta));
}

/** A foto da Seleção, no mesmo padrão. */
export function renderTeamPng(photo: TeamPhoto, meta: Meta): Promise<Blob> {
  return renderPng((ctx) => drawTeamPhoto(ctx, photo, meta));
}

async function renderPng(draw: (ctx: Context) => void): Promise<Blob> {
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
  draw(ctx);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('sem imagem'))), 'image/png'),
  );
}

/** Faixa do app em cima e o grupo embaixo. */
function drawBands(ctx: Context, meta: Meta) {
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
}

function drawAward(ctx: Context, award: SeasonAwardResult, meta: Meta) {
  const theme = THEMES[award.category];
  drawStage(ctx, theme);
  drawBands(ctx, meta);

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

function drawTeamPhoto(ctx: Context, photo: TeamPhoto, meta: Meta) {
  drawStage(ctx, SELECTION_THEME);
  drawBands(ctx, meta);
  ctx.save();
  ctx.translate((SHARE_WIDTH - CARD_W * SCALE) / 2, 108);
  ctx.scale(SCALE, SCALE);

  // Moldura creme com a foto e a legenda
  ctx.fillStyle = '#000';
  ctx.fillRect(6, 6, CARD_W, 378);
  ctx.fillStyle = '#f3ead3';
  ctx.fillRect(0, 0, CARD_W, 378);
  // A legenda quebra por palavra para continuar legível; se passar de 4 linhas, a foto encolhe
  ctx.font = '700 11px sans-serif';
  const lines = photoCaption(photo).flatMap((line) => wrapWords(ctx, line, CARD_W - 24));
  const extra = Math.max(0, lines.length - 4) * 14;
  const shot = { x: 10, y: 10, w: CARD_W - 20, h: 268 - extra };
  ctx.fillStyle = '#1b4f2d';
  ctx.fillRect(shot.x, shot.y, shot.w, shot.h);
  ctx.fillStyle = '#0b1d12';
  ctx.fillRect(shot.x, shot.y, shot.w, 80);
  for (let y = shot.y + 3; y < shot.y + 78; y += 8) {
    for (let x = shot.x + 3; x < shot.x + shot.w - 2; x += 10) {
      ctx.fillStyle = (x + y) % 3 === 0 ? '#facc15' : '#77806f';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  // Trave
  const post = { x: shot.x + 24, y: shot.y + 48, w: shot.w - 48, h: 92 };
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  for (let y = post.y; y < post.y + post.h; y += 8) ctx.fillRect(post.x, y, post.w, 1);
  for (let x = post.x; x < post.x + post.w; x += 8) ctx.fillRect(x, post.y, 1, post.h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(post.x, post.y, post.w, 6);
  ctx.fillRect(post.x, post.y, 6, post.h);
  ctx.fillRect(post.x + post.w - 6, post.y, 6, post.h);

  const most = Math.max(photoPlayers(photo.back).length, photoPlayers(photo.front).length);
  const scale = most <= 4 ? 4 : most <= 6 ? 3 : 2;
  const row = (groups: PhotoGroup[], gap: number, floor: number, crouched: boolean) => {
    const sized = groups.map((g) => ({ ...g, scale: g.tie ? Math.max(1, scale - 1) : scale }));
    const widths = sized.map(
      (g) => g.winners.length * 16 * g.scale + (g.winners.length - 1) * Math.min(gap, -4),
    );
    let x = CARD_W / 2 - (widths.reduce((a, b) => a + b, 0) + (groups.length - 1) * gap) / 2;
    sized.forEach((g, i) => {
      const width = 16 * g.scale;
      let top = floor;
      g.winners.forEach((p, j) => {
        const at = x + j * (width + Math.min(gap, -4));
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(at + width / 12, floor - 4, width - width / 6, 8);
        const map = crouched ? crouchMap(p.avatar) : bodyLargeMap(p.avatar, null, false);
        const palette = crouched ? crouchPalette(p.avatar) : bodyLargePalette(p.avatar, null);
        top = floor - map.length * g.scale;
        sprite(ctx, map, palette, at, top, g.scale);
      });
      if (g.tie) {
        const center = x + widths[i]! / 2;
        ctx.fillStyle = '#000';
        ctx.fillRect(center - 27, top - 14, 54, 13);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(center - 25, top - 12, 50, 9);
        text(ctx, 'Empate', center, top - 12, { size: 9, color: '#111', align: 'center' });
      }
      x += widths[i]! + gap;
    });
  };
  row(photo.back, -6, shot.y + shot.h - 96, false);
  row(photo.front, 12, shot.y + shot.h - 24, true);
  sprite(
    ctx,
    EMBLEMS.ball,
    emblemPalette(THEMES.CASUAL_OF_THE_YEAR),
    CARD_W / 2 - 12,
    250 - extra,
    2,
  );
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.strokeRect(shot.x, shot.y, shot.w, shot.h);

  const center = (value: string, y: number, size: number) =>
    name(ctx, value, CARD_W / 2, y, size, CARD_W - 20, 'center', '#111');
  center(`Seleção da temporada ${meta.seasonNumber}`, 290 - extra, 15);
  ctx.font = '700 11px sans-serif';
  ctx.fillStyle = '#111';
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, CARD_W / 2, 314 - extra + i * 14));
  ctx.restore();
}

function wrapWords(ctx: Context, value: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const word of value.split(' ')) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  return [...lines, current];
}

function cardHeight(award: SeasonAwardResult): number {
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
  ctx.strokeStyle = theme.special ? frameColor(theme) : '#000';
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Cabeçalho
  ctx.fillStyle = theme.dark;
  ctx.fillRect(4, 4, w - 8, HEADER - 8);
  ctx.fillStyle = '#000';
  ctx.fillRect(4, HEADER - 4, w - 8, 4);
  sprite(ctx, EMBLEMS[theme.emblem], emblemPalette(theme), 14, 10, 2);
  name(ctx, SEASON_AWARD_LABELS[award.category], 46, 15, 16, w - 62, 'left', theme.light);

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
}
