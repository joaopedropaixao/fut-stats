import { SEASON_AWARD_SHORT_LABELS, type SeasonAwardResult } from '@fut-stats/shared';
import type { ReactNode } from 'react';
import { PixelBodyLarge } from '../../../components/ui/pixel-body-large';
import { FitName } from '../../../components/ui/fit-name';
import { PixelText } from '../../../components/ui/pixel-text';
import { anim, anims, step } from './anim';
import { Emblem } from './emblem';
import { EMBLEMS } from './emblems';
import { PixelMap } from './pixel-map';
import { BATON_MAP, BATON_PALETTE, LEG_MAP, LEG_PALETTE, STAR_PALETTE } from './prop-maps';
import { emblemPalette, background, THEMES } from './theme';
import { cardTime, SPECIAL_WALKOUT, walkerScale, WALKOUT } from './timeline';
import { Cone, Flash, Walkout } from './walkout';

const Star = ({ scale }: { scale: number }) => (
  <PixelMap map={EMBLEMS.star} palette={STAR_PALETTE} scale={scale} />
);

const Mid = ({ children }: { children: ReactNode }) => (
  <span className="absolute inset-0 flex items-center justify-center pb-20">{children}</span>
);

const Dim = ({ at, ms = 400 }: { at: number; ms?: number }) => (
  <span className="absolute inset-0 bg-team-black/75" style={anim('in', ms, at, 4)} />
);

/**
 * A cena de um prêmio: o adereço da identidade, o holofote, o walkout e o flash, numa linha do tempo que começa no
 * toque (a carta entra em `cardTime`). Decorativa: o resultado é anunciado em texto com a carta.
 */
export function AwardScene({ award }: { award: SeasonAwardResult }) {
  const { category } = award;
  const theme = THEMES[category];
  const winners = award.winners ?? [];
  const walks = winners.length > 0;
  const card = cardTime(award);
  const bg =
    category === 'MOST_MVPS'
      ? {
          background:
            'radial-gradient(#f4d65e33 2px,transparent 3px) 4px 4px/18px 18px,linear-gradient(#2a1a05,#120a02)',
        }
      : background(theme);
  const base = category !== 'BEST_RATING' && category !== 'PLAYER_OF_THE_YEAR';

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden" style={bg}>
      {base && walks && <Dim at={2300} />}
      <span
        className="pixel absolute top-3.5 right-3 z-[25] border-[3px] border-team-black px-2 py-1 text-[12px] leading-4 text-[#111] min-[360px]:text-[13px]"
        style={{ background: theme.light, ...anim('in', 300, 0, 3) }}
      >
        {SEASON_AWARD_SHORT_LABELS[category]}
      </span>
      <Prop award={award} />
      {base && walks && (
        <>
          <Cone at={2400} />
          <Walkout
            winners={winners}
            timing={WALKOUT}
            scale={walkerScale(winners.length, false)}
            extra={category === 'MOST_MVPS' ? <Maestro /> : undefined}
          />
          <Flash at={card - 200} />
        </>
      )}
    </div>
  );
}

/** A batuta na mão e o anel de estrelas na cabeça, no walkout do Mais Craques. */
function Maestro() {
  return (
    <>
      <span className="absolute -top-5 left-1/2">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="absolute -left-[18px]"
            style={{ transform: `rotate(${-60 + i * 30}deg) translateY(-30px)` }}
          >
            <span className="block" style={anim('pop', 250, 3900 + i * 60, 2)}>
              <Star scale={3} />
            </span>
          </span>
        ))}
      </span>
      <span className="absolute top-[44%] -right-[26px]" style={anim('in', 300, 3800, 3)}>
        <PixelMap map={BATON_MAP} palette={BATON_PALETTE} scale={6} />
      </span>
    </>
  );
}

