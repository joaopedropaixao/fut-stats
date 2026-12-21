// Protótipo do Portão 1b da fatia melhores-do-ano: a revelação em pacotinhos (um por prêmio). Não é código do app.
// Rodar: node gen-1b.mjs → index-1b.html. Servir a raiz do repo e tirar print de cada .phone.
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

// Emblemas 12x12 (K contorno, A cor, a sombra, L luz, W branco).
const EMB = {
  boot: ['............', '............', '..KKKK......', '..KAAK......', '..KAAK......', '..KAAKKKKK..', '.KAAAALLLAK.', 'KAAAAAAAAAAK', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '..W..W..W...', '............'],
  hat: ['............', '...KKKKKK...', '...KAAAAK...', '...KAAAAK...', '...KAAAAK...', '...KWWWWK...', '...KAAAAK...', '.KKKKKKKKKK.', 'KaaaaaaaaaaK', '.KKKKKKKKKK.', '.....L......', '....L.L.....'],
  wall: ['KKKKKKKKKKKK', 'KAAAKAAAKAAK', 'KaaaKaaaKaaK', 'KKKKKKKKKKKK', 'KAKAAAKAAAKK', 'KaKaaaKaaaKK', 'KKKKKKKKKKKK', 'KAAAKAAAKAAK', 'KaaaKaaaKaaK', 'KKKKKKKKKKKK', '............', '............'],
  cup: ['.KKKKKKKKKK.', 'KKLAAAAAAaKK', 'KAKLAAAAaKaK', 'KAKLAAAAaKaK', '.KKLAAAAaKK.', '...KLAAaK...', '....KAaK....', '.....Ka.....', '....KAAK....', '...KKKKKK...', '...KLAAaK...', '...KKKKKK...'],
  star: ['.....KK.....', '....KLLK....', '....KLAK....', 'KKKKKLAKKKKK', 'KLLLLAAAAAaK', '.KAAAAAAAaK.', '..KAAAAAaK..', '..KAAKKAaK..', '.KAAK..KAaK.', '.KAK....KaK.', 'KKK......KKK', '............'],
  podium: ['............', '.....KK.....', '....KLLK....', '.....KK.....', '....KKKK....', '....KAAK....', 'KKKKKAAK....', 'KLLKKAAKKKKK', 'KLLKKAAKKaaK', 'KLLKKAAKKaaK', 'KKKKKKKKKKKK', '............'],
  crown: ['............', 'K....KK....K', 'KK..KLLK..KK', 'KAK.KAAK.KAK', 'KAAKKAAKKAAK', 'KAAAAAAAAAaK', 'KALAAWAALAaK', 'KAAAAAAAAAaK', 'KaaaaaaaaaaK', 'KKKKKKKKKKKK', '............', '............'],
  medal: ['..KK....KK..', '..KAK..KaK..', '...KAKKaK...', '....KAAK....', '...KKKKKK...', '..KLLLAAaK..', '.KLLAAAAaaK.', '.KLAAWWAAaK.', '.KAAAWWAAaK.', '.KAAAAAAaaK.', '..KaaaaaaK..', '...KKKKKK...'],
  shirt: ['..KKK..KKK..', '.KAAAKKAAAK.', 'KAAAALLAAAAK', 'KAAAAAAAAAAK', 'KKKAWWWWAKKK', '..KAAWWAAK..', '..KAAWAAAK..', '..KAWWWWAK..', '..KAAAAAAK..', '..KaaaaaaK..', '..KKKKKKKK..', '............'],
  lock: ['....KKKK....', '...KWWWWK...', '..KW....WK..', '..KW....WK..', '.KKKKKKKKKK.', '.KAAAAAAAaK.', '.KAAAKKAAaK.', '.KAAAKKAAaK.', '.KAAAAKAAaK.', '.KaaaaaaaaK.', '.KKKKKKKKKK.', '............'],
};

