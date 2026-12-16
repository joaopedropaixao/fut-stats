// Protótipo do tema natalino, 2ª rodada (Portão 1 da fatia natal): fundo escuro, mais vermelho, cara de edição especial.
// Rodar: node gen-tema.mjs → tema.html (print: portao-1-tema-v2.png).
import { writeFileSync } from 'node:fs';
import { SHIRTS, svg } from './base.mjs';
import { disc } from './gen-lib.mjs';

const RED = '#d2001f';
const RED_DEEP = '#8f0016';
const CREAM = '#f3ead3';
const GOLD = '#e8a93a';
const GREEN = '#22c55e';
const PINE = '#1f7a3d';
const PINE_DARK = '#0f4d24';

// Duas propostas de fundo escuro natalino. Texto creme sobre elas passa de 12:1.
const VARIANTS = {
  noite: {
    name: '1. Noite com vermelho',
    note: 'O fundo Noite de hoje, com holofote vermelho no topo e os detalhes em vermelho.',
    bg: '#0a0f0c',
    surface: '#141a16',
    glow: 'rgb(210 0 31 / 30%)',
    frame: '#7a1424',
  },
  vinho: {
    name: '2. Noite vinho',
    note: 'O escuro puxado para o vinho: fundo e cards com um fundo avermelhado bem escuro.',
    bg: '#12070a',
    surface: '#1f0d12',
    glow: 'rgb(255 60 60 / 26%)',
    frame: '#8f1a2c',
  },
};

const pal = {
  R: RED,
  r: RED_DEEP,
  W: '#ffffff',
  G: PINE,
  g: PINE_DARK,
  Y: GOLD,
  b: '#5a3517',
  c: CREAM,
  K: '#000',
};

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
const GIFT_GOLD = [
  '..R..R..',
  '...RR...',
  'YYYRRYYY',
  'YYYRRYYY',
  'RRRRRRRR',
  'YYYRRYYY',
  'YYYRRYYY',
];
const HOLLY = ['.GG...GG.', 'GGGg.GGGg', '.GGGgGGG.', '..GgRgG..', '...RRR...', '....R....'];
const STAR = ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '.YY.YY.'];
const MINI_HAT = ['...KKKww', '..KRRrww', '.KWWWWK.'];

function rng(seed) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

// Borda de neve / pelúcia: blocos brancos irregulares (grade de 4 px).
function fluff(width, seed, color = '#ffffff', max = 3, bottom = false) {
  const r = rng(seed);
  let d = '';
  for (let x = 0; x < width / 4; x++) {
    const h = 1 + Math.floor(r() * max);
    d += `<rect x="${x}" y="${bottom ? max - h : 0}" width="1" height="${h}" fill="${color}"/>`;
  }
  return `<svg width="${width}" height="${max * 4}" viewBox="0 0 ${width / 4} ${max}" shape-rendering="crispEdges" style="display:block">${d}</svg>`;
}

// Pisca-pisca em curva, lâmpadas 3x4 pixels (escala 3) com brilho.
function lights(width, phase = 0) {
  const bulbs = [RED, GOLD, GREEN, CREAM];
  const u = 3;
  const W = Math.floor(width / u);
  let s = `<svg width="${width}" height="${10 * u}" viewBox="0 0 ${W} 10" shape-rendering="crispEdges" style="display:block;overflow:visible">`;
  const sag = (x) => Math.round(3 * Math.sin((Math.PI * (x % 32)) / 32));
  for (let x = 0; x < W; x++)
    s += `<rect x="${x}" y="${sag(x)}" width="1" height="1" fill="#2b1a10"/>`;
  for (let i = 0, x = 6; x < W - 2; i++, x += 8) {
    const y = sag(x) + 1;
    const c = bulbs[(i + phase) % 4];
    s += `<rect x="${x - 1}" y="${y + 1}" width="4" height="5" fill="${c}" opacity=".25"/>`;
    s += `<rect x="${x}" y="${y}" width="2" height="1" fill="#555"/>`;
    s += `<rect x="${x}" y="${y + 1}" width="2" height="3" fill="${c}"/>`;
  }
  return s + '</svg>';
}

function snow(w, h, n, seed) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const z = [2, 2, 4, 4, 6][Math.floor(r() * 5)];
    out += `<i style="left:${Math.floor(r() * w)}px;top:${Math.floor(r() * h)}px;width:${z}px;height:${z}px;opacity:${z > 2 ? 0.9 : 0.5}"></i>`;
  }
  return `<div class="snow">${out}</div>`;
}


