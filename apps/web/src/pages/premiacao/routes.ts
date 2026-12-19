import type { RouteObject } from 'react-router';

const loadAwardsArea = () => import('./premiacao-area');

/**
 * Rotas da premiação (Melhores do ano), dentro do AppShell. Padrão de `lazy` (ver app-routes.tsx): a premiação e a
 * cédula saem no mesmo pedaço (`./premiacao-area`).
 */
export const awardsRoutes: RouteObject[] = [
  {
    path: 'premiacao/:season',
    lazy: async () => ({ Component: (await loadAwardsArea()).AwardsPage }),
  },
  {
    path: 'premiacao/:season/votar',
    lazy: async () => ({ Component: (await loadAwardsArea()).BallotPage }),
  },
];
