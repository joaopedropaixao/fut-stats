import type { SeasonAwardWinner } from '@fut-stats/shared';
import { useEffect, useRef } from 'react';
import { PixelBodyLarge } from '../../../components/ui/pixel-body-large';
import { PixelText } from '../../../components/ui/pixel-text';
import { useChristmas } from '../../../lib/natal';
import { anim } from './anim';
import { crouchMap, crouchPalette } from './crouch-map';
import { EMBLEMS } from './emblems';
import { PixelMap } from './pixel-map';
import { photoCaption, photoPlayers, type PhotoGroup, type TeamPhoto } from './selection';
import { ShareImageButton } from './share-image-button';
import { emblemPalette, THEMES } from './theme';
import { Flash } from './walkout';

type SelectionPhotoProps = {
  photo: TeamPhoto;
  /** Já no quadro final: pulou, reduzir movimento ou reabriu. */
  instant: boolean;
  season: number;
  seasonNumber: number;
  groupName: string;
};

/** Fila de até 4 em escala 4; mais gente encolhe para caber em 320 px. */
const scaleFor = (count: number) => (count <= 4 ? 4 : count <= 6 ? 3 : 2);

/**
 * A foto do pré-jogo: trave e arquibancada, goleiro, zagueiros e meio em pé, alas e atacante agachados, contagem,
 * flash, moldura com os apelidos e compartilhar.
 */
export function SelectionPhoto({
  photo,
  instant,
  season,
  seasonNumber,
  groupName,
}: SelectionPhotoProps) {
  const christmas = useChristmas();
  const title = useRef<HTMLHeadingElement>(null);
  const run = (name: string, ms: number, delay: number, steps: number) =>
    instant ? undefined : anim(name, ms, delay, steps);
  const caption = photoCaption(photo);
  const heading = `Seleção da temporada ${seasonNumber}`;
  const back = photoPlayers(photo.back);
  const front = photoPlayers(photo.front);
  const scale = scaleFor(Math.max(back.length, front.length));
  const names = [...back, ...front].map((w) => w.nickname).join(', ');

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);

  const player = (w: SeasonAwardWinner, size: number, delay: number, crouched: boolean) => (
    <span
      key={w.membershipId}
      data-photo-player={crouched ? 'front' : 'back'}
      data-scale={size}
      className="relative flex flex-col items-center"
      style={run('row-up', 300, delay, 3)}
    >
      {crouched ? (
        <PixelMap
          map={crouchMap(w.avatar, christmas ? 'santa' : null)}
          palette={crouchPalette(w.avatar)}
          scale={size}
        />
      ) : (
        <PixelBodyLarge team={null} avatar={w.avatar} scale={size} />
      )}
      <span className="-mt-1 h-2 bg-team-black/40" style={{ width: size * 13.5 }} />
    </span>
  );

  /** A fila; os empatados ficam juntos, menores, com a etiqueta. */
  const row = (groups: PhotoGroup[], from: number, each: number, crouched: boolean) => {
    let i = 0;
    return groups.map((g) => {
      const size = g.tie ? Math.max(1, scale - 1) : scale;
      const players = g.winners.map((w) => player(w, size, from + i++ * each, crouched));
      if (!g.tie) return players;
      return (
        <span key={g.winners[0]!.membershipId} data-photo-tie className="relative flex items-end">
          <span className="flex items-end -space-x-1">{players}</span>
          <span className="pixel absolute bottom-full left-1/2 -translate-x-1/2 border-2 border-team-black bg-accent px-1 text-[9px] leading-3 text-on-accent">
            Empate
          </span>
        </span>
      );
    });
  };

  return (
    <div
      data-photo
      className="absolute inset-0 z-[14] flex flex-col gap-2 bg-[#0b1d12] px-3 pt-14 pb-2"
      style={run('in', 400, 0, 4)}
      onClick={(e) => instant && e.stopPropagation()}
    >
      <div className="relative flex min-h-0 flex-1 flex-col">
        <span
          aria-hidden
          className="absolute -inset-x-1.5 -top-2 -bottom-1 bg-[#f3ead3] shadow-[5px_5px_0_#000]"
          style={instant ? { transform: 'rotate(-1.5deg)' } : anim('tilt', 500, 3800, 5)}
        />
        <div
          aria-hidden
          className="relative mx-1 min-h-0 flex-1 overflow-hidden border-[3px] border-team-black bg-[linear-gradient(#0b1d12_0_30%,#1b4f2d_30%)]"
        >
          <span className="absolute inset-x-0 top-0 h-[30%] opacity-50 [background:radial-gradient(#facc15_1px,transparent_2px)_0_0/9px_7px,radial-gradient(#cfcab5_1px,transparent_2px)_4px_3px/11px_8px]" />
          <span className="absolute inset-x-[8%] top-[18%] h-[34%] border-[6px] border-b-0 border-team-white shadow-[0_0_0_2px_#000] [background:repeating-linear-gradient(0deg,#fff3_0_1px,transparent_1px_8px),repeating-linear-gradient(90deg,#fff3_0_1px,transparent_1px_8px)]" />
          <span className="absolute inset-x-0 bottom-[96px] flex items-end justify-center -space-x-1.5">
            {row(photo.back, 400, 300, false)}
          </span>
          <span className="absolute inset-x-0 bottom-[22px] flex items-end justify-center gap-3">
            {row(photo.front, 1600, 250, true)}
          </span>
          <span className="absolute bottom-2 left-1/2 -ml-3" style={run('in', 200, 2200, 2)}>
            <PixelMap
              map={EMBLEMS.ball}
              palette={emblemPalette(THEMES.CASUAL_OF_THE_YEAR)}
              scale={2}
            />
          </span>
          {!instant &&
            ['3', '2', '1'].map((n, i) => (
              <span
                key={n}
                className="award-count absolute inset-x-0 top-10 text-center text-team-white opacity-0"
                style={anim('count', 400, 2300 + i * 400, 4)}
              >
                <PixelText>{n}</PixelText>
              </span>
            ))}
        </div>
        <div
          className="relative px-1 pt-2 pb-1 text-center text-[#111]"
          style={run('in', 300, 4000, 3)}
        >
          <h2 ref={title} tabIndex={-1} className="mb-1">
            <span className="pixel text-[13px] leading-4">{heading}</span>
          </h2>
          {caption.map((line) => (
            <p key={line} className="text-[13px] leading-[1.25] font-bold">
              {line}
            </p>
          ))}
        </div>
      </div>
      {!instant && <Flash at={3500} />}
      <div
        className="min-h-11 max-[359px]:[&_.pixel]:text-[12px] max-[359px]:[&_button]:px-1"
        style={run('in', 200, 4600, 2)}
      >
        {names && (
          <ShareImageButton
            label="Compartilhar a foto"
            text={`${heading}: ${names}`}
            fileName={`selecao-${season}.png`}
            render={async () => {
              const { renderTeamPng } = await import('./share-award-draw');
              return renderTeamPng(photo, { season, seasonNumber, groupName });
            }}
          />
        )}
      </div>
    </div>
  );
}
