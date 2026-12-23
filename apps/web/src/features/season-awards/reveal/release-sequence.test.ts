import { describe, expect, it, vi } from 'vitest';
import { releaseInOrder } from './release-sequence';

const taken = new Error('já liberado');
const isTaken = (e: unknown) => e === taken;

describe('liberar a Seleção (S10, S11)', () => {
  it('um por vez, na ordem, e devolve a última resposta', async () => {
    const log: string[] = [];
    const reveal = vi.fn(async (c: string) => {
      log.push(`início ${c}`);
      await Promise.resolve();
      log.push(`fim ${c}`);
      return c;
    });
    await expect(releaseInOrder(['GOL', 'ZAG'], reveal, isTaken)).resolves.toBe('ZAG');
    expect(log).toEqual(['início GOL', 'fim GOL', 'início ZAG', 'fim ZAG']);
  });

  it('falha no meio para a sequência e sobe o erro', async () => {
    const reveal = vi.fn(async (c: string) => {
      if (c === 'ZAG') throw new Error('rede');
      return c;
    });
    await expect(releaseInOrder(['GOL', 'ZAG', 'ALA'], reveal, isTaken)).rejects.toThrow('rede');
    expect(reveal).toHaveBeenCalledTimes(2);
  });

  it('"já liberado" pula para a próxima; todas já liberadas não é erro', async () => {
    const reveal = vi.fn(async (c: string) => {
      if (c === 'GOL') throw taken;
      return c;
    });
    await expect(releaseInOrder(['GOL', 'ZAG'], reveal, isTaken)).resolves.toBe('ZAG');
    await expect(releaseInOrder(['GOL'], reveal, isTaken)).resolves.toBeNull();
  });
});
