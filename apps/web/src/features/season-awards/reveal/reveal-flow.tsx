import type { SeasonAwardsResult } from '@fut-stats/shared';
import { useCallback, useState } from 'react';
import { PixelText } from '../../../components/ui/pixel-text';
import { cn } from '../../../lib/cn';
import { RouteButton } from '../../rounds/route-button';
import { awardsErrorMessage } from '../error-text';
import { AwardStage } from './award-stage';
import { Hub } from './hub';
import { MainPack } from './main-pack';
import { useRevealAwards, type RevealRequest } from './queries';
import {
  hubCells,
  initialScreen,
  screenAfter,
  SELECTION,
  type CellKey,
  type Screen,
} from './reveal-logic';
import { hasSeenMainPack, markMainPackSeen, markOpened, openedCategories } from './reveal-storage';
import { SelectionStage } from './selection-stage';
import { singleFlight } from './single-flight';

type RevealFlowProps = {
  groupId: string;
  groupName: string;
  season: number;
  result: SeasonAwardsResult;
};

/** Pacote principal → hub → um pacotinho aberto (ou a Seleção). */
export function RevealFlow({ groupId, groupName, season, result }: RevealFlowProps) {
  const reveal = useRevealAwards(groupId, season);
  // Um POST por vez: o segundo toque não passa nem antes de a tecla virar "LIBERANDO…" (`mutate` é estável)
  const { mutate } = reveal;
  const [release] = useState(() =>
    singleFlight<RevealRequest>((input, done) => mutate(input, { onSettled: done })),
  );
  const [screen, setScreen] = useState<Screen>(() =>
    initialScreen(result.awards, result.me.isAdmin, hasSeenMainPack(groupId, season)),
  );
  const [burst, setBurst] = useState(false);
  const [faded, setFaded] = useState(false);
  const [open, setOpen] = useState<CellKey | null>(null);
  const [justOpened, setJustOpened] = useState<CellKey | null>(null);
  const [opened, setOpened] = useState(() => openedCategories(groupId, season));

  // O pacote trancado destranca sozinho quando o admin libera (ajuste durante o render, sem efeito)
  const current = screenAfter(screen, result.awards);
  if (current !== screen) setScreen(current);

  const toHub = useCallback(
    (withBurst: boolean) => {
      markMainPackSeen(groupId, season);
      setBurst(withBurst);
      setFaded(!withBurst);
      setScreen('hub');
    },
    [groupId, season],
  );

  const remember = useCallback(
    (key: CellKey) => {
      markOpened(groupId, season, key);
      setOpened((before) => new Set(before).add(key));
    },
    [groupId, season],
  );
  const rememberSelection = useCallback(() => remember(SELECTION), [remember]);
  const back = (key: CellKey) => {
    setOpen(null);
    setJustOpened(key);
    setBurst(false);
    setFaded(false);
  };

  const cells = hubCells(result.awards);
  const cell = cells.find((c) => c.key === open);
  if (cell?.key === SELECTION) {
    return (
      <SelectionStage
        team={cell.team}
        seasonNumber={result.seasonNumber}
        season={season}
        groupName={groupName}
        reopened={opened.has(SELECTION)}
        onPhoto={rememberSelection}
        onBack={() => back(SELECTION)}
      />
    );
  }
  if (cell) {
    return (
      <AwardStage
        award={cell.award}
        season={season}
        seasonNumber={result.seasonNumber}
        groupName={groupName}
        onBack={() => back(cell.key)}
      />
    );
  }

  return (
    <>
      <RouteButton
        to="/"
        label="Início"
        icon="chevronLeft"
        variant="outline"
        size={44}
        className="self-start"
      />
      <header className="flex flex-col gap-2">
        <PixelText as="h1" size={24} wrap className="outline-none">
          Melhores do ano
        </PixelText>
        {current !== 'hub' && (
          <PixelText
            wrap
            className="text-gold"
          >{`Temporada ${result.seasonNumber} · ${season}`}</PixelText>
        )}
      </header>
      {current === 'hub' ? (
        <div className={cn(faded && 'animate-vs-fade')}>
          <Hub
            result={result}
            opened={opened}
            justOpened={justOpened}
            burst={burst}
            onOpen={(key) => {
              // A Seleção só conta como aberta na foto
              if (key !== SELECTION) remember(key);
              setJustOpened(null);
              setOpen(key);
            }}
            onReveal={release}
            revealing={reveal.isPending}
            revealError={
              reveal.isError
                ? awardsErrorMessage(reveal.error, 'Confira a internet e tente de novo.')
                : null
            }
          />
        </div>
      ) : (
        <MainPack
          season={season}
          seasonNumber={result.seasonNumber}
          count={cells.length}
          locked={current === 'locked'}
          onOpened={() => toHub(true)}
          onSkip={() => toHub(false)}
        />
      )}
    </>
  );
}
