"use strict";
/* =========================================================
   MAPAS
   ========================================================= */
const SOLID = new Set(["T", "t", "o", "R", "W", "D", "F", "~", "w", "B", "K", "X", "H", "L", "S", "M", "O", "#", "j", "C", "Q", "V", "N", "Y", "J"]);
function grid(w, h, ch){ return Array.from({ length: h }, () => Array(w).fill(ch)); }
function rect(m, x, y, w, h, ch){ for(let j = y; j < y + h; j++) for(let i = x; i < x + w; i++) if(m[j] && m[j][i] !== undefined) m[j][i] = ch; }
function border(m, ch, th){ const h = m.length, w = m[0].length; for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) if(i < th || j < th || i >= w - th || j >= h - th) m[j][i] = ch; }
function near(m, x, y, r, pred){ for(let j = y - r; j <= y + r; j++) for(let i = x - r; i <= x + r; i++){ const row = m[j]; if(row && row[i] !== undefined && pred(row[i])) return true; } return false; }
function scatter(m, R, ch, n, ok){ const h = m.length, w = m[0].length; let placed = 0, tries = 0; while(placed < n && tries < n * 40){ tries++; const x = 1 + Math.floor(R() * (w - 2)), y = 1 + Math.floor(R() * (h - 2)); if(ok(x, y)){ m[y][x] = ch; placed++; } } }
function house(m, x, y, w, rh, dx){ rect(m, x, y, w, rh, "R"); rect(m, x, y + rh, w, 1, "W"); m[y + rh][dx] = "D"; return { x, y, w, rh, door: dx }; }
function ring(m, R, ch, p){ const h = m.length, w = m[0].length; for(let i = 0; i < w; i++){ if(R() < p) m[1][i] = ch; if(R() < p) m[h - 2][i] = ch; } for(let j = 0; j < h; j++){ if(R() < p) m[j][1] = ch; if(R() < p) m[j][w - 2] = ch; } }
function carveTo(m, x, y, ty, ch){ while(y !== ty && m[y] && m[y][x] !== "="){ m[y][x] = ch; y += Math.sign(ty - y); } }