// Família: cada prêmio com cor, emblema, fundo do pacotinho e entrada própria.
const AW = {
  TOP_SCORER: { t: 'ARTILHEIRO', e: 'boot', c: ['#ff7a3d', '#e2401c', '#7a1508'], bg: 'flames', fx: 'bola de fogo' },
  TOP_ASSISTS: { t: 'GARÇOM', e: 'hat', c: ['#5fe0cf', '#1fa59a', '#0b5650'], bg: 'dots', fx: 'cartola tira o prêmio' },
  TOP_GOALKEEPER: { t: 'PAREDÃO', e: 'wall', c: ['#c3ced9', '#7f8ea0', '#3d4857'], bg: 'bricks', fx: 'muro sobe tijolo a tijolo' },
  MOST_WINS: { t: 'MAIS VITÓRIAS', e: 'cup', c: ['#b8f06a', '#5bbf3a', '#2b6a17'], bg: 'stripes', fx: 'taça levantada' },
  MOST_MVPS: { t: 'MAIS CRAQUES', e: 'star', c: ['#f4d65e', '#e8a93a', '#8a5a1c'], bg: 'stars', fx: 'chuva de estrelas' },
  BEST_RATING: { t: 'MELHOR NOTA', e: 'podium', c: ['#e6ecf5', '#6f9be0', '#2a4f8f'], bg: 'grid', fx: 'pódio sobe' },
  GOALKEEPER: { t: 'GOLEIRO', e: 'shirt', c: ['#ffffff', '#2f9b55', '#14532d'], bg: 'pitch', tag: 'GOL', team: true },
  DEFENDERS: { t: 'ZAGUEIROS', e: 'shirt', c: ['#ffffff', '#2f9b55', '#14532d'], bg: 'pitch', tag: 'ZAG', team: true },
  WINGERS: { t: 'ALAS', e: 'shirt', c: ['#ffffff', '#2f9b55', '#14532d'], bg: 'pitch', tag: 'ALA', team: true },
  MIDFIELDER: { t: 'MEIO-CAMPO', e: 'shirt', c: ['#ffffff', '#2f9b55', '#14532d'], bg: 'pitch', tag: 'MEI', team: true, fx: 'camisa 10 desce no campo' },
  FORWARD: { t: 'ATACANTE', e: 'shirt', c: ['#ffffff', '#2f9b55', '#14532d'], bg: 'pitch', tag: 'ATA', team: true },
  HONORABLE_MENTION: { t: 'MENÇÃO HONROSA', e: 'medal', c: ['#ffb3df', '#d23f8f', '#6e1446'], bg: 'rays', fx: 'medalha gira', special: true },
  PLAYER_OF_THE_YEAR: { t: 'CRAQUE DO ANO', e: 'crown', c: ['#f4d65e', '#6b34c4', '#2a0f5c'], bg: 'holo', fx: 'coroa cai + walkout', special: true },
};
const ORDER = Object.keys(AW);
const emb = (k, s = 3, c = AW[k].c) => pix(EMB[AW[k].e], { K: '#000', A: c[1] === '#2f9b55' ? '#facc15' : c[1], a: c[2], L: c[0], W: '#fff' }, s);
const lock = (s = 3) => pix(EMB.lock, { K: '#000', A: '#9db0a2', a: '#556b5c', W: '#cfcab5' }, s);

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
    case 'rays': return `repeating-conic-gradient(from 0deg at 50% 55%,${m} 0 12deg,${d} 12deg 24deg)`;
    case 'holo': return `linear-gradient(135deg,${d},${m} 40%,#9b6bff 55%,${m} 70%,${d})`;
    default: return m;
  }
}

