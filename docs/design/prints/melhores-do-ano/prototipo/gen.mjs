// Protótipo do Portão 1 da fatia melhores-do-ano (Premiação da Temporada 1). Não é código do app.
// Rodar: node gen.mjs → index.html. Servir a raiz do repo (as fontes vêm de apps/web/node_modules) e
// tirar print de cada .phone em 390 px.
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
  MURALHA: {
    skin: 'BROWN',
    hair: 'SHORT',
    hairColor: 'BLACK',
    beard: 'MUSTACHE',
    shirt: 'NEUTRAL',
  },
  RAFA: { skin: 'FAIR', hair: 'SHORT', hairColor: 'RED', beard: 'NONE', shirt: 'WHITE' },
  CARLAO: { skin: 'LIGHT', hair: 'SHORT', hairColor: 'GRAY', beard: 'FULL', shirt: 'NEUTRAL' },
  RIQUE: { skin: 'TAN', hair: 'AFRO', hairColor: 'BLACK', beard: 'NONE', shirt: 'NEUTRAL' },
  TIAO: { skin: 'DARK', hair: 'BALD', hairColor: 'BLACK', beard: 'MUSTACHE', shirt: 'GREEN' },
};
const f = (n, scale = 3) => face(P[n], S(P[n].shirt), scale);
const body = (n, scale = 5) => large(P[n], S(P[n].shirt), scale);

