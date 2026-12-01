"use strict";
/* =========================================================
   PIXEL ART (desenhada em código)
   ========================================================= */
const PAL = {
  k:"#1a1424", s:"#f1c39a", S:"#d39a6e", h:"#6b3e1f", H:"#e8c25a", r:"#c0392b", R:"#7a1f1f",
  b:"#2e5fa8", B:"#5aa0e8", g:"#3f8f3a", G:"#7cc35a", d:"#2a5a26", w:"#f4f4f4", y:"#f2c230",
  n:"#8a5a2b", N:"#5a3618", m:"#b8c0cc", M:"#6c7480", p:"#6a32a0", P:"#b07ae0", o:"#e67e22",
  e:"#111111", l:"#a5703a", x:"#7d8290", X:"#4d515c", c:"#3f8f3a", z:"#cfcfcf"
};
const SPRDEF = {
  warrior: [
    ".....kkkkkk.....",
    "....kmmmmmmk....",
    "....kmMmmMmk....",
    "....kMMMMMMk....",
    "....ksessesk....",
    "....kssssssk....",
    ".....kSssSk.....",
    "...kkrrmmrrkk...",
    "..kmkrrmmrrkmk..",
    "..kmkrrrrrrkmk..",
    "..kskrrrrrrksk..",
    "...kknnyynnkk...",
    "....krrrrrrk....",
    "....kbbkkbbk....",
    "....kNNkkNNk....",
    "....kkkkkkkk...."
  ],
  archer: [
    ".....kkkkkk.....",
    "....kddddddk....",
    "...kdGGGGGGdk...",
    "...kdhhhhhhdk...",
    "...kdsessesdk...",
    "...kdssssssdk...",
    "....kdSssSdk....",
    "...kkGGnnGGkk...",
    "..kskGGnnGGksk..",
    "..kskGGGGGGksk..",
    "...kkGGGGGGkk...",
    "...kknnlynnkk...",
    "....kGGGGGGk....",
    "....knnkknnk....",
    "....kNNkkNNk....",
    "....kkkkkkkk...."
  ],
  mage: [
    ".......kk.......",
    "......kpPk......",
    ".....kpPppk.....",
    ".....kpppppk....",
    "....kpppppppk...",
    "..kkpyyyyyyypkk.",
    "..kpppppppppppk.",
    "....ksessesk....",
    "....kssssssk....",
    "...kkpPppPpkk...",
    "..kskpPyyPpksk..",
    "..kskpPppPpksk..",
    "...kppPppPppk...",
    "...kppppppppk...",
    "...kpppppppppk..",
    "...kkkkkkkkkkk.."
  ],
  villager: [
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khsssssshk...",
    "....ksessesk....",
    "....kssssssk....",
    ".....kSssSk.....",
    "...kkcccccckk...",
    "..kskccccccksk..",
    "..kskccccccksk..",
    "...kknnnnnnkk...",
    "....kcccccck....",
    "....kbbkkbbk....",
    "....kNNkkNNk....",
    "....kkkkkkkk....",
    "................"
  ],
  slime: [
    "................",
    "................",
    "................",
    "................",
    "................",
    "......kkkk......",
    "....kkGGGGkk....",
    "...kGGwGGGGGk...",
    "..kGGwGGGGGGGk..",
    "..kGGGGGGGGGGk..",
    "..kGGekGGekGGk..",
    "..kGGekGGekGGk..",
    "..kgGGGGGGGGgk..",
    "..kggGGGGGGggk..",
    "...kggggggggk...",
    "....kkkkkkkk...."
  ],
  wolf: [
    "................",
    "................",
    "................",
    "..........k.k...",
    ".........kxkxk..",
    "........kxxxxxk.",
    "k.......kxexxxxk",
    "kxk.....kxxxxkkk",
    ".kxkkkkkkxxxxk..",
    "..kxxxxxxxxxxk..",
    "..kxzzxxxxxxxk..",
    "..kxxxxxxxxxxk..",
    "...kxxkkkxxkxk..",
    "...kxk..kxkkxk..",
    "...kk...kk..kk..",
    "................"
  ],
  goblin: [
    "................",
    "................",
    "....k......k....",
    "...kGk.kk.kGk...",
    "...kGGkGGkGGk...",
    "....kGGGGGGk....",
    "....kGyGGyGk....",
    "....kGGGGGGk....",
    "....kGkwwkGk....",
    ".....kGGGGk.....",
    "....knnnnnnk....",
    "...kGknnnnkGk...",
    "...kGknNNnkGk...",
    "....knnnnnnk....",
    "....kGk..kGk....",
    "....kkk..kkk...."
  ],
  boar: [
    "................",
    "................",
    "................",
    "................",
    ".....k.k.k......",
    "....kNkNkNkk....",
    "...kNNNNNNNNkk..",
    "..knnNNNNNNnnnk.",
    ".knnnnnnnnnnenk.",
    ".knnnnnnnnnnnSSk",
    ".knnnnnnnnnnnSSk",
    "..knnnnnnnnnwkk.",
    "..kknnnnnnnnk...",
    "...knk..knnk....",
    "...knk...knk....",
    "...kk....kk....."
  ],
  bat: [
    "................",
    "................",
    "................",
    "................",
    "......k..k......",
    "k....kpkkpk....k",
    "kk...kppppk...kk",
    "kpk..kprrpk..kpk",
    "kppkkkppppkkkppk",
    ".kpppkpPPpkpppk.",
    ".kppppkppkppppk.",
    "..kpk.kppk.kpk..",
    "...k...kk...k...",
    "................",
    "................",
    "................"
  ],
  wisp: [
    "................",
    "................",
    "................",
    "......kkkk......",
    ".....kBBBBk.....",
    "....kBwwBBBk....",
    "...kBwwBBBBBk...",
    "...kBBBeBBeBk...",
    "...kBBBBBBBBk...",
    "....kBBBBBBk....",
    ".....kBBBBk.....",
    "......kBBk......",
    ".......kk.......",
    "................",
    "................",
    "................"
  ],
  skeleton: [
    "................",
    ".....kkkkkk.....",
    "....kwwwwwwk....",
    "....kwkwwkwk....",
    "....kwwwwwwk....",
    ".....kwkkwk.....",
    "......kwwk......",
    "...kkkwwwwkkk...",
    "..kw.kwkkwk.wk..",
    "..kw.kwwwwk.wk..",
    "..kk.kwkkwk.kk..",
    ".....kwwwwk.....",
    ".....kw..wk.....",
    ".....kw..wk.....",
    ".....kw..wk.....",
    ".....kk..kk....."
  ],
  pylon: [
    "................",
    "................",
    "................",
    "......kkkk......",
    ".....kmmmmk.....",
    ".....kmccmk.....",
    ".....kmmmmk.....",
    ".....kmccmk.....",
    ".....kmmmmk.....",
    ".....kmccmk.....",
    ".....kmmmmk.....",
    "....kmmmmmmk....",
    "....kMMMMMMk....",
    "...kMMMMMMMMk...",
    "...kMMMMMMMMk...",
    "...kkkkkkkkkk..."
  ],
  dummy: [
    "......kkkk......",
    ".....kHHHHk.....",
    "....kHHHHHHk....",
    "....kHkHHkHk....",
    "....kHHHHHHk....",
    ".....kHHHHk.....",
    "...kkkknnkkkk...",
    "..kHHHHnnHHHHk..",
    "...kkkknnkkkk...",
    ".....kHrrHk.....",
    "....kHrwwrHk....",
    "....kHrwwrHk....",
    ".....kHrrHk.....",
    "......knnk......",
    "......knnk......",
    "....kkknnkkk...."
  ],
  owl: [
    "................",
    "....kk....kk....",
    "...kxxk..kxxk...",
    "...kxxxkkxxxk...",
    "..kxwwxxxxwwxk..",
    "..kwyekxxkeywk..",
    "..kwwwxooxwwwk..",
    "..kxxxxooxxxxk..",
    "...kxzzxxzzxk...",
    "..kxzxzzzzxzxk..",
    "..kxxzzzzzzxxk..",
    "...kxxzzzzxxk...",
    "....kxxxxxxk....",
    ".....kokkok.....",
    "................",
    "................"
  ],
  dragon: [
    "................",
    "..........kk....",
    ".........krrk...",
    "...k....krrrrk..",
    "..kRk..krrerrkk.",
    "..kRRk.krrrrrrk.",
    "...kRRkkrrkkkk..",
    "...kRrrrrrk.....",
    "..kRrrryyrrk....",
    ".kRrrryyyyrrk...",
    ".krrrryyyyrrk...",
    "..krrrrrrrrk....",
    "...krrkkrrk.....",
    "...kok..kok.....",
    "................",
    "................"
  ],
  golem: [
    "................",
    ".....kkkkkk.....",
    "....kxxxxxxk....",
    "....kxcxxcxk....",
    "....kxxxxxxk....",
    "..kkkkxxxxkkkk..",
    ".kxxxkxxxxkxxxk.",
    ".kxXxkxxXxkxXxk.",
    ".kxxxkxxxxkxxxk.",
    "..kkkxxxxxxkkk..",
    "....kxxXXxxk....",
    "....kxxxxxxk....",
    "....kxxkkxxk....",
    "...kxxxkkxxxk...",
    "...kkkkkkkkkk...",
    "................"
  ],
  chest: [
    "................",
    "................",
    "................",
    "..kkkkkkkkkkkk..",
    ".knnnnnnnnnnnnk.",
    ".knllllllllllnk.",
    ".knllllllllllnk.",
    ".kkkkkkyykkkkkk.",
    ".knnnnnyynnnnnk.",
    ".knllllllllllnk.",
    ".knllllllllllnk.",
    ".knnnnnnnnnnnnk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................",
    "................"
  ],
  chestOpen: [
    "................",
    "..kkkkkkkkkkkk..",
    ".knnnnnnnnnnnnk.",
    ".knllllllllllnk.",
    ".kkkkkkkkkkkkkk.",
    ".kNNNNNNNNNNNNk.",
    ".kXXXXXXXXXXXXk.",
    ".kkkkkkkkkkkkkk.",
    ".knnnnnnnnnnnnk.",
    ".knllllllllllnk.",
    ".knllllllllllnk.",
    ".knnnnnnnnnnnnk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................",
    "................"
  ]
};

