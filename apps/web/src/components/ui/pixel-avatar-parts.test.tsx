import type { PlayerAvatar } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  AVATAR_BEARDS,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIRS,
  AVATAR_SHIRTS,
  AVATAR_SKINS,
  DEFAULT_AVATAR,
} from '../../lib/avatar';
import { bodyLargeMap, bodyLargePalette } from './pixel-body-large-maps';
import { PixelBodyLarge } from './pixel-body-large';
import { personalShirtPalette } from './pixel-avatar-parts';
import { FACE_TOP, faceMap, facePalette } from './pixel-face-maps';
import { PixelFace } from './pixel-face';
import {
  bodySprite,
  needsRim,
  playerPalette,
  playerSpriteMap,
  shadeHair,
  type SpriteMap,
} from './pixel-sprite-maps';
import { PlayerSprite } from './pixel-sprite';

type Grid = {
  name: string;
  map: (a: PlayerAvatar, team?: 'white' | 'black' | null) => SpriteMap;
  headRows: number;
};
const GRIDS: Grid[] = [
  { name: 'rosto 12x12', map: faceMap, headRows: 8 },
  { name: 'corpo 8x12', map: playerSpriteMap, headRows: 4 },
  { name: 'corpo 16x24', map: bodyLargeMap, headRows: 8 },
];

const mk = (patch: Partial<PlayerAvatar>): PlayerAvatar => ({ ...DEFAULT_AVATAR, ...patch });
const changed = (a: SpriteMap, b: SpriteMap) =>
  a.flatMap((row, y) =>
    [...row].flatMap((c, x) => (c === b[y]![x] ? [] : [{ x, y, from: b[y]![x]!, to: c }])),
  );

describe('C7: quem não escolheu desenha idêntico ao de hoje', () => {
  const FACE_BOTTOM = [
    '....KKKK....',
    '..KTTssTTK..',
    '.KTTTTTTTTK.',
    'KTTTTTTTTTTK',
    'TTTTTTTTTTTT',
  ];
  const FACE_BOTTOM_LONG = [
    '.KhhKKKKhhK.',
    'KhKTTssTTKhK',
    '.KhTTTTTThK.',
    'KTTTTTTTTTTK',
    'TTTTTTTTTTTT',
  ];

  it.each(AVATAR_HAIRS)(
    '%s: mapas do rosto e do corpo são os de antes (sem B, D, 1, 2, 3)',
    (hair) => {
      for (const skin of AVATAR_SKINS) {
        const a = mk({ hair, skin });
        const bottom = hair === 'LONG' ? FACE_BOTTOM_LONG : FACE_BOTTOM;
        const legacyFace = shadeHair([...FACE_TOP[hair], ...bottom]);
        const rim = (m: SpriteMap) => (needsRim(a) ? m.map((r) => r) : m);
        void rim;
        for (const team of [null, 'white', 'black'] as const) {
          const face = faceMap(a, team).join('');
          expect(face).not.toMatch(/[BD123]/);
          expect(playerSpriteMap(a, team).join('')).not.toMatch(/[BD123]/);
          expect(bodyLargeMap(a, team).join('')).not.toMatch(/[BD123]/);
        }
        if (!needsRim(a)) {
          expect(faceMap(a)).toEqual(legacyFace);
          expect(playerSpriteMap(a)).toEqual(bodySprite(hair));
        }
      }
    },
  );

  it('paleta neutra: camisa de hoje (rosto surface-3; corpo text-muted, calção e chuteira track)', () => {
    expect(facePalette(DEFAULT_AVATAR, null).T).toBe('var(--color-surface-3)');
    expect(playerPalette(DEFAULT_AVATAR, null)).toMatchObject({
      T: 'var(--color-text-muted)',
      k: 'var(--color-track)',
      b: 'var(--color-track)',
    });
    expect(bodyLargePalette(DEFAULT_AVATAR, null)).toMatchObject({
      T: 'var(--color-text-muted)',
      k: 'var(--color-track)',
      b: 'var(--color-track)',
    });
    expect(personalShirtPalette('NEUTRAL', true)).toBeNull();
    for (const palette of [
      facePalette(DEFAULT_AVATAR, null),
      playerPalette(DEFAULT_AVATAR, null),
      bodyLargePalette(DEFAULT_AVATAR, null),
    ]) {
      expect(Object.keys(palette).filter((k) => '123'.includes(k))).toEqual([]);
    }
  });
});

