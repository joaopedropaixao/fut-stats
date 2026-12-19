import type { SeasonAwardsSummary } from '@fut-stats/shared';
import { useEffect, useState } from 'react';
import { Badge } from '../../components/ui/badge';
import { Icon } from '../../components/ui/icons';
import { PixelText } from '../../components/ui/pixel-text';
import { formatRoundWhen } from '../../lib/round-format';
import { Meter } from '../voting/meter';
import { RouteButton } from '../rounds/route-button';
import { AwardsFrame } from './awards-frame';
import { awardsClosesInLabel } from './deadline-label';
import { useSeasonAwardsCurrent } from './queries';
import { summaryContent } from './summary-text';

type Summary = NonNullable<SeasonAwardsSummary>;

/**
 * O card dos melhores do ano no Início: votação aberta (prazo, quantos votaram e a tecla VOTAR ou "Mudar voto"),
 * votação encerrada e premiação liberada. Carrega sozinho; sem premiação em andamento (ou com erro), o início segue
 * sem o card.
 */
export function SeasonAwardsCard({ groupId }: { groupId: string }) {
  const current = useSeasonAwardsCurrent(groupId);
  if (!current.data) return null;
  return <SummaryCard summary={current.data} />;
}

/** Quanto falta para o prazo (ms), recontado a cada minuto. */
function useRemaining(deadline: string): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return Date.parse(deadline) - now;
}

export function SummaryCard({ summary }: { summary: Summary }) {
  const content = summaryContent(summary);
  const remaining = useRemaining(summary.deadline);
  const voting = summary.status === 'VOTING';
  const to =
    voting && summary.me.canVote
      ? `/premiacao/${summary.season}/votar`
      : `/premiacao/${summary.season}`;
  return (
    <AwardsFrame
      label="Melhores do ano"
      title="Melhores do ano"
      aside={
        voting && remaining > 0 ? (
          <Badge variant="deadline" label={awardsClosesInLabel(remaining)} neutralIcon />
        ) : undefined
      }
    >
      <PixelText wrap className="text-gold">
        {`${content.status} · Temporada ${summary.seasonNumber}`}
      </PixelText>
      <p className="text-sm text-text-muted">{content.body}</p>
      {voting && (
        <>
          <PixelText wrap className="text-text-muted">
            {`Até ${formatRoundWhen(summary.deadline)}`}
          </PixelText>
          <Meter voted={summary.progress.voted} total={summary.progress.total} tone="gold" />
          {summary.me.voted && (
            <span className="inline-flex items-center gap-2 text-text">
              <Icon name="check" size={18} strokeWidth={3} />
              <PixelText>Você já votou</PixelText>
            </span>
          )}
        </>
      )}
      <RouteButton to={to} label={content.key} block />
    </AwardsFrame>
  );
}