// Pacotinho fechado (no hub). state: open | ready | locked
function mini(k, state, winner) {
  const a = AW[k];
  const border = a.special ? '#f4d65e' : a.team ? '#ffffff' : a.c[0];
  if (state === 'open') {
    return `<div class="mini open ${a.special ? 'sp' : ''}" style="--b:${border}">
      <div class="m-top px" style="background:${a.c[2]};color:${a.c[0]}">${a.t}</div>
      <div class="m-face">${f(winner, 2)}</div><b class="px m-name">${nm(winner)}</b></div>`;
  }
  if (state === 'locked') {
    return `<div class="mini locked"><div class="m-lock">${lock(3)}</div><span class="px">${a.t}</span></div>`;
  }
  return `<div class="mini ready ${a.special ? 'sp' : ''}" style="--b:${border};background:${bgCss(k)}">
    <div class="m-emb">${emb(k, 4)}</div>${a.tag ? `<span class="px m-tag">${a.tag}</span>` : ''}
    <div class="px m-t" style="color:${a.team ? '#fff' : '#111'};background:${a.team ? '#000' : a.c[0]}">${a.t}</div>
    <div class="px m-abrir">ABRIR</div></div>`;
}

const tabs = `<nav class="tabs"><span>⌂</span><span class="px">VS</span><span>🏆</span><span>▦</span><span>◯</span></nav>`;
const back = (t = 'INÍCIO') => `<div class="back px">‹ ${t}</div>`;

// 1. Aviso no Início + pacote principal fechado.
function b1() {
  return `<div class="phone" id="b1">
  <h1 class="px">FUT STATS</h1>
  <div class="card gold enter"><div class="ribbon px">AGORA</div>
    <div class="px h2">LIBEROU A PREMIAÇÃO DOS MELHORES DO ANO!</div>
    <div class="muted" style="margin:6px 0 12px">Temporada 1. Os prêmios saem um por um: fique de olho no telão.</div>
    <button class="key px">VER A PREMIAÇÃO</button></div>
  <div class="arena">
    <div class="rays"></div>
    <div class="bigpack shake"><div class="bp-top"></div><div class="bp-face">
      <div class="bp-row">${['TOP_SCORER', 'PLAYER_OF_THE_YEAR', 'BEST_RATING'].map((k) => emb(k, 3)).join('')}</div>
      <div class="px pk1">MELHORES</div><div class="px pk1">DO ANO</div><div class="px pk2">TEMPORADA 1</div><div class="px pk3">13 PACOTINHOS</div></div></div>
    <div class="px tap">TOQUE PARA ABRIR</div>
  </div>
  ${tabs}</div>`;
}

// 2. Hub do jogador (opção A): o pacote principal se abriu em pacotinhos; só o liberado pode ser aberto.
const OPENED = { TOP_SCORER: 'LELECO', TOP_ASSISTS: 'VINI', TOP_GOALKEEPER: 'PAREDAO' };
function hub(admin, allFree = false) {
  const cells = ORDER.map((k) => {
    if (OPENED[k]) return mini(k, 'open', OPENED[k]);
    if (allFree || k === 'MOST_WINS') return mini(k, 'ready');
    return mini(k, 'locked');
  }).join('');
  const head = allFree
    ? `<div class="px small gold-t">OPÇÃO B · TODOS LIBERADOS</div><div class="muted">Abra junto com a galera, um por vez.</div>`
    : `<div class="px small gold-t">${admin ? 'OPÇÃO A · VISÃO DO ADMIN' : 'OPÇÃO A · VISÃO DO JOGADOR'}</div><div class="muted">${admin ? '3 de 13 liberados.' : '3 de 13 liberados. O próximo sai quando o admin liberar.'}</div>`;
  const adminBar = admin
    ? `<div class="adminbar"><div class="px small">PRÓXIMO PRÊMIO</div><div class="row" style="align-items:center;gap:10px;margin:6px 0 10px">${emb('MOST_WINS', 3)}<b class="px">MAIS VITÓRIAS</b></div>
      <button class="key px">LIBERAR PRÓXIMO</button><div class="hint">Você só vê o vencedor quando abrir, como todo mundo.</div></div>`
    : '';
  return `<div class="phone" id="${allFree ? 'b3' : admin ? 'b2a' : 'b2'}">
  ${back()}
  <h1 class="px">MELHORES DO ANO</h1>${head}
  ${adminBar}
  <div class="hubgrid enter">${cells}</div>
  ${tabs}</div>`;
}