function drawTile(b, ch, tx, ty, R){
  const X = tx * TS, Y = ty * TS;
  const px = (a, c, cl, w = 1, h = 1) => { b.fillStyle = cl; b.fillRect(X + a, Y + c, w, h); };
  const disk = (cx, cy, r, cl) => { b.fillStyle = cl; b.beginPath(); b.arc(X + cx, Y + cy, r, 0, Math.PI * 2); b.fill(); };
  const grass = (base, d1, d2) => { px(0, 0, base, 16, 16); for(let i = 0; i < 7; i++) px(Math.floor(R() * 15), Math.floor(R() * 14), R() < .5 ? d1 : d2, 1, 2); };
  const G1 = () => grass("#4f9a3e", "#3f8a32", "#68b04f");
  const G2 = () => grass("#2f6b34", "#265a2b", "#3c7d3e");
  const plaza = () => { px(0, 0, "#9a968e", 16, 16); px(0, 0, "#7d7a73", 16, 1); px(0, 8, "#7d7a73", 16, 1); px((tx % 2) * 8, 0, "#7d7a73", 1, 8); px(((tx + 1) % 2) * 8 + 4, 8, "#7d7a73", 1, 8); px(2, 2, "#b3afa6", 3, 1); px(10, 11, "#b3afa6", 3, 1); };
  const tree = (dark) => {
    px(6, 10, "#4a2c12", 4, 6); px(7, 10, "#6b3e1f", 1, 6);
    disk(8, 7, 7.5, dark ? "#0f2612" : "#1e4a1f");
    disk(8, 7, 6.3, dark ? "#1f5223" : "#2f7a33");
    disk(6.5, 5.5, 3.2, dark ? "#2b6a2e" : "#4c9a40");
    px(5, 4, dark ? "#3c823e" : "#6cbf55", 2, 1);
  };
  switch(ch){
    case ".": G1(); break;
    case "q": { px(0, 0, "#8a8a7a", 16, 16); px(0, 0, "#6c6c60", 16, 1); px(0, 8, "#6c6c60", 16, 1); px((tx % 2) * 8, 0, "#6c6c60", 1, 8); px(((tx + 1) % 2) * 8 + 4, 8, "#6c6c60", 1, 8); if(R() < .5) px(Math.floor(R() * 12), Math.floor(R() * 12), "#5a8a40", 3, 2); if(R() < .3){ px(3, 11, "#5a5a50", 5, 1); px(7, 10, "#5a5a50", 1, 2); } break; }
    case "Q": { G1(); b.fillStyle = "rgba(0,0,0,.3)"; b.beginPath(); b.ellipse(X + 8, Y + 13, 7, 3, 0, 0, 7); b.fill(); px(3, 1, "#1a1424", 10, 14); px(4, 2, "#b8b4a8", 8, 12); px(4, 2, "#d8d4c8", 3, 12); px(10, 2, "#8a8678", 2, 12); px(2, 0, "#1a1424", 12, 3); px(3, 0, "#c8c4b8", 10, 2); px(2, 13, "#1a1424", 12, 3); px(3, 13, "#a8a498", 10, 2); if(R() < .5) px(4, 8, "#5a8a40", 3, 3); break; }
    case "V": { G1(); px(0, 3, "#1a1424", 16, 13); for(let r = 0; r < 3; r++) for(let c = 0; c < 2; c++){ const ox = c * 8 + (r % 2) * 4 - 2; px(Math.max(0, ox), 4 + r * 4, "#9a968a", 7, 3); px(Math.max(0, ox), 4 + r * 4, "#b8b4a8", 7, 1); } if(R() < .6) px(Math.floor(R() * 10), 4, "#5a8a40", 6, 2); px(0, 15, "#6c6860", 16, 1); break; }
    case ":": { px(0, 0, "#4a4038", 16, 16); for(let i = 0; i < 6; i++) px(Math.floor(R() * 15), Math.floor(R() * 15), R() < .5 ? "#5a5048" : "#3a322c", 2, 1); if(R() < .08){ px(5, 9, "#e8e0d0", 4, 1); px(6, 8, "#e8e0d0", 1, 3); } break; }
    case "#": case "j": {
      px(0, 0, "#2a2430", 16, 16); for(let i = 0; i < 5; i++){ const a = Math.floor(R() * 12), c2 = Math.floor(R() * 12); px(a, c2, "#3a3242", 4, 3); px(a, c2, "#4a4252", 4, 1); }
      const below = ty + 1 < b.__map.length && !SOLID.has(b.__map[ty + 1][tx]);
      if(below){ px(0, 12, "#1a1424", 16, 4); px(0, 11, "#5a5262", 16, 1); }
      if(ch === "j"){ px(7, 6, "#4a2e16", 2, 6); px(5, 5, "#2a2a30", 6, 2); px(6, 2, "#ff9a3c", 4, 3); px(7, 1, "#ffe066", 2, 2); }
      break;
    }
    case "n": { G2(); b.strokeStyle = "rgba(236,230,244,.32)"; b.lineWidth = .6; const cx = X + 3 + R() * 10, cy = Y + 3 + R() * 10; b.beginPath(); for(let i = 0; i < 6; i++){ const a = i / 6 * 6.283 + R() * .3; b.moveTo(cx, cy); b.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); } b.stroke(); b.beginPath(); b.arc(cx, cy, 3, 0, 7); b.arc(cx, cy, 6, 0, 7); b.stroke(); break; }
    case "N": { G2(); b.fillStyle = "rgba(0,0,0,.3)"; b.beginPath(); b.ellipse(X + 8, Y + 14, 7, 2.5, 0, 0, 7); b.fill(); disk(8, 8, 7, "#9a92aa"); disk(8, 7.5, 6, "#d8d2e4"); disk(6.5, 6, 3, "#f2eef8"); b.strokeStyle = "rgba(90,80,110,.6)"; b.lineWidth = .6; b.beginPath(); for(let i = 0; i < 5; i++){ b.moveTo(X + 2 + i * 3, Y + 3); b.quadraticCurveTo(X + 8, Y + 9, X + 14 - i * 3, Y + 14); } b.stroke(); if(R() < .4){ px(9, 9, "#3a2e42", 2, 3); px(9, 8, "#c0392b"); } break; }
    case "v": { px(0, 0, "#2a2232", 16, 16); for(let i = 0; i < 6; i++) px(Math.floor(R() * 15), Math.floor(R() * 15), R() < .5 ? "#352c3e" : "#221a28", 2, 1); if(R() < .35){ b.strokeStyle = "rgba(230,224,240,.22)"; b.lineWidth = .6; b.beginPath(); b.moveTo(X, Y + R() * 16); b.quadraticCurveTo(X + 8, Y + 8, X + 16, Y + R() * 16); b.stroke(); } if(R() < .05){ px(5, 9, "#e8e0d0", 4, 1); px(6, 8, "#e8e0d0", 1, 3); } break; }
    case "Y": case "J": {
      px(0, 0, "#1e1626", 16, 16); for(let i = 0; i < 5; i++){ const a = Math.floor(R() * 12), c2 = Math.floor(R() * 12); px(a, c2, "#2c2236", 4, 3); px(a, c2, "#3a2e46", 4, 1); }
      const below = ty + 1 < b.__map.length && !SOLID.has(b.__map[ty + 1][tx]);
      if(below){ px(0, 12, "#0e0a14", 16, 4); px(0, 11, "#4a3e58", 16, 1); b.fillStyle = "rgba(236,230,244,.35)"; for(let i = 0; i < 3; i++){ const x0 = X + 2 + Math.floor(R() * 12); b.beginPath(); b.moveTo(x0 - 3, Y + 11); b.quadraticCurveTo(x0, Y + 16 + R() * 4, x0 + 3, Y + 11); b.fill(); } }
      if(ch === "J"){ px(7, 6, "#4a2e16", 2, 6); px(5, 5, "#2a2a30", 6, 2); px(6, 2, "#b48aff", 4, 3); px(7, 1, "#e6d0ff", 2, 2); }
      break;
    }
    case "C": { G2(); px(0, 0, "#3a3242", 16, 16); for(let i = 0; i < 4; i++) px(Math.floor(R() * 12), Math.floor(R() * 12), "#4a4252", 4, 3); px(0, 13, "#2f6b34", 16, 3); px(Math.floor(R() * 10), 12, "#3c7d3e", 4, 2); break; }
    case "c": { px(0, 0, "#0d0a14", 16, 16); px(0, 14, "#1a1424", 16, 2); px(0, 0, "#2a2430", 16, 2); break; }
    case ",": G1(); for(let i = 0; i < 3; i++){ const fx = 2 + Math.floor(R() * 12), fy = 2 + Math.floor(R() * 12), fc = ["#ffffff", "#ffe066", "#ff8fb0", "#a0c4ff"][Math.floor(R() * 4)]; px(fx, fy - 1, fc); px(fx - 1, fy, fc); px(fx + 1, fy, fc); px(fx, fy + 1, fc); px(fx, fy, "#f2c230"); } break;
    case "g": G2(); break;
    case "=": px(0, 0, "#c29a62", 16, 16); for(let i = 0; i < 8; i++) px(Math.floor(R() * 15), Math.floor(R() * 15), R() < .5 ? "#a8824e" : "#d4ae78", 2, 1); break;
    case "P": plaza(); break;
    case "~": px(0, 0, "#2f6fb5", 16, 16); for(let i = 0; i < 3; i++) px(Math.floor(R() * 10), Math.floor(R() * 14) + 1, "#5b97d6", 4, 1); break;
    case "T": case "t": {
      ch === "T" ? G1() : G2();
      b.fillStyle = "rgba(0,0,0,.28)"; b.beginPath(); b.ellipse(X + 8, Y + 14.5, 7, 2.5, 0, 0, Math.PI * 2); b.fill();
      px(6, 8, "#2e1a0a", 4, 8); px(7, 8, "#6b3e1f", 2, 8); px(7, 9, "#8a5a2b", 1, 5); px(5, 14, "#4a2c12", 2, 2); px(9, 14, "#4a2c12", 2, 2);
      break;
    }
    case "K": (b.__forest ? G2 : G1)(); b.fillStyle = "rgba(0,0,0,.25)"; b.beginPath(); b.ellipse(X + 8, Y + 14.5, 6, 2, 0, 0, 7); b.fill();
      px(3, 3, "#1a1424", 10, 12); px(4, 3, "#9a6634", 8, 12); px(5, 3, "#b07a3e", 2, 12); px(3, 6, "#4d515c", 10, 1); px(3, 11, "#4d515c", 10, 1); px(4, 2, "#1a1424", 8, 2); px(5, 2, "#6b4426", 6, 1); break;
    case "X": (b.__forest ? G2 : G1)(); px(2, 3, "#1a1424", 12, 12); px(3, 4, "#b07a3e", 10, 10); px(3, 4, "#d09a58", 10, 1); px(3, 8, "#7a5028", 10, 1); for(let i = 0; i < 9; i++) px(4 + i, 5 + Math.floor(i * .9), "#7a5028"); px(3, 13, "#5a3618", 10, 1); break;
    case "H": (b.__forest ? G2 : G1)(); px(1, 5, "#1a1424", 14, 10); px(2, 6, "#e0bd5a", 12, 8); px(2, 6, "#f2d77a", 12, 2); for(let i = 0; i < 9; i++) px(2 + Math.floor(R() * 11), 8 + Math.floor(R() * 5), "#c9a040", 2, 1); px(5, 6, "#8a5a2b", 1, 8); px(10, 6, "#8a5a2b", 1, 8); break;
    case "L": (b.__forest ? G2 : G1)(); px(6, 14, "rgba(0,0,0,.3)", 5, 2); px(7, 4, "#2a2a30", 2, 11); px(5, 13, "#2a2a30", 6, 2); px(4, 0, "#2a2a30", 8, 1); px(5, 1, "#2a2a30", 6, 5); px(6, 2, "#ffd27a", 4, 3); px(7, 2, "#fff2c0", 2, 1); break;
    case "S": (b.__forest ? G2 : G1)(); px(7, 6, "#4a2c12", 2, 10); px(1, 2, "#1a1424", 14, 6); px(2, 3, "#a5703a", 12, 4); px(2, 3, "#c99050", 12, 1); px(9, 4, "#1a1424", 3, 2); px(4, 5, "#1a1424", 6, 1); px(11, 3, "#1a1424", 1, 4); break;
    case "M": G1(); px(0, 6, "#1a1424", 16, 9); px(1, 7, "#8a5a2b", 14, 3); px(1, 10, "#5a3618", 14, 4); px(2, 14, "#3a2210", 2, 2); px(12, 14, "#3a2210", 2, 2);
      [[2, 5, "#e74c3c"], [4, 5, "#e74c3c"], [3, 4, "#ff6b5a"], [8, 4, "#3498db"], [9, 3, "#cde"], [11, 5, "#f2c230"], [12, 4, "#7cc35a"], [13, 5, "#e67e22"]].forEach(([a, c2, cl]) => px(a, c2, cl, 2, 2)); break;
    case "O": G2(); px(1, 7, "#1a1424", 14, 7); px(2, 8, "#6b4426", 12, 5); px(2, 9, "#7a5232", 12, 1); px(12, 8, "#c99a60", 2, 5); px(13, 9, "#8a5a2b", 1, 3); px(4, 7, "#3c7d3e", 5, 1); px(8, 12, "#3c7d3e", 3, 1); break;
    case "u": G2(); [[4, 6], [11, 10]].forEach(([a, c2]) => { px(a, c2 + 2, "#e8e0d0", 2, 3); px(a - 1, c2, "#1a1424", 4, 3); px(a - 1, c2, "#c0392b", 4, 2); px(a, c2, "#fff", 1, 1); }); break;
    case "o": (b.__forest ? G2 : G1)(); b.fillStyle = "#4d515c"; b.beginPath(); b.ellipse(X + 8, Y + 10, 6.5, 5, 0, 0, Math.PI * 2); b.fill(); b.fillStyle = "#8a8f99"; b.beginPath(); b.ellipse(X + 8, Y + 9.5, 5.5, 4, 0, 0, Math.PI * 2); b.fill(); px(5, 7, "#b8bcc6", 3, 1); break;
    case "B": (b.__forest ? G2 : G1)(); disk(8, 9, 6.5, "#163a18"); disk(8, 9, 5.3, "#2f7a33"); px(5, 6, "#4c9a40", 3, 2); px(10, 10, "#e74c3c"); px(6, 11, "#e74c3c"); break;
    case "R": px(0, 0, "#a33a2a", 16, 16); for(let y = 3; y < 16; y += 4) px(0, y, "#7a2a1f", 16, 1); for(let y = 0; y < 16; y += 4) for(let x0 = (y / 4 % 2) * 4; x0 < 16; x0 += 8) px(x0, y, "#7a2a1f", 1, 3); px(0, 0, "#c85a40", 16, 1); break;
    case "W": px(0, 0, "#dcc69e", 16, 16); px(0, 0, "#6b4a2a", 16, 2); px(0, 15, "#6b4a2a", 16, 1); if(tx % 3 === 1){ px(4, 4, "#6b4a2a", 8, 8); px(5, 5, "#3b5b8a", 6, 6); px(5, 5, "#6a8fc4", 2, 2); px(8, 5, "#6b4a2a", 1, 6); } break;
    case "D": px(0, 0, "#dcc69e", 16, 16); px(0, 0, "#6b4a2a", 16, 2); px(3, 3, "#3a2010", 10, 13); px(4, 4, "#6b3e1f", 8, 12); px(8, 4, "#4a2c12", 1, 12); px(10, 10, "#f2c230"); break;
    case "F": G1(); px(1, 4, "#5a3618", 3, 11); px(12, 4, "#5a3618", 3, 11); px(0, 6, "#a5703a", 16, 2); px(0, 11, "#a5703a", 16, 2); px(2, 5, "#8a5a2b", 1, 9); px(13, 5, "#8a5a2b", 1, 9); break;
    case "w": plaza(); disk(8, 8, 7.5, "#5a5a5a"); disk(8, 8, 6.5, "#8a8a8a"); disk(8, 8, 4.2, "#1e4f8a"); disk(7, 7, 1.5, "#5b97d6"); break;
    default: G1();
  }
}

