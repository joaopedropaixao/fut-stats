import { describe, expect, it } from 'vitest';
import { CHRISTMAS_END } from '../../lib/natal';
import { STICKER_BUTTON_LABEL } from '../natal/sticker-data';
import { ANNOUNCEMENTS, type Announcement } from './announcements';
import { pickAnnouncement } from './news-rule';

const ann = (id: string, until?: Date): Announcement => ({
  id,
  title: `Título ${id}`,
  body: `Texto ${id}`,
  art: 'santa',
  cta: 'BORA!',
  until,
});

const NOW = new Date('2026-12-20T12:00:00-03:00');

describe('janela de novidades: qual aviso mostrar', () => {
  it('C34: aparelho que nunca viu: mostra o aviso e o marca como visto', () => {
    const a = ann('natal-2026', CHRISTMAS_END);
    expect(pickAnnouncement([a], new Set(), NOW)).toEqual({ show: a, markSeen: ['natal-2026'] });
  });

  it('já visto não volta', () => {
    expect(pickAnnouncement([ann('a')], new Set(['a']), NOW)).toEqual({ show: null, markSeen: [] });
  });

  it('C36: dois avisos não vistos e valendo: só o mais novo (o último da lista) aparece, e os dois ficam vistos', () => {
    const velho = ann('velho');
    const novo = ann('novo');
    expect(pickAnnouncement([velho, novo], new Set(), NOW)).toEqual({
      show: novo,
      markSeen: ['velho', 'novo'],
    });
  });

  it('C37: aviso com `until` vencido não aparece (e depois do fim vale o instante exato)', () => {
    const a = ann('natal-2026', CHRISTMAS_END);
    expect(pickAnnouncement([a], new Set(), new Date('2027-01-07T00:00:00-03:00'))).toEqual({
      show: null,
      markSeen: [],
    });
    // ainda vale no último instante
    expect(pickAnnouncement([a], new Set(), CHRISTMAS_END).show).toBe(a);
  });

  it('o aviso vencido não tapa um mais antigo que ainda vale', () => {
    const valendo = ann('valendo');
    const vencido = ann('vencido', new Date('2026-12-01T00:00:00Z'));
    expect(pickAnnouncement([valendo, vencido], new Set(), NOW).show).toBe(valendo);
  });

  it('sem aviso nenhum: nada', () => {
    expect(pickAnnouncement([], new Set(), NOW)).toEqual({ show: null, markSeen: [] });
  });
});

describe('o primeiro aviso: natal-2026', () => {
  const natal = ANNOUNCEMENTS.find((a) => a.id === 'natal-2026')!;

  it('vale até o fim do Natal, com o título, o texto e o botão do dono', () => {
    expect(natal.until?.getTime()).toBe(CHRISTMAS_END.getTime());
    expect(natal.title).toBe('HO HO HO! O NATAL CHEGOU NO APP!');
    expect(natal.body).toBe(
      'Passei aqui pra avisar: o Fut Stats entrou no clima! Todo mundo ganhou gorro, o pacote virou presente e ainda tem figurinha de Natal pra mandar no grupo: é só ir no Perfil e tocar em "Figurinha de Natal". Ah, e quem for o próximo Perna de Pau que se prepare... Pra quem não foi bonzinho, não vai ter presente. Eu trouxe outra coisa. Feliz Natal!',
    );
    expect(natal.cta).toBe('BORA!');
    // o nome do botão que a janela manda tocar é o do botão do Perfil
    expect(natal.body).toContain(`tocar em "${STICKER_BUTTON_LABEL}"`);
    expect(natal.art).toBe('santa');
  });

  it('a surpresa fica para o resultado: a janela não cita o Estraga-Natal nem o duende', () => {
    for (const text of [natal.title, natal.body, natal.cta]) {
      expect(text).not.toMatch(/estraga|duende|goblin|rabugent/i);
    }
  });

  it('os ids são únicos (o "já vi" é por id)', () => {
    expect(new Set(ANNOUNCEMENTS.map((a) => a.id)).size).toBe(ANNOUNCEMENTS.length);
  });
});