// 3. Pacotinhos fechados com identidade (vitrine, grande).
function b4() {
  const big = (k) => {
    const a = AW[k];
    return `<div class="tile ${a.special ? 'sp' : ''}" style="--b:${a.special ? '#f4d65e' : a.team ? '#fff' : a.c[0]};background:${bgCss(k)}">
      <div class="t-emb">${emb(k, 6)}</div>${a.tag ? `<span class="px t-tag">${a.tag}</span>` : ''}
      <div class="px t-t" style="color:${a.team ? '#fff' : '#111'};background:${a.team ? '#000' : a.c[0]}">${a.t}</div>
      <div class="t-fx">${a.fx ?? ''}</div></div>`;
  };
  return `<div class="phone" id="b4">
  <h1 class="px">A FAMÍLIA</h1><div class="muted">Mesma base (pacotinho com borda grossa e etiqueta), cor, emblema, fundo e entrada próprios. Craque do ano e menção honrosa têm moldura dourada e brilho.</div>
  <div class="tiles">${['TOP_SCORER', 'PLAYER_OF_THE_YEAR', 'MIDFIELDER', 'BEST_RATING'].map(big).join('')}</div>
  ${tabs}</div>`;
}

// 4. Aberto: Artilheiro (fica na tela, foco só nele, compartilhar).
function opened(k, n, big, unit, extra = '') {
  const a = AW[k];
  return `<div class="phone stage" id="o-${k}" style="--glow:${a.c[1]}">
  ${back('PRÊMIOS')}
  <div class="burst"></div>
  <div class="award ${a.special ? 'sp' : ''}" style="--b:${a.special ? '#f4d65e' : '#000'};background:${bgCss(k)}">
    <div class="aw-top px" style="background:${a.c[2]};color:${a.c[0]}">${emb(k, 2)} ${a.t}</div>
    <div class="aw-in">
      <div class="aw-num"><span class="px">${big}</span><small class="px">${unit}</small></div>
      <div class="aw-body">${body(n, 6)}</div>
      <div class="aw-name px">${nm(n)}</div>
      <div class="aw-sub px">TEMPORADA 1 · 2026</div>
    </div>
  </div>
  ${extra}
  <button class="key px" style="margin-top:18px">COMPARTILHAR</button>
  <div class="hint" style="text-align:center">A imagem para a foto do premiado (1080×1350).</div>
  ${tabs}</div>`;
}

// 5. Melhor nota: pódio com foco no 1º.
function bestRating() {
  const a = AW.BEST_RATING;
  const col = (n, pos, h, v, main) => `<div class="pd ${main ? 'main' : ''}"><div class="pd-face">${main ? body(n, 4) : f(n, 3)}</div>
    <b class="px">${nm(n)}</b><span class="px">${v}</span><div class="pd-block" style="height:${h}px"><span class="px">${pos}º</span></div></div>`;
  return `<div class="phone stage" id="o-BEST_RATING" style="--glow:${a.c[1]}">
  ${back('PRÊMIOS')}
  <div class="burst"></div>
  <div class="award" style="--b:#000;background:${bgCss('BEST_RATING')}">
    <div class="aw-top px" style="background:${a.c[2]};color:${a.c[0]}">${emb('BEST_RATING', 2)} MELHOR NOTA</div>
    <div class="aw-in"><div class="aw-num"><span class="px">7,8</span><small class="px">MÉDIA</small></div>
    <div class="podium">${col('FELIPINHO', 2, 54, '7,5', false)}${col('JOTA', 1, 84, '7,8', true)}${col('DIEGAO', 3, 34, '7,3', false)}</div>
    <div class="aw-sub px" style="text-align:center">O PRÊMIO É DO 1º · 2º E 3º NO PÓDIO</div></div>
  </div>
  <button class="key px" style="margin-top:18px">COMPARTILHAR</button>
  ${tabs}</div>`;
}

