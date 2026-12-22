import type { SeasonAwardResult } from '@fut-stats/shared';
import type { CSSProperties, ReactNode } from 'react';
import { FaceDisc } from '../../../components/ui/avatar';
import { PixelBodyLarge } from '../../../components/ui/pixel-body-large';
import { PixelText } from '../../../components/ui/pixel-text';
import { Emblem } from './emblem';
import { isTeamCategory, TEAM_TAGS } from './reveal-logic';
import { THEMES } from './theme';

const delay = (ms: number) => ({ '--award-delay': `${ms}ms` }) as CSSProperties;

/** Chuva fixa de 16 estrelinhas (posição e atraso fixos, sem sorteio). */
const RAIN = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37) % 92}%`,
  top: -16 - ((i * 53) % 60),
  delay: (i % 6) * 30,
}));

/** O adereço da identidade: diz qual é o prêmio antes de dizer quem. Decorativo. */
export function AwardProp({ award }: { award: SeasonAwardResult }) {
  const { category } = award;
  const theme = THEMES[category];
  const emblem = <Emblem theme={theme} scale={9} />;
  const center = (children: ReactNode) => (
    <span className="relative flex flex-col items-center justify-center">{children}</span>
  );

  if (isTeamCategory(category)) {
    return center(
      <span className="relative flex h-60 w-52 items-center justify-center border-[3px] border-team-white/60">
        <span className="award-spot-on absolute size-24 rounded-full shadow-[0_0_0_4px_#facc15,0_0_30px_12px_rgb(250_204_21/55%)]" />
        <span className="award-shirt relative flex flex-col items-center">{emblem}</span>
        <span className="absolute bottom-2 border-2 border-team-black bg-accent px-2 py-0.5 text-on-accent">
          <PixelText>{TEAM_TAGS[category]}</PixelText>
        </span>
      </span>,
    );
  }
  switch (category) {
    case 'TOP_SCORER':
      return center(
        <span className="award-fireball relative flex items-center justify-center">
          <span className="absolute right-12 bottom-12 h-8 w-32 origin-right rotate-45 bg-[linear-gradient(90deg,transparent,#facc15,#ff7a3d)]" />
          <span className="relative">{emblem}</span>
        </span>,
      );
    case 'TOP_ASSISTS':
      return center(
        <span className="relative">
          <span className="award-turn relative block">{emblem}</span>
          <span className="award-pop-up absolute inset-x-0 top-0 flex justify-center">
            <Emblem theme={THEMES.MOST_MVPS} scale={5} />
          </span>
        </span>,
      );
    case 'TOP_GOALKEEPER':
      return center(
        <span className="award-wall flex w-60 flex-col-reverse gap-1">
          {[0, 1, 2].map((row) => (
            <span
              key={row}
              style={delay(row * 140)}
              className="award-row h-12 border-[3px] border-team-black bg-[repeating-linear-gradient(90deg,#c3ced9_0_46px,#3d4857_46px_50px)]"
            />
          ))}
        </span>,
      );
    case 'MOST_WINS':
      return center(
        <span className="relative">
          <span className="award-lift relative block">
            <span className="award-glint absolute -top-8 left-1/2 -ml-8 size-16 bg-[radial-gradient(circle,#fff_0_20%,transparent_60%)]" />
            {emblem}
          </span>
        </span>,
      );
    case 'MOST_MVPS':
      return (
        <span className="absolute inset-0 overflow-hidden">
          {RAIN.map((s, i) => (
            <span
              key={i}
              data-star
              className="award-rain absolute"
              style={{ left: s.left, top: s.top, ...delay(s.delay) }}
            >
              <Emblem theme={theme} scale={3} />
            </span>
          ))}
        </span>
      );
    case 'BEST_RATING': {
      const first = award.winners?.[0];
      // Sobe o 3º, o 2º e o 1º; o rosto do 1º chega por último
      const columns = [
        { height: 'h-20', color: 'bg-[#e6ecf5]', at: 150, rank: '2º' },
        { height: 'h-32', color: 'bg-[#f4d65e]', at: 300, rank: '1º' },
        { height: 'h-14', color: 'bg-[#e6ecf5]', at: 0, rank: '3º' },
      ];
      return center(
        <span className="flex items-end gap-2">
          {columns.map((c) => (
            <span key={c.rank} className="flex w-16 flex-col items-center gap-1">
              {c.rank === '1º' && first && (
                <span className="award-late">
                  <FaceDisc avatar={first.avatar} team={null} size={56} />
                </span>
              )}
              <span
                style={delay(c.at)}
                className={`award-column flex w-full justify-center border-[3px] border-team-black pt-1 text-team-black ${c.height} ${c.color}`}
              >
                <PixelText>{c.rank}</PixelText>
              </span>
            </span>
          ))}
        </span>,
      );
    }
    case 'CASUAL_OF_THE_YEAR':
      return center(<span className="award-bounce block">{emblem}</span>);
    case 'BREAKTHROUGH':
      return center(
        <span className="award-launch relative flex flex-col items-center">
          {emblem}
          <span className="h-24 w-4 bg-[linear-gradient(#facc15,transparent)]" />
        </span>,
      );
    case 'PLAYER_OF_THE_YEAR': {
      const first = award.winners?.[0];
      return (
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="award-dark absolute inset-0 bg-team-black/70" />
          <span className="award-dark absolute inset-x-[15%] top-0 bottom-0 bg-[linear-gradient(rgb(255_255_255/45%),transparent)] [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
          <span className="award-crown relative">{emblem}</span>
          <span className="relative flex h-36 items-start justify-center">
            {first && (
              <span className="award-walk">
                <PixelBodyLarge team={null} avatar={first.avatar} scale={6} />
              </span>
            )}
          </span>
        </span>
      );
    }
    default:
      return center(emblem);
  }
}
