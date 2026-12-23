import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { award, winner } from './fixtures';
import { SelectionStage } from './selection-stage';

// Sem DOM não há como tocar na carta: o campo já nasce com a primeira posição revelada
vi.mock('./selection', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./selection')>()),
  startState: () => ({ phase: 'field', done: 1, entry: null, instant: false }),
}));

describe('campo com empate numa vaga de 2 (S13)', () => {
  const html = renderToString(
    <SelectionStage
      team={[
        award('DEFENDERS', {
          picks: 2,
          winners: [
            winner('Rafa', { votes: 7 }),
            winner('Dedé', { votes: 5 }),
            winner('Guga', { votes: 5 }),
          ],
        }),
      ]}
      season={2026}
      seasonNumber={1}
      groupName="Pelada"
      reopened={false}
      onPhoto={() => {}}
      onBack={() => {}}
    />,
  );
  const slots = html.split('data-slot="ZAG"').slice(1);

  it('quem venceu sozinho não leva EMPATE; só a vaga dos empatados', () => {
    expect(slots).toHaveLength(2);
    expect(html.split('data-slot-tie')).toHaveLength(2);
    expect(slots[0]).toContain('Rafa');
    expect(slots[0]).not.toContain('data-slot-tie');
    expect(slots[1]).toContain('Dedé');
    expect(slots[1]).toContain('Guga');
    expect(slots[1]).toContain('data-slot-tie');
  });
});
