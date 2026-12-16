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