// ---- Neve, 3ª rodada (refinamento): montinhos, gomos e dunas em vez de colunas sorteadas soltas ----
const SNOW = '#ffffff';
const SNOW_SHADE = '#a9b8cc'; // sombra azul-acinzentada embaixo de todo montinho
const ICE = '#dbe7f5';
const FUR_SHADE = '#d9d2c3';

/** Perfil de montinhos: pontos de controle espaçados e interpolados, vizinhas variam no máximo 1 degrau. */
function moundProfile(n, seed, { max, spacing, gapChance = 0, cornerFull = true }) {
  const r = rng(seed);
  const ctrl = [];
  for (let x = 0; x <= n + spacing; x += spacing) {
    let h = 1 + Math.floor(r() * max);
    if (gapChance && r() < gapChance) h = 0;
    ctrl.push(h);
  }
  if (cornerFull) {
    ctrl[0] = max;
    const last = Math.floor((n - 1) / spacing);
    ctrl[last] = Math.max(ctrl[last], max - 1);
    ctrl[last + 1] = max;
  }
  const h = [];
  for (let x = 0; x < n; x++) {
    const i = Math.floor(x / spacing);
    const t = (x % spacing) / spacing;
    h.push(Math.round(ctrl[i] + (ctrl[i + 1] - ctrl[i]) * t));
  }
  // garante a escada: no máximo 1 degrau entre vizinhas (duas passadas)
  for (let k = 0; k < 2; k++)
    for (let x = 1; x < n; x++) {
      if (h[x] > h[x - 1] + 1) h[x] = h[x - 1] + 1;
      if (h[n - x - 1] > h[n - x] + 1) h[n - x - 1] = h[n - x] + 1;
    }
  return h;
}

/** Neve assentada em cima da borda de um card: base reta colada na borda, pingentes de 1 px descendo por ela. */
function snowCap(width, seed, { max = 6, icicleMax = 4 } = {}) {
  const U = 2;
  const n = Math.round(width / U);
  const h = moundProfile(n, seed, { max, spacing: 7, gapChance: 0.15 });
  const r = rng(seed + 99);
  let d = '';
  for (let x = 0; x < n; x++) {
    if (h[x] <= 0) continue;
    d += `<rect x="${x * U}" y="${(max - h[x]) * U}" width="${U}" height="${(h[x] - 1) * U + 1}" fill="${SNOW}"/>`;
    d += `<rect x="${x * U}" y="${max * U - 1}" width="${U}" height="1" fill="${SNOW_SHADE}"/>`;
    if (h[x] >= 2 && x > 2 && x < n - 3 && r() < 0.07) {
      const len = 2 + Math.floor(r() * (icicleMax - 1));
      d += `<rect x="${x * U}" y="${max * U}" width="1" height="${len}" fill="${ICE}"/>`;
    }
  }
  return `<svg width="${n * U}" height="${(max + icicleMax) * U}" shape-rendering="crispEdges" style="display:block">${d}</svg>`;
}

/** Pelúcia da faixa do topo: gomos arredondados em escada, pendurados, com a sombra creme na ponta. */
function furTrim(width, seed) {
  const U = 3;
  const n = Math.ceil(width / U);
  const r = rng(seed);
  const lobe = [1, 2, 3, 3, 3, 3, 2, 1];
  let d = '';
  let x = 0;
  while (x < n) {
    const extra = r() < 0.35 ? 1 : 0;
    const w = lobe.length + Math.floor(r() * 3) - 1;
    for (let i = 0; i < w && x < n; i++, x++) {
      const base = lobe[Math.min(i, lobe.length - 1)];
      const hh = base + (base >= 3 ? extra : 0);
      d += `<rect x="${x}" y="0" width="1" height="${hh - 1}" fill="${SNOW}"/>`;
      d += `<rect x="${x}" y="${hh - 1}" width="1" height="1" fill="${FUR_SHADE}"/>`;
    }
  }
  return `<svg width="${width}" height="${5 * U}" viewBox="0 0 ${width / U} 5" shape-rendering="crispEdges" style="display:block">${d}</svg>`;
}

