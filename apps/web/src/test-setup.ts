import { vi } from 'vitest';

/**
 * Os testes não dependem do dia em que rodam: fora do teste do próprio `natal.ts`, o app abre fora do período do
 * Natal (sem gorro, sem faixa). Quem testa o Natal liga com `vi.mocked(useChristmas).mockReturnValue(true)` ou passa
 * `hat` direto.
 */
vi.mock('./lib/natal', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./lib/natal')>()),
  christmasAtOpen: vi.fn(() => false),
  useChristmas: vi.fn(() => false),
}));
