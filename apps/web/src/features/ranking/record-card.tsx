import type { PlayerRecord, RankingPlayer } from '@fut-stats/shared';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { PixelDigits } from '../../components/ui/pixel-digits';
import { PixelText } from '../../components/ui/pixel-text';
import { cn } from '../../lib/cn';
import { YouTag } from '../lineup/you-tag';
import { MemberAvatar } from '../rounds/member-avatar';
import { Medal } from './medal';
import { Ordinal } from './ordinal';
import { PODIUM_TEXT, podiumLabel, podiumTier } from './podium';
import { RecordIcon } from './record-icons';
import {
  goalkeeperMinimumText,
  hiddenText,
  recordGroups,
  recordGroupUnitText,
  recordUnitText,
  recordValueText,
  RECORD_TITLES,
  visibleRows,
  type RecordGroup,
  type RecordRow,
} from './records-text';

type RecordCardProps = {
  record: PlayerRecord;
  players: readonly RankingPlayer[];
  myId: string;
  minGoalkeeperGames: number;
  /** A posição do cartão na coluna: escalona a entrada (só os primeiros, o resto aparece sem esperar). */
  index: number;
};

const STEP_MS = 60;
const STAGGERED_CARDS = 3;

/** O líder (posição 1; no empate, todos): ouro, rosto grande, número pixel grande e a coroa. */
function Leader({
  row,
  category,
  mine,
}: {
  row: RecordRow;
  category: PlayerRecord['category'];
  mine: boolean;
}) {
  const { entry, player } = row;
  return (
    <li
      style={{ '--moment-delay': '120ms' } as CSSProperties}
      className={cn(
        'animate-row-in bg-gold/10 shadow-[inset_0_0_0_3px_var(--color-gold-shadow)]',
        mine && 'bg-highlight',
      )}
    >
      <Link
        to={`/jogadores/${player.membershipId}`}
        state={{ fromRanking: true }}
        className="flex min-h-24 items-center gap-3 p-3 active:bg-highlight"
      >
        <MemberAvatar nickname={player.nickname} avatar={player.avatar} size={56} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          {mine && (
            <span className="flex">
              <YouTag />
            </span>
          )}
          <span className="sr-only">1º lugar, ouro</span>
          <span aria-hidden className="flex items-center gap-2">
            <Medal tier="gold" scale={2} />
            <PixelText>{player.nickname}</PixelText>
          </span>
          <span className="flex flex-wrap items-end gap-x-2 gap-y-1">
            <PixelDigits
              value={recordValueText(category, entry.value)}
              scale={5}
              className="text-gold"
            />
            <span className="pb-1 text-sm text-text-muted">
              {recordUnitText(category, entry.value, player)}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

/** 2º e 3º (com o empate): linha menor, com a posição, o rosto, o apelido e o número. */
function Runner({
  row,
  category,
  mine,
}: {
  row: RecordRow;
  category: PlayerRecord['category'];
  mine: boolean;
}) {
  const { entry, player } = row;
  const tier = podiumTier(entry.rank);
  const tone = tier ? PODIUM_TEXT[tier] : 'text-text-muted';
  return (
    <li
      className={cn(
        'shadow-[inset_0_2px_0_0_var(--color-border)]',
        mine && 'bg-highlight shadow-[inset_0_0_0_2px_var(--color-text)]',
      )}
    >
      <Link
        to={`/jogadores/${player.membershipId}`}
        state={{ fromRanking: true }}
        className="flex min-h-18 items-center gap-1.5 px-2.5 py-2 active:bg-highlight min-[360px]:gap-2.5 min-[360px]:px-3"
      >
        <span className="flex w-7 shrink-0 flex-col items-center gap-1">
          <span className="flex items-start gap-0.5">
            <PixelDigits
              value={entry.rank}
              scale={2}
              label={podiumLabel(entry.rank) ?? `${entry.rank}º`}
              className={tone}
            />
            <Ordinal scale={1} className={tone} />
          </span>
          {tier && <Medal tier={tier} scale={2} />}
        </span>
        <span className="inline-flex shrink-0 min-[360px]:hidden">
          <MemberAvatar nickname={player.nickname} avatar={player.avatar} size={32} />
        </span>
        <span className="hidden shrink-0 min-[360px]:inline-flex">
          <MemberAvatar nickname={player.nickname} avatar={player.avatar} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          {mine && (
            <span className="flex">
              <YouTag />
            </span>
          )}
          <PixelText>{player.nickname}</PixelText>
          <span className="text-sm text-text-muted">
            {recordUnitText(category, entry.value, player)}
          </span>
        </span>
        <PixelDigits
          value={recordValueText(category, entry.value)}
          scale={3}
          className="shrink-0 text-text"
        />
      </Link>
    </li>
  );
}

/** O "+N" de um empate maior que o número de rostos: o texto por extenso fica para o leitor de tela e o `title`. */
function MoreFaces({ hidden, className }: { hidden: readonly RecordRow[]; className?: string }) {
  return (
    <span
      role="img"
      aria-label={hiddenText(hidden)}
      title={hiddenText(hidden)}
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center bg-surface-3 shadow-[inset_0_0_0_2px_var(--color-border-strong)]',
        className,
      )}
    >
      <PixelText>{`+${hidden.length}`}</PixelText>
    </span>
  );
}

