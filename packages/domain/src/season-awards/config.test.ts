import { describe, expect, it } from 'vitest';
import { SEASON_AWARD_CATEGORIES } from './categories';
import {
  applyAwardsConfig,
  defaultAwardsConfig,
  revealableCategories,
  validateAwardsConfig,
} from './config';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const now = new Date('2026-12-10T12:00:00.000Z');
const at = (ms: number) => new Date(now.getTime() + ms);

describe('defaultAwardsConfig', () => {
  it('traz as 13 na ordem de liberação, tudo ligado menos a menção honrosa', () => {
    const config = defaultAwardsConfig();
    expect(config.map((c) => c.category)).toEqual([...SEASON_AWARD_CATEGORIES]);
    expect(config.filter((c) => !c.enabled).map((c) => c.category)).toEqual(['HONORABLE_MENTION']);
    expect(config.find((c) => c.category === 'DEFENDERS')?.picks).toBe(2);
    expect(config.find((c) => c.category === 'PLAYER_OF_THE_YEAR')?.picks).toBe(1);
    expect(config.find((c) => c.category === 'HONORABLE_MENTION')?.label).toBeNull();
  });
});

describe('applyAwardsConfig', () => {
  it('muda só o que veio e deixa o resto no padrão', () => {
    const config = applyAwardsConfig(defaultAwardsConfig(), {
      categories: [
        { category: 'TOP_ASSISTS', enabled: false },
        { category: 'WINGERS', picks: 3 },
        { category: 'HONORABLE_MENTION', enabled: true },
      ],
      honorableMentionLabel: '  Revelação  ',
    });
    const by = (c: string) => config.find((x) => x.category === c)!;
    expect(by('TOP_ASSISTS').enabled).toBe(false);
    expect(by('WINGERS')).toMatchObject({ enabled: true, picks: 3 });
    expect(by('HONORABLE_MENTION')).toMatchObject({ enabled: true, label: 'Revelação' });
    expect(by('TOP_SCORER')).toMatchObject({ enabled: true, picks: 1 });
  });

  it('as vagas só mudam nas categorias da votação', () => {
    const config = applyAwardsConfig(defaultAwardsConfig(), {
      categories: [{ category: 'TOP_SCORER', picks: 3 }],
    });
    expect(config.find((c) => c.category === 'TOP_SCORER')?.picks).toBe(1);
  });
});

describe('validateAwardsConfig', () => {
  const valid = () => defaultAwardsConfig();
  const deadline = at(7 * DAY);

  it('V8: o padrão com prazo de 7 dias é válido', () => {
    expect(validateAwardsConfig(valid(), { now, deadline })).toEqual([]);
  });

  it('V8: prazo no passado, a menos de 1 hora ou a mais de 30 dias é INVALID_DEADLINE', () => {
    for (const bad of [at(-HOUR), at(0), at(HOUR - 1), at(30 * DAY + 1)]) {
      expect(validateAwardsConfig(valid(), { now, deadline: bad })).toEqual(['INVALID_DEADLINE']);
    }
    for (const good of [at(HOUR), at(30 * DAY)]) {
      expect(validateAwardsConfig(valid(), { now, deadline: good })).toEqual([]);
    }
  });

  it('V8: prazo é opcional (editar sem mexer no prazo)', () => {
    expect(validateAwardsConfig(valid(), { now })).toEqual([]);
  });

  it('V8: escolhas fora de 1 a 3 é INVALID_PICKS', () => {
    for (const picks of [0, 4, -1, 1.5, Number.NaN]) {
      const config = applyAwardsConfig(valid(), { categories: [{ category: 'DEFENDERS', picks }] });
      expect(validateAwardsConfig(config, { now, deadline })).toEqual(['INVALID_PICKS']);
    }
  });

  it('V8: nome da menção vazio ou com mais de 24 letras é INVALID_LABEL', () => {
    for (const label of ['', '   ', 'x'.repeat(25)]) {
      const config = applyAwardsConfig(valid(), { honorableMentionLabel: label });
      expect(validateAwardsConfig(config, { now, deadline })).toEqual(['INVALID_LABEL']);
    }
    const ok = applyAwardsConfig(valid(), { honorableMentionLabel: 'x'.repeat(24) });
    expect(validateAwardsConfig(ok, { now, deadline })).toEqual([]);
  });

  it('V8: nenhuma categoria ligada é NO_CATEGORIES', () => {
    const config = valid().map((c) => ({ ...c, enabled: false }));
    expect(validateAwardsConfig(config, { now, deadline })).toEqual(['NO_CATEGORIES']);
  });

  it('V8: junta os problemas, sem repetir', () => {
    const config = applyAwardsConfig(
      valid().map((c) => ({ ...c, enabled: false })),
      {
        categories: [
          { category: 'DEFENDERS', picks: 9 },
          { category: 'WINGERS', picks: 0 },
        ],
      },
    );
    expect(validateAwardsConfig(config, { now, deadline: at(-1) })).toEqual([
      'INVALID_DEADLINE',
      'INVALID_PICKS',
      'NO_CATEGORIES',
    ]);
  });
});

describe('revealableCategories', () => {
  it('lista as ligadas ainda trancadas, na ordem de liberação', () => {
    const state = [
      { category: 'PLAYER_OF_THE_YEAR', enabled: true, revealed: false },
      { category: 'TOP_SCORER', enabled: true, revealed: true },
      { category: 'HONORABLE_MENTION', enabled: false, revealed: false },
      { category: 'BEST_RATING', enabled: true, revealed: false },
    ] as const;
    expect(revealableCategories(state)).toEqual(['BEST_RATING', 'PLAYER_OF_THE_YEAR']);
  });

  it('tudo liberado: nada a liberar', () => {
    expect(revealableCategories([{ category: 'TOP_SCORER', enabled: true, revealed: true }])).toEqual(
      [],
    );
  });
});
