import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR } from '../../lib/avatar';
import { MemberAvatar } from './member-avatar';

const mine = { ...DEFAULT_AVATAR, shirt: 'RED_BLACK_HOOPS' } as const;
const RED = '#c8102e';

describe('MemberAvatar (camiseta pessoal onde não há time)', () => {
  it('mostra a camiseta pessoal (ranking, feed, rodada, elenco)', () => {
    expect(renderToString(<MemberAvatar nickname="Zé" avatar={mine} />)).toContain(RED);
  });

  it('o banco de quem ainda não tem time usa a camisa neutra', () => {
    const html = renderToString(<MemberAvatar nickname="Zé" avatar={mine} neutralShirt />);
    expect(html).not.toContain(RED);
    expect(html).toBe(
      renderToString(<MemberAvatar nickname="Zé" avatar={DEFAULT_AVATAR} neutralShirt />),
    );
  });
});
