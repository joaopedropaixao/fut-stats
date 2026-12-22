// Protótipo que roda (Portão 1 da volta 2 da 26b, pedido do dono de 22 dez 2026): o novo ritmo das entradas
// (~5 s por prêmio, ~9 s no Craque do Ano), o walkout em todos, o chute do Artilheiro, o maestro do Mais Craques,
// o pódio 3º→2º→1º e a Seleção da temporada como pack opening no campo, com a foto do time. Não é código do app.
// Rodar: node gen-2.mjs → index-2.html. Servir a raiz do repo (python3 -m http.server) e abrir
// /docs/design/prints/melhores-do-ano/prototipo/index-2.html. ?cena=<id>&t=<ms> congela um quadro (storyboard).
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
const disc = (n, s = 3) => face(P[n], S(P[n].shirt), s);

// Boneco agachado (fila da frente da foto): mesma cabeça e tronco do boneco grande, pernas dobradas.
const CROUCH = [
  'KTTKTTTTTTTTKTTK',
  'KssKTTTTTTTTKssK',
  '.KKKkkkkkkkkKKK.',
  '.KkkkkkKKkkkkkK.',
  '.KsssKK..KKsssK.',
  'KbbbbK....KbbbbK',
];
function crouch(n, scale = 3) {
  const a = P[n];
  const long = a.hair === 'LONG';
  let m = shade([...FACE_TOP[a.hair].map(pad), pad(long ? '.KhhKKKKhhK.' : '....KKKK....'), ...(long ? TORSO_LONG : TORSO), ...CROUCH]);
  m = applyShirt(applyBeard(m, BEARD_12[a.beard], 2), S(a.shirt));
  return svg(m, palette(a, S(a.shirt), 'body'), scale);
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
  baton: ['..........KW', '.........KWK', '........KWK.', '.......KWK..', '......KWK...', '.....KWK....', '....KWK.....', '...KAK......', '..KAAK......', '.KAAK.......', '.KKK........', '............'],
  // Perna com chuteira do Artilheiro: coxa e meião (s pele, M meião), chuteira (A) com travas (W)
  leg: ['..KKKK......', '..KssK......', '..KssK......', '..KssK......', '..KssK......', '..KssK......', '..KssK......', '..KMMK......', '..KMMK......', '..KMMK......', '..KMMKKKKK..', '.KAAAALLLAK.', 'KAAAAAAAAAAK', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '..W..W..W...'],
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
  return pix(EMB[e], { K: '#000', A: k === 'SELECAO' ? '#2f9b55' : c[1], a: c[2], L: c[0], W: '#fff', F: '#facc15', M: '#f3ead3', s: '#c98d5a' }, s);
};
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

