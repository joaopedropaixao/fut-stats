import type { AwardsCandidate, SeasonAwardsView } from '@fut-stats/shared';

type Summary = { category: string; label: string; picked: AwardsCandidate[] };

/** O voto enviado, categoria por categoria, com o rosto e o apelido de quem recebeu. */
export function sentSummary(view: SeasonAwardsView): Summary[] {
  const mine = view.me.picks ?? [];
  return view.ballot.map((category) => {
    const ids = mine.find((p) => p.category === category.category)?.candidateIds ?? [];
    return {
      category: category.category,
      label: category.label,
      picked: ids
        .map((id) => category.candidates.find((c) => c.membershipId === id))
        .filter((c): c is AwardsCandidate => c !== undefined),
    };
  });
}
