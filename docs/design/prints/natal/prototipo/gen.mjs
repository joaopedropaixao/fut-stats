// Protótipo da arte (Portão 1 da fatia natal): gorro de Natal sobre os mapas atuais do boneco e o tema natalino.
// Rodar: node gen.mjs → index.html (print: portao-1.png).
import { writeFileSync } from 'node:fs';
import { C, SHIRTS } from './base.mjs';
import { RED, disc, large, small } from './gen-lib.mjs';

const combos = [
  { skin: 'LIGHT', hair: 'BALD', hairColor: 'BROWN', beard: 'FULL' },
  { skin: 'FAIR', hair: 'SHORT', hairColor: 'BLOND', beard: 'NONE' },
  { skin: 'TAN', hair: 'CURLY', hairColor: 'BLACK', beard: 'MUSTACHE' },
  { skin: 'BROWN', hair: 'LONG', hairColor: 'RED', beard: 'NONE' },
  { skin: 'DARK', hair: 'AFRO', hairColor: 'BLACK', beard: 'GOATEE' },
  { skin: 'DARK', hair: 'MOHAWK', hairColor: 'GRAY', beard: 'NONE' },
];
const N = SHIRTS[0];

// Pisca-pisca: fio escuro com lâmpadas pixel (vermelho, ouro, verde, creme) alternando.
function lights(width, phase = 0) {
  const bulbs = ['#d2001f', '#e8a93a', '#22c55e', '#f3ead3'];
  let s = `<svg width="${width}" height="16" viewBox="0 0 ${width / 2} 8" shape-rendering="crispEdges"><rect x="0" y="1" width="${width / 2}" height="1" fill="#09190f"/>`;
  for (let i = 0, x = 3; x < width / 2 - 3; i++, x += 12) {
    const sag = i % 2;
    s += `<rect x="${x + 1}" y="${1 + sag}" width="1" height="2" fill="#09190f"/>`;
    s += `<rect x="${x}" y="${3 + sag}" width="3" height="3" fill="${bulbs[(i + phase) % 4]}"/>`;
  }
  return s + '</svg>';
}
// Neve: quadradinhos de 2 a 4 px espalhados (no app cai em degraus; parada com reduzir movimento).
function snow(w, h, n, seed = 7) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let out = '';
  for (let i = 0; i < n; i++) {
    const z = [2, 2, 2, 4][Math.floor(r() * 4)];
    out += `<i style="left:${Math.floor(r() * w)}px;top:${Math.floor(r() * h)}px;width:${z}px;height:${z}px;opacity:${z === 4 ? 0.9 : 0.55}"></i>`;
  }
  return `<div class="snow">${out}</div>`;
}

function phone(night) {
  const bg = night ? '#0a0f0c' : C.bg;
  const surface = night ? '#141a16' : C.surface;
  const players = [
    ['ZÉ', combos[1], 'white'],
    ['TIÃO', combos[4], 'black'],
    ['GORDO', combos[0], 'white'],
    ['BIEL', combos[2], 'black'],
  ];
  return `<div class="phone" style="background:radial-gradient(ellipse at 50% -10%, rgb(214 250 190 / 18%), transparent 60%), ${bg}">
  ${snow(390, 640, 70, night ? 3 : 7)}
  <div class="lights">${lights(390)}</div>
  <div class="hdr"><b class="px">FUT STATS</b><span class="tag">BOAS FESTAS</span></div>
  <div class="card" style="background:${surface}">
    <div class="px small">OS TIMES SAÍRAM</div>
    <div class="row" style="gap:14px;margin-top:10px">${players
      .map(([, a, t]) => disc(a, N, 3, 'A', t))
      .join('')}</div>
  </div>
  <div class="card" style="background:${surface}">
    <div class="px small">RANKING</div>
    ${players
      .map(
        ([n, a], i) =>
          `<div class="li"><span class="px">${i + 1}</span>${disc(a, SHIRTS[[1, 9, 3, 7][i]], 2, 'A')}<span class="px">${n}</span></div>`,
      )
      .join('')}
  </div>
  <div class="tabs"><span class="pill px">FEED</span><span>◻</span><span>◻</span><span>◻</span><span>◻</span></div>
</div>`;
}