// ── Peças comuns: etiqueta, luz, walkout (silhueta → cor), flash, carta.
const label = (k) => `<div class="lbl px" style="background:${AW[k].c[0]};${a('k-in', 300, 0, 3)}">${AW[k].t}</div>`;
const cone = (t, d = 400, cls = '') => `<div class="cone ${cls}" style="${a('k-in', d, t, 4)}"></div>`;
// Walkout: a silhueta sobe do fundo sob a luz (aproximação), segura e ganha cor; o nome cai por último.
function walkout(n, { t, walk = 1200, hold = 0, color = 400, scale = 6, extraOnHead = '' }) {
  const tc = t + walk + hold;
  return `<div class="walker" style="${a('k-walk', walk, t, Math.round(walk / 100))}">
    <div class="w-sil">${body(n, scale)}</div>
    <div class="w-col" style="${a('k-in', color, tc, 3)}">${body(n, scale)}</div>${extraOnHead}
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

// ── As cenas. Cada uma: { id, k, total, fases: [[ms, texto]], html }
const SC = [];
const scene = (id, k, total, fases, html) => SC.push({ id, k, total, fases, html });

// Base de 5 s para os prêmios: 0,3–2,6 s o adereço da identidade; 2,4 s a luz; 2,6–3,8 s a silhueta se aproxima;
// 3,8 s a cor e o nome; 4,3 s o flash; 4,5 s a carta (fica).
const BASE = (k, prop, fases) => {
  const x = AW[k];
  scene(k, k, 5000, [[0, 'etiqueta'], ...fases, [2400, 'luz'], [2600, 'silhueta se aproxima'], [3800, 'cor + nome'], [4300, 'flash'], [4500, 'carta (fica)']],
    `<div class="bg" style="background:${bgCss(k)}"></div>
     <div class="dim" style="${a('k-in', 400, 2300, 4)}"></div>
     ${label(k)}${prop}${cone(2400)}
     ${walkout(x.w, { t: 2600 })}${flash(4300)}${card(k, 4500)}`);
};

// Artilheiro: a perna arma, chuta, a bola voa e entra, a rede balança, GOL!
BASE('TOP_SCORER', `
  <div class="goal" style="${a('k-in', 300, 300, 3)}">
    <div class="net" style="${a('k-net', 500, 1850, 5)}"></div><div class="posts"></div></div>
  <div class="ball-start"><div class="kball" style="${a('k-shot', 600, 1250, 6)}">${emb('TOP_SCORER', 3, 'ball')}</div></div>
  <div class="legwrap" style="animation:k-in 200ms steps(2,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards"><div class="leg" style="animation:k-windup 600ms steps(4,end) 500ms both,k-kick 150ms steps(2,end) 1100ms forwards">${emb('TOP_SCORER', 9, 'leg')}</div></div>
  <div class="gol px" style="animation:k-pop 300ms steps(3,end) 1900ms both,k-out 200ms steps(2,end) 2400ms forwards">GOL!</div>`,
  [[500, 'perna arma'], [1100, 'chute'], [1250, 'bola voa'], [1850, 'entra, rede balança'], [1900, 'GOL!']]);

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

// Mais Craques: a batuta rege em 4 tempos (esquerda, direita, cima, baixo) e cada tempo solta uma leva de estrelas
// no lado para onde ela aponta; as levas se sobrepõem. No fim, o craque sai com um anel de estrelas na cabeça.
{
  const beats = [300, 800, 1300, 1800];
  const zones = [[6, 40], [52, 92], [26, 70], [14, 86]];
  let stars = '';
  beats.forEach((bt, i) => {
    for (let j = 0; j < 4; j++) {
      const [x0, x1] = zones[i];
      const left = x0 + ((x1 - x0) * (j * 37 % 100)) / 100;
      const sc = [2, 3, 4, 3][j];
      stars += `<span class="star" style="left:${left}%;top:${-30 - j * 26}px;${a('k-rain', 1300, bt + j * 90, 9)}">${emb('MOST_MVPS', sc)}</span>`;
    }
  });
  const ring = `<div class="ring">${[0, 1, 2, 3, 4].map((i) => `<span style="--r:${-60 + i * 30}deg;${a('k-pop', 250, 3900 + i * 60, 2)}">${emb('MOST_MVPS', 2)}</span>`).join('')}</div>`;
  const x = AW.MOST_MVPS;
  scene('MOST_MVPS', 'MOST_MVPS', 5000,
    [[0, 'etiqueta'], [300, 'batuta: 1º tempo'], [800, '2º'], [1300, '3º'], [1800, '4º'], [2400, 'luz'], [2600, 'silhueta'], [3800, 'cor + anel de estrelas'], [4300, 'flash'], [4500, 'carta']],
    `<div class="bg" style="background:${bgCss('MOST_MVPS')}"></div>
     <div class="dim" style="${a('k-in', 400, 2300, 4)}"></div>${label('MOST_MVPS')}
     <div class="baton" style="animation:k-conduct 2000ms steps(16,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards">${emb('MOST_MVPS', 6, 'baton')}</div>
     <div class="rain">${stars}</div>${cone(2400)}
     ${walkout(x.w, { t: 2600, extraOnHead: ring })}${flash(4300)}${card('MOST_MVPS', 4500)}`);
}

// Melhor nota: sobe o 3º (com o rosto), depois o 2º, pausa com a luz no meio e por fim o 1º, mais alto e com brilho.
{
  const pod = (rank, h, col, n, t, big) => `<div class="pcol ${big ? 'big' : ''}">
    <div class="pface" style="${a('k-pop', 300, t + 800, 3)}">${big ? body(n, 4) : disc(n, 3)}</div>
    <div class="pbar px" style="height:${h}px;background:${col};${a('k-grow', 800, t, big ? 8 : 4)}">${rank}</div>
    <div class="pname px" style="${a('k-in', 200, t + 900, 2)}">${nm(n)}</div></div>`;
  const sparks = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<span style="--r:${i * 45}deg;${a('k-spark', 500, 4000, 4)}"></span>`).join('');
  const podium = `<div class="podium sm">${pod('2º', 46, '#e6ecf5', 'JOTA', -9e9)}${pod('1º', 70, '#f4d65e', 'DIEGAO', -9e9, true)}${pod('3º', 32, '#e6ecf5', 'NICO', -9e9)}</div>`;
  scene('BEST_RATING', 'BEST_RATING', 5000,
    [[0, 'etiqueta'], [600, '3º sobe'], [1400, 'rosto do 3º'], [1700, '2º sobe'], [2500, 'rosto do 2º'], [2900, 'luz no meio (pausa)'], [3100, '1º sobe'], [3900, '1º + brilho'], [4300, 'flash'], [4500, 'carta']],
    `<div class="bg" style="background:${bgCss('BEST_RATING')}"></div>${label('BEST_RATING')}
     <div class="dim" style="${a('k-in', 300, 2800, 3)}"></div>${cone(2900, 300, 'narrow')}
     <div class="podium">${pod('2º', 80, '#e6ecf5', 'JOTA', 1700)}${pod('1º', 130, '#f4d65e', 'DIEGAO', 3100, true)}${pod('3º', 56, '#e6ecf5', 'NICO', 600)}
     <div class="sparks">${sparks}</div></div>
     ${flash(4300)}${card('BEST_RATING', 4500, { podium })}`);
}

BASE('CASUAL_OF_THE_YEAR', `
  <div class="mid"><div class="bounce" style="animation:k-bounce 1600ms steps(16,end) 300ms both,k-out 200ms steps(2,end) 2300ms forwards">${emb('CASUAL_OF_THE_YEAR', 8)}</div></div>`,
  [[300, 'a bola quica']]);

