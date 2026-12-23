import type { SeasonAwardResult, SeasonAwardWinner } from '@fut-stats/shared';
import { joinNames, TEAM_ORDER, TEAM_TAGS, type TeamCategory } from './reveal-logic';

// A Seleção da temporada: vagas, o que cada toque revela, a foto do time e o estado da tela. Quem ganhou vem da API.

/** Um walkout: um vencedor, os empatados juntos ou, sem votos, a carta vazia. */
export type Entry = { winners: SeasonAwardWinner[]; slots: number[] };

export type Position = {
  category: TeamCategory;
  /** Nome curto da vaga ("ZAG"). */
  tag: string;
  title: string;
  /** "VEZ: ZAGUEIROS (2)". */
  turn: string;
  /** Ocupantes de cada vaga (vazia = camisa vazia). */
  slots: SeasonAwardWinner[][];
  tie: boolean;
  entries: Entry[];
};

const TITLES: Record<TeamCategory, readonly [string, string]> = {
  GOALKEEPER: ['Goleiro', 'Goleiros'],
  DEFENDERS: ['Zagueiro', 'Zagueiros'],
  WINGERS: ['Ala', 'Alas'],
  MIDFIELDER: ['Meio-campo', 'Meio-campo'],
  FORWARD: ['Atacante', 'Atacantes'],
};

function position(award: SeasonAwardResult, category: TeamCategory): Position {
  const winners = award.winners ?? [];
  const size = Math.max(1, award.picks);
  const tie = winners.length > size;
  // Empate: os que dividem o menor número de votos entram juntos; os de cima, um por um
  const least = Math.min(...winners.map((w) => w.votes ?? 0));
  const clear = tie ? winners.filter((w) => (w.votes ?? 0) > least) : winners;
  const tied = tie ? winners.filter((w) => (w.votes ?? 0) === least) : [];

  const slots: SeasonAwardWinner[][] = Array.from({ length: size }, () => []);
  const entries: Entry[] = clear.map((w, i) => {
    slots[i]!.push(w);
    return { winners: [w], slots: [i] };
  });
  if (tied.length > 0) {
    const first = Math.min(clear.length, size - 1);
    const where = tied.map((w, i) => {
      const slot = first + (i % (size - first));
      slots[slot]!.push(w);
      return slot;
    });
    entries.push({ winners: tied, slots: where });
  }
  if (entries.length === 0) entries.push({ winners: [], slots: [0] });

  const title = TITLES[category][size > 1 ? 1 : 0];
  return {
    category,
    tag: TEAM_TAGS[category],
    title,
    turn: `Vez: ${title}${size > 1 ? ` (${size})` : ''}`,
    slots,
    tie,
    entries,
  };
}

/** As posições ligadas, do goleiro ao atacante. */
export function positions(awards: readonly SeasonAwardResult[]): Position[] {
  return TEAM_ORDER.flatMap((category) => {
    const award = awards.find((a) => a.category === category);
    return award ? [position(award, category)] : [];
  });
}

export function positionAnnouncement(p: Position): string {
  const names = p.entries.flatMap((e) => e.winners.map((w) => w.nickname));
  return `${p.title}: ${names.length ? joinNames(names) : 'sem votos'}`;
}

/** Lugar das vagas no campo (1-2-3-1), em % da largura e da altura. */
const SPOTS: Record<TeamCategory, readonly (readonly (readonly [number, number])[])[]> = {
  GOALKEEPER: [
    [[50, 86]],
    [
      [36, 86],
      [64, 86],
    ],
    [
      [22, 86],
      [50, 86],
      [78, 86],
    ],
  ],
  DEFENDERS: [
    [[50, 66]],
    [
      [29, 66],
      [71, 66],
    ],
    [
      [20, 66],
      [50, 66],
      [80, 66],
    ],
  ],
  WINGERS: [
    [[17, 43]],
    [
      [17, 43],
      [83, 43],
    ],
    [
      [14, 40],
      [86, 40],
      [50, 33],
    ],
  ],
  MIDFIELDER: [
    [[50, 45]],
    [
      [39, 49],
      [61, 49],
    ],
    [
      [30, 51],
      [50, 51],
      [70, 51],
    ],
  ],
  FORWARD: [
    [[50, 20]],
    [
      [33, 20],
      [67, 20],
    ],
    [
      [22, 20],
      [50, 20],
      [78, 20],
    ],
  ],
};

export function spot(category: TeamCategory, size: number, index: number) {
  const row = SPOTS[category][Math.min(size, 3) - 1]!;
  const [x, y] = row[index % row.length]!;
  return { x, y };
}