let html = `<!doctype html><meta charset="utf-8"><title>Natal: protótipo</title>
<link href="https://fonts.googleapis.com/css2?family=Silkscreen&display=swap" rel="stylesheet">
<style>
body{background:${C.bg};color:${C.text};font:14px system-ui;margin:0;padding:16px;width:1240px}
h1{font-size:22px;margin:0 0 4px} h2{font-size:16px;margin:28px 0 8px;color:#f2b705;text-transform:uppercase;letter-spacing:.06em}
.note{color:${C.muted};max-width:1180px;margin:4px 0}
table{border-collapse:collapse}td,th{border:1px solid ${C.strong};padding:10px 8px;text-align:center;vertical-align:bottom}
th small{font-weight:400;color:${C.muted}}
.row{display:flex;gap:10px;align-items:flex-end;justify-content:center}
.dw{position:relative;display:inline-block;flex-shrink:0}
.disc{display:inline-flex;align-items:flex-end;justify-content:center;overflow:hidden;border-radius:50%;background:${C.strong}}
.px{font-family:Silkscreen,monospace;font-size:16px;text-transform:uppercase}
.small{font-size:16px;color:${C.muted}}
.phones{display:flex;gap:40px}
.phone{position:relative;width:390px;height:640px;overflow:hidden;border:3px solid #000;box-sizing:border-box}
.snow{position:absolute;inset:0;pointer-events:none}.snow i{position:absolute;background:#fff}
.lights{position:relative;height:16px;margin-top:8px}
.hdr{position:relative;display:flex;justify-content:space-between;align-items:center;padding:12px 16px}
.tag{font-family:Silkscreen;font-size:16px;color:#fff;background:${RED};padding:2px 6px;border:2px solid #000}
.card{position:relative;margin:12px 16px;padding:12px;border:2px solid ${C.strong}}
.li{display:flex;align-items:center;gap:12px;padding:6px 0}
.tabs{position:absolute;left:16px;right:16px;bottom:16px;height:56px;border-radius:20px;background:#143521;border:2px solid #000;box-shadow:4px 4px 0 #000;display:flex;align-items:center;justify-content:space-around;color:${C.muted}}
.pill{background:${C.text};color:#000;border-radius:14px;padding:6px 14px}
</style>
<h1>Natal: gorro de Papai Noel no bonequinho e tema natalino (protótipo para o Portão 1)</h1>
<p class="note">Mesmos mapas de pixel do app. O bonequinho aparece em três desenhos: o rosto 12×12 (avatar redondo de 32, 40 e 56 px: Elenco, Ranking, Feed, presença, times, votação), o corpo 8×12 (VS, faixa VOCÊ, card do Ranking, histórico) e o corpo grande 16×24 (editor do Perfil, figurinha, cartas do pacote, card de resultado e a imagem de compartilhar).</p>`;

html += `<h2>1. Opção A: gorro dentro do desenho (recomendada)</h2>
<p class="note">O gorro ocupa as 3 linhas de cima da cabeça: copa vermelha com sombra, faixa de pelúcia branca e pompom caído para a direita. Nada muda de tamanho nem de lugar na tela. Cabelo volumoso (cacheado, black power) escapa pelos lados da faixa; o moicano fica escondido sob o gorro.</p>
<table><tr><th></th>${combos.map((c) => `<th><small>${c.skin}/${c.hair}/${c.hairColor}<br>${c.beard}</small></th>`).join('')}</tr>
<tr><th>Hoje</th>${combos.map((a) => `<td><div class="row">${disc(a, N, 2)}${disc(a, N, 3)}${disc(a, N, 4)}${small(a, N, 3)}${large(a, N, 3)}</div></td>`).join('')}</tr>
<tr><th>Com gorro</th>${combos.map((a) => `<td><div class="row">${disc(a, N, 2, 'A')}${disc(a, N, 3, 'A')}${disc(a, N, 4, 'A')}${small(a, N, 3, 'A')}${large(a, N, 3, 'A')}</div></td>`).join('')}</tr>
</table>`;

html += `<h2>2. Opção B: gorro alto no avatar redondo</h2>
<p class="note">Só no avatar redondo: a ponta do gorro sobe e sai por cima do círculo e do anel do time. Mais "fantasia", mas encosta no que estiver em cima (lista apertada do Ranking, campo da montagem). Os corpos 8×12 e 16×24 ficam como na opção A.</p>
<table><tr>${combos.map((a, i) => `<td style="padding-top:22px"><div class="row">${disc(a, N, 2, 'B', i % 2 ? 'black' : 'white')}${disc(a, N, 3, 'B', i % 2 ? 'white' : 'black')}${disc(a, N, 4, 'B')}</div></td>`).join('')}</tr></table>`;

html += `<h2>3. Com camiseta e com a camisa do time</h2><table><tr>${[
  [combos[1], SHIRTS[1]],
  [combos[4], SHIRTS[11]],
  [combos[3], SHIRTS[6]],
  [combos[2], SHIRTS[13]],
]
  .map(
    ([a, s]) =>
      `<td><div class="row">${disc(a, s, 3, 'A')}${large(a, s, 4, 'A')}${small(a, s, 3, 'A')}</div><small>${s[1]}</small></td>`,
  )
  .join('')}</tr></table>`;

html += `<h2>4. Tema natalino (proposta, 390 px)</h2>
<p class="note">Só detalhes, sem trocar as cores do DS: pisca-pisca pixel no topo (pisca em degraus), neve pixel caindo devagar sobre o gramado (parada com "reduzir movimento"), selo "BOAS FESTAS" no cabeçalho e o gorro em todo bonequinho. Funciona nos dois fundos, Gramado e Noite. A tecla amarela e as cores de time não mudam.</p>
<div class="phones">${phone(false)}${phone(true)}</div>`;

writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('ok');
