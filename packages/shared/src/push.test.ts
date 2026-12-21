import { describe, expect, it } from 'vitest';
import {
  announcePushInputSchema,
  NOTIFICATION_TYPES,
  notificationContent,
  pushPayloadSchema,
  isPushServiceEndpoint,
  pushSubscriptionInputSchema,
  type NotificationData,
  type RoundNotificationType,
} from './index';

// 24 out 2026 é sábado; 12h UTC = 9h em Brasília (UTC-3, sem horário de verão).
const data: NotificationData = {
  groupId: 'g1',
  groupName: 'Pelada do Sábado',
  roundId: 'r13',
  roundNumber: 13,
  scheduledAt: '2026-10-24T12:00:00.000Z',
  votingDeadline: '2026-10-25T00:00:00.000Z',
};

describe('notificationContent', () => {
  it('C21: ROUND_CREATED traz a data real da rodada e abre o detalhe', () => {
    expect(notificationContent('ROUND_CREATED', data)).toEqual({
      type: 'ROUND_CREATED',
      title: 'Pelada do Sábado',
      body: 'Rodada 13 marcada: sáb, 24 out, 9h. Confirme sua presença.',
      url: '/rodadas/r13?grupo=g1',
      tag: 'ROUND_CREATED:r13',
    });
  });

  it('C21: TEAMS_PUBLISHED abre a aba Times', () => {
    expect(notificationContent('TEAMS_PUBLISHED', data)).toEqual({
      type: 'TEAMS_PUBLISHED',
      title: 'Pelada do Sábado',
      body: 'Os times da rodada 13 saíram. Veja em que time você joga.',
      url: '/times?grupo=g1',
      tag: 'TEAMS_PUBLISHED:r13',
    });
  });

  it('C21: VOTING_OPENED diz o prazo real e abre a votação', () => {
    expect(notificationContent('VOTING_OPENED', data)).toEqual({
      type: 'VOTING_OPENED',
      title: 'Pelada do Sábado',
      body: 'Votação aberta. Dê suas notas até sáb às 21h.',
      url: '/rodadas/r13/votar?grupo=g1',
      tag: 'VOTING_OPENED:r13',
    });
  });

  it('C21: RESULT_OUT chama para o pacote e não revela o Craque', () => {
    const content = notificationContent('RESULT_OUT', data);
    expect(content).toEqual({
      type: 'RESULT_OUT',
      title: 'Pelada do Sábado',
      body: 'O resultado da rodada 13 saiu. Quem foi o craque?',
      url: '/rodadas/r13/resultado?grupo=g1',
      tag: 'RESULT_OUT:r13',
    });
  });

  it('C21: o dia da semana vem da data, nunca fixo, e a hora quebrada leva os minutos', () => {
    const sunday = notificationContent('ROUND_CREATED', {
      ...data,
      scheduledAt: '2026-11-01T12:30:00.000Z',
    });
    expect(sunday.body).toBe('Rodada 13 marcada: dom, 1 nov, 9h30. Confirme sua presença.');
    const deadline = notificationContent('VOTING_OPENED', {
      ...data,
      votingDeadline: '2026-11-02T12:30:00.000Z',
    });
    expect(deadline.body).toBe('Votação aberta. Dê suas notas até seg às 9h30.');
  });

  it('C21: a data usa o fuso de Brasília (virada de dia perto da meia-noite UTC)', () => {
    // 02h UTC de domingo ainda é sábado 23h em Brasília
    const late = notificationContent('ROUND_CREATED', {
      ...data,
      scheduledAt: '2026-10-25T02:00:00.000Z',
    });
    expect(late.body).toBe('Rodada 13 marcada: sáb, 24 out, 23h. Confirme sua presença.');
  });

  it('C21: sem prazo informado, a votação aberta não inventa data', () => {
    const { votingDeadline: _ignored, ...withoutDeadline } = data;
    void _ignored;
    expect(notificationContent('VOTING_OPENED', withoutDeadline).body).toBe(
      'Votação aberta. Dê suas notas.',
    );
  });

  it('C21: todo aviso de rodada gera um payload que o schema aceita e a tag é tipo:rodada', () => {
    for (const type of NOTIFICATION_TYPES.filter(
      (t): t is RoundNotificationType =>
        t !== 'POST_PUBLISHED' && t !== 'AWARDS_OPENED' && t !== 'AWARDS_REVEALED',
    )) {
      const content = notificationContent(type, data);
      expect(pushPayloadSchema.parse(content)).toEqual(content);
      expect(content.type).toBe(type);
      expect(content.tag).toBe(`${type}:r13`);
      expect(content.url).toContain('?grupo=g1');
    }
  });
});

