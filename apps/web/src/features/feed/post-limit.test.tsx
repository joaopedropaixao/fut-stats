import { POST_DAILY_LIMIT_LABEL } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PostLimitNote } from './post-limit';
import { postsLeftText } from './posts-left';

describe('limite de resenhas do dia (C24, C25)', () => {
  it('concorda no singular e no plural', () => {
    expect(postsLeftText(1)).toBe('Você ainda pode publicar 1 resenha hoje.');
    expect(postsLeftText(2)).toBe('Você ainda pode publicar 2 resenhas hoje.');
  });

  it('o quadro usa a mensagem do contrato, com contorno de 3px e sombra dura', () => {
    const html = renderToString(<PostLimitNote id="limite" />);
    expect(html).toContain(POST_DAILY_LIMIT_LABEL);
    expect(html).toContain('Você já publicou 2 resenhas hoje. Amanhã tem mais.');
    expect(html).toContain('border-[3px]');
    expect(html).toContain('border-border-strong');
    expect(html).toContain('shadow-[3px_3px_0_0_#000]');
    expect(html).toContain('id="limite"');
  });
});