/** Chão: dunas baixas em duas camadas (a de trás na sombra azulada); sobe só à esquerda, onde a árvore afunda. */
export const DUNE_U = 3;
function duneHeights(n) {
  const front = [];
  const back = [];
  for (let x = 0; x < n; x++) {
    const t = Math.min(1, Math.max(0, (x - 26) / 26)); // 0 até a coluna 26, 1 da 52 em diante
    const hill = 26 - 18 * (t * t * (3 - 2 * t)); // morro suave da esquerda
    front.push(Math.round(hill + 1.2 * Math.sin(x / 6)));
    back.push(Math.round(hill + 3 + 1.5 * Math.sin(x / 8 + 2)));
  }
  return { front, back };
}
function duneLayer(width, which) {
  const U = DUNE_U;
  const n = Math.ceil(width / U);
  const H = 32;
  const hs = duneHeights(n)[which];
  let d = '';
  for (let x = 0; x < n; x++)
    d += `<rect x="${x}" y="${H - hs[x]}" width="1" height="${hs[x]}" fill="${which === 'back' ? SNOW_SHADE : SNOW}"/>`;
  if (which === 'front')
    for (let x = 1; x < n; x++)
      if (hs[x] !== hs[x - 1]) {
        const lo = hs[x] < hs[x - 1] ? x : x - 1; // degrau: uma sombra no pé
        d += `<rect x="${lo}" y="${H - hs[lo]}" width="1" height="1" fill="#e6edf5"/>`;
      }
  return `<svg width="${n * U}" height="${H * U}" viewBox="0 0 ${n} ${H}" shape-rendering="crispEdges" style="display:block">${d}</svg>`;
}
const frontAt = (col) => duneHeights(col + 1).front[col] * DUNE_U;

/** Neve caindo: flocos de 2 e 4 px, discretos, atrás dos cards (no app: queda em degraus, parada com reduzir movimento). */
function snowFall(w, h, n, seed) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const big = r() < 0.3;
    const z = big ? 4 : 2;
    out += `<i style="left:${Math.floor(r() * w)}px;top:${Math.floor(r() * h)}px;width:${z}px;height:${z}px;opacity:${big ? 0.75 : 0.4}"></i>`;
  }
  return `<div class="snow">${out}</div>`;
}

const combos = [
  { skin: 'FAIR', hair: 'SHORT', hairColor: 'BLOND', beard: 'NONE' },
  { skin: 'DARK', hair: 'AFRO', hairColor: 'BLACK', beard: 'GOATEE' },
  { skin: 'LIGHT', hair: 'BALD', hairColor: 'BROWN', beard: 'FULL' },
  { skin: 'TAN', hair: 'CURLY', hairColor: 'BLACK', beard: 'MUSTACHE' },
];
const N = SHIRTS[0];

function phone(v, seed, mode = 'v3', label = v.name, note = v.note) {
  const players = [
    ['ZÉ', combos[0], 'white'],
    ['TIÃO', combos[1], 'black'],
    ['GORDO', combos[2], 'white'],
    ['BIEL', combos[3], 'black'],
  ];
  const v3 = mode === 'v3';
  return `<div class="col"><b class="vt">${label}</b><small class="vn">${note}</small>
<div class="phone ${mode}" style="--bg:${v.bg};--surface:${v.surface};--frame:${v.frame};background:radial-gradient(ellipse 120% 45% at 50% 0%, ${v.glow}, transparent 70%), ${v.bg}">
  ${v3 ? snowFall(390, 760, 60, seed) : snow(390, 760, 90, seed)}
  <div class="band">
    <div class="bandin">
      <span class="logo"><span class="lh">${svg(MINI_HAT, pal, 3)}</span><b class="px">FUT STATS</b></span>
      <span class="holly">${svg(HOLLY, pal, 3)}</span>
    </div>
    ${v3 ? furTrim(390, seed + 1) : fluff(390, seed + 1)}
  </div>
  <div class="lights">${lights(390)}</div>
  <div class="ribbon px">${svg(STAR, pal, 2)} EDIÇÃO DE NATAL ${svg(STAR, pal, 2)}</div>

  <div class="card alert">
    <div class="cap">${v3 ? snowCap(358, seed + 2, { icicleMax: 2 }) : fluff(360, seed + 2, '#ffffff', 3, true)}</div>
    <div class="head px">OS TIMES SAÍRAM</div>
    <div class="row">${players.map(([, a, t]) => disc(a, N, 3, 'A', t, v.surface)).join('')}</div>
    <div class="key px">VER OS TIMES</div>
  </div>

  <div class="card">
    <div class="cap">${v3 ? snowCap(358, seed + 7) : fluff(360, seed + 3, '#ffffff', 3, true)}</div>
    <div class="px small">RANKING</div>
    ${players
      .map(
        ([n, a], i) =>
          `<div class="li"><span class="px">${i + 1}</span>${disc(a, SHIRTS[[1, 9, 3, 7][i]], 2, 'A', null, v.surface)}<span class="px">${n}</span></div>`,
      )
      .join('')}
  </div>

  <div class="ground">
    ${v3 ? `<div class="drift">${duneLayer(390, 'back')}</div>` : ''}
    <span class="tree" ${v3 ? `style="bottom:${frontAt(10) - 8}px"` : ''}>${svg(TREE, pal, 4)}</span>
    <span class="gifts" ${v3 ? `style="bottom:${frontAt(30) - 5}px"` : ''}>${svg(GIFT, pal, 3)}${svg(GIFT_GOLD, pal, 3)}</span>
    <div class="drift">${v3 ? duneLayer(390, 'front') : fluff(392, seed + 4, '#ffffff', 4, true) + '<div style="height:40px;background:#fff"></div>'}</div>
  </div>
  <div class="tabs"><span class="pill px"><span class="ph">${svg(MINI_HAT, pal, 2)}</span>FEED</span><span>◻</span><span>◻</span><span>◻</span><span>◻</span></div>
</div></div>`;
}