describe('notificationContent: resenha publicada', () => {
  const post = {
    groupId: 'g1',
    groupName: 'Pelada do Sábado',
    postId: 'p7',
    authorNickname: 'Dedé',
    postTitle: 'Que jogo, rapaziada' as string | null,
  };

  it('resenha-aberta C16: texto com o apelido e o título, abre o Feed e a tag leva a resenha', () => {
    const content = notificationContent('POST_PUBLISHED', post);
    expect(content).toEqual({
      type: 'POST_PUBLISHED',
      title: 'Pelada do Sábado',
      body: 'Dedé publicou uma resenha: "Que jogo, rapaziada"',
      url: '/?grupo=g1',
      tag: 'POST_PUBLISHED:p7',
    });
    expect(pushPayloadSchema.parse(content)).toEqual(content);
  });

  it('resenha-aberta C18: resenha sem título diz "<apelido> publicou uma resenha no Feed."', () => {
    expect(notificationContent('POST_PUBLISHED', { ...post, postTitle: null }).body).toBe(
      'Dedé publicou uma resenha no Feed.',
    );
  });

  it('resenha-aberta C18: o título vai inteiro (60 caracteres) e o grupo vai codificado na url', () => {
    const title = 'a'.repeat(60);
    const content = notificationContent('POST_PUBLISHED', {
      ...post,
      groupId: 'g 1&x',
      postTitle: title,
    });
    expect(content.body).toBe(`Dedé publicou uma resenha: "${title}"`);
    expect(content.url).toBe('/?grupo=g%201%26x');
  });
});

describe('notificationContent: premiação da temporada', () => {
  const awards = {
    groupId: 'g1',
    groupName: 'Pelada do Sábado',
    season: 2026,
    // sáb 26 dez 2026, 23h59 em Brasília
    deadline: '2026-12-27T02:59:00.000Z',
  };

  it('premios-votacao V9: votação aberta diz o prazo real, abre a premiação e tem tag por grupo e temporada', () => {
    const content = notificationContent('AWARDS_OPENED', awards);
    expect(content).toEqual({
      type: 'AWARDS_OPENED',
      title: 'Pelada do Sábado',
      body: 'A votação dos melhores do ano abriu. Vote até sáb às 23h59.',
      url: '/premiacao/2026?grupo=g1',
      tag: 'AWARDS_OPENED:g1:2026',
    });
    expect(pushPayloadSchema.parse(content)).toEqual(content);
  });

  it('premios-votacao V18: liberada não revela vencedor e a tag é por grupo e temporada', () => {
    const content = notificationContent('AWARDS_REVEALED', awards);
    expect(content).toEqual({
      type: 'AWARDS_REVEALED',
      title: 'Pelada do Sábado',
      body: 'A premiação dos melhores do ano foi liberada. Vem ver quem levou!',
      url: '/premiacao/2026?grupo=g1',
      tag: 'AWARDS_REVEALED:g1:2026',
    });
    expect(pushPayloadSchema.parse(content)).toEqual(content);
  });

  it('sem prazo informado, a votação aberta não inventa data', () => {
    const { deadline: _ignored, ...withoutDeadline } = awards;
    void _ignored;
    expect(notificationContent('AWARDS_OPENED', withoutDeadline).body).toBe(
      'A votação dos melhores do ano abriu. Vote agora.',
    );
  });
});

