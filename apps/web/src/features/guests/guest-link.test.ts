import { describe, expect, it } from 'vitest';
import { claimShareText, claimUrl, claimWhatsappUrl } from './guest-link';

describe('link do convidado', () => {
  it('monta o link /vincular/<código> sobre a origem', () => {
    expect(claimUrl('https://fut.app', 'Ab_c-9')).toBe('https://fut.app/vincular/Ab_c-9');
  });

  it('a mensagem leva o apelido, a pelada e o link; o WhatsApp a codifica', () => {
    const link = claimUrl('https://fut.app', 'abc');
    const text = claimShareText('Zé', 'Pelada do Bairro', link);
    expect(text).toContain('Zé');
    expect(text).toContain('Pelada do Bairro');
    expect(text).toContain(link);
    const wa = claimWhatsappUrl(text);
    expect(wa.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(wa.split('text=')[1]!)).toBe(text);
  });
});
