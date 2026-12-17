// Protótipo do tema natalino aplicado por cima das telas reais (Portão 1, 3ª rodada, passada do impeccable).
// Não é código do app: roda no navegador (Playwright `evaluate`) para tirar os prints de antes e depois.
// Uso: window.__natal(), depois de cada navegação. Idempotente.
window.__natal = function natal() {
  const RED = '#d2001f';
  const RED_DEEP = '#8f0016';
  const SNOW = '#ffffff';
  const SNOW_SHADE = '#a9b8cc';
  const ICE = '#dbe7f5';
  const FUR_SHADE = '#d9d2c3';
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;

  // 1. Fundo Noite para todos, holofote vermelho
  root.dataset.theme = 'night';
  root.dataset.natal = '';

  function rng(seed) {
    let s = seed;
    return () => (s = (s * 9301 + 49297) % 233280) / 233280;
  }
  const rects = (cells) =>
    cells
      .map(([x, y, w, h, f]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`)
      .join('');

  if (!document.getElementById('natal-css')) {
    const st = document.createElement('style');
    st.id = 'natal-css';
    st.textContent = `
      :root[data-natal] { --color-floodlight: rgb(210 0 31 / 44%); }
      :root[data-natal] main { position: relative; z-index: 1; }
      :root[data-natal] body { padding-top: 26px; }
      .natal-top { position: absolute; left: 0; right: 0; top: 0; height: 40px; z-index: 2; pointer-events: none; }
      .natal-top .band { height: 10px; background: linear-gradient(${RED} 40%, ${RED_DEEP}); }
      .natal-top svg { display: block; }
      .natal-lights { position: absolute; left: 0; top: 16px; }
      .natal-bulb { animation: natal-blink 1.2s steps(1, end) infinite; }
      .natal-bulb.b1 { animation-delay: -0.6s; }
      @keyframes natal-blink { 50% { opacity: 0.35; } }
      .natal-snow { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
      .natal-snow i { position: absolute; background: #fff; animation: natal-fall linear infinite; }
      @keyframes natal-fall { from { transform: translateY(-40px); } to { transform: translateY(110vh); } }
      .natal-cap { position: absolute; left: -3px; right: -3px; top: -14px; pointer-events: none; z-index: 1; line-height: 0; }
      .natal-ground { position: fixed; left: 0; right: 0; bottom: 0; height: 30px; z-index: 39; pointer-events: none; line-height: 0; }
      .natal-end { display: flex; justify-content: center; align-items: flex-end; gap: 6px; padding: 24px 0 8px; line-height: 0; }
      .natal-ribbon { display: inline-flex; gap: 8px; align-items: center; margin-left: 10px; vertical-align: middle; padding: 2px 8px;
        background: ${RED}; color: #fff; border: 2px solid #000; font-family: var(--font-pixel, Silkscreen); font-size: 16px; line-height: 1.25; }
      .natal-hat-mini { position: absolute; pointer-events: none; line-height: 0; }
      @media (prefers-reduced-motion: reduce) {
        .natal-bulb, .natal-snow i { animation: none !important; }
      }
    `;
    document.head.appendChild(st);
  }

  // 2. Faixa fina no topo: pelúcia em gomos + pisca-pisca. Rola com a página (não rouba espaço fixo).
  if (!document.querySelector('.natal-top')) {
    const w = Math.max(320, window.innerWidth);
    const U = 3;
    const n = Math.ceil(w / U);
    const lobe = [1, 2, 3, 3, 3, 3, 2, 1];
    const r = rng(5);
    const fur = [];
    for (let x = 0; x < n;) {
      const ww = lobe.length + Math.floor(r() * 3) - 1;
      const extra = r() < 0.35 ? 1 : 0;
      for (let i = 0; i < ww && x < n; i++, x++) {
        const b = lobe[Math.min(i, lobe.length - 1)];
        const hh = b + (b >= 3 ? extra : 0);
        fur.push([x, 0, 1, hh - 1, SNOW], [x, hh - 1, 1, 1, FUR_SHADE]);
      }
    }
    const bulbs = [RED, '#e8a93a', '#22c55e', '#f3ead3'];
    let lights = '';
    const sag = (x) => Math.round(2 * Math.sin((Math.PI * (x % 26)) / 26));
    for (let x = 0; x < n; x++)
      lights += `<rect x="${x}" y="${sag(x)}" width="1" height="1" fill="#2b1a10"/>`;
    for (let i = 0, x = 5; x < n - 2; i++, x += 7) {
      const y = sag(x) + 1;
      const c = bulbs[i % 4];
      lights += `<g class="natal-bulb b${i % 2}"><rect x="${x - 1}" y="${y + 1}" width="4" height="4" fill="${c}" opacity=".25"/><rect x="${x}" y="${y}" width="2" height="1" fill="#555"/><rect x="${x}" y="${y + 1}" width="2" height="3" fill="${c}"/></g>`;
    }
    const top = document.createElement('div');
    top.className = 'natal-top';
    top.setAttribute('aria-hidden', 'true');
    top.innerHTML = `<div class="band"></div><svg width="${n * U}" height="${4 * U}" viewBox="0 0 ${n} 4" shape-rendering="crispEdges">${rects(fur)}</svg>
      <svg class="natal-lights" width="${n * U}" height="${8 * U}" viewBox="0 0 ${n} 8" shape-rendering="crispEdges">${lights}</svg>`;
    document.body.prepend(top);
  }

  // 3. Neve caindo, atrás do conteúdo: aparece só nos vãos entre os cards
  if (!document.querySelector('.natal-snow')) {
    const r = rng(11);
    const snow = document.createElement('div');
    snow.className = 'natal-snow';
    snow.setAttribute('aria-hidden', 'true');
    let html = '';
    for (let i = 0; i < 34; i++) {
      const big = r() < 0.3;
      const z = big ? 4 : 2;
      const dur = 9 + r() * 10;
      html += `<i style="left:${Math.floor(r() * 100)}%;top:${Math.floor(r() * 100)}%;width:${z}px;height:${z}px;opacity:${big ? 0.7 : 0.4};animation-duration:${dur.toFixed(1)}s;animation-delay:-${(r() * dur).toFixed(1)}s"></i>`;
    }
    snow.innerHTML = html;
    document.body.prepend(snow);
  }

  // 4. Neve assentada só no primeiro "grande momento" da tela (um por tela, como a tecla amarela)
  function moundProfile(n, seed, max, spacing, gapChance) {
    const r = rng(seed);
    const ctrl = [];
    for (let x = 0; x <= n + spacing; x += spacing)
      ctrl.push(r() < gapChance ? 0 : 1 + Math.floor(r() * max));
    ctrl[0] = max;
    const last = Math.floor((n - 1) / spacing);
    ctrl[last + 1] = max;
    const h = [];
    for (let x = 0; x < n; x++) {
      const i = Math.floor(x / spacing);
      const t = (x % spacing) / spacing;
      h.push(Math.round(ctrl[i] + (ctrl[i + 1] - ctrl[i]) * t));
    }
    for (let k = 0; k < 2; k++)
      for (let x = 1; x < n; x++) {
        if (h[x] > h[x - 1] + 1) h[x] = h[x - 1] + 1;
        if (h[n - x - 1] > h[n - x] + 1) h[n - x - 1] = h[n - x] + 1;
      }
    return h;
  }
  function snowCap(width, seed) {
    const U = 2;
    const max = 6;
    const n = Math.round(width / U);
    const h = moundProfile(n, seed, max, 7, 0.15);
    const r = rng(seed + 99);
    const cells = [];
    for (let x = 0; x < n; x++) {
      if (h[x] <= 0) continue;
      cells.push(
        [x * U, (max - h[x]) * U, U, (h[x] - 1) * U + 1, SNOW],
        [x * U, max * U - 1, U, 1, SNOW_SHADE],
      );
      if (h[x] >= 2 && x > 2 && x < n - 3 && r() < 0.07)
        cells.push([x * U, max * U, 1, 2 + Math.floor(r() * 2), ICE]);
    }
    return `<svg width="${n * U}" height="${(max + 3) * U}" shape-rendering="crispEdges">${rects(cells)}</svg>`;
  }
  const frame = document.querySelector('main .moment-frame');
  if (frame && !frame.querySelector('.natal-cap') && !frame.parentElement.classList.contains('natal-cap-host')) {
    // card que corta o que passa da borda (overflow hidden, ex.: VOCÊ do Ranking): a neve vai num invólucro por fora
    let host = frame;
    if (getComputedStyle(frame).overflow !== 'visible') {
      host = document.createElement('div');
      host.className = 'natal-cap-host';
      frame.parentNode.insertBefore(host, frame);
      host.appendChild(frame);
    }
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const cap = document.createElement('span');
    cap.className = 'natal-cap';
    cap.setAttribute('aria-hidden', 'true');
    cap.innerHTML = snowCap(frame.getBoundingClientRect().width + 6, 7);
    host.prepend(cap);
    if (host !== frame) {
      // offsetTop/Left: não muda com a animação de entrada do card (que recomeça ao mudar o card de lugar)
      cap.style.top = `${frame.offsetTop - 14}px`;
      cap.style.left = `${frame.offsetLeft - 3}px`;
      cap.style.right = 'auto';
    }
  }

  // 5. Chão: dunas baixas só atrás da barra de abas (não cobre conteúdo nem a tecla amarela)
  if (!document.querySelector('.natal-ground')) {
    const U = 3;
    const n = Math.ceil(Math.max(320, window.innerWidth) / U);
    const H = 10;
    const cells = [];
    for (let x = 0; x < n; x++) {
      const back = Math.round(7 + 1.5 * Math.sin(x / 8 + 2));
      const front = Math.round(5 + 1.2 * Math.sin(x / 6));
      cells.push([x, H - back, 1, back, SNOW_SHADE], [x, H - front, 1, front, SNOW]);
    }
    const g = document.createElement('div');
    g.className = 'natal-ground';
    g.setAttribute('aria-hidden', 'true');
    g.innerHTML = `<svg width="${n * U}" height="${H * U}" viewBox="0 0 ${n} ${H}" shape-rendering="crispEdges">${rects(cells)}</svg>`;
    document.body.appendChild(g);
  }

  // 6. Feed: selo "FELIZ NATAL!" ao lado do título e, no fim da página, a árvore com os presentes
  const TREE = [
    '.....Y.....',
    '....YYY....',
    '.....G.....',
    '....GGg....',
    '...GGRGg...',
    '....GGg....',
    '...GGGGg...',
    '..GGYGGRg..',
    '...GGGGg...',
    '..GGGGGGg..',
    '.GRGGGGYGg.',
    'GGGGGGGGGGg',
    '....bbb....',
    '....bbb....',
  ];
  const GIFT = ['..W..W..', '...WW...', 'RRRWWRRr', 'RRRWWRRr', 'WWWWWWWW', 'RRRWWRRr', 'RRRWWRRr'];
  const GIFT2 = [
    '..R..R..',
    '...RR...',
    'YYYRRYYY',
    'YYYRRYYY',
    'RRRRRRRR',
    'YYYRRYYY',
    'YYYRRYYY',
  ];
  const STAR = ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '.YY.YY.'];
  const PAL = {
    R: RED,
    r: RED_DEEP,
    W: SNOW,
    G: '#1f7a3d',
    g: '#0f4d24',
    Y: '#e8a93a',
    b: '#5a3517',
  };
  const sprite = (map, s) => {
    const cells = [];
    map.forEach((row, y) => [...row].forEach((c, x) => PAL[c] && cells.push([x, y, 1, 1, PAL[c]])));
    return `<svg width="${map[0].length * s}" height="${map.length * s}" viewBox="0 0 ${map[0].length} ${map.length}" shape-rendering="crispEdges">${rects(cells)}</svg>`;
  };
  const h1 = document.querySelector('main h1');
  if (location.pathname === '/' && h1 && !h1.querySelector('.natal-ribbon')) {
    const rb = document.createElement('span');
    rb.className = 'natal-ribbon';
    rb.setAttribute('aria-hidden', 'true');
    rb.innerHTML = `${sprite(STAR, 2)}FELIZ NATAL!${sprite(STAR, 2)}`;
    h1.appendChild(rb);
    const main = document.querySelector('main');
    const end = document.createElement('div');
    end.className = 'natal-end';
    end.setAttribute('aria-hidden', 'true');
    end.innerHTML = `${sprite(GIFT2, 3)}${sprite(TREE, 4)}${sprite(GIFT, 3)}`;
    main.appendChild(end);
  }

  // 7. Gorro (opção A) em todo bonequinho: rosto 12x12, corpo 16x24 e corpo 8x12
  const HAT_12 = ['...KKKKKKKww', '..KRRRRRRrww', '.KWWWWWWWWK.'];
  const HAT_8 = ['.RRRRRrw', '.WWWWWW.'];
  const HP = { K: '#000', R: RED, r: RED_DEEP, W: SNOW, w: SNOW };
  const kinds = {
    '0 0 12 12': [HAT_12, 0, 2],
    '0 0 16 24': [HAT_12, 2, 2],
    '0 0 8 12': [HAT_8, 0, 1],
  };
  document.querySelectorAll('svg[viewBox]').forEach((svg, i) => {
    const kind = kinds[svg.getAttribute('viewBox')];
    if (!kind || svg.dataset.natal) return;
    const [hat, ox, clear] = kind;
    svg.dataset.natal = '1';
    const id = `natal-clip-${i}-${Math.floor(Math.random() * 1e6)}`;
    const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('clip-path', `url(#${id})`);
    while (svg.firstChild) g.appendChild(svg.firstChild);
    svg.innerHTML = `<defs><clipPath id="${id}"><rect x="0" y="${clear}" width="${W}" height="${H}"/></clipPath></defs>`;
    svg.appendChild(g);
    const hg = document.createElementNS(NS, 'g');
    let cells = '';
    hat.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (HP[c]) cells += `<rect x="${x + ox}" y="${y}" width="1" height="1" fill="${HP[c]}"/>`;
      }),
    );
    hg.innerHTML = cells;
    svg.appendChild(hg);
  });
  // 8. Barra de abas: a aba ativa ganha um mini gorro; o resto da barra não muda
  const active = document.querySelector('nav [aria-current="page"]');
  if (active && !active.querySelector('.natal-hat-mini')) {
    if (getComputedStyle(active).position === 'static') active.style.position = 'relative';
    const mh = document.createElement('span');
    mh.className = 'natal-hat-mini';
    mh.setAttribute('aria-hidden', 'true');
    mh.style.left = '8px';
    mh.style.top = '-3px';
    let c = '';
    ['...KKKww', '..KRRrww', '.KWWWWK.'].forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (HP[ch]) c += `<rect x="${x}" y="${y}" width="1" height="1" fill="${HP[ch]}"/>`;
      }),
    );
    mh.innerHTML = `<svg width="24" height="9" viewBox="0 0 8 3" shape-rendering="crispEdges">${c}</svg>`;
    active.appendChild(mh);
  }
  return 'ok';
};