function makeSprite(rows, over, white){
  const w = 16, h = rows.length;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d");
  for(let j = 0; j < h; j++){
    const row = rows[j] || "";
    for(let i = 0; i < w; i++){
      const ch = row[i] || ".";
      if(ch === "." || ch === " ") continue;
      const col = white ? "#ffffff" : ((over && over[ch]) || PAL[ch]);
      if(!col) continue;
      x.fillStyle = col; x.fillRect(i, j, 1, 1);
    }
  }
  return c;
}
const SPR = {};
function legFrames(rows, L){
  const a = rows.slice(), b = rows.slice(), H = rows.length, E = "................";
  for(let r = L; r < H; r++){ const nx = r + 1 < H ? rows[r + 1] : E; a[r] = nx.slice(0, 8) + rows[r].slice(8); b[r] = rows[r].slice(0, 8) + nx.slice(8); }
  return [a, b];
}
function reg(name, base, over = {}, patch = null, L = 0){
  const rows = SPRDEF[base].slice();
  if(patch) for(const k in patch) rows[k] = patch[k];
  const sets = [rows]; if(L) sets.push(...legFrames(rows, L));
  const frames = sets.map(r => makeSprite(r, over)), whites = sets.map(r => makeSprite(r, over, true));
  SPR[name] = { img: frames[0], white: whites[0], frames, whites, w: 16, h: rows.length };
}
reg("warrior", "warrior", {}, null, 13); reg("archer", "archer", {}, null, 13); reg("mage", "mage", {}, null, 14);
reg("guard", "warrior", { r: "#2e5fa8", m: "#d0d6e0" }, null, 13);
reg("doran", "villager", { h: "#cfcfcf", c: "#2e4fa8", b: "#2a2a50" }, { 5: "....kwwwwwwk....", 6: ".....kwwwwk....." }, 12);
reg("bento", "villager", { h: "#5a3618", c: "#e67e22", b: "#5a3618" }, null, 12);
reg("lia", "villager", { h: "#e8c25a", c: "#f4f4f4", n: "#c0392b", b: "#b07ae0" }, null, 12);
reg("vil1", "villager", { h: "#6b3e1f", c: "#3f8f3a" }, null, 12);
reg("vil2", "villager", { h: "#1a1424", c: "#c0392b" }, null, 12);
reg("pip", "villager", { h: "#e8a040", c: "#3a7ac0", n: "#2a5a9a" }, null, 12);
reg("aldric", "villager", { h: "#ececec", c: "#5a4a7a", b: "#3a2a50" }, { 5: "....kwwwwwwk....", 6: ".....kwwwwk....." }, 12);
reg("teo", "villager", { h: "#c0782a", c: "#e0b040", n: "#5a8a3a" }, null, 12);
reg("tavo", "warrior", { r: "#7a5a2a", m: "#a8a090" }, null, 13);
reg("brom", "villager", { h: "#3a2a1a", c: "#f4f4f4", n: "#8a5a2b", b: "#5a3618", S: "#3a2a1a" }, { 6: ".....kSSSSk....." }, 12);
reg("nina", "villager", { h: "#c0392b", c: "#e8c25a", n: "#8a5a2b", b: "#6a32a0" }, null, 12);
reg("guard2", "warrior", { r: "#7a1f1f", m: "#9aa0aa", M: "#5c6470" }, null, 13);
reg("slime", "slime"); reg("wolf", "wolf", {}, null, 12); reg("goblin", "goblin", {}, null, 14);
reg("goblinA", "goblin", { n: "#c0392b", N: "#7a1f1f" }, null, 14);
reg("grukk", "goblin", { G: "#5d8a3a", n: "#7a1f1f", N: "#3a0f0f", y: "#ff3030" }, null, 14);
reg("skarn", "goblin", { G: "#4a7a5a", n: "#2a2a30", N: "#111118", y: "#ffb52e", w: "#e8e0c0" }, { 2: "...kyk.kk.kyk...", 3: "...kGkyGGykGk..." }, 14);
reg("gorim", "villager", { h: "#2a1a10", s: "#d8a070", c: "#5a3618", n: "#3a2210", b: "#2a2a30" }, { 1: "....kssssssk....", 2: "...kssssssssk..." }, 12);
/* Monstros novos (v0.7.0) */
reg("slimeG", "slime", { G: "#d8c050", g: "#a08a20", w: "#fff6b0" });
reg("slimeP", "slime", { G: "#b07ae0", g: "#6a32a0", w: "#e6d0ff", e: "#2a0a3a" });
reg("wolfA", "wolf", { x: "#5a4a48", X: "#2e2422", z: "#e8e8e8", e: "#ff3030" }, { 3: ".........k.k.k..", 4: "........kxkxkxk." }, 12);
reg("wolfS", "wolf", { x: "#2a2238", X: "#140f1e", z: "#6a32a0", e: "#c9a0ff" }, null, 12);
reg("goblinB", "goblin", { n: "#4a4a4a", N: "#2a2a2a", G: "#8ab84a" }, { 2: "....kkkkkkkk....", 3: "...kNNNNNNNNk..." }, 14);
reg("goblinX", "goblin", { n: "#6a32a0", N: "#3a1a5a", G: "#6aa84a" }, { 0: "......kyk.......", 1: ".....krykk......" }, 14);
reg("boar", "boar", { n: "#7a4a2a", N: "#4a2a14", S: "#d39a8e" }, null, 13);
reg("bat", "bat", { p: "#3a2a4a", P: "#6a5a7a", r: "#ff3030" });
reg("wisp", "wisp", { B: "#8ad8ff", w: "#ffffff", e: "#1a4a8a" });
reg("skeleton", "skeleton", { w: "#e8e0d0" }, null, 12);
reg("pylon", "pylon", { m: "#7d8290", M: "#4d515c", c: "#ffb52e" });
const SIL = {};
function silhouette(name, col = "#000"){
  const k = name + col; if(SIL[k]) return SIL[k];
  const src = SPR[name].frames, out = src.map(f => { const c = document.createElement("canvas"); c.width = f.width; c.height = f.height; const x = c.getContext("2d"); x.drawImage(f, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; });
  return SIL[k] = out;
}
/* Copas das árvores (desenhadas por cima, balançando com o vento) */
function makeCanopy(dark, v){
  const c = document.createElement("canvas"); c.width = 22; c.height = 20; const x = c.getContext("2d"); const R = mulberry32(v * 31 + (dark ? 7 : 3));
  const pal = dark ? ["#0a1c0d", "#17401b", "#205225", "#2c6a30", "#3d8240"] : ["#163a18", "#25632a", "#2f7a33", "#45983f", "#6cbf55"];
  const blob = (cx, cy, r, col) => { x.fillStyle = col; for(let j = 0; j < 20; j++) for(let i = 0; i < 22; i++) if((i + .5 - cx) ** 2 + (j + .5 - cy) ** 2 <= r * r) x.fillRect(i, j, 1, 1); };
  const lobes = [[11, 12, 8], [6, 13, 5], [16, 13, 5], [11, 7, 6], [7.5, 9, 5], [14.5, 9, 5]];
  for(const [cx, cy, r] of lobes) blob(cx, cy, r + 1, pal[0]);
  for(const [cx, cy, r] of lobes) blob(cx, cy, r, pal[1]);
  for(const [cx, cy, r] of lobes) blob(cx - 1, cy - 1.3, r * .7, pal[2]);
  blob(8, 6.5, 3, pal[3]); blob(13.5, 5.5, 2.3, pal[3]); blob(7.5, 5.5, 1.4, pal[4]);
  for(let k = 0; k < 40; k++){ const i = Math.floor(R() * 22), j = Math.floor(R() * 20); if(x.getImageData(i, j, 1, 1).data[3] > 0 && (i - 11) ** 2 + (j - 11) ** 2 < 60){ x.fillStyle = R() < .5 ? pal[1] : pal[3]; x.fillRect(i, j, 1, 1); } }
  if(!dark && v === 1){ x.fillStyle = "#e74c3c"; [[6, 12], [15, 10], [11, 15], [9, 9]].forEach(([i, j]) => x.fillRect(i, j, 1, 1)); }
  return c;
}
const CANOPY = { light: [0, 1, 2].map(v => makeCanopy(false, v)), dark: [0, 1, 2].map(v => makeCanopy(true, v)) };
const FOGIMG = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(220,230,235,1)"); g.addColorStop(1, "rgba(220,230,235,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
reg("chest", "chest"); reg("chestOpen", "chestOpen"); reg("dummy", "dummy");
reg("petwolf", "wolf", { x: "#a07a50", z: "#f3e2c0", X: "#6b4a2a" }, null, 12);
reg("petwolf2", "wolf", { x: "#7a6a62", z: "#e8e8e8", X: "#3a3030" }, null, 12);
reg("owl", "owl", { x: "#8a6a4a", z: "#e8d8b8", o: "#f2a030", y: "#ffe066" });
reg("owl2", "owl", { x: "#e8e8f0", z: "#ffffff", o: "#c0c0d0", y: "#7df9ff" });
reg("dragon", "dragon", { y: "#f2c230" });
reg("dragon2", "dragon", { r: "#3a2a6a", R: "#1a1040", y: "#b07ae0", e: "#ff3030" });
reg("golem", "golem", { x: "#8a8f99", X: "#5c6470", c: "#7df9ff" });
reg("golem2", "golem", { x: "#5a4a3a", X: "#3a2a1a", c: "#ff7a2e" });
reg("golemR", "golem", { x: "#8a8478", X: "#5a5448", c: "#7df9ff" });
reg("golemC", "golem", { x: "#8ad8ff", X: "#3a6a9a", c: "#ffffff" });
reg("crystal", "golem", { x: "#b48aff", X: "#5a3aa0", c: "#7df9ff" });
reg("guardian", "golem", { x: "#7d8290", X: "#4d515c", c: "#ffb52e" });

/* Ícones de itens */
function makeIcon(kind, col){
  const c = document.createElement("canvas"); c.width = c.height = 16;
  const x = c.getContext("2d");
  const px = (a, b, cl, w = 1, h = 1) => { x.fillStyle = cl; x.fillRect(a, b, w, h); };
  const disk = (cx, cy, r, cl) => { for(let j = 0; j < 16; j++) for(let i = 0; i < 16; i++){ if((i + .5 - cx) ** 2 + (j + .5 - cy) ** 2 <= r * r) px(i, j, cl); } };
  const K = "#1a1424";
  switch(kind){
    case "sword":
      for(let i = 0; i < 8; i++) px(6 + i, 8 - i, K, 2, 2);
      for(let i = 0; i < 8; i++) px(7 + i, 8 - i, col);
      for(let i = -2; i <= 2; i++) px(5 + i, 10 + i, "#f2c230");
      px(4, 11, "#6b3e1f"); px(3, 12, "#6b3e1f"); px(2, 13, "#f2c230", 2, 2);
      break;
    case "bow":
      for(let a = -1.25; a <= 1.25; a += 0.06){ const xx = Math.round(3 + Math.cos(a) * 8), yy = Math.round(8 + Math.sin(a) * 7); px(xx, yy, K, 2, 1); px(xx, yy, col); }
      for(let j = 2; j <= 14; j++) px(5, j, "#e8e8e8");
      for(let i = 3; i <= 13; i++) px(i, 8, "#8a5a2b"); px(13, 7, "#b8c0cc", 2, 3);
      break;
    case "staff":
      for(let i = 0; i < 9; i++) px(3 + i, 14 - i, "#6b3e1f", 2, 1);
      disk(12, 4, 3.2, K); disk(12, 4, 2.4, col); px(11, 3, "#ffffff");
      break;
    case "armor":
      px(3, 3, K, 10, 11); px(4, 4, col, 8, 9); px(2, 4, K, 3, 4); px(11, 4, K, 3, 4); px(3, 5, col, 1, 2); px(12, 5, col, 1, 2);
      px(6, 3, K, 4, 3); px(7, 6, "rgba(0,0,0,.25)", 2, 6); px(5, 5, "rgba(255,255,255,.35)", 1, 5);
      break;
    case "potion":
      px(7, 1, "#8a5a2b", 2, 2); px(6, 3, K, 4, 3); px(7, 3, "#cde", 2, 3);
      disk(8, 10, 5, K); disk(8, 10, 4, col); px(6, 8, "#ffffff", 1, 2);
      break;
    case "mat":
      disk(8, 9, 5.5, K); disk(8, 9, 4.6, col); px(6, 7, "rgba(255,255,255,.5)", 2, 1);
      break;
    case "helm":
      px(3, 3, K, 10, 11); px(4, 4, col, 8, 9); px(4, 4, "rgba(255,255,255,.35)", 8, 1); px(4, 8, K, 3, 1); px(9, 8, K, 3, 1); px(7, 7, K, 2, 6); px(7, 1, "#c0392b", 2, 3); px(3, 12, K, 10, 2);
      break;
    case "hood":
      disk(8, 8, 6.6, K); disk(8, 8, 5.6, col); px(8, 1, K, 1, 2); disk(8, 10, 3.4, "#1a1424"); px(6, 9, "#f1c39a", 4, 3); px(6, 10, "#111", 1, 1); px(9, 10, "#111", 1, 1);
      break;
    case "hat":
      for(let j = 1; j <= 10; j++){ const w = Math.max(1, Math.round(j * .9)); px(8 - Math.ceil(w / 2) - 1, j, K, w + 2, 1); px(8 - Math.ceil(w / 2), j, col, w, 1); }
      px(1, 11, K, 14, 4); px(2, 12, col, 12, 2); px(4, 10, "#f2c230", 8, 1); px(9, 3, "rgba(255,255,255,.4)", 1, 4);
      break;
    case "boots":
      for(const ox of [0, 7]){ px(1 + ox, 3, K, 6, 10); px(2 + ox, 4, col, 4, 8); px(1 + ox, 11, K, 8, 4); px(2 + ox, 12, col, 6, 2); px(2 + ox, 6, "rgba(0,0,0,.25)", 4, 1); }
      break;
    case "ring":
      disk(8, 10, 5.4, K); disk(8, 10, 4.3, col); disk(8, 10, 2.4, K); px(6, 2, K, 4, 5); px(7, 3, "#ffffff", 2, 3); px(7, 3, col, 1, 1);
      break;
    case "amulet":
      for(let i = 0; i < 6; i++){ px(3 + i, 1 + i, "#9aa3b0"); px(12 - i, 1 + i, "#9aa3b0"); }
      disk(8, 11, 4.6, K); disk(8, 11, 3.5, col); px(7, 9, "#ffffff", 1, 1);
      break;
    case "bag":
      px(5, 1, K, 6, 1); px(5, 1, K, 1, 4); px(10, 1, K, 1, 4); px(2, 4, K, 12, 11); px(3, 5, col, 10, 9); px(2, 4, K, 12, 5); px(3, 5, col, 10, 3); px(3, 8, "rgba(0,0,0,.3)", 10, 1); px(7, 7, "#f2c230", 2, 3);
      break;
    case "scroll":
      px(3, 3, K, 10, 11); px(4, 4, col, 8, 9); px(2, 2, "#c9a24a", 12, 3); px(2, 12, "#c9a24a", 12, 3); for(let j = 6; j < 11; j += 2) px(5, j, "#8a7a5a", 6, 1);
      break;
    case "egg":
      disk(8, 9, 6, K); disk(8, 9, 5, col); px(5, 6, "#ffe066", 2, 2); px(10, 10, "#ffe066", 2, 2); px(6, 12, "#ffe066", 1, 1); px(6, 5, "rgba(255,255,255,.5)", 1, 2);
      break;
    case "collar":
      disk(8, 8, 6, K); disk(8, 8, 5, col); disk(8, 8, 3, "rgba(0,0,0,0)"); x.clearRect(6, 6, 4, 4); px(5, 5, col, 1, 1); disk(8, 13, 2.6, K); disk(8, 13, 1.8, "#f2c230");
      break;
    case "treat":
      px(2, 6, K, 12, 5); px(3, 7, col, 10, 3); disk(3, 6, 2.6, K); disk(3, 10, 2.6, K); disk(13, 6, 2.6, K); disk(13, 10, 2.6, K); disk(3, 6, 1.8, col); disk(3, 10, 1.8, col); disk(13, 6, 1.8, col); disk(13, 10, 1.8, col);
      break;
    case "orb":
      disk(8, 9, 6.5, "#1a1424"); disk(8, 9, 5.5, col); disk(7, 8, 3, "rgba(255,255,255,.35)"); px(5, 5, "#ffffff", 2, 2); px(4, 14, "#1a1424", 8, 2); px(5, 14, "#6b3e1f", 6, 1);
      break;
    case "medal":
      px(7, 0, "#f2c230", 2, 4); disk(8, 10, 5.5, "#f2c230"); disk(8, 10, 4.2, col); disk(8, 10, 1.8, "#111"); px(7, 9, "#ff3030", 2, 2);
      break;
  }
  return c;
}