BASE('BREAKTHROUGH', `
  <div class="mid"><div class="rocket" style="animation:k-launch 1800ms steps(18,end) 400ms both">${emb('BREAKTHROUGH', 8)}<span class="trail"></span></div></div>`,
  [[400, 'o foguete treme'], [1200, 'decola']]);

// Craque do Ano (9 s): blecaute, dois holofotes varrendo, a coroa cai, os holofotes se juntam, a silhueta vem
// devagar, segura sob a luz que pulsa, ganha cor, a coroa pousa na cabeça, chuva dourada, flash, carta.
{
  const x = AW.PLAYER_OF_THE_YEAR;
  const confetti = Array.from({ length: 14 }, (_, i) => `<span class="conf" style="left:${(i * 29) % 96}%;background:${['#f4d65e', '#9b6bff', '#fff'][i % 3]};${a('k-rain', 1100, 7400 + (i % 5) * 70, 8)}"></span>`).join('');
  scene('PLAYER_OF_THE_YEAR', 'PLAYER_OF_THE_YEAR', 9000,
    [[0, 'blecaute'], [300, 'holofotes varrem'], [1200, 'a coroa cai'], [2600, 'holofotes se juntam'], [3000, 'silhueta (devagar)'], [5600, 'segura: luz pulsa'], [6800, 'cor + coroa na cabeça'], [7400, 'chuva dourada + nome'], [8300, 'flash'], [8500, 'carta']],
    `<div class="bg" style="background:${bgCss('PLAYER_OF_THE_YEAR')}"></div>
     <div class="black"></div>${label('PLAYER_OF_THE_YEAR')}
     <div class="beam l" style="animation:k-in 200ms steps(2,end) 300ms both,k-sweep-l 2300ms steps(12,end) 300ms both"></div>
     <div class="beam r" style="animation:k-in 200ms steps(2,end) 300ms both,k-sweep-r 2300ms steps(12,end) 300ms both"></div>
     <div class="cone gold" style="animation:k-in 300ms steps(3,end) 2600ms both,k-pulse 600ms steps(3,end) 5600ms 2"></div>
     <div class="crownfall" style="animation:k-crown 1000ms steps(8,end) 1200ms both,k-crown-land 400ms steps(4,end) 6800ms forwards">${emb('PLAYER_OF_THE_YEAR', 6)}</div>
     ${walkout(x.w, { t: 3000, walk: 2600, hold: 1200, color: 600 })}
     <div class="rain">${confetti}</div>${flash(8300)}${card('PLAYER_OF_THE_YEAR', 8500)}`);
}

// ── Seleção da temporada: dados do protótipo. Vagas na formação 1-2-3-1 (x%, y% do campo).
const SLOTS = [
  { pos: 'GOL', g: 0, n: 'PAREDAO', x: 50, y: 85 },
  { pos: 'ZAG', g: 1, n: 'RAFA', x: 30, y: 64 },
  { pos: 'ZAG', g: 1, n: 'WALLINGTON', x: 70, y: 64 },
  { pos: 'ALA', g: 2, n: 'JOTA', x: 15, y: 40 },
  { pos: 'ALA', g: 2, n: 'FELIPINHO', x: 85, y: 40 },
  { pos: 'MEI', g: 3, n: 'DIEGAO', x: 50, y: 42 },
  { pos: 'ATA', g: 4, n: 'NICO', x: 50, y: 16 },
];
const GROUPS = ['GOLEIRO', 'ZAGUEIROS', 'ALAS', 'MEIO-CAMPO', 'ATACANTE'];
const sel = { slots: SLOTS.map((s) => ({ ...s, body: body(s.n, 2), big: body(s.n, 6), name: nm(s.n) })), groups: GROUPS };
// Foto: atrás em pé (ZAG, GOL, MEI, ZAG), na frente agachados (ALA, ATA, ALA)
const photo = {
  back: ['RAFA', 'PAREDAO', 'DIEGAO', 'WALLINGTON'].map((n) => body(n, 4)),
  front: ['JOTA', 'NICO', 'FELIPINHO'].map((n) => crouch(n, 4)),
};