function buildBg(A){
  const c = document.createElement("canvas"); c.width = A.w * TS; c.height = A.h * TS;
  const b = c.getContext("2d"); b.__forest = A.dark; b.__map = A.map;
  const R = mulberry32(A.seed + 999);
  A.trees = []; A.water = []; A.lamps = []; A.tufts = [[], []]; A.wins = []; A.chimneys = [];
  for(let y = 0; y < A.h; y++) for(let x = 0; x < A.w; x++){
    const ch = A.map[y][x];
    drawTile(b, ch, x, y, R);
    if(ch === "T" || ch === "t") A.trees.push({ x: x * TS, y: y * TS, img: CANOPY[ch === "t" ? "dark" : "light"][Math.floor(R() * 3)], ph: R() * 6 });
    else if(ch === "~") A.water.push({ x: x * TS, y: y * TS, h: Math.floor(R() * 97) });
    else if(ch === "L") A.lamps.push({ x: x * TS + 8, y: y * TS + 3 });
    else if(ch === "j") A.lamps.push({ x: x * TS + 8, y: y * TS + 3, small: true });
    else if(ch === "J") A.lamps.push({ x: x * TS + 8, y: y * TS + 3, small: true, col: "180,140,255" });
    else if((ch === "." || ch === "," || ch === "g" || ch === "n") && R() < (A.dark ? .2 : .32)) A.tufts[R() < .5 ? 0 : 1].push({ x: x * TS + 2 + Math.floor(R() * 12), y: y * TS + 4 + Math.floor(R() * 9), ph: R() * 6 });
  }
  for(const h of A.houses || []) drawHouse(b, h, R, A);
  A.tuftCol = A.dark ? ["#3c7d3e", "#24572a"] : ["#74bd58", "#3c8a30"];
  return c;
}
function drawHouse(b, h, R, A){
  const X = h.x * TS, Y = h.y * TS, Wd = h.w * TS, RH = h.rh * TS, WY = Y + RH;
  const px = (x, y, cl, w = 1, hh = 1) => { b.fillStyle = cl; b.fillRect(x, y, w, hh); };
  // parede em enxaimel (madeira + reboco) com base de pedra
  px(X, WY, "#eadcbc", Wd, TS);
  for(let k = 0; k < h.w * 6; k++) px(X + Math.floor(R() * Wd), WY + 2 + Math.floor(R() * 9), "#d9c8a4", 2, 1);
  px(X, WY + 12, "#8d8a84", Wd, 4); px(X, WY + 12, "#6f6c66", Wd, 1);
  for(let i = 0, r = 0; i < Wd; i += 5, r++) px(X + i, WY + 13 + (r % 2), "#6f6c66", 1, 3 - (r % 2));
  px(X, WY, "#4a2e16", Wd, 2); px(X, WY + 11, "#4a2e16", Wd, 1);
  for(let i = 0; i <= h.w; i++) px(Math.min(X + i * TS, X + Wd - 2), WY, "#4a2e16", 2, 12);
  for(let i = 0; i < h.w; i++){
    const tx = h.x + i; if(tx === h.door || h.win.includes(tx)) continue;
    for(let k = 0; k < 9; k++){ px(X + i * TS + 2 + Math.floor(k * 1.3), WY + 2 + k, "#5a3a1e", 2, 1); px(X + i * TS + 12 - Math.floor(k * 1.3), WY + 2 + k, "#5a3a1e", 2, 1); }
  }
  // janelas com venezianas e floreira
  for(const tx of h.win){
    const wx = tx * TS;
    px(wx + 3, WY + 2, "#4a2e16", 10, 9); px(wx + 4, WY + 3, "#30486e", 8, 7); px(wx + 5, WY + 4, "#7aa0d4", 2, 2);
    px(wx + 8, WY + 3, "#4a2e16", 1, 7); px(wx + 4, WY + 6, "#4a2e16", 8, 1);
    px(wx + 1, WY + 2, h.shut, 2, 9); px(wx + 13, WY + 2, h.shut, 2, 9); px(wx + 1, WY + 6, "rgba(0,0,0,.3)", 2, 1); px(wx + 13, WY + 6, "rgba(0,0,0,.3)", 2, 1);
    px(wx + 3, WY + 10, "#6b3e1f", 10, 2); px(wx + 4, WY + 9, "#3f8f3a", 8, 1);
    px(wx + 4, WY + 8, "#ff6b8a"); px(wx + 7, WY + 8, "#ffe066"); px(wx + 10, WY + 8, "#ff6b8a"); px(wx + 12, WY + 9, "#a0c4ff");
    A.wins.push({ x: wx + 8, y: WY + 6 });
  }
  // porta em arco + lanterna
  const dx = h.door * TS;
  px(dx + 3, WY + 3, "#2a160a", 10, 13); px(dx + 5, WY + 2, "#2a160a", 6, 1); px(dx + 4, WY + 4, "#7a4a22", 8, 12); px(dx + 6, WY + 3, "#7a4a22", 4, 1);
  px(dx + 6, WY + 4, "#5a3618", 1, 12); px(dx + 9, WY + 4, "#5a3618", 1, 12);
  px(dx + 4, WY + 6, "#2a2a30", 4, 1); px(dx + 4, WY + 12, "#2a2a30", 4, 1); px(dx + 10, WY + 9, "#f2c230", 1, 2);
  px(dx + 14, WY + 3, "#2a2a30", 3, 5); px(dx + 15, WY + 4, "#ffd27a", 1, 3); A.lamps.push({ x: dx + 15.5, y: WY + 5.5, small: true });
  if(h.awning){ for(let i = 0; i < Wd + 2; i++){ const col = Math.floor(i / 4) % 2 ? "#f4f4f4" : "#c0392b"; px(X - 1 + i, WY + 1, col, 1, (i % 4 === 1 || i % 4 === 2) ? 6 : 5); } px(X - 1, WY + 1, "rgba(0,0,0,.25)", Wd + 2, 1); }
  if(h.sign){
    const sx = (h.door - 1) * TS + 3, sy = WY + 2;
    px(sx, sy, "#2a2a30", 11, 1); px(sx + 2, sy, "#2a2a30", 1, 3); px(sx + 8, sy, "#2a2a30", 1, 3);
    px(sx, sy + 3, "#1a1424", 11, 8); px(sx + 1, sy + 4, "#b07a3e", 9, 6);
    if(h.sign === "loja"){ px(sx + 3, sy + 5, "#f2c230", 5, 4); px(sx + 4, sy + 6, "#c99a10", 3, 2); }
    else if(h.sign === "taverna"){ px(sx + 3, sy + 5, "#e8c25a", 4, 4); px(sx + 3, sy + 4, "#f4f4f4", 4, 1); px(sx + 7, sy + 6, "#e8c25a", 1, 2); }
    else { px(sx + 4, sy + 4, "#2f7a33", 3, 6); px(sx + 2, sy + 6, "#2f7a33", 7, 2); px(sx + 5, sy + 5, "#7cc35a", 1, 4); }
  }
  // telhado: palha, telha ou ardósia
  const rx = X - 2, rw = Wd + 4, ry = Y - 3, rh = RH + 4;
  const P = { thatch: ["#c9a25a", "#8f6c30", "#e6c47c"], tile: ["#b04a32", "#7a2e1f", "#d06a4a"], slate: ["#56637d", "#3a4458", "#7884a0"] }[h.roof];
  px(rx - 1, ry - 1, "#1a1424", rw + 2, rh + 2); px(rx, ry, P[0], rw, rh);
  if(h.roof === "thatch"){
    for(let y = ry + 5, r = 0; y < ry + rh - 2; y += 4, r++) for(let x = rx; x < rx + rw; x += 2) px(x, y + ((x / 2 + r) % 2), P[1], 2, 1);
    for(let k = 0; k < rw * rh / 12; k++) px(rx + Math.floor(R() * rw), ry + 4 + Math.floor(R() * (rh - 6)), R() < .5 ? P[2] : P[1], 1, 2);
    for(let x = rx; x < rx + rw; x += 3) px(x, ry + rh - 3, P[1], 2, 3);
  } else if(h.roof === "tile"){
    for(let y = ry + 5, r = 0; y < ry + rh; y += 4, r++) for(let x = rx + (r % 2) * 2; x < rx + rw; x += 4){ px(x, y, P[1], 4, 1); px(x + 1, y - 2, P[2], 1, 1); px(x + 3, y - 3, P[1], 1, 3); }
  } else {
    for(let y = ry + 5, r = 0; y < ry + rh; y += 4, r++){ px(rx, y, P[1], rw, 1); px(rx, y - 3, "rgba(255,255,255,.12)", rw, 1); for(let x = rx + (r % 2) * 3; x < rx + rw; x += 6) px(x, y - 3, P[1], 1, 3); }
  }
  px(rx, ry, P[1], rw, 4); px(rx, ry, P[2], rw, 1);
  px(rx, ry, "rgba(0,0,0,.2)", 4, rh); px(rx + rw - 4, ry, "rgba(255,255,255,.1)", 4, rh);
  px(X, WY + 1, "rgba(0,0,0,.3)", Wd, 3);
  if(h.chim != null){
    const cx = X + h.chim * TS + 4;
    px(cx - 1, ry - 8, "#1a1424", 9, 12); px(cx, ry - 7, "#8d8a84", 7, 11); px(cx, ry - 7, "#a8a49c", 7, 1);
    px(cx, ry - 4, "#6f6c66", 3, 1); px(cx + 4, ry - 1, "#6f6c66", 3, 1); px(cx - 1, ry - 9, "#5a5650", 9, 2);
    A.chimneys.push({ x: cx + 3.5, y: ry - 10 });
  }
}

