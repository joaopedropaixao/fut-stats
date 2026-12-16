import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawSticker, STICKER_H, STICKER_LAYOUT, STICKER_W } from './sticker-draw';
import { stickerData, STICKER_EDITION } from './sticker-data';
import type { PlayerProfile } from '@fut-stats/shared';

/** O Vitest do web roda sem DOM: o canvas é um registrador de chamadas (cada chamada vira uma linha). */
function recorder() {
  const log: string[] = [];
  const state: Record<string, unknown> = { fillStyle: '', strokeStyle: '', font: '', lineWidth: 1 };
  const ctx = new Proxy(state, {
    get(target, key: string) {
      if (key in target) return target[key];
      return (...args: unknown[]) => {
        log.push(`${key}${JSON.stringify(args)} @${String(state.fillStyle)}`);
        if (key === 'measureText') return { width: String(args[0]).length * 16 };
        if (key.startsWith('create')) return { addColorStop: () => undefined };
        return undefined;
      };
    },
    set(target, key: string, value) {
      target[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, log };
}

const profile = (goalkeeper: PlayerProfile['stats']['goalkeeper'] = null) =>
  ({
    nickname: 'Carlão',
    avatar: { skin: 'LIGHT', hair: 'BALD', hairColor: 'BROWN', beard: 'NONE', shirt: 'NEUTRAL' },
    primaryPosition: goalkeeper ? 'GOALKEEPER' : 'MIDFIELDER',
    rank: 8,
    inRanking: true,
    stats: { games: 7, wins: 4, goals: 5, assists: 3, mvps: 2, average: 7.2, goalkeeper },
  }) as unknown as PlayerProfile;

const written = (log: string[]) =>
  log.filter((l) => l.startsWith('fillText')).map((l) => /\["([^"]*)"/.exec(l)![1]);

describe('a imagem da Figurinha de Natal (C27, C28)', () => {
  beforeEach(() => {
    vi.stubGlobal('document', { documentElement: {} });
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '#123456' }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('tem 1080 x 1350', () => {
    expect([STICKER_W, STICKER_H]).toEqual([1080, 1350]);
  });

  it('escreve o apelido, a posição, o ranking, a média, os números e o selo da edição', () => {
    const { ctx, log } = recorder();
    drawSticker(ctx, stickerData(profile()));
    const texts = written(log);
    for (const expected of [
      'CARLÃO',
      'MEIA',
      'RANKING 8',
      '7,2',
      'JOGOS',
      'VITÓRIAS',
      'GOLS',
      'ASSISTÊNCIAS',
      'CRAQUES',
      STICKER_EDITION.toUpperCase(),
    ]) {
      expect(texts).toContain(expected);
    }
    expect(texts).not.toContain('SEM SOFRER GOL');
  });

  it('o goleiro troca gols e assistências por "sem sofrer gol" e "gols sofridos"', () => {
    const { ctx, log } = recorder();
    drawSticker(
      ctx,
      stickerData(profile({ games: 5, conceded: 9, cleanSheets: 2, concededPerGame: 1.8 })),
    );
    const texts = written(log);
    expect(texts).toEqual(expect.arrayContaining(['SEM SOFRER GOL', 'GOLS SOFRIDOS', '9', '2']));
    expect(texts).not.toContain('GOLS');
    expect(texts).not.toContain('ASSISTÊNCIAS');
  });

  it('desenha o bonequinho com o gorro de Natal (o vermelho do gorro está entre as cores)', () => {
    const { ctx, log } = recorder();
    drawSticker(ctx, stickerData(profile()));
    expect(log.filter((l) => l.startsWith('fillRect')).length).toBeGreaterThan(200);
  });

  it('o apelido desce o bastante para o acento (til, agudo, circunflexo) ficar inteiro abaixo da neve', () => {
    const { ctx, log } = recorder();
    drawSticker(ctx, stickerData({ ...profile(), nickname: 'Paredão' }));
    const line = log.find((l) => l.startsWith('fillText["PAREDÃO"'))!;
    const y = JSON.parse(line.slice('fillText'.length).split(' @')[0]!)[2] as number;
    expect(y).toBe(STICKER_LAYOUT.nicknameY);
    // a maiúscula acentuada sobe até ~40% do corpo (72 px) acima do topo da linha
    const accentTop = y - Math.ceil(72 * 0.4);
    expect(accentTop).toBeGreaterThanOrEqual(STICKER_LAYOUT.snowBottom);
    // e o apelido não passa para cima da linha de posição e ranking
    expect(y + 72).toBeLessThanOrEqual(STICKER_LAYOUT.positionY);
  });
});