const html = `<!doctype html><meta charset="utf-8"><title>Natal: tema v2</title>
<link href="https://fonts.googleapis.com/css2?family=Silkscreen&display=swap" rel="stylesheet">
<style>
body{background:#0a0f0c;color:${CREAM};font:14px system-ui;margin:0;padding:16px;width:900px}
h1{font-size:22px;margin:0 0 4px}.note{color:#cfcab5;max-width:860px;margin:4px 0 14px}
ul.note{padding-left:18px}ul.note li{margin:2px 0}
.cols{display:flex;gap:40px}.col{display:flex;flex-direction:column;gap:4px}.vt{font-size:16px;color:#f2b705}.vn{color:#cfcab5;max-width:390px;min-height:34px}
.px{font-family:Silkscreen,monospace;font-size:16px;text-transform:uppercase}
.small{color:#cfcab5}
.phone{position:relative;width:390px;height:800px;overflow:hidden;border:3px solid #000;box-sizing:border-box}
.snow{position:absolute;inset:0;pointer-events:none}.snow i{position:absolute;background:#fff}
.band{position:relative;background:${RED};}
.bandin{display:flex;justify-content:space-between;align-items:flex-end;padding:22px 16px 6px;background:linear-gradient(${RED} 70%, ${RED_DEEP})}
.logo{position:relative;color:${CREAM}}.logo b{font-size:24px;letter-spacing:.04em}.lh{position:absolute;left:-7px;top:-9px}
.holly{line-height:0}
.lights{position:relative;margin-top:-4px}
.ribbon{position:relative;display:flex;gap:10px;align-items:center;justify-content:center;margin:4px auto 0;width:max-content;padding:4px 12px;background:${RED_DEEP};border:2px solid #000;box-shadow:3px 3px 0 #000;color:#fff}
.card{position:relative;margin:22px 16px 0;padding:12px;background:var(--surface);border:2px solid var(--frame)}
.card .cap{position:absolute;left:-3px;top:-14px;line-height:0}
.v3 .card .cap{left:-2px;top:-14px}.v3 .card.alert .cap{left:-3px;top:-15px}
.alert{border:3px solid #fff;box-shadow:4px 4px 0 #000;background:var(--surface)}
.alert .head{color:#000;mix-blend-mode:normal;height:30px;display:flex;align-items:center;background:linear-gradient(110deg,#fff 0 58%,#111 58%);margin:-12px -12px 8px;padding:0 12px}
.row{display:flex;gap:14px;align-items:flex-end;justify-content:center;padding:6px 0}
.key{margin-top:12px;background:#f2b705;color:#000;border:3px solid #000;box-shadow:0 4px 0 #000;text-align:center;padding:8px}
.li{display:flex;align-items:center;gap:12px;padding:5px 0}
.ground{position:absolute;left:0;right:0;bottom:0;height:200px}
.tree{position:absolute;left:14px;bottom:74px;line-height:0}.gifts{position:absolute;left:64px;bottom:74px;display:flex;gap:4px;align-items:flex-end;line-height:0}
.drift{position:absolute;left:0;right:0;bottom:0}
.tabs{position:absolute;left:16px;right:16px;bottom:16px;height:56px;border-radius:20px;background:var(--surface);border:2px solid #000;box-shadow:4px 4px 0 #000;display:flex;align-items:center;justify-content:space-around;color:#cfcab5}
.pill{position:relative;background:${RED};color:#fff;border-radius:14px;padding:6px 14px;border:2px solid #000}.ph{position:absolute;left:-4px;top:-12px;line-height:0}
.dw{position:relative;display:inline-block;flex-shrink:0}
.disc{display:inline-flex;align-items:flex-end;justify-content:center;overflow:hidden;border-radius:50%;background:#77a285}
</style>
<h1>Natal: tema, 2ª rodada (fundo escuro, mais vermelho)</h1>
<p class="note">O que mudou da 1ª rodada, para dar cara de edição especial:</p>
<ul class="note">
<li><b>Faixa vermelha no topo com borda de pelúcia</b> (a mesma do gorro), o logo FUT STATS de gorro e um azevinho.</li>
<li><b>Pisca-pisca maior, em curva</b>, logo abaixo da pelúcia (pisca em degraus; parado com "reduzir movimento").</li>
<li><b>Selo "EDIÇÃO DE NATAL"</b> com estrelinhas, abaixo do pisca-pisca.</li>
<li><b>Neve acumulada</b> em cima de cada card e <b>neve no chão</b>, com árvore de Natal e presentes pixel no rodapé, atrás da barra de abas.</li>
<li><b>Holofote vermelho</b> no lugar do verde e <b>neve pixel</b> caindo (tamanhos variados).</li>
<li><b>Aba ativa vermelha</b> com um mini gorro. Tecla amarela, cores de time (anel branco e preto) e o aviso "Os times saíram" não mudam.</li>
</ul>
<div class="cols">${phone(VARIANTS.noite, 11, 'v2')}${phone(VARIANTS.vinho, 23, 'v2')}</div>`;