describe('pushSubscriptionInputSchema', () => {
  const keys = { p256dh: 'abc', auth: 'def' };
  it('aceita o JSON do navegador e recusa http, endpoint grande e corpo sem keys', () => {
    expect(
      pushSubscriptionInputSchema.safeParse({
        endpoint: 'https://fcm.googleapis.com/fcm/send/x',
        keys,
      }).success,
    ).toBe(true);
    expect(
      pushSubscriptionInputSchema.safeParse({
        endpoint: 'http://fcm.googleapis.com/fcm/send/x',
        keys,
      }).success,
    ).toBe(false);
    expect(
      pushSubscriptionInputSchema.safeParse({
        endpoint: `https://fcm.googleapis.com/fcm/send/${'a'.repeat(2000)}`,
        keys,
      }).success,
    ).toBe(false);
    expect(
      pushSubscriptionInputSchema.safeParse({ endpoint: 'https://fcm.googleapis.com/fcm/send/x' })
        .success,
    ).toBe(false);
  });
});

describe('isPushServiceEndpoint', () => {
  it('aceita os serviços de push do Google, da Mozilla, da Apple e da Microsoft', () => {
    for (const endpoint of [
      'https://fcm.googleapis.com/fcm/send/abc',
      'https://updates.push.services.mozilla.com/wpush/v2/abc',
      'https://web.push.apple.com/QGx',
      'https://wns2-by3p.notify.windows.com/w/?token=abc',
    ])
      expect(isPushServiceEndpoint(endpoint), endpoint).toBe(true);
  });

  it('recusa host interno, outro host, porta, usuário e o sufixo sem o ponto (SSRF)', () => {
    for (const endpoint of [
      'https://localhost/push',
      'https://127.0.0.1/push',
      'https://169.254.169.254/latest/meta-data',
      'https://api.internal/push',
      'https://push.example.com/x',
      'https://fcm.googleapis.com:8443/fcm/send/abc',
      'https://user:pass@fcm.googleapis.com/fcm/send/abc',
      'https://evilpush.apple.com/x',
      'https://fcm.googleapis.com.evil.com/x',
      'https://fcm.googleapis.com./x',
      'https://[::1]/x',
      'https://fcm.googleapis.com\\@evil.com/x',
      'http://fcm.googleapis.com/fcm/send/abc',
      'não é url',
    ])
      expect(isPushServiceEndpoint(endpoint), endpoint).toBe(false);
    expect(
      pushSubscriptionInputSchema.safeParse({
        endpoint: 'https://169.254.169.254/latest/meta-data',
        keys: { p256dh: 'abc', auth: 'def' },
      }).success,
    ).toBe(false);
  });
});

describe('announcePushInputSchema', () => {
  it('url é opcional (padrão "/"), título e texto são aparados e têm limite', () => {
    expect(announcePushInputSchema.parse({ title: ' Oi ', body: 'Texto' })).toEqual({
      title: 'Oi',
      body: 'Texto',
      url: '/',
    });
    expect(
      announcePushInputSchema.parse({ title: 'a'.repeat(60), body: 'b'.repeat(160) }),
    ).toMatchObject({
      url: '/',
    });
    for (const bad of [
      { title: '', body: 'x' },
      { title: '   ', body: 'x' },
      { title: 'a'.repeat(61), body: 'x' },
      { title: 'x', body: '' },
      { title: 'x', body: 'b'.repeat(161) },
      { title: 'x', body: 'y', url: 'rodadas' },
      { title: 'x', body: 'y', url: '//evil.com' },
      { title: 'x', body: 'y', url: 'https://evil.com' },
    ])
      expect(announcePushInputSchema.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    expect(announcePushInputSchema.parse({ title: 'x', body: 'y', url: '/rodadas?a=1' }).url).toBe(
      '/rodadas?a=1',
    );
  });
});
