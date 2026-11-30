import type { RoundDetail } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { AlertBand, AlertFrame, AlertTitle } from '../../components/ui/alert-frame';
import { Icon } from '../../components/ui/icons';
import { PixelDigits } from '../../components/ui/pixel-digits';
import { PixelText } from '../../components/ui/pixel-text';
import { MemberAvatar } from './member-avatar';
import { MyPresence } from './my-presence';
import { PresenceTally } from './presence-tally';
import { RoundWhen } from './round-when';
import { usePresence } from './use-presence';

/** Quantos rostos cabem numa fileira em 320 px, sem se sobrepor (o resto vira "+N"). */
const FACES = 4;

type Going = RoundDetail['attendance']['confirmed'];

/**
 * Presença aberta, o card grande: grande momento verde (moldura, faixa do cabeçalho e ícone em `--color-success`,
 * sombra dura, entrada em degraus) com a data e o local, Confirmar / Ausência (os mesmos do detalhe da rodada, sem tecla amarela), a
 * contagem e a fileira de rostos de quem vai, que leva ao detalhe da rodada.
 */
export function PresenceCard({ groupId, round }: { groupId: string; round: RoundDetail }) {
  const presence = usePresence(groupId, round);
  const going = round.attendance.confirmed;
  const keepers = going.filter((m) => m.isHiredGoalkeeper);
  const players = going.filter((m) => !m.isHiredGoalkeeper);
  const set = (confirmed: boolean) => presence.setAttendance(round.myMembershipId, confirmed);

  return (
    <>
      <AlertFrame tone="PRESENCE" label="Presença aberta">
        <AlertBand tone="PRESENCE">
          <AlertTitle tone="PRESENCE" icon="check">
            Presença aberta
          </AlertTitle>
        </AlertBand>
        <div
          className="flex flex-col gap-5 p-4"
          style={{ '--moment-delay': '120ms' } as CSSProperties}
        >
          <div className="animate-row-in flex flex-col gap-5">
            <RoundWhen
              number={round.number}
              scheduledAt={round.scheduledAt}
              location={round.location}
              numberClassName="text-[#86efac]"
            />
          </div>
          <div className="animate-row-in [--moment-delay:180ms]">
            <MyPresence round={round} onChange={set} calm />
          </div>
          <div className="animate-row-in flex flex-col gap-4 shadow-[inset_0_2px_0_0_var(--color-border)] pt-4 [--moment-delay:240ms]">
            <PresenceTally round={round} />
            <Link
              to={`/rodadas/${round.id}`}
              aria-label={`Quem vai: ${going.length === 0 ? 'ninguém confirmou' : `${count(players.length, 'jogador', 'jogadores')} e ${count(keepers.length, 'goleiro', 'goleiros')}`}. Ver a rodada`}
              className="flex min-h-12 items-center gap-3 bg-surface px-3 py-2 shadow-card active:bg-highlight"
            >
              {going.length === 0 ? (
                <PixelText wrap className="min-w-0 flex-1 text-text-muted">
                  Ninguém confirmou ainda
                </PixelText>
              ) : (
                <span className="flex min-w-0 flex-1 flex-col gap-3">
                  <FacesRow label="JOGADORES" members={players} />
                  <FacesRow label="GOLEIROS" members={keepers} emptyText="Nenhum ainda" />
                </span>
              )}
              <Icon name="chevronRight" size={20} className="text-text-muted" />
            </Link>
          </div>
        </div>
      </AlertFrame>
      {presence.notice}
    </>
  );
}

function count(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/**
 * Uma fileira do card: o rótulo com a contagem e os rostos lado a lado, sem sobreposição (o "G" do goleiro fica
 * pendurado no canto do rosto e nada o cobre). Passou de `FACES`, o resto vira "+N". Sem ninguém: `emptyText`.
 */
function FacesRow({
  label,
  members,
  emptyText,
}: {
  label: string;
  members: Going;
  emptyText?: string;
}) {
  const shown = members.slice(0, FACES);
  const more = members.length - shown.length;
  return (
    <span className="flex flex-col gap-2">
      <PixelText className="text-text-muted">{`${label} ${members.length}`}</PixelText>
      <span className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-2 pr-2 pb-2">
        {members.length === 0 && emptyText && (
          <PixelText className="text-text-muted">{emptyText}</PixelText>
        )}
        {shown.map((m) => (
          <MemberAvatar
            key={m.membershipId}
            nickname={m.nickname}
            avatar={m.avatar}
            goalkeeper={m.isHiredGoalkeeper}
            size={32}
          />
        ))}
        {more > 0 && (
          <span
            role="img"
            aria-label={`mais ${more}`}
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-surface-3 px-2 shadow-card"
          >
            <PixelDigits value={`+${more}`} scale={2} decorative />
          </span>
        )}
      </span>
    </span>
  );
}