function Prop({ award }: { award: SeasonAwardResult }) {
  const theme = THEMES[award.category];
  const emblem = (scale: number) => <Emblem theme={theme} scale={scale} />;
  const leave = (at = 2300, ms = 200) => step('out', ms, at, 2).replace(' both', ' forwards');

  switch (award.category) {
    case 'TOP_SCORER':
      return (
        <>
          <span
            className="absolute top-14 left-1/2 block h-[150px] w-[min(290px,88%)] -translate-x-1/2"
            data-goal
          >
            <span className="absolute inset-0" style={anim('in', 300, 300, 3)}>
              <span className="award-net" style={anim('net', 600, 1850)} />
              <span className="absolute inset-0 border-[10px] border-b-0 border-team-white shadow-[0_0_0_3px_#000,inset_0_0_0_3px_#000]" />
            </span>
          </span>
          <span className="absolute bottom-14 left-[calc(50%-6px)] z-[3] block">
            <span className="block" data-ball style={anim('shot', 600, 1250)}>
              <PixelMap map={EMBLEMS.ball} palette={emblemPalette(theme)} scale={5} />
            </span>
          </span>
          <span
            className="absolute bottom-14 left-[calc(50%-120px)] block"
            style={anims(step('in', 200, 300, 2), leave())}
          >
            <span
              className="block origin-[40px_0]"
              data-leg
              style={anims(
                step('windup', 600, 500, 4),
                step('kick', 150, 1100, 2).replace(' both', ' forwards'),
              )}
            >
              <PixelMap map={LEG_MAP} palette={LEG_PALETTE} scale={10} />
            </span>
          </span>
          <span
            className="award-gol"
            data-gol
            style={anims(step('pop', 300, 1900, 3), leave(2400))}
          >
            <PixelText>Gol!</PixelText>
          </span>
        </>
      );
    case 'TOP_ASSISTS':
      return (
        <Mid>
          <span className="relative block" style={anims(step('turn', 600, 300, 4), leave())}>
            {emblem(9)}
          </span>
          <span className="absolute -mt-36 block" style={anims(step('popup', 700, 1100), leave())}>
            <Star scale={5} />
          </span>
        </Mid>
      );
    case 'TOP_GOALKEEPER':
      return (
        <Mid>
          <span
            className="flex w-60 flex-col-reverse gap-1"
            style={{ animation: leave(2200, 300) }}
          >
            {[0, 1, 2].map((row) => (
              <span key={row} className="award-row" style={anim('grow', 300, 300 + row * 450, 3)} />
            ))}
          </span>
        </Mid>
      );
    case 'MOST_WINS':
      return (
        <Mid>
          <span className="relative block" style={anims(step('lift', 1200, 300, 8), leave())}>
            {emblem(9)}
            <span
              className="absolute -top-8 left-1/2 -ml-8 size-16 bg-[radial-gradient(circle,#fff_0_20%,transparent_60%)]"
              style={anim('glint', 400, 1500, 4)}
            />
          </span>
        </Mid>
      );
    case 'MOST_MVPS':
      return <Concert />;
    case 'BEST_RATING':
      return <Podium award={award} />;
    case 'CASUAL_OF_THE_YEAR':
      return (
        <Mid>
          <span className="block" style={anims(step('bounce', 1600, 300, 16), leave())}>
            {emblem(8)}
          </span>
        </Mid>
      );
    case 'BREAKTHROUGH':
      return (
        <Mid>
          <span className="flex flex-col items-center" style={anim('launch', 1800, 400, 18)}>
            {emblem(8)}
            <span className="h-24 w-4 bg-[linear-gradient(#facc15,transparent)]" />
          </span>
        </Mid>
      );
    case 'PLAYER_OF_THE_YEAR':
      return <Crown award={award} />;
    default:
      return <Mid>{emblem(9)}</Mid>;
  }
}

/** Os 4 tempos do maestro: baixo, esquerda, direita, cima. Cada um solta uma leva de 5 estrelas (20 no total). */
const BEATS = [
  [30, 70],
  [4, 44],
  [52, 90],
  [20, 80],
] as const;
const STARS = BEATS.flatMap(([from, to], beat) =>
  [0, 1, 2, 3, 4].map((j) => ({
    left: from + ((to - from) * ((j * 41) % 100)) / 100,
    top: -90 - j * 34,
    scale: [3, 7, 5, 3, 5][j]!,
    delay: 300 + beat * 500 + j * 70,
  })),
);

function Concert() {
  return (
    <>
      <span
        data-arm
        className="absolute top-[330px] -right-[30px] z-[4] block h-10 w-[250px] origin-[100%_50%] opacity-0"
        style={anims(
          step('in', 200, 200, 2),
          step('conduct', 2000, 300, 16),
          step('out', 200, 2300, 2).replace(' both', ' forwards'),
        )}
      >
        <span className="absolute top-1 right-0 h-8 w-[150px] border-[3px] border-team-black bg-[#1b1030]" />
        <span className="absolute top-1 right-[150px] h-8 w-4 border-[3px] border-team-black bg-team-white" />
        <span className="absolute top-1.5 right-[164px] size-7 border-[3px] border-team-black bg-[#c98d5a]" />
        <span className="absolute top-4 right-[190px] h-2 w-16 border-[3px] border-team-black bg-team-white" />
      </span>
      <span className="pointer-events-none absolute inset-0 z-[3]">
        {STARS.map((s, i) => (
          <span
            key={i}
            data-star
            className="absolute"
            style={{ left: `${s.left}%`, top: s.top, ...anim('rain', 1300, s.delay, 10) }}
          >
            <Star scale={s.scale} />
          </span>
        ))}
      </span>
    </>
  );
}