/**
 * O empate no 1º: um bloco de ouro só, com o número grande uma vez e os rostos lado a lado (até 5, depois "+N"), cada
 * um com o apelido embaixo. Cada rosto leva à figurinha. Quem está vendo leva o "VOCÊ".
 */
function LeaderGroup({
  group,
  category,
  myId,
}: {
  group: RecordGroup;
  category: PlayerRecord['category'];
  myId: string;
}) {
  const { shown, hidden } = visibleRows(group.rows, myId);
  const value = group.rows[0]!.entry.value;
  return (
    <li
      style={{ '--moment-delay': '120ms' } as CSSProperties}
      className="animate-row-in flex flex-col gap-3 bg-gold/10 p-3 shadow-[inset_0_0_0_3px_var(--color-gold-shadow)]"
    >
      <span className="sr-only">{`1º lugar, ouro, empate entre ${group.rows.length}`}</span>
      <span className="flex flex-wrap items-end gap-x-2 gap-y-1">
        <span aria-hidden className="flex items-center gap-2 self-center">
          <Medal tier="gold" scale={3} />
        </span>
        <PixelDigits value={recordValueText(category, value)} scale={5} className="text-gold" />
        <span className="pb-1 text-sm text-text-muted">
          {`${recordGroupUnitText(category, value)} · ${group.rows.length} empatados`}
        </span>
      </span>
      <ul className="flex flex-wrap gap-x-1.5 gap-y-2">
        {shown.map((row, i) => {
          const mine = row.player.membershipId === myId;
          return (
            <li
              key={row.player.membershipId}
              style={{ '--moment-delay': `${160 + i * 50}ms` } as CSSProperties}
              className={cn(
                'animate-row-in flex max-w-full min-w-0',
                mine && 'bg-highlight shadow-[inset_0_0_0_2px_var(--color-text)]',
              )}
            >
              <Link
                to={`/jogadores/${row.player.membershipId}`}
                state={{ fromRanking: true }}
                className="flex min-h-11 min-w-11 max-w-full flex-col items-center gap-1 p-1 active:bg-highlight"
              >
                <MemberAvatar nickname={row.player.nickname} avatar={row.player.avatar} size={40} />
                {mine && <YouTag />}
                <PixelText wrap className="text-center [overflow-wrap:anywhere]">
                  {row.player.nickname}
                </PixelText>
              </Link>
            </li>
          );
        })}
        {hidden.length > 0 && (
          <li className="flex items-start p-1">
            <MoreFaces hidden={hidden} />
          </li>
        )}
      </ul>
    </li>
  );
}

/**
 * O empate no 2º ou no 3º: uma linha só, com a posição, os rostos (até 5, depois "+N"), os apelidos em texto corrido
 * e o valor uma vez.
 */
