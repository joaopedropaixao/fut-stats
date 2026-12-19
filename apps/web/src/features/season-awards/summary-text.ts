import type { SeasonAwardsSummary } from '@fut-stats/shared';

type Summary = NonNullable<SeasonAwardsSummary>;

export type SummaryContent = {
  /** Escrito na faixa do cabeçalho, ao lado do troféu. */
  status: string;
  body: string;
  /** A tecla amarela. */
  key: string;
};

/**
 * O que o card do Início diz em cada momento: votação aberta (VOTAR ou "Mudar voto"), encerrada (prêmios na
 * confraternização) e liberada. Quem não vota só acompanha.
 */
export function summaryContent(summary: Summary): SummaryContent {
  const season = `Temporada ${summary.seasonNumber}`;
  if (summary.status === 'REVEALED') {
    return {
      status: 'Premiação liberada',
      body: `O admin liberou a premiação dos melhores do ano. Veja quem levou na ${season}.`,
      key: 'Ver premiação',
    };
  }
  if (summary.status === 'CLOSED') {
    return {
      status: 'Votação encerrada',
      body: 'Os prêmios ficam guardados até a confraternização.',
      key: 'Ver premiação',
    };
  }
  return {
    status: 'Votação aberta',
    body: `Escolha os melhores da ${season}. Os prêmios só aparecem na confraternização.`,
    key: !summary.me.canVote ? 'Ver votação' : summary.me.voted ? 'Mudar voto' : 'Votar',
  };
}
