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
  spider: [
    "................",
    "................",
    ".....kkkkkk.....",
    "....kXxxxxXk....",
    "...kXxxzzxxXk...",
    ".k.kxxzzzzxxk.k.",
    "k.kkXxxzzxxXkk.k",
    "..k.kXxxxxXk.k..",
    "kk..kkXXXXkk..kk",
    "..kkk.kxxk.kkk..",
    ".k..kkxrrxkk..k.",
    "k..k.kxxxxk.k..k",
    "..k..kXyyXk..k..",
    ".k....kykyk...k.",
    "................",
    "................"
  ],
  spider2: [
    "................",
    "................",
    ".....kkkkkk.....",
    "....kXxxxxXk....",
    "k..kXxxzzxxXk..k",
    ".k.kxxzzzzxxk.k.",
    "..kkXxxzzxxXkk..",
    ".k..kXxxxxXk..k.",
    "k.kkkkXXXXkkkk.k",
    "...k..kxxk..k...",
    "..k.kkxrrxkk.k..",
    ".k...kxxxxk...k.",
    "k.k..kXyyXk..k.k",
    "...k..kykyk.k...",
    "................",
    "................"
  ],
  beetle: [
    "................",
    "................",
    "................",
    ".....kkkkkk.....",
    "...kkXxxxxXkk...",
    "..kXxxwxxxxxXk..",
    ".kkxxwxxkxxxxkk.",
    "k.kxxxxxkxxxxk.k",
    ".kkXxxxxkxxxxkk.",
    "k.kXxxxxkxxxXk.k",
    ".kkkXXxxkxXXkkk.",
    "...kkkXXkXXkkk..",
    "....kXrXXrXk....",
    "...kyk.kk.kyk...",
    "...kk......kk...",
    "................"
  ],
  moth: [
    "................",
    "................",
    "......k..k......",
    ".......kk.......",
    "..kkk..kk..kkk..",
    ".kPPPk.kk.kPPPk.",
    "kPPzPPkyykPPzPPk",
    "kPzzzPkyykPzzzPk",
    "kPPzPPkyykPPzPPk",
    ".kPPPPkyykPPPPk.",
    "..kPPkkyykkPPk..",
    "..kPpPkyykPpPk..",
    "...kPk.kk.kPk...",
    "....k......k....",
    "................",
    "................"
  ],
  eggsac: [
    "................",
    "................",
    "................",
    "................",
    "......kkkk......",
    "....kkwwwwkk....",
    "...kwwzwwwzwk...",
    "..kwwwwwwwwwwk..",
    "..kwzwwwwzwwwk..",
    "..kwwwwwzwwwwk..",
    "..kwwzwwwwwzwk..",
    "...kwwwwwwwwk...",
    "....kkwwwwkk....",
    "..k...kkkk...k..",
    "...k..k..k..k...",
    "................"
  ],
  ember: [
    "................",
    "................",
    "................",
    "................",
    ".......k........",
    "......kyk.......",
    ".....kyyk.k.....",
    "....kyoyykyk....",
    "....koooyyyk....",
    "...kooeoeooyk...",
    "...koooooooyk...",
    "...krooooooyk...",
    "....krrooork....",
    ".....krrrrk.....",
    "......kkkk......",
    "................"
  ],
  pwolf: [
    "................",
    "................",
    "................",
    ".........k...k..",
    "........kXk.kXk.",
    "........kXxkxXxk",
    ".......kxxxxxxxk",
    ".......kxxwexxzk",
    ".kk....kxxxxzzzn",
    "kwwk...kxxxkzzk.",
    "kxxk..kkxzzxkk..",
    ".kxXkkXXXxzzzk..",
    "..kxXXXxxxxzzk..",
    "..kxxzzzzzxzk...",
    "..kxXk...kXxk...",
    "..kzk.....kzk..."
  ],
  pdragon: [
    "................",
    "...........k.k..",
    "..kk......khkhk.",
    "..kmk....krrrrrk",
    "..kmmk...krwerrk",
    "..kmRmk..krrrrnk",
    "...kmRmkkRrrrrok",
    "....kmRkkRrkkkk.",
    "...kkRrrrRrk....",
    "..kRrrryyyrrk...",
    "kkRrrryyyyrk....",
    "kRkrrryyyrrk....",
    ".k.kRrrrrRrk....",
    "...kRrkkkRrk....",
    "...kok...kok....",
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

/* Gráficos "Detalhados" (padrão): cada sprite ganha volume (luz de cima, sombra embaixo)
   e é redesenhado em resolução dobrada com Scale2x, que suaviza diagonais sem perder o estilo pixel art.
   "Clássico" mantém os sprites originais 16×16. */
/* No modo Detalhado, personagens e monstros são desenhados 12% maiores que os blocos do cenário, para destacar. */
const GFX_HD = (() => { try{ return (JSON.parse(localStorage.getItem("eldoria_settings") || "{}").gfx || "hd") === "hd"; }catch(e){ return true; } })();
const CHAR_K = GFX_HD ? 1.12 : 1;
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
  return GFX_HD ? enhanceSprite(c, rows, white) : c;
}
function enhanceSprite(c, rows, white){
  const w = c.width, h = c.height, src = c.getContext("2d").getImageData(0, 0, w, h).data;
  const px = new Uint32Array(w * h), dv = new DataView(src.buffer);
  for(let i = 0; i < w * h; i++) px[i] = dv.getUint32(i * 4);
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? 0 : px[j * w + i];
  const luma = v => ((v >>> 24) * 3 + ((v >>> 16) & 255) * 6 + ((v >>> 8) & 255)) / 10;
  const isK = (i, j) => rows ? (rows[j] || "")[i] === "k" : (at(i, j) & 255) > 0 && luma(at(i, j)) < 34;
  const isLine = (i, j) => !at(i, j) || isK(i, j);
  // 1) volume com luz "de verdade": realce quente vindo de cima, sombra fria embaixo (não mexe no contorno)
  if(!white){
    const out = px.slice();
    const mix = (v, R, Gc, B, k) => { const r = v >>> 24, g = (v >>> 16) & 255, b = (v >>> 8) & 255, a = v & 255; const f = (q, to) => Math.round(q + (to - q) * k); return ((f(r, R) << 24) | (f(g, Gc) << 16) | (f(b, B) << 8) | a) >>> 0; };
    for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){
      const v = at(i, j); if(!v || (v & 255) < 200 || isK(i, j)) continue;
      const up = isLine(i, j - 1), left = isLine(i - 1, j), down = isLine(i, j + 1), right = isLine(i + 1, j), down2 = isLine(i, j + 2);
      let o = v;
      if(up && !down) o = mix(v, 255, 244, 214, .34);
      else if(left && !right) o = mix(v, 255, 240, 205, .16);
      else if(down && !up) o = mix(v, 34, 26, 74, .36);
      else if(right && !left) o = mix(v, 34, 26, 74, .18);
      else if(down2) o = mix(v, 34, 26, 74, .1);           // sombra suave perto da base
      out[j * w + i] = o;
    }
    px.set(out);
  }
  return scale2x(px, w, h);
}
/* Scale2x: dobra a resolução suavizando as diagonais (mantém o estilo pixel art) */
function scale2x(px, w, h){
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? px[Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))] : px[j * w + i];
  const W2 = w * 2, H2 = h * 2, o = new Uint32Array(W2 * H2);
  for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){
    const P = px[j * w + i], A = j > 0 ? px[(j - 1) * w + i] : 0, B = i < w - 1 ? px[j * w + i + 1] : 0, C = i > 0 ? px[j * w + i - 1] : 0, D = j < h - 1 ? px[(j + 1) * w + i] : 0;
    let e0 = P, e1 = P, e2 = P, e3 = P;
    if(C !== B && A !== D){ e0 = C === A ? C : P; e1 = A === B ? B : P; e2 = C === D ? C : P; e3 = D === B ? B : P; }
    const k = j * 2 * W2 + i * 2; o[k] = e0; o[k + 1] = e1; o[k + W2] = e2; o[k + W2 + 1] = e3;
  }
  const c2 = document.createElement("canvas"); c2.width = W2; c2.height = H2;
  const x2 = c2.getContext("2d"), id = x2.createImageData(W2, H2), dv2 = new DataView(id.data.buffer);
  for(let i = 0; i < W2 * H2; i++) dv2.setUint32(i * 4, o[i]);
  x2.putImageData(id, 0, 0);
  return c2;
}
function canvasPx(c){ const w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data, dv = new DataView(d.buffer), px = new Uint32Array(w * h); for(let i = 0; i < w * h; i++) px[i] = dv.getUint32(i * 4); return px; }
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
  SPR[name] = { img: frames[0], white: whites[0], frames, whites, w: 16, h: rows.length, rows };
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
if(GFX_HD) for(const k in CANOPY) CANOPY[k] = CANOPY[k].map(c => { const e = enhanceSprite(c, null, false); e.__hd = true; return e; });
const FOGIMG = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(220,230,235,1)"); g.addColorStop(1, "rgba(220,230,235,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
/* Capítulo 2: aranhas, besouros, mariposas e o evento das cinzas */
function regAlt(name, alt, over){ const S = SPR[name], f = makeSprite(SPRDEF[alt], over), w = makeSprite(SPRDEF[alt], over, true); S.frames = [S.frames[0], f, S.frames[0]]; S.whites = [S.whites[0], w, S.whites[0]]; }
reg("spider", "spider", { x: "#4a3a52", X: "#2a1e32", z: "#c0392b", r: "#ff3030", y: "#e8e0d0" });
reg("spiderS", "spider", { x: "#6a5a72", X: "#3a2e42", z: "#9a8aa2", r: "#ff5050", y: "#e8e0d0" });
reg("spiderC", "spider", { x: "#7a8a3a", X: "#3e4a1a", z: "#e0e070", r: "#ffe066", y: "#d8f0a0" });
reg("spiderD", "spider", { x: "#2a1838", X: "#140a1e", z: "#8a5ac0", r: "#c9a0ff", y: "#b090e0" });
reg("queen", "spider", { x: "#cfc8e4", X: "#6a6088", z: "#7a5ac0", r: "#ff4060", y: "#f4f0ff" });
for(const [k, o] of [["spider", { x: "#4a3a52", X: "#2a1e32", z: "#c0392b", r: "#ff3030", y: "#e8e0d0" }], ["spiderS", { x: "#6a5a72", X: "#3a2e42", z: "#9a8aa2", r: "#ff5050", y: "#e8e0d0" }], ["spiderC", { x: "#7a8a3a", X: "#3e4a1a", z: "#e0e070", r: "#ffe066", y: "#d8f0a0" }], ["spiderD", { x: "#2a1838", X: "#140a1e", z: "#8a5ac0", r: "#c9a0ff", y: "#b090e0" }], ["queen", { x: "#cfc8e4", X: "#6a6088", z: "#7a5ac0", r: "#ff4060", y: "#f4f0ff" }]]) regAlt(k, "spider2", o);
reg("spiderV", "spider", { x: "#e8ecf6", X: "#8a90a8", z: "#3a2a4a", r: "#ff2040", y: "#ffffff" }); regAlt("spiderV", "spider2", { x: "#e8ecf6", X: "#8a90a8", z: "#3a2a4a", r: "#ff2040", y: "#ffffff" });
reg("beetle", "beetle", { x: "#3a5a6a", X: "#1e3240", w: "#9ad0e0", r: "#ff5a3a", y: "#e8dcc0" });
reg("beetleK", "beetle", { x: "#6a7a8a", X: "#2e3640", w: "#e0eef8", r: "#ffb52e", y: "#f4e8c8" });
reg("moth", "moth", { P: "#b0a0d0", p: "#7a6aa0", z: "#ffe066", y: "#5a4a3a" });
reg("eggsac", "eggsac", { w: "#ece6f4", z: "#e8c0d0" });
reg("ember", "ember", { y: "#ffe066", o: "#ff9a3c", r: "#c0392b", e: "#5a1a0a" });
reg("herald", "warrior", { m: "#3a3238", M: "#1e1a20", r: "#b8461a", R: "#5a1e08", s: "#2a2428", S: "#1a1418", e: "#ffb52e", n: "#5a2a1a", y: "#ffe066", b: "#2a2428", N: "#1a1418", o: "#ff9a3c" }, { 0: "..o..kkkkkk..o..", 1: "...okmmmmmmko..." }, 13);
reg("mirela", "archer", { d: "#3a2a1a", G: "#6a4a2a", h: "#c0782a", n: "#3a2210", N: "#2a1810", l: "#8a5a2b", y: "#c0c0c8" }, null, 13);
reg("teresa", "villager", { h: "#6a3a2a", c: "#a04a6a", n: "#5a2a3a", b: "#4a3a4a" }, null, 12);
reg("olavo", "villager", { h: "#8a8a8a", c: "#6a7a3a", n: "#4a3a1a", b: "#3a3a2a" }, null, 12);
reg("davi", "villager", { h: "#c0782a", c: "#5a7a9a", n: "#3a2a1a", b: "#3a3a4a" }, null, 12);
reg("vesperH", "villager", { h: "#e8e8f8", c: "#cfd8f0", n: "#8a9ac8", b: "#aab4dc", s: "#f4e0d0", S: "#d8c0b0" }, { 2: "...khhhhhhhhk...", 10: "...kkccccccckk.." }, 12);
reg("chest", "chest"); reg("chestOpen", "chestOpen"); reg("dummy", "dummy");
/* Pets: lobinho e dragãozinho desenhados de lado, com olho brilhante, focinho e barriga clara */
reg("petwolf", "pwolf", { x: "#b88a5a", X: "#7a5434", z: "#f6e6c8", w: "#ffffff", e: "#1a1424", n: "#2a1a14" }, null, 14);
reg("petwolf1", "pwolf", { x: "#9a8270", X: "#5e4a3e", z: "#eee6da", w: "#ffffff", e: "#1a1424", n: "#2a1a14" }, null, 14);
reg("petwolf2", "pwolf", { x: "#a8acb8", X: "#5a5e6e", z: "#f4f6fc", w: "#ffffff", e: "#2ab8e0", n: "#1a1a24" }, null, 14);
reg("owl", "owl", { x: "#8a6a4a", z: "#e8d8b8", o: "#f2a030", y: "#ffe066" });
reg("owl2", "owl", { x: "#e8e8f0", z: "#ffffff", o: "#c0c0d0", y: "#7df9ff" });
reg("dragon", "pdragon", { r: "#d64838", R: "#8c2428", y: "#f6c85a", m: "#f08c50", h: "#f0e6c8", o: "#f0e6c8", w: "#ffffff", e: "#1a1424", n: "#5a1414" });
reg("dragon2", "pdragon", { r: "#4a3478", R: "#22164a", y: "#b07ae0", m: "#7a5ac0", h: "#e0d8f0", o: "#e0d8f0", w: "#ffffff", e: "#ff3030", n: "#1a0a2a" });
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
    case "axe":
      for(let i = 0; i < 11; i++) px(3 + i, 14 - i, K, 2, 2);
      for(let i = 0; i < 11; i++) px(4 + i, 14 - i, "#6b3e1f");
      disk(10.5, 4.5, 4.6, K); disk(10.5, 4.5, 3.7, col); x.clearRect(6, 0, 3, 3); x.clearRect(13, 7, 3, 3); px(9, 3, "rgba(255,255,255,.55)", 2, 1); px(12, 2, K, 1, 1);
      break;
    case "spear":
      for(let i = 0; i < 11; i++) px(2 + i, 14 - i, "#6b3e1f", 1, 1);
      for(let i = 0; i < 4; i++) px(11 + i, 4 - i, K, 3, 3);
      for(let i = 0; i < 4; i++) px(12 + i, 4 - i, col, 1, 1);
      px(9, 5, "#f2c230", 3, 1); px(10, 4, "#f2c230", 1, 3); px(14, 1, "#ffffff");
      break;
    case "xbow":
      px(2, 7, K, 13, 3); px(3, 8, "#6b3e1f", 11, 1); px(2, 9, K, 4, 5); px(3, 10, "#6b3e1f", 2, 3);
      for(let j = 1; j <= 15; j++){ const xx = 11 - Math.round(Math.abs(j - 8) * .35); px(xx, j, K, 2, 1); px(xx, j, col); }
      for(let j = 2; j <= 14; j++) if(j !== 8) px(8 + Math.round(Math.abs(j - 8) * .2), j, "#e8e8e8");
      px(12, 8, "#d8e0ec", 3, 1);
      break;
    case "wand":
      for(let i = 0; i < 8; i++) px(3 + i, 13 - i, K, 2, 2);
      for(let i = 0; i < 8; i++) px(4 + i, 13 - i, "#6b3e1f");
      disk(12, 4, 3, K); px(11, 1, col, 2, 7); px(9, 3, col, 7, 2); px(12, 4, "#ffffff");
      break;
    case "morb":
      disk(8, 7.5, 6.2, K); disk(8, 7.5, 5.2, col); disk(6.8, 6.4, 2.6, "rgba(255,255,255,.3)"); px(5, 4, "#ffffff", 2, 2);
      px(3, 13, K, 10, 3); px(4, 14, "#c8a040", 8, 1); px(5, 12, "#c8a040", 1, 2); px(10, 12, "#c8a040", 1, 2);
      break;
    case "shield":
      px(2, 1, K, 12, 9); px(3, 9, K, 10, 3); px(5, 12, K, 6, 2); px(7, 14, K, 2, 1);
      px(3, 2, col, 10, 7); px(4, 9, col, 8, 2); px(6, 11, col, 4, 2); px(7, 13, col, 2, 1);
      px(7, 2, "rgba(0,0,0,.25)", 2, 11); px(3, 5, "rgba(0,0,0,.25)", 10, 2); px(3, 2, "rgba(255,255,255,.4)", 4, 1); disk(8, 6, 1.6, "#f2c230");
      break;
    case "quiver":
      for(let i = 0; i < 9; i++) px(4 + i, 14 - i, K, 4, 3);
      for(let i = 0; i < 8; i++) px(5 + i, 14 - i, col, 2, 2);
      for(const [a, b] of [[11, 1], [13, 2], [9, 1]]){ px(a, b, "#e8e8e8", 1, 3); px(a, b, "#e05a4a"); }
      px(6, 10, "rgba(0,0,0,.3)", 4, 1);
      break;
    case "tome":
      px(2, 2, K, 12, 13); px(3, 3, col, 10, 11); px(3, 3, "#efe6cc", 2, 11); px(4, 3, "rgba(0,0,0,.25)", 1, 11);
      disk(9, 8, 2.6, "#f2c230"); disk(9, 8, 1.6, col); px(9, 8, "#ffffff"); px(13, 6, "#f2c230", 1, 4);
      break;
    case "medal":
      px(7, 0, "#f2c230", 2, 4); disk(8, 10, 5.5, "#f2c230"); disk(8, 10, 4.2, col); disk(8, 10, 1.8, "#111"); px(7, 9, "#ff3030", 2, 2);
      break;
  }
  return c;
}
