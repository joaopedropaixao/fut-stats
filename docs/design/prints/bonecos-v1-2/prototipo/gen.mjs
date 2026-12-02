// Protótipo da arte (Portão 1): barba e camisetas sobre os mapas atuais do boneco.
import { writeFileSync } from "node:fs";

const C = {
  bg: "#0d2717",
  surface: "#143521",
  s3: "#1e472e",
  strong: "#77a285",
  track: "#09190f",
  text: "#f3ead3",
  muted: "#cfcab5",
  outline: "#000",
};
const SKIN = {
  LIGHT: "#fbe0cc",
  FAIR: "#f0c09a",
  TAN: "#d9a07a",
  BROWN: "#a9704c",
  DARK: "#6f4529",
};
const HAIR = {
  BLACK: ["#2a2420", "#120e0c"],
  BROWN: ["#6a3f22", "#43260f"],
  BLOND: ["#f2b705", "#c07a00"],
  RED: ["#e8501a", "#a62d0b"],
  GRAY: ["#8896a6", "#566474"],
};

const FACE_TOP = {
  BALD: [
    "............",
    "...KKKKKK...",
    "..KssssssK..",
    ".KssssssssK.",
    ".KssKssKssK.",
    ".KssssssssK.",
    "..KssssssK..",
  ],
  SHORT: [
    "............",
    "...KKKKKK...",
    "..KhhhhhhK..",
    ".KhhsssshhK.",
    ".KhsKssKshK.",
    ".KssssssssK.",
    "..KssssssK..",
  ],
  CURLY: [
    "..KK.KK.KK..",
    ".KhhKhhKhhK.",
    "KhhhhhhhhhhK",
    "KhhhsssshhhK",
    "KhhsKssKshhK",
    ".KssssssssK.",
    "..KssssssK..",
  ],
  AFRO: [
    "...KKKKKK...",
    "..KhhhhhhK..",
    ".KhhhhhhhhK.",
    "KhhhhhhhhhhK",
    "KhhsKssKshhK",
    ".KhsssssshK.",
    "..KssssssK..",
  ],
  LONG: [
    "............",
    "...KKKKKK...",
    "..KhhhhhhK..",
    ".KhhhhhhhhK.",
    ".KhsKssKshK.",
    ".KhsssssshK.",
    ".KhKssssKhK.",
  ],
  MOHAWK: [
    "....KhhK....",
    "...KshhsK...",
    "..KsshhssK..",
    ".KssshhsssK.",
    ".KssKssKssK.",
    ".KssssssssK.",
    "..KssssssK..",
  ],
};
const FACE_BOTTOM = [
  "....KKKK....",
  "..KTTssTTK..",
  ".KTTTTTTTTK.",
  "KTTTTTTTTTTK",
  "TTTTTTTTTTTT",
];
const FACE_BOTTOM_LONG = [
  ".KhhKKKKhhK.",
  "KhKTTssTTKhK",
  ".KhTTTTTThK.",
  "KTTTTTTTTTTK",
  "TTTTTTTTTTTT",
];
const SPRITE_HEAD = {
  BALD: ["..ssss..", ".ssssss.", ".sesses.", "...ss...", ".TTTTTT."],
  SHORT: ["..hhhh..", ".hssssh.", ".sesses.", "...ss...", ".TTTTTT."],
  CURLY: [".h.hh.h.", ".hhhhhh.", "hsessesh", "...ss...", ".TTTTTT."],
  AFRO: [".hhhhhh.", "hhhhhhhh", "hsessesh", "...ss...", ".TTTTTT."],
  LONG: ["..hhhh..", ".hhhhhh.", "hsessesh", "h..ss..h", "hTTTTTTh"],
  MOHAWK: ["...hh...", ".sshhss.", ".sesses.", "...ss...", ".TTTTTT."],
};
const SPRITE_BODY = [
  "sTTTTTTs",
  "sTTTTTTs",
  "..TTTT..",
  "..kkkk..",
  "..s..s..",
  "..s..s..",
  ".bb..bb.",
];
const pad = (r) => `..${r}..`;
const TORSO = [
  "......KssK......",
  "....KTTssTTK....",
  "..KKTTTTTTTTKK..",
  ".KTTTTTTTTTTTTK.",
];
const TORSO_LONG = [
  "...KhhKssKhhK...",
  "..KhhKTssTKhhK..",
  ".KhhKTTTTTTKhhK.",
  "KhhKTTTTTTTTKhhK",
];
const BELOW = [
  "KTTKTTTTTTTTKTTK",
  "KssKTTTTTTTTKssK",
  "KssKTTTTTTTTKssK",
  ".KKKTTTTTTTTKKK.",
  "...KTTTTTTTTK...",
  "...KkkkkkkkkK...",
  "...KkkkkkkkkK...",
  "...KkkkKKkkkK...",
  "...KsssKKsssK...",
  "...KsssKKsssK...",
  "...KsssKKsssK...",
  "..KbbbbKKbbbbK..",
];

