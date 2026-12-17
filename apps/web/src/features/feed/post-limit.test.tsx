import { POST_DAILY_LIMIT_LABEL } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PostLimitNote } from './post-limit';
import { ApiError } from '../../lib/api';
import { isDailyLimitError, postsLeftText, showPostsLeft } from './posts-left';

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

  it('a linha de vagas aparece só com vaga sobrando e sem o limite estourado nesta tela', () => {
    expect(showPostsLeft(2, false)).toBe(true);
    expect(showPostsLeft(1, false)).toBe(true);
    expect(showPostsLeft(0, false)).toBe(false);
    expect(showPostsLeft(null, false)).toBe(false);
    expect(showPostsLeft(undefined, false)).toBe(false);
  });

  it('depois do 409 POST_DAILY_LIMIT a linha some, mesmo com vagas na primeira leitura', () => {
    const limit = new ApiError(409, '/groups/g/posts', {
      code: 'POST_DAILY_LIMIT',
      message: POST_DAILY_LIMIT_LABEL,
    });
    expect(isDailyLimitError(limit)).toBe(true);
    expect(showPostsLeft(1, isDailyLimitError(limit))).toBe(false);
    expect(showPostsLeft(2, isDailyLimitError(limit))).toBe(false);
  });

  it('outros erros (internet, validação, outro 409) não mexem na linha', () => {
    expect(isDailyLimitError(new TypeError('Failed to fetch'))).toBe(false);
    expect(isDailyLimitError(new ApiError(400, '/p', { code: 'VALIDATION', message: 'x' }))).toBe(
      false,
    );
    expect(isDailyLimitError(new ApiError(409, '/p', { code: 'OUTRO' }))).toBe(false);
    expect(isDailyLimitError(new ApiError(500, '/p'))).toBe(false);
    expect(showPostsLeft(1, isDailyLimitError(new TypeError('x')))).toBe(true);
  });
});
