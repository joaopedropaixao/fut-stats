import { TIER_LABELS } from './tier';
import type { PackCard } from './deck';
import { formatRating } from '../../lib/rating-format';

const tierWord = (card: PackCard) => TIER_LABELS[card.tier].toLowerCase();

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** O que a carta do Craque diz além da nota: gols, assistências e a frase de impacto. */
function craqueExtras(card: PackCard): string {
  if (card.phrase === null) return '';
  const { goals, assists } = card.player;
  return `, ${count(goals, 'gol', 'gols')}, ${count(assists, 'assistência', 'assistências')}. ${card.phrase}`;
}

/** O que o leitor de tela anuncia quando a carta é revelada. */
export function cardAnnouncement(card: PackCard, roundNumber: number): string {
  const score = formatRating(card.score);
  const nickname = card.player.nickname;
  if (card.kind === 'craque') {
    return card.you
      ? `Você é o craque da rodada ${roundNumber}: nota ${score}, ${tierWord(card)}${craqueExtras(card)}`
      : `Craque da rodada ${roundNumber}: ${nickname}, nota ${score}, ${tierWord(card)}${craqueExtras(card)}`;
  }
  if (card.kind === 'flop') {
    const joke = card.phrase !== null ? `. ${card.phrase}` : '';
    return card.you
      ? `Perna de pau: você, nota ${score}, ${tierWord(card)}${joke}`
      : `Perna de pau: ${nickname}, nota ${score}, ${tierWord(card)}${joke}`;
  }
  const rank = card.rank !== null ? `, ${card.rank}º na rodada` : '';
  return `Sua carta: nota ${score}, ${tierWord(card)}${rank}`;
}

/** O texto que acompanha a imagem no Compartilhar: o do Craque ou o da sua carta. */
export function shareText(card: PackCard, roundNumber: number): string {
  const score = formatRating(card.score);
  return card.kind === 'mine'
    ? `Minha nota na rodada ${roundNumber}: ${score} (${tierWord(card)})`
    : `Craque da rodada ${roundNumber}: ${card.player.nickname}, nota ${score}`;
}

/** Nome do arquivo da imagem compartilhada. */
export function shareFileName(card: PackCard, roundNumber: number): string {
  return `fut-stats-rodada-${roundNumber}-${card.kind === 'mine' ? 'minha-carta' : 'craque'}.png`;
}

/**
 * O que o leitor de tela ouve num quadro de carta. O Craque só é anunciado quando o rosto aparece (no começo do
 * walkout ele ainda é um mistério); o Perna de Pau e a sua carta, ao aparecer.
 */
export function frameAnnouncement(card: PackCard, faceShown: boolean, roundNumber: number): string {
  if (card.kind === 'craque' && !faceShown) return '';
  return cardAnnouncement(card, roundNumber);
}

/** A tecla da página do resultado que abre a abertura outra vez: no período do Natal o pacote é um presente. */
export function openAgainLabel(gift: boolean): string {
  return gift ? 'Abrir o presente de novo' : 'Abrir o pacote de novo';
}

/** O texto do esqueleto enquanto o pedaço da abertura chega. */
export function preparingLabel(gift: boolean): string {
  return gift ? 'Preparando o presente' : 'Preparando o pacote';
}

/** O nome da seção da abertura para leitor de tela. */
export function packSectionLabel(gift: boolean, roundNumber: number): string {
  return `${gift ? 'Presente' : 'Pacote'} da rodada ${roundNumber}`;
}

/** O título do fim da abertura, em cima das cartas. */
export function cardsHeading(gift: boolean): string {
  return gift ? 'Cartas do presente' : 'Cartas do pacote';
}

/**
 * A escala dos dígitos do número da rodada na etiqueta do presente: a etiqueta tem 128 px de miolo; "RODADA" ocupa 82, então
 * até 2 dígitos cabem na escala 2 (14 px cada) e de 3 em diante, na escala 1 (7 px cada, até "RODADA 999").
 */
export function giftLabelDigitScale(number: number): 1 | 2 {
  return String(number).length <= 2 ? 2 : 1;
}
