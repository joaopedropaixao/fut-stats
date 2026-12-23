import type { SpriteMap } from '../../../components/ui/pixel-sprite-maps';

// Sprites dos adereços da volta 2 (protótipo gen-2.mjs).

/** A perna do Artilheiro de lado: calção (N), coxa (s), meião com listra (M/R), chuteira (A) e travas (W). */
export const LEG_MAP: SpriteMap = [
  '.KKKKKK.....',
  '.KNNNNNK....',
  '.KNNNNNK....',
  '..KssssK....',
  '..KssssK....',
  '..KssssK....',
  '...KsssK....',
  '...KsssK....',
  '...KMMMK....',
  '...KRRRK....',
  '...KMMMK....',
  '...KMMMK....',
  '...KMMMKKKK.',
  '..KAAAALLLAK',
  '.KAAAAAAAAAK',
  '.KaaaaaaaaaK',
  '..KKKKKKKKK.',
  '...W..W..W..',
];

export const LEG_PALETTE = {
  K: '#000000',
  A: '#e2401c',
  a: '#7a1508',
  L: '#ff7a3d',
  W: '#ffffff',
  M: '#f3ead3',
  R: '#e2401c',
  N: '#1d2b53',
  s: '#c98d5a',
};

export const BATON_MAP: SpriteMap = [
  '......KW',
  '.....KWK',
  '....KWK.',
  '...KWK..',
  '..KAK...',
  '.KAAK...',
  '.KKK....',
  '........',
];

export const BATON_PALETTE = { K: '#000000', W: '#ffffff', A: '#3b2a17' };

export const STAR_PALETTE = { K: '#000000', A: '#f4d65e', a: '#e8a93a', L: '#fff7d1' };
