import { useEffect, useState } from 'react';
import { ANNOUNCEMENTS, type Announcement } from './announcements';
import { useNewsBlocked } from './news-busy';
import { pickAnnouncement } from './news-rule';
import { markSeen, readSeen } from './seen';

/**
 * A janela de novidades: escolhe o aviso uma vez, ao abrir o app logado, e o mostra na primeira tela livre (nem a
 * tela do jogo ao vivo nem com outra janela, gaveta ou a abertura do pacote por cima). Marca como visto na hora de
 * mostrar: fechou, não volta (nem ao recarregar).
 */
export function useNews(onBusyRoute: boolean): {
  announcement: Announcement | null;
  close: () => void;
} {
  const [pick] = useState(() => pickAnnouncement(ANNOUNCEMENTS, readSeen(), new Date()));
  const blocked = useNewsBlocked();
  const [shown, setShown] = useState<Announcement | null>(null);
  const [done, setDone] = useState(false);

  // Libera na primeira tela livre; depois de aberta, a janela fica até fechar (mesmo que algo ocupe a tela)
  if (!shown && !done && pick.show && !blocked && !onBusyRoute) setShown(pick.show);

  useEffect(() => {
    if (shown) markSeen(pick.markSeen);
  }, [shown, pick]);

  return {
    announcement: shown,
    close: () => {
      setShown(null);
      setDone(true);
    },
  };
}
