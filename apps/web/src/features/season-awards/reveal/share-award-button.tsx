import { SEASON_AWARD_LABELS, type SeasonAwardResult } from '@fut-stats/shared';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { winnerNames } from './reveal-logic';
import { shareAward } from './share-award';

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** COMPARTILHAR a imagem 1080 x 1350 da carta (gerada só na hora, em outro pedaço de JS). */
export function ShareAwardButton({
  award,
  season,
  seasonNumber,
  groupName,
}: {
  award: SeasonAwardResult;
  season: number;
  seasonNumber: number;
  groupName: string;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const share = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await shareAward(
        `${SEASON_AWARD_LABELS[award.category]}: ${winnerNames(award)} (Temporada ${seasonNumber})`,
        async () => {
          const { renderAwardPng } = await import('./share-award-draw');
          const blob = await renderAwardPng(award, { season, seasonNumber, groupName });
          return new File([blob], `premio-${season}-${award.category.toLowerCase()}.png`, {
            type: 'image/png',
          });
        },
        { nav: navigator, download },
      );
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex flex-col gap-2">
      <Button label="Compartilhar" block loading={busy} onClick={() => void share()} />
      {failed && (
        <p role="alert" className="text-center text-sm text-text-muted">
          Não deu para gerar a imagem. Tente de novo.
        </p>
      )}
    </div>
  );
}