const shade = (m) =>
  m.map((l, y) =>
    [...l]
      .map((c, x) =>
        c === "h" && !["h", "H"].includes(m[y + 1]?.[x]) ? "H" : c,
      )
      .join(""),
  );

// Barba em coordenadas da cabeça 12x12 (linhas 0-7). `B` = cor do cabelo, `D` = sombra. Só pinta pele (s) ou contorno do queixo (K na linha 7).
const BEARD_12 = {
  NONE: [],
  MUSTACHE: [
    [4, 5, "B"],
    [5, 5, "B"],
    [6, 5, "B"],
    [7, 5, "B"],
  ],
  GOATEE: [
    [5, 6, "B"],
    [6, 6, "B"],
    [5, 7, "D"],
    [6, 7, "D"],
  ],
  MUSTACHE_GOATEE: [
    [4, 5, "B"],
    [5, 5, "B"],
    [6, 5, "B"],
    [7, 5, "B"],
    [5, 6, "B"],
    [6, 6, "B"],
    [5, 7, "D"],
    [6, 7, "D"],
  ],
  FULL: [
    [2, 4, "B"],
    [9, 4, "B"],
    [2, 5, "B"],
    [3, 5, "B"],
    [4, 5, "B"],
    [5, 5, "B"],
    [6, 5, "B"],
    [7, 5, "B"],
    [8, 5, "B"],
    [9, 5, "B"],
    [3, 6, "B"],
    [4, 6, "B"],
    [7, 6, "B"],
    [8, 6, "B"],
    [4, 7, "D"],
    [5, 7, "D"],
    [6, 7, "D"],
    [7, 7, "D"],
  ],
};
// 8x12: só cabe uma marca; bigode e cavanhaque viram o mesmo queixo, a cheia pega as laterais.
const BEARD_8 = {
  NONE: [],
  MUSTACHE: [
    [3, 3, "B"],
    [4, 3, "B"],
  ],
  GOATEE: [
    [3, 3, "D"],
    [4, 3, "D"],
  ],
  MUSTACHE_GOATEE: [
    [3, 3, "B"],
    [4, 3, "B"],
  ],
  FULL: [
    [1, 2, "B"],
    [6, 2, "B"],
    [2, 3, "B"],
    [3, 3, "B"],
    [4, 3, "B"],
    [5, 3, "B"],
  ],
};
function applyBeard(map, cells, ox) {
  const m = map.map((l) => [...l]);
  for (const [x, y, k] of cells) {
    const c = m[y]?.[x + ox];
    if (c === "s" || c === "K" || c === "." || c === "h" || c === "H")
      m[y][x + ox] = k;
  }
  return m.map((l) => l.join(""));
}

