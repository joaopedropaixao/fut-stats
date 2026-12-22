import { describe, expect, it } from 'vitest';
import { award, result, winner } from './fixtures';
import {
  announcement,
  awardNumber,
  cellLabel,
  cellState,
  initialScreen,
  newlyRevealed,
  nextToReveal,
  noneText,
  revealedCount,
  screenAfter,
  teamSlots,
  unlockedText,
  unitOf,
  unlockDelay,
  votesLine,
} from './reveal-logic';

const none = new Set<string>();

describe('estado das células', () => {
  it('trancado, liberado e aberto por mim', () => {
    expect(cellState(award('TOP_SCORER'), none)).toBe('locked');
    const open = award('TOP_SCORER', { winners: [winner('Leleco')] });
    expect(cellState(open, none)).toBe('ready');
    expect(cellState(open, new Set(['TOP_SCORER']))).toBe('open');
  });

  it('nome da célula para o leitor de tela', () => {
    const scorer = award('TOP_SCORER', { winners: [winner('Leleco')] });
    expect(cellLabel(scorer, 'open')).toBe('Artilheiro, aberto: Leleco');
    expect(cellLabel(scorer, 'ready')).toBe('Artilheiro, liberado, abrir');
    expect(cellLabel(award('PLAYER_OF_THE_YEAR'), 'locked')).toBe('Craque do Ano, trancado');
    expect(cellLabel(award('FORWARD', { winners: [] }), 'open')).toBe(
      'Melhor atacante, aberto: sem votos',
    );
  });
});

describe('próximo a liberar e contagem', () => {
  it('é o primeiro trancado na ordem; sem trancado, nenhum', () => {
    const r = result({ TOP_SCORER: [winner('a')], BEST_RATING: [winner('b')] });
    expect(nextToReveal(r.awards)?.category).toBe('TOP_ASSISTS');
    expect(revealedCount(r.awards)).toBe(2);
    expect(nextToReveal([award('TOP_SCORER', { winners: [] })])).toBeNull();
  });

  it('acha o que acabou de destrancar, com 60 ms entre células e teto de 600 ms', () => {
    const before = result({ TOP_SCORER: [winner('a')] }).awards;
    const after = result({ TOP_SCORER: [winner('a')], MOST_MVPS: [winner('b')] }).awards;
    expect(newlyRevealed(before, after)).toEqual(['MOST_MVPS']);
    expect(newlyRevealed(after, after)).toEqual([]);
    expect([0, 1, 10, 13].map(unlockDelay)).toEqual([0, 60, 600, 600]);
  });
});

describe('anúncio do que destrancou', () => {
  it('concorda com quantos saíram', () => {
    expect(unlockedText(['Mais Craques'])).toBe('Mais Craques liberado');
    expect(unlockedText(['Garçom', 'Paredão'])).toBe('Garçom, Paredão liberados');
    expect(unlockedText([])).toBe('');
  });
});

describe('o que a tela mostra', () => {
  const locked = result().awards;
  const one = result({ TOP_SCORER: [winner('a')] }).awards;

  it('nada liberado: jogador vê o pacote trancado; admin vai ao hub', () => {
    expect(initialScreen(locked, false, false)).toBe('locked');
    expect(initialScreen(locked, true, false)).toBe('hub');
  });

  it('com liberado: pacote principal na 1ª vez, depois direto ao hub', () => {
    expect(initialScreen(one, false, false)).toBe('pack');
    expect(initialScreen(one, false, true)).toBe('hub');
  });

  it('o pacote trancado destranca ao vivo; o hub não volta para o pacote', () => {
    expect(screenAfter('locked', one)).toBe('pack');
    expect(screenAfter('locked', locked)).toBe('locked');
    expect(screenAfter('hub', one)).toBe('hub');
  });
});

describe('carta', () => {
  it('número e unidade de cada prêmio', () => {
    expect(awardNumber(award('TOP_SCORER', { winners: [winner('a', { value: 14 })] }))).toBe('14');
    expect(awardNumber(award('TOP_GOALKEEPER', { winners: [winner('a', { value: 1.4 })] }))).toBe(
      '1,4',
    );
    expect(awardNumber(award('TOP_GOALKEEPER', { winners: [winner('a', { value: 1.25 })] }))).toBe(
      '1,25',
    );
    expect(awardNumber(award('BEST_RATING', { winners: [winner('a', { value: 8 })] }))).toBe('8,0');
    expect(awardNumber(award('FORWARD', { winners: [winner('a', { votes: 1 })] }))).toBe('1');
    expect(unitOf('TOP_SCORER', 1)).toBe('gol');
    expect(unitOf('TOP_SCORER', 14)).toBe('gols');
    expect(unitOf('TOP_GOALKEEPER', 1)).toBe('sofridos/jogo');
    expect(unitOf('BREAKTHROUGH', 1)).toBe('voto');
  });

  it('anúncio: quem e quanto, ou sem votos / ninguém', () => {
    expect(announcement(award('TOP_SCORER', { winners: [winner('Leleco', { value: 14 })] }))).toBe(
      'Artilheiro: Leleco, 14 gols',
    );
    expect(
      announcement(
        award('MOST_WINS', {
          winners: [winner('Nico', { value: 11 }), winner('Rafa', { value: 11 })],
        }),
      ),
    ).toBe('Mais vitórias: Nico e Rafa, 11 vitórias');
    expect(announcement(award('FORWARD', { winners: [] }))).toBe('Melhor atacante: sem votos');
    expect(announcement(award('TOP_GOALKEEPER', { winners: [] }))).toBe('Paredão: ninguém');
  });

  it('sem vencedor: "sem votos" na votação, "ninguém" nos números', () => {
    expect(noneText(award('FORWARD', { winners: [] })).title).toBe('Sem votos');
    expect(noneText(award('TOP_GOALKEEPER', { winners: [] }))).toEqual({
      title: 'Ninguém',
      why: 'Ninguém jogou o mínimo de rodadas no gol.',
    });
  });

  it('anúncio com números diferentes diz o de cada um', () => {
    const two = award('DEFENDERS', {
      picks: 2,
      winners: [winner('Nico', { votes: 8 }), winner('Rafa', { votes: 6 })],
    });
    expect(announcement(two)).toBe('Melhores zagueiros: Nico e Rafa, 8 e 6 votos');
  });

  it('vaga de 2 no minicampo e votos de cada um', () => {
    const two = award('DEFENDERS', {
      winners: [winner('Nico', { votes: 8 }), winner('Paredão', { votes: 6 })],
    });
    const slots = teamSlots('DEFENDERS', two.winners!);
    expect(slots.filter((s) => s.winners.length > 0).map((s) => s.tag)).toEqual(['ZAG', 'ZAG']);
    expect(votesLine(two)).toBe('Melhores zagueiros · 8 e 6 votos');
  });

  it('mais empatados que vagas: os que sobram dividem a última vaga', () => {
    const slots = teamSlots('MIDFIELDER', [winner('a'), winner('b')]);
    expect(slots.find((s) => s.winners.length > 0)?.winners.map((w) => w.nickname)).toEqual([
      'a',
      'b',
    ]);
  });
});
