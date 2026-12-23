import { SEASON_AWARD_LABELS, type SeasonAwardResult } from '@fut-stats/shared';
import { winnerNames } from './reveal-logic';
import { ShareImageButton } from './share-image-button';

/** COMPARTILHAR a imagem 1080 x 1350 da carta. */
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
  return (
    <ShareImageButton
      label="Compartilhar"
      text={`${SEASON_AWARD_LABELS[award.category]}: ${winnerNames(award)} (Temporada ${seasonNumber})`}
      fileName={`premio-${season}-${award.category.toLowerCase()}.png`}
      render={async () => {
        const { renderAwardPng } = await import('./share-award-draw');
        return renderAwardPng(award, { season, seasonNumber, groupName });
      }}
    />
  );
}