/** Um lugar na foto: um jogador ou os empatados juntos (`tie` diz onde foi o empate: "nas alas"). */
export type PhotoGroup = { winners: SeasonAwardWinner[]; tie: string | null };
export type TeamPhoto = { back: PhotoGroup[]; front: PhotoGroup[] };

const TIE_WHERE: Record<TeamCategory, string> = {
  GOALKEEPER: 'no gol',
  DEFENDERS: 'na zaga',
  WINGERS: 'nas alas',
  MIDFIELDER: 'no meio',
  FORWARD: 'no ataque',
};

/** Walkout com mais de um é empate: os de cima entram sempre um por um. */
export const isTiedEntry = (entry: Entry | undefined) => (entry?.winners.length ?? 0) > 1;

/** Em pé, goleiro, meio e os zagueiros nas pontas; agachados, o atacante com os alas nas pontas. */
export function photoRows(list: readonly Position[]): TeamPhoto {
  const of = (category: TeamCategory): PhotoGroup[] => {
    const p = list.find((x) => x.category === category);
    if (!p) return [];
    if (!p.tie) return p.slots.flat().map((w) => ({ winners: [w], tie: null }));
    // Os empatados não se separam: um bloco só
    return p.entries.map((e) => ({
      winners: e.winners,
      tie: isTiedEntry(e) ? TIE_WHERE[category] : null,
    }));
  };
  const wrap = (ends: PhotoGroup[], middle: PhotoGroup[]) => {
    const half = Math.ceil(ends.length / 2);
    return [...ends.slice(0, half), ...middle, ...ends.slice(half)];
  };
  return {
    back: wrap(of('DEFENDERS'), [...of('GOALKEEPER'), ...of('MIDFIELDER')]),
    front: wrap(of('WINGERS'), of('FORWARD')),
  };
}

export const photoPlayers = (row: readonly PhotoGroup[]) => row.flatMap((g) => g.winners);

/** "EM PÉ: …" e "AGACHADOS: …" (a fila sem ninguém não sai); o empate vem marcado. */
export function photoCaption({ back, front }: TeamPhoto): string[] {
  const line = (label: string, row: PhotoGroup[]) => {
    if (row.length === 0) return [];
    const parts = row.map((g) => {
      const names = g.winners.map((w) => w.nickname);
      return g.tie ? `${joinNames(names)} (empate ${g.tie})` : names.join(', ');
    });
    // Com empate, ";" separa os blocos: a marca não pega quem veio antes
    return [`${label}: ${parts.join(row.some((g) => g.tie) ? '; ' : ', ')}`];
  };
  return [...line('Em pé', back), ...line('Agachados', front)];
}

// --- Estado da tela ---

export type SelectionState = {
  phase: 'field' | 'photo';
  /** Posições já reveladas. */
  done: number;
  /** O walkout em curso dentro da posição da vez (nulo: esperando o toque). */
  entry: number | null;
  /** A foto já no quadro final (pulou, reduzir movimento ou reabriu). */
  instant: boolean;
};

export type SelectionEvent =
  /** Toque na carta da vez. */
  | 'open'
  /** O walkout acabou. */
  | 'entryEnd'
  /** Todas reveladas: monta a foto. */
  | 'photo'
  | 'skip'
  /** Toque fora da carta, Enter ou Espaço. */
  | 'tap'
  | 'key';

export const startState = (reopened: boolean): SelectionState =>
  reopened
    ? { phase: 'photo', done: 0, entry: null, instant: true }
    : { phase: 'field', done: 0, entry: null, instant: false };

/** `entries` é o número de walkouts de cada posição. */
export function selectionNext(
  state: SelectionState,
  event: SelectionEvent,
  entries: readonly number[],
  reduced = false,
): SelectionState {
  const toPhoto: SelectionState = {
    phase: 'photo',
    done: entries.length,
    entry: null,
    instant: true,
  };
  switch (event) {
    case 'open':
      if (state.phase !== 'field' || state.entry !== null || state.done >= entries.length)
        return state;
      return reduced ? { ...state, done: state.done + 1 } : { ...state, entry: 0 };
    case 'entryEnd': {
      if (state.entry === null) return state;
      const next = state.entry + 1;
      return next < entries[state.done]!
        ? { ...state, entry: next }
        : { ...state, done: state.done + 1, entry: null };
    }
    case 'photo':
      return state.phase === 'field' && state.done === entries.length
        ? { ...toPhoto, instant: reduced }
        : state;
    case 'skip':
      return toPhoto;
    case 'tap':
    case 'key':
      // Só há o que pular com um walkout ou a foto rodando
      if (state.phase === 'photo') return state.instant ? state : toPhoto;
      return state.entry === null ? state : toPhoto;
  }
}

/** Quanto dura cada walkout; sem votos é curto. */
export const entryTime = (entry: Entry) => (entry.winners.length ? 6000 : 1800);
