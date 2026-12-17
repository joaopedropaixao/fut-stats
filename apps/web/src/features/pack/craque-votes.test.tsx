import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CraqueNumbers } from './craque-extras';
import { VotesMeter } from './craque-votes';
import { VOTES_METER_MAX_CELLS, votesLabel, votesText } from './craque-votes-text';
import { player } from './fixtures';

const craque = (mvpVotes: number | null) => ({ ...player('m1', 'Felipinho', 8.4), mvpVotes });
const count = (html: string, needle: string) => html.split(needle).length - 1;

describe('placa "Votos de Craque" (CraqueNumbers)', () => {
  it('C9: o Craque com 7 de 12 votos ganha a placa larga com o texto e o rótulo de leitor de tela', () => {
    const out = renderToString(<CraqueNumbers player={craque(7)} voted={12} />);
    expect(out).toContain('Votos de Craque');
    expect(out).toContain('aria-label="7 de 12 votos de Craque"');
    expect(out).toContain('col-span-2');
    expect(out).toContain('border-gold');
    expect(out).toContain('animate-moment-in');
  });

  it('C16: o leitor de tela lê a placa uma vez só e o medidor fica escondido dele', () => {
    const out = renderToString(<CraqueNumbers player={craque(7)} voted={12} />);
    expect(count(out, 'de 12 votos de Craque')).toBe(1);
    expect(count(out, 'role="img" aria-label="7 de 12 votos de Craque"')).toBe(1);
    expect(/<div aria-hidden="true" data-testid="votes-meter"/.test(out)).toBe(true);
  });

  it('a placa entra depois das quatro placas de números (atraso maior que o da última)', () => {
    const out = renderToString(<CraqueNumbers player={craque(7)} voted={12} />);
    expect(out).toContain('--moment-delay:330ms'); // 4ª placa (Assist.)
    expect(out).toContain('--moment-delay:400ms'); // placa de votos
  });

  it('não aparece para quem não é Craque (mvpVotes nulo)', () => {
    const out = renderToString(<CraqueNumbers player={craque(null)} voted={12} />);
    expect(out).not.toContain('Votos de Craque');
  });

  it('não aparece sem o total de votos (abertura do pacote não muda)', () => {
    const out = renderToString(<CraqueNumbers player={craque(7)} />);
    expect(out).not.toContain('Votos de Craque');
  });

  it('1 voto concorda no singular', () => {
    expect(votesLabel(1, 1)).toBe('1 de 1 voto de Craque');
    expect(votesText(1, 1)).toBe('1 de 1 voto');
    expect(votesLabel(7, 12)).toBe('7 de 12 votos de Craque');
  });
});

describe('medidor de votos', () => {
  it('uma casa por voto enviado, as primeiras acesas', () => {
    const out = renderToString(<VotesMeter votes={7} voted={12} />);
    expect(count(out, 'data-lit="true"')).toBe(7);
    expect(count(out, 'data-lit="false"')).toBe(5);
    expect(out).toContain('data-mode="cells"');
  });

  it('as casas acesas acendem uma a uma, 60 ms entre elas', () => {
    const out = renderToString(<VotesMeter votes={3} voted={12} />);
    expect(out).toContain('--votes-delay:500ms');
    expect(out).toContain('--votes-delay:560ms');
    expect(out).toContain('--votes-delay:620ms');
    expect(out).not.toContain('--votes-delay:680ms');
  });

  it('2 votos enviados: duas casas', () => {
    const out = renderToString(<VotesMeter votes={2} voted={2} />);
    expect(count(out, 'data-lit="true"')).toBe(2);
    expect(count(out, 'data-lit="false"')).toBe(0);
  });

  it('exatamente 20 votos ainda são casas; 30 viram barra única proporcional', () => {
    expect(renderToString(<VotesMeter votes={5} voted={VOTES_METER_MAX_CELLS} />)).toContain(
      'data-mode="cells"',
    );
    const bar = renderToString(<VotesMeter votes={15} voted={30} />);
    expect(bar).toContain('data-mode="bar"');
    expect(bar).not.toContain('data-lit');
    expect(bar).toContain('width:50%');
  });

  it('votos acima do total não passam do medidor cheio', () => {
    const out = renderToString(<VotesMeter votes={15} voted={12} />);
    expect(count(out, 'data-lit="true"')).toBe(12);
  });
});
