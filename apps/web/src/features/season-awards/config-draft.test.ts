import { describe, expect, it } from 'vitest';
import {
  hasUpdate,
  initDraft,
  suggestedDeadline,
  toOpenInput,
  toUpdateInput,
  type ConfigDraft,
} from './config-draft';
import { config } from './fixtures';

const NOW = new Date(2026, 11, 20, 10, 15);

const draft = (change: (d: ConfigDraft) => void, deadline: string | null = null) => {
  const d = initDraft(config(), deadline, NOW);
  change(d);
  return d;
};

describe('prazo sugerido (V23)', () => {
  it('7 dias a partir de agora, às 23h59', () => {
    expect(suggestedDeadline(NOW)).toEqual(new Date(2026, 11, 27, 23, 59));
  });

  it('o rascunho parte do prazo da votação, ou da sugestão antes de abrir', () => {
    expect(initDraft(config(), null, NOW).deadline).toEqual(new Date(2026, 11, 27, 23, 59));
    expect(initDraft(config(), '2027-01-09T02:59:00.000Z', NOW).deadline.toISOString()).toBe(
      '2027-01-09T02:59:00.000Z',
    );
  });
});

describe('abrir a votação', () => {
  it('sem mexer, manda só o prazo (o resto fica no padrão)', () => {
    const input = toOpenInput(
      config(),
      draft(() => {}),
    );
    expect(input.categories).toEqual([]);
    expect(input.deadline).toBe(new Date(2026, 11, 27, 23, 59).toISOString());
  });

  it('manda só o que mudou: desligar um dos números, vagas e ligar um prêmio da votação', () => {
    const input = toOpenInput(
      config(),
      draft((d) => {
        d.entries.TOP_SCORER = { enabled: false, picks: 1 };
        d.entries.DEFENDERS = { enabled: true, picks: 3 };
        d.entries.FORWARD = { enabled: true, picks: 1 };
      }),
    );
    expect(input.categories).toEqual([
      { category: 'TOP_SCORER', enabled: false },
      { category: 'DEFENDERS', picks: 3 },
      { category: 'FORWARD', enabled: true },
    ]);
  });

  it('vagas só valem nas da votação', () => {
    const input = toOpenInput(
      config(),
      draft((d) => {
        d.entries.TOP_SCORER = { enabled: true, picks: 3 };
      }),
    );
    expect(input.categories).toEqual([]);
  });
});

describe('ajustar com a votação aberta', () => {
  const base = '2027-01-09T02:59:00.000Z';

  it('sem mudança, não há o que enviar', () => {
    const input = toUpdateInput(
      config(),
      base,
      draft(() => {}, base),
      false,
    );
    expect(hasUpdate(input)).toBe(false);
  });

  it('adiar o prazo manda só o prazo', () => {
    const input = toUpdateInput(
      config(),
      base,
      draft((d) => {
        d.deadline = new Date('2027-01-10T02:59:00.000Z');
      }, base),
      false,
    );
    expect(input).toEqual({ deadline: '2027-01-10T02:59:00.000Z' });
  });

  it('com cédula enviada, as categorias da votação ficam de fora e as dos números seguem', () => {
    const input = toUpdateInput(
      config(),
      base,
      draft((d) => {
        d.entries.TOP_SCORER = { enabled: false, picks: 1 };
        d.entries.GOALKEEPER = { enabled: false, picks: 1 };
        d.entries.DEFENDERS = { enabled: true, picks: 3 };
      }, base),
      true,
    );
    expect(input).toEqual({ categories: [{ category: 'TOP_SCORER', enabled: false }] });
  });
});