function makeAreas(){
  const AREAS = {};
  // ---------- VILA ----------
  {
    const R = mulberry32(7), w = 30, h = 22, m = grid(w, h, ".");
    border(m, "T", 1); ring(m, R, "T", .5);
    rect(m, 2, 10, w - 2, 2, "=");
    const houses = [
      Object.assign(house(m, 3, 2, 7, 3, 6), { win: [4, 8], roof: "thatch", shut: "#3f8f3a", chim: 1 }),
      Object.assign(house(m, 20, 2, 7, 3, 23), { win: [21, 25], roof: "tile", shut: "#2e5fa8", chim: 5, sign: "loja", awning: true }),
      Object.assign(house(m, 3, 14, 7, 2, 6), { win: [4, 8], roof: "slate", shut: "#7a3fa8", chim: 5, sign: "cura" }),
      Object.assign(house(m, 20, 14, 6, 2, 22), { win: [24], roof: "thatch", shut: "#c0392b", chim: 4, sign: "taverna" }),
      Object.assign(house(m, 12, 2, 5, 2, 14), { win: [13, 16], roof: "tile", shut: "#8a5a2b", chim: 3 })
    ];
    rect(m, 14, 5, 1, 2, "=");
    rect(m, 6, 6, 1, 4, "="); rect(m, 23, 6, 1, 4, "=");
    rect(m, 11, 12, 1, 6, "="); rect(m, 6, 17, 6, 1, "=");
    rect(m, 18, 12, 1, 6, "="); rect(m, 18, 17, 5, 1, "=");
    rect(m, 12, 7, 7, 7, "P"); m[9][15] = "w";
    rect(m, 13, 19, 4, 1, "F");
    m[6][19] = "K"; m[7][19] = "X"; m[6][25] = "M"; m[6][26] = "M"; m[6][21] = "K";
    m[16][26] = "H"; m[17][26] = "H"; m[16][27] = "H";
    m[8][11] = "L"; m[9][19] = "L"; m[17][5] = "L"; m[13][19] = "L";
    m[12][26] = "S";
    scatter(m, R, ",", 45, (x, y) => m[y][x] === ".");
    scatter(m, R, "T", 8, (x, y) => m[y][x] === "." && !near(m, x, y, 1, c => c !== "." && c !== "," && c !== "T"));
    rect(m, 27, 3, 1, 7, ".");
    AREAS.vila = {
      id: "vila", name: "Vila de Pedraverde", w, h, map: m, seed: 7, dark: false, music: "vila", houses,
      exits: [{ x: 29, y: 10, w: 1, h: 2, to: "campos", sx: 1.6, sy: 15 }],
      // Rotinas: [de, até, x, y, modo]. Lojas comuns têm turnos de 8 h; a taverna funciona 24 h (Brom de dia, Nina de madrugada).
      npcs: [
        { id: "doran", name: "Mestre Doran", spr: "doran", sch: [[6, 19, 15.5, 12.5], [19, 23, 20.6, 18.6], [23, 6, 6.5, 6.4, "home"]] },
        { id: "bento", name: "Bento, o Mercador", spr: "bento", sch: [[8, 16, 24.5, 7.6], [16, 22, 24.4, 18.6], [22, 8, 23.5, 6.4, "home"]] },
        { id: "pip", name: "Pip, o Aprendiz", spr: "pip", sch: [[8, 16, 13.5, 11.4, "wander"], [16, 24, 24.5, 7.6], [0, 8, 23.5, 6.4, "home"]], knock: "none" },
        { id: "lia", name: "Curandeira Lia", spr: "lia", sch: [[6, 22, 8.5, 18.5], [22, 6, 6.5, 17.4, "home"]] },
        { id: "vil1", name: "Aldeã Marta", spr: "vil1", sch: [[7, 12, 14.4, 9.6], [12, 18, 13.5, 11.5, "wander"], [18, 21, 21.8, 19.3], [21, 7, 14.5, 5.4, "home"]], knock: "none" },
        { id: "vil2", name: "Fazendeiro Juca", spr: "vil2", sch: [[6, 18, 25.5, 18.6, "wander"], [18, 22, 23.4, 19.3], [22, 6, 14.5, 5.4, "home"]], knock: "none" },
        { id: "gorim", name: "Gorim, o Ferreiro", spr: "gorim", sch: [[8, 16, 5.6, 9.4], [16, 21, 22.6, 19.9], [21, 8, 5.6, 9.4, "away"]] },
        { id: "teo", name: "Teo", spr: "teo", sc: .8, sch: [[7, 19, 26.5, 18.4, "wander"], [19, 7, 14.5, 5.4, "home"]], req: () => !!G.story.teo, knock: "none" },
        { id: "tavo", name: "Tavo, o Soldado", spr: "tavo", sch: [[0, 24, 24.4, 17.6]], req: () => qState("nina3") === "done" },
        { id: "brom", name: "Brom, o Taverneiro", spr: "brom", sch: [[10, 2, 22.5, 17.5], [2, 10, 22.5, 17.5, "away"]] },
        { id: "nina", name: "Nina da Taverna", spr: "nina", sch: [[2, 10, 22.5, 17.5], [10, 2, 22.5, 17.5, "away"]] }
      ],
      runes: [{ id: "r_vila", x: 12.5, y: 8.3, name: "Praça de Pedraverde" }],
      chests: [{ id: "v1", x: 27, y: 3, gold: 20, item: "pocao", q: 1 }],
      enemies: [], fixed: [["boneco", 17.5, 8.6]],
      start: { x: 6.5, y: 7.2 }
    };
  }
  // ---------- CAMPOS ----------
  {
    const R = mulberry32(21), w = 40, h = 30, m = grid(w, h, ".");
    border(m, "T", 1); ring(m, R, "T", .5);
    let py = 14;
    for(let x = 0; x < w; x++){
      const taper = Math.min(1, x / 6, (w - 1 - x) / 6);
      const y = 14 + Math.round(Math.sin(x / 4.5) * 3 * taper);
      rect(m, x, Math.min(py, y), 1, Math.abs(y - py) + 2, "="); py = y;
    }
    rect(m, 6, 20, 7, 4, "~"); m[20][6] = m[20][12] = m[23][6] = m[23][12] = ".";
    rect(m, 29, 4, 4, 3, "~"); m[4][29] = m[6][32] = ".";
    m[12][3] = "S"; m[18][4] = "H"; m[18][5] = "H"; m[17][4] = "H";
    rect(m, 14, 22, 5, 1, "F");
    const clear = [[4, 4], [35, 26]];
    const okT = (x, y) => m[y][x] === "." && !near(m, x, y, 1, c => c === "=") && !clear.some(([cx, cy]) => Math.abs(cx - x) <= 1 && Math.abs(cy - y) <= 1);
    scatter(m, R, "T", 60, okT); scatter(m, R, "o", 16, okT); scatter(m, R, ",", 50, (x, y) => m[y][x] === ".");
    for(const [cx, cy] of clear){ rect(m, cx - 1, cy - 1, 3, 3, "."); carveTo(m, cx, cy + 2, 14, "."); }
    rect(m, 36, 11, 3, 3, ".");
    // caminho ao norte: Ruínas de Aldor
    rect(m, 19, 0, 2, 2, "="); carveTo(m, 19, 2, 14, "="); carveTo(m, 20, 2, 14, "=");
    rect(m, 1, 26, 2, 2, ".");
    rect(m, 5, 4, 8, 6, ".");                                        // Cratera das Cinzas (evento)
    AREAS.campos = {
      id: "campos", name: "Campos do Leste", w, h, map: m, seed: 21, dark: false, music: "campos", lv: [1, 4],
      exits: [
        { x: 0, y: 14, w: 1, h: 2, to: "vila", sx: 28.4, sy: 11 },
        { x: 39, y: 14, w: 1, h: 2, to: "floresta", sx: 1.6, sy: 17, cond: () => G.story.stage >= 3, npc: "portao", back: -1 },
        { x: 19, y: 0, w: 2, h: 1, to: "ruinas", sx: 20.5, sy: 27.4, cond: () => aldorOpen(), msg: "Um portão de pedra antigo com três fechaduras rúnicas e um símbolo em forma de medalhão no meio. Está selado.", backY: 1 },
        { x: 36, y: 27, w: 2, h: 1, to: "mina", sx: 5.9, sy: 27, cond: () => !!G.story.minaOpen, msg: "Uma mina abandonada. A entrada está coberta de tábuas pregadas e há um aviso: PERIGO — DESABAMENTO.", backY: -1 }
      ],
      npcs: [
        { id: "tomas", name: "Guarda Tomás", spr: "guard", sch: [[6, 18, 37.5, 12.5], [18, 6, 37.5, 12.5, "away"]], post: "portao" },
        { id: "rui", name: "Guarda Rui (turno da noite)", spr: "guard2", sch: [[18, 6, 37.5, 12.5], [6, 18, 37.5, 12.5, "away"]], post: "portao" },
        { id: "aldric", name: "Aldric, o Eremita", spr: "aldric", sch: [[0, 24, 30.5, 24.6]], knock: "none" }
      ],
      runes: [{ id: "r_campos", x: 5.5, y: 12.4, name: "Entrada dos Campos" }],
      special: [["morcego", 3, [8, 2, 28, 26], "night"]],
      herbs: [[9.5, 4.5], [15.5, 6.5], [22.5, 4.5], [33.5, 9.5], [14.5, 25.5], [20.5, 22.5], [27.5, 26.5], [34.5, 21.5]],
      chests: [{ id: "c1", x: 4, y: 4, gold: 30, item: "eter", q: 1 }, { id: "c2", x: 35, y: 26, gold: 40, item: "pocao", q: 2 }, { id: "c3", x: 1, y: 27, gold: 70, item: "orbe", q: 1 }],
      enemies: [["slime", 9, [8, 2, 28, 26]], ["slime_ven", 2, [14, 2, 22, 26]], ["javali", 3, [12, 4, 22, 22]], ["lobo", 3, [27, 3, 10, 24]], ["lobo_alfa", 1, [28, 4, 8, 20]]]
    };
  }
  // ---------- FLORESTA SOMBRIA ----------
  {
    const R = mulberry32(33), w = 46, h = 34, m = grid(w, h, "g");
    border(m, "t", 2);
    let y = 16, py = 16;
    for(let x = 0; x <= 35; x++){
      if(x > 3 && x < 29 && R() < .35) y += R() < .5 ? -1 : 1;
      if(x >= 29) y += Math.sign(16 - y);
      y = clamp(y, 5, 26);
      rect(m, x, Math.min(py, y), 1, Math.abs(y - py) + 2, "="); py = y;
    }
    const inArena = (i, j, s = 1) => { const dx = (i - 39) / (5.5 * s), dy = (j - 17) / (8 * s); return dx * dx + dy * dy < 1; };
    for(let j = 2; j < h - 2; j++) for(let i = 30; i < w - 2; i++) if(inArena(i, j)) m[j][i] = "g";
    m[15][3] = "S";
    let cageY = 3; for(let j = 3; j < h - 3; j++) if(m[j][22] === "="){ cageY = j - 2; break; }
    const cage = { x: 22, y: Math.max(3, cageY) };
    const clear = [[6, 5], [20, 29], [27, 6], [cage.x, cage.y]];
    const okT = (x, y) => m[y][x] === "g" && !near(m, x, y, 1, c => c === "=") && !inArena(x, y, 1.25) && !clear.some(([cx, cy]) => Math.abs(cx - x) <= 1 && Math.abs(cy - y) <= 1);
    scatter(m, R, "t", 230, okT); scatter(m, R, "o", 20, okT); scatter(m, R, "B", 26, okT); scatter(m, R, "O", 10, okT);
    scatter(m, R, "u", 30, (x, y) => m[y][x] === "g");
    for(const [cx, cy] of clear){ rect(m, cx - 1, cy - 1, 3, 3, "g"); carveTo(m, cx, cy, 16, "g"); }
    rect(m, cage.x - 1, cage.y - 1, 3, 4, "g");
    // entrada da Toca dos Goblins (norte)
    rect(m, 8, 0, 4, 3, "C"); rect(m, 9, 1, 2, 2, "c"); rect(m, 9, 3, 2, 1, "g"); carveTo(m, 9, 4, 16, "g"); carveTo(m, 10, 4, 16, "g");
    // trilha ao sul: Bosque das Teias (Capítulo 2)
    rect(m, 24, 29, 2, 5, "g"); carveTo(m, 24, 29, 18, "g"); carveTo(m, 25, 29, 18, "g");
    AREAS.floresta = {
      id: "floresta", name: "Floresta Sombria", w, h, map: m, seed: 33, dark: true, music: "floresta", lv: [5, 8], boss: "grukk",
      exits: [{ x: 0, y: 16, w: 1, h: 2, to: "campos", sx: 38, sy: 15 }, { x: 9, y: 1, w: 2, h: 1, to: "toca", sx: 6, sy: 27.2 },
        { x: 24, y: 33, w: 2, h: 1, to: "teias", sx: 24.9, sy: 1.8, cond: () => teiasOpen(), msg: "Teias grossas como cordas fecham a trilha para o sul. Do outro lado, algo enorme se mexe no escuro...", backY: -1 }],
      npcs: [],
      chests: [{ id: "f1", x: 6, y: 5, gold: 50, item: "pocao_g", q: 1 }, { id: "f2", x: 20, y: 29, gold: 60, item: "eter", q: 2 }, { id: "f3", x: 27, y: 6, gold: 40, item: "@arma2", q: 1 }],
      enemies: [["slime", 2, [4, 3, 10, 28]], ["slime_ven", 2, [4, 3, 14, 28]], ["morcego", 4, [6, 3, 26, 28]], ["lobo", 4, [6, 3, 26, 28]], ["goblin", 5, [12, 3, 20, 28]], ["goblin_arq", 3, [14, 3, 18, 28]], ["goblin_bomb", 2, [16, 3, 16, 28]], ["xama", 2, [18, 3, 14, 28]]],
      special: [["lobo_sombrio", 2, [6, 3, 26, 28], "fog"]],
      runes: [{ id: "r_floresta", x: 5.5, y: 14.4, name: "Trilha da Floresta" }, { id: "r_clareira", x: 31.5, y: 14.4, name: "Clareira de Grukk" }],
      arenaX: 34 * TS, bossAt: { x: 40, y: 17 }, cage
    };
  }
  // ---------- RUÍNAS DE ALDOR ----------
  {
    const R = mulberry32(77), w = 42, h = 30, m = grid(w, h, ".");
    border(m, "T", 1); ring(m, R, "T", .6);
    rect(m, 20, 12, 2, 18, "q"); rect(m, 8, 16, 26, 2, "q");                 // avenidas de pedra
    rect(m, 14, 2, 14, 10, "q");                                               // pátio do oráculo
    for(let i = 0; i < 140; i++){ const x = 2 + Math.floor(R() * 38), y = 2 + Math.floor(R() * 26); if(m[y][x] === ".") m[y][x] = R() < .5 ? "q" : ","; }
    for(const [x, y] of [[15, 3], [26, 3], [15, 7], [26, 7], [15, 11], [26, 11], [18, 14], [23, 14], [18, 19], [23, 19], [10, 13], [31, 13], [10, 20], [31, 20]]) m[y][x] = "Q";
    const walls = [[4, 4, 6, 1], [4, 4, 1, 5], [32, 4, 6, 1], [37, 4, 1, 5], [4, 23, 7, 1], [31, 23, 7, 1], [10, 9, 1, 3], [31, 9, 1, 3], [7, 26, 1, 2], [34, 26, 1, 2]];
    for(const [x, y, ww, hh] of walls) rect(m, x, y, ww, hh, "V");
    m[4][6] = "q"; m[4][34] = "q";                                             // passagens nas muralhas
    scatter(m, R, "T", 22, (x, y) => m[y][x] === "." && !near(m, x, y, 1, c => c !== "." && c !== ","));
    scatter(m, R, "o", 10, (x, y) => m[y][x] === "." && !near(m, x, y, 1, c => c === "q"));
    rect(m, 20, 28, 2, 2, "q"); rect(m, 18, 2, 6, 3, "q");
    AREAS.ruinas = {
      id: "ruinas", name: "Ruínas de Aldor", w, h, map: m, seed: 77, dark: false, music: "ruinas", lv: [9, 12],
      exits: [{ x: 20, y: 29, w: 2, h: 1, to: "campos", sx: 19.9, sy: 2.2 }],
      npcs: [], chests: [{ id: "ru1", x: 6, y: 6, gold: 90, item: "pocao_g", q: 2 }, { id: "ru2", x: 35, y: 6, gold: 90, item: "orbe", q: 2 }],
      enemies: [["golem_pedra", 4, [6, 12, 30, 12]], ["fogo_fatuo", 4, [5, 8, 32, 16]], ["golem_pedra", 1, [16, 20, 10, 6]]],
      special: [["esqueleto", 5, [5, 12, 32, 14], "night"]],
      runes: [{ id: "r_ruinas", x: 22.5, y: 25.4, name: "Portão de Aldor" }],
      oracle: { x: 21, y: 3.4 }
    };
  }
  // ---------- TOCA DOS GOBLINS (masmorra) ----------
  {
    const w = 40, h = 30, m = grid(w, h, "#");
    rect(m, 2, 22, 8, 6, ":"); rect(m, 5, 28, 2, 2, ":");          // A: entrada
    rect(m, 10, 24, 4, 2, ":");                                       // corredor
    rect(m, 14, 20, 10, 9, ":");                                      // B: alavancas
    rect(m, 18, 14, 2, 6, ":");                                       // corredor norte
    rect(m, 13, 5, 13, 9, ":");                                       // C: arena
    rect(m, 26, 9, 3, 2, ":");                                        // corredor leste
    rect(m, 29, 4, 10, 11, ":");                                      // D: braseiros
    rect(m, 33, 15, 2, 4, ":");                                       // corredor sul
    rect(m, 27, 19, 12, 9, ":");                                      // E: salão do trono
    for(const [x, y] of [[16, 7], [22, 7], [16, 11], [22, 11], [29, 21], [36, 21], [29, 25], [36, 25], [3, 23], [8, 26]]) m[y][x] = "#";
    for(const [x, y] of [[4, 21], [8, 21], [15, 19], [22, 19], [15, 4], [23, 4], [31, 3], [36, 3], [29, 18], [37, 18], [13, 23], [24, 25]]) if(m[y][x] === "#") m[y][x] = "j";
    AREAS.toca = {
      id: "toca", name: "Toca dos Goblins", w, h, map: m, seed: 51, dark: true, indoor: true, music: "masmorra", lv: [8, 10], noRespawn: true,
      exits: [{ x: 5, y: 29, w: 2, h: 1, to: "floresta", sx: 9.9, sy: 3.8 }],
      npcs: [], chests: [{ id: "t1", x: 2, y: 27, gold: 60, item: "eter", q: 2 }],
      enemies: [["goblin", 2, [3, 22, 6, 4]], ["goblin_arq", 2, [15, 21, 8, 7]], ["morcego", 2, [15, 21, 8, 7]], ["morcego", 3, [30, 6, 8, 7]], ["goblin_bomb", 1, [30, 6, 8, 7]]]
    };
  }
  // ---------- MINA ABANDONADA (masmorra do Ato III) ----------
  {
    const w = 44, h = 30, m = grid(w, h, "#");
    rect(m, 2, 22, 9, 6, ":"); rect(m, 5, 28, 2, 2, ":");             // A: entrada
    rect(m, 11, 24, 3, 2, ":");                                        // corredor
    rect(m, 14, 19, 13, 9, ":");                                       // B: salão dos lampiões
    rect(m, 19, 14, 2, 5, ":");                                        // corredor norte
    rect(m, 13, 5, 15, 9, ":");                                        // C: galeria (emboscada)
    rect(m, 9, 8, 4, 2, ":"); rect(m, 2, 4, 7, 9, ":");                // D: sala do desabamento
    rect(m, 28, 8, 3, 2, ":");                                         // corredor leste
    rect(m, 31, 3, 11, 24, ":");                                       // E: caverna de cristal
    for(const [x, y] of [[34, 10], [38, 10], [34, 19], [38, 19], [17, 9], [23, 9], [5, 24]]) m[y][x] = "#";
    for(const [x, y] of [[3, 21], [9, 21], [15, 18], [25, 18], [14, 4], [26, 4], [32, 2], [40, 2], [30, 14], [42, 14], [30, 22], [42, 22], [2, 3], [8, 3]]) if(m[y][x] === "#") m[y][x] = "j";
    AREAS.mina = {
      id: "mina", name: "Mina Abandonada", w, h, map: m, seed: 64, dark: true, indoor: true, music: "masmorra", lv: [9, 11], noRespawn: true,
      exits: [{ x: 5, y: 29, w: 2, h: 1, to: "campos", sx: 36.9, sy: 25.6 }],
      npcs: [], chests: [{ id: "m1", x: 2, y: 27, gold: 80, item: "pocao_g", q: 2 }, { id: "m2", x: 8, y: 4, gold: 90, item: "orbe", q: 2 }],
      enemies: [["morcego", 3, [2, 22, 8, 5]], ["esqueleto", 2, [3, 22, 7, 4]], ["golem_cristal", 2, [15, 20, 11, 7]], ["fogo_fatuo", 2, [15, 20, 11, 7]], ["esqueleto", 2, [3, 5, 5, 7]], ["golem_cristal", 1, [3, 5, 5, 7]]]
    };
  }
  // ---------- BOSQUE DAS TEIAS (Capítulo 2) ----------
  {
    const R = mulberry32(41), w = 48, h = 36, m = grid(w, h, "g");
    border(m, "t", 1); ring(m, R, "t", .6);
    // trilha sinuosa: entrada (norte) → clareira do Kharrak (sudeste)
    let x = 24, y = 0;
    const step = (tx, ty) => { while(x !== tx || y !== ty){ rect(m, x, y, 2, 2, "n"); if(x !== tx && (y === ty || R() < .5)) x += Math.sign(tx - x); else y += Math.sign(ty - y); } };
    step(24, 6); step(14, 12); step(18, 20); step(30, 22); step(36, 26); step(38, 33); rect(m, 38, 33, 2, 3, "n");
    const inArena = (i, j) => { const dx = (i - 38.5) / 7, dy = (j - 27.5) / 5; return dx * dx + dy * dy < 1; };
    for(let j = 2; j < h - 1; j++) for(let i = 2; i < w - 2; i++) if(inArena(i, j)) m[j][i] = R() < .5 ? "n" : "g";
    rect(m, 20, 2, 10, 5, "g");                                         // acampamento da Mirela
    const clear = [[8, 10], [40, 9], [12, 27], [6, 18], [30, 16], [22, 30], [44, 20]];
    const ok = (i, j) => m[j][i] === "g" && !near(m, i, j, 1, c => c === "n") && !inArena(i, j) && !clear.some(([cx, cy]) => Math.abs(cx - i) <= 2 && Math.abs(cy - j) <= 2) && !(i >= 19 && i <= 30 && j <= 7);
    scatter(m, R, "t", 200, ok); scatter(m, R, "N", 45, ok); scatter(m, R, "o", 10, ok);
    scatter(m, R, "n", 70, (i, j) => m[j][i] === "g");
    for(const [cx, cy] of clear){ rect(m, cx - 1, cy - 1, 3, 3, "n"); }
    // trilhas até os casulos e teares
    for(const [cx, cy] of clear){ let yy = cy, xx = cx; for(let k = 0; k < 40; k++){ const tgt = [[24, 6], [14, 12], [18, 20], [30, 22], [36, 26]].reduce((a, b) => Math.hypot(b[0] - cx, b[1] - cy) < Math.hypot(a[0] - cx, a[1] - cy) ? b : a); if(xx === tgt[0] && yy === tgt[1]) break; if(xx !== tgt[0]) xx += Math.sign(tgt[0] - xx); else yy += Math.sign(tgt[1] - yy); if(SOLID.has(m[yy][xx])) m[yy][xx] = "g"; } }
    rect(m, 24, 0, 2, 3, "n");
    AREAS.teias = {
      id: "teias", name: "Bosque das Teias", w, h, map: m, seed: 41, dark: true, music: "floresta", lv: [12, 15], webs: true,
      exits: [{ x: 24, y: 0, w: 2, h: 1, to: "floresta", sx: 24.9, sy: 31.4 },
        { x: 38, y: 35, w: 2, h: 1, to: "ninho", sx: 22.4, sy: 33.2, backY: -1, msg: "",
          cond(){ const st = G.story; if(!st.kharrakDead){ this.msg = "A entrada do Ninho está coberta por uma carapaça enorme... Alguma coisa vive aqui na frente."; return false; }
            if(!st.vesperDead && !count("manto_seda")){ this.msg = "As teias da entrada grudam na sua pele e puxam você para trás. A Mirela falou de um Manto de Seda..."; return false; }
            if(G.P.lvl < 15){ this.msg = `⛔ O ar do Ninho pesa como chumbo. Nível 15 necessário (você: ${G.P.lvl}).`; G.story.gate = 15; return false; }
            return true; } }],
      npcs: [
        { id: "mirela", name: "Mirela, a Caçadora", spr: "mirela", sch: [[0, 24, 26.5, 4.2]], knock: "none" },
        { id: "davi", name: "Davi", spr: "davi", sch: [[0, 24, 22.5, 4.6]], knock: "none", req: () => !!(G.story.c2 && G.story.c2.davi) },
        { id: "teresa", name: "Mercadora Teresa", spr: "teresa", sch: [[0, 24, 20.6, 5.6]], knock: "none", req: () => !!(G.story.c2 && G.story.c2.cas && G.story.c2.cas[1]) },
        { id: "olavo", name: "Mercador Olavo", spr: "olavo", sch: [[0, 24, 28.6, 5.9]], knock: "none", req: () => !!(G.story.c2 && G.story.c2.cas && G.story.c2.cas[0]) }
      ],
      runes: [{ id: "r_teias", x: 21.5, y: 3.2, name: "Acampamento da Mirela" }],
      chests: [{ id: "te1", x: 44, y: 20, gold: 140, item: "pocao_g", q: 3 }, { id: "te2", x: 3, y: 31, gold: 160, item: "orbe", q: 2 }],
      enemies: [["aranha", 4, [4, 6, 18, 14]], ["aranha", 3, [26, 8, 18, 14]], ["aranha_cuspe", 2, [6, 14, 16, 12]], ["aranha_cuspe", 2, [26, 12, 16, 10]], ["besouro", 2, [8, 22, 20, 10]], ["besouro", 1, [30, 10, 12, 8]], ["casulo_ovos", 3, [4, 20, 14, 12]], ["casulo_ovos", 3, [28, 8, 14, 12]], ["mariposa", 2, [10, 8, 28, 20]]],
      special: [["mariposa", 3, [6, 6, 36, 24], "night"]],
      arena: { x: 38.5, y: 27.5 }
    };
  }
  // ---------- NINHO DA RAINHA (masmorra do Capítulo 2) ----------
  {
    const w = 44, h = 36, m = grid(w, h, "Y");
    rect(m, 18, 28, 9, 6, "v"); rect(m, 21, 34, 3, 2, "v");          // A: entrada
    rect(m, 21, 23, 3, 5, "v");                                        // corredor
    rect(m, 12, 15, 21, 8, "v");                                       // B: galeria dos ovos
    rect(m, 7, 18, 5, 2, "v"); rect(m, 2, 13, 5, 11, "v");             // C: câmara oeste
    rect(m, 33, 18, 4, 2, "v"); rect(m, 37, 12, 5, 12, "v");           // D: câmara leste
    rect(m, 21, 12, 3, 3, "v");                                        // corredor norte
    rect(m, 9, 1, 27, 11, "v");                                        // E: trono de seda
    rect(m, 27, 30, 6, 2, "v"); rect(m, 33, 27, 8, 6, "v");            // F: câmara secreta (atrás do Véu Menor)
    for(const [x, y] of [[16, 18], [28, 18], [22, 20], [14, 5], [30, 5], [14, 9], [30, 9], [4, 17], [39, 16]]) m[y][x] = "Y";
    for(const [x, y] of [[17, 27], [27, 27], [11, 14], [33, 14], [8, 0], [16, 0], [28, 0], [36, 0], [1, 12], [6, 12], [36, 11], [42, 11], [20, 22], [24, 22]]) if(m[y] && m[y][x] === "Y") m[y][x] = "J";
    AREAS.ninho = {
      id: "ninho", name: "Ninho da Rainha", w, h, map: m, seed: 88, dark: true, indoor: true, music: "masmorra", lv: [14, 16], noRespawn: true, nest: true,
      exits: [{ x: 21, y: 35, w: 3, h: 1, to: "teias", sx: 38.9, sy: 33.2 }],
      npcs: [], chests: [{ id: "ni1", x: 3, y: 14, gold: 180, item: "orbe", q: 3 }, { id: "ni2", x: 40, y: 13, gold: 200, item: "pocao_g", q: 3 }, { id: "ni3", x: 39, y: 28, gold: 420, item: "orbe_chefe", q: 1 }],
      enemies: [["aranha", 2, [19, 28, 7, 4]], ["casulo_ovos", 1, [19, 28, 7, 3]], ["aranha_cuspe", 2, [13, 15, 19, 7]], ["aranha", 2, [13, 15, 19, 7]], ["casulo_ovos", 2, [13, 16, 19, 6]], ["mariposa", 1, [13, 15, 19, 7]], ["aranha_sombria", 2, [2, 14, 4, 9]], ["aranha_sombria", 1, [37, 13, 4, 10]], ["besouro", 1, [37, 13, 4, 10]]],
      sticky: [[20, 30, 1.4], [25, 31, 1.2], [22, 25, 1.1], [15, 17, 1.5], [26, 19, 1.4], [19, 21, 1.2], [31, 16, 1.2], [9, 19, 1], [34, 19, 1], [22.5, 13, 1.1]],
      throne: { x: 22.5, y: 2.8 }, veil: [[29, 30], [29, 31]]
    };
  }
  // ---------- TORRE DOS DESAFIOS (andares sem fim) ----------
  {
    const w = 26, h = 19, m = grid(w, h, "#");
    rect(m, 2, 3, 22, 14, ":");                                       // salão
    rect(m, 11, 1, 4, 2, ":");                                        // escada (norte)
    rect(m, 11, 17, 4, 1, ":");                                       // portal de saída (sul)
    for(const [x, y] of [[7, 7], [18, 7], [7, 12], [18, 12]]) m[y][x] = "#";   // pilares
    for(const [x, y] of [[4, 2], [9, 2], [16, 2], [21, 2], [1, 7], [1, 12], [24, 7], [24, 12]]) m[y][x] = "j";
    AREAS.torre = {
      id: "torre", name: "Torre dos Desafios", w, h, map: m, seed: 93, dark: true, indoor: true, music: "masmorra", noRespawn: true,
      exits: [], npcs: [], chests: [], enemies: []
    };
  }
  // o chão das Pedras Rúnicas e dos lugares onde os NPCs ficam precisa estar livre
  for(const k in AREAS) for(const n of AREAS[k].npcs) for(const s of n.sch || []){ const row = AREAS[k].map[Math.floor(s[3])], i = Math.floor(s[2]); if(row && SOLID.has(row[i]) && !"RWD".includes(row[i])) row[i] = AREAS[k].dark ? "g" : "."; }
  for(const k in AREAS) for(const c of AREAS[k].chests || []){ const row = AREAS[k].map[c.y]; if(row && SOLID.has(row[c.x])) row[c.x] = AREAS[k].dark ? (k === "toca" || k === "mina" ? ":" : k === "ninho" ? "v" : "g") : "."; }
  for(const k in AREAS) for(const [hx, hy] of AREAS[k].herbs || []){ const row = AREAS[k].map[Math.floor(hy)], i = Math.floor(hx); if(row && SOLID.has(row[i])) row[i] = "."; }
  for(const k in AREAS) for(const r of AREAS[k].runes || []){ const tx = Math.floor(r.x), ty = Math.floor(r.y), fl = AREAS[k].dark ? "g" : "."; for(let j = ty - 1; j <= ty + 1; j++) for(let i = tx - 1; i <= tx + 1; i++){ const row = AREAS[k].map[j]; if(row && SOLID.has(row[i]) && !"RWD".includes(row[i])) row[i] = fl; } }
  for(let j = 6; j <= 9; j++) for(let i = 2; i <= 5; i++) if(AREAS.vila.map[j][i] !== "=") AREAS.vila.map[j][i] = ".";
  for(let j = 19; j <= 23; j++) for(let i = 32; i <= 37; i++) if(AREAS.campos.map[j] && SOLID.has(AREAS.campos.map[j][i])) AREAS.campos.map[j][i] = ".";
  for(const k in MAIN_SPOTS) for(const [sx, sy] of MAIN_SPOTS[k]){ const A = AREAS[k]; if(!A) continue; const fl = k === "mina" ? ":" : k === "ninho" ? "v" : A.dark ? "g" : "."; for(let j = Math.floor(sy) - 1; j <= Math.floor(sy); j++){ const row = A.map[j], i = Math.floor(sx); if(row && SOLID.has(row[i]) && !"RWD".includes(row[i]) && j > 0 && j < A.h - 1) row[i] = fl; } }
  for(const k in AREAS) AREAS[k].bg = buildBg(AREAS[k]);
  return AREAS;
}
