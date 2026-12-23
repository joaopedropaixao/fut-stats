import type { SeasonAwardCategory } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import type { EmblemName } from './emblems';

/** A identidade de cada prêmio (rodada de design da 26b): emblema, três tons (claro, médio, escuro) e o fundo. */
export type AwardTheme = {
  emblem: EmblemName;
  light: string;
  mid: string;
  dark: string;
  pattern:
    | 'flames'
    | 'dots'
    | 'bricks'
    | 'stripes'
    | 'stars'
    | 'grid'
    | 'pitch'
    | 'thin'
    | 'lights'
    | 'holo';
  /** Só o Craque do Ano: moldura dourada e brilho. */
  special?: boolean;
};

/** As posições saem juntas, num pacote só: a Seleção. */
export const SELECTION_THEME: AwardTheme = {
  emblem: 'pitch',
  light: '#ffffff',
  mid: '#2f9b55',
  dark: '#14532d',
  pattern: 'pitch',
};

export const THEMES: Record<SeasonAwardCategory, AwardTheme> = {
  TOP_SCORER: {
    emblem: 'boot',
    light: '#ff7a3d',
    mid: '#e2401c',
    dark: '#7a1508',
    pattern: 'flames',
  },
  TOP_ASSISTS: {
    emblem: 'hat',
    light: '#5fe0cf',
    mid: '#1fa59a',
    dark: '#0b5650',
    pattern: 'dots',
  },
  TOP_GOALKEEPER: {
    emblem: 'wall',
    light: '#c3ced9',
    mid: '#7f8ea0',
    dark: '#3d4857',
    pattern: 'bricks',
  },
  MOST_WINS: {
    emblem: 'cup',
    light: '#b8f06a',
    mid: '#5bbf3a',
    dark: '#2b6a17',
    pattern: 'stripes',
  },
  MOST_MVPS: {
    emblem: 'star',
    light: '#f4d65e',
    mid: '#e8a93a',
    dark: '#8a5a1c',
    pattern: 'stars',
  },
  BEST_RATING: {
    emblem: 'podium',
    light: '#e6ecf5',
    mid: '#6f9be0',
    dark: '#2a4f8f',
    pattern: 'grid',
  },
  GOALKEEPER: SELECTION_THEME,
  DEFENDERS: SELECTION_THEME,
  WINGERS: SELECTION_THEME,
  MIDFIELDER: SELECTION_THEME,
  FORWARD: SELECTION_THEME,
  CASUAL_OF_THE_YEAR: {
    emblem: 'ball',
    light: '#ffc27a',
    mid: '#f2792b',
    dark: '#7a2e0c',
    pattern: 'thin',
  },
  BREAKTHROUGH: {
    emblem: 'rocket',
    light: '#b6f4ff',
    mid: '#25b8d9',
    dark: '#0b4d63',
    pattern: 'lights',
  },
  PLAYER_OF_THE_YEAR: {
    emblem: 'crown',
    light: '#f4d65e',
    mid: '#6b34c4',
    dark: '#2a0f5c',
    pattern: 'holo',
    special: true,
  },
};

/** A moldura de dentro (pacotinho e carta). */
export const frameColor = (t: AwardTheme) => (t.special ? '#f4d65e' : t.light);

/** Fundo do prêmio: CSS estático, sem imagem. */
export function background({ pattern, light: l, mid: m, dark: d }: AwardTheme): CSSProperties {
  switch (pattern) {
    case 'flames':
      return { background: `repeating-linear-gradient(-60deg,${m} 0 10px,${d} 10px 14px),${m}` };
    case 'dots':
      return { background: `radial-gradient(${l} 2px,transparent 3px) 0 0/12px 12px,${m}` };
    case 'bricks':
      return {
        background: `repeating-linear-gradient(0deg,${d} 0 2px,transparent 2px 12px),repeating-linear-gradient(90deg,${d} 0 2px,transparent 2px 20px),${m}`,
      };
    case 'stripes':
      return { background: `repeating-linear-gradient(90deg,${m} 0 12px,${d} 12px 16px)` };
    case 'stars':
      return { background: `radial-gradient(${l} 2px,transparent 3px) 4px 4px/14px 14px,${m}` };
    case 'grid':
      return {
        background: `repeating-linear-gradient(0deg,${l}55 0 2px,transparent 2px 10px),repeating-linear-gradient(90deg,${l}55 0 2px,transparent 2px 10px),${m}`,
      };
    case 'pitch':
      return { background: 'repeating-linear-gradient(180deg,#1b4f2d 0 14px,#226238 14px 28px)' };
    case 'thin':
      return { background: `repeating-linear-gradient(-45deg,${m} 0 5px,${d} 5px 7px)` };
    case 'lights':
      return {
        background: `radial-gradient(#fff 1px,transparent 2px) 3px 5px/17px 13px,radial-gradient(${l} 2px,transparent 3px) 0 0/29px 23px,linear-gradient(180deg,${d},${m})`,
      };
    case 'holo':
      return { background: `linear-gradient(135deg,${d},${m} 40%,#9b6bff 55%,${m} 70%,${d})` };
  }
}

export const emblemPalette = (t: AwardTheme) => ({
  K: '#000000',
  A: t.mid,
  a: t.dark,
  L: t.light,
  W: '#ffffff',
  F: '#facc15',
});