writeFileSync(new URL('./tema.html', import.meta.url), html);

// Neve, antes e depois (390 px e zoom de 3x nos três pontos: faixa, card e chão)
const zoom = (mode, x, y, label) =>
  `<div class="zcell"><small class="vn">${label}</small><div class="zoom"><div style="zoom:3;margin-left:-${x}px;margin-top:-${y}px">${phone(VARIANTS.noite, 11, mode, '', '')}</div></div></div>`;
const head = html.slice(0, html.indexOf('<h1>')).replace('Natal: tema v2', 'Natal: neve');
const neve = `${head.replace('</style>', '.zoom{width:390px;height:210px;overflow:hidden;border:3px solid #000}.zoom .col>b,.zoom .col>small{display:none}.zrow{display:flex;gap:40px;margin-top:16px}.zcell{display:flex;flex-direction:column;gap:4px}</style>')}
<h1>Natal: a neve, antes e depois</h1>
<p class="note">Só a neve mudou; o resto é o aprovado (Noite com vermelho). Montinhos em escada (vizinhas variam no máximo 1 degrau) com a base reta assentada em cima da borda, mais cheios nos cantos e com vãos em que a moldura aparece, um desenho por card, sombra azul-acinzentada embaixo e pingentes de 1 px descendo pela borda. A pelúcia da faixa virou gomos arredondados. O chão virou duas camadas de dunas baixas, com a árvore e os presentes afundados. A neve caindo ficou menor e mais rala, atrás dos cards; no app ela cai em degraus e para com "reduzir movimento".</p>
<div class="cols">${phone(VARIANTS.noite, 11, 'v2', 'Antes (2ª rodada)', 'Colunas sorteadas soltas: código de barras.')}${phone(VARIANTS.noite, 11, 'v3', 'Depois', 'Montinhos, gomos e dunas.')}</div>
<h2 style="color:#f2b705;font-size:16px;margin-top:28px">ZOOM 3x</h2>
<div class="zrow">${zoom('v2', 0, 50, 'Antes: pelúcia da faixa')}${zoom('v3', 0, 50, 'Depois: pelúcia da faixa')}</div>
<div class="zrow">${zoom('v2', 0, 140, 'Antes: neve no card')}${zoom('v3', 0, 140, 'Depois: neve no card')}</div>
<div class="zrow">${zoom('v2', 130, 318, 'Antes: neve no card do Ranking')}${zoom('v3', 130, 318, 'Depois: neve no card do Ranking (vãos e pingentes)')}</div>
<div class="zrow">${zoom('v2', 0, 660, 'Antes: chão')}${zoom('v3', 0, 660, 'Depois: chão')}</div>`;
writeFileSync(new URL('./neve.html', import.meta.url), neve);
console.log('ok');