// Troféu pixel 12x12 (ouro) e estrela.
const TROPHY = [
  '.KKKKKKKKKK.',
  'KKyYYYYYYgKK',
  'KyKyYYYYgKgK',
  'KyKyYYYYgKgK',
  '.KKyYYYYgKK.',
  '...KyYYgK...',
  '....KyyK....',
  '.....Kg.....',
  '....KYYK....',
  '...KKKKKK...',
  '...KyYYgK...',
  '...KKKKKK...',
];
const GOLD = { K: '#000', Y: '#e8a93a', y: '#f4d65e', g: '#8a5a1c' };
function pix(map, pal, scale) {
  let d = '';
  map.forEach((l, y) =>
    [...l].forEach((c, x) => {
      if (pal[c]) d += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`;
    }),
  );
  return `<svg width="${map[0].length * scale}" height="${map.length * scale}" viewBox="0 0 ${map[0].length} ${map.length}" shape-rendering="crispEdges">${d}</svg>`;
}
const trophy = (s = 3) => pix(TROPHY, GOLD, s);

const tabs = `<nav class="tabs"><span>⌂</span><span class="px">VS</span><span>🏆</span><span>▦</span><span>◯</span></nav>`;
const back = (t = 'INÍCIO') => `<div class="back px">‹ ${t}</div>`;

// 1. Início: aviso da votação aberta (jogador).
function s1() {
  return `<div class="phone" id="s1">
  <h1 class="px">FUT STATS</h1>
  <div class="card gold enter">
    <div class="ribbon px">MELHORES DO ANO</div>
    <div class="row" style="gap:14px;align-items:center">
      <div class="trophy-box">${trophy(4)}</div>
      <div><div class="px h2">VOTAÇÃO ABERTA</div>
      <div class="muted">Escolha o time da Temporada 1 e o Craque do ano. Os prêmios saem na confraternização.</div></div>
    </div>
    <div class="meta"><span class="px">ATÉ SÁB, 9 JAN · 23H59</span><span>12 de 18 votaram</span></div>
    <div class="bar"><i style="width:66%"></i></div>
    <button class="key px">VOTAR</button>
  </div>
  <div class="card enter2">
    <div class="px small muted">PRÓXIMA PELADA</div>
    <div class="px h2" style="margin-top:6px">RODADA 9</div>
    <div class="muted">dom, 20 dez · 17h30</div>
  </div>
  ${tabs}</div>`;
}

// 2. Admin: abrir a votação (Elenco/Configurações da pelada).
function s2() {
  return `<div class="phone" id="s2">
  ${back('PELADA')}
  <h1 class="px">PREMIAÇÃO</h1>
  <div class="px small gold-t">TEMPORADA 1 · 2026</div>
  <div class="card enter">
    <div class="px h2">ABRIR A VOTAÇÃO</div>
    <div class="muted" style="margin:6px 0 12px">Quem tem conta e está ativo vota. A votação fecha sozinha no prazo; os prêmios só aparecem quando você revelar.</div>
    <label class="px small muted">FECHA EM</label>
    <div class="field">sáb, 9 jan 2027 · 23h59</div>
    <div class="hint">Sugestão: 7 dias a partir de hoje. Dá para mudar enquanto estiver aberta.</div>
    <div class="px small muted" style="margin-top:14px">CATEGORIAS</div>
    <ul class="cats">
      <li><b>Goleiro</b> 1 voto</li><li><b>Zagueiros</b> 2 votos</li><li><b>Alas</b> 2 votos</li>
      <li><b>Meio-campo</b> 1 voto</li><li><b>Atacante</b> 1 voto</li><li><b>Craque do ano</b> 1 voto</li>
    </ul>
    <button class="key px">ABRIR VOTAÇÃO</button>
  </div>
  <div class="card enter2 dim">
    <div class="px small muted">DEPOIS DE FECHAR</div>
    <div class="px h2" style="margin-top:6px">REVELAR PRÊMIOS</div>
    <div class="muted">Aparece aqui quando a votação fechar. Aperte na confraternização: todo mundo recebe o aviso e abre o pacote junto.</div>
  </div>
  ${tabs}</div>`;
}

// 3. Cédula: uma categoria por vez, toque no jogador.
function s3() {
  const cands = [
    ['NICO', 'ZAG'],
    ['MURALHA', 'ZAG'],
    ['RAFA', 'ZAG', true],
    ['CARLAO', 'ZAG'],
    ['TIAO', 'ZAG', true],
    ['RIQUE', 'ZAG'],
  ];
  return `<div class="phone" id="s3">
  ${back('INÍCIO')}
  <h1 class="px">MELHORES DO ANO</h1>
  <div class="px small gold-t">TEMPORADA 1 · ATÉ SÁB, 9 JAN</div>
  <div class="card enter">
    <div class="row between"><span class="px h2">ZAGUEIROS</span><span class="px big">2 <small>DE</small> 6</span></div>
    <div class="steps">${[1, 1, 0, 0, 0, 0].map((x, i) => `<i class="${i < 2 ? 'on' : ''}"></i>`).join('')}</div>
    <div class="px small muted" style="margin:12px 0 4px">ESCOLHA 2 · 1 ESCOLHIDO</div>
    <div class="grid">${cands
      .map(
        ([n, , sel]) =>
          `<div class="cand ${sel ? 'sel' : ''}">${f(n, 3)}<span class="px">${n === 'TIAO' ? 'TIÃO' : n === 'CARLAO' ? 'CARLÃO' : n}</span>${sel ? '<em class="px">VOTO</em>' : ''}</div>`,
      )
      .join('')}</div>
    <div class="hint">Aparecem os ativos que jogaram na temporada, pela posição principal. Você não vota em você.</div>
    <div class="row" style="gap:10px;margin-top:12px"><button class="ghost px">‹ VOLTAR</button><button class="key px" style="flex:1">PRÓXIMA</button></div>
  </div>
  ${tabs}</div>`;
}

// 4. Voto enviado: resumo das escolhas.
function s4() {
  const picks = [
    ['GOLEIRO', ['PAREDAO']],
    ['ZAGUEIROS', ['RAFA', 'TIAO']],
    ['ALAS', ['VINI', 'NICO']],
    ['MEIO-CAMPO', ['FELIPINHO']],
    ['ATACANTE', ['LELECO']],
    ['CRAQUE DO ANO', ['FELIPINHO']],
  ];
  const nm = (n) => ({ TIAO: 'TIÃO', PAREDAO: 'PAREDÃO', CARLAO: 'CARLÃO' })[n] ?? n;
  return `<div class="phone" id="s4">
  ${back('INÍCIO')}
  <h1 class="px">MELHORES DO ANO</h1>
  <div class="card gold enter">
    <div class="row" style="gap:12px;align-items:center">${trophy(3)}<div class="px h2">VOTO ENVIADO!</div></div>
    <div class="muted" style="margin-top:6px">Ninguém vê em quem você votou. Dá para mudar até sáb, 9 jan, 23h59.</div>
    <ul class="picks">${picks
      .map(
        ([c, ns]) =>
          `<li><span class="px small muted">${c}</span><span class="who">${ns.map((n) => `<span class="mini">${f(n, 2)}<b class="px">${nm(n)}</b></span>`).join('')}</span></li>`,
      )
      .join('')}</ul>
    <button class="ghost px" style="width:100%">MUDAR MEU VOTO</button>
  </div>
  ${tabs}</div>`;
}

// 5. Revelação: o pacote da temporada fechado (no estilo do pacote do Craque, maior e dourado).
function s5() {
  return `<div class="phone stage" id="s5">
  ${back('INÍCIO')}
  <h1 class="px">PREMIAÇÃO</h1>
  <div class="px small gold-t">TEMPORADA 1 · 2026</div>
  <div class="arena">
    <div class="rays"></div>
    <div class="pack">
      <div class="pack-top"></div>
      <div class="pack-face">${trophy(5)}<div class="px pk1">MELHORES</div><div class="px pk1">DO ANO</div><div class="px pk2">TEMPORADA 1</div><div class="px pk3">7 PRÊMIOS + O TIME</div></div>
    </div>
    <div class="px tap">TOQUE PARA ABRIR</div>
  </div>
  ${tabs}</div>`;
}

// 6. Revelação: carta de prêmio dos dados (Artilheiro) e da votação (Meio-campo).
function card(kind, title, n, big, unit, sub) {
  return `<div class="award ${kind}">
    <div class="aw-top px">${title}</div>
    <div class="aw-num"><span class="px">${big}</span><small class="px">${unit}</small></div>
    <div class="aw-body">${body(n, 5)}</div>
    <div class="aw-name px">${n}</div>
    <div class="aw-sub px">${sub}</div>
  </div>`;
}
function s6() {
  return `<div class="phone stage" id="s6">
  <div class="skip px">PULAR</div>
  <div class="px small gold-t" style="text-align:center;margin-top:8px">PRÊMIO 2 DE 8 · DOS NÚMEROS</div>
  <div class="arena tight">${card('data', 'ARTILHEIRO', 'LELECO', '14', 'GOLS', 'TEMPORADA 1')}
  <div class="sparks">★ ✦ ★</div></div>
  <div class="px small muted" style="text-align:center">Toque para o próximo</div>
  ${tabs}</div>`;
}
function s7() {
  return `<div class="phone stage" id="s7">
  <div class="skip px">PULAR</div>
  <div class="px small gold-t" style="text-align:center;margin-top:8px">PRÊMIO 7 DE 8 · DA VOTAÇÃO</div>
  <div class="arena tight">${card('vote', 'CRAQUE DO ANO', 'FELIPINHO', '9', 'VOTOS', 'A GALERA ESCOLHEU')}
  <div class="sparks">★ ✦ ★</div></div>
  <div class="px small muted" style="text-align:center">Toque para o próximo</div>
  ${tabs}</div>`;
}

// 8. Time da temporada no campo 1-2-3-1.
function s8() {
  const slot = (n, pos, votes) =>
    `<div class="slot">${f(n, 3)}<b class="px">${{ TIAO: 'TIÃO', PAREDAO: 'PAREDÃO' }[n] ?? n}</b><span class="px">${pos} · ${votes}</span></div>`;
  return `<div class="phone stage" id="s8">
  <div class="skip px">PULAR</div>
  <div class="px h2 gold-t" style="text-align:center;margin-top:8px">TIME DA TEMPORADA</div>
  <div class="px small muted" style="text-align:center">TEMPORADA 1 · ESCOLHIDO PELA GALERA</div>
  <div class="pitch enter">
    <div class="line l1">${slot('LELECO', 'ATA', '11')}</div>
    <div class="line l2">${slot('VINI', 'ALA', '8')}${slot('FELIPINHO', 'MEI', '10')}${slot('NICO', 'ALA', '7')}</div>
    <div class="line l3">${slot('RAFA', 'ZAG', '9')}${slot('TIAO', 'ZAG', '6')}</div>
    <div class="line l4">${slot('PAREDAO', 'GOL', '12')}</div>
  </div>
  <div class="px small muted" style="text-align:center">número = votos recebidos</div>
  ${tabs}</div>`;
}

// 9. Página da premiação (depois de abrir): todos os prêmios, para rever e compartilhar.
function s9() {
  const rows = [
    ['ARTILHEIRO', 'LELECO', '14 gols', 'dados'],
    ['GARÇOM', 'VINI', '9 assistências', 'dados'],
    ['PAREDÃO', 'PAREDAO', '2,11 por jogo', 'dados'],
    ['MAIS VITÓRIAS', 'DIEGAO', '6 vitórias', 'dados'],
    ['MAIS CRAQUES', 'FELIPINHO', '3 vezes', 'dados'],
    ['MELHOR NOTA', 'JOTA', 'média 7,8', 'dados'],
    ['CRAQUE DO ANO', 'FELIPINHO', '9 votos', 'voto'],
  ];
  const nm = (n) => ({ PAREDAO: 'PAREDÃO', DIEGAO: 'DIEGÃO' })[n] ?? n;
  return `<div class="phone" id="s9">
  ${back('INÍCIO')}
  <h1 class="px">PREMIAÇÃO</h1>
  <div class="px small gold-t">TEMPORADA 1 · 2026</div>
  <div class="card gold enter">
    <div class="row between"><span class="px h2">OS PRÊMIOS</span><span class="px small muted">ABRIR DE NOVO ↻</span></div>
    <ul class="awards">${rows
      .map(
        ([c, n, v, k]) =>
          `<li>${f(n, 2)}<div><span class="px small ${k === 'voto' ? 'vote-t' : 'gold-t'}">${c}</span><b class="px">${nm(n)}</b></div><span class="v">${v}</span></li>`,
      )
      .join('')}</ul>
  </div>
  <div class="card enter2">
    <div class="px h2">TIME DA TEMPORADA</div>
    <div class="muted">Goleiro Paredão · Zagueiros Rafa e Tião · Alas Vini e Nico · Meio Felipinho · Atacante Leleco</div>
    <button class="ghost px" style="width:100%;margin-top:10px">VER NO CAMPO</button>
  </div>
  ${tabs}</div>`;
}

const css = `
@font-face{font-family:Silk;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2)}
@font-face{font-family:Silk;font-weight:700;src:url(/apps/web/node_modules/@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2)}
@font-face{font-family:Chakra;src:url(/apps/web/node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-400-normal.woff2)}
@font-face{font-family:Chakra;font-weight:700;src:url(/apps/web/node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#222;display:flex;flex-wrap:wrap;gap:24px;padding:24px;font-family:Chakra,sans-serif;color:${C.text}}
.px{font-family:Silk,monospace;letter-spacing:.08em;text-transform:uppercase}
.phone{position:relative;width:390px;min-height:844px;padding:20px 16px 110px;overflow:hidden;
 background:radial-gradient(ellipse at 50% -10%,rgb(214 250 190 / 18%),transparent 60%),${C.bg}}
.stage{background:radial-gradient(ellipse at 50% 35%,rgb(232 169 58 / 30%),transparent 60%),#0a0f0c}
h1{font-size:22px;font-weight:700;margin:6px 0 4px}
.h2{font-size:16px;font-weight:700}
.small{font-size:11px}.big{font-size:26px;font-weight:700}.big small{font-size:12px}
.muted{color:${C.muted};font-size:14px;line-height:1.35}
.gold-t{color:#e8a93a}.vote-t{color:#7cc4ff}
.back{display:inline-block;border:2px solid ${C.strong};padding:10px 14px;font-size:12px;margin-bottom:14px}
.card{background:${C.surface};border:3px solid ${C.strong};box-shadow:5px 5px 0 #000;padding:16px;margin-top:16px;position:relative}
.card.gold{border-color:#e8a93a;background:linear-gradient(180deg,#2a3b1c,${C.surface} 40%)}
.card.dim{opacity:.6}
.ribbon{position:absolute;top:-13px;left:12px;background:#e8a93a;color:#111;font-size:11px;font-weight:700;padding:4px 8px;border:2px solid #000}
.row{display:flex}.between{justify-content:space-between;align-items:center}
.trophy-box{background:#0a0f0c;border:3px solid #000;padding:6px;box-shadow:3px 3px 0 #8a5a1c}
.meta{display:flex;justify-content:space-between;margin-top:14px;font-size:12px;color:${C.muted}}
.bar{height:10px;background:${C.track};border:2px solid #000;margin:6px 0 14px}.bar i{display:block;height:100%;background:#e8a93a}
.key{width:100%;background:#facc15;color:#111;border:3px solid #000;box-shadow:4px 4px 0 #000;padding:14px;font-size:15px;font-weight:700;min-height:48px}
.ghost{background:transparent;color:${C.text};border:2px solid ${C.strong};padding:12px 14px;font-size:12px;min-height:44px;margin-top:12px}
.field{background:${C.track};border:2px solid ${C.strong};padding:12px;margin-top:6px;font-size:15px}
.hint{font-size:12px;color:${C.muted};margin-top:8px}
.cats{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 14px;font-size:13px}
.cats li{background:${C.s3};border:2px solid #000;padding:6px 8px}.cats b{display:block;font-size:14px}
.steps{display:flex;gap:4px;margin-top:10px}.steps i{flex:1;height:8px;background:${C.track};border:2px solid #000}.steps i.on{background:#e8a93a}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.cand{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;background:${C.s3};border:3px solid #000;min-height:96px}
.cand span{font-size:10px}.cand.sel{border-color:#e8a93a;box-shadow:0 0 0 2px #000,3px 3px 0 4px #8a5a1c;background:#3b3a1a}
.cand em{position:absolute;top:-10px;right:-6px;background:#e8a93a;color:#111;font-style:normal;font-size:9px;font-weight:700;padding:2px 5px;border:2px solid #000}
.disc{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:${C.strong};overflow:hidden}
.disc.s3{width:40px;height:40px}.disc.s2{width:32px;height:32px}
.picks{list-style:none;margin:12px 0 4px}.picks li{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:2px solid ${C.s3};gap:8px}
.who{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end}.mini{display:flex;align-items:center;gap:6px}.mini b{font-size:10px}
.arena{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:560px}
.arena.tight{min-height:600px}
.rays{position:absolute;inset:40px -40px;background:repeating-conic-gradient(from 0deg at 50% 45%,rgb(232 169 58 / 20%) 0 8deg,transparent 8deg 22deg)}
.pack{position:relative;width:200px;height:268px;transform:rotate(-3deg);border:4px solid #000;box-shadow:8px 8px 0 #000;
 background:repeating-linear-gradient(90deg,#f4d65e 0 10px,#e8a93a 10px 170px,#8a5a1c 170px)}
.pack-top{height:30px;border-bottom:4px dashed #000;background:repeating-linear-gradient(90deg,#8a5a1c 0 8px,#e8a93a 8px 16px)}
.pack-face{display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:18px;color:#111}
.pk1{font-size:20px;font-weight:700}.pk2{font-size:12px;margin-top:6px;background:#111;color:#f4d65e;padding:3px 6px}.pk3{font-size:10px;margin-top:4px}
.tap{margin-top:28px;font-size:13px;animation:blink 1s steps(2) infinite}
.skip{display:inline-block;background:#000;border:2px solid ${C.text};padding:10px 14px;font-size:12px}
.award{position:relative;width:250px;padding:0 0 14px;border:4px solid #000;box-shadow:8px 8px 0 #000;transform:rotate(2deg);text-align:left}
.award.data{background:linear-gradient(160deg,#f4d65e,#e8a93a 60%,#c8862a);color:#111}
.award.vote{background:linear-gradient(160deg,#cfe9ff,#7cc4ff 55%,#3f87c9);color:#0b1a2a}
.aw-top{background:#111;color:#f4d65e;padding:8px 12px;font-size:14px;font-weight:700}
.vote .aw-top{color:#cfe9ff}
.aw-num{padding:8px 12px 0;display:flex;align-items:baseline;gap:8px}.aw-num span{font-size:52px;font-weight:700;line-height:1}.aw-num small{font-size:12px}
.aw-body{display:flex;justify-content:center;padding:6px 0}
.aw-name{padding:0 12px;font-size:18px;font-weight:700}.aw-sub{padding:2px 12px;font-size:11px}
.sparks{display:none}
.pitch{position:relative;margin:14px 0 8px;height:560px;border:4px solid #000;box-shadow:6px 6px 0 #000;
 background:repeating-linear-gradient(180deg,#1b4f2d 0 56px,#1e5732 56px 112px);display:flex;flex-direction:column;justify-content:space-around;padding:8px 0}
.pitch:before{content:'';position:absolute;left:0;right:0;top:50%;border-top:3px solid rgb(255 255 255 / 35%)}
.pitch:after{content:'';position:absolute;left:50%;top:50%;width:90px;height:90px;margin:-45px;border:3px solid rgb(255 255 255 / 35%);border-radius:50%}
.line{display:flex;justify-content:space-around;position:relative;z-index:1}
.slot{display:flex;flex-direction:column;align-items:center;gap:3px;background:rgb(0 0 0 / 55%);border:3px solid #e8a93a;padding:6px 6px 5px;min-width:86px;box-shadow:3px 3px 0 #000}
.slot b{font-size:10px}.slot span{font-size:9px;color:#f4d65e}
.awards{list-style:none;margin-top:10px}.awards li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:2px solid ${C.s3}}
.awards li div{flex:1;display:flex;flex-direction:column;gap:2px}.awards b{font-size:12px}.awards .v{font-size:13px;color:${C.muted}}
.tabs{position:absolute;left:8px;right:8px;bottom:8px;height:60px;border:2px solid ${C.strong};border-radius:16px;background:${C.track};display:flex;justify-content:space-around;align-items:center;color:${C.muted};font-size:18px}
.enter{animation:pop .3s steps(4)}
@keyframes pop{from{transform:translateY(16px) scale(.96);opacity:0}}
@keyframes blink{50%{opacity:.3}}
`;

writeFileSync(
  new URL('./index.html', import.meta.url),
  `<!doctype html><meta charset="utf-8"><title>melhores-do-ano · protótipo</title><style>${css}</style>${[s1, s2, s3, s4, s5, s6, s7, s8, s9].map((s) => s()).join('')}`,
);
console.log('ok');
