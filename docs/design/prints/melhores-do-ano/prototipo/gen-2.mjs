// Protótipo que roda (Portão 1 da volta 2 da 26b, pedido do dono de 22 dez 2026): o novo ritmo das entradas
// (~5 s por prêmio, ~9 s no Craque do Ano), o walkout em todos, o chute do Artilheiro, o maestro do Mais Craques,
// o pódio 3º→2º→1º e a Seleção da temporada como pack opening no campo, com a foto do time. Não é código do app.
// Rodada de polish (Impeccable) depois do 1º ask: carta sem sobreposição, walkout que vem de longe e chega grande,
// perna de verdade, maestro com braço, pódio maior, coroa que desce, Seleção legível e foto com legenda.
// Rodar: node gen-2.mjs → index-2.html. Servir a raiz do repo (python3 -m http.server) e abrir
// /docs/design/prints/melhores-do-ano/prototipo/index-2.html. ?cena=<id>&t=<ms>&w=320 congela um quadro.
import { writeFileSync } from 'node:fs';
import {
  applyBeard,
  applyShirt,
  BEARD_12,
  C,
  FACE_TOP,
  face,
  large,
  pad,
  palette,
  shade,
  SHIRTS,
  svg,
  TORSO,
  TORSO_LONG,
} from '../../natal/prototipo/base.mjs';

