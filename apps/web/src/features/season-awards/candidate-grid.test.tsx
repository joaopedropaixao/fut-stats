import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CandidateGrid } from './candidate-grid';
import { candidate } from './fixtures';

const html = (chosen: string[]) =>
  renderToString(
    <CandidateGrid
      label="Melhores zagueiros"
      candidates={[candidate('rafa'), candidate('nico', true)]}
      chosen={chosen}
      onToggle={() => {}}
    />,
  );

describe('grade de rostos da cédula (V22, V24)', () => {
  it('cada rosto é um alvo de toque com o apelido inteiro, sem escolha de arrastar', () => {
    const out = html([]);
    expect(out).toContain('role="checkbox"');
    expect(out).toContain('min-h-28');
    expect(out).toContain('RAFA');
    expect(out).not.toContain('draggable');
  });

  it('o apelido fica numa linha só dentro do quadrado, inteiro, sem reticências (R15)', () => {
    const out = html([]);
    expect(out).toContain('whitespace-nowrap">RAFA');
    expect(out).toContain('min-w-0');
    expect(out).not.toContain('truncate');
    expect(out).not.toContain('text-ellipsis');
  });

  it('o escolhido leva o selo VOTO com o ✓ e o contorno dourado; os outros, não', () => {
    const out = html(['rafa']);
    expect(out).toContain('aria-checked="true"');
    expect(out).toContain('aria-checked="false"');
    expect(out.match(/Voto/g)?.length).toBe(1);
    expect(out).toContain('var(--color-gold)');
  });

  it('convidado leva o selo CONVIDADO; quem tem conta, não', () => {
    const out = html([]);
    expect(out.match(/Convidado/g)?.length).toBe(1);
  });
});
