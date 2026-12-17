/** Até este total de votos o medidor tem uma casa por voto; acima disso vira uma barra única em degraus. */
export const VOTES_METER_MAX_CELLS = 20;

/** "7 de 12 votos" (1 de 1 voto no singular): a contagem do Craque na placa e no Histórico. */
export function votesText(votes: number, voted: number): string {
  return `${votes} de ${voted} ${voted === 1 ? 'voto' : 'votos'}`;
}

/** A leitura da placa para leitor de tela: "7 de 12 votos de Craque". */
export function votesLabel(votes: number, voted: number): string {
  return `${votesText(votes, voted)} de Craque`;
}
