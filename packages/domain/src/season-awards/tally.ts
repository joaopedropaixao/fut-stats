import type { SeasonAwardVoteCategory } from './categories';

/** Média e jogos do candidato na temporada: o desempate da apuração. */
export type AwardsTiebreak = ReadonlyMap<string, { average: number | null; games: number }>;

export interface AwardsTallyBallot {
  voterId: string;
  picks: readonly { category: string; candidateIds: readonly string[] }[];
}

export interface AwardsTallyCategory {
  category: SeasonAwardVoteCategory;
  picks: number;
}

export interface AwardsTallyWinner {
  candidateId: string;
  votes: number;
}

export interface AwardsTallyResult {
  category: SeasonAwardVoteCategory;
  picks: number;
  /** Quem levou (todos "rank 1"), do mais votado ao menos; vazio = sem vencedor (sem voto). */
  winners: AwardsTallyWinner[];
}

/**
 * Apura as categorias da votação. Mais votos vence; as vagas são `picks` por categoria. Empate (inclusive na
 * fronteira das vagas): 1) maior média da temporada (`null` por último); 2) mais jogos na temporada; 3) persistindo,
 * dividem (todos os empatados entram). Quem não teve voto não ganha; categoria sem voto fica sem vencedor.
 * Só entram as categorias de `config`; o mesmo candidato repetido na mesma cédula conta uma vez.
 */
export function tallySeasonAwards(
  ballots: readonly AwardsTallyBallot[],
  config: readonly AwardsTallyCategory[],
  tiebreak: AwardsTiebreak,
): AwardsTallyResult[] {
  return config.map(({ category, picks }) => {
    const votes = new Map<string, number>();
    for (const ballot of ballots) {
      for (const pick of ballot.picks) {
        if (pick.category !== category) continue;
        for (const id of new Set(pick.candidateIds)) votes.set(id, (votes.get(id) ?? 0) + 1);
      }
    }
    const ordered = [...votes].map(([candidateId, count]) => ({ candidateId, votes: count }));
    const info = (id: string) => tiebreak.get(id) ?? { average: null, games: 0 };
    ordered.sort(
      (a, b) =>
        b.votes - a.votes ||
        compareAverage(info(a.candidateId).average, info(b.candidateId).average) ||
        info(b.candidateId).games - info(a.candidateId).games ||
        (a.candidateId < b.candidateId ? -1 : a.candidateId > b.candidateId ? 1 : 0),
    );

    // Grupos de totalmente empatados (votos, média e jogos): entram inteiros enquanto ainda houver vaga.
    const winners: AwardsTallyWinner[] = [];
    let start = 0;
    while (start < ordered.length && winners.length < picks) {
      let end = start + 1;
      while (end < ordered.length && tied(ordered[start]!, ordered[end]!, info)) end += 1;
      winners.push(...ordered.slice(start, end));
      start = end;
    }
    return { category, picks, winners };
  });
}

/** Maior média primeiro; `null` por último. */
function compareAverage(a: number | null, b: number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return b - a;
}

function tied(
  a: AwardsTallyWinner,
  b: AwardsTallyWinner,
  info: (id: string) => { average: number | null; games: number },
): boolean {
  const left = info(a.candidateId);
  const right = info(b.candidateId);
  return a.votes === b.votes && left.average === right.average && left.games === right.games;
}
