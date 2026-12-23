import type { SeasonAwardResult, SeasonAwardsResult } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { award, result, winner } from './fixtures';
import { Hub } from './hub';
import { SelectionPack } from './selection-pack';
import { SelectionStage } from './selection-stage';

const text = (html: string) => html.replaceAll(/<[^>]+>/g, ' ').replaceAll(/\s+/g, ' ');
const count = (html: string, mark: string) => html.split(mark).length - 1;

const team: SeasonAwardResult[] = [
  award('GOALKEEPER', { winners: [winner('Paredão', { votes: 9 })] }),
  award('DEFENDERS', {
    picks: 2,
    winners: [winner('Rafa', { votes: 8 }), winner('Wallington', { votes: 6 })],
  }),
  award('WINGERS', {
    picks: 2,
    winners: [
      winner('Jota', { votes: 4 }),
      winner('Felipinho', { votes: 4 }),
      winner('Dedé', { votes: 4 }),
    ],
  }),
  award('MIDFIELDER', { winners: [winner('Diegão', { votes: 7 })] }),
  award('FORWARD', { winners: [] }),
];

const stage = (awards: SeasonAwardResult[], reopened: boolean) =>
  renderToString(
    <SelectionStage
      team={awards}
      season={2026}
      seasonNumber={1}
      groupName="Pelada"
      reopened={reopened}
      onPhoto={() => {}}
      onBack={() => {}}
    />,
  );

describe('campo da Seleção (S12)', () => {
  it('uma carta por vaga; só o goleiro espera o toque', () => {
    const html = stage(team, false);
    expect(count(html, 'data-slot=')).toBe(7);
    expect(count(html, 'aria-label="Revelar: Goleiro"')).toBe(1);
    expect(count(html, 'Revelar:')).toBe(1);
    expect(text(html)).toContain('Vez: Goleiro');
    expect(text(html)).toContain('Pular');
    expect(text(html)).not.toContain('Paredão');
  });

  it('S8: posição desligada não tem vaga', () => {
    expect(count(stage([team[0]!, team[3]!], false), 'data-slot=')).toBe(2);
  });
});

describe('foto do time (S13, S14)', () => {
  const html = stage(team, true);

  it('quem votou aparece na fila certa; sem votos fica fora', () => {
    expect(count(html, 'data-photo-player="back"')).toBe(4);
    expect(count(html, 'data-photo-player="front"')).toBe(3);
    expect(text(html)).toContain('Em pé: Rafa, Paredão, Diegão, Wallington');
    expect(text(html)).toContain('Agachados: Jota, Felipinho e Dedé (empate nas alas)');
    expect(text(html)).toContain('Compartilhar a foto');
    expect(text(html)).toContain('Seleção da temporada 1');
  });

  it('empate: juntos, menores, com a etiqueta EMPATE', () => {
    expect(count(html, 'data-photo-tie')).toBe(1);
    const tie = html.slice(html.indexOf('data-photo-tie'));
    expect(text(tie)).toContain('Empate');
    // Os 3 empatados na escala 3; os outros 4, na escala 4
    expect(count(html, 'data-scale="3"')).toBe(3);
    expect(count(html, 'data-scale="4"')).toBe(4);
  });

  it('reaberta vem pronta, sem Pular', () => {
    expect(text(html)).not.toContain('Pular');
  });
});

describe('célula da Seleção no hub (S7, S15)', () => {
  const pack = (state: 'locked' | 'ready' | 'open') =>
    renderToString(
      <SelectionPack
        team={team}
        state={state}
        onPress={() => {}}
        wobble
        unlockDelay={null}
        stamp={false}
        shaking={false}
      />,
    );

  it('aberta mostra o campinho: rostos e a camisa vazia de quem não teve voto', () => {
    const html = pack('open');
    expect(count(html, 'data-mini-slot=')).toBe(7);
    expect(count(html, 'data-empty-shirt')).toBe(1);
  });

  it('liberada chama para abrir; trancada diz quantas posições', () => {
    expect(text(pack('ready'))).toContain('Abrir');
    expect(text(pack('locked'))).toContain('5 posições, um pacote');
  });

  const hub = (r: SeasonAwardsResult) =>
    renderToString(
      <Hub
        result={r}
        opened={new Set()}
        onOpen={() => {}}
        justOpened={null}
        burst={false}
        onReveal={() => {}}
        revealing={false}
        revealError={null}
      />,
    );

  it('10 células, "N de 10", e o admin vê a Seleção como próxima', () => {
    const data = Object.fromEntries(
      result()
        .awards.filter((a) => a.source === 'DATA')
        .map((a) => [a.category, [winner('a')]]),
    );
    const html = hub(result(data, true));
    expect(count(html, '<li')).toBe(10);
    expect(text(html)).toContain('6 de 10 liberados');
    expect(text(html)).toContain('Próximo prêmio · 7 de 10');
    expect(text(html)).toContain('Seleção da temporada');
  });
});