// 6. Craque do ano aberto: o mais especial (holográfico, coroa, VOCÊ).
function craque() {
  return opened(
    'PLAYER_OF_THE_YEAR',
    'FELIPINHO',
    '9',
    'VOTOS',
    `<div class="voce px">VOCÊ!</div>`,
  );
}

// 7. Meio-campo (time da temporada): o campo com a vaga dele acesa.
function meio() {
  const a = AW.MIDFIELDER;
  return `<div class="phone stage" id="o-MIDFIELDER" style="--glow:#2f9b55">
  ${back('PRÊMIOS')}
  <div class="burst"></div>
  <div class="award" style="--b:#fff;background:${bgCss('MIDFIELDER')}">
    <div class="aw-top px" style="background:#000;color:#fff">${emb('MIDFIELDER', 2)} TIME DA TEMPORADA · MEI</div>
    <div class="aw-in"><div class="minipitch">
      ${['ATA', 'ALA', 'MEI', 'ALA', 'ZAG', 'ZAG', 'GOL'].map((t, i) => `<i class="mp mp${i} ${t === 'MEI' ? 'on' : ''}">${t === 'MEI' ? f('FELIPINHO', 2) : '<span class="px">?</span>'}</i>`).join('')}
    </div>
    <div class="aw-name px" style="color:#fff">FELIPINHO</div><div class="aw-sub px" style="color:#facc15">MELHOR MEIO-CAMPO · 10 VOTOS</div></div>
  </div>
  <button class="key px" style="margin-top:18px">COMPARTILHAR</button>
  ${tabs}</div>`;
}

// 8. Trancado (jogador toca num pacotinho que o admin ainda não liberou).
function lockedState() {
  return `<div class="phone" id="b-locked">
  ${back()}
  <h1 class="px">MELHORES DO ANO</h1>
  <div class="card enter" style="text-align:center">
    <div style="display:flex;justify-content:center;margin:8px 0">${lock(8)}</div>
    <div class="px h2">CRAQUE DO ANO</div>
    <div class="muted" style="margin-top:6px">Esse ainda está trancado. Ele sai quando o admin liberar, ao vivo na festa.</div>
    <div class="px small gold-t" style="margin-top:12px">FALTAM 10 PRÊMIOS</div>
  </div>
  <div class="card enter2"><div class="px small muted">ANTES DE LIBERAR</div><div class="muted">Ninguém vê vencedor nenhum, nem o admin.</div></div>
  ${tabs}</div>`;
}

