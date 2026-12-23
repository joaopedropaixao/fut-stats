import {
  SEASON_AWARDS_ERROR_LABELS,
  type SeasonAwardCategory,
  type SeasonAwardsResult,
} from '@fut-stats/shared';
import { MutationObserver, QueryClient, QueryObserver } from '@tanstack/react-query';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { result, winner } from './fixtures';
import { Hub } from './hub';
import { resultKey, revealErrorText, revealMutationOptions, type RevealRequest } from './queries';

// Sem DOM no projeto: a tecla do bloco do admin é capturada no render e "tocada" chamando o onClick dela
const keys = new Map<string, () => void>();
vi.mock('../../../components/ui/button', () => ({
  Button: ({ label, onClick }: { label: string; onClick?: () => void }) => {
    if (onClick) keys.set(label, onClick);
    return <button type="button">{label}</button>;
  },
}));

const text = (html: string) => html.replaceAll(/<[^>]+>/g, ' ').replaceAll(/\s+/g, ' ');
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

/** Um servidor de mentira: guarda o que foi liberado e responde `fail[categoria]` uma vez. */
function setup(fail: Partial<Record<SeasonAwardCategory, [number, string?]>>) {
  const open = new Set<SeasonAwardCategory>(
    result()
      .awards.filter((a) => a.source === 'DATA')
      .map((a) => a.category),
  );
  const state = () => result(Object.fromEntries([...open].map((c) => [c, [winner('a')]])), true);
  const posts: SeasonAwardCategory[] = [];
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    if (init.method !== 'POST') return json(200, state());
    const { category } = JSON.parse(init.body as string) as { category: SeasonAwardCategory };
    posts.push(category);
    const failure = fail[category];
    if (failure) {
      delete fail[category];
      const [status, code] = failure;
      // 409: outro admin liberou junto
      if (code === 'AWARD_ALREADY_REVEALED') open.add(category);
      return json(status, code ? { code, message: code } : {});
    }
    open.add(category);
    return json(200, state());
  });

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(resultKey('g', 2026), state());
  const view = new QueryObserver(client, {
    queryKey: resultKey('g', 2026),
    queryFn: async () => (await fetch('/result', { method: 'GET' })).json(),
    staleTime: Infinity,
  });
  view.subscribe(() => {});
  let error: string | null = null;

  const render = () =>
    renderToString(
      <Hub
        result={client.getQueryData<SeasonAwardsResult>(resultKey('g', 2026))!}
        opened={new Set()}
        onOpen={() => {}}
        justOpened={null}
        burst={false}
        revealing={false}
        revealError={error}
        onReveal={(input) => void send(input)}
      />,
    );
  let pending: Promise<unknown> = Promise.resolve();
  function send(input: RevealRequest) {
    const mutation = new MutationObserver(client, revealMutationOptions(client, 'g', 2026));
    error = null;
    pending = mutation.mutate(input).catch((e: unknown) => {
      error = revealErrorText(e);
    });
  }
  const press = async () => {
    render();
    keys.get('Liberar próximo')!();
    await pending;
    await vi.waitFor(() => expect(client.isFetching()).toBe(0));
  };
  return { posts, press, render };
}

const locked = 'Seleção da temporada, trancada';

describe('liberar a Seleção pelo hub (S11)', () => {
  it('falha no meio: erro em texto, Seleção trancada, e o novo toque manda só as que faltam', async () => {
    const { posts, press, render } = setup({ WINGERS: [500] });
    await press();
    expect(posts).toEqual(['GOALKEEPER', 'DEFENDERS', 'WINGERS']);
    let html = render();
    expect(text(html)).toContain('Confira a internet e tente de novo.');
    expect(html).toContain(locked);

    posts.length = 0;
    await press();
    expect(posts).toEqual(['WINGERS', 'MIDFIELDER', 'FORWARD']);
    html = render();
    expect(html).toContain('Seleção da temporada, liberada, abrir');
    expect(text(html)).not.toContain('Confira a internet');
  });

  it('erro com código mostra o texto do contrato', async () => {
    const { press, render } = setup({ DEFENDERS: [403, 'NOT_ADMIN'] });
    await press();
    expect(text(render())).toContain(SEASON_AWARDS_ERROR_LABELS.NOT_ADMIN);
    expect(render()).toContain(locked);
  });

  it('409 "já liberado" pula para a próxima, sem erro', async () => {
    const { posts, press, render } = setup({ GOALKEEPER: [409, 'AWARD_ALREADY_REVEALED'] });
    await press();
    expect(posts).toHaveLength(5);
    const html = render();
    expect(html).toContain('Seleção da temporada, liberada, abrir');
    expect(text(html)).not.toContain(SEASON_AWARDS_ERROR_LABELS.AWARD_ALREADY_REVEALED);
  });
});
