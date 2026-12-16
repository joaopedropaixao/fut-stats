/**
 * Edição de Natal: só visual. Do deploy até 6 jan 2027, 23h59m59s (Brasília), o app fica natalino e, depois, volta
 * sozinho, sem deploy. A conta é feita com o relógio do aparelho; é regra de visual (como o fundo), não de negócio,
 * por isso mora no front e não no domain. Sem data de início e sem interruptor.
 */

/** 6 jan 2027, 23h59m59,999s em Brasília (UTC-3). */
export const CHRISTMAS_END = new Date('2027-01-07T02:59:59.999Z');

export type ChristmasConfig = {
  /** O último instante da edição (vale até ele, inclusive). */
  end: Date;
};

/** Estamos no período do Natal? `now` vem de fora (o relógio do aparelho) e o fim é parâmetro, com padrão. */
export function isChristmasSeason(
  now: Date,
  config: ChristmasConfig = { end: CHRISTMAS_END },
): boolean {
  return now.getTime() <= config.end.getTime();
}

/**
 * O começo do resultado de Natal: 17 dez 2026, 00h00 de Brasília. Tudo o que é do resultado de uma rodada (o presente no
 * lugar do pacote, os textos de "presente", os selos, o duende, as frases de Natal e a imagem do Craque) só vale para
 * partida a partir daqui; resultado de partida anterior fica como sempre foi.
 */
export const CHRISTMAS_RESULTS_START = new Date('2026-12-17T03:00:00.000Z');

export type ChristmasResultConfig = {
  /** A primeira partida que ganha o resultado de Natal. */
  start: Date;
  /** O fim do período (o relógio precisa estar nele). */
  end: Date;
};

/**
 * O resultado desta rodada é de Natal? A **partida** (a data da rodada, não a do fechamento da votação) é a partir de
 * `start` **e** o relógio (`now`) ainda está no período. `matchDate` pode vir em texto ISO, como a API manda.
 */
export function isChristmasResult(
  matchDate: Date | string,
  now: Date,
  config: ChristmasResultConfig = { start: CHRISTMAS_RESULTS_START, end: CHRISTMAS_END },
): boolean {
  const match = new Date(matchDate).getTime();
  if (Number.isNaN(match)) return false;
  return match >= config.start.getTime() && isChristmasSeason(now, { end: config.end });
}

let atOpen: boolean | undefined;

/**
 * Se é Natal, com o relógio lido uma vez só, ao abrir o app: o tema não vira no meio da sessão e todo componente
 * concorda (fundo, gorro, faixa). Não é um hook de verdade (não assina nada), então vale em qualquer lugar.
 */
export function christmasAtOpen(): boolean {
  atOpen ??= isChristmasSeason(new Date());
  return atOpen;
}

/** Para os testes: esquece o relógio lido, para a próxima chamada ler de novo. */
export function resetChristmasClock(): void {
  atOpen = undefined;
}

/** `true` no período do Natal. Lê o relógio uma vez ao abrir; não vira o tema no meio da sessão. */
export function useChristmas(): boolean {
  return christmasAtOpen();
}