const S = (k) => SHIRTS.find((s) => s[0] === k);
const P = {
  LELECO: { skin: 'TAN', hair: 'CURLY', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
  NICO: { skin: 'FAIR', hair: 'SHORT', hairColor: 'BROWN', beard: 'NONE', shirt: 'GREEN' },
  FELIPINHO: { skin: 'LIGHT', hair: 'BALD', hairColor: 'BROWN', beard: 'NONE', shirt: 'NEUTRAL' },
  PAREDAO: { skin: 'DARK', hair: 'SHORT', hairColor: 'BLACK', beard: 'FULL', shirt: 'NEUTRAL' },
  VINI: { skin: 'FAIR', hair: 'LONG', hairColor: 'BROWN', beard: 'NONE', shirt: 'RED' },
  JOTA: { skin: 'LIGHT', hair: 'MOHAWK', hairColor: 'RED', beard: 'NONE', shirt: 'BLUE' },
  DIEGAO: { skin: 'TAN', hair: 'AFRO', hairColor: 'BLOND', beard: 'GOATEE', shirt: 'YELLOW_GREEN' },
  RAFA: { skin: 'FAIR', hair: 'SHORT', hairColor: 'RED', beard: 'NONE', shirt: 'WHITE' },
  WALLINGTON: { skin: 'DARK', hair: 'AFRO', hairColor: 'BLACK', beard: 'NONE', shirt: 'BLUE' },
};
const NM = { PAREDAO: 'PAREDÃO', DIEGAO: 'DIEGÃO' };
const nm = (n) => NM[n] ?? n;
const body = (n, s = 5) => large(P[n], S(P[n].shirt), s);
const ROWS = 24; // altura do boneco grande em pixels de arte (rosto 7 + pescoço 1 + tronco 4 + resto 12)

// Boneco agachado (fila da frente da foto): mãos nos joelhos, joelhos abertos, meião e chuteira.
const CROUCH = [
  'KTTKTTTTTTTTKTTK',
  'KssKkkkkkkkkKssK',
  'KssssKkkkkKssssK',
  '.KsssKKKKKKsssK.',
  '.KMMMK....KMMMK.',
  '.KMMMK....KMMMK.',
  'KbbbbK....KbbbbK',
];
function crouch(n, scale = 4) {
  const a = P[n];
  const long = a.hair === 'LONG';
  let m = shade([...FACE_TOP[a.hair].map(pad), pad(long ? '.KhhKKKKhhK.' : '....KKKK....'), ...(long ? TORSO_LONG : TORSO), ...CROUCH]);
  m = applyShirt(applyBeard(m, BEARD_12[a.beard], 2), S(a.shirt));
  return svg(m, { ...palette(a, S(a.shirt), 'body'), M: '#f3ead3' }, scale);
}

function pix(map, pal, scale) {
  let d = '';
  map.forEach((l, y) =>
    [...l].forEach((c, x) => {
      if (pal[c]) d += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`;
    }),
  );
  return `<svg width="${map[0].length * scale}" height="${map.length * scale}" viewBox="0 0 ${map[0].length} ${map.length}" shape-rendering="crispEdges">${d}</svg>`;
}

const EMB = {
  boot: ['............', '............', '..KKKK......', '..KAAK......', '..KAAK......', '..KAAKKKKK..', '.KAAAALLLAK.', 'KAAAAAAAAAAK', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '..W..W..W...', '............'],
  hat: ['............', '...KKKKKK...', '...KAAAAK...', '...KAAAAK...', '...KAAAAK...', '...KWWWWK...', '...KAAAAK...', '.KKKKKKKKKK.', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '.....L......', '....L.L.....'],
  wall: ['KKKKKKKKKKKK', 'KAAAKAAAKAAK', 'KaaaKaaaKaaK', 'KKKKKKKKKKKK', 'KAKAAAKAAAKK', 'KaKaaaKaaaKK', 'KKKKKKKKKKKK', 'KAAAKAAAKAAK', 'KaaaKaaaKaaK', 'KKKKKKKKKKKK', '............', '............'],
  cup: ['.KKKKKKKKKK.', 'KKLAAAAAAaKK', 'KAKLAAAAaKaK', 'KAKLAAAAaKaK', '.KKLAAAAaKK.', '...KLAAaK...', '....KAaK....', '.....Ka.....', '....KAAK....', '...KKKKKK...', '...KLAAaK...', '...KKKKKK...'],
  star: ['.....KK.....', '....KLLK....', '....KLAK....', 'KKKKKLAKKKKK', 'KLLLLAAAAAaK', '.KAAAAAAAaK.', '..KAAAAAaK..', '..KAAKKAaK..', '.KAAK..KAaK.', '.KAK....KaK.', 'KKK......KKK', '............'],
  podium: ['............', '.....KK.....', '....KLLK....', '.....KK.....', '....KKKK....', '....KAAK....', 'KKKKKAAK....', 'KLLKKAAKKKKK', 'KLLKKAAKKaaK', 'KLLKKAAKKaaK', 'KKKKKKKKKKKK', '............'],
  crown: ['............', 'K....KK....K', 'KK..KLLK..KK', 'KAK.KAAK.KAK', 'KAAKKAAKKAAK', 'KAAAAAAAAAaK', 'KALAAWAALAaK', 'KAAAAAAAAAaK', 'KaaaaaaaaaaK', 'KKKKKKKKKKKK', '............', '............'],
  ball: ['...KKKKKK...', '..KWWWWWWK..', '.KWWWAAWWWK.', 'KWWWAAAAWWWK', 'KWAAWAAWWAAK', 'KWAAWWWWWAAK', 'KWWWWWWWWWWK', 'KWWAAWWAAWWK', '.KWAAWWAAWK.', '..KWWWWWWK..', '...KKKKKK...', '............'],
  rocket: ['.....KK.....', '....KWWK....', '....KAAK....', '...KWWWWK...', '...KWLLWK...', '...KWLLWK...', '...KWWWWK...', '..KKWWWWKK..', '.KAKWWWWKAK.', '.KAKKaaKKAK.', '.KK.KFFK.KK.', '.....FF.....'],
  pitch: ['KKKKKKKKKKKK', 'KAAAAKKAAAAK', 'KAAAAKKAAAAK', 'KAAAAAAAAAAK', 'KAAAKKKKAAAK', 'KKKKKWWKKKKK', 'KAAAKKKKAAAK', 'KAAAAAAAAAAK', 'KAAAAKKAAAAK', 'KAAAAKKAAAAK', 'KKKKKKKKKKKK', '............'],
  baton: ['......KW', '.....KWK', '....KWK.', '...KWK..', '..KAK...', '.KAAK...', '.KKK....', '........'],
  // Perna do Artilheiro de lado: calção (N), coxa (s), meião com listra (M/R), chuteira (A) e travas (W).
  leg: [
    '.KKKKKK.....', '.KNNNNNK....', '.KNNNNNK....', '..KssssK....', '..KssssK....', '..KssssK....', '...KsssK....', '...KsssK....',
    '...KMMMK....', '...KRRRK....', '...KMMMK....', '...KMMMK....', '...KMMMKKKK.', '..KAAAALLLAK', '.KAAAAAAAAAK', '.KaaaaaaaaaK',
    '..KKKKKKKKK.', '...W..W..W..',
  ],
};

const AW = {
  TOP_SCORER: { t: 'ARTILHEIRO', e: 'boot', c: ['#ff7a3d', '#e2401c', '#7a1508'], bg: 'flames', w: 'NICO', v: '23', u: 'GOLS' },
  TOP_ASSISTS: { t: 'GARÇOM', e: 'hat', c: ['#5fe0cf', '#1fa59a', '#0b5650'], bg: 'dots', w: 'JOTA', v: '14', u: 'ASSIST.' },
  TOP_GOALKEEPER: { t: 'PAREDÃO', e: 'wall', c: ['#c3ced9', '#7f8ea0', '#3d4857'], bg: 'bricks', w: 'PAREDAO', v: '1,8', u: 'SOFRIDOS/JOGO' },
  MOST_WINS: { t: 'MAIS VITÓRIAS', e: 'cup', c: ['#b8f06a', '#5bbf3a', '#2b6a17'], bg: 'stripes', w: 'RAFA', v: '19', u: 'VITÓRIAS' },
  MOST_MVPS: { t: 'MAIS CRAQUES', e: 'star', c: ['#f4d65e', '#e8a93a', '#8a5a1c'], bg: 'stars', w: 'VINI', v: '9', u: 'CRAQUES' },
  BEST_RATING: { t: 'MELHOR NOTA', e: 'podium', c: ['#e6ecf5', '#6f9be0', '#2a4f8f'], bg: 'grid', w: 'DIEGAO', v: '8,4', u: 'MÉDIA' },
  SELECAO: { t: 'SELEÇÃO DA TEMPORADA', e: 'pitch', c: ['#ffffff', '#2f9b55', '#14532d'], bg: 'pitch' },
  CASUAL_OF_THE_YEAR: { t: 'AVULSO DO ANO', e: 'ball', c: ['#ffc27a', '#f2792b', '#7a2e0c'], bg: 'thin', w: 'FELIPINHO', v: '11', u: 'VOTOS' },
  BREAKTHROUGH: { t: 'REVELAÇÃO', e: 'rocket', c: ['#b6f4ff', '#25b8d9', '#0b4d63'], bg: 'lights', w: 'WALLINGTON', v: '9', u: 'VOTOS' },
  PLAYER_OF_THE_YEAR: { t: 'CRAQUE DO ANO', e: 'crown', c: ['#f4d65e', '#6b34c4', '#2a0f5c'], bg: 'holo', w: 'LELECO', v: '17', u: 'VOTOS' },
};
const emb = (k, s = 3, e = AW[k].e) => {
  const c = AW[k].c;
  return pix(EMB[e], { K: '#000', A: k === 'SELECAO' ? '#2f9b55' : c[1], a: c[2], L: c[0], W: '#fff', F: '#facc15', M: '#f3ead3', R: '#e2401c', N: '#1d2b53', s: '#c98d5a' }, s);
};
// Estrela cheia e clara (para o fundo escuro do Mais Craques)
const starFill = (s) => pix(EMB.star, { K: '#000', A: '#f4d65e', a: '#e8a93a', L: '#fff7d1' }, s);
function bgCss(k) {
  const [l, m, d] = AW[k].c;
  switch (AW[k].bg) {
    case 'flames': return `repeating-linear-gradient(-60deg,${m} 0 10px,${d} 10px 14px),${m}`;
    case 'dots': return `radial-gradient(${l} 2px,transparent 3px) 0 0/12px 12px,${m}`;
    case 'bricks': return `repeating-linear-gradient(0deg,${d} 0 2px,transparent 2px 12px),repeating-linear-gradient(90deg,${d} 0 2px,transparent 2px 20px),${m}`;
    case 'stripes': return `repeating-linear-gradient(90deg,${m} 0 12px,${d} 12px 16px)`;
    case 'stars': return `radial-gradient(${l} 2px,transparent 3px) 4px 4px/14px 14px,${m}`;
    case 'grid': return `repeating-linear-gradient(0deg,${l}55 0 2px,transparent 2px 10px),repeating-linear-gradient(90deg,${l}55 0 2px,transparent 2px 10px),${m}`;
    case 'pitch': return `repeating-linear-gradient(180deg,#1b4f2d 0 14px,#226238 14px 28px)`;
    case 'thin': return `repeating-linear-gradient(-45deg,${m} 0 5px,${d} 5px 7px)`;
    case 'lights': return `radial-gradient(#fff 1px,transparent 2px) 3px 5px/17px 13px,radial-gradient(${l} 2px,transparent 3px) 0 0/29px 23px,linear-gradient(180deg,${d},${m})`;
    case 'holo': return `linear-gradient(135deg,${d},${m} 40%,#9b6bff 55%,${m} 70%,${d})`;
    default: return m;
  }
}

// a(nome, duração, início, degraus): tudo numa linha do tempo absoluta desde o toque no pacotinho.
const a = (n, d, t = 0, st = 6) => `animation:${n} ${d}ms steps(${st},end) ${t}ms both`;

// ── Peças comuns. A etiqueta do prêmio e o Pular saem quando a carta entra (não cobrem o título dela).
const label = (k, cardAt) => `<div class="lbl px" style="background:${AW[k].c[0]};animation:k-in 300ms steps(3,end) 0ms both,k-out 150ms steps(2,end) ${cardAt}ms forwards">${AW[k].t}</div>`;
const cone = (t, d = 400, cls = '') => `<div class="cone ${cls}" style="${a('k-in', d, t, 4)}"></div>`;
// Walkout: a silhueta nasce pequena lá no fundo e vem até ~45% da altura da cena (Craque: ~51%), segura e ganha
// cor; o nome entra numa faixa própria embaixo.
function walkout(n, { t, walk = 1200, hold = 0, color = 400, scale = 10, extra = '' }) {
  const tc = t + walk + hold;
  const w = 16 * scale;
  return `<div class="walker" style="width:${w}px;margin-left:-${w / 2}px;height:${ROWS * scale}px;${a('k-walk', walk, t, Math.round(walk / 80))}">
    <div class="w-sil">${body(n, scale)}</div>
    <div class="w-col" style="${a('k-in', color, tc, 3)}">${body(n, scale)}</div>${extra}
  </div>
  <div class="wname px" style="${a('k-drop-s', 300, tc + color - 100, 3)}">${nm(n)}</div>`;
}
const flash = (t) => `<div class="flash" style="${a('k-flash', 300, t, 3)}"></div>`;
function card(k, t, opts = {}) {
  const x = AW[k];
  const w = opts.winner ?? x.w;
  return `<div class="awcard" style="--b:${k === 'PLAYER_OF_THE_YEAR' ? '#f4d65e' : x.c[0]};${a('k-final', 400, t, 4)}">
    <div class="aw-top px" style="background:${x.c[2]};color:${x.c[0]}">${x.t} · TEMPORADA 1</div>
    <div class="aw-in" style="background:${bgCss(k)}">
      <div class="aw-emb">${emb(k, 4)}</div>
      ${opts.podium ?? `<div class="aw-body">${body(w, 6)}</div>`}
      <div class="aw-name px">${nm(w)}</div>
      <div class="aw-stat px"><b>${x.v}</b> ${x.u}</div>
    </div></div>`;
}

// ── As cenas. Cada uma: { id, total, cardAt, fases: [[ms, texto]], html }
const SC = [];
const scene = (id, total, cardAt, fases, html) => SC.push({ id, total, cardAt, fases, html });

// Base de 5 s: 0,3–2,6 s o adereço; 2,4 s a luz; 2,6–3,8 s a silhueta vem do fundo; 3,8 s a cor e o nome;
// 4,3 s o flash; 4,5 s a carta (fica).
const BASE = (k, prop, fases, opts = {}) => {
  const x = AW[k];
  scene(k, 5000, 4500, [[0, 'etiqueta'], ...fases, [2400, 'luz'], [2600, 'silhueta vem do fundo'], [3800, 'cor + nome'], [4300, 'flash'], [4500, 'carta (fica)']],
    `<div class="bg" style="background:${opts.bg ?? bgCss(k)}"></div>
     <div class="dim" style="${a('k-in', 400, 2300, 4)}"></div>
     ${label(k, 4500)}${prop}${cone(2400)}
     ${walkout(x.w, { t: 2600, extra: opts.extra ?? '' })}${flash(4300)}${card(k, 4500)}`);
};

// Artilheiro: a perna (calção, coxa, meião, chuteira) arma, chuta, a bola voa e entra, a rede estufa, GOL!
BASE('TOP_SCORER', `
  <div class="goal" style="${a('k-in', 300, 300, 3)}">
    <div class="net" style="${a('k-net', 600, 1850, 6)}"></div><div class="posts"></div></div>
  <div class="ball-start"><div class="kball" style="${a('k-shot', 600, 1250, 6)}">${emb('TOP_SCORER', 5, 'ball')}</div></div>
  <div class="legwrap" style="animation:k-in 200ms steps(2,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards"><div class="leg" style="animation:k-windup 600ms steps(4,end) 500ms both,k-kick 150ms steps(2,end) 1100ms forwards">${emb('TOP_SCORER', 10, 'leg')}</div></div>
  <div class="gol px" style="animation:k-pop 300ms steps(3,end) 1900ms both,k-out 200ms steps(2,end) 2400ms forwards">GOL!</div>`,
  [[500, 'perna arma'], [1100, 'chute'], [1250, 'bola voa'], [1850, 'entra, rede estufa'], [1900, 'GOL!']]);

BASE('TOP_ASSISTS', `
  <div class="mid"><div class="hatw" style="${a('k-turn', 600, 300, 4)}">${emb('TOP_ASSISTS', 9)}</div>
  <div class="popup" style="animation:k-popup 700ms steps(6,end) 1100ms both,k-out 200ms steps(2,end) 2300ms forwards">${emb('MOST_MVPS', 5)}</div></div>`,
  [[300, 'cartola vira'], [1100, 'tira o passe']]);

BASE('TOP_GOALKEEPER', `
  <div class="mid"><div class="wall" style="animation:k-out 300ms steps(3,end) 2200ms forwards">${[0, 1, 2]
    .map((r) => `<span class="row" style="${a('k-grow', 300, 300 + r * 450, 3)}"></span>`)
    .join('')}</div></div>`,
  [[300, 'tijolo a tijolo'], [2200, 'o muro desce']]);

BASE('MOST_WINS', `
  <div class="mid"><div class="cup" style="animation:k-lift 1200ms steps(8,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards">${emb('MOST_WINS', 9)}
  <span class="glint" style="${a('k-glint', 400, 1500, 4)}"></span></div></div>`,
  [[300, 'a taça sobe'], [1500, 'brilho']]);

// Mais Craques: palco escuro de concerto; o braço do maestro (manga, punho, mão, batuta) rege 4 tempos e cada tempo
// solta uma leva de estrelas cheias, em 3 tamanhos, no lado para onde aponta. As levas se sobrepõem. O craque sai
// segurando a batuta, com um anel de estrelas na cabeça.
{
  const beats = [300, 800, 1300, 1800];
  const zones = [[30, 70], [4, 44], [52, 90], [20, 80]]; // baixo, esquerda, direita, cima (o desenho da regência)
  let stars = '';
  beats.forEach((bt, i) => {
    for (let j = 0; j < 5; j++) {
      const [x0, x1] = zones[i];
      const left = x0 + ((x1 - x0) * ((j * 41) % 100)) / 100;
      const sc = [3, 7, 5, 3, 5][j];
      stars += `<span class="star" style="left:${left}%;top:${-90 - j * 34}px;${a('k-rain', 1300, bt + j * 70, 10)}">${starFill(sc)}</span>`;
    }
  });
  const ring = `<div class="ring">${[0, 1, 2, 3, 4].map((i) => `<span style="--r:${-60 + i * 30}deg;${a('k-pop', 250, 3900 + i * 60, 2)}">${starFill(3)}</span>`).join('')}</div>`;
  const hand = `<div class="w-baton" style="${a('k-in', 300, 3800, 3)}">${pix(EMB.baton, { K: '#000', W: '#fff', A: '#3b2a17' }, 6)}</div>`;
  const x = AW.MOST_MVPS;
  const arm = `<div class="arm" style="animation:k-in 200ms steps(2,end) 200ms both,k-conduct 2000ms steps(16,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards">
    <span class="sleeve"></span><span class="cuff"></span><span class="handp"></span><span class="stick"></span></div>`;
  scene('MOST_MVPS', 5000, 4500,
    [[0, 'etiqueta'], [300, 'maestro: 1º tempo (baixo)'], [800, '2º (esquerda)'], [1300, '3º (direita)'], [1800, '4º (cima)'], [2400, 'luz'], [2600, 'silhueta vem do fundo'], [3800, 'cor, batuta na mão, anel'], [4300, 'flash'], [4500, 'carta']],
    `<div class="bg" style="background:radial-gradient(#f4d65e33 2px,transparent 3px) 4px 4px/18px 18px,linear-gradient(#2a1a05,#120a02)"></div>
     <div class="dim" style="${a('k-in', 400, 2300, 4)}"></div>${label('MOST_MVPS', 4500)}
     ${arm}<div class="rain">${stars}</div>${cone(2400)}
     ${walkout(x.w, { t: 2600, extra: ring + hand })}${flash(4300)}${card('MOST_MVPS', 4500)}`);
}

// Melhor nota: o 3º sobe e respira (boneco e nome), depois o 2º, pausa com a luz no meio e por fim o 1º, mais alto,
// boneco maior e brilho. Bonecos grandes nos três degraus.
{
  const pod = (rank, h, col, n, t, big, sc) => `<div class="pcol ${big ? 'big' : ''}">
    <div class="pface" style="${a('k-pop', 300, t + 600, 3)}">${body(n, sc)}</div>
    <div class="pbar px" style="height:${h}px;background:${col};${a('k-grow', 600, t, big ? 8 : 4)}">${rank}</div>
    <div class="pname px" style="${a('k-in', 200, t + 800, 2)}">${nm(n)}</div></div>`;
  const sparks = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<span style="--r:${i * 45}deg;${a('k-spark', 500, 3900, 4)}"></span>`).join('');
  const podium = `<div class="podium sm">${pod('2º', 46, '#e6ecf5', 'JOTA', -9e9, false, 3)}${pod('1º', 70, '#f4d65e', 'DIEGAO', -9e9, true, 4)}${pod('3º', 32, '#e6ecf5', 'NICO', -9e9, false, 3)}</div>`;
  scene('BEST_RATING', 5000, 4500,
    [[0, 'etiqueta'], [400, '3º sobe'], [1000, 'boneco e nome do 3º (respira)'], [1600, '2º sobe'], [2200, 'boneco e nome do 2º (respira)'], [2800, 'luz no meio (pausa)'], [3100, '1º sobe, mais alto'], [3700, '1º + brilho'], [4300, 'flash'], [4500, 'carta']],
    `<div class="bg" style="background:${bgCss('BEST_RATING')}"></div>${label('BEST_RATING', 4500)}
     <div class="dim" style="${a('k-in', 300, 2700, 3)}"></div>${cone(2800, 300, 'narrow')}
     <div class="podium">${pod('2º', 90, '#e6ecf5', 'JOTA', 1600, false, 4)}${pod('1º', 140, '#f4d65e', 'DIEGAO', 3100, true, 5)}${pod('3º', 60, '#e6ecf5', 'NICO', 400, false, 4)}
     <div class="sparks">${sparks}</div></div>
     ${flash(4300)}${card('BEST_RATING', 4500, { podium })}`);
}

BASE('CASUAL_OF_THE_YEAR', `
  <div class="mid"><div class="bounce" style="animation:k-bounce 1600ms steps(16,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards">${emb('CASUAL_OF_THE_YEAR', 8)}</div></div>`,
  [[300, 'a bola quica']]);

BASE('BREAKTHROUGH', `
  <div class="mid"><div class="rocket" style="animation:k-launch 1800ms steps(18,end) 400ms both">${emb('BREAKTHROUGH', 8)}<span class="trail"></span></div></div>`,
  [[400, 'o foguete treme'], [1200, 'decola']]);

// Craque do Ano (9 s): blecaute, a coroa desce devagar entre dois holofotes que varrem, os holofotes se juntam, a
// coroa flutua enquanto a silhueta vem do fundo devagar até ~51% da cena, segura com a luz pulsando, ganha cor, a
// coroa pousa na cabeça, chuva dourada, flash, carta.
{
  const x = AW.PLAYER_OF_THE_YEAR;
  const SCALE = 12;
  const headTop = 560 - 8 - 64 - ROWS * SCALE; // topo da cabeça no fim do walkout (8 = bordas da cena)
  const crownTop = 70;
  const land = Math.round(headTop - crownTop - 72 * 0.6 + 18); // a coroa (72 px) encolhe a 60% e assenta no cabelo
  const confetti = Array.from({ length: 14 }, (_, i) => `<span class="conf" style="left:${(i * 29) % 96}%;background:${['#f4d65e', '#9b6bff', '#fff'][i % 3]};${a('k-rain', 1100, 7400 + (i % 5) * 70, 8)}"></span>`).join('');
  scene('PLAYER_OF_THE_YEAR', 9000, 8500,
    [[0, 'blecaute'], [300, 'holofotes varrem, a coroa começa a descer'], [2600, 'holofotes se juntam'], [3000, 'coroa flutua; silhueta vem do fundo (devagar)'], [5600, 'segura: luz pulsa'], [6800, 'cor + coroa pousa na cabeça'], [7400, 'chuva dourada + nome'], [8300, 'flash'], [8500, 'carta']],
    `<div class="bg" style="background:${bgCss('PLAYER_OF_THE_YEAR')}"></div>
     <div class="black"></div>${label('PLAYER_OF_THE_YEAR', 8500)}
     <div class="beam l" style="animation:k-in 200ms steps(2,end) 300ms both,k-sweep-l 2300ms steps(12,end) 300ms both"></div>
     <div class="beam r" style="animation:k-in 200ms steps(2,end) 300ms both,k-sweep-r 2300ms steps(12,end) 300ms both"></div>
     <div class="cone gold" style="animation:k-in 300ms steps(3,end) 2600ms both,k-pulse 600ms steps(3,end) 5600ms 2"></div>
     <div class="crownfall" style="top:${crownTop}px;--land:${land}px;animation:k-crown 2700ms steps(18,end) 300ms both,k-bob 950ms steps(4,end) 3000ms 4,k-crown-land 400ms steps(4,end) 6800ms forwards">${emb('PLAYER_OF_THE_YEAR', 6)}</div>
     ${walkout(x.w, { t: 3000, walk: 2600, hold: 1200, color: 600, scale: SCALE })}
     <div class="rain">${confetti}</div>${flash(8300)}${card('PLAYER_OF_THE_YEAR', 8500)}`);
}

// ── Seleção da temporada: dados do protótipo. Vagas na formação 1-2-3-1 (x%, y% do campo).
const SLOTS = [
  { pos: 'GOL', g: 0, n: 'PAREDAO', x: 50, y: 86 },
  { pos: 'ZAG', g: 1, n: 'RAFA', x: 29, y: 66 },
  { pos: 'ZAG', g: 1, n: 'WALLINGTON', x: 71, y: 66 },
  { pos: 'ALA', g: 2, n: 'JOTA', x: 17, y: 43 },
  { pos: 'ALA', g: 2, n: 'FELIPINHO', x: 83, y: 43 },
  { pos: 'MEI', g: 3, n: 'DIEGAO', x: 50, y: 45 },
  { pos: 'ATA', g: 4, n: 'NICO', x: 50, y: 20 },
];
const GROUPS = ['GOLEIRO', 'ZAGUEIROS', 'ALAS', 'MEIO-CAMPO', 'ATACANTE'];
const sel = { slots: SLOTS.map((s) => ({ ...s, body: body(s.n, 2), big: body(s.n, 9), name: nm(s.n) })), groups: GROUPS };
// Foto: atrás em pé (ZAG, GOL, MEI, ZAG), na frente agachados (ALA, ATA, ALA); legenda com os apelidos por fila.
const BACK = ['RAFA', 'PAREDAO', 'DIEGAO', 'WALLINGTON'];
const FRONT = ['JOTA', 'NICO', 'FELIPINHO'];
const photo = {
  back: BACK.map((n) => body(n, 4)),
  front: FRONT.map((n) => crouch(n, 4)),
  ball: emb('CASUAL_OF_THE_YEAR', 2, 'ball'),
  cap: [`EM PÉ: ${BACK.map(nm).join(', ')}`, `AGACHADOS: ${FRONT.map(nm).join(', ')}`],
};

// ── Hub com 10 pacotes (6 dos números + Seleção + 3): o da Seleção ocupa a linha inteira.
function hubHtml() {
  const mini = (k, state) => {
    const x = AW[k];
    if (state === 'open')
      return `<div class="mini open" style="--b:${x.c[0]}"><div class="m-top px" style="background:${x.c[2]};color:${x.c[0]}">${x.t}</div><div class="m-face">${face(P[x.w], S(P[x.w].shirt), 2)}</div><b class="px m-name">${nm(x.w)}</b></div>`;
    return `<div class="mini ${k === 'PLAYER_OF_THE_YEAR' ? 'sp' : ''}" style="--b:${k === 'PLAYER_OF_THE_YEAR' ? '#f4d65e' : x.c[0]};background:${bgCss(k)}">
      <div class="m-emb">${emb(k, 4)}</div><div class="px m-t" style="background:${x.c[0]};color:#111">${x.t}</div><div class="px m-abrir">ABRIR</div></div>`;
  };
  return `<div class="hubpad"><div class="px h1">MELHORES DO ANO</div><div class="muted">Temporada 1 · 2026 · 6 de 10 liberados</div>
  <div class="admin px">ADMIN · <span class="key">LIBERAR PRÓXIMO: SELEÇÃO</span></div>
  <div class="grid">${['TOP_SCORER', 'TOP_ASSISTS', 'TOP_GOALKEEPER', 'MOST_WINS', 'MOST_MVPS', 'BEST_RATING'].map((k, i) => mini(k, i < 5 ? 'open' : 'ready')).join('')}
  <div class="mini wide locked"><span class="px">🔒 SELEÇÃO DA TEMPORADA · 5 POSIÇÕES, UM PACOTE</span></div>${['CASUAL_OF_THE_YEAR', 'BREAKTHROUGH', 'PLAYER_OF_THE_YEAR'].map((k) => `<div class="mini locked"><span class="px">🔒 ${AW[k].t}</span></div>`).join('')}</div>
  <div class="px h1" style="margin-top:16px;font-size:13px">LIBERADA, PARA O JOGADOR</div>
  <div class="mini wide" style="--b:#fff;background:${bgCss('SELECAO')};margin-top:8px"><div class="m-emb">${emb('SELECAO', 5)}</div><div class="px m-t" style="background:#000;color:#fff">SELEÇÃO DA TEMPORADA</div><div class="px m-abrir">ABRIR</div></div>
  <div class="muted small">O da Seleção é um pacote só: ocupa a linha inteira e abre no campo. O admin libera as 5 posições com um toque (o botão vira “LIBERAR PRÓXIMO: SELEÇÃO” quando é a vez dela).</div></div>`;
}

const css = `
@font-face{font-family:Silk;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2)}
@font-face{font-family:Silk;font-weight:700;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2)}
@font-face{font-family:Chakra;src:url(/apps/web/node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-400-normal.woff2)}
*{box-sizing:border-box;margin:0}
body{background:#1a1a1a;font-family:Chakra,sans-serif;color:${C.text};display:flex;gap:24px;padding:20px;align-items:flex-start}
.px{font-family:Silk,monospace;letter-spacing:.06em;text-transform:uppercase}
.muted{color:${C.muted};font-size:13px;line-height:1.35}.small{font-size:12px;margin-top:10px}
aside{width:330px;display:flex;flex-direction:column;gap:10px}
aside h1{font-size:18px}aside button{font-family:Silk,monospace;text-transform:uppercase;font-size:12px;padding:10px;border:3px solid #000;background:${C.surface};color:${C.text};cursor:pointer;text-align:left}
aside button.on{background:#facc15;color:#000}
.phone{width:var(--w,390px);background:${C.bg};border:4px solid #000;box-shadow:6px 6px 0 #000;position:relative;padding:14px 16px}
#hub{width:390px}
.stage{position:relative;height:560px;overflow:hidden;border:4px solid #000;cursor:pointer;contain:paint}
.skip{position:absolute;top:10px;left:10px;z-index:30;background:#000;color:#fff;padding:12px 14px;font-size:13px;border:0;box-shadow:inset 0 0 0 2px #fff5}
.tl{margin-top:10px;background:#000;height:10px;position:relative}.tl i{position:absolute;inset:0;background:#facc15;transform-origin:0 50%;transform:scaleX(0)}
.ticks{position:relative;margin-top:6px;font-size:12px;color:${C.muted};display:flex;flex-direction:column;gap:2px}
.ticks div b{color:#facc15;display:inline-block;width:52px}
.bg,.dim,.black,.flash{position:absolute;inset:0}.dim{background:#000b}.black{background:#000}.flash{background:#fff;opacity:0;z-index:20;pointer-events:none}
.lbl{position:absolute;top:14px;right:12px;z-index:25;color:#111;border:3px solid #000;padding:5px 8px;font-size:13px}
.cone{position:absolute;left:50%;top:0;width:340px;margin-left:-170px;height:500px;background:linear-gradient(#fff9,#fff0);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);opacity:0}
.cone.narrow{width:220px;margin-left:-110px}.cone.gold{background:linear-gradient(#f4d65ecc,#f4d65e00)}
.walker{position:absolute;left:50%;bottom:64px;transform-origin:50% 100%;z-index:5}
.walker>.w-sil,.walker>.w-col{position:absolute;bottom:0;left:0}.w-sil svg{filter:brightness(0)}.w-col{opacity:0}
.wname{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:24px;color:#fff;background:#000;padding:8px 0;z-index:6}
.awcard{position:absolute;inset:18px;z-index:26;border:4px solid #000;box-shadow:0 0 0 4px var(--b);background:#000;opacity:0}
.aw-top{padding:8px;font-size:12px;border-bottom:3px solid #000}
.aw-in{height:calc(100% - 36px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.aw-name{font-size:24px;color:#fff;background:#000;padding:4px 10px}.aw-stat{background:#000;color:#fff;padding:4px 10px;font-size:13px}.aw-stat b{font-size:20px;color:#facc15}
.mid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:80px}
/* Artilheiro */
.goal{position:absolute;top:56px;left:50%;width:min(290px,88%);transform:translateX(-50%);height:150px}
.posts{position:absolute;inset:0;border:10px solid #fff;border-bottom:0;box-shadow:0 0 0 3px #000,inset 0 0 0 3px #000}
.net{position:absolute;inset:10px 10px 0;background:repeating-linear-gradient(0deg,#fff8 0 2px,transparent 2px 12px),repeating-linear-gradient(90deg,#fff8 0 2px,transparent 2px 12px),#0003;transform-origin:50% 0}
.ball-start{position:absolute;left:calc(50% - 6px);bottom:56px;z-index:3}
.legwrap{position:absolute;left:calc(50% - 120px);bottom:56px}.leg{transform-origin:40px 0}
.gol{position:absolute;top:226px;left:0;right:0;text-align:center;font-size:58px;color:#f3ead3;z-index:8;
  text-shadow:-4px -4px 0 #000,4px -4px 0 #000,-4px 4px 0 #000,4px 4px 0 #000,0 4px 0 #000,0 -4px 0 #000,4px 0 0 #000,-4px 0 0 #000,6px 8px 0 #000}
/* Garçom, Paredão, Vitórias, Avulso, Revelação */
.hatw{position:relative}.popup{position:absolute;margin-top:-150px}
.wall{display:flex;flex-direction:column-reverse;gap:4px;width:240px}.row{height:48px;border:3px solid #000;background:repeating-linear-gradient(90deg,#c3ced9 0 46px,#3d4857 46px 50px);transform-origin:50% 100%}
.cup{position:relative}.glint{position:absolute;top:-30px;left:50%;margin-left:-30px;width:60px;height:60px;background:radial-gradient(circle,#fff 0 20%,transparent 60%)}
.rocket{display:flex;flex-direction:column;align-items:center}.trail{width:16px;height:100px;background:linear-gradient(#facc15,transparent)}
/* Mais Craques: braço do maestro em blocos de pixel, gira a partir do ombro (fora da cena, à direita) */
.arm{position:absolute;right:-30px;top:330px;width:250px;height:40px;transform-origin:100% 50%;z-index:4;opacity:0}
.arm .sleeve{position:absolute;right:0;top:4px;width:150px;height:32px;background:#1b1030;border:3px solid #000}
.arm .cuff{position:absolute;right:150px;top:4px;width:16px;height:32px;background:#fff;border:3px solid #000}
.arm .handp{position:absolute;right:164px;top:6px;width:28px;height:28px;background:#c98d5a;border:3px solid #000}
.arm .stick{position:absolute;right:190px;top:16px;width:64px;height:8px;background:#fff;border:3px solid #000}
.rain{position:absolute;inset:0;pointer-events:none;z-index:3}.star{position:absolute}
.ring{position:absolute;left:50%;top:-20px}.ring span{position:absolute;left:-18px;opacity:0;transform:rotate(var(--r)) translateY(-30px)}
.w-baton{position:absolute;right:-26px;top:44%;opacity:0}
/* Melhor nota */
.podium{position:absolute;left:0;right:0;bottom:70px;display:flex;justify-content:center;align-items:flex-end;gap:8px}
.podium.sm{position:static}
.pcol{display:flex;flex-direction:column;align-items:center;gap:6px;width:84px}.pcol.big{width:96px}
.pbar{width:100%;border:3px solid #000;color:#000;display:flex;justify-content:center;padding-top:6px;font-size:18px;transform-origin:50% 100%}
.pname{font-size:13px;color:#fff;background:#000;padding:3px 5px}
.podium.sm .pcol{width:62px}.podium.sm .pcol.big{width:72px}.podium.sm .pname{font-size:10px}
.sparks{position:absolute;left:50%;bottom:300px}.sparks span{position:absolute;width:10px;height:10px;background:#f4d65e;border:2px solid #000;opacity:0}
/* Craque do Ano */
.beam{position:absolute;top:-20px;width:120px;height:560px;background:linear-gradient(#fff8,#fff0);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);transform-origin:50% 0;opacity:0}
.beam.l{left:20px}.beam.r{right:20px}
.crownfall{position:absolute;left:50%;margin-left:-36px;z-index:7;transform-origin:50% 0}
.conf{position:absolute;top:-20px;width:10px;height:10px;border:2px solid #000}
/* Seleção */
.field{position:absolute;inset:0;background:repeating-linear-gradient(180deg,#1b4f2d 0 28px,#226238 28px 56px)}
.field:before{content:'';position:absolute;inset:16px;border:3px solid #fff8}
.field:after{content:'';position:absolute;left:16px;right:16px;top:50%;border-top:3px solid #fff8}
#dimL{position:absolute;inset:0;background:#000a;z-index:6;opacity:0;pointer-events:none}
.slot{position:absolute;width:64px;margin-left:-32px;margin-top:-44px;display:flex;flex-direction:column;align-items:center;gap:3px;z-index:5}
.slot.placed{z-index:7}
.fcard{width:56px;height:76px;border:3px solid #000;background:repeating-linear-gradient(-45deg,#2f9b55 0 6px,#14532d 6px 9px);box-shadow:0 0 0 3px #fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:4px 0}
.fcard .q{font-size:26px;color:#fff;text-shadow:2px 2px 0 #000}.fcard .p{font-size:13px;background:#000;color:#facc15;padding:1px 4px}
.slot.next .fcard{box-shadow:0 0 0 4px #facc15;animation:k-breathe 900ms steps(3,end) infinite alternate}
.slot.next:after{content:'TOQUE';font-family:Silk;font-size:13px;background:#facc15;color:#000;padding:2px 5px;border:2px solid #000}
.slot .tag{font-size:12px;background:#000;color:#fff;padding:2px 4px;white-space:nowrap;box-shadow:0 0 0 2px #fff}
.selhead{position:absolute;top:12px;left:84px;right:8px;text-align:right;z-index:9}
.selhead .px{display:inline-block;background:#000;color:#facc15;font-size:13px;padding:6px 6px;border:2px solid #facc15;white-space:nowrap;letter-spacing:.02em}
.ov{position:absolute;inset:0;z-index:12;pointer-events:none}
.ov .travel{position:absolute;left:50%;top:44%;margin:-38px 0 0 -28px}
.ov .pos{position:absolute;top:60px;left:0;right:0;text-align:center;font-size:15px;color:#facc15;text-shadow:2px 2px 0 #000}
.ov .sname{position:absolute;left:0;right:0;top:88px;text-align:center;font-size:24px;color:#fff;background:#000;padding:8px 0}
.fly{position:absolute;left:50%;bottom:150px;transform-origin:50% 100%}
.photo{position:absolute;inset:0;z-index:14;background:#0b1d12;opacity:0}
.photo .shot{position:absolute;inset:22px 12px 176px;overflow:hidden;background:linear-gradient(#0b1d12 0 30%,#1b4f2d 30%);border:3px solid #000}
.photo .stands{position:absolute;left:0;right:0;top:0;height:30%;background:radial-gradient(#facc15 1px,transparent 2px) 0 0/9px 7px,radial-gradient(#cfcab5 1px,transparent 2px) 4px 3px/11px 8px;opacity:.5}
.photo .gpost{position:absolute;left:8%;right:8%;top:18%;height:34%;border:6px solid #fff;border-bottom:0;box-shadow:0 0 0 2px #000;background:repeating-linear-gradient(0deg,#fff3 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,#fff3 0 1px,transparent 1px 8px)}
.photo .rowb,.photo .rowf{position:absolute;left:0;right:0;display:flex;justify-content:center}
.photo .rowb{bottom:96px}.photo .rowb>span{margin:0 -3px}
.photo .rowf{bottom:22px;gap:14px}
.photo .rowb>span,.photo .rowf>span{opacity:0;position:relative;display:flex;flex-direction:column;align-items:center}
.photo .rowb>span:after,.photo .rowf>span:after{content:'';width:54px;height:8px;background:#0006;margin-top:-4px}
.photo .pball{position:absolute;left:50%;bottom:8px;margin-left:-12px;opacity:0}
.photo .frame{position:absolute;inset:14px 4px 50px;border:10px solid #f3ead3;border-bottom-width:134px;box-shadow:5px 5px 0 #000;opacity:0;pointer-events:none}
.photo .cap{position:absolute;left:-4px;right:-4px;bottom:-128px;text-align:center;color:#111}
.photo .cap b{display:block;font-family:Silk;font-size:13px;letter-spacing:0;margin-bottom:6px;white-space:nowrap}
.photo .cap span{display:block;font-size:13px;line-height:1.25;font-weight:700}
.photo .count{position:absolute;top:60px;left:0;right:0;text-align:center;font-size:44px;color:#fff;text-shadow:3px 3px 0 #000;z-index:3}
.photo .count span{opacity:0;position:absolute;left:0;right:0}
.photo .share{position:absolute;left:16px;right:16px;bottom:4px;background:#facc15;color:#000;border:3px solid #000;text-align:center;padding:10px;font-size:13px;opacity:0}
/* Hub */
.hubpad .h1{font-size:20px;margin-bottom:4px}.admin{margin:10px 0;font-size:12px}.admin .key{background:#facc15;color:#000;padding:6px 8px;border:3px solid #000;display:inline-block}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}
.mini{border:3px solid #000;box-shadow:0 0 0 3px var(--b,#555);aspect-ratio:3/4;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 2px;font-size:10px;text-align:center}
.mini.wide{grid-column:1/-1;aspect-ratio:auto;height:110px;flex-direction:row;justify-content:space-around;padding:8px}
.mini.sp{box-shadow:0 0 0 3px #f4d65e,0 0 14px #f4d65e}
.mini .m-t{padding:2px 3px;border:2px solid #000}.mini .m-abrir{background:#000;color:#fff;padding:2px 4px}
.mini.open{background:${C.surface}}.mini .m-top{width:100%;padding:2px}.mini .m-name{font-size:11px}
.mini.locked{background:#09190f;justify-content:center;color:${C.muted};box-shadow:0 0 0 3px #333}
/* Movimento: só transform e opacity, em degraus (steps) */
@keyframes k-in{from{opacity:0}to{opacity:1}}
@keyframes k-out{from{opacity:1}to{opacity:0}}
@keyframes k-walk{0%{opacity:0;transform:translateY(-150px) scale(.12)}1%{opacity:1}100%{opacity:1;transform:none}}
@keyframes k-drop-s{from{opacity:0;transform:translateY(-30px)}to{opacity:1;transform:none}}
@keyframes k-flash{0%{opacity:0}40%{opacity:1}100%{opacity:0}}
@keyframes k-final{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
@keyframes k-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes k-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes k-windup{from{transform:rotate(0)}to{transform:rotate(35deg)}}
@keyframes k-kick{from{transform:rotate(35deg)}to{transform:rotate(-50deg)}}
@keyframes k-shot{from{transform:none}to{transform:translate(-24px,-330px) scale(.5)}}
@keyframes k-net{0%{transform:none}25%{transform:translateY(-18px) scale(1.14,.8)}55%{transform:translateY(6px) scale(.96,1.06)}80%{transform:translateY(-4px) scale(1.03,.96)}100%{transform:none}}
@keyframes k-turn{from{transform:rotate(-90deg)}to{transform:none}}
@keyframes k-popup{0%{opacity:0;transform:translateY(60px) scale(.4)}1%{opacity:1}100%{opacity:1;transform:translateY(-40px) scale(1)}}
@keyframes k-lift{from{transform:translateY(160px)}to{transform:translateY(-30px)}}
@keyframes k-glint{0%{opacity:0;transform:scale(.3)}50%{opacity:1}100%{opacity:0;transform:scale(1.8)}}
@keyframes k-rain{from{transform:none}to{transform:translateY(720px)}}
@keyframes k-conduct{0%{transform:rotate(0)}12%{transform:rotate(-28deg)}25%{transform:rotate(0)}37%{transform:rotate(12deg)}50%{transform:rotate(0)}62%{transform:rotate(-12deg)}75%{transform:rotate(0)}87%{transform:rotate(26deg)}100%{transform:rotate(0)}}
@keyframes k-spark{0%{opacity:0;transform:rotate(var(--r)) translateY(0)}1%{opacity:1}100%{opacity:0;transform:rotate(var(--r)) translateY(-80px)}}
@keyframes k-bounce{0%{transform:translate(-120px,-200px)}20%{transform:translate(-70px,40px)}36%{transform:translate(-40px,-90px)}52%{transform:translate(-10px,40px)}66%{transform:translate(10px,-40px)}80%{transform:translate(24px,40px)}90%{transform:translate(30px,10px)}100%{transform:translate(34px,40px)}}
@keyframes k-launch{0%{transform:translateY(80px)}8%{transform:translate(-5px,80px)}16%{transform:translate(5px,80px)}24%{transform:translate(-5px,80px)}32%{transform:translate(5px,80px)}44%{transform:translateY(80px)}100%{transform:translateY(-480px)}}
@keyframes k-sweep-l{0%{transform:rotate(-30deg)}50%{transform:rotate(20deg)}100%{transform:rotate(-30deg) translateX(110px)}}
@keyframes k-sweep-r{0%{transform:rotate(30deg)}50%{transform:rotate(-20deg)}100%{transform:rotate(30deg) translateX(-110px)}}
@keyframes k-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes k-crown{from{transform:translateY(-200px)}to{transform:none}}
@keyframes k-bob{0%,100%{transform:none}50%{transform:translateY(10px)}}
@keyframes k-crown-land{from{transform:none}to{transform:translateY(var(--land)) scale(.6)}}
@keyframes k-breathe{from{transform:none}to{transform:scale(1.08)}}
@keyframes k-travel{from{transform:translate(var(--dx),var(--dy)) scale(.8)}to{transform:scale(1.8)}}
@keyframes k-shake{0%,100%{transform:scale(1.8)}25%{transform:scale(1.8) rotate(-6deg)}75%{transform:scale(1.8) rotate(6deg)}}
@keyframes k-burst{from{opacity:1;transform:scale(1.8)}to{opacity:0;transform:scale(2.6)}}
@keyframes k-home{from{transform:none}to{transform:translate(var(--hx),var(--hy)) scale(.22)}}
@keyframes k-row{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes k-count{0%{opacity:0;transform:scale(1.6)}30%{opacity:1;transform:none}100%{opacity:0}}
@keyframes k-tilt{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:rotate(-1.5deg)}}
.reduced .stage *{animation-duration:1ms!important;animation-delay:0ms!important}
`;

// ── Página: escolha a cena à esquerda; a do meio roda com Pular e a régua do tempo; a da direita é o hub.
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>26b · volta 2 · protótipo que roda</title><style>${css}</style></head><body>
<aside>
  <h1 class="px">26b · novo ritmo</h1>
  <div class="muted">Toque na cena (ou em Pular) para ir direto à carta. “Repetir” roda de novo. A régua amarela mostra o tempo; embaixo, o que acontece em cada instante.</div>
  <div id="menu"></div>
  <label class="muted"><input type="checkbox" id="rm"> reduzir movimento (vai direto ao quadro final, com fade)</label>
  <label class="muted"><input type="checkbox" id="w320"> celular de 320 px</label>
</aside>
<div class="phone" id="ph"><div class="stage" id="stage"></div><div class="tl"><i id="bar"></i></div><div class="ticks" id="ticks"></div></div>
<div class="phone" id="hub">${hubHtml()}</div>
<script>
const SC=${JSON.stringify(SC)};
const SEL=${JSON.stringify(sel)};
const PHOTO=${JSON.stringify(photo)};
const stage=document.getElementById('stage'),bar=document.getElementById('bar'),ticks=document.getElementById('ticks');
const P=new URLSearchParams(location.search);
if(P.get('w')==='320')document.getElementById('w320').checked=true;
const applyW=()=>document.getElementById('ph').style.setProperty('--w',document.getElementById('w320').checked?'320px':'390px');applyW();
document.getElementById('w320').onchange=()=>{applyW();const on=document.querySelector('#menu button.on');if(on)play(on.dataset.id)};
let timers=[];
const clear=()=>{timers.forEach(clearTimeout);timers=[]};
const later=(f,ms)=>timers.push(setTimeout(f,ms));
const reduced=()=>document.getElementById('rm').checked;
function setBar(ms,fases){bar.style.animation='none';bar.offsetWidth;bar.style.animation='k-bar '+ms+'ms linear both';
  ticks.innerHTML=fases.map(f=>'<div><b>'+(f[0]/1000).toFixed(1).replace('.',',')+' s</b>'+f[1]+'</div>').join('')}
const st=document.createElement('style');st.textContent='@keyframes k-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}';document.head.append(st);
function skipBtn(onSkip,hideAt){const b=document.createElement('button');b.className='skip px';b.textContent='Pular';b.onclick=e=>{e.stopPropagation();onSkip()};
  if(hideAt!=null)b.style.animation='k-out 150ms steps(2,end) '+hideAt+'ms forwards';stage.append(b)}
function toEnd(){document.getAnimations().forEach(x=>{if(x.effect&&x.effect.target&&stage.contains(x.effect.target)){try{x.finish()}catch(e){}}})}
function play(id){
  clear();stage.className='stage';document.body.classList.toggle('reduced',reduced());
  document.querySelectorAll('#menu button').forEach(b=>b.classList.toggle('on',b.dataset.id===id));
  if(id==='SELECAO')return selecao();
  const s=SC.find(x=>x.id===id);stage.innerHTML=s.html;setBar(reduced()?1:s.total,s.fases);
  stage.onclick=()=>toEnd();skipBtn(toEnd,s.cardAt);
}
// Seleção: pacote abre no campo; uma carta por vaga; toque na da vez (as de vaga de 2 brilham juntas).
let placed=0;
function selecao(){
  placed=0;stage.onclick=null;
  stage.innerHTML='<div class="field"></div><div id="dimL"></div><div class="selhead"><span class="px" id="selh">SELEÇÃO</span></div><div id="slots"></div><div class="ov" id="ov"></div>';
  skipBtn(()=>{clear();placed=SEL.slots.length;document.getElementById('ov').innerHTML='';document.getElementById('dimL').style.opacity=0;drawSlots();teamPhoto(true)});
  setBar(1,[[0,'toque na carta da vez (brilha)'],[0,'cada jogador: ~6 s'],[600,'carta vai ao centro e cresce'],[1600,'treme, a luz acende'],[1900,'estoura: silhueta vem do fundo'],[3500,'cor + nome (faixa própria no alto)'],[5000,'o boneco vai para a vaga e fica'],[0,'vaga de 2: um toque, os dois em sequência (~12 s)'],[0,'no fim: a foto do time (~5,5 s)']]);
  drawSlots();
}
function nextGroup(){return placed<SEL.slots.length?SEL.slots[placed].g:-1}
// Apelido inteiro: encolhe a fonte até caber na largura da vaga (mesma ideia do FitName do app), mínimo 10 px
function fit(){const W=stage.clientWidth;document.querySelectorAll('.slot .tag').forEach(t=>{let f=12;t.style.fontSize=f+'px';while(t.scrollWidth>W*0.31&&f>10){f-=0.5;t.style.fontSize=f+'px'}})}
function drawSlots(){
  const g=nextGroup();
  document.getElementById('slots').innerHTML=SEL.slots.map((s,i)=>'<div class="slot '+(i<placed?'placed':'')+(s.g===g&&i>=placed?' next':'')+'" data-i="'+i+'" style="left:'+s.x+'%;top:'+s.y+'%">'+(i<placed?s.body+'<span class="tag px">'+s.name+'</span>':'<div class="fcard"><span class="q px">?</span><span class="p px">'+s.pos+'</span></div>')+'</div>').join('');
  document.querySelectorAll('.slot.next').forEach(el=>el.onclick=e=>{e.stopPropagation();revealGroup()});
  const h=document.getElementById('selh');if(h)h.textContent=g<0?'SELEÇÃO COMPLETA':['VEZ: GOLEIRO','VEZ: ZAGUEIROS (2)','VEZ: ALAS (2)','VEZ: MEIO-CAMPO','VEZ: ATACANTE'][g];
  fit();
}
function a(n,d,t,s){return 'animation:'+n+' '+d+'ms steps('+s+',end) '+t+'ms both'}
function revealOne(i,t0,first){
  const s=SEL.slots[i],ov=document.getElementById('ov'),dim=document.getElementById('dimL');
  const W=stage.clientWidth,H=stage.clientHeight,R=reduced()?0.001:1,T=x=>Math.round(x*R);
  const dx=(s.x/100*W-W/2)+'px',dy=(s.y/100*H-0.44*H)+'px';
  const hx=(s.x/100*W-W/2)+'px',hy=(s.y/100*H+20-(H-150))+'px';
  const sl=document.querySelector('.slot[data-i="'+i+'"] .fcard');if(sl)sl.style.visibility='hidden';
  dim.style.animation=first?'k-in '+T(400)+'ms steps(4,end) '+T(t0+300)+'ms both':'none';if(!first)dim.style.opacity=1;
  ov.innerHTML=
    '<div class="pos px" style="'+a('k-in',200,T(t0),2)+'">'+SEL.groups[s.g]+'</div>'+
    '<div class="travel" style="--dx:'+dx+';--dy:'+dy+'"><div class="bigcard" style="animation:k-travel '+T(600)+'ms steps(6,end) '+T(t0)+'ms both,k-shake 250ms steps(2,end) '+T(t0+700)+'ms 4,k-burst 300ms steps(3,end) '+T(t0+1600)+'ms forwards"><div class="fcard"><span class="q px">?</span><span class="p px">'+s.pos+'</span></div></div></div>'+
    '<div class="cone" style="'+a('k-in',400,T(t0+600),4)+'"></div>'+
    '<div class="flash" style="'+a('k-flash',300,T(t0+1600),3)+'"></div>'+
    '<div class="fly" style="width:144px;margin-left:-72px;--hx:'+hx+';--hy:'+hy+';animation:k-home '+T(1000)+'ms steps(8,end) '+T(t0+5000)+'ms both"><div class="walker" style="position:relative;left:auto;bottom:auto;margin:0;width:144px;height:216px;'+a('k-walk',T(1600),T(t0+1900),16)+'"><div class="w-sil">'+s.big+'</div><div class="w-col" style="'+a('k-in',T(500),T(t0+3500),3)+'">'+s.big+'</div></div></div>'+
    '<div class="sname px" style="animation:k-drop-s 300ms steps(3,end) '+T(t0+3800)+'ms both,k-out 200ms steps(2,end) '+T(t0+5000)+'ms forwards">'+s.name+'</div>';
}
function revealGroup(){
  const g=nextGroup();if(g<0)return;
  const idx=SEL.slots.map((s,i)=>s.g===g?i:-1).filter(i=>i>=0);
  const R=reduced()?0.001:1;
  document.querySelectorAll('.slot').forEach(el=>{el.onclick=null;el.classList.remove('next')});
  idx.forEach((i,k)=>{
    later(()=>revealOne(i,0,k===0),k*6000*R);
    later(()=>{placed=i+1;drawSlots();if(k<idx.length-1){document.querySelectorAll('.slot').forEach(el=>{el.onclick=null;el.classList.remove('next')})}else{document.getElementById('ov').innerHTML='';const d=document.getElementById('dimL');d.style.animation='k-out 300ms steps(3,end) both';if(placed===SEL.slots.length)later(()=>teamPhoto(false),800*R)}},(k+1)*6000*R);
  });
}
// A foto do time: trave e arquibancada ao fundo, fila de trás em pé, a da frente agachada, bola na frente, sombra no
// chão; contagem 3-2-1, flash, moldura com título e legenda dos apelidos por fila, compartilhar.
function teamPhoto(instant){
  const R=reduced()||instant?0.001:1,T=x=>Math.round(x*R);
  setBar(reduced()?1:5500,[[0,'campo some, cenário da foto'],[400,'fila de trás (em pé), um a um'],[1600,'agachados + bola'],[2300,'3 · 2 · 1'],[3500,'flash (clique)'],[3800,'moldura, título e apelidos'],[4600,'COMPARTILHAR A FOTO']]);
  const ph=document.createElement('div');ph.className='photo';ph.style.cssText=a('k-in',T(400),0,4);
  ph.innerHTML='<div class="shot"><div class="stands"></div><div class="gpost"></div>'+
    '<div class="rowb">'+PHOTO.back.map((b,i)=>'<span style="'+a('k-row',T(300),T(400+i*300),3)+'">'+b+'</span>').join('')+'</div>'+
    '<div class="rowf">'+PHOTO.front.map((b,i)=>'<span style="'+a('k-row',T(300),T(1600+i*250),3)+'">'+b+'</span>').join('')+'</div>'+
    '<div class="pball" style="'+a('k-in',T(200),T(2200),2)+'">'+PHOTO.ball+'</div>'+
    '<div class="count px">'+['3','2','1'].map((c,i)=>'<span style="'+a('k-count',T(400),T(2300+i*400),4)+'">'+c+'</span>').join('')+'</div></div>'+
    '<div class="frame" style="'+a('k-tilt',T(500),T(3800),5)+'"><div class="cap"><b>SELEÇÃO DA TEMPORADA 1</b>'+PHOTO.cap.map(c=>'<span>'+c+'</span>').join('')+'</div></div>'+
    '<div class="flash" style="'+a('k-flash',T(300),T(3500),3)+'"></div>'+
    '<div class="share px" style="'+a('k-in',T(200),T(4600),2)+'">COMPARTILHAR A FOTO</div>';
  stage.append(ph);
}
// Menu
const NAMES={TOP_SCORER:'Artilheiro (5 s): chute e gol',TOP_ASSISTS:'Garçom (5 s)',TOP_GOALKEEPER:'Paredão (5 s)',MOST_WINS:'Mais vitórias (5 s)',MOST_MVPS:'Mais Craques (5 s): maestro',BEST_RATING:'Melhor nota (5 s): pódio 3-2-1',SELECAO:'Seleção da temporada (interativa)',CASUAL_OF_THE_YEAR:'Avulso do Ano (5 s)',BREAKTHROUGH:'Revelação do Ano (5 s)',PLAYER_OF_THE_YEAR:'Craque do Ano (9 s)'};
const menu=document.getElementById('menu');
Object.keys(NAMES).forEach(id=>{const b=document.createElement('button');b.dataset.id=id;b.textContent=NAMES[id];b.onclick=()=>play(id);menu.append(b)});
const rb=document.createElement('button');rb.textContent='↻ Repetir';rb.onclick=()=>{const on=document.querySelector('#menu button.on');if(on)play(on.dataset.id)};menu.append(rb);
// Storyboard: ?cena=ID&t=ms congela; ?cena=SELECAO&placed=n&t=ms congela a revelação da vaga n; &foto=ms a foto.
const cena=P.get('cena')||'TOP_SCORER';play(cena);
function freeze(t){document.getAnimations().forEach(x=>{x.pause();x.currentTime=t})}
if(cena==='SELECAO'&&P.has('placed')){placed=+P.get('placed');drawSlots();
  if(P.has('foto')){teamPhoto(false);freeze(+P.get('foto'))}
  else if(P.has('t')){document.querySelectorAll('.slot').forEach(el=>el.classList.remove('next'));revealOne(placed,0,true);freeze(+P.get('t'))}
  else freeze(0)}
else if(P.has('t'))freeze(+P.get('t'));
window.__ready=true;
</script></body></html>`;

writeFileSync(new URL('./index-2.html', import.meta.url), html);
console.log('ok index-2.html', SC.length, 'cenas');
