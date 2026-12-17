import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { useIsChristmasResult } from '../../lib/natal-result';
import type { PackCard } from './deck';
import { shareFileName, shareText } from './pack-text';
import { shareCard } from './share';
import { canShareCard } from './share-rule';

type ShareButtonProps = {
  card: PackCard;
  roundNumber: number;
  block?: boolean;
  className?: string;
};

/**
 * "Compartilhar" a carta do Craque ou a sua: a imagem (canvas PNG 1080 x 1350, gerada só na hora, em outro
 * pedaço de JS) e o texto vão para o compartilhamento do sistema; sem ele, o WhatsApp. Cancelar não faz nada.
 */
export function ShareButton({ card, roundNumber, block, className }: ShareButtonProps) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // O selo de Natal na imagem do Craque só vale no resultado de partida de Natal
  const christmas = useIsChristmasResult();
  const label = card.kind === 'mine' ? 'Compartilhar minha carta' : 'Compartilhar';

  const share = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await shareCard(
        shareText(card, roundNumber),
        async () => {
          const { renderCardPng } = await import('./share-card');
          const blob = await renderCardPng(card, roundNumber, christmas);
          return new File([blob], shareFileName(card, roundNumber), { type: 'image/png' });
        },
        { nav: navigator, open: (url) => void window.open(url, '_blank', 'noopener') },
      );
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  // Sem Compartilhar (a regra é de `canShareCard`): não renderiza nada nem ocupa espaço
  if (!canShareCard(card)) return null;

  return (
    <div className={className}>
      <Button
        label={label}
        variant="outline"
        size={48}
        block={block}
        loading={busy}
        onClick={() => void share()}
      />
      {failed && (
        <p role="alert" className="pt-2 text-sm text-danger">
          Não deu para compartilhar. Tente de novo.
        </p>
      )}
    </div>
  );
}
