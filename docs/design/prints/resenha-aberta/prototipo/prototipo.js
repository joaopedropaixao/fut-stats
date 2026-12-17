// Para rodar no Playwright (`browser_run_code`), tire o `;` do fim (o formatador o põe).
// Protótipo da fatia resenha-aberta (Portão 1). Não é código do app: roda no Playwright (`browser_run_code`) por cima
// das telas reais, logado como um jogador (Dedé), e adultera só as respostas da API no navegador para mostrar a proposta:
// - /api/me com o papel ADMIN só para a tela liberar "Nova resenha" e o formulário (o jogador vê o mesmo que o admin);
// - /posts com uma resenha do próprio Dedé no topo e o "⋯" em todas (compartilhar vale para todos);
// - POST /posts com 409 POST_DAILY_LIMIT para o aviso do limite.
async (page) => {
  const OUT =
    '/Users/joaopedropaixao/orca/workspaces/fut-stats/votos-do-craque/docs/design/prints/resenha-aberta/prototipo/';
  const DEDE = 'cmxrqf5cq000ciuqiohxd3ev4';
  const hideTabs = () =>
    page.addStyleTag({ content: 'nav[aria-label="Principal"]{display:none!important}' });
  const closeDialog = async () => {
    await page.waitForTimeout(700);
    if (await page.getByRole('dialog').count()) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  };

  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await page.route('**/api/me', async (route) => {
    const res = await route.fetch();
    const j = await res.json();
    for (const g of j.groups) g.role = 'ADMIN';
    await route.fulfill({ response: res, json: j });
  });
  await page.route(/\/api\/groups\/[^/]+\/posts(\?.*)?$/, async (route) => {
    if (route.request().method() === 'POST') {
      return route.fulfill({
        status: 409,
        json: {
          code: 'POST_DAILY_LIMIT',
          message: 'Você já publicou 2 resenhas hoje. Amanhã tem mais.',
        },
      });
    }
    const res = await route.fetch();
    const j = await res.json();
    const mine = {
      ...j.items[1],
      id: 'prototipo-dede',
      title: 'Que jogo, rapaziada',
      body: 'Virada no último lance, com direito a gol contra do Vini.\nSábado que vem tem revanche.',
      author: {
        membershipId: DEDE,
        nickname: 'Dedé',
        role: 'PLAYER',
        avatar: { skin: 'LIGHT', hair: 'MOHAWK', hairColor: 'BROWN', beard: 'NONE', shirt: 'RED' },
      },
      createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      editedAt: null,
      commentCount: 0,
      myReaction: null,
    };
    j.items = [mine, ...j.items].map((p) => ({ ...p, canManage: true }));
    await route.fulfill({ response: res, json: j });
  });

  for (const w of [390, 320]) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto('http://localhost:5273/');
    await closeDialog();
    await hideTabs();
    await page.locator('#resenhas').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await page
      .locator('section[aria-labelledby="resenhas"]')
      .screenshot({ path: `${OUT}p1-feed-jogador-${w}.png` });
  }

  // Menu da própria resenha: Editar, Compartilhar, Apagar
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:5273/');
  await closeDialog();
  await hideTabs();
  await page.getByRole('button', { name: 'Mais opções da resenha de Dedé' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}p2-menu-propria-390.png` });
  await page.keyboard.press('Escape');

  // Menu da resenha de outro: só Compartilhar
  await page.getByRole('button', { name: 'Mais opções da resenha de Carlão' }).first().click();
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[role="menuitem"], [role="menu"] button')) {
      if (/Editar|Apagar/.test(el.textContent ?? '')) el.remove();
    }
  });
  await page.screenshot({ path: `${OUT}p3-menu-outra-390.png` });
  await page.keyboard.press('Escape');

  // Limite de 2 por dia: a tecla fica apagada e o aviso aparece embaixo do título
  await page.evaluate(() => {
    const link = document.querySelector(
      'section[aria-labelledby="resenhas"] a[href="/resenhas/nova"]',
    );
    if (!link) return;
    const key = document.createElement('span');
    key.className = link.className;
    key.innerHTML = link.innerHTML;
    key.style.opacity = '0.45';
    key.style.pointerEvents = 'none';
    key.setAttribute('aria-disabled', 'true');
    link.replaceWith(key);
    const head = key.parentElement;
    const note = document.createElement('p');
    note.className =
      'basis-full border-[3px] border-border-strong bg-surface px-3 py-2 text-sm text-text-muted shadow-[3px_3px_0_0_#000]';
    note.textContent = 'Você já publicou 2 resenhas hoje. Amanhã tem mais.';
    head.appendChild(note);
  });
  await page.locator('#resenhas').scrollIntoViewIfNeeded();
  await page
    .locator('section[aria-labelledby="resenhas"] > div')
    .first()
    .screenshot({ path: `${OUT}p4-limite-390.png` });

  // Formulário do jogador, com o que ainda dá hoje, e o erro do limite ao publicar
  for (const w of [390, 320]) {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto('http://localhost:5273/resenhas/nova');
    await closeDialog();
    await hideTabs();
    await page.evaluate(() => {
      const submit = [...document.querySelectorAll('button')].find((b) =>
        /Publicar/.test(b.textContent ?? ''),
      );
      if (!submit) return;
      const hint = document.createElement('p');
      hint.className = 'text-sm text-text-muted';
      hint.textContent = 'Você ainda pode publicar 1 resenha hoje.';
      submit.before(hint);
    });
    await page.getByLabel('Título').fill('Resenha do jogo de sábado');
    await page.getByLabel('Texto').fill('Que jogo! Dedé no gol fechou tudo.');
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}p5-form-jogador-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: /Publicar/ }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}p6-erro-limite-390.png` });

  await page.unrouteAll({ behavior: 'ignoreErrors' });
  return 'ok';
};
