import type { SeasonAwardResult } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { summary } from '../fixtures';
import { SummaryCard } from '../summary-card';
import { AwardCard } from './award-card';
import { AwardStage } from './award-stage';
import { award, result, winner } from './fixtures';
import { MiniPack } from './mini-pack';

const card = (a: SeasonAwardResult) =>
  renderToString(<AwardCard award={a} season={2026} seasonNumber={1} />);
const text = (html: string) => html.replaceAll(/<[^>]+>/g, ' ').replaceAll(/\s+/g, ' ');

const stage = (a: SeasonAwardResult) =>
  renderToString(
    <AwardStage award={a} season={2026} seasonNumber={1} groupName="Pelada" onBack={() => {}} />,
  );

describe('carta do prêmio', () => {
  it('R7: empate mostra os dois lado a lado e "2 empatados"', () => {
    const out = text(
      card(
        award('MOST_WINS', {
          winners: [winner('Nico', { value: 11 }), winner('Rafa', { value: 11 })],
        }),
      ),
    );
    expect(out).toContain('Nico');
    expect(out).toContain('Rafa');
    expect(out).toContain('2 empatados');
  });

  it('R7: sem vencedor diz "sem votos" ou "ninguém"', () => {
    expect(text(card(award('FORWARD', { winners: [] })))).toContain('Sem votos');
    expect(text(card(award('TOP_GOALKEEPER', { winners: [] })))).toContain('Ninguém');
  });

  it('duas vagas na categoria sem posição também não são empate', () => {
    const two = award('CASUAL_OF_THE_YEAR', {
      picks: 2,
      winners: [winner('Nico', { votes: 5 }), winner('Rafa', { votes: 4 })],
    });
    expect(text(card(two))).not.toContain('empatados');
  });

  it('R8: quem ganhou vê o selo VOCÊ!; os outros, não', () => {
    const mine = award('TOP_SCORER', { winners: [winner('Eu', { value: 3, isMe: true })] });
    const other = award('TOP_SCORER', { winners: [winner('Ele', { value: 3 })] });
    expect(card(mine)).toContain('Você!');
    expect(card(other)).not.toContain('Você!');
  });

  it('R6, S5: pódio 1-2-3, sem "O prêmio é só do 1º"', () => {
    const podium = [
      winner('Jota', { value: 7.8, rank: 1 }),
      winner('Felipinho', { value: 7.5, rank: 2 }),
      winner('Diegão', { value: 7.3, rank: 3 }),
    ];
    const html = card(award('BEST_RATING', { winners: [podium[0]!], podium }));
    expect([...html.matchAll(/data-rank="(\d)"/g)].map((m) => m[1])).toEqual(['2', '1', '3']);
    expect(text(html)).not.toContain('O prêmio é');
  });

  it('R15: apelido numa linha só, e "Craque do Ano" com A maiúsculo', () => {
    const html = card(
      award('PLAYER_OF_THE_YEAR', { winners: [winner('WALLINGTON', { votes: 9 })] }),
    );
    expect(html).toContain('whitespace-nowrap">WALLINGTON');
    expect(text(html)).toContain('Craque do Ano');
  });
});

describe('abrir um pacotinho', () => {
  const scorer = award('TOP_SCORER', { winners: [winner('Leleco', { value: 14 })] });

  it('R14: a entrada começa com a tecla "Pular" e a carta ainda não saiu', () => {
    const html = stage(scorer);
    expect(html).toContain('data-award-stage');
    expect(text(html)).toContain('Pular');
    expect(html).not.toContain('data-award-card');
  });

  it('R14: o título da carta pode receber o foco', () => {
    expect(card(scorer)).toContain('<h2 tabindex="-1"');
  });
});

describe('carta final do palco', () => {
  // "reduzir movimento": o palco já nasce na carta
  const finalStage = (a: SeasonAwardResult) => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
    return text(stage(a));
  };
  afterEach(() => vi.unstubAllGlobals());

  it('R7: sem votos e ninguém não têm Compartilhar; com vencedor, têm', () => {
    for (const a of [award('FORWARD', { winners: [] }), award('TOP_GOALKEEPER', { winners: [] })]) {
      const out = finalStage(a);
      expect(out).toMatch(/Sem votos|Ninguém/);
      expect(out).not.toContain('Compartilhar');
    }
    expect(finalStage(award('FORWARD', { winners: [winner('Nico', { votes: 2 })] }))).toContain(
      'Compartilhar',
    );
  });
});

