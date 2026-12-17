// Protótipo do Papai Noel da janela de Natal, 2ª versão (pedido do dono, 17 dez 2026): anatomia limpa, mão levantada
// dando o aviso. Rodar: node gen-santa.mjs → santa.html (print: portao-santa.png).
import { writeFileSync } from 'node:fs';

const OLD = [
  '....KWWK........', '....KWWK........', '...KRRRRK.......', '..KRRRRRRK......', '.KRRRRRRRrK.....',
  '.KWWWWWWWWK.....', '.KssssssssKKKKKK', '.KsKssssKsKKsssK', '.KssssrrssKKsssK', '.KWWWWWWWWKKsssK',
  '.KWWMMMMWWKKWWWK', '.KWWWMMWWWKKRRRK', '..KWWWWWWK.KRRRK', '...KWWWWK..KRRRK', '.KRRRRWWRRRRRRK.',
  'KRRKRRRRRRRRRRRK', 'KRRKRRRRRRRRRRRK', 'KWWKRRRRRRRRRRRK', '.KKKKKKKYYKKKKK.', '..KRRRRRRRRRRK..',
  '..KWWWWWWWWWWK..', '...KRRRKKRRRK...', '...KRRRKKRRRK...', '..KKKKKKKKKKKK..',
];

// Novo: 20 x 24 (o corpo no traço 16 x 24 dos bonequinhos, 4 colunas a mais para o braço levantado).
// Cabeça como a dos bonequinhos (12 de largura), gorro com pompom, barba, boca aberta; ombros em linha; braço
// direito de 2 px sobe do ombro, dobra no cotovelo, punho branco e mão aberta (palma, dedos juntos, polegar);
// braço esquerdo relaxado com a mão na cintura; cinto com fivela no meio; botas.
const NEW_A = [
  '.....KKKKKKKWW......',
  '....KRRRRRRrWW......',
  '...KRRRRRRRRrK.KKK..',
  '...KWWWWWWWWK..KsssK',
  '...KssssssssK..KsssK',
  '...KssKssKssKKsssssK',
  '...KWssrrssWK..KsssK',
  '...KWWWWWWWWK..KWWK.',
  '...KWWMMMMWWK..KRRK.',
  '....KWWWWWWK...KRRK.',
  '.KRRRRRWWRRRRRRRRRK.',
  '.KRRRRRRRRRRRRRRRRK.',
  'KRRKRRRRRRRRRRKKKKK.',
  'KRRKRRRRRRRRRRK.....',
  'KRRKRRRRRRRRRRK.....',
  'KWWKRRRRRRRRRRK.....',
  'KssKKKKYYKKKKKK.....',
  '.KKKRRRRRRRRRRK.....',
  '...KWWWWWWWWWWK.....',
  '...KRRRRKKRRRRK.....',
  '...KRRRRKKRRRRK.....',
  '..KBBBBBKKBBBBBK....',
  '..KKKKKKKKKKKKKK....',
];
// Quadro B do aceno: a mão e o antebraço 1 coluna para a direita (a mão balança).
function shiftHand(map) {
  return map.map((row, y) => {
    if (y < 2 || y > 9) return row;
    const head = row.slice(0, 14);
    const arm = row.slice(14, 19);
    return head + '.' + arm.slice(0, 4) + (arm[4] === '.' ? '.' : arm[4]);
  });
}
const NEW_B = NEW_A.map((r, y) => {
  // linhas 2 a 9: a linha 10 (ombro e cotovelo) fica igual à do A, para não abrir um buraco entre o corpo e o braço
  if (y < 2 || y > 9) return r;
  return r.slice(0, 14) + '.' + r.slice(14, 19);
});

const PAL = { K: '#000', R: '#d2001f', r: '#8f0016', W: '#ffffff', s: '#f0c09a', M: '#8f0016', Y: '#e8a93a', B: '#4a2c17' };
function svg(map, scale) {
  const W = Math.max(...map.map((r) => r.length));
  let d = '';
  map.forEach((l, y) => [...l].forEach((c, x) => PAL[c] && (d += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[c]}"/>`)));
  return `<svg width="${W * scale}" height="${map.length * scale}" viewBox="0 0 ${W} ${map.length}" shape-rendering="crispEdges">${d}</svg>`;
}
const win = (art) => `<div class="win"><div class="x">✕</div><div class="art">${art}</div><h3 class="px">HO HO HO! O NATAL CHEGOU NO APP!</h3><p>Passei aqui pra avisar: o Fut Stats entrou no clima! Todo mundo ganhou gorro, o pacote virou presente e ainda tem figurinha de Natal pra mandar no grupo: é só ir no Perfil e tocar em "Figurinha de Natal". Ah, e quem for o próximo Perna de Pau que se prepare... Pra quem não foi bonzinho, não vai ter presente. Eu trouxe outra coisa. Feliz Natal!</p><div class="key px">BORA!</div></div>`;

const html = `<!doctype html><meta charset="utf-8"><title>Natal: Papai Noel</title>
<link href="https://fonts.googleapis.com/css2?family=Silkscreen&family=Chakra+Petch&display=swap" rel="stylesheet">
<style>body{background:#0a0f0c;color:#f3ead3;font:14px system-ui;margin:0;padding:16px;width:1180px}
h1{font-size:22px;margin:0 0 6px}h2{color:#f2b705;font-size:16px;margin:22px 0 8px;text-transform:uppercase}.note{color:#cfcab5;max-width:1100px}
.row{display:flex;gap:40px;align-items:flex-end}.cell{display:flex;flex-direction:column;gap:6px;align-items:center}
.px{font-family:Silkscreen,monospace;text-transform:uppercase}
.zoom{background:#141a16;padding:12px;border:2px solid #2e3a32}
.win{width:288px;background:#1e2520;border:3px solid #77a285;box-shadow:4px 4px 0 #000;padding:16px;position:relative;font-family:'Chakra Petch';font-size:14px;line-height:1.45}
.x{position:absolute;right:8px;top:8px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:2px solid #77a285}
.art{display:flex;justify-content:center;padding:6px 0;background:#141a16;border:2px solid #000}
h3{font-size:16px;margin:10px 0 6px;line-height:1.3}.key{background:#f2b705;color:#000;border:3px solid #000;box-shadow:0 4px 0 #000;text-align:center;padding:10px;margin-top:10px}
</style>
<h1>Papai Noel da janela de Natal: antes e depois (protótipo)</h1>
<p class="note">Mesma ideia (Papai Noel dando um aviso, mão levantada), com anatomia limpa no traço dos bonequinhos: cabeça de 12 de largura, ombros em linha, braço de 2 px que sai do ombro, dobra no cotovelo, punho branco e mão aberta (palma, dedos juntos e polegar); o outro braço relaxado com a mão na cintura; corpo simétrico, cinto com fivela no meio, botas. Aceno opcional: a mão balança entre os quadros A e B (em degraus, parado com reduzir movimento).</p>
<h2>1. Ampliado (escala 8)</h2>
<div class="row"><div class="cell zoom">${svg(OLD, 8)}<b>Antes</b></div><div class="cell zoom">${svg(NEW_A, 8)}<b>Depois, quadro A</b></div><div class="cell zoom">${svg(NEW_B, 8)}<b>Depois, quadro B (aceno)</b></div></div>
<h2>2. No tamanho real, dentro da janela (320 px de tela)</h2>
<div class="row"><div class="cell">${win(svg(OLD, 4))}<b>Antes</b></div><div class="cell">${win(svg(NEW_A, 4))}<b>Depois</b></div></div>`;
writeFileSync(new URL('./santa.html', import.meta.url), html);
console.log('ok');
