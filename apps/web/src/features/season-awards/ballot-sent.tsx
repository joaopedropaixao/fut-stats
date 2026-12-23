import type { SeasonAwardsView } from '@fut-stats/shared';
import { Button } from '../../components/ui/button';
import { FaceDisc } from '../../components/ui/avatar';
import { FitName } from '../../components/ui/fit-name';
import { PixelText } from '../../components/ui/pixel-text';
import { formatDeadlineAt } from '../voting/deadline';
import { AwardsFrame } from './awards-frame';
import { sentSummary } from './sent-summary';

/**
 * "VOTO ENVIADO!": o resumo do que a pessoa escolheu e "Mudar meu voto" (vale até o fim do prazo). Ninguém vê em
 * quem ela votou, nem o admin.
 */
export function BallotSent({ view, onChange }: { view: SeasonAwardsView; onChange: () => void }) {
  return (
    <AwardsFrame label="Voto enviado" title="Voto enviado!">
      <p className="text-sm text-text-muted">
        Ninguém vê em quem você votou.
        {view.deadline
          ? ` Dá para mudar até ${formatDeadlineAt(view.deadline)}.`
          : ' Dá para mudar até o fim do prazo.'}
      </p>
      <ul className="flex flex-col">
        {sentSummary(view).map((row, i) => (
          <li
            key={row.category}
            className={
              i > 0
                ? 'flex flex-col gap-2 py-3 shadow-[inset_0_2px_0_0_var(--color-border)]'
                : 'flex flex-col gap-2 pb-3'
            }
          >
            <PixelText wrap className="text-text-muted">
              {row.label}
            </PixelText>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {row.picked.map((candidate) => (
                <span
                  key={candidate.membershipId}
                  className="flex min-h-10 w-full min-w-0 items-center gap-2.5 min-[400px]:w-[calc(50%-8px)]"
                >
                  <FaceDisc avatar={candidate.avatar} team={null} size={32} className="shrink-0" />
                  <FitName className="flex-1">{candidate.nickname}</FitName>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Button
        variant="outline"
        size={52}
        icon="pencil"
        label="Mudar meu voto"
        block
        onClick={onChange}
      />
    </AwardsFrame>
  );
}
