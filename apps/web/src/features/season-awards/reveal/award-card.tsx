import {
  SEASON_AWARD_LABELS,
  type SeasonAwardResult,
  type SeasonAwardWinner,
} from '@fut-stats/shared';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { FaceDisc } from '../../../components/ui/avatar';
import { FitName } from '../../../components/ui/fit-name';
import { PixelBodyLarge } from '../../../components/ui/pixel-body-large';
import { PixelDigits } from '../../../components/ui/pixel-digits';
import { PixelText } from '../../../components/ui/pixel-text';
import { cn } from '../../../lib/cn';
import { Emblem } from './emblem';
import {
  awardNumber,
  cardTitle,
  formatAwardValue,
  isTeamCategory,
  isTie,
  noneText,
  teamSlots,
  unitOf,
  votesLine,
  winnerNumber,
  type TeamCategory,
} from './reveal-logic';
import { background, frameColor, THEMES } from './theme';

type CardProps = {
  award: SeasonAwardResult;
  season: number;
  seasonNumber: number;
  /** O título que recebe o foco quando a carta aparece. */
  titleRef?: Ref<HTMLHeadingElement>;
  className?: string;
};

/** A carta aberta de um prêmio: cabeçalho na cor escura, o número, o boneco e o apelido. Fica na tela. */
export function AwardCard({ award, season, seasonNumber, titleRef, className }: CardProps) {
  const theme = THEMES[award.category];
  const winners = award.winners ?? [];
  const empty = winners.length === 0;
  const voce = winners.some((w) => w.isMe);
  return (
    <section
      aria-label={SEASON_AWARD_LABELS[award.category]}
      data-award-card
      className={cn('relative mx-auto w-full max-w-[300px] border-4 border-team-black', className)}
      style={
        {
          ...(empty ? { background: '#1a211c' } : background(theme)),
          outline: empty
            ? undefined
            : `4px solid ${theme.team || theme.special ? frameColor(theme) : '#000'}`,
          outlineOffset: -10,
          boxShadow: theme.special
            ? '0 0 0 4px #f4d65e, 8px 8px 0 4px #000, 0 0 40px 10px rgb(155 107 255 / 55%)'
            : '8px 8px 0 #000',
        } as CSSProperties
      }
    >
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="relative flex items-center gap-2 border-b-4 border-team-black px-3 py-2 outline-offset-[-6px]"
        style={{
          background: theme.team ? '#000' : theme.dark,
          color: theme.team ? '#fff' : theme.light,
        }}
      >
        <Emblem theme={theme} scale={2} />
        <PixelText wrap>{cardTitle(award)}</PixelText>
      </h2>
      <div className="relative m-2.5 flex flex-col border-[3px] border-team-black bg-team-black/40 px-2.5 pt-2 pb-3 text-team-white">
        {empty ? (
          <None award={award} />
        ) : award.category === 'BEST_RATING' ? (
          <Podium award={award} />
        ) : isTeamCategory(award.category) ? (
          <Team award={award} category={award.category} />
        ) : (
          <Single award={award} season={season} seasonNumber={seasonNumber} />
        )}
      </div>
      {voce && (
        <span className="absolute top-14 -right-2 rotate-[8deg] border-[3px] border-team-black bg-team-white px-2 py-1 text-team-black shadow-[3px_3px_0_#000]">
          <PixelText>Você!</PixelText>
        </span>
      )}
    </section>
  );
}

function Big({ value, unit }: { value: string; unit: string }) {
  return (
    <p className="flex flex-wrap items-end gap-2">
      <PixelDigits value={value} scale={5} className="drop-shadow-[3px_3px_0_#000]" label={value} />
      <PixelText wrap>{unit}</PixelText>
    </p>
  );
}

const Name = ({
  children,
  big,
  className,
}: {
  children: string;
  big?: boolean;
  className?: string;
}) => (
  <FitName
    size={big ? 'text-pixel-md' : undefined}
    className={cn('[text-shadow:2px_2px_0_#000]', className)}
  >
    {children}
  </FitName>
);

/** Um vencedor (boneco grande) ou vários empatados lado a lado. */
function Single({
  award,
  season,
  seasonNumber,
}: {
  award: SeasonAwardResult;
  season: number;
  seasonNumber: number;
}) {
  const winners = award.winners ?? [];
  const first = winners[0]!;
  const several = winners.length > 1;
  const sub = `Temporada ${seasonNumber} · ${season}`;
  return (
    <>
      <Big
        value={awardNumber(award)}
        unit={unitOf(award.category, winnerNumber(award.category, first))}
      />
      {several ? (
        <>
          <ul className="flex flex-wrap justify-center gap-x-3 gap-y-2 py-2">
            {winners.map((w) => (
              <li key={w.membershipId} className="flex w-[104px] flex-col items-center gap-1">
                <PixelBodyLarge team={null} avatar={w.avatar} scale={winners.length > 2 ? 3 : 4} />
                <Name className="text-center">{w.nickname}</Name>
              </li>
            ))}
          </ul>
          {isTie(award) && (
            <span className="self-start border-2 border-team-black bg-accent px-1.5 py-0.5 text-on-accent">
              <PixelText>{`${winners.length} empatados`}</PixelText>
            </span>
          )}
        </>
      ) : (
        <>
          <span className="flex justify-center py-1.5">
            <PixelBodyLarge team={null} avatar={first.avatar} scale={6} />
          </span>
          <Name big>{first.nickname}</Name>
          <PixelText wrap>{sub}</PixelText>
        </>
      )}
    </>
  );
}

