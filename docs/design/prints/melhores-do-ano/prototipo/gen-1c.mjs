// Protótipo da rodada de design da 26b (premios-revelacao): os 14 pacotinhos, as entradas, as cartas abertas e o
// compartilhar. Base: gen-1b.mjs (Portão 1b, opção A). Não é código do app.
// Rodar: node gen-1c.mjs → index-1c.html. Servir a raiz do repo e tirar print da página.
import { writeFileSync } from 'node:fs';
import { C, SHIRTS, face, large } from '../../natal/prototipo/base.mjs';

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
const f = (n, s = 3) => face(P[n], S(P[n].shirt), s);
const body = (n, s = 5) => large(P[n], S(P[n].shirt), s);

function pix(map, pal, scale) {
  let d = '';
  map.forEach((l, y) =>
    [...l].forEach((c, x) => {
      if (pal[c]) d += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`;
    }),
  );
  return `<svg width="${map[0].length * scale}" height="${map.length * scale}" viewBox="0 0 ${map[0].length} ${map.length}" shape-rendering="crispEdges">${d}</svg>`;
}

// Emblemas 12x12 (K contorno, A cor, a sombra, L luz, W branco, F fogo).
const EMB = {
  boot: ['............', '............', '..KKKK......', '..KAAK......', '..KAAK......', '..KAAKKKKK..', '.KAAAALLLAK.', 'KAAAAAAAAAAK', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '..W..W..W...', '............'],
  hat: ['............', '...KKKKKK...', '...KAAAAK...', '...KAAAAK...', '...KAAAAK...', '...KWWWWK...', '...KAAAAK...', '.KKKKKKKKKK.', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '.....L......', '....L.L.....'],
  wall: ['KKKKKKKKKKKK', 'KAAAKAAAKAAK', 'KaaaKaaaKaaK', 'KKKKKKKKKKKK', 'KAKAAAKAAAKK', 'KaKaaaKaaaKK', 'KKKKKKKKKKKK', 'KAAAKAAAKAAK', 'KaaaKaaaKaaK', 'KKKKKKKKKKKK', '............', '............'],
  cup: ['.KKKKKKKKKK.', 'KKLAAAAAAaKK', 'KAKLAAAAaKaK', 'KAKLAAAAaKaK', '.KKLAAAAaKK.', '...KLAAaK...', '....KAaK....', '.....Ka.....', '....KAAK....', '...KKKKKK...', '...KLAAaK...', '...KKKKKK...'],
  star: ['.....KK.....', '....KLLK....', '....KLAK....', 'KKKKKLAKKKKK', 'KLLLLAAAAAaK', '.KAAAAAAAaK.', '..KAAAAAaK..', '..KAAKKAaK..', '.KAAK..KAaK.', '.KAK....KaK.', 'KKK......KKK', '............'],
  podium: ['............', '.....KK.....', '....KLLK....', '.....KK.....', '....KKKK....', '....KAAK....', 'KKKKKAAK....', 'KLLKKAAKKKKK', 'KLLKKAAKKaaK', 'KLLKKAAKKaaK', 'KKKKKKKKKKKK', '............'],
  crown: ['............', 'K....KK....K', 'KK..KLLK..KK', 'KAK.KAAK.KAK', 'KAAKKAAKKAAK', 'KAAAAAAAAAaK', 'KALAAWAALAaK', 'KAAAAAAAAAaK', 'KaaaaaaaaaaK', 'KKKKKKKKKKKK', '............', '............'],
  shirt: ['..KKK..KKK..', '.KAAAKKAAAK.', 'KAAAALLAAAAK', 'KAAAAAAAAAAK', 'KKKAWWWWAKKK', '..KAAWWAAK..', '..KAAWAAAK..', '..KAWWWWAK..', '..KAAAAAAK..', '..KaaaaaaK..', '..KKKKKKKK..', '............'],
  ball: ['...KKKKKK...', '..KWWWWWWK..', '.KWWWAAWWWK.', 'KWWWAAAAWWWK', 'KWAAWAAWWAAK', 'KWAAWWWWWAAK', 'KWWWWWWWWWWK', 'KWWAAWWAAWWK', '.KWAAWWAAWK.', '..KWWWWWWK..', '...KKKKKK...', '....aaaa....'],
  rocket: ['.....KK.....', '....KWWK....', '....KAAK....', '...KWWWWK...', '...KWLLWK...', '...KWLLWK...', '...KWWWWK...', '..KKWWWWKK..', '.KAKWWWWKAK.', '.KAKKaaKKAK.', '.KK.KFFK.KK.', '.....FF.....'],
  lock: ['....KKKK....', '...KWWWWK...', '..KW....WK..', '..KW....WK..', '.KKKKKKKKKK.', '.KAAAAAAAaK.', '.KAAAKKAAaK.', '.KAAAKKAAaK.', '.KAAAAKAAaK.', '.KaaaaaaaaK.', '.KKKKKKKKKK.', '............'],
};

// A família: 14 prêmios na ordem de liberação (SEASON_AWARD_REVEAL_ORDER), rótulo curto do pacotinho e da carta.
const TEAM_C = ['#ffffff', '#2f9b55', '#14532d'];
const AW = {
  TOP_SCORER: { t: 'ARTILHEIRO', e: 'boot', c: ['#ff7a3d', '#e2401c', '#7a1508'], bg: 'flames', fx: 'bola de fogo', unit: 'GOLS' },
  TOP_ASSISTS: { t: 'GARÇOM', e: 'hat', c: ['#5fe0cf', '#1fa59a', '#0b5650'], bg: 'dots', fx: 'a cartola tira o prêmio', unit: 'ASSIST.' },
  TOP_GOALKEEPER: { t: 'PAREDÃO', e: 'wall', c: ['#c3ced9', '#7f8ea0', '#3d4857'], bg: 'bricks', fx: 'o muro sobe tijolo a tijolo', unit: 'SOFRIDOS/JOGO' },
  MOST_WINS: { t: 'MAIS VITÓRIAS', e: 'cup', c: ['#b8f06a', '#5bbf3a', '#2b6a17'], bg: 'stripes', fx: 'a taça é levantada', unit: 'VITÓRIAS' },
  MOST_MVPS: { t: 'MAIS CRAQUES', e: 'star', c: ['#f4d65e', '#e8a93a', '#8a5a1c'], bg: 'stars', fx: 'chuva de estrelas', unit: 'CRAQUES' },
  BEST_RATING: { t: 'MELHOR NOTA', e: 'podium', c: ['#e6ecf5', '#6f9be0', '#2a4f8f'], bg: 'grid', fx: 'o pódio sobe', unit: 'MÉDIA' },
  GOALKEEPER: { t: 'MELHOR GOLEIRO', e: 'shirt', c: TEAM_C, bg: 'pitch', tag: 'GOL', team: true, fx: 'a camisa desce no campo' },
  DEFENDERS: { t: 'MELHORES ZAGUEIROS', e: 'shirt', c: TEAM_C, bg: 'pitch', tag: 'ZAG', team: true, fx: 'a camisa desce no campo' },
  WINGERS: { t: 'MELHORES ALAS', e: 'shirt', c: TEAM_C, bg: 'pitch', tag: 'ALA', team: true, fx: 'a camisa desce no campo' },
  MIDFIELDER: { t: 'MELHOR MEIO-CAMPO', e: 'shirt', c: TEAM_C, bg: 'pitch', tag: 'MEI', team: true, fx: 'a camisa desce no campo' },
  FORWARD: { t: 'MELHOR ATACANTE', e: 'shirt', c: TEAM_C, bg: 'pitch', tag: 'ATA', team: true, fx: 'a camisa desce no campo' },
  CASUAL_OF_THE_YEAR: { t: 'AVULSO DO ANO', e: 'ball', c: ['#ffc27a', '#f2792b', '#7a2e0c'], bg: 'thin', fx: 'a bola quica', unit: 'VOTOS' },
  BREAKTHROUGH: { t: 'REVELAÇÃO', e: 'rocket', c: ['#b6f4ff', '#25b8d9', '#0b4d63'], bg: 'lights', fx: 'o foguete sobe', unit: 'VOTOS' },
  PLAYER_OF_THE_YEAR: { t: 'CRAQUE DO ANO', e: 'crown', c: ['#f4d65e', '#6b34c4', '#2a0f5c'], bg: 'holo', fx: 'a coroa cai e vem o walkout', special: true, unit: 'VOTOS' },
};
const ORDER = Object.keys(AW);
const emb = (k, s = 3) => {
  const c = AW[k].c;
  return pix(EMB[AW[k].e], { K: '#000', A: AW[k].team ? '#facc15' : c[1], a: c[2], L: c[0], W: '#fff', F: '#facc15' }, s);
};
const lock = (s = 3) => pix(EMB.lock, { K: '#000', A: '#9db0a2', a: '#556b5c', W: '#cfcab5' }, s);
const frame = (k) => (AW[k].special ? '#f4d65e' : AW[k].team ? '#ffffff' : AW[k].c[0]);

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

// Pacotinho no hub. state: open | ready | locked
function mini(k, state, winner) {
  const a = AW[k];
  if (state === 'open') {
    return `<div class="mini open ${a.special ? 'sp' : ''}" style="--b:${frame(k)}">
      <div class="m-top px" style="background:${a.c[2]};color:${a.team ? '#fff' : a.c[0]}">${a.t}</div>
      <div class="m-face">${winner ? f(winner, 2) : '<span class="px m-none">—</span>'}</div><b class="px m-name">${winner ? nm(winner) : 'SEM VOTOS'}</b></div>`;
  }
  if (state === 'locked') {
    return `<div class="mini locked"><div class="m-lock">${lock(3)}</div><span class="px">${a.t}</span></div>`;
  }
  return `<div class="mini ready ${a.special ? 'sp' : ''}" style="--b:${frame(k)};background:${bgCss(k)}">
    <div class="m-emb">${emb(k, 4)}</div>${a.tag ? `<span class="px m-tag">${a.tag}</span>` : ''}
    <div class="px m-t" style="color:${a.team ? '#fff' : '#111'};background:${a.team ? '#000' : a.c[0]}">${a.t}</div>
    <div class="px m-abrir">ABRIR</div></div>`;
}

const tabs = `<nav class="tabs"><span>⌂</span><span class="px">VS</span><span>🏆</span><span>▦</span><span>◯</span></nav>`;
const back = (t = 'INÍCIO') => `<div class="back px">‹ ${t}</div>`;
const tag = (t) => `<div class="screen-tag px">${t}</div>`;

// ── 1. A família: os 14 pacotinhos fechados, cada um com cor, emblema, fundo e entrada.
function familia() {
  const tile = (k) => {
    const a = AW[k];
    return `<div class="tile ${a.special ? 'sp' : ''}" style="--b:${frame(k)};background:${bgCss(k)}">
      <div class="t-emb">${emb(k, 5)}</div>${a.tag ? `<span class="px t-tag">${a.tag}</span>` : ''}
      <div class="px t-t" style="color:${a.team ? '#fff' : '#111'};background:${a.team ? '#000' : a.c[0]}">${a.t}</div>
      <div class="t-fx">${a.fx}</div></div>`;
  };
  return `<div class="phone tall" id="familia">${tag('1 · A família (14)')}
  <h1 class="px">OS 14 PACOTINHOS</h1>
  <div class="muted">Na ordem de liberação. Mesma base (3:4, borda preta grossa, moldura na cor, emblema 12×12, etiqueta), identidade própria por prêmio. O time da temporada divide o gramado e se distingue pela etiqueta da vaga. Só o Craque do Ano tem moldura dourada e brilho.</div>
  <div class="tiles3">${ORDER.map(tile).join('')}</div>
  </div>`;
}

// ── 2. Pacote principal: liberado (treme) e antes de liberar (R12).
function principal(lockedAll) {
  return `<div class="phone" id="${lockedAll ? 'principal-trancado' : 'principal'}">${tag(lockedAll ? '2b · Antes de liberar (R12)' : '2 · Aviso + pacote principal (R1)')}
  ${lockedAll ? back() + '<h1 class="px">MELHORES DO ANO</h1><div class="muted">Temporada 1 · 2026</div>' : `<h1 class="px">FUT STATS</h1>
  <div class="card gold"><div class="ribbon px">AGORA</div>
    <div class="px h2">LIBEROU A PREMIAÇÃO DOS MELHORES DO ANO!</div>
    <div class="muted" style="margin:6px 0 12px">Temporada 1. Os prêmios saem um por um: fique de olho.</div>
    <button class="key px">VER A PREMIAÇÃO</button></div>`}
  <div class="arena">
    <div class="rays ${lockedAll ? 'off' : ''}"></div>
    <div class="bigpack ${lockedAll ? 'dim' : ''}"><div class="bp-top"></div><div class="bp-face">
      <div class="bp-row">${['TOP_SCORER', 'PLAYER_OF_THE_YEAR', 'BREAKTHROUGH'].map((k) => emb(k, 3)).join('')}</div>
      <div class="px pk1">MELHORES</div><div class="px pk1">DO ANO</div><div class="px pk2">TEMPORADA 1</div><div class="px pk3">14 PACOTINHOS</div></div>
      ${lockedAll ? `<div class="bp-lock">${lock(5)}</div>` : ''}</div>
    ${lockedAll ? `<div class="card" style="text-align:center;margin-top:30px"><div class="px h2">A PREMIAÇÃO SAI NA CONFRATERNIZAÇÃO</div><div class="muted" style="margin-top:6px">Os prêmios estão guardados. O admin libera um por um, ao vivo.</div></div>` : `<div class="px tap">TOQUE PARA ABRIR</div>`}
  </div>
  ${tabs}</div>`;
}

// ── 3. Hub (jogador e admin) e o "liberar todos".
const OPENED = { TOP_SCORER: 'LELECO', TOP_ASSISTS: 'VINI', TOP_GOALKEEPER: 'PAREDAO' };
function hub(admin) {
  const cells = ORDER.map((k) => {
    if (OPENED[k]) return mini(k, 'open', OPENED[k]);
    if (k === 'MOST_WINS') return mini(k, 'ready');
    return mini(k, 'locked');
  }).join('');
  const adminBar = admin
    ? `<div class="adminbar"><div class="px small">PRÓXIMO PRÊMIO · 5 DE 14</div><div class="row" style="align-items:center;gap:10px;margin:6px 0 10px">${emb('MOST_MVPS', 3)}<b class="px">MAIS CRAQUES</b></div>
      <button class="key px">LIBERAR PRÓXIMO</button><div class="hint">Você só vê o vencedor quando abrir, como todo mundo.</div>
      <button class="link px">LIBERAR TODOS</button></div>`
    : '';
  return `<div class="phone" id="${admin ? 'hub-admin' : 'hub'}">${tag(admin ? '3b · Hub do admin (R4)' : '3 · Hub do jogador (R1, R2)')}
  ${back()}
  <h1 class="px">MELHORES DO ANO</h1>
  <div class="row" style="justify-content:space-between;align-items:center"><div class="px small gold-t">TEMPORADA 1 · 4 DE 14 LIBERADOS</div></div>
  ${admin ? '' : '<div class="muted">O próximo sai quando o admin liberar.</div>'}
  ${adminBar}
  <div class="hubgrid">${cells}</div>
  ${tabs}</div>`;
}
function liberarTodos() {
  return `<div class="phone" id="liberar-todos">${tag('3c · Liberar todos (R5)')}
  ${back()}<h1 class="px">MELHORES DO ANO</h1>
  <div class="hubgrid" style="opacity:.35">${ORDER.slice(0, 9).map((k, i) => mini(k, i < 3 ? 'open' : 'locked', ['LELECO', 'VINI', 'PAREDAO'][i])).join('')}</div>
  <div class="sheet"><div class="grab"></div>
    <div class="px h2">LIBERAR OS 10 QUE FALTAM?</div>
    <div class="muted" style="margin:8px 0 14px">Todos destrancam de uma vez, inclusive o Craque do Ano. Use só se a confraternização tiver que acelerar.</div>
    <button class="key px">LIBERAR TODOS</button>
    <button class="key ghost px" style="margin-top:10px">CANCELAR</button></div>
  ${tabs}</div>`;
}
function trancado() {
  return `<div class="phone" id="trancado">${tag('3d · Toque num trancado (R3)')}
  ${back()}<h1 class="px">MELHORES DO ANO</h1>
  <div class="hubgrid" style="opacity:.35">${ORDER.slice(0, 6).map((k, i) => mini(k, i < 3 ? 'open' : 'locked', ['LELECO', 'VINI', 'PAREDAO'][i])).join('')}</div>
  <div class="sheet"><div class="grab"></div>
    <div style="display:flex;justify-content:center">${lock(6)}</div>
    <div class="px h2" style="text-align:center;margin-top:8px">CRAQUE DO ANO</div>
    <div class="muted" style="margin:8px 0 14px;text-align:center">Esse ainda está trancado. Ele sai quando o admin liberar.</div>
    <button class="key px">ENTENDI</button></div>
  ${tabs}</div>`;
}

// ── 4. As entradas: três quadros por identidade (o que o pacotinho faz antes de estourar na carta).
function storyboard() {
  const box = (k, inner, cap) => `<div class="sb" style="background:${bgCss(k)}"><div class="sb-in">${inner}</div><span class="sb-cap">${cap}</span></div>`;
  const e = (k, s, style = '') => `<div class="sb-e" style="${style}">${emb(k, s)}</div>`;
  const card = (k) => `<div class="sb-card" style="--b:${frame(k)}"><div class="px" style="background:${AW[k].c[2]};color:${AW[k].team ? '#fff' : AW[k].c[0]}">${AW[k].t}</div>${f('LELECO', 2)}</div>`;
  const rows = {
    TOP_SCORER: [e('TOP_SCORER', 3, 'transform:translate(-30px,-30px)') + '<i class="fire" style="left:6px;top:6px"></i>', '<i class="flash"></i>' + e('TOP_SCORER', 4), card('TOP_SCORER')],
    TOP_ASSISTS: [e('TOP_ASSISTS', 4, 'transform:translateY(16px)'), e('TOP_ASSISTS', 4, 'transform:translateY(16px)') + '<i class="spark" style="top:10px"></i>', card('TOP_ASSISTS')],
    TOP_GOALKEEPER: ['<i class="brick" style="bottom:4px;height:14px"></i>', '<i class="brick" style="bottom:4px;height:50px"></i>', card('TOP_GOALKEEPER')],
    MOST_WINS: [e('MOST_WINS', 3, 'transform:translateY(26px)'), e('MOST_WINS', 4, 'transform:translateY(-14px)') + '<i class="spark" style="top:4px"></i>', card('MOST_WINS')],
    MOST_MVPS: ['<i class="rain"></i>', '<i class="rain dense"></i>' + e('MOST_MVPS', 3, 'transform:translateY(20px)'), card('MOST_MVPS')],
    BEST_RATING: ['<i class="pod" style="height:14px;left:58%"></i>', '<i class="pod" style="height:14px;left:58%"></i><i class="pod" style="height:24px;left:14%"></i>', '<i class="pod" style="height:14px;left:58%"></i><i class="pod" style="height:24px;left:14%"></i><i class="pod gold" style="height:40px;left:36%"></i>'],
    MIDFIELDER: [e('MIDFIELDER', 3, 'transform:translateY(-28px)'), '<i class="pitchmini"></i>' + e('MIDFIELDER', 2, 'transform:translateY(4px)'), card('MIDFIELDER')],
    CASUAL_OF_THE_YEAR: [e('CASUAL_OF_THE_YEAR', 2, 'transform:translate(-26px,-24px)') + '<i class="arc"></i>', e('CASUAL_OF_THE_YEAR', 3, 'transform:translate(10px,18px)') + '<i class="arc r"></i>', card('CASUAL_OF_THE_YEAR')],
    BREAKTHROUGH: [e('BREAKTHROUGH', 3, 'transform:translateY(22px)'), e('BREAKTHROUGH', 3, 'transform:translateY(-22px)') + '<i class="trail"></i>', '<i class="flash cy"></i>' + card('BREAKTHROUGH')],
    PLAYER_OF_THE_YEAR: [e('PLAYER_OF_THE_YEAR', 3, 'transform:translateY(-26px)'), '<i class="spot"></i>' + e('PLAYER_OF_THE_YEAR', 3, 'transform:translateY(-18px)') + `<div style="position:relative">${body('FELIPINHO', 2)}</div>`, card('PLAYER_OF_THE_YEAR')],
  };
  const caps = {
    TOP_SCORER: ['a bola de fogo cruza', 'acerta e estoura', 'a carta fica'],
    TOP_ASSISTS: ['a cartola gira', 'tira o prêmio de dentro', 'a carta fica'],
    TOP_GOALKEEPER: ['1ª fila de tijolos', 'o muro sobe', 'cai e mostra a carta'],
    MOST_WINS: ['a taça no chão', 'é levantada, brilha', 'a carta fica'],
    MOST_MVPS: ['começam a cair', 'chuva de estrelas', 'a carta fica'],
    BEST_RATING: ['sobe o 3º', 'sobe o 2º', 'o 1º sobe por último'],
    MIDFIELDER: ['a camisa desce', 'pousa na vaga', 'a carta com o campo'],
    CASUAL_OF_THE_YEAR: ['a bola quica', 'quica de novo', 'a carta fica'],
    BREAKTHROUGH: ['o foguete acende', 'sobe com rastro', 'estoura em luz'],
    PLAYER_OF_THE_YEAR: ['a coroa cai', 'apaga, holofote, walkout', 'a carta holográfica'],
  };
  const label = { MIDFIELDER: 'TIME (as 5 vagas)' };
  return `<div class="phone tall" id="entradas">${tag('4 · As entradas (R2)')}
  <h1 class="px">AS ENTRADAS</h1>
  <div class="muted">Cada uma ~1,2 s e termina igual: o pacotinho estoura e a carta grande fica. Toque pula a entrada. Reduzir movimento: a carta aparece direto (R10).</div>
  ${Object.keys(rows).map((k) => `<div class="sb-row"><div class="px sb-name">${label[k] ?? AW[k].t}</div><div class="sb-frames">${rows[k].map((h, i) => box(k, h, caps[k][i])).join('')}</div></div>`).join('')}
  </div>`;
}

// ── 5. Cartas abertas.
function award(k, inner, opts = {}) {
  const a = AW[k];
  return `<div class="award ${a.special ? 'sp' : ''}" style="--b:${a.special ? '#f4d65e' : a.team ? '#fff' : '#000'};background:${bgCss(k)}">
    <div class="aw-top px" style="background:${a.team ? '#000' : a.c[2]};color:${a.team ? '#fff' : a.c[0]}">${emb(k, 2)} ${opts.title ?? a.t}</div>
    <div class="aw-in">${inner}</div>${opts.voce ? '<div class="voce px">VOCÊ!</div>' : ''}</div>`;
}
const single = (n, big, unit, sub = 'TEMPORADA 1 · 2026') => `<div class="aw-num"><span class="px">${big}</span><small class="px">${unit}</small></div>
  <div class="aw-body">${body(n, 6)}</div><div class="aw-name px">${nm(n)}</div><div class="aw-sub px">${sub}</div>`;
function stage(id, k, label, card, share = true, note = '') {
  return `<div class="phone stage" id="${id}" style="--glow:${AW[k].c[1]}">${tag(label)}
  ${back('PRÊMIOS')}<div class="burst"></div>${card}
  ${share ? '<button class="key px" style="margin-top:18px">COMPARTILHAR</button>' : ''}
  ${note ? `<div class="hint" style="text-align:center">${note}</div>` : ''}
  ${tabs}</div>`;
}
function bestRating() {
  const col = (n, pos, h, v, main) => `<div class="pd ${main ? 'main' : ''}"><div class="pd-face">${main ? body(n, 4) : f(n, 3)}</div>
    <b class="px">${nm(n)}</b><span class="px">${v}</span><div class="pd-block" style="height:${h}px"><span class="px">${pos}º</span></div></div>`;
  return award('BEST_RATING', `<div class="aw-num"><span class="px">7,8</span><small class="px">MÉDIA</small></div>
    <div class="podium">${col('FELIPINHO', 2, 54, '7,5', false)}${col('JOTA', 1, 84, '7,8', true)}${col('DIEGAO', 3, 34, '7,3', false)}</div>
    <div class="aw-sub px" style="text-align:center;margin-top:6px">O PRÊMIO É DO 1º</div>`);
}
function team(k, names, slotIdx, votes) {
  const slots = ['ATA', 'ALA', 'MEI', 'ALA', 'ZAG', 'ZAG', 'GOL'];
  let used = 0;
  const pitch = slots.map((t, i) => {
    const on = slotIdx.includes(i);
    const who = on ? names[used++] : null;
    return `<i class="mp mp${i} ${on ? 'on' : ''}">${on ? f(who, 2) : `<span class="px">${t}</span>`}</i>`;
  }).join('');
  return award(k, `<div class="minipitch">${pitch}</div>
    <div class="aw-name px" style="color:#fff;font-size:${names.length > 1 ? 15 : 20}px">${names.map(nm).join(' · ')}</div>
    <div class="aw-sub px" style="color:#facc15">${votes}</div>`, { title: `TIME DA TEMPORADA · ${AW[k].tag}` });
}
function tie() {
  return award('MOST_WINS', `<div class="aw-num"><span class="px">11</span><small class="px">VITÓRIAS</small></div>
    <div class="tie-row">${['NICO', 'RAFA'].map((n) => `<div class="tie">${body(n, 4)}<b class="px">${nm(n)}</b></div>`).join('')}</div>
    <div class="px tie-tag">2 EMPATADOS</div>`);
}
function none(k, word, why) {
  const a = AW[k];
  return `<div class="award" style="--b:#000;background:#1a211c">
    <div class="aw-top px" style="background:${a.c[2]};color:${a.c[0]}">${emb(k, 2)} ${a.t}</div>
    <div class="aw-in" style="text-align:center;padding:40px 10px"><div class="px" style="font-size:30px;color:${C.muted}">${word}</div><div class="muted" style="margin-top:10px">${why}</div></div></div>`;
}

// ── 6. Compartilhar: a imagem 1080×1350, mostrada a 1/3 (360×450).
function share(k, inner, title) {
  const a = AW[k];
  return `<div class="share" style="background:radial-gradient(ellipse at 50% 45%,${a.c[1]}aa,transparent 65%),#0a0f0c">
    <div class="sh-head px"><span>FUT STATS</span><span style="color:#e8a93a">MELHORES DO ANO · T1</span></div>
    <div class="sh-burst" style="background:repeating-conic-gradient(from 0deg at 50% 50%,${a.c[1]}55 0 7deg,transparent 7deg 18deg)"></div>
    <div class="sh-card">${inner}</div>
    <div class="sh-foot px">PELADA DO DOMINGO · TEMPORADA 1 · 2026</div></div>`;
}
function shares() {
  return `<div class="phone tall wide" id="compartilhar">${tag('6 · Compartilhar (R9): 1080×1350, aqui a 1/3')}
  <h1 class="px">A IMAGEM DO PREMIADO</h1>
  <div class="muted">Faixa do app em cima, a carta inteira no centro com o fundo da cor do prêmio, o nome do grupo e a temporada embaixo. Sem selo VOCÊ! na imagem.</div>
  <div class="shares">
    ${share('TOP_SCORER', award('TOP_SCORER', single('LELECO', '14', 'GOLS')))}
    ${share('PLAYER_OF_THE_YEAR', award('PLAYER_OF_THE_YEAR', single('FELIPINHO', '9', 'VOTOS')))}
    ${share('DEFENDERS', team('DEFENDERS', ['NICO', 'PAREDAO'], [4, 5], 'MELHORES ZAGUEIROS · 8 E 6 VOTOS'))}
    ${share('BEST_RATING', bestRating())}
  </div></div>`;
}

const css = `
@font-face{font-family:Silk;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2)}
@font-face{font-family:Silk;font-weight:700;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2)}
@font-face{font-family:Chakra;src:url(/apps/web/node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-400-normal.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#222;display:flex;flex-wrap:wrap;align-items:flex-start;gap:24px;padding:24px;font-family:Chakra,sans-serif;color:${C.text};width:1720px}
.px{font-family:Silk,monospace;letter-spacing:.06em;text-transform:uppercase}
.phone{position:relative;width:var(--w,390px);min-height:844px;padding:44px 16px 100px;overflow:hidden;background:radial-gradient(ellipse at 50% -10%,rgb(214 250 190 / 18%),transparent 60%),${C.bg}}
.phone.tall{padding-bottom:24px}.phone.wide{width:780px}
.screen-tag{position:absolute;top:0;left:0;right:0;background:#000;color:#facc15;font-size:11px;padding:6px 10px;z-index:5}
.stage{background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--glow) 45%,transparent),transparent 60%),#0a0f0c}
h1{font-size:22px;font-weight:700;margin:6px 0 4px}.h2{font-size:16px;font-weight:700}.small{font-size:11px}
.muted{color:${C.muted};font-size:14px;line-height:1.35}.gold-t{color:#e8a93a}
.back{display:inline-block;border:2px solid ${C.strong};padding:10px 14px;font-size:12px;margin-bottom:12px;background:#0a0f0c;position:relative;z-index:2}
.card{background:${C.surface};border:3px solid ${C.strong};box-shadow:5px 5px 0 #000;padding:16px;margin-top:16px;position:relative}
.card.gold{border-color:#e8a93a}
.ribbon{position:absolute;top:-13px;left:12px;background:#e8a93a;color:#111;font-size:11px;font-weight:700;padding:4px 8px;border:2px solid #000}
.row{display:flex}
.key{width:100%;background:#facc15;color:#111;border:3px solid #000;box-shadow:4px 4px 0 #000;padding:14px;font-size:15px;font-weight:700;min-height:48px;position:relative;z-index:2}
.key.ghost{background:${C.surface};color:${C.text};border-color:${C.strong}}
.link{display:block;margin:12px auto 0;background:none;border:0;border-bottom:2px dashed ${C.muted};color:${C.muted};font-size:11px;padding:10px 2px 4px;min-height:44px}
.hint{font-size:12px;color:${C.muted};margin-top:8px;position:relative}
.arena{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:470px}
.rays{position:absolute;inset:0 -40px;background:repeating-conic-gradient(from 0deg at 50% 45%,rgb(232 169 58 / 22%) 0 8deg,transparent 8deg 22deg)}.rays.off{opacity:.25;filter:grayscale(1)}
.bigpack{position:relative;width:210px;height:280px;transform:rotate(-3deg);border:4px solid #000;box-shadow:8px 8px 0 #000;background:linear-gradient(135deg,#2a0f5c,#6b34c4 35%,#e8a93a 36%,#f4d65e 60%,#e8a93a 61%,#8a5a1c)}
.bigpack.dim{transform:none;filter:saturate(.35) brightness(.7)}
.bp-lock{position:absolute;right:-18px;bottom:-18px;background:#101712;border:4px solid #000;box-shadow:4px 4px 0 #000;padding:6px}
.bp-top{height:30px;border-bottom:4px dashed #000;background:repeating-linear-gradient(90deg,#8a5a1c 0 8px,#f4d65e 8px 16px)}
.bp-face{display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:14px;color:#111}
.bp-row{display:flex;gap:6px;background:#000;padding:4px;border:2px solid #f4d65e;margin-bottom:6px}
.pk1{font-size:20px;font-weight:700;text-shadow:2px 2px 0 #f4d65e}.pk2{font-size:12px;margin-top:6px;background:#111;color:#f4d65e;padding:3px 6px}.pk3{font-size:10px;margin-top:4px;background:#f4d65e;padding:2px 4px;border:2px solid #000}
.tap{margin-top:26px;font-size:13px}
.adminbar{background:#2a2410;border:3px solid #e8a93a;box-shadow:5px 5px 0 #000;padding:12px;margin:12px 0}
.hubgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.mini{position:relative;aspect-ratio:3/4;border:3px solid #000;box-shadow:3px 3px 0 #000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;overflow:hidden}
.mini.ready{outline:3px solid var(--b);outline-offset:-6px}
.mini.sp{box-shadow:0 0 0 3px #f4d65e,4px 4px 0 3px #000}
.m-t{position:absolute;bottom:0;left:0;right:0;font-size:8px;text-align:center;padding:4px 2px;border-top:3px solid #000;font-weight:700;line-height:1.25}
.m-tag{position:absolute;top:4px;right:4px;background:#facc15;color:#111;font-size:9px;padding:1px 3px;border:2px solid #000}
.m-emb{margin-top:-18px}
.m-abrir{position:absolute;top:4px;left:4px;background:#000;color:#facc15;font-size:8px;padding:2px 4px}
.mini.locked{background:#101712;color:#6c7d70}.mini.locked span{font-size:8px;text-align:center;padding:0 4px;line-height:1.3}
.mini.open{background:#16241a;outline:3px solid var(--b);outline-offset:-6px}
.m-top{position:absolute;top:0;left:0;right:0;font-size:7px;text-align:center;padding:4px 2px;border-bottom:3px solid #000;line-height:1.25}
.m-face{margin-top:20px}.m-name{font-size:9px}
.tiles3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px}
.tile{position:relative;aspect-ratio:3/4.2;border:4px solid #000;box-shadow:4px 4px 0 #000;outline:3px solid var(--b);outline-offset:-8px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.tile.sp{box-shadow:0 0 0 3px #f4d65e,5px 5px 0 3px #000,0 0 26px 6px rgb(155 107 255 / 55%)}
.t-emb{margin-top:-34px}.t-t{position:absolute;bottom:0;left:0;right:0;text-align:center;font-size:8px;font-weight:700;padding:5px 2px;border-top:3px solid #000;line-height:1.25}
.t-tag{position:absolute;top:7px;right:7px;background:#facc15;color:#111;font-size:9px;padding:1px 4px;border:2px solid #000}
.t-fx{position:absolute;bottom:34px;left:4px;right:4px;text-align:center;font-size:10px;line-height:1.15;color:#fff;background:rgb(0 0 0 / 65%);padding:2px 3px}
.sheet{position:absolute;left:0;right:0;bottom:0;background:${C.surface};border-top:4px solid ${C.strong};box-shadow:0 -6px 0 #000;padding:14px 16px 90px;z-index:4}
.grab{width:44px;height:5px;background:${C.strong};margin:0 auto 14px}
.sb-row{margin-top:12px}.sb-name{font-size:10px;color:#e8a93a;margin-bottom:4px}
.sb-frames{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.sb{position:relative;height:104px;border:3px solid #000;box-shadow:3px 3px 0 #000;overflow:hidden}
.sb-in{position:absolute;inset:0 0 18px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.sb-e{position:relative;z-index:2}
.sb-cap{position:absolute;left:0;right:0;bottom:0;background:#000;color:#fff;font-size:10px;text-align:center;padding:2px}
.sb-card{background:#16241a;border:3px solid #000;outline:2px solid var(--b);outline-offset:-5px;width:58px;height:74px;display:flex;flex-direction:column;align-items:center;gap:4px;overflow:hidden}
.sb-card div{font-size:5px;width:100%;text-align:center;padding:2px;border-bottom:2px solid #000}
i{position:absolute;display:block;font-style:normal}
.fire{width:46px;height:12px;background:linear-gradient(90deg,transparent,#facc15,#ff7a3d);transform:rotate(35deg);top:30px;left:10px}
.flash{inset:0;background:radial-gradient(circle,#fff 0 18%,#facc15aa 30%,transparent 60%)}.flash.cy{background:radial-gradient(circle,#fff 0 14%,#b6f4ffaa 34%,transparent 62%)}
.spark{left:50%;width:30px;height:30px;margin-left:-15px;background:radial-gradient(circle,#fff 0 20%,transparent 60%)}
.brick{left:6px;right:6px;background:repeating-linear-gradient(0deg,#3d4857 0 2px,#c3ced9 2px 12px);border:2px solid #000}
.rain{inset:0;background:radial-gradient(#fff 1.5px,transparent 2.5px) 0 0/16px 20px}.rain.dense{background:radial-gradient(#fff 2px,transparent 3px) 4px 2px/10px 12px}
.pod{bottom:6px;width:28%;background:#e6ecf5;border:2px solid #000}.pod.gold{background:#f4d65e}
.pitchmini{inset:12px 18px 4px;border:2px solid rgb(255 255 255 / 60%)}
.arc{left:16px;right:16px;top:14px;height:50px;border:2px dashed #fff;border-bottom:0;border-radius:50% 50% 0 0}.arc.r{left:40px;right:-10px}
.trail{left:50%;margin-left:-4px;width:8px;top:46px;height:40px;background:linear-gradient(#facc15,transparent)}
.spot{left:20%;right:20%;top:0;bottom:0;background:linear-gradient(rgb(255 255 255 / 45%),transparent);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%)}
.sb:has(.spot){filter:brightness(.75)}
.burst{position:absolute;inset:80px -60px auto;height:520px;background:repeating-conic-gradient(from 0deg at 50% 50%,color-mix(in srgb,var(--glow) 35%,transparent) 0 7deg,transparent 7deg 18deg)}
.award{position:relative;margin:6px auto 0;width:min(300px,100%);border:4px solid #000;outline:4px solid var(--b);outline-offset:-10px;box-shadow:8px 8px 0 #000}
.award.sp{box-shadow:0 0 0 4px #f4d65e,8px 8px 0 4px #000,0 0 40px 10px rgb(155 107 255 / 55%)}
.aw-top{display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:13px;font-weight:700;border-bottom:4px solid #000}
.aw-in{background:rgb(0 0 0 / 38%);margin:10px;padding:8px 10px 12px;border:3px solid #000}
.aw-num{display:flex;align-items:baseline;gap:8px;color:#fff}.aw-num span{font-size:54px;font-weight:700;line-height:1;text-shadow:3px 3px 0 #000}.aw-num small{font-size:12px}
.aw-body{display:flex;justify-content:center;padding:6px 0}
.aw-name{font-size:20px;font-weight:700;color:#fff;text-shadow:2px 2px 0 #000;white-space:nowrap;overflow:hidden}.aw-sub{font-size:11px;color:#fff}
.aw-name.fit{font-size:17px}
.voce{position:absolute;top:56px;right:-6px;background:#fff;color:#111;border:3px solid #000;padding:4px 8px;font-size:13px;font-weight:700;transform:rotate(8deg);box-shadow:3px 3px 0 #000}
.podium{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin-top:8px}
.pd{display:flex;flex-direction:column;align-items:center;gap:3px;width:31%;color:#fff}.pd b{font-size:10px}.pd span{font-size:10px}
.pd.main b{font-size:13px;color:#facc15}
.pd-block{width:100%;background:#e6ecf5;border:3px solid #000;display:flex;align-items:flex-start;justify-content:center;color:#111}.pd.main .pd-block{background:#f4d65e}
.pd-block span{font-size:16px;margin-top:4px}.pd:not(.main){opacity:.85}
.minipitch{position:relative;height:250px;border:3px solid rgb(255 255 255 / 60%);margin-bottom:8px}
.mp{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border:2px dashed rgb(255 255 255 / 50%);border-radius:50%;color:rgb(255 255 255 / 60%)}.mp span{font-size:8px}
.mp.on{border:3px solid #facc15;box-shadow:0 0 0 3px #000,0 0 18px 6px rgb(250 204 21 / 60%);width:44px;height:44px}
.mp0{left:calc(50% - 20px);top:8px}.mp1{left:8%;top:70px}.mp2{left:calc(50% - 22px);top:84px}.mp3{right:8%;top:70px}.mp4{left:22%;top:146px}.mp5{right:22%;top:146px}.mp6{left:calc(50% - 20px);top:200px}
.tie-row{display:flex;justify-content:center;gap:14px;padding:6px 0}.tie{display:flex;flex-direction:column;align-items:center;gap:4px}.tie b{font-size:14px;color:#fff;text-shadow:2px 2px 0 #000}
.tie-tag{display:inline-block;background:#facc15;color:#111;border:2px solid #000;font-size:11px;padding:2px 6px;margin-top:4px}
.shares{display:grid;grid-template-columns:repeat(2,360px);gap:18px;margin-top:16px}
.share{position:relative;width:360px;height:450px;border:2px solid #000;overflow:hidden;display:flex;flex-direction:column;align-items:center}
.sh-head{position:relative;z-index:2;display:flex;justify-content:space-between;width:100%;padding:10px 12px;font-size:10px;background:#000;color:#fff}
.sh-burst{position:absolute;inset:0}
.sh-card{position:relative;z-index:2;transform:scale(.78);transform-origin:top center;margin-top:8px}
.sh-card .award{width:300px}
.sh-foot{position:absolute;bottom:0;left:0;right:0;z-index:2;text-align:center;font-size:9px;background:#000;color:#e8a93a;padding:7px}
.tabs{position:absolute;left:8px;right:8px;bottom:8px;height:60px;border:2px solid ${C.strong};border-radius:16px;background:${C.track};display:flex;justify-content:space-around;align-items:center;color:${C.muted};font-size:18px}
.w320{--w:320px}
`;

const screens = [
  familia(),
  principal(false),
  principal(true),
  hub(false),
  hub(true),
  liberarTodos(),
  trancado(),
  storyboard(),
  stage('o-TOP_SCORER', 'TOP_SCORER', '5a · Artilheiro', award('TOP_SCORER', single('LELECO', '14', 'GOLS'))),
  stage('o-TOP_ASSISTS', 'TOP_ASSISTS', '5b · Garçom', award('TOP_ASSISTS', single('VINI', '9', 'ASSIST.'))),
  stage('o-TOP_GOALKEEPER', 'TOP_GOALKEEPER', '5c · Paredão', award('TOP_GOALKEEPER', single('PAREDAO', '1,4', 'SOFRIDOS/JOGO'))),
  stage('o-MOST_WINS', 'MOST_WINS', '5d · Mais vitórias, empate (R7)', tie()),
  stage('o-MOST_MVPS', 'MOST_MVPS', '5e · Mais Craques', award('MOST_MVPS', single('DIEGAO', '6', 'CRAQUES'))),
  stage('o-BEST_RATING', 'BEST_RATING', '5f · Melhor nota, pódio (R6)', bestRating()),
  stage('o-DEFENDERS', 'DEFENDERS', '5g · Time: vaga de 2 (R7)', team('DEFENDERS', ['NICO', 'PAREDAO'], [4, 5], 'MELHORES ZAGUEIROS · 8 E 6 VOTOS')),
  stage('o-MIDFIELDER', 'MIDFIELDER', '5h · Time: meio-campo', team('MIDFIELDER', ['FELIPINHO'], [2], 'MELHOR MEIO-CAMPO · 10 VOTOS')),
  stage('o-CASUAL', 'CASUAL_OF_THE_YEAR', '5i · Avulso do Ano', award('CASUAL_OF_THE_YEAR', single('JOTA', '7', 'VOTOS'))),
  stage('o-BREAKTHROUGH', 'BREAKTHROUGH', '5j · Revelação do Ano, 10 letras', award('BREAKTHROUGH', single('WALLINGTON', '5', 'VOTOS').replace('class="aw-name px"', 'class="aw-name fit px"'), { title: 'REVELAÇÃO DO ANO' })),
  stage('o-PLAYER', 'PLAYER_OF_THE_YEAR', '5k · Craque do Ano, eu ganhei (R8)', award('PLAYER_OF_THE_YEAR', single('FELIPINHO', '9', 'VOTOS'), { voce: true })),
  stage('o-none-vote', 'FORWARD', '5l · Sem votos (R7)', none('FORWARD', 'SEM VOTOS', 'Ninguém votou nesta categoria.'), false),
  stage('o-none-data', 'TOP_GOALKEEPER', '5m · Ninguém (R7)', none('TOP_GOALKEEPER', 'NINGUÉM', 'Ninguém jogou o mínimo de rodadas no gol.'), false),
  shares(),
];
const narrow = [hub(false), stage('o-n', 'DEFENDERS', '320 px · vaga de 2', team('DEFENDERS', ['NICO', 'PAREDAO'], [4, 5], 'MELHORES ZAGUEIROS · 8 E 6 VOTOS'))].map((h) =>
  h.replace('class="phone', 'class="phone w320').replace(/ id="[^"]+"/, ''),
);
writeFileSync(
  new URL('./index-1c.html', import.meta.url),
  `<!doctype html><meta charset="utf-8"><title>premios-revelacao · rodada de design</title><style>${css}</style>${[...screens, ...narrow].join('')}`,
);
console.log('ok');