describe('pacotinho no hub', () => {
  const press = () => {};
  const mini = (a: SeasonAwardResult, state: 'locked' | 'ready' | 'open') =>
    renderToString(
      <MiniPack
        award={a}
        state={state}
        onPress={press}
        wobble
        unlockDelay={null}
        stamp={false}
        shaking={false}
      />,
    );

  it('vaga de 2 não é empate: mostra os dois apelidos', () => {
    const two = award('CASUAL_OF_THE_YEAR', {
      picks: 2,
      winners: [winner('Dedé', { votes: 8 }), winner('Rafa', { votes: 6 })],
    });
    const out = text(mini(two, 'open'));
    expect(out).toContain('Dedé');
    expect(out).toContain('Rafa');
    expect(out).not.toContain('empatados');
  });

  it('empate é quando há mais vencedores que vagas', () => {
    const tie = award('BREAKTHROUGH', {
      picks: 2,
      winners: [winner('A'), winner('B'), winner('C')],
    });
    expect(text(mini(tie, 'open'))).toContain('3 empatados');
    const data = award('MOST_WINS', { winners: [winner('A'), winner('B')] });
    expect(text(mini(data, 'open'))).toContain('2 empatados');
  });

  it('só o liberado e não aberto balança; cada célula é um botão com nome', () => {
    const open = award('TOP_SCORER', { winners: [winner('Leleco')] });
    expect(mini(open, 'ready')).toContain('animate-pack-wobble');
    expect(mini(open, 'open')).not.toContain('animate-pack-wobble');
    expect(mini(award('FORWARD'), 'locked')).not.toContain('animate-pack-wobble');
    expect(mini(open, 'open')).toContain('aria-label="Artilheiro, aberto: Leleco"');
    expect(result().awards).toHaveLength(14);
  });
});

describe('cena de cada prêmio', () => {
  const scene = (a: SeasonAwardResult) => stage(a);

  it('S3: o Artilheiro tem perna, bola, rede e GOL!', () => {
    const html = scene(award('TOP_SCORER', { winners: [winner('Nico', { value: 23 })] }));
    for (const mark of ['data-leg', 'data-ball', 'data-goal', 'data-gol', 'data-walker']) {
      expect(html).toContain(mark);
    }
  });

  it('S4: o maestro rege, com no máximo 20 estrelas', () => {
    const html = scene(award('MOST_MVPS', { winners: [winner('Vini', { value: 9 })] }));
    expect(html).toContain('data-arm');
    expect([...html.matchAll(/data-star/g)]).toHaveLength(20);
  });

  it('S5: o pódio tem os três lugares', () => {
    const podium = [1, 2, 3].map((rank) => winner(`p${rank}`, { rank, value: 9 - rank }));
    const html = scene(award('BEST_RATING', { winners: [podium[0]!], podium }));
    expect([...html.matchAll(/data-place="(\d)"/g)].map((m) => m[1])).toEqual(['2', '1', '3']);
  });

  it('S6: o Craque do Ano tem coroa e walkout', () => {
    const html = scene(award('PLAYER_OF_THE_YEAR', { winners: [winner('Leleco', { votes: 17 })] }));
    expect(html).toContain('data-crown');
    expect(html).toContain('data-walker');
  });

  it('sem vencedor não há walkout', () => {
    expect(scene(award('TOP_GOALKEEPER', { winners: [] }))).not.toContain('data-walker');
  });
});

describe('card do Início liberado (R1)', () => {
  it('avisa e a tecla leva aos pacotinhos', () => {
    const html = renderToString(
      <MemoryRouter>
        <SummaryCard summary={summary({ status: 'REVEALED' })} />
      </MemoryRouter>,
    );
    expect(html).toContain('href="/premiacao/2026/abrir"');
    expect(text(html)).toContain('Ver a premiação');
  });
});
