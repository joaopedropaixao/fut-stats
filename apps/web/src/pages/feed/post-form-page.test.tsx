import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PostForm } from './post-form-page';

async function render() {
  const routes = [{ path: '/', element: <PostForm groupId="g1" /> }];
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request('http://localhost/'));
  if (context instanceof Response) throw new Error('rota inesperada');
  const router = createStaticRouter(handler.dataRoutes, context);
  return renderToString(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouterProvider router={router} context={context} />
    </QueryClientProvider>,
  );
}

describe('formulário de nova resenha (C24, C26, C30)', () => {
  it('não mostra a linha "Você ainda pode publicar N resenha(s) hoje." (jogador com vaga, depois do 409 e admin)', async () => {
    const html = await render();
    expect(html).toContain('Publicar');
    expect(html).not.toContain('ainda pode publicar');
    expect(html).not.toContain('hoje.');
  });
});
