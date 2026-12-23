import { describe, expect, it, vi } from 'vitest';
import { singleFlight } from './single-flight';
import { skipsByKey, stageNext } from './stage-machine';

describe('palco da entrada (R14)', () => {
  it('toque, "Pular", Enter/Espaço e o fim do tempo vão direto à carta', () => {
    for (const event of ['tap', 'skip', 'key', 'timeout'] as const) {
      expect(stageNext('prop', event)).toBe('card');
    }
    expect(skipsByKey('Enter', false)).toBe(true);
    expect(skipsByKey(' ', false)).toBe(true);
    expect(skipsByKey('Tab', false)).toBe(false);
    // numa tecla, o Enter é o clique dela
    expect(skipsByKey('Enter', true)).toBe(false);
  });

  it('a carta não avança sozinha: nada a tira da tela', () => {
    for (const event of ['tap', 'skip', 'key', 'timeout'] as const) {
      expect(stageNext('card', event)).toBe('card');
    }
  });
});

describe('um pedido de liberar por vez', () => {
  it('o segundo clique durante o pedido não dispara outro; depois da resposta, dispara', () => {
    let done = () => {};
    const start = vi.fn((_input: string, finish: () => void) => {
      done = finish;
    });
    const send = singleFlight(start);
    expect(send('a')).toBe(true);
    expect(send('a')).toBe(false);
    expect(send('b')).toBe(false);
    expect(start).toHaveBeenCalledTimes(1);
    done();
    expect(send('b')).toBe(true);
    expect(start).toHaveBeenCalledTimes(2);
  });
});
