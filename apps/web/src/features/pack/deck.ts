import {
  cardTier,
  roundHasPack,
  type CardTier,
  type ResultPlayer,
  type RoundResult,
} from '@fut-stats/shared';
import { craqueXmasPhrase, flopPhrase, flopXmasPhrase, impactPhrase } from './impact-phrase';

export type PackCardKind = 'craque' | 'flop' | 'mine';

/** Uma carta do pacote: quem é, a nota (sempre existe) e a faixa pela nota (`cardTier`, regra do domain). */
export type PackCard = {
  kind: PackCardKind;
  player: ResultPlayer;
  score: number;
  tier: CardTier;
  /** A carta é de quem está vendo: ganha o selo "VOCÊ" (e, sendo o Craque, o grande momento dobrado). */
  you: boolean;
  /** Posição na rodada pela nota (só a sua carta mostra). */
  rank: number | null;
  /**
   * A frase da carta: a de impacto do Craque (pelos gols e assistências e pela vitória) e a piada do Perna de Pau
   * (estável pela rodada e pelo jogador). A sua carta não tem frase.
   */
  phrase: string | null;
};

function phraseFor(
  kind: PackCardKind,
  player: ResultPlayer,
  result: RoundResult,
  christmas: boolean,
): string | null {
  if (kind === 'craque') {
    return christmas
      ? craqueXmasPhrase(result.roundId, player.membershipId)
      : impactPhrase(player, { won: result.winner === player.team });
  }
  if (kind === 'flop') {
    return (christmas ? flopXmasPhrase : flopPhrase)(result.roundId, player.membershipId);
  }
  return null;
}

function card(
  kind: PackCardKind,
  player: ResultPlayer,
  result: RoundResult,
  christmas: boolean,
): PackCard | null {
  if (player.score === null) return null;
  const myId = result.me.membershipId;
  return {
    kind,
    player,
    score: player.score,
    tier: cardTier(player.score),
    you: player.membershipId === myId,
    rank: player.rank,
    phrase: phraseFor(kind, player, result, christmas),
  };
}

/**
 * As cartas do pacote, na ordem do momento: o Craque (os dois, num empate), o Perna de Pau e a sua carta.
 * Quem não jogou fica com duas. Se o Craque (ou o Perna de Pau) é você, a sua carta não repete. Sem Craque (ninguém
 * votou), o pacote não existe: lista vazia. No Natal (`christmas`), as frases são as do "bom menino" e do "Estraga-Natal"
 * (o resto do deck é o mesmo).
 */
export function buildDeck(
  result: RoundResult,
  { christmas = false }: { christmas?: boolean } = {},
): PackCard[] {
  if (!hasPack(result)) return [];
  const myId = result.me.membershipId;
  const craques = result.mvps.flatMap((p) => card('craque', p, result, christmas) ?? []);
  const flops = result.flops.flatMap((p) => card('flop', p, result, christmas) ?? []);
  const deck = [...craques, ...flops];
  const mine = result.me.played ? result.players.find((p) => p.membershipId === myId) : undefined;
  if (mine && !deck.some((c) => c.you)) {
    const mineCard = card('mine', mine, result, christmas);
    if (mineCard) deck.push(mineCard);
  }
  return deck;
}

/** O pacote existe se há Craque com nota: a regra do domain (`roundHasPack`), a mesma do aviso do Feed. */
export function hasPack(result: RoundResult): boolean {
  return roundHasPack(result.mvps.map((player) => ({ isMvp: true, score: player.score })));
}
