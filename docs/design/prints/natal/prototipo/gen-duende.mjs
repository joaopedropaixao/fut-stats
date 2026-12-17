// Protótipo do Estraga-Natal como duende rabugento verde (pedido do dono, 16 dez 2026). Original: sem pelo, sem
// focinho, sem sorriso, sem gorro de Papai Noel. Rodar: node gen-duende.mjs → duende.html (print: portao-duende.png).
import { writeFileSync } from 'node:fs';
import {
  BELOW,
  C,
  FACE_BOTTOM,
  FACE_BOTTOM_LONG,
  FACE_TOP,
  HAIR,
  SKIN,
  SPRITE_BODY,
  SPRITE_HEAD,
  TORSO,
  TORSO_LONG,
  pad,
  shade,
  svg,
} from './base.mjs';

// Gorro murcho do app (pixel-avatar-parts.ts, SAD_12) e o do corpo 8x12.
const SAD_12 = ['...XXXXXXXX.', '..XMMMQQMmMM', '.XNNNNNNNNXM'];
const SAD_8 = ['.XMQQMMM', '.NNNNNNM'];
const HAT_PAL = { X: '#000', M: '#737a84', m: '#454a52', N: '#d8cdb0', Q: '#b07a35' };

// O duende: pele verde (com sombra), olho vermelho, sobrancelha fechada, boca emburrada e orelhas pontudas.
const GOBLIN = { s: '#5fa040', S: '#3d7a2a', e: '#ff3b3b', E: '#ff3b3b' };

function put(map, cells) {
  const m = map.map((l) => [...l]);
  for (const [x, y, c] of cells) if (m[y]?.[x] !== undefined) m[y][x] = c;
  return m.map((l) => l.join(''));
}

function overlay(map, hat, ox, crown) {
  const m = map.map((l) => [...l]);
  hat.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (y < crown) m[y][x + ox] = c;
      else if (c !== '.') m[y][x + ox] = c;
    }
  });
  return m.map((l) => l.join(''));
}

/** Cabeça 12x12 do duende (linhas 0–7), em cima do mapa do cabelo do jogador. */
function goblinHead(rows, ox = 0) {
  return put(rows, [
    // orelhas pontudas para fora e para cima, nas colunas da borda
    [0 + ox, 2, 'K'],
    [0 + ox, 3, 's'],
    [0 + ox, 4, 'S'],
    [11 + ox, 2, 'K'],
    [11 + ox, 3, 's'],
    [11 + ox, 4, 'S'],
    // sobrancelha fechada (uma barra só, mais baixa no meio)
    [3 + ox, 3, 'K'],
    [4 + ox, 3, 'K'],
    [5 + ox, 4, 'K'],
    [6 + ox, 4, 'K'],
    [7 + ox, 3, 'K'],
    [8 + ox, 3, 'K'],
    // olhos vermelhos
    [4 + ox, 4, 'e'],
    [7 + ox, 4, 'e'],
    // boca emburrada (cantos para baixo)
    [5 + ox, 6, 'K'],
    [6 + ox, 6, 'K'],
    [4 + ox, 7, 'K'],
    [7 + ox, 7, 'K'],
    // sombra embaixo das bochechas
    [2 + ox, 5, 'S'],
    [9 + ox, 5, 'S'],
  ]);
}

function pal(a, villain) {
  const [h, hs] = HAIR[a.hairColor];
  const base = {
    s: SKIN[a.skin],
    S: SKIN[a.skin],
    h,
    H: hs,
    K: C.outline,
    e: C.outline,
    T: C.muted,
    k: C.track,
    b: '#09190f',
  };
  return villain ? { ...base, ...GOBLIN, ...HAT_PAL } : { ...base, ...HAT_PAL };
}

function faceMap(a, villain) {
  let m = shade([...FACE_TOP[a.hair], ...(a.hair === 'LONG' ? FACE_BOTTOM_LONG : FACE_BOTTOM)]);
  if (villain) m = goblinHead(m);
  return overlay(m, SAD_12, 0, 2);
}

// Corpo grande: no vilão, braços cruzados no peito (postura emburrada).
const BELOW_CROSSED = [
  'KTTKTTTTTTTTKTTK',
  'KTTKKssssssKKTTK',
  'KTTKsSSSSSSsKTTK',
  '.KKKTTTTTTTTKKK.',
  ...BELOW.slice(4),
];

function bodyMap(a, villain) {
  const long = a.hair === 'LONG';
  let m = shade([
    ...FACE_TOP[a.hair].map(pad),
    pad(long ? '.KhhKKKKhhK.' : '....KKKK....'),
    ...(long ? TORSO_LONG : TORSO),
    ...(villain ? BELOW_CROSSED : BELOW),
  ]);
  if (villain) m = goblinHead(m, 2);
  return overlay(m, SAD_12, 2, 2);
}

function spriteMap(a, villain) {
  let m = shade([...SPRITE_HEAD[a.hair], ...SPRITE_BODY]);
  if (villain)
    m = put(m, [
      [0, 2, 's'],
      [7, 2, 's'],
      [0, 1, 'K'],
      [7, 1, 'K'],
      [2, 2, 'e'],
      [5, 2, 'e'],
      [3, 3, 'K'],
      [4, 3, 'K'],
    ]);
  return overlay(m, SAD_8, 0, 1);
}

const people = [
  ['Dudu (grisalho, curto)', { skin: 'LIGHT', hair: 'SHORT', hairColor: 'GRAY' }],
  ['Luquinha (cacheado preto)', { skin: 'BROWN', hair: 'CURLY', hairColor: 'BLACK' }],
  ['Tavinho (comprido ruivo)', { skin: 'FAIR', hair: 'LONG', hairColor: 'RED' }],
];