const PLACES = [
  { rank: 2, height: 90, color: '#e6ecf5', at: 1600, big: false },
  { rank: 1, height: 140, color: '#f4d65e', at: 3100, big: true },
  { rank: 3, height: 60, color: '#e6ecf5', at: 400, big: false },
];

/** O pódio sobe devagar: 3º, 2º, pausa com a luz e o 1º, mais alto; cada um com o boneco e o apelido logo depois. */
function Podium({ award }: { award: SeasonAwardResult }) {
  const podium = award.podium?.length ? award.podium : (award.winners ?? []);
  return (
    <>
      <Dim at={2700} ms={300} />
      <Cone at={2800} ms={300} className="award-cone-narrow" />
      <span className="absolute inset-x-0 bottom-[70px] flex items-end justify-center gap-2 px-1">
        {PLACES.map((place) => {
          const players = podium.filter((p) => p.rank === place.rank).slice(0, 3);
          const scale = players.length > 1 ? 2 : place.big ? 5 : 4;
          return (
            <span
              key={place.rank}
              data-place={place.rank}
              className={`flex min-w-0 flex-col items-center gap-1.5 ${place.big ? 'w-24' : 'w-[84px]'}`}
            >
              <span
                className="flex items-end justify-center"
                style={anim('pop', 300, place.at + 600, 3)}
              >
                {players.map((p) => (
                  <PixelBodyLarge
                    key={p.membershipId}
                    team={null}
                    avatar={p.avatar}
                    scale={scale}
                  />
                ))}
              </span>
              <span
                className="flex w-full origin-bottom justify-center border-[3px] border-team-black pt-1.5 text-team-black"
                style={{
                  height: place.height,
                  background: place.color,
                  ...anim('grow', 600, place.at, place.big ? 8 : 4),
                }}
              >
                <span className="pixel text-[18px] leading-5">{`${place.rank}º`}</span>
              </span>
              <span
                className="block w-full min-h-10 text-center text-team-white"
                style={anim('in', 200, place.at + 800, 2)}
              >
                {players.map((p) => (
                  <span key={p.membershipId} className="block bg-team-black px-1 py-0.5">
                    <FitName size="text-[13px]">{p.nickname}</FitName>
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      <span className="absolute bottom-[300px] left-1/2">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span key={i} className="absolute" style={{ transform: `rotate(${i * 45}deg)` }}>
            <span
              className="block size-2.5 border-2 border-team-black bg-[#f4d65e] opacity-0"
              style={anim('spark', 500, 3900, 4)}
            />
          </span>
        ))}
      </span>
      <Flash at={4300} />
    </>
  );
}

const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 29) % 96,
  color: ['#f4d65e', '#9b6bff', '#ffffff'][i % 3]!,
  delay: 7400 + (i % 5) * 70,
}));

/**
 * Craque do Ano: blecaute, a coroa desce entre dois fachos que varrem, a silhueta vem devagar, ganha cor, a coroa
 * pousa na cabeça e cai o confete. Empatados: a coroa fica no alto (não dá para escolher uma cabeça).
 */
function Crown({ award }: { award: SeasonAwardResult }) {
  const winners = award.winners ?? [];
  const lands = winners.length === 1;
  const card = cardTime(award);
  return (
    <>
      <span className="absolute inset-0 bg-team-black" />
      <span
        className="award-beam left-5"
        style={anims(step('in', 200, 300, 2), step('sweep-l', 2300, 300, 12))}
      />
      <span
        className="award-beam right-5"
        style={anims(step('in', 200, 300, 2), step('sweep-r', 2300, 300, 12))}
      />
      <span
        className="award-cone award-cone-gold"
        style={anims(step('in', 300, 2600, 3), 'award-pulse 600ms steps(3,end) 5600ms 2')}
      />
      <span
        data-crown
        className="absolute top-[70px] left-1/2 z-[7] -ml-9 block origin-top"
        style={anims(
          step('crown', 2700, 300, 18),
          'award-bob 950ms steps(4,end) 3000ms 4',
          ...(lands ? [step('crown-land', 400, 6800, 4).replace(' both', ' forwards')] : []),
        )}
      >
        <Emblem theme={THEMES.PLAYER_OF_THE_YEAR} scale={6} />
      </span>
      {winners.length > 0 && (
        <Walkout
          winners={winners}
          timing={SPECIAL_WALKOUT}
          scale={walkerScale(winners.length, true)}
        />
      )}
      <span className="pointer-events-none absolute inset-0 z-[3]">
        {winners.length > 0 &&
          CONFETTI.map((c, i) => (
            <span
              key={i}
              className="absolute -top-5 size-2.5 border-2 border-team-black"
              style={{ left: `${c.left}%`, background: c.color, ...anim('rain', 1100, c.delay, 8) }}
            />
          ))}
      </span>
      <Flash at={card - 200} />
    </>
  );
}