function RunnerGroup({
  group,
  category,
  myId,
}: {
  group: RecordGroup;
  category: PlayerRecord['category'];
  myId: string;
}) {
  const { shown, hidden } = visibleRows(group.rows, myId);
  const value = group.rows[0]!.entry.value;
  const tier = podiumTier(group.rank);
  const tone = tier ? PODIUM_TEXT[tier] : 'text-text-muted';
  const mine = group.rows.some((r) => r.player.membershipId === myId);
  return (
    <li
      className={cn(
        'flex min-h-18 items-start gap-1.5 px-2.5 py-2 shadow-[inset_0_2px_0_0_var(--color-border)] min-[360px]:gap-2.5 min-[360px]:px-3',
        mine && 'bg-highlight shadow-[inset_0_0_0_2px_var(--color-text)]',
      )}
    >
      <span className="flex w-7 shrink-0 flex-col items-center gap-1 pt-1">
        <span className="flex items-start gap-0.5">
          <PixelDigits
            value={group.rank}
            scale={2}
            label={podiumLabel(group.rank) ?? `${group.rank}º`}
            className={tone}
          />
          <Ordinal scale={1} className={tone} />
        </span>
        {tier && <Medal tier={tier} scale={2} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <ul className="flex flex-wrap gap-0.5">
          {shown.map((row) => (
            <li key={row.player.membershipId} className="flex">
              <Link
                to={`/jogadores/${row.player.membershipId}`}
                state={{ fromRanking: true }}
                className="inline-flex size-11 items-center justify-center active:bg-highlight"
              >
                <MemberAvatar nickname={row.player.nickname} avatar={row.player.avatar} size={40} />
              </Link>
            </li>
          ))}
          {hidden.length > 0 && (
            <li className="flex size-11 items-center justify-center">
              <MoreFaces hidden={hidden} />
            </li>
          )}
        </ul>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-muted">
          {shown.map((row) =>
            row.player.membershipId === myId ? (
              <span key={row.player.membershipId} className="inline-flex items-center gap-1">
                {row.player.nickname}
                <YouTag />
              </span>
            ) : (
              <span key={row.player.membershipId}>{row.player.nickname}</span>
            ),
          )}
          {hidden.length > 0 && <span>{`e ${hiddenText(hidden)}`}</span>}
        </span>
        <span className="text-sm text-text-muted">{recordGroupUnitText(category, value)}</span>
      </span>
      <PixelDigits
        value={recordValueText(category, value)}
        scale={3}
        className="shrink-0 pt-1 text-text"
      />
    </li>
  );
}

/**
 * O cartão de um recorde (Artilharia, Garçom, Paredão...): card de grande momento com contorno grosso e sombra dura,
 * entrando em degraus. O líder em ouro em cima; 2º e 3º em linhas menores embaixo. Empate vira um bloco ou uma linha
 * só (rostos lado a lado), nunca um bloco por jogador. Sem ninguém, "Ninguém ainda". Posição e empate vêm da API.
 */
export function RecordCard({ record, players, myId, minGoalkeeperGames, index }: RecordCardProps) {
  const { category } = record;
  const title = RECORD_TITLES[category];
  const groups = recordGroups(record, players);
  const empty = groups.length === 0;
  const keeper = category === 'GOALKEEPER';

  return (
    <section
      aria-label={title}
      style={
        { '--moment-delay': `${Math.min(index, STAGGERED_CARDS) * STEP_MS}ms` } as CSSProperties
      }
      className="moment-frame animate-moment-in flex flex-col bg-surface-raised"
    >
      <h2 className="flex items-center gap-2.5 bg-surface-3 px-3 py-2.5 shadow-[inset_0_-3px_0_0_var(--color-border-strong)]">
        <RecordIcon category={category} />
        <PixelText wrap>{title}</PixelText>
      </h2>
      {empty ? (
        <div className="flex flex-col gap-1.5 px-3 py-4">
          <PixelText className="text-text-muted">Ninguém ainda</PixelText>
          {keeper && (
            <p className="text-sm text-text-muted">{goalkeeperMinimumText(minGoalkeeperGames)}</p>
          )}
        </div>
      ) : (
        <>
          <ul className="flex flex-col">
            {groups.map((group) => {
              const rows = group.rows;
              const single = rows.length === 1 ? rows[0]! : null;
              if (group.rank === 1) {
                return single ? (
                  <Leader
                    key={group.rank}
                    row={single}
                    category={category}
                    mine={single.player.membershipId === myId}
                  />
                ) : (
                  <LeaderGroup key={group.rank} group={group} category={category} myId={myId} />
                );
              }
              return single ? (
                <Runner
                  key={group.rank}
                  row={single}
                  category={category}
                  mine={single.player.membershipId === myId}
                />
              ) : (
                <RunnerGroup key={group.rank} group={group} category={category} myId={myId} />
              );
            })}
          </ul>
          {keeper && (
            <p className="px-3 py-2.5 text-sm text-text-muted shadow-[inset_0_2px_0_0_var(--color-border)]">
              {goalkeeperMinimumText(minGoalkeeperGames)}
            </p>
          )}
        </>
      )}
    </section>
  );
}
