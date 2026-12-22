import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useNavigation,
  useSearchParams,
} from 'react-router';
import { ChristmasLayers } from '../components/ui/christmas-lazy';
import { SkeletonList } from '../components/ui/states';
import { TabBar } from '../components/ui/tab-bar';
import {
  clearPendingDestination,
  isInvitePath,
  peekPendingDestination,
} from '../features/group/invite-code';
import { setCurrentGroupId } from '../features/group/use-current-group';
import { LiveRoundsMount } from '../features/live/live-rounds-mount';
import { NewsHost } from '../features/news/news-host';
import { sessionQueryKey, useSession } from '../features/session/use-session';
import { useChristmas } from '../lib/natal';
import { QueryServerWait } from './server-wait';
import { TABS } from './tabs';
import { useDelayedFlag } from './use-delayed-flag';

/** Se o pedaço da tela demorar mais que isso, a tela anterior sai e entra o esqueleto. */
const SLOW_NAVIGATION_MS = 300;

/** Moldura do app logado: conteúdo no meio e a barra de abas flutuando embaixo. Sem sessão, vai para /entrar. */
export function AppShell() {
  const session = useSession();
  const mainRef = useRef<HTMLElement>(null);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const isMatchRoute = /^\/rodadas\/[^/]+\/jogo$/.test(pathname);
  // A tela do resultado pode abrir o pacote/presente: a janela de novidades espera a próxima tela livre
  const isResultRoute = /^\/rodadas\/[^/]+\/resultado$/.test(pathname);
  // Idem para os pacotinhos dos Melhores do ano: um grande momento por vez
  const isRevealRoute = /^\/premiacao\/[^/]+\/abrir$/.test(pathname);
  const firstRender = useRef(true);
  // Trocou de tela e o pedaço dela ainda está vindo: a tela anterior fica; passou de 300 ms, entra o esqueleto
  const loadingScreen = useDelayedFlag(useNavigation().state === 'loading', SLOW_NAVIGATION_MS);

  // O aviso push abre o app com `?grupo=<id>` (a pelada do aviso): troca a pelada atual se ela é do usuário,
  // ignora se não é, e tira o parâmetro da URL. Espera a sessão para saber de quem são as peladas.
  const [searchParams, setSearchParams] = useSearchParams();
  const groupParam = searchParams.get('grupo');
  const myGroups = session.data?.groups;
  useEffect(() => {
    if (groupParam === null || !myGroups) return;
    if (myGroups.some((g) => g.id === groupParam)) setCurrentGroupId(groupParam);
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('grupo');
        return next;
      },
      { replace: true },
    );
  }, [groupParam, myGroups, setSearchParams]);

  // Voltou do login com a tela de um aviso guardada (o link foi aberto sem sessão): vai para ela uma vez. O convite
  // segue pelo caminho dele, abaixo (a tela do convite apaga o destino ao abrir).
  const signedIn = Boolean(session.data);
  useEffect(() => {
    if (!signedIn) return;
    const pending = peekPendingDestination();
    if (!pending || isInvitePath(pending)) return;
    clearPendingDestination();
    void navigate(pending, { replace: true });
  }, [signedIn, navigate]);

  // Trocou de aba: o foco vai para o título da tela, para o leitor de tela anunciar onde a pessoa está
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const heading = mainRef.current?.querySelector('h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [pathname]);

  // Sem sessão, guarda onde a pessoa ia (o link de um aviso, com `?grupo=`) para voltar depois do login
  if (session.data === null) {
    const target = `${pathname}${search}`;
    return (
      <Navigate
        to={target === '/' ? '/entrar' : `/entrar?next=${encodeURIComponent(target)}`}
        replace
      />
    );
  }

  // Voltou do Google com um convite guardado: retoma o convite
  const pending = session.data ? peekPendingDestination() : null;
  if (pending && isInvitePath(pending)) return <Navigate to={pending} replace />;
  // Logado e sem pelada: o início é criar uma ou entrar por convite
  if (session.data && session.data.groups.length === 0) return <Navigate to="/comecar" replace />;

  // Ainda sem resposta do /me e sem sessão em cache: a espera (esqueleto, "Servidor iniciando" ou o erro). Com sessão
  // em cache, um erro numa atualização em segundo plano não derruba a tela.
  const ready = session.data !== undefined;
  if (!ready) {
    return (
      <QueryServerWait
        query={session}
        queryKey={sessionQueryKey}
        skeleton={
          <ShellFrame showTabs={false} isMatchRoute={isMatchRoute}>
            <SkeletonList rows={3} />
          </ShellFrame>
        }
      />
    );
  }

  return (
    <ShellFrame mainRef={mainRef} showTabs isMatchRoute={isMatchRoute}>
      {/* Com `?grupo=` ainda na URL a pelada está para trocar: a tela espera o frame em vez de abrir a errada */}
      {loadingScreen || groupParam !== null ? <SkeletonList rows={3} /> : <Outlet />}
      <LiveRoundsMount />
      {/* Janela de novidades: uma vez por aparelho, na primeira tela livre (não abre no jogo nem por cima de outra janela) */}
      <NewsHost onBusyRoute={isMatchRoute || isResultRoute || isRevealRoute} />
    </ShellFrame>
  );
}

/** A moldura do app logado: conteúdo no meio e, quando `showTabs`, a barra de abas flutuando embaixo. */
export function ShellFrame({
  children,
  mainRef,
  showTabs,
  isMatchRoute = false,
}: {
  children: ReactNode;
  mainRef?: Ref<HTMLElement>;
  showTabs: boolean;
  isMatchRoute?: boolean;
}) {
  // Edição de Natal: a faixa do topo (26 px do conteúdo para baixo) rola com a página; na tela do jogo, que não rola,
  // ela não entra (a neve e o chão ficam)
  const christmas = useChristmas();
  const band = christmas && !isMatchRoute;
  return (
    <>
      <ChristmasLayers top={band} />
      <div
        className={`mx-auto flex max-w-content flex-col px-4 ${band ? 'pt-[50px]' : 'pt-6'} ${
          isMatchRoute
            ? 'h-dvh overflow-hidden pb-[calc(76px+env(safe-area-inset-bottom))]'
            : 'min-h-dvh pb-[calc(96px+env(safe-area-inset-bottom))]'
        }`}
      >
        <main
          ref={mainRef}
          className={`flex flex-1 flex-col gap-6 ${
            isMatchRoute ? 'min-h-0 overflow-y-auto overscroll-contain pb-4' : ''
          }`}
        >
          {children}
        </main>
        {showTabs && (
          <div className="fixed inset-x-0 bottom-0 z-(--z-nav) px-2 pb-[max(8px,env(safe-area-inset-bottom))]">
            <div className="mx-auto max-w-mobile">
              <TabBar tabs={TABS} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