describe('C8: as 5 barbas', () => {
  const bearded = AVATAR_BEARDS.filter((b) => b !== 'NONE');

  it.each(GRIDS)(
    '$name: a barba pinta só a área do rosto e o queixo, na cor do cabelo',
    ({ map, headRows }) => {
      for (const hair of AVATAR_HAIRS) {
        for (const beard of bearded) {
          const base = map(mk({ hair }));
          const diff = changed(map(mk({ hair, beard })), base);
          expect(diff.length, `${hair}/${beard}`).toBeGreaterThan(0);
          for (const px of diff) {
            expect(px.y, `${hair}/${beard}`).toBeLessThan(headRows);
            expect('BD').toContain(px.to);
            // nunca por cima de olho, camisa ou calção
            expect('sK.hH').toContain(px.from);
          }
        }
      }
    },
  );

  it.each(GRIDS)(
    '$name: cada barba é diferente das outras e a NONE não muda nada',
    ({ name, map }) => {
      const looks = AVATAR_BEARDS.map((beard) => map(mk({ beard })).join('/'));
      // no corpo 8x12 só cabe uma marca: bigode e "bigode e cavanhaque" viram o mesmo queixo (como no protótipo)
      expect(new Set(looks).size).toBe(name === 'corpo 8x12' ? 4 : AVATAR_BEARDS.length);
      expect(map(mk({ beard: 'NONE' }))).toEqual(map(DEFAULT_AVATAR));
    },
  );

  it('a barba usa a cor do cabelo (e a sombra dele), inclusive em careca', () => {
    for (const hairColor of AVATAR_HAIR_COLORS) {
      const palette = facePalette(mk({ hair: 'BALD', beard: 'FULL', hairColor }), null);
      expect(palette.B).toBe(palette.h);
      expect(palette.D).toBe(palette.H);
    }
  });

  it('barba preta na pele mais escura ganha o fio claro (inclusive careca com barba)', () => {
    const dark = mk({ skin: 'DARK', hairColor: 'BLACK', beard: 'FULL' });
    expect(needsRim(dark)).toBe(true);
    expect(needsRim({ ...dark, hair: 'BALD' })).toBe(true);
    expect(needsRim({ ...dark, hair: 'BALD', beard: 'NONE' })).toBe(false);
    expect(needsRim({ ...dark, skin: 'BROWN' })).toBe(false);
    for (const { map } of GRIDS) {
      const rimmed = map({ ...dark, hair: 'BALD' }).join('');
      expect(rimmed).toContain('o');
    }
    expect(facePalette(dark, null).o).toBe('var(--color-hair-black-rim)');
  });
});

