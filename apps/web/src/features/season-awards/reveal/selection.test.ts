import type { SeasonAwardResult } from '@fut-stats/shared';
import { describe, expect, it } from 'vitest';
import { award, winner } from './fixtures';
import {
  entryTime,
  photoCaption,
  photoRows,
  positionAnnouncement,
  positions,
  selectionNext,
  startState,
  type SelectionEvent,
  type SelectionState,
} from './selection';

const w = (name: string, votes = 5) => winner(name, { votes });
const team: SeasonAwardResult[] = [
  award('FORWARD', { winners: [w('Nico')] }),
  award('GOALKEEPER', { winners: [w('Paredão')] }),
  award('DEFENDERS', { picks: 2, winners: [w('Rafa', 8), w('Wallington', 6)] }),
  award('WINGERS', { picks: 2, winners: [w('Jota'), w('Felipinho')] }),
  award('MIDFIELDER', { winners: [w('Diegão')] }),
];

describe('posições', () => {
  it('saem do goleiro ao atacante; a vaga de 2 revela um depois do outro', () => {
    const list = positions(team);
    expect(list.map((p) => p.tag)).toEqual(['GOL', 'ZAG', 'ALA', 'MEI', 'ATA']);
    expect(list[1]!.turn).toBe('Vez: Zagueiros (2)');
    expect(list[1]!.entries.map((e) => e.winners.map((x) => x.nickname))).toEqual([
      ['Rafa'],
      ['Wallington'],
    ]);
    expect(positionAnnouncement(list[1]!)).toBe('Zagueiros: Rafa e Wallington');
  });

  it('S8: posição desligada não tem vaga', () => {
    expect(positions([team[1]!]).map((p) => p.tag)).toEqual(['GOL']);
    expect(positions([award('TOP_SCORER')])).toEqual([]);
  });

  it('S13: empate entra junto; quem está acima entra sozinho', () => {
    const [p] = positions([
      award('DEFENDERS', { picks: 2, winners: [w('A', 8), w('B', 4), w('C', 4)] }),
    ]);
    expect(p!.tie).toBe(true);
    expect(p!.entries.map((e) => e.winners.map((x) => x.nickname))).toEqual([['A'], ['B', 'C']]);
    expect(p!.slots.map((s) => s.map((x) => x.nickname))).toEqual([['A'], ['B', 'C']]);
  });

  it('S13: na foto os empatados não se separam e a legenda diz o empate', () => {
    const rows = photoRows(
      positions([
        award('WINGERS', { picks: 2, winners: [w('Felipinho', 4), w('Vini', 4), w('Jota', 4)] }),
        award('FORWARD', { winners: [w('Nico')] }),
      ]),
    );
    expect(rows.front.map((g) => g.winners.map((x) => x.nickname))).toEqual([
      ['Felipinho', 'Vini', 'Jota'],
      ['Nico'],
    ]);
    expect(photoCaption(rows)).toEqual([
      'Agachados: Felipinho, Vini e Jota (empate nas alas); Nico',
    ]);
  });

  it('S13: na foto e na legenda, quem venceu sozinho fica fora do bloco do empate', () => {
    const rows = photoRows(
      positions([
        award('DEFENDERS', { picks: 2, winners: [w('Rafa', 7), w('Dedé', 5), w('Guga', 5)] }),
      ]),
    );
    expect(rows.back.map((g) => [g.winners.map((x) => x.nickname), g.tie])).toEqual([
      [['Rafa'], null],
      [['Dedé', 'Guga'], 'na zaga'],
    ]);
    expect(photoCaption(rows)).toEqual(['Em pé: Rafa; Dedé e Guga (empate na zaga)']);
  });

  it('S13: três empatados em duas vagas entram de uma vez', () => {
    const [p] = positions([
      award('WINGERS', { picks: 2, winners: [w('A', 4), w('B', 4), w('C', 4)] }),
    ]);
    expect(p!.entries).toHaveLength(1);
    expect(p!.slots.map((s) => s.length)).toEqual([2, 1]);
  });

  it('S13: sem votos é curto, sem walkout, e fica fora da foto', () => {
    const list = positions([award('FORWARD', { winners: [] }), team[1]!]);
    expect(list[1]!.entries).toEqual([{ winners: [], slots: [0] }]);
    expect(entryTime(list[1]!.entries[0]!)).toBeLessThan(entryTime(list[0]!.entries[0]!));
    expect(positionAnnouncement(list[1]!)).toBe('Atacante: sem votos');
    expect(photoRows(list).front).toEqual([]);
    expect(photoCaption(photoRows(list))).toEqual(['Em pé: Paredão']);
  });
});

describe('foto do time (S14)', () => {
  it('em pé goleiro, zagueiros e meio; agachados alas e atacante', () => {
    expect(photoCaption(photoRows(positions(team)))).toEqual([
      'Em pé: Rafa, Paredão, Diegão, Wallington',
      'Agachados: Jota, Nico, Felipinho',
    ]);
  });
});

describe('estado da Seleção (S2, S12)', () => {
  const entries = [1, 2];
  const run = (
    events: SelectionEvent[],
    from: SelectionState = startState(false),
    reduced = false,
  ) => events.reduce((s, e) => selectionNext(s, e, entries, reduced), from);

  it('cada toque revela uma posição; a vaga de 2 roda os dois com um toque só', () => {
    expect(run(['open'])).toMatchObject({ done: 0, entry: 0 });
    expect(run(['open', 'entryEnd'])).toMatchObject({ done: 1, entry: null });
    expect(run(['open', 'entryEnd', 'open', 'entryEnd'])).toMatchObject({ done: 1, entry: 1 });
    const all = run(['open', 'entryEnd', 'open', 'entryEnd', 'entryEnd']);
    expect(all).toMatchObject({ done: 2, entry: null, phase: 'field' });
    expect(run(['photo'], all)).toMatchObject({ phase: 'photo', instant: false });
  });

  it('toque repetido durante o walkout não abre a posição seguinte', () => {
    expect(run(['open', 'open'])).toMatchObject({ done: 0, entry: 0 });
  });

  it('Pular vai à foto a qualquer momento; toque e Enter só com algo rodando', () => {
    for (const e of ['skip', 'tap', 'key'] as const) {
      expect(run(['open', e])).toMatchObject({ phase: 'photo', instant: true });
    }
    expect(run(['tap'])).toEqual(startState(false));
    expect(run(['key'])).toEqual(startState(false));
    expect(run(['skip'])).toMatchObject({ phase: 'photo', done: 2 });
    const rolling = run(['open', 'entryEnd', 'open', 'entryEnd', 'entryEnd', 'photo']);
    expect(run(['tap'], rolling)).toMatchObject({ instant: true });
  });

  it('reduzir movimento: o toque põe direto na vaga e a foto vem pronta', () => {
    const all = run(['open', 'open'], startState(false), true);
    expect(all).toMatchObject({ done: 2, entry: null });
    expect(run(['photo'], all, true)).toMatchObject({ phase: 'photo', instant: true });
  });

  it('reabrir começa na foto pronta', () => {
    expect(startState(true)).toMatchObject({ phase: 'photo', instant: true });
  });
});