const disc = (m, p, scale) =>
  `<span class="disc" style="width:${{ 2: 32, 3: 40, 4: 56 }[scale]}px;height:${{ 2: 32, 3: 40, 4: 56 }[scale]}px">${svg(m, p, scale)}</span>`;

function resultCard(name, a, villain) {
  const p = pal(a, villain);
  return `<div class="wood"><div class="res"><div class="slot">${svg(bodyMap(a, villain), p, 2)}${villain ? '<span class="cloud">☁</span>' : ''}</div>
  <div class="txt"><b class="px flop">PERNA DE PAU</b><b class="px">${name.split(' ')[0].toUpperCase()}</b>${villain ? '<span class="seal px">ESTRAGA-NATAL</span>' : ''}<span class="px flop sm">JOGOU IGUAL PISCA-PISCA</span></div></div></div>`;
}

function packCard(a, villain) {
  const p = pal(a, villain);
  return `<div class="pack"><div class="px flop">PERNA DE PAU</div><div class="pslot">${svg(bodyMap(a, villain), p, 3)}</div>${villain ? '<span class="seal px">ESTRAGA-NATAL</span>' : ''}</div>`;
}

let html = `<!doctype html><meta charset="utf-8"><title>Natal: Estraga-Natal</title>
<link href="https://fonts.googleapis.com/css2?family=Silkscreen&display=swap" rel="stylesheet">
<style>
body{background:#0a0f0c;color:#f3ead3;font:14px system-ui;margin:0;padding:16px;width:1240px}
h1{font-size:22px;margin:0 0 6px}h2{color:#f2b705;font-size:16px;margin:22px 0 8px;text-transform:uppercase}
.note{color:#cfcab5;max-width:1180px}
table{border-collapse:collapse}td,th{border:1px solid #2e3a32;padding:10px;text-align:center;vertical-align:bottom}
.row{display:flex;gap:12px;align-items:flex-end;justify-content:center}
.disc{display:inline-flex;align-items:flex-end;justify-content:center;overflow:hidden;border-radius:50%;background:#77a285}
.px{font-family:Silkscreen,monospace;font-size:16px;text-transform:uppercase}.sm{font-size:16px}
.flop{color:#c98a4b}
.wood{width:358px;padding:12px;background:repeating-linear-gradient(90deg,#6b4423 0 18px,#7a4f29 18px 36px);box-shadow:inset 0 0 0 3px #3b2413}
.res{display:flex;gap:12px;align-items:center;background:#1e2520;padding:12px;box-shadow:inset 0 0 0 3px #8a5a2b}
.slot{position:relative;background:rgb(201 138 75 / 14%);padding:6px;box-shadow:inset 0 0 0 2px #c98a4b;line-height:0}
.cloud{position:absolute;top:-14px;left:8px;color:#9aa0a6;font-size:20px;line-height:1}
.txt{display:flex;flex-direction:column;gap:6px}
.seal{background:#3b4047;color:#f3ead3;border:2px solid #000;padding:0 6px;width:max-content}
.pack{width:240px;padding:16px;background:repeating-linear-gradient(90deg,#8a5a2b 0 24px,#9a6835 24px 48px);box-shadow:inset 0 0 0 4px #3b2413;display:flex;flex-direction:column;align-items:center;gap:10px}
.pslot{background:#f3ead3;padding:10px;line-height:0;box-shadow:inset 0 0 0 3px #000}
</style>
<h1>Estraga-Natal: o duende rabugento (protótipo, antes de implementar)</h1>
<p class="note">Pedido do dono: quem olha vê um vilão de cara, sem ler o selo. O bonequinho do Perna de Pau da rodada vira um duende nosso: pele verde, orelhas pontudas, olhos vermelhos, sobrancelha fechada, boca emburrada e, no corpo grande, braços cruzados. Fica o cabelo do jogador (para reconhecer quem é) e o gorro murcho e remendado. Sem pelo, sem focinho, sem sorriso e sem gorro vermelho. Só onde o Estraga-Natal aparece (resultado e abertura do presente); a barba sai no duende. Na tela, a nuvem é a nuvem pixel de hoje (aqui só indicada).</p>
<h2>1. Os três desenhos, antes (Perna de Pau de hoje com o gorro murcho) e depois (duende)</h2>
<table><tr><th></th>${people.map(([n]) => `<th>${n}</th>`).join('')}</tr>
${[false, true]
  .map(
    (v) =>
      `<tr><th>${v ? 'Duende' : 'Antes'}</th>${people
        .map(([, a]) => {
          const p = pal(a, v);
          return `<td><div class="row">${disc(faceMap(a, v), p, 2)}${disc(faceMap(a, v), p, 3)}${disc(faceMap(a, v), p, 4)}${svg(spriteMap(a, v), p, 3)}${svg(bodyMap(a, v), p, 2)}${svg(bodyMap(a, v), p, 3)}${svg(bodyMap(a, v), p, 4)}</div></td>`;
        })
        .join('')}</tr>`,
  )
  .join('')}
</table>
<h2>2. Na página do resultado (escala 2) e na carta da abertura (escala 3)</h2>
<table><tr><th></th>${people.map(([n]) => `<th>${n}</th>`).join('')}</tr>
<tr><th>Resultado, antes</th>${people.map(([n, a]) => `<td>${resultCard(n, a, false)}</td>`).join('')}</tr>
<tr><th>Resultado, duende</th>${people.map(([n, a]) => `<td>${resultCard(n, a, true)}</td>`).join('')}</tr>
<tr><th>Abertura, duende</th>${people.map(([, a]) => `<td><div class="row">${packCard(a, true)}</div></td>`).join('')}</tr>
</table>`;
writeFileSync(new URL('./duende.html', import.meta.url), html);
console.log('ok');
