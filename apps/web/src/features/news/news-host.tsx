import { lazy, Suspense } from 'react';
import { useNews } from './use-news';

// A janela (com o desenho) sai do JS inicial: só quem tem aviso para mostrar baixa o pedaço
const NewsWindow = lazy(() => import('./news-window'));

/** Mostra a janela de novidades quando houver aviso e a tela estiver livre. Montado no app logado. */
export function NewsHost({ onBusyRoute }: { onBusyRoute: boolean }) {
  const { announcement, close } = useNews(onBusyRoute);
  if (!announcement) return null;
  return (
    <Suspense fallback={null}>
      <NewsWindow announcement={announcement} onClose={close} />
    </Suspense>
  );
}
