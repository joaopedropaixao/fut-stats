import { CHRISTMAS_END } from '../../lib/natal';

/** O desenho pixel do aviso (cada um tem o seu em `news-window.tsx`). */
export type NewsArt = 'santa';

/**
 * Um aviso da janela de novidades: um dado. Para a próxima release, é só acrescentar outro com um `id` novo no FIM da
 * lista (o último é o mais novo). Ver `CONTEXT.md` ("Janela de novidades").
 */
export type Announcement = {
  /** O "já vi" fica por `id` no aparelho (nunca reaproveite um `id`). */
  id: string;
  title: string;
  body: string;
  art: NewsArt;
  /** O texto da tecla amarela que fecha a janela. */
  cta: string;
  /** Depois deste instante o aviso não aparece mais (opcional). */
  until?: Date;
};

/** Do mais antigo para o mais novo: com vários não vistos, só o último aparece. */
export const ANNOUNCEMENTS: readonly Announcement[] = [
  {
    id: 'natal-2026',
    title: 'HO HO HO! O NATAL CHEGOU NO APP!',
    body: 'Passei aqui pra avisar: o Fut Stats entrou no clima! Todo mundo ganhou gorro, o pacote virou presente e ainda tem figurinha de Natal pra mandar no grupo: é só ir no Perfil e tocar em "Figurinha de Natal". Ah, e quem for o próximo Perna de Pau que se prepare... Pra quem não foi bonzinho, não vai ter presente. Eu trouxe outra coisa. Feliz Natal!',
    art: 'santa',
    cta: 'BORA!',
    until: CHRISTMAS_END,
  },
];