describe('C9: as 16 camisetas', () => {
  const shirts = AVATAR_SHIRTS.filter((s) => s !== 'NEUTRAL');

  it.each(GRIDS)('$name: o padrão cobre só a camisa (os pixels T)', ({ map }) => {
    for (const hair of AVATAR_HAIRS) {
      const plain = map(mk({ hair }));
      for (const shirt of shirts) {
        const dressed = map(mk({ hair, shirt }));
        const diff = changed(dressed, plain);
        expect(diff.length, shirt).toBeGreaterThan(0);
        for (const px of diff) {
          expect(px.from).toBe('T');
          expect('123').toContain(px.to);
        }
        // trocar de volta os 1, 2 e 3 por T dá o mapa liso
        expect(dressed.map((r) => r.replace(/[123]/g, 'T'))).toEqual(plain);
      }
    }
  });

  it('cada camiseta tem as cores do padrão na paleta; o corpo leva calção e chuteira', () => {
    for (const shirt of shirts) {
      const face = facePalette(mk({ shirt }), null);
      const body = bodyLargePalette(mk({ shirt }), null);
      expect(face['1'], shirt).toMatch(/^#/);
      expect(body['1']).toBe(face['1']);
      expect(body.k).toMatch(/^#/);
      expect(body.b).toBe('var(--color-track)');
      // todo número que o mapa usa tem cor
      const used = new Set(bodyLargeMap(mk({ shirt }), null).join('').match(/[123]/g));
      for (const digit of used) expect(body[digit], `${shirt} ${digit}`).toBeDefined();
    }
  });

  it('os padrões desenham como esperado no corpo grande (liso, listras, deitado, faixa, diagonal, gola)', () => {
    const digits = (shirt: PlayerAvatar['shirt']) =>
      new Set(bodyLargeMap(mk({ shirt }), null).join('').match(/[123]/g));
    expect(digits('GREEN')).toEqual(new Set(['1']));
    expect(digits('WHITE')).toEqual(new Set(['1']));
    expect(digits('BLACK_WHITE_STRIPES')).toEqual(new Set(['1', '2']));
    expect(digits('RED_BLACK_HOOPS')).toEqual(new Set(['1', '2']));
    expect(digits('WHITE_RED_BLACK_BAND')).toEqual(new Set(['1', '2', '3']));
    expect(digits('GRENA_GREEN_WHITE')).toEqual(new Set(['1', '2', '3']));
    expect(digits('BLACK_WHITE_SASH')).toEqual(new Set(['1', '2']));
    expect(digits('YELLOW_GREEN')).toEqual(new Set(['1', '2']));
    // listrada em pé: duas linhas da camisa têm o mesmo padrão; deitada: a linha inteira é de uma cor
    const rows = bodyLargeMap(mk({ shirt: 'RED_BLACK_HOOPS' }), null).filter((r) => /[12]/.test(r));
    expect(new Set(rows.map((r) => r.replace(/[^12]/g, '')[0])).size).toBe(2);
  });
});

describe('C9: listras uniformes e mangas simétricas (o pixel a mais num braço não volta)', () => {
  const STANDING = [
    'BLACK_WHITE_STRIPES',
    'GRENA_GREEN_WHITE',
    'BLUE_BLACK_WHITE',
    'RED_WHITE_STRIPES',
    'BLUE_WHITE_STRIPES',
    'GREEN_WHITE_STRIPES',
  ] as const;
  const LYING = ['RED_BLACK_HOOPS', 'RED_BLUE_WHITE_HOOPS'] as const;
  /** Comprimento de cada sequência de valores iguais. */
  const runs = (values: readonly string[]) =>
    values.reduce<number[]>((acc, v, i) => {
      if (i > 0 && v === values[i - 1]) acc[acc.length - 1]! += 1;
      else acc.push(1);
      return acc;
    }, []);

  it.each(GRIDS)(
    '$name: toda camiseta, menos a faixa diagonal, é espelhada (manga esquerda = direita)',
    ({ map }) => {
      for (const hair of AVATAR_HAIRS) {
        for (const shirt of AVATAR_SHIRTS.filter((s) => s !== 'BLACK_WHITE_SASH')) {
          for (const row of map(mk({ hair, shirt }))) {
            expect(row, `${hair} ${shirt}`).toBe([...row].reverse().join(''));
          }
        }
      }
    },
  );

  it.each(GRIDS)(
    '$name: listras em pé com a cor só pela coluna e a mesma largura (2 px)',
    ({ map }) => {
      for (const shirt of STANDING) {
        const rows = map(mk({ shirt }));
        const byColumn = new Map<number, Set<string>>();
        rows.forEach((row) =>
          [...row].forEach((c, x) => {
            if ('123'.includes(c)) byColumn.set(x, (byColumn.get(x) ?? new Set()).add(c));
          }),
        );
        const columns = [...byColumn.keys()].sort((a, b) => a - b);
        for (const x of columns) expect(byColumn.get(x)!.size, `${shirt} coluna ${x}`).toBe(1);
        const lengths = runs(columns.map((x) => [...byColumn.get(x)!][0]!));
        expect(lengths.length, shirt).toBeGreaterThanOrEqual(3);
        // as das pontas podem ser cortadas pela borda; as de dentro têm a mesma largura
        expect(new Set(lengths.slice(1, -1)), `${shirt} ${lengths.join(',')}`).toEqual(
          new Set([2]),
        );
      }
    },
  );

  it.each(GRIDS)(
    '$name: listras deitadas com a cor só pela linha, alternando a cada linha',
    ({ map }) => {
      for (const shirt of LYING) {
        const rows = map(mk({ shirt })).filter((r) => /[123]/.test(r));
        const colors = rows.map((r) => new Set(r.replace(/[^123]/g, '')));
        for (const c of colors) expect(c.size, shirt).toBe(1);
        const lengths = runs(colors.map((c) => [...c][0]!));
        expect(new Set(lengths), shirt).toEqual(new Set([1]));
      }
    },
  );
});

describe('C10: a camisa do time vence a pessoal', () => {
  const personal = mk({ shirt: 'RED_BLACK_HOOPS', beard: 'FULL' });
  const neutral = { ...personal, shirt: 'NEUTRAL' } as const;

  it.each(GRIDS)('$name: com time o mapa é o da camisa neutra (a barba continua)', ({ map }) => {
    for (const team of ['white', 'black'] as const) {
      expect(map(personal, team)).toEqual(map(neutral, team));
    }
    expect(map(personal, null)).not.toEqual(map(neutral, null));
  });

  it('as paletas com time ignoram a camiseta pessoal', () => {
    for (const team of ['white', 'black'] as const) {
      expect(facePalette(personal, team)).toEqual(facePalette(neutral, team));
      expect(playerPalette(personal, team)).toEqual(playerPalette(neutral, team));
      expect(bodyLargePalette(personal, team)).toEqual(bodyLargePalette(neutral, team));
    }
  });

  it('os componentes desenham o mesmo SVG com time, com ou sem camiseta pessoal; sem time, mudam', () => {
    for (const team of ['white', 'black'] as const) {
      expect(renderToString(<PixelFace avatar={personal} team={team} />)).toBe(
        renderToString(<PixelFace avatar={neutral} team={team} />),
      );
      expect(renderToString(<PlayerSprite avatar={personal} team={team} />)).toBe(
        renderToString(<PlayerSprite avatar={neutral} team={team} />),
      );
      expect(renderToString(<PixelBodyLarge avatar={personal} team={team} />)).toBe(
        renderToString(<PixelBodyLarge avatar={neutral} team={team} />),
      );
    }
    expect(renderToString(<PixelFace avatar={personal} team={null} />)).not.toBe(
      renderToString(<PixelFace avatar={neutral} team={null} />),
    );
  });
});