// ── Hub com 10 pacotes (6 dos números + Seleção + 3): o da Seleção ocupa a linha inteira.
function hubHtml() {
  const mini = (k, state) => {
    const x = AW[k];
    if (state === 'open')
      return `<div class="mini open" style="--b:${x.c[0]}"><div class="m-top px" style="background:${x.c[2]};color:${x.c[0]}">${x.t}</div><div class="m-face">${disc(x.w, 2)}</div><b class="px m-name">${nm(x.w)}</b></div>`;
    return `<div class="mini ${k === 'SELECAO' ? 'wide' : ''} ${k === 'PLAYER_OF_THE_YEAR' ? 'sp' : ''}" style="--b:${k === 'PLAYER_OF_THE_YEAR' ? '#f4d65e' : x.c[0]};background:${bgCss(k)}">
      <div class="m-emb">${emb(k, k === 'SELECAO' ? 5 : 4)}</div><div class="px m-t" style="background:${k === 'SELECAO' ? '#000' : x.c[0]};color:${k === 'SELECAO' ? '#fff' : '#111'}">${x.t}</div><div class="px m-abrir">ABRIR</div></div>`;
  };
  return `<div class="hubpad"><div class="px h1">MELHORES DO ANO</div><div class="muted">Temporada 1 · 2026 · 6 de 10 liberados</div>
  <div class="admin px">ADMIN · <span class="key">LIBERAR PRÓXIMO: SELEÇÃO</span></div>
  <div class="grid">${['TOP_SCORER', 'TOP_ASSISTS', 'TOP_GOALKEEPER', 'MOST_WINS', 'MOST_MVPS', 'BEST_RATING'].map((k, i) => mini(k, i < 5 ? 'open' : 'ready')).join('')}
  <div class="mini wide locked"><span class="px">🔒 SELEÇÃO DA TEMPORADA · 5 POSIÇÕES, UM PACOTE</span></div>${['CASUAL_OF_THE_YEAR', 'BREAKTHROUGH', 'PLAYER_OF_THE_YEAR'].map((k) => `<div class="mini locked"><span class="px">🔒 ${AW[k].t}</span></div>`).join('')}</div>
  <div class="muted small">O da Seleção é um pacote só: ocupa a linha inteira e abre no campo (pacote fechado e liberado: ver o protótipo da cena). O admin libera as 5 posições com um toque (o botão vira “LIBERAR PRÓXIMO: SELEÇÃO” quando é a vez dela).</div></div>`;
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
.phone{width:390px;background:${C.bg};border:4px solid #000;box-shadow:6px 6px 0 #000;position:relative;padding:14px 16px}
.stage{position:relative;height:560px;overflow:hidden;border:4px solid #000;cursor:pointer;contain:paint}
.skip{position:absolute;top:10px;left:10px;z-index:30;background:#000;color:#fff;padding:12px 14px;font-size:12px;border:0;box-shadow:inset 0 0 0 2px #fff5}
.tl{margin-top:10px;background:#000;height:10px;position:relative}.tl i{position:absolute;inset:0;background:#facc15;transform-origin:0 50%;transform:scaleX(0)}
.ticks{position:relative;height:auto;margin-top:6px;font-size:11px;color:${C.muted};display:flex;flex-direction:column;gap:2px}
.ticks div b{color:#facc15;display:inline-block;width:52px}
.bg,.dim,.black,.flash{position:absolute;inset:0}.dim{background:#000b}.black{background:#000}.flash{background:#fff;opacity:0;z-index:20;pointer-events:none}
.lbl{position:absolute;top:14px;right:12px;z-index:25;color:#111;border:3px solid #000;padding:4px 8px;font-size:12px}
.cone{position:absolute;left:50%;top:0;width:300px;margin-left:-150px;height:470px;background:linear-gradient(#fff9,#fff0);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);opacity:0}
.cone.narrow{width:200px;margin-left:-100px}.cone.gold{background:linear-gradient(#f4d65ecc,#f4d65e00)}
.walker{position:absolute;left:50%;bottom:70px;width:96px;margin-left:-48px;transform-origin:50% 100%}
.walker>div{position:absolute;bottom:0;left:0}.w-sil svg{filter:brightness(0)}.w-col{opacity:0}
.wname{position:absolute;left:0;right:0;bottom:30px;text-align:center;font-size:24px;color:#fff;text-shadow:3px 3px 0 #000;z-index:6}
.awcard{position:absolute;inset:18px;z-index:22;border:4px solid #000;box-shadow:0 0 0 4px var(--b);background:#000;opacity:0}
.aw-top{padding:8px;font-size:11px;border-bottom:3px solid #000}
.aw-in{height:calc(100% - 34px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.aw-name{font-size:24px;color:#fff;background:#000;padding:4px 10px}.aw-stat{background:#000;color:#fff;padding:4px 10px;font-size:12px}.aw-stat b{font-size:20px;color:#facc15}
.mid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:80px}
/* Artilheiro */
.goal{position:absolute;top:70px;left:50%;width:220px;margin-left:-110px;height:110px}
.posts{position:absolute;inset:0;border:8px solid #fff;border-bottom:0;box-shadow:0 0 0 3px #000}
.net{position:absolute;inset:8px 8px 0;background:repeating-linear-gradient(0deg,#fff6 0 2px,transparent 2px 12px),repeating-linear-gradient(90deg,#fff6 0 2px,transparent 2px 12px);transform-origin:50% 0}
.ball-start{position:absolute;left:176px;bottom:96px;z-index:3}
.legwrap{position:absolute;left:70px;bottom:96px}.leg{transform-origin:32px 0}
.gol{position:absolute;top:196px;left:0;right:0;text-align:center;font-size:44px;color:#facc15;text-shadow:4px 4px 0 #000;z-index:8}
/* Garçom, Paredão, Vitórias, Avulso, Revelação */
.hatw{position:relative}.popup{position:absolute;margin-top:-150px}
.wall{display:flex;flex-direction:column-reverse;gap:4px;width:240px}.row{height:48px;border:3px solid #000;background:repeating-linear-gradient(90deg,#c3ced9 0 46px,#3d4857 46px 50px);transform-origin:50% 100%}
.cup{position:relative}.glint{position:absolute;top:-30px;left:50%;margin-left:-30px;width:60px;height:60px;background:radial-gradient(circle,#fff 0 20%,transparent 60%)}
.rocket{display:flex;flex-direction:column;align-items:center}.trail{width:16px;height:100px;background:linear-gradient(#facc15,transparent)}
/* Mais Craques */
.baton{position:absolute;left:50%;top:120px;margin-left:-36px;transform-origin:8px 64px;z-index:4}
.rain{position:absolute;inset:0;pointer-events:none}.star{position:absolute}
.ring{position:absolute;left:50%;top:-30px}.ring span{position:absolute;opacity:0;transform:rotate(var(--r)) translateY(-26px)}
.ring span{left:-12px}
/* Melhor nota */
.podium{position:absolute;left:0;right:0;bottom:90px;display:flex;justify-content:center;align-items:flex-end;gap:8px}
.podium.sm{position:static}
.pcol{display:flex;flex-direction:column;align-items:center;gap:6px;width:84px}.pcol.big{width:100px}
.pbar{width:100%;border:3px solid #000;color:#000;display:flex;justify-content:center;padding-top:6px;font-size:16px;transform-origin:50% 100%}
.pname{font-size:11px;color:#fff;background:#000;padding:2px 4px}
.sparks{position:absolute;left:50%;bottom:220px}.sparks span{position:absolute;width:8px;height:8px;background:#f4d65e;border:2px solid #000;opacity:0;transform:rotate(var(--r)) translateY(0)}
/* Craque do Ano */
.beam{position:absolute;top:-20px;width:120px;height:560px;background:linear-gradient(#fff8,#fff0);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);transform-origin:50% 0;opacity:0}
.beam.l{left:20px}.beam.r{right:20px}
.crownfall{position:absolute;left:50%;top:90px;margin-left:-36px;z-index:7}
.conf{position:absolute;top:-20px;width:10px;height:10px;border:2px solid #000}
/* Seleção */
.field{position:absolute;inset:0;background:repeating-linear-gradient(180deg,#1b4f2d 0 28px,#226238 28px 56px)}
.field:before{content:'';position:absolute;inset:16px;border:3px solid #fff8}
.field:after{content:'';position:absolute;left:16px;right:16px;top:50%;border-top:3px solid #fff8}
.slot{position:absolute;width:60px;margin-left:-30px;margin-top:-40px;display:flex;flex-direction:column;align-items:center;gap:2px}
.fcard{width:52px;height:68px;border:3px solid #000;background:repeating-linear-gradient(-45deg,#2f9b55 0 6px,#14532d 6px 9px);box-shadow:0 0 0 3px #fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:4px 0}
.fcard .q{font-size:22px;color:#fff;text-shadow:2px 2px 0 #000}.fcard .p{font-size:9px;background:#000;color:#facc15;padding:1px 3px}
.slot.next .fcard{box-shadow:0 0 0 3px #facc15;animation:k-breathe 900ms steps(3,end) infinite alternate}
.slot.next:after{content:'TOQUE';font-family:Silk;font-size:9px;background:#facc15;color:#000;padding:1px 4px;margin-top:2px}
.slot .tag{font-size:9px;background:#000;color:#fff;padding:1px 3px;white-space:nowrap}
.slot.placed .fcard{display:none}
.selhead{position:absolute;top:14px;left:0;right:0;text-align:center;z-index:9}
.selhead .px{display:inline-block;background:#000;color:#fff;font-size:11px;padding:4px 8px;margin-left:70px}
.ov{position:absolute;inset:0;z-index:12;pointer-events:none}
.ov .dim{opacity:0}
.ov .travel{position:absolute;left:50%;top:44%;margin:-34px 0 0 -26px}
.ov .bigcard{transform-origin:50% 50%}
.ov .walker{bottom:120px}
.ov .wname{bottom:70px;font-size:20px}
.ov .pos{position:absolute;top:56px;left:0;right:0;text-align:center;font-size:14px;color:#facc15;text-shadow:2px 2px 0 #000}
.fly{position:absolute;left:50%;bottom:120px;margin-left:-48px;transform-origin:50% 100%}
.photo{position:absolute;inset:0;z-index:14;background:linear-gradient(#0b1d12 0 38%,#1b4f2d 38%);opacity:0}
.photo .stands{position:absolute;left:0;right:0;top:0;height:38%;background:radial-gradient(#cfcab5 1px,transparent 2px) 0 0/10px 8px;opacity:.35}
.photo .rowb,.photo .rowf{position:absolute;left:0;right:0;display:flex;justify-content:center}
.photo .rowb{bottom:250px;gap:6px}.photo .rowf{bottom:180px;gap:22px}
.photo .rowb>span,.photo .rowf>span{opacity:0}
.photo .frame{position:absolute;inset:40px 16px 120px;border:10px solid #f3ead3;border-bottom-width:44px;box-shadow:4px 4px 0 #000;opacity:0}
.photo .cap{position:absolute;left:0;right:0;bottom:-38px;text-align:center;color:#000;font-size:12px}
.photo .count{position:absolute;top:20px;left:0;right:0;text-align:center;font-size:30px;color:#fff;text-shadow:3px 3px 0 #000}
.photo .count span{opacity:0;position:absolute;left:0;right:0}
.photo .share{position:absolute;left:16px;right:16px;bottom:40px;background:#facc15;color:#000;border:3px solid #000;text-align:center;padding:12px;font-size:13px;opacity:0}
/* Hub */
.hubpad .h1{font-size:20px;margin-bottom:4px}.admin{margin:10px 0;font-size:11px}.admin .key{background:#facc15;color:#000;padding:6px 8px;border:3px solid #000;display:inline-block}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}
.mini{border:3px solid #000;box-shadow:0 0 0 3px var(--b,#555);aspect-ratio:3/4;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 2px;font-size:9px;text-align:center}
.mini.wide{grid-column:1/-1;aspect-ratio:auto;height:120px;flex-direction:row;justify-content:space-around;padding:8px}
.mini.sp{box-shadow:0 0 0 3px #f4d65e,0 0 14px #f4d65e}
.mini .m-t{padding:2px 3px;border:2px solid #000}.mini .m-abrir{background:#000;color:#fff;padding:2px 4px}
.mini.open{background:${C.surface}}.mini .m-top{width:100%;padding:2px}.mini .m-name{font-size:10px}
.mini.locked{background:#09190f;justify-content:center;color:${C.muted};box-shadow:0 0 0 3px #333}
/* Movimento: só transform e opacity, em degraus (steps) */
@keyframes k-in{from{opacity:0}to{opacity:1}}
@keyframes k-out{from{opacity:1}to{opacity:0}}
@keyframes k-walk{0%{opacity:0;transform:translateY(-120px) scale(.45)}1%{opacity:1}100%{opacity:1;transform:none}}
@keyframes k-drop-s{from{opacity:0;transform:translateY(-30px)}to{opacity:1;transform:none}}
@keyframes k-flash{0%{opacity:0}40%{opacity:1}100%{opacity:0}}
@keyframes k-final{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
@keyframes k-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes k-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes k-windup{from{transform:rotate(0)}to{transform:rotate(38deg)}}
@keyframes k-kick{from{transform:rotate(38deg)}to{transform:rotate(-55deg)}}
@keyframes k-shot{from{transform:none}to{transform:translate(-14px,-300px) scale(.5)}}
@keyframes k-net{0%{transform:none}30%{transform:translateY(-6px) scale(1.06,.9)}60%{transform:translateY(3px) scale(.98,1.04)}100%{transform:none}}
@keyframes k-turn{from{transform:rotate(-90deg)}to{transform:none}}
@keyframes k-popup{0%{opacity:0;transform:translateY(60px) scale(.4)}1%{opacity:1}100%{opacity:1;transform:translateY(-40px) scale(1)}}
@keyframes k-lift{from{transform:translateY(160px)}to{transform:translateY(-30px)}}
@keyframes k-glint{0%{opacity:0;transform:scale(.3)}50%{opacity:1}100%{opacity:0;transform:scale(1.8)}}
@keyframes k-rain{from{transform:none}to{transform:translateY(620px)}}
@keyframes k-conduct{0%{transform:rotate(0)}12%{transform:rotate(-40deg)}25%{transform:rotate(0)}37%{transform:rotate(40deg)}50%{transform:rotate(0)}62%{transform:rotate(-10deg) translateY(-24px)}75%{transform:rotate(0)}87%{transform:rotate(10deg) translateY(24px)}100%{transform:rotate(0)}}
@keyframes k-spark{0%{opacity:0;transform:rotate(var(--r)) translateY(0)}1%{opacity:1}to{opacity:0;transform:rotate(var(--r)) translateY(-70px)}}
@keyframes k-bounce{0%{transform:translate(-120px,-200px)}20%{transform:translate(-70px,40px)}36%{transform:translate(-40px,-90px)}52%{transform:translate(-10px,40px)}66%{transform:translate(10px,-40px)}80%{transform:translate(24px,40px)}90%{transform:translate(30px,10px)}100%{transform:translate(34px,40px)}}
@keyframes k-launch{0%{transform:translateY(80px)}8%{transform:translate(-5px,80px)}16%{transform:translate(5px,80px)}24%{transform:translate(-5px,80px)}32%{transform:translate(5px,80px)}44%{transform:translateY(80px)}100%{transform:translateY(-480px)}}
@keyframes k-sweep-l{0%{transform:rotate(-30deg)}50%{transform:rotate(20deg)}100%{transform:rotate(-30deg) translateX(110px)}}
@keyframes k-sweep-r{0%{transform:rotate(30deg)}50%{transform:rotate(-20deg)}100%{transform:rotate(30deg) translateX(-110px)}}
@keyframes k-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes k-crown{from{transform:translateY(-200px)}to{transform:none}}
@keyframes k-crown-land{from{transform:none}to{transform:translateY(176px) scale(.6)}}
@keyframes k-breathe{from{transform:none}to{transform:scale(1.08)}}
@keyframes k-travel{from{transform:translate(var(--dx),var(--dy)) scale(.8)}to{transform:scale(1.8)}}
@keyframes k-shake{0%,100%{transform:scale(1.8)}25%{transform:scale(1.8) rotate(-6deg)}75%{transform:scale(1.8) rotate(6deg)}}
@keyframes k-burst{from{opacity:1;transform:scale(1.8)}to{opacity:0;transform:scale(2.6)}}
@keyframes k-home{from{transform:none}to{transform:translate(var(--hx),var(--hy)) scale(.34)}}
@keyframes k-row{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes k-count{0%{opacity:0;transform:scale(1.6)}30%{opacity:1;transform:none}100%{opacity:0}}
@keyframes k-tilt{from{opacity:0;transform:scale(1.1)}to{opacity:1;transform:rotate(-2deg)}}
.reduced .stage *{animation-duration:1ms!important;animation-delay:0ms!important}
`;

// ── Página: escolha a cena à esquerda; a do meio roda com Pular e a régua do tempo; a da direita é o hub.
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>26b · volta 2 · protótipo que roda</title><style>${css}</style></head><body>
<aside>
  <h1 class="px">26b · novo ritmo</h1>
  <div class="muted">Toque na cena (ou em Pular) para ir direto à carta. “Repetir” roda de novo. A régua amarela mostra o tempo; embaixo, o que acontece em cada instante.</div>
  <div id="menu"></div>
  <label class="muted"><input type="checkbox" id="rm"> reduzir movimento (vai direto ao quadro final, com fade)</label>
</aside>
<div class="phone"><div class="stage" id="stage"></div><div class="tl"><i id="bar"></i></div><div class="ticks" id="ticks"></div></div>
<div class="phone" id="hub">${hubHtml()}</div>
<script>
const SC=${JSON.stringify(SC)};
const SEL=${JSON.stringify(sel)};
const PHOTO=${JSON.stringify(photo)};
const stage=document.getElementById('stage'),bar=document.getElementById('bar'),ticks=document.getElementById('ticks');
const P=new URLSearchParams(location.search);
let timers=[];
const clear=()=>{timers.forEach(clearTimeout);timers=[]};
const later=(f,ms)=>timers.push(setTimeout(f,ms));
const reduced=()=>document.getElementById('rm').checked;
function setBar(ms,fases){bar.style.animation='none';bar.offsetWidth;bar.style.animation='k-bar '+ms+'ms linear both';
  ticks.innerHTML=fases.map(f=>'<div><b>'+(f[0]/1000).toFixed(1).replace('.',',')+' s</b>'+f[1]+'</div>').join('')}
const st=document.createElement('style');st.textContent='@keyframes k-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}';document.head.append(st);
function skipBtn(onSkip){const b=document.createElement('button');b.className='skip px';b.textContent='Pular';b.onclick=e=>{e.stopPropagation();onSkip()};stage.append(b)}
function toEnd(){document.getAnimations().forEach(x=>{if(x.effect&&x.effect.target&&stage.contains(x.effect.target)){try{x.finish()}catch(e){}}})}
function play(id){
  clear();stage.className='stage';document.body.classList.toggle('reduced',reduced());
  document.querySelectorAll('#menu button').forEach(b=>b.classList.toggle('on',b.dataset.id===id));
  if(id==='SELECAO')return selecao();
  const s=SC.find(x=>x.id===id);stage.innerHTML=s.html;setBar(reduced()?1:s.total,s.fases);
  stage.onclick=()=>toEnd();skipBtn(toEnd);
}
// Seleção: pacote abre no campo; uma carta por vaga; toque na da vez (as de vaga de 2 brilham juntas).
let placed=0;
function selecao(){
  placed=0;stage.onclick=null;
  stage.innerHTML='<div class="field"></div><div class="selhead"><span class="px" id="selh">SELEÇÃO DA TEMPORADA</span></div><div id="slots"></div><div class="ov" id="ov"></div>';
  skipBtn(()=>{clear();placed=SEL.slots.length;drawSlots();teamPhoto(true)});
  setBar(1,[[0,'toque na carta da vez (brilha)'],[0,'cada jogador: ~6 s'],[600,'carta vai ao centro e cresce'],[1600,'treme, a luz acende'],[1900,'estoura: silhueta'],[3500,'cor + nome'],[5000,'o boneco vai para a vaga e fica'],[0,'vaga de 2: um toque, os dois em sequência (~12 s)'],[0,'no fim: a foto do time (~5,5 s)']]);
  drawSlots();
}
function nextGroup(){return placed<SEL.slots.length?SEL.slots[placed].g:-1}
function drawSlots(){
  const g=nextGroup();
  document.getElementById('slots').innerHTML=SEL.slots.map((s,i)=>'<div class="slot '+(i<placed?'placed':'')+(s.g===g&&i>=placed?' next':'')+'" data-i="'+i+'" style="left:'+s.x+'%;top:'+s.y+'%">'+(i<placed?s.body+'<span class="tag px">'+s.name+'</span>':'<div class="fcard"><span class="q px">?</span><span class="p px">'+s.pos+'</span></div>')+'</div>').join('');
  document.querySelectorAll('.slot.next').forEach(el=>el.onclick=e=>{e.stopPropagation();revealGroup()});
  const h=document.getElementById('selh');if(h)h.textContent=g<0?'SELEÇÃO DA TEMPORADA':['VEZ DO GOLEIRO','VEZ DOS ZAGUEIROS (2)','VEZ DOS ALAS (2)','VEZ DO MEIO-CAMPO','VEZ DO ATACANTE'][g];
}
function a(n,d,t,s){return 'animation:'+n+' '+d+'ms steps('+s+',end) '+t+'ms both'}
function revealOne(i,t0,first){
  const s=SEL.slots[i],ov=document.getElementById('ov');
  const W=stage.clientWidth,H=stage.clientHeight;
  const dx=(s.x/100*W-W/2)+'px',dy=(s.y/100*H-0.44*H)+'px';
  const hx=(s.x/100*W-W/2)+'px',hy=(s.y/100*H-(H-120))+'px';
  const sl=document.querySelector('.slot[data-i="'+i+'"] .fcard');if(sl)sl.style.visibility='hidden';
  const R=reduced()?0.001:1,T=x=>Math.round(x*R);
  ov.innerHTML=
    (first?'<div class="dim" style="'+a('k-in',400,T(t0+300),4)+'"></div>':'<div class="dim" style="opacity:1"></div>')+
    '<div class="pos px" style="'+a('k-in',200,T(t0),2)+'">'+SEL.groups[s.g]+'</div>'+
    '<div class="travel" style="--dx:'+dx+';--dy:'+dy+'"><div class="bigcard" style="animation:k-travel '+T(600)+'ms steps(6,end) '+T(t0)+'ms both,k-shake 250ms steps(2,end) '+T(t0+700)+'ms 4,k-burst 300ms steps(3,end) '+T(t0+1600)+'ms forwards"><div class="fcard"><span class="q px">?</span><span class="p px">'+s.pos+'</span></div></div></div>'+
    '<div class="cone" style="'+a('k-in',400,T(t0+600),4)+'"></div>'+
    '<div class="flash" style="'+a('k-flash',300,T(t0+1600),3)+'"></div>'+
    '<div class="fly" style="--hx:'+hx+';--hy:'+hy+';animation:k-home '+T(1000)+'ms steps(8,end) '+T(t0+5000)+'ms both"><div class="walker" style="position:relative;left:auto;bottom:auto;margin:0;'+a('k-walk',T(1600),T(t0+1900),16)+'"><div class="w-sil">'+s.big+'</div><div class="w-col" style="'+a('k-in',T(500),T(t0+3500),3)+'">'+s.big+'</div></div></div>'+
    '<div class="wname px" style="animation:k-drop-s 300ms steps(3,end) '+T(t0+3800)+'ms both,k-out 200ms steps(2,end) '+T(t0+5000)+'ms forwards">'+s.name+'</div>';
}
function revealGroup(){
  const g=nextGroup();if(g<0)return;
  const idx=SEL.slots.map((s,i)=>s.g===g?i:-1).filter(i=>i>=0);
  const R=reduced()?0.001:1;
  document.querySelectorAll('.slot').forEach(el=>{el.onclick=null;el.classList.remove('next')});
  idx.forEach((i,k)=>{
    later(()=>revealOne(i,0,k===0),k*6000*R);
    later(()=>{placed=i+1;drawSlots();if(k===idx.length-1){const ov=document.getElementById('ov');ov.innerHTML='';if(placed===SEL.slots.length)later(()=>teamPhoto(false),800*R)}},(k+1)*6000*R);
  });
}
// A foto do time: fila de trás em pé, a da frente agachada, contagem 3-2-1, flash, moldura, compartilhar.
function teamPhoto(instant){
  const R=reduced()||instant?0.001:1,T=x=>Math.round(x*R);
  setBar(reduced()?1:5500,[[0,'campo some, cenário da foto'],[400,'fila de trás (em pé), um a um'],[1600,'fila da frente (agachados)'],[2300,'3 · 2 · 1'],[3500,'flash (clique)'],[3800,'moldura + título'],[4600,'COMPARTILHAR']]);
  const ph=document.createElement('div');ph.className='photo';ph.style.cssText=a('k-in',T(400),0,4);
  ph.innerHTML='<div class="stands"></div><div class="frame" style="'+a('k-tilt',T(500),T(3800),5)+'"><div class="cap px">SELEÇÃO DA TEMPORADA 1 · 2026</div></div>'+
    '<div class="rowb">'+PHOTO.back.map((b,i)=>'<span style="'+a('k-row',T(300),T(400+i*300),3)+'">'+b+'</span>').join('')+'</div>'+
    '<div class="rowf">'+PHOTO.front.map((b,i)=>'<span style="'+a('k-row',T(300),T(1600+i*250),3)+'">'+b+'</span>').join('')+'</div>'+
    '<div class="count px">'+['3','2','1'].map((c,i)=>'<span style="'+a('k-count',T(400),T(2300+i*400),4)+'">'+c+'</span>').join('')+'</div>'+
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
  else if(P.has('t')){const i=placed;document.querySelectorAll('.slot').forEach(el=>el.classList.remove('next'));revealOne(i,0,true);freeze(+P.get('t'))}
  else freeze(0)}
else if(P.has('t'))freeze(+P.get('t'));
window.__ready=true;
</script></body></html>`;

writeFileSync(new URL('./index-2.html', import.meta.url), html);
console.log('ok index-2.html', SC.length, 'cenas');
