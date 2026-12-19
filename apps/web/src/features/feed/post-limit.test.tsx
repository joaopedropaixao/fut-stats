import { POST_DAILY_LIMIT_LABEL } from '@fut-stats/shared';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PostLimitNote } from './post-limit';

describe('limite de resenhas do dia (C25)', () => {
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