const css = `
@font-face{font-family:Silk;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2)}
@font-face{font-family:Silk;font-weight:700;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2)}
@font-face{font-family:Chakra;src:url(/apps/web/node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-400-normal.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#222;display:flex;flex-wrap:wrap;gap:24px;padding:24px;font-family:Chakra,sans-serif;color:${C.text}}
.px{font-family:Silk,monospace;letter-spacing:.06em;text-transform:uppercase}
.phone{position:relative;width:var(--w,390px);min-height:844px;padding:20px 16px 100px;overflow:hidden;background:radial-gradient(ellipse at 50% -10%,rgb(214 250 190 / 18%),transparent 60%),${C.bg}}
.stage{background:radial-gradient(ellipse at 50% 40%,color-mix(in srgb,var(--glow) 45%,transparent),transparent 60%),#0a0f0c}
h1{font-size:22px;font-weight:700;margin:6px 0 4px}.h2{font-size:16px;font-weight:700}.small{font-size:11px}
.muted{color:${C.muted};font-size:14px;line-height:1.35}.gold-t{color:#e8a93a}
.back{display:inline-block;border:2px solid ${C.strong};padding:10px 14px;font-size:12px;margin-bottom:12px;background:#0a0f0c}
.card{background:${C.surface};border:3px solid ${C.strong};box-shadow:5px 5px 0 #000;padding:16px;margin-top:16px;position:relative}
.card.gold{border-color:#e8a93a}
.ribbon{position:absolute;top:-13px;left:12px;background:#e8a93a;color:#111;font-size:11px;font-weight:700;padding:4px 8px;border:2px solid #000}
.row{display:flex}
.key{width:100%;background:#facc15;color:#111;border:3px solid #000;box-shadow:4px 4px 0 #000;padding:14px;font-size:15px;font-weight:700;min-height:48px}
.hint{font-size:12px;color:${C.muted};margin-top:8px}
.arena{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:470px}
.rays{position:absolute;inset:0 -40px;background:repeating-conic-gradient(from 0deg at 50% 45%,rgb(232 169 58 / 22%) 0 8deg,transparent 8deg 22deg)}
.bigpack{position:relative;width:210px;height:280px;transform:rotate(-3deg);border:4px solid #000;box-shadow:8px 8px 0 #000;background:linear-gradient(135deg,#2a0f5c,#6b34c4 35%,#e8a93a 36%,#f4d65e 60%,#e8a93a 61%,#8a5a1c)}
.bp-top{height:30px;border-bottom:4px dashed #000;background:repeating-linear-gradient(90deg,#8a5a1c 0 8px,#f4d65e 8px 16px)}
.bp-face{display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:14px;color:#111}
.bp-row{display:flex;gap:6px;background:#000;padding:4px;border:2px solid #f4d65e;margin-bottom:6px}
.pk1{font-size:20px;font-weight:700;text-shadow:2px 2px 0 #f4d65e}.pk2{font-size:12px;margin-top:6px;background:#111;color:#f4d65e;padding:3px 6px}.pk3{font-size:10px;margin-top:4px;background:#f4d65e;padding:2px 4px;border:2px solid #000}
.tap{margin-top:26px;font-size:13px}
.adminbar{background:#2a2410;border:3px solid #e8a93a;box-shadow:5px 5px 0 #000;padding:12px;margin:12px 0}
.hubgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.mini{position:relative;aspect-ratio:3/4;border:3px solid #000;box-shadow:3px 3px 0 #000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;overflow:hidden}
.mini.ready{outline:3px solid var(--b);outline-offset:-6px;animation:wob 1s steps(2) infinite}
.mini.sp{box-shadow:0 0 0 3px #f4d65e,4px 4px 0 3px #000}
.m-t{position:absolute;bottom:0;left:0;right:0;font-size:8px;text-align:center;padding:4px 2px;border-top:3px solid #000;font-weight:700}
.m-tag{position:absolute;top:4px;right:4px;background:#facc15;color:#111;font-size:9px;padding:1px 3px;border:2px solid #000}
.m-emb{margin-top:-14px}
.m-abrir{position:absolute;top:4px;left:4px;background:#000;color:#facc15;font-size:8px;padding:2px 4px}
.mini.locked{background:#101712;border-color:#000;color:#6c7d70}.mini.locked span{font-size:8px;text-align:center;padding:0 4px}
.mini.open{background:#16241a;outline:3px solid var(--b);outline-offset:-6px}
.m-top{position:absolute;top:0;left:0;right:0;font-size:8px;text-align:center;padding:4px 2px;border-bottom:3px solid #000}
.m-face{margin-top:16px}.m-name{font-size:9px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
.tile{position:relative;aspect-ratio:3/4.2;border:4px solid #000;box-shadow:5px 5px 0 #000;outline:4px solid var(--b);outline-offset:-10px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.tile.sp{box-shadow:0 0 0 4px #f4d65e,6px 6px 0 4px #000,0 0 30px 6px rgb(155 107 255 / 50%)}
.t-emb{margin-top:-30px}.t-t{position:absolute;bottom:0;left:0;right:0;text-align:center;font-size:11px;font-weight:700;padding:6px 2px;border-top:4px solid #000}
.t-tag{position:absolute;top:8px;right:8px;background:#facc15;color:#111;font-size:11px;padding:2px 5px;border:2px solid #000}
.t-fx{position:absolute;bottom:34px;font-size:10px;color:#fff;background:rgb(0 0 0 / 60%);padding:2px 5px}
.burst{position:absolute;inset:60px -60px auto;height:520px;background:repeating-conic-gradient(from 0deg at 50% 50%,color-mix(in srgb,var(--glow) 35%,transparent) 0 7deg,transparent 7deg 18deg)}
.award{position:relative;margin:6px auto 0;width:min(300px,100%);border:4px solid #000;outline:4px solid var(--b);outline-offset:-10px;box-shadow:8px 8px 0 #000;animation:pop .35s steps(4)}
.award.sp{box-shadow:0 0 0 4px #f4d65e,8px 8px 0 4px #000,0 0 40px 10px rgb(155 107 255 / 55%)}
.aw-top{display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:14px;font-weight:700;border-bottom:4px solid #000}
.aw-in{background:rgb(0 0 0 / 38%);margin:10px;padding:8px 10px 12px;border:3px solid #000}
.aw-num{display:flex;align-items:baseline;gap:8px;color:#fff}.aw-num span{font-size:54px;font-weight:700;line-height:1;text-shadow:3px 3px 0 #000}.aw-num small{font-size:12px}
.aw-body{display:flex;justify-content:center;padding:6px 0}
.aw-name{font-size:20px;font-weight:700;color:#fff;text-shadow:2px 2px 0 #000}.aw-sub{font-size:11px;color:#fff}
.voce{position:absolute;top:118px;right:26px;background:#fff;color:#111;border:3px solid #000;padding:4px 8px;font-size:13px;font-weight:700;transform:rotate(8deg);box-shadow:3px 3px 0 #000}
.podium{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin-top:8px}
.pd{display:flex;flex-direction:column;align-items:center;gap:3px;width:31%;color:#fff}.pd b{font-size:10px}.pd span{font-size:10px}
.pd.main b{font-size:13px;color:#facc15}
.pd-block{width:100%;background:#e6ecf5;border:3px solid #000;display:flex;align-items:flex-start;justify-content:center;color:#111}.pd.main .pd-block{background:#f4d65e}
.pd-block span{font-size:16px;margin-top:4px}
.pd:not(.main){opacity:.85}
.minipitch{position:relative;height:250px;border:3px solid rgb(255 255 255 / 60%);margin-bottom:8px}
.mp{position:absolute;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border:2px dashed rgb(255 255 255 / 50%);border-radius:50%;font-style:normal;color:rgb(255 255 255 / 60%)}
.mp.on{border:3px solid #facc15;box-shadow:0 0 0 3px #000,0 0 18px 6px rgb(250 204 21 / 60%);width:44px;height:44px}
.mp0{left:calc(50% - 20px);top:8px}.mp1{left:10%;top:70px}.mp2{left:calc(50% - 22px);top:84px}.mp3{right:10%;top:70px}.mp4{left:25%;top:146px}.mp5{right:25%;top:146px}.mp6{left:calc(50% - 20px);top:200px}
.tabs{position:absolute;left:8px;right:8px;bottom:8px;height:60px;border:2px solid ${C.strong};border-radius:16px;background:${C.track};display:flex;justify-content:space-around;align-items:center;color:${C.muted};font-size:18px}
.enter{animation:pop .3s steps(4)}
@keyframes pop{from{transform:translateY(16px) scale(.96);opacity:0}}
@keyframes wob{50%{transform:rotate(-2deg)}}
.w320{--w:320px}
*{animation:none!important}
`;

const screens = [
  b1(),
  hub(false),
  hub(true),
  hub(false, true),
  lockedState(),
  b4(),
  opened('TOP_SCORER', 'LELECO', '14', 'GOLS'),
  craque(),
  meio(),
  bestRating(),
];
// 320 px: hub e um aberto.
const narrow = [hub(false), opened('TOP_SCORER', 'LELECO', '14', 'GOLS')].map((h) =>
  h.replace('class="phone', 'class="phone w320'),
);
writeFileSync(
  new URL('./index-1b.html', import.meta.url),
  `<!doctype html><meta charset="utf-8"><title>melhores-do-ano · portão 1b</title><style>${css}</style>${[...screens, ...narrow].join('')}`,
);
console.log('ok');