/** Melhor nota: o pódio com o foco no 1º (o prêmio é só dele). */
function Podium({ award }: { award: SeasonAwardResult }) {
  const winners = award.winners ?? [];
  const podium = award.podium?.length ? award.podium : winners;
  const places = [1, 2, 3].map((rank) => podium.filter((w) => w.rank === rank));
  // Na tela: 2º, 1º, 3º
  const columns = [places[1]!, places[0]!, places[2]!];
  return (
    <>
      <Big value={awardNumber(award)} unit="Média" />
      <ol className="mt-2 flex items-end justify-center gap-1.5">
        {columns.map((column, i) =>
          column.length === 0 ? (
            <li key={i} aria-hidden className="flex-1" />
          ) : (
            <PodiumColumn key={i} players={column} />
          ),
        )}
      </ol>
      <PixelText wrap className="mt-2 text-center">
        O prêmio é do 1º
      </PixelText>
    </>
  );
}

const BLOCK = {
  1: 'h-[84px] bg-[#f4d65e]',
  2: 'h-[54px] bg-[#e6ecf5]',
  3: 'h-[34px] bg-[#e6ecf5]',
};

function PodiumColumn({ players }: { players: SeasonAwardWinner[] }) {
  const rank = players[0]!.rank as 1 | 2 | 3;
  const main = rank === 1;
  return (
    <li className="flex min-w-0 flex-1 flex-col items-center gap-1" data-rank={rank}>
      {players.map((w) => (
        <span key={w.membershipId} className="flex w-full flex-col items-center gap-1">
          {main && players.length === 1 ? (
            <PixelBodyLarge team={null} avatar={w.avatar} scale={4} />
          ) : (
            <FaceDisc avatar={w.avatar} team={null} size={40} />
          )}
          <Name className={cn('text-center', main && 'text-accent')}>{w.nickname}</Name>
          <PixelDigits
            value={formatAwardValue('BEST_RATING', w.value ?? 0)}
            scale={2}
            label={`média ${formatAwardValue('BEST_RATING', w.value ?? 0)}`}
          />
        </span>
      ))}
      <span
        className={cn(
          'flex w-full items-start justify-center border-[3px] border-team-black pt-1 text-team-black',
          BLOCK[rank],
        )}
      >
        <PixelText>{`${rank}º`}</PixelText>
      </span>
    </li>
  );
}

/** As posições do minicampo (1-2-3-1), do ataque ao gol. */
const SPOTS = [
  'left-1/2 top-2',
  'left-[14%] top-[70px]',
  'left-1/2 top-[84px]',
  'left-[86%] top-[70px]',
  'left-[29%] top-[146px]',
  'left-[71%] top-[146px]',
  'left-1/2 top-[200px]',
];

function Team({ award, category }: { award: SeasonAwardResult; category: TeamCategory }) {
  const winners = award.winners ?? [];
  return (
    <>
      <div aria-hidden className="relative mb-2 h-[250px] border-[3px] border-team-white/60">
        {teamSlots(category, winners).map((slot, i) => {
          const on = slot.winners.length > 0;
          return (
            <span
              key={i}
              className={cn(
                'absolute flex size-11 -translate-x-1/2 items-center justify-center rounded-full',
                SPOTS[i],
                on
                  ? 'z-10 bg-track shadow-[0_0_0_3px_#facc15,0_0_0_6px_#000,0_0_18px_6px_rgb(250_204_21/60%)]'
                  : 'border-2 border-dashed border-team-white/50 text-team-white/60',
              )}
            >
              {on ? (
                <span className="flex -space-x-3">
                  {slot.winners.map((w) => (
                    <FaceDisc key={w.membershipId} avatar={w.avatar} team={null} size={40} />
                  ))}
                </span>
              ) : (
                <PixelText>{slot.tag}</PixelText>
              )}
            </span>
          );
        })}
      </div>
      <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1">
        {winners.map((w) => (
          <li
            key={w.membershipId}
            className={winners.length > 1 ? 'w-[calc(50%-6px)] text-center' : 'w-full'}
          >
            <Name big={winners.length === 1}>{w.nickname}</Name>
          </li>
        ))}
      </ul>
      <PixelText wrap className="mt-1 text-accent">
        {votesLine(award)}
      </PixelText>
    </>
  );
}

function None({ award }: { award: SeasonAwardResult }): ReactNode {
  const { title, why } = noneText(award);
  return (
    <div className="flex flex-col items-center gap-3 px-2 py-8 text-center">
      <PixelText size={24} wrap className="text-text-muted">
        {title}
      </PixelText>
      <p className="text-sm text-text-muted">{why}</p>
    </div>
  );
}
