import type { SeasonAwardsView } from '@fut-stats/shared';
import { useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/button';
import { FaceDisc } from '../../components/ui/avatar';
import { PixelText } from '../../components/ui/pixel-text';
import { Sheet } from '../../components/ui/sheet';
import { Meter } from '../voting/meter';
import { MOMENT_SHADOW } from './awards-frame';

type AdminPanelProps = {
  view: SeasonAwardsView;
  /** O que fica entre quem falta e o "Encerrar" (os ajustes). */
  children?: ReactNode;
  onClose: () => void;
  closing: boolean;
};

/**
 * O que só o admin vê com a votação aberta: "X de Y votaram", quem falta (o voto nunca aparece), os ajustes
 * (prazo, prêmios) e o "Encerrar votação" com confirmação. O bloco vem separado (rótulo ADMIN e um divisor) da
 * tecla de quem vota.
 */
export function AdminPanel({ view, children, onClose, closing }: AdminPanelProps) {
  const [confirming, setConfirming] = useState(false);
  const pending = view.pending ?? [];
  return (
    <section aria-label="Para o admin" className="animate-row-in mt-2 flex flex-col gap-4">
      <div aria-hidden className="flex items-center gap-3">
        <PixelText className="text-text-muted">Admin</PixelText>
        <span className="h-0.5 flex-1 bg-border" />
      </div>
      <div
        className="moment-frame animate-moment-in flex flex-col gap-3 bg-surface p-4"
        style={{ boxShadow: MOMENT_SHADOW }}
      >
        <Meter voted={view.progress.voted} total={view.progress.total} tone="gold" />
        {pending.length > 0 && (
          <>
            <PixelText
              as="h3"
              wrap
              className="pt-1"
            >{`Faltam votar · ${pending.length}`}</PixelText>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {pending.map((member) => (
                <li
                  key={member.membershipId}
                  className="flex min-h-10 max-w-full min-w-0 items-center gap-2.5"
                >
                  <FaceDisc avatar={member.avatar} team={null} size={32} className="shrink-0" />
                  {/* Apelido comprido quebra dentro da linha, inteiro: nunca sai da caixa */}
                  <PixelText wrap className="min-w-0 break-words">
                    {member.nickname}
                  </PixelText>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {children}
      {view.permissions.close && (
        <Button
          icon="lock"
          label="Encerrar votação"
          block
          loading={closing}
          onClick={() => setConfirming(true)}
        />
      )}
      {confirming && (
        <Sheet
          title="Encerrar votação?"
          onClose={() => setConfirming(false)}
          actions={(close) => (
            <>
              <Button
                variant="outline"
                size={52}
                label="Voltar"
                className="flex-1"
                onClick={close}
              />
              <Button
                size={52}
                label="Encerrar"
                className="flex-1"
                // Fecha na hora e deixa a chamada seguir (o erro, se vier, aparece no aviso da tela)
                onClick={() => {
                  onClose();
                  close();
                }}
              />
            </>
          )}
        >
          <CloseSummary voted={view.progress.voted} total={view.progress.total} />
        </Sheet>
      )}
    </section>
  );
}

/**
 * O texto da confirmação, como na votação da rodada: com gente sem votar, "Só X de Y votaram. Encerrar mesmo
 * assim?"; com todos, só informa. Em seguida, o que o encerramento faz.
 */
export function CloseSummary({ voted, total }: { voted: number; total: number }) {
  const everyone = voted >= total;
  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold text-text">
        {everyone
          ? total > 1
            ? `Todos os ${total} votaram.`
            : 'Todos votaram.'
          : `Só ${voted} de ${total} votaram. Encerrar mesmo assim?`}
      </p>
      <p>
        Os votos enviados até agora valem, e ninguém mais poderá votar. Os prêmios ficam guardados
        até a confraternização.
      </p>
    </div>
  );
}