// Camisetas: padrão por (x, y) relativo à área da camisa → índice da cor.
const PAT = {
  SOLID: () => 0,
  VSTRIPES: (x) => x % 2,
  VSTRIPES3: (x) => x % 3,
  HOOPS: (x, y) => y % 2,
  HOOPS3: (x, y) => y % 3,
  BAND: (x, y, top) => (y === top + 2 ? 1 : y === top + 3 ? 2 : 0),
  SASH: (x, y, top, w) =>
    Math.abs(x - (y - top) - Math.floor(w / 2) + 3) <=
    0.6 * Math.max(1, Math.round(w / 8))
      ? 1
      : 0,
  TRIM: (x, y, top) => (y === top ? 1 : 0),
  HALF: (x, y, top, w) => (x < w / 2 ? 0 : 1),
};
export const SHIRTS = [
  ["NEUTRAL", "Lisa (padrão de hoje)", "SOLID", null, null, "—"],
  [
    "RED_BLACK_HOOPS",
    "Listras deitadas vermelho e preto",
    "HOOPS",
    ["#c8102e", "#111111"],
    "#ffffff",
    "Flamengo, Sport, Vitória",
  ],
  [
    "BLACK_WHITE_STRIPES",
    "Listrada preto e branco",
    "VSTRIPES",
    ["#111111", "#ffffff"],
    "#111111",
    "Botafogo, Atlético-MG, Ceará",
  ],
  [
    "GREEN",
    "Verde",
    "SOLID",
    ["#0f8a43"],
    "#ffffff",
    "Palmeiras, Goiás, Chape",
  ],
  ["WHITE", "Branca", "SOLID", ["#ffffff"], "#111111", "Corinthians, Santos"],
  [
    "WHITE_RED_BLACK_BAND",
    "Branca com faixa vermelha e preta",
    "BAND",
    ["#ffffff", "#d2001f", "#111111"],
    "#ffffff",
    "São Paulo",
  ],
  [
    "BLACK_WHITE_SASH",
    "Preta com faixa diagonal branca",
    "SASH",
    ["#111111", "#ffffff"],
    "#111111",
    "Vasco",
  ],
  [
    "GRENA_GREEN_WHITE",
    "Listrada grená, verde e branco",
    "VSTRIPES3",
    ["#8a1538", "#0f8a43", "#ffffff"],
    "#ffffff",
    "Fluminense",
  ],
  [
    "BLUE_BLACK_WHITE",
    "Listrada azul, preto e branco",
    "VSTRIPES3",
    ["#0d80bf", "#111111", "#ffffff"],
    "#111111",
    "Grêmio",
  ],
  ["RED", "Vermelha", "SOLID", ["#d2001f"], "#ffffff", "Internacional"],
  ["BLUE", "Azul", "SOLID", ["#0a3fa8"], "#ffffff", "Cruzeiro"],
  [
    "YELLOW_GREEN",
    "Amarela com gola verde",
    "TRIM",
    ["#ffd400", "#009c3b"],
    "#1b3fa0",
    "Seleção",
  ],
  [
    "RED_WHITE_STRIPES",
    "Listrada vermelho e branco",
    "VSTRIPES",
    ["#d2001f", "#ffffff"],
    "#ffffff",
    "Náutico, Bangu",
  ],
  [
    "BLUE_WHITE_STRIPES",
    "Listrada azul e branco",
    "VSTRIPES",
    ["#0a3fa8", "#ffffff"],
    "#0a3fa8",
    "Paysandu, Avaí",
  ],
  [
    "RED_BLUE_WHITE_HOOPS",
    "Tricolor vermelho, azul e branco",
    "HOOPS3",
    ["#d2001f", "#0a3fa8", "#ffffff"],
    "#0a3fa8",
    "Fortaleza, Bahia",
  ],
  [
    "GREEN_WHITE_STRIPES",
    "Listrada verde e branco",
    "VSTRIPES",
    ["#0f8a43", "#ffffff"],
    "#ffffff",
    "Juventude, Coritiba",
  ],
];
function applyShirt(map, shirt) {
  if (!shirt || shirt[0] === "NEUTRAL") return map;
  const rows = map
    .map((l, y) => ({
      y,
      xs: [...l].flatMap((c, x) => (c === "T" ? [x] : [])),
    }))
    .filter((r) => r.xs.length);
  const top = rows[0].y;
  const w = map[0].length;
  return map.map((l, y) =>
    [...l]
      .map((c, x) => (c === "T" ? "123"[PAT[shirt[2]](x, y, top, w)] : c))
      .join(""),
  );
}
function palette(avatar, shirt, kind) {
  const [h, hs] = HAIR[avatar.hairColor];
  const p = {
    s: SKIN[avatar.skin],
    h,
    H: hs,
    B: h,
    D: hs,
    K: C.outline,
    e: C.outline,
  };
  if (!shirt || shirt[0] === "NEUTRAL")
    Object.assign(
      p,
      kind === "face" ? { T: C.s3 } : { T: C.muted, k: C.track, b: C.track },
    );
  else
    Object.assign(p, {
      1: shirt[3][0],
      2: shirt[3][1],
      3: shirt[3][2],
      k: shirt[4],
      b: C.track,
    });
  return p;
}
function svg(map, pal, scale) {
  const H = map.length,
    W = map[0].length;
  let d = "";
  map.forEach((l, y) =>
    [...l].forEach((c, x) => {
      if (pal[c])
        d += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`;
    }),
  );
  return `<svg width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${d}</svg>`;
}
export function face(a, shirt, scale = 3) {
  let m = [
    ...FACE_TOP[a.hair],
    ...(a.hair === "LONG" ? FACE_BOTTOM_LONG : FACE_BOTTOM),
  ];
  m = applyShirt(applyBeard(shade(m), BEARD_12[a.beard], 0), shirt);
  return `<span class="disc s${scale}">${svg(m, palette(a, shirt, "face"), scale)}</span>`;
}
export function large(a, shirt, scale = 4) {
  const long = a.hair === "LONG";
  let m = shade([
    ...FACE_TOP[a.hair].map(pad),
    pad(long ? ".KhhKKKKhhK." : "....KKKK...."),
    ...(long ? TORSO_LONG : TORSO),
    ...BELOW,
  ]);
  m = applyShirt(applyBeard(m, BEARD_12[a.beard], 2), shirt);
  return svg(m, palette(a, shirt, "body"), scale);
}
export function small(a, shirt, scale = 3) {
  let m = shade([...SPRITE_HEAD[a.hair], ...SPRITE_BODY]);
  m = applyShirt(applyBeard(m, BEARD_8[a.beard], 0), shirt);
  return svg(m, palette(a, shirt, "body"), scale);
}

const BEARDS = [
  ["NONE", "Sem barba"],
  ["MUSTACHE", "Bigode"],
  ["GOATEE", "Cavanhaque"],
  ["MUSTACHE_GOATEE", "Bigode e cavanhaque"],
  ["FULL", "Barba cheia"],
];
const N = SHIRTS[0];
const base = { skin: "TAN", hair: "SHORT", hairColor: "BLACK", beard: "NONE" };
const combos = [
  { skin: "LIGHT", hair: "BALD", hairColor: "BROWN" },
  { skin: "FAIR", hair: "SHORT", hairColor: "BLOND" },
  { skin: "TAN", hair: "CURLY", hairColor: "BLACK" },
  { skin: "BROWN", hair: "LONG", hairColor: "RED" },
  { skin: "DARK", hair: "AFRO", hairColor: "BLACK" },
  { skin: "DARK", hair: "MOHAWK", hairColor: "GRAY" },
];

let html = `<!doctype html><meta charset="utf-8"><title>Bonecos v1.2: protótipo</title><style>
body{background:${C.bg};color:${C.text};font:14px system-ui;margin:0;padding:16px;width:1180px}
h1{font-size:22px;margin:0 0 4px} h2{font-size:16px;margin:24px 0 8px;color:#f2b705;text-transform:uppercase;letter-spacing:.06em}
.grid{display:flex;flex-wrap:wrap;gap:10px}.cell{background:${C.surface};border:3px solid ${C.strong};padding:8px;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:120px}
.cell small{color:${C.muted};font-size:11px;text-align:center;max-width:150px}.row{display:flex;gap:8px;align-items:flex-end}
.disc{display:inline-flex;align-items:flex-end;justify-content:center;overflow:hidden;border-radius:50%;background:${C.strong}}
.disc.s2{width:32px;height:32px}.disc.s3{width:40px;height:40px}.disc.s4{width:56px;height:56px}
table{border-collapse:collapse}td,th{border:1px solid ${C.strong};padding:4px 8px;text-align:center}
.note{color:${C.muted};max-width:1100px}
</style><h1>Bonecos v1.2: barba/bigode e camiseta (protótipo para o Portão 1)</h1>
<p class="note">Mesmos mapas de pixel do app (rosto 12×12 nos círculos de 32/40/56 px, corpo 8×12 do VS/VOCÊ, corpo grande 16×24 da figurinha). Barba na cor do cabelo, com a sombra do cabelo na ponta.</p>`;

html += `<h2>1. Barbas (cada uma em 5 combinações de pele/cabelo)</h2><table><tr><th></th>${combos.map((c) => `<th><small>${c.skin}/${c.hair}/${c.hairColor}</small></th>`).join("")}</tr>`;
for (const [b, label] of BEARDS) {
  html += `<tr><th>${label}</th>${combos
    .map((c) => {
      const a = { ...c, beard: b };
      return `<td><div class="row">${face(a, N, 2)}${face(a, N, 3)}${face(a, N, 4)}${small(a, N, 3)}${large(a, N, 3)}</div></td>`;
    })
    .join("")}</tr>`;
}
html += `</table>`;

html += `<h2>2. Camisetas (16, só cores e padrões, sem escudo)</h2><div class="grid">`;
for (const s of SHIRTS) {
  const a = { ...base, beard: "NONE" };
  html += `<div class="cell"><div class="row">${face(a, s, 3)}${small(a, s, 3)}${large(a, s, 4)}</div><b>${s[1]}</b><small>ex.: ${s[5]}</small></div>`;
}
html += `</div>`;

html += `<h2>3. Combinações</h2><div class="grid">`;
const mix = [
  [combos[0], "FULL", 1],
  [combos[1], "MUSTACHE", 7],
  [combos[2], "GOATEE", 2],
  [combos[3], "MUSTACHE_GOATEE", 11],
  [combos[4], "FULL", 9],
  [combos[5], "MUSTACHE", 5],
  [{ skin: "FAIR", hair: "SHORT", hairColor: "BROWN" }, "FULL", 6],
  [{ skin: "TAN", hair: "AFRO", hairColor: "BROWN" }, "GOATEE", 14],
];
for (const [c, b, i] of mix) {
  const a = { ...c, beard: b };
  html += `<div class="cell"><div class="row">${face(a, SHIRTS[i], 3)}${large(a, SHIRTS[i], 4)}</div><small>${b} · ${SHIRTS[i][1]}</small></div>`;
}
html += `</div>`;
writeFileSync(new URL("./index.html", import.meta.url), html);
console.log("ok");
