"use strict";
/* =========================================================
   DESENHO
   ========================================================= */
const cv = $("game"), ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1, SCALE = 2;
function resize(){
  DPR = SET.eco ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + "px"; cv.style.height = H + "px";
  // zoom da câmera: quantos blocos cabem na altura da tela. A escala final em pixels do aparelho é inteira (pixel art nítida).
  const tiles = { longe: 11, normal: 9.5, perto: 8 }[(typeof SET !== "undefined" && SET.zoom) || "normal"] || 9.5;
  SCALE = Math.max(2 * DPR, Math.round(DPR * Math.min(W, H) / (TS * tiles))) / DPR;
}
function drawSpr(name, x, fy, flip, flash, sc = 1, alpha = 1, frame = 0, rot = 0, sx = 1, sy = 1){
  const s = SPR[name], f = Math.min(frame, s.frames.length - 1), img = flash ? s.whites[f] : s.frames[f], w = s.w * sc, h = s.h * sc;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x), Math.round(fy));
  if(rot) ctx.rotate(rot);
  ctx.scale(flip ? -sx : sx, sy);
  ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}
function shadow(x, y, rx){
  const s = SUN;
  if(s){ ctx.fillStyle = `rgba(20,16,40,${s.a})`; ctx.beginPath(); ctx.ellipse(x + s.dx * rx, y + .5, rx * s.len, rx * .33, 0, 0, Math.PI * 2); ctx.fill(); return; }
  ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .35, 0, 0, Math.PI * 2); ctx.fill();
}
/* ---------- Realismo (modo Detalhado) ----------
   SUN: sombras que seguem o sol (compridas de manhã e à tarde, curtas ao meio-dia), recalculadas a cada quadro. */
let SUN = null;
function updateSun(){
  SUN = null; const A = G.area;
  if(!GFX_HD || !A || A.indoor || G.scene) return;
  const h = hourNow();
  if(h < 6 || h >= 19.5){ SUN = { dx: 0, len: 1, a: A.dark ? .22 : .2 }; return; }
  const k = Math.max(-1, Math.min(1, (h - 12.75) / 6.5));
  const cl = G.wx ? Math.min(1, G.wx.cloud + G.wx.fog * .6) : 0, sk = 1 - cl * .8;   // céu fechado: sombra mais fraca e curta
  SUN = { dx: -k * 1.05 * sk, len: 1 + Math.abs(k) * .9 * sk, a: ((A.dark ? .26 : .34) - .1 * Math.abs(k)) * (1 - cl * .35) };
}
/* Cenário com sombras de contato (o chão escurece encostado em paredes, árvores e pedras) e contornos suavizados */
function bgImg(A){
  if(!GFX_HD) return A.bg;
  if(A.bgHD) return A.bgHD;
  const c = document.createElement("canvas"); c.width = A.bg.width; c.height = A.bg.height; const x = c.getContext("2d");
  x.drawImage(A.bg, 0, 0);
  const solid = (i, j) => { const r = A.map[j]; if(!r) return false; const ch = r[i]; return ch !== undefined && SOLID.has(ch) && ch !== "~"; };
  for(let j = 0; j < A.h; j++) for(let i = 0; i < A.w; i++){
    if(solid(i, j) || A.map[j][i] === "~") continue;
    const X = i * TS, Y = j * TS;
    if(solid(i, j - 1)) for(let k = 0; k < 5; k++){ x.fillStyle = `rgba(20,14,40,${.3 * (1 - k / 5)})`; x.fillRect(X, Y + k, TS, 1); }
    if(solid(i - 1, j)) for(let k = 0; k < 3; k++){ x.fillStyle = `rgba(20,14,40,${.16 * (1 - k / 3)})`; x.fillRect(X + k, Y, 1, TS); }
    if(solid(i - 1, j - 1) && !solid(i, j - 1) && !solid(i - 1, j)){ x.fillStyle = "rgba(20,14,40,.14)"; x.fillRect(X, Y, 3, 3); }
  }
  return A.bgHD = scale2x(canvasPx(c), c.width, c.height);
}
/* Cor da luz: vinheta suave e "hora dourada" no amanhecer e no entardecer */
function drawGrading(cx, cy, vw, vh){
  if(!GFX_HD || SET.eco) return;
  const A = G.area, out = !A.indoor && !A.dark, cl = G.wx ? G.wx.cloud : 0, d = out ? duskK() * (1 - cl * .6) : 0, n = A.indoor ? 0 : nightK();
  ctx.save();
  try{
    if(out && (d > 0 || n < .2)){
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = d > 0 ? `rgba(255,150,70,${.45 * d})` : `rgba(255,236,190,${.22 * (1 - n * 5) * (1 - cl * .7)})`;
      ctx.fillRect(cx, cy, vw, vh);
    }
  }catch(e){}
  ctx.globalCompositeOperation = "source-over";
  const mx = cx + vw / 2, my = cy + vh / 2, R = Math.max(vw, vh) * .72;
  const g = ctx.createRadialGradient(mx, my, R * .45, mx, my, R);
  g.addColorStop(0, "rgba(10,6,20,0)"); g.addColorStop(1, `rgba(10,6,20,${A.indoor || A.dark ? .36 : .2})`);
  ctx.fillStyle = g; ctx.fillRect(cx, cy, vw, vh);
  ctx.restore();
}
function inView(x, y, m = 24){ const c = G.cam; return x > c.x - m && x < c.x + c.vw + m && y > c.y - m && y < c.y + c.vh + m + 20; }

function drawRareFx(){
  if(!G.rareFx || !G.rareFx.length) return;
  const dtR = G.dtR || .016;
  for(const r of G.rareFx){
    r.t += dtR; const u = r.t / r.T, fade = u < .12 ? u / .12 : Math.max(0, 1 - (u - .5) / .5), top = G.cam.y - 20;
    const w = (r.big ? 16 : 9) * (1 + Math.sin(r.t * 18) * .08);
    const g = ctx.createLinearGradient(0, top, 0, r.y + 4); g.addColorStop(0, `rgba(${r.col},0)`); g.addColorStop(.7, `rgba(${r.col},${.35 * fade})`); g.addColorStop(1, `rgba(255,255,255,${.75 * fade})`);
    ctx.fillStyle = g; ctx.fillRect(r.x - w / 2, top, w, r.y + 4 - top);
    ctx.fillStyle = `rgba(255,255,255,${.6 * fade})`; ctx.fillRect(r.x - w / 6, top, w / 3, r.y + 4 - top);
    const rr = (r.big ? 46 : 26) * Math.min(1, u * 2.2);
    ctx.strokeStyle = `rgba(${r.col},${(1 - u) * .9})`; ctx.lineWidth = r.big ? 2.5 : 1.5; ctx.beginPath(); ctx.ellipse(r.x, r.y + 3, rr, rr * .4, 0, 0, 7); ctx.stroke();
    if(Math.random() < (r.big ? .9 : .4) * fade){ const a = Math.random() * 6.283, d = rand(2, 14); G.parts.push({ x: r.x + Math.cos(a) * d, y: r.y + rand(-4, 4), vx: Math.cos(a) * 10, vy: -rand(25, 70), life: .9, max: .9, col: Math.random() < .5 ? "#ffffff" : `rgb(${r.col})`, sz: rand(1, 2) }); }
  }
  G.rareFx = G.rareFx.filter(r => r.t < r.T);
}
function render(){
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0d0a14"; ctx.fillRect(0, 0, cv.width, cv.height);
  if(G.scene){ drawScene(); return; }
  const A = G.area, P = G.P;
  if(!A || !P) return;
  const CZ = (G.cine ? G.cine.zoom || 1 : 1) * (1 + (G.punch || 0)), S = SCALE * DPR * CZ, vw = cv.width / S, vh = cv.height / S, mw = A.w * TS, mh = A.h * TS, t = G.t, w = G.wx;
  const FX = G.cine ? G.cine.fx : P.x, FY = G.cine ? G.cine.fy : P.y;
  let cx = mw < vw ? (mw - vw) / 2 : clamp(FX - vw / 2, 0, mw - vw);
  let cy = mh < vh ? (mh - vh) / 2 : clamp(FY - vh / 2, 0, mh - vh);
  if(G.shake > 0){ cx += rand(-G.shake, G.shake) / SCALE; cy += rand(-G.shake, G.shake) / SCALE; }
  cx = Math.round(cx * S) / S; cy = Math.round(cy * S) / S;
  G.cam = { x: cx, y: cy, vw, vh }; updateSun();
  ctx.setTransform(S, 0, 0, S, -cx * S, -cy * S);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bgImg(A), 0, 0, A.w * TS, A.h * TS);

  // água animada
  for(const wt of A.water){
    if(!inView(wt.x, wt.y)) continue;
    const o = (t * 5 + wt.h) % 12;
    ctx.fillStyle = "rgba(170,215,255,.4)"; ctx.fillRect(wt.x + o, wt.y + 4 + wt.h % 3 * 3, 4, 1); ctx.fillRect(wt.x + (o + 6) % 12, wt.y + 12 - wt.h % 2 * 3, 3, 1);
    if(Math.sin(t * 2.5 + wt.h) > .93){ ctx.fillStyle = "#fff"; ctx.fillRect(wt.x + wt.h % 14, wt.y + (wt.h * 3) % 14, 1, 1); }
    if(w.rain > .3 && Math.random() < w.rain * .08){ G.fx.push({ k: "drip", x: wt.x + rand(2, 14), y: wt.y + rand(2, 14), life: .4, max: .4, r: 3 }); }
  }
  // tufos de grama balançando
  const sw = .5 + w.wind * 1.8;
  for(let ci = 0; ci < (SET.eco ? 0 : 2); ci++){
    ctx.strokeStyle = A.tuftCol[ci]; ctx.lineWidth = .8; ctx.beginPath();
    for(const g of A.tufts[ci]){
      if(!inView(g.x, g.y, 4)) continue;
      const s2 = Math.sin(t * 2.2 + g.ph + g.x * .05) * sw;
      ctx.moveTo(g.x, g.y + 3); ctx.lineTo(g.x - 1 + s2 * .6, g.y);
      ctx.moveTo(g.x + 1.5, g.y + 3); ctx.lineTo(g.x + 1.8 + s2, g.y - .5);
      ctx.moveTo(g.x + 3, g.y + 3); ctx.lineTo(g.x + 3.8 + s2 * .7, g.y + .5);
    }
    ctx.stroke();
  }
  // avisos do chefe
  const b = G.boss;
  if(b && b.st === "slamWind"){ const k = 1 - b.timer / .9; ctx.fillStyle = `rgba(255,40,40,${.12 + k * .25})`; ctx.beginPath(); ctx.arc(b.x, b.y, 48, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(255,80,80,.8)"; ctx.lineWidth = 1; ctx.stroke(); }
  if(b && b.st === "chargeWind"){ ctx.strokeStyle = "rgba(255,50,50,.55)"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + b.cdir.x * 140, b.y + b.cdir.y * 140); ctx.stroke(); }

  // itens no chão
  for(const dr of G.drops){
    const bob = Math.sin(t * 4 + dr.x) * 1 - dr.z * .3;
    shadow(dr.x, dr.y + 3, 3.5);
    if(dr.kind === "gold"){ ctx.fillStyle = "#8a6a00"; ctx.beginPath(); ctx.arc(dr.x, dr.y + bob, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(dr.x, dr.y + bob, 2.6, 0, 7); ctx.fill(); ctx.fillStyle = "#fff6b0"; ctx.fillRect(Math.round(dr.x - 1), Math.round(dr.y + bob - 2), 1, 1); }
    else if(dr.kind === "eq"){
      const it = dr.val, R = RAR[it.r];
      if(R.beam){ const h = 26 + it.r * 10, a = .25 + Math.sin(t * 4 + dr.x) * .08 + it.r * .05; const g = ctx.createLinearGradient(0, dr.y - h, 0, dr.y + 2); g.addColorStop(0, `rgba(${R.beam},0)`); g.addColorStop(1, `rgba(${R.beam},${a})`); ctx.fillStyle = g; ctx.fillRect(dr.x - 2.5 - it.r * .5, dr.y - h, 5 + it.r, h + 2); ctx.fillStyle = `rgba(${R.beam},.35)`; ctx.beginPath(); ctx.ellipse(dr.x, dr.y + 3, 6, 2, 0, 0, 7); ctx.fill(); }
      if(dr.block > 0 && Math.floor(t * 6) % 2) ctx.globalAlpha = .4;
      ctx.drawImage(itemCanvas(it), Math.round(dr.x - 6), Math.round(dr.y - 8 + bob), 12, 12); ctx.globalAlpha = 1;
      if(it.r === 4 && Math.random() < .15) G.parts.push({ x: dr.x + rand(-5, 5), y: dr.y + rand(-6, 2), vx: 0, vy: -12, life: .6, max: .6, col: "#ffd27a", sz: 1 });
    }
    else ctx.drawImage(iconCanvas(dr.val), Math.round(dr.x - 5), Math.round(dr.y - 6 + bob), 10, 10);
  }

  for(const f of G.fx) if(f.k === "puddle"){ const k = f.life / f.max; ctx.globalAlpha = Math.min(1, k * 1.5) * .7; ctx.fillStyle = f.col; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (1.2 - k * .2), f.r * .4, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  drawSkillGround(); drawHazards(); drawHerbs();
  // tudo que tem profundidade, ordenado por Y (inclui copas das árvores)
  const list = [];
  for(const c of G.chests) list.push({ y: c.y, f: () => { shadow(c.x, c.y + 6, 7); drawSpr(c.open ? "chestOpen" : "chest", c.x, c.y + 8, false, false); } });
  for(const n of G.npcs) if(!n.hidden) list.push({ y: n.y, f: () => drawNpc(n) });
  for(const n of G.npcs) if(n.hidden && n.mode === "home"){ const qm = questMarkFor(n); if(qm) list.push({ y: n.y, f: () => drawQuestMark(n.x, n.y - 12, qm) }); }
  if(A.id === BOARD.area) list.push({ y: BOARD.y * TS, f: drawBoard });
  if(A.id === FORGE.area){ list.push({ y: FORGE.y * TS + 4, f: () => { drawForge(); } }); }
  if(A.oracle) list.push({ y: A.oracle.y * TS + 4, f: drawOracle });
  if(A.id === "campos") list.push({ y: 1.6 * TS, f: drawAldorGate });
  if(A.id === MONUMENT.area) list.push({ y: MONUMENT.y * TS + 2, f: drawMonument });
  if(inToca()){ for(const k in G.dun.gates) if(G.dun.gates[k]) list.push({ y: TOCA_GATES[k][0][1] * TS + 15, f: drawGates }); drawToca(list); }
  drawTower(list); drawMainObjs(list); if(typeof seasonNow === "function"){ const ss = seasonNow(); if(ss) list.push({ y: 0, f: () => drawSeaHouses(ss.id) }); } if(typeof drawMinaObjs === "function") drawMinaObjs(list); if(A.id === TOWER_DOOR.area) list.push({ y: TOWER_DOOR.y * TS + 2, f: drawTowerDoor });
  for(const r of A.runes || []) list.push({ y: r.y * TS, f: () => drawRune(r) });
  for(const e of G.enemies) if(!e.dead) list.push({ y: e.y, f: () => drawEnemy(e) });
  list.push({ y: P.y, f: drawPlayer });
  if(petAlive()) list.push({ y: G.pet.y, f: drawPet });
  if(A.cage){ const cg = A.cage; list.push({ y: cg.y * TS + 8, f: drawCage }); }
  const tsw = .02 + w.wind * .05;
  for(const tr of A.trees){
    if(!inView(tr.x + 8, tr.y, 30)) continue;
    list.push({ y: tr.y + 13, f: () => { const k = Math.sin(t * 1.3 + tr.ph) * tsw + Math.sin(t * 3.1 + tr.ph * 2) * tsw * .3; ctx.save(); ctx.translate(tr.x + 8, tr.y + 13); ctx.transform(1, 0, -k, 1, 0, 0); if(tr.img.__hd) ctx.drawImage(tr.img, -11, -20, tr.img.width / 2, tr.img.height / 2); else ctx.drawImage(tr.img, -11, -20); ctx.restore(); } });
  }
  list.sort((a, b2) => a.y - b2.y);
  for(const o of list) o.f();

  // projéteis
  for(const p of G.projs){
    if(drawProjNew(p)) continue;
    if(p.k === "arrow" || p.k === "earrow" || p.k === "parrow" || p.k === "barrow"){
      const a = Math.atan2(p.vy, p.vx), big = p.k === "barrow"; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); if(big) ctx.scale(1.8, 1.8);
      ctx.fillStyle = p.k === "earrow" ? "#5a1f1f" : "#8a5a2b"; ctx.fillRect(-6, -.5, 9, 1.5);
      ctx.fillStyle = p.k === "earrow" ? "#ff6b6b" : p.k === "parrow" ? "#7cff6a" : big ? "#ffe066" : "#e8f0ff"; ctx.fillRect(3, -1.5, 3, 3);
      if(p.k === "parrow" && Math.random() < .4) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .3, max: .3, col: "#7cff6a", sz: 1 });
      if(big) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .25, max: .25, col: "#ffe066", sz: 1.5 });
      else if(Math.random() < .5) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .15, max: .15, col: "rgba(255,255,255,.5)", sz: 1 });
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-7, -1.5, 2, 1); ctx.fillRect(-7, .5, 2, 1);
      ctx.restore();
    } else if(p.k === "ice"){
      ctx.fillStyle = "rgba(150,220,255,.45)"; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, 7); ctx.fill();
      ctx.fillStyle = "#e8f8ff"; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(G.t * 8); ctx.fillRect(-3, -1, 6, 2); ctx.fillRect(-1, -3, 2, 6); ctx.restore();
      if(Math.random() < .5) G.parts.push({ x: p.x, y: p.y, vx: rand(-8, 8), vy: rand(-8, 8), life: .3, max: .3, col: "#cdefff", sz: 1.2 });
    } else if(p.k === "feather"){
      const a = Math.atan2(p.vy, p.vx); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.fillStyle = "#e8d8b8"; ctx.fillRect(-4, -1, 7, 2); ctx.fillStyle = "#8a6a4a"; ctx.fillRect(-4, -1, 2, 2); ctx.restore();
    } else if(p.k === "pfire"){
      ctx.fillStyle = "rgba(255,120,40,.5)"; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); ctx.fillStyle = "#ffd27a"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill();
      if(Math.random() < .5) G.parts.push({ x: p.x, y: p.y, vx: rand(-8, 8), vy: rand(-8, 8), life: .25, max: .25, col: "#ff9a3c", sz: 1.5 });
    } else if(p.k === "orb2"){
      ctx.fillStyle = "rgba(255,140,40,.45)"; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill();
    } else if(p.k === "orb"){
      const z = p.big ? 1.5 : 1;
      ctx.fillStyle = "rgba(176,122,224,.4)"; ctx.beginPath(); ctx.arc(p.x, p.y, (5.5 + Math.sin(t * 30) * .8) * z, 0, 7); ctx.fill();
      ctx.fillStyle = "#e6d0ff"; ctx.beginPath(); ctx.arc(p.x, p.y, 3 * z, 0, 7); ctx.fill();
    } else if(p.k === "rock"){
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(G.t * 6); ctx.fillStyle = "#1a1424"; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = "#9a968a"; ctx.fillRect(-3, -3, 6, 6); ctx.fillStyle = "#b8b4a8"; ctx.fillRect(-3, -3, 3, 2); ctx.restore();
    } else if(p.k === "web"){
      ctx.fillStyle = "rgba(236,230,244,.9)"; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(236,230,244,.7)"; ctx.lineWidth = .7; ctx.beginPath(); for(let i = 0; i < 6; i++){ const a = i / 6 * 6.283 + G.t * 6; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * 5.5, p.y + Math.sin(a) * 5.5); } ctx.stroke();
      ctx.strokeStyle = "rgba(236,230,244,.35)"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .08, p.y - p.vy * .08); ctx.stroke();
    } else if(p.k === "wisp"){
      ctx.fillStyle = "rgba(138,216,255,.45)"; ctx.beginPath(); ctx.arc(p.x, p.y, 5 + Math.sin(t * 22), 0, 7); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill();
      if(Math.random() < .5) G.parts.push({ x: p.x, y: p.y, vx: rand(-5, 5), vy: rand(-5, 5), life: .3, max: .3, col: "#bfe8ff", sz: 1.2 });
    } else if(p.k === "axe"){
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(G.t * 18);
      ctx.fillStyle = "#6b3e1f"; ctx.fillRect(-5, -1, 10, 2); ctx.fillStyle = "#b8c0cc"; ctx.fillRect(2, -4, 4, 8); ctx.fillStyle = "#1a1424"; ctx.fillRect(5, -4, 1, 8);
      ctx.restore();
    } else if(p.k === "dark"){
      ctx.fillStyle = "rgba(90,30,140,.5)"; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5 + Math.sin(t * 25) * .8, 0, 7); ctx.fill();
      ctx.fillStyle = "#c9a0ff"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill();
      if(Math.random() < .5) G.parts.push({ x: p.x, y: p.y, vx: rand(-6, 6), vy: rand(-6, 6), life: .3, max: .3, col: "#8a50d0", sz: 1.3 });
    } else if(p.k === "fire"){
      ctx.fillStyle = "rgba(255,120,40,.45)"; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + Math.sin(t * 25), 0, 7); ctx.fill();
      ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff2a8"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill();
    }
  }
  // efeitos
  for(const f of G.fx){
    const k = f.life / f.max;
    if(f.k === "slash"){
      const w = f.w || 1.1, sd = f.side || 1, sw = (1 - k) * .5 * sd;   // o corte "varre" de um lado para o outro
      ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = f.big ? 4 : 3;
      ctx.beginPath(); ctx.arc(f.x, f.y - 2, f.r, f.ang - w + sw, f.ang + w + sw); ctx.stroke();
      ctx.strokeStyle = f.big ? `rgba(255,224,102,${k * .8})` : `rgba(200,230,255,${k * .6})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(f.x, f.y - 2, f.r - 4, f.ang - w * .82 + sw, f.ang + w * .82 + sw); ctx.stroke();
    } else if(f.k === "thrust"){
      const c = Math.cos(f.ang), sn = Math.sin(f.ang), L = f.r * (1.15 - k * .3);
      ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = f.big ? 3.5 : 2.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(f.x + c * 8, f.y - 3 + sn * 8); ctx.lineTo(f.x + c * L, f.y - 3 + sn * L); ctx.stroke();
      ctx.strokeStyle = f.big ? `rgba(255,224,102,${k * .7})` : `rgba(200,230,255,${k * .5})`; ctx.lineWidth = 1;
      for(const o of [-3, 3]){ ctx.beginPath(); ctx.moveTo(f.x + c * 12 - sn * o, f.y - 3 + sn * 12 + c * o); ctx.lineTo(f.x + c * L * .8 - sn * o * .3, f.y - 3 + sn * L * .8 + c * o * .3); ctx.stroke(); }
      ctx.lineCap = "butt";
    } else if(f.k === "crack"){
      ctx.globalAlpha = Math.min(1, k * 2) * .8; ctx.strokeStyle = "#2a2018"; ctx.lineWidth = 1.2;
      for(let i = 0; i < 6; i++){ const a = f.ang + (i - 2.5) * .55; let x = f.x, y = f.y; ctx.beginPath(); ctx.moveTo(x, y); for(let j = 0; j < 3; j++){ x += Math.cos(a + Math.sin(i * 7 + j) * .5) * 5; y += Math.sin(a + Math.cos(i * 5 + j) * .5) * 2.4; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.globalAlpha = 1;
    } else if(f.k === "spin"){
      ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.2 - k * .4), 0, 7); ctx.stroke();
    } else if(f.k === "ring"){
      ctx.strokeStyle = f.col || "#fff"; ctx.globalAlpha = k; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.3 - k * .8), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    } else if(f.k === "boom"){
      ctx.fillStyle = `rgba(255,140,40,${k * .55})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.1 - k * .5), 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,240,160,${k * .7})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .45 * (1.1 - k * .5), 0, 7); ctx.fill();
    } else if(f.k === "bolt"){
      ctx.strokeStyle = `rgba(200,230,255,${k})`; ctx.lineWidth = 2.2; ctx.beginPath();
      for(let i = 0; i < f.pts.length; i++){ const p0 = f.pts[i]; if(!i){ ctx.moveTo(p0.x, p0.y); continue; } const q = f.pts[i - 1]; for(let j = 1; j <= 3; j++){ const u = j / 3; ctx.lineTo(q.x + (p0.x - q.x) * u + (j < 3 ? rand(-4, 4) : 0), q.y + (p0.y - q.y) * u + (j < 3 ? rand(-4, 4) : 0)); } }
      ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = .8; ctx.stroke();
    } else if(f.k === "fall"){
      ctx.strokeStyle = `rgba(255,240,200,${k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x - 2, f.y - 14 * k - 4); ctx.lineTo(f.x, f.y - 2); ctx.stroke();
    } else if(f.k === "bigsword"){
      const y = f.y - 60 * k; ctx.globalAlpha = Math.min(1, k * 2); ctx.fillStyle = "#1a1424"; ctx.fillRect(f.x - 5, y - 70, 10, 70); ctx.fillStyle = "#eef6ff"; ctx.fillRect(f.x - 3, y - 68, 6, 66); ctx.fillStyle = "#f2c230"; ctx.fillRect(f.x - 14, y - 74, 28, 5); ctx.fillStyle = "#6b3e1f"; ctx.fillRect(f.x - 2, y - 90, 4, 16); ctx.globalAlpha = 1;
    } else if(f.k === "spark"){
      const r = (1 - k) * (f.big ? 9 : 6) + 2; ctx.strokeStyle = f.big ? `rgba(255,230,120,${k})` : `rgba(255,255,255,${k})`; ctx.lineWidth = f.big ? 1.4 : 1;
      ctx.beginPath(); for(let j = 0; j < 4; j++){ const a = f.a + j * Math.PI / 2; ctx.moveTo(f.x + Math.cos(a) * r * .3, f.y + Math.sin(a) * r * .3); ctx.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); } ctx.stroke();
    } else if(f.k === "die"){
      const s = SPR[f.spr]; if(s){ ctx.globalAlpha = k * .9; drawSpr(f.spr, f.x, f.y, f.flip, true, f.sc, k * .9, 0, 0, 1 + (1 - k) * .5, k); ctx.globalAlpha = 1; }
      if(Math.random() < .3) G.parts.push({ x: f.x + rand(-4, 4), y: f.y - rand(4, 12), vx: 0, vy: -24, life: .5, max: .5, col: "rgba(255,255,255,.8)", sz: 1.2 });
    } else if(f.k === "pillar"){
      const a = Math.min(1, k * 2) * .5, w2 = 10 + (1 - k) * 6; const g = ctx.createLinearGradient(0, f.y - 90, 0, f.y); g.addColorStop(0, "rgba(255,230,120,0)"); g.addColorStop(1, `rgba(255,230,120,${a})`); ctx.fillStyle = g; ctx.fillRect(f.x - w2 / 2, f.y - 90, w2, 92);
    } else if(f.k === "drip"){
      ctx.strokeStyle = `rgba(200,225,255,${k * .7})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (1.4 - k), f.r * .5 * (1.4 - k), 0, 0, 7); ctx.stroke();
    }
  }
  drawSkillAir(); drawHazardsAir(); drawRareFx(); drawCineWorld();
  for(const p of G.parts){ ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
  ctx.globalAlpha = 1;
  // fumaça das chaminés
  for(const s of G.smoke){ ctx.fillStyle = `rgba(215,215,220,${Math.max(0, s.life / 2.4) * .28})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
  // chamas dos lampiões
  for(const l of A.lamps){ if(!inView(l.x, l.y)) continue; const fl = Math.sin(t * 13 + l.x) * .5 + Math.sin(t * 7.3 + l.y) * .5; ctx.fillStyle = l.col ? "#b48aff" : "#ffb347"; ctx.fillRect(l.x - 1, l.y - 1 + fl * .4, 2, 2); ctx.fillStyle = l.col ? "#efe4ff" : "#fff2a8"; ctx.fillRect(l.x - .5, l.y - .5 + fl * .4, 1, 1); }
  // borboletas
  if(!A.dark && w.rain < .4) for(const c of G.life){
    if(!inView(c.x, c.y)) continue; const fl = Math.abs(Math.sin(c.t * 14)) * 1.8 + .3;
    ctx.fillStyle = c.c; ctx.fillRect(c.x - fl, c.y - 1, fl, 2); ctx.fillRect(c.x + 1, c.y - 1, fl, 2); ctx.fillStyle = "#1a1424"; ctx.fillRect(c.x, c.y - 1, 1, 2);
  }
  // folhas voando
  for(const l of G.leaves){ ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.t * 4); ctx.fillStyle = l.c; ctx.fillRect(-1.5, -.5, 3, 1.5); ctx.restore(); }
  // sombras de nuvens
  if(w.cloud > .02){ ctx.fillStyle = `rgba(10,15,40,${w.cloud * .13})`; for(const c of w.clouds){ if(!inView(c.x, c.y, c.r)) continue; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * .55, 0, 0, 7); ctx.ellipse(c.x + c.r * .5, c.y + c.r * .2, c.r * .6, c.r * .4, 0, 0, 7); ctx.fill(); } }
  // tom geral (chuva/nuvens/floresta)
  const nk = nightK(), dark = w.rain * .3 + w.cloud * .08 + (A.dark ? .12 : 0) + w.flash * -.3 + nk * .5;
  const dW = w.rain * .3 + w.cloud * .08 + (A.dark ? .12 : 0) + w.flash * -.3;
  if(dW > 0){ ctx.fillStyle = `rgba(18,26,52,${Math.min(.55, dW)})`; ctx.fillRect(cx, cy, vw, vh); }
  else if(w.flash > 0){ ctx.fillStyle = `rgba(230,235,255,${w.flash * .5})`; ctx.fillRect(cx, cy, vw, vh); }
  drawNightOverlay(cx, cy, vw, vh); drawGrading(cx, cy, vw, vh);
  // luzes quentes (lampiões, janelas, vaga-lumes, magia)
  const glow = clamp(.25 + dark * 1.6, .25, 1);
  ctx.globalCompositeOperation = "lighter";
  const light = (x, y, r, col, a) => { if(!inView(x, y, r)) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  for(const l of A.lamps) light(l.x, l.y, (l.small ? 16 : 26) + Math.sin(t * 9 + l.x) * 1.5, l.col || "255,180,80", .32 * glow);
  if(dark > .15) for(const wn of A.wins) light(wn.x, wn.y + 4, 14, "255,190,90", .25 * glow);
  for(const p of G.projs) if(p.k !== "arrow" && p.k !== "earrow" && p.k !== "axe") light(p.x, p.y, p.k === "fire" ? 30 : 18, p.k === "fire" ? "255,140,50" : "190,140,255", .35);
  for(const f of G.fx) if(f.k === "boom") light(f.x, f.y, f.r * 1.6, "255,150,60", .5 * f.life / f.max);
  for(const r of G.rareFx || []) light(r.x, r.y - 10, (r.big ? 70 : 40) * Math.min(1, r.t * 3), r.col, .5 * (1 - r.t / r.T));
  herbLights(light); monLight(light); tocaLights(light); towerLights(light); mainLights(light); if(typeof minaLights === "function") minaLights(light); towerDoorLight(light); oracleLight(light);
  if(A.id === FORGE.area && G.npcs.some(n => n.id === "gorim" && !n.hidden)) light(FORGE.x * TS, FORGE.y * TS, 34, "255,140,50", .35);
  if(nk > 0){ light(P.x, P.y - 4, 46, "255,210,150", .16 * nk); for(const r of A.runes || []) if(runeOn(r.id)) light(r.x * TS, r.y * TS - 10, 26, "125,249,255", .3 * nk + .1); }
  if(petAlive() && G.pet.pd.type === "coruja") light(G.pet.x, G.pet.y - 6, 40 + 15 * petStage(G.pet.pd.lvl), "220,230,255", .35);
  if(A.dark) for(const c of G.life){ const a = (Math.sin(c.t * 2.2 + c.x) * .5 + .5); if(a < .15) continue; light(c.x, c.y, 7, "190,255,120", .5 * a); }
  ctx.globalCompositeOperation = "source-over";
  if(A.dark) for(const c of G.life){ const a = Math.sin(c.t * 2.2 + c.x) * .5 + .5; if(a > .3 && inView(c.x, c.y)){ ctx.fillStyle = `rgba(230,255,170,${a})`; ctx.fillRect(c.x - .5, c.y - .5, 1, 1); } }
  // névoa
  if(w.fog > .05){ ctx.globalAlpha = Math.min(.5, w.fog * .35); for(const f of w.fogs){ if(!inView(f.x, f.y, f.r * 1.5)) continue; ctx.drawImage(FOGIMG, f.x - f.r * 1.5, f.y - f.r * .6, f.r * 3, f.r * 1.2); } ctx.globalAlpha = 1; }
  if(A.dark){
    const gr = ctx.createRadialGradient(P.x, P.y, 30, P.x, P.y, Math.max(vw, vh) * .7);
    gr.addColorStop(0, "rgba(5,15,10,0)"); gr.addColorStop(1, "rgba(5,15,10,0.5)");
    ctx.fillStyle = gr; ctx.fillRect(cx, cy, vw, vh);
  }
  // textos
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  for(const tx of G.texts){
    ctx.globalAlpha = Math.min(1, tx.life * 2.5);
    const pop = tx.life > .75 ? 1 + (tx.life - .75) * 2 : 1;
    ctx.font = `bold ${(tx.big ? 9 : 7) * pop}px "Trebuchet MS", sans-serif`;
    ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.strokeText(tx.txt, tx.x, tx.y); ctx.fillStyle = tx.col; ctx.fillText(tx.txt, tx.x, tx.y);
  }
  ctx.globalAlpha = 1;
  if(G.mode === "play"){
    const it = findInteract();
    if(it){ const o = it.o, yy = o.y - 22 + Math.sin(t * 5) * 1.5; ctx.font = "bold 7px sans-serif"; ctx.fillStyle = "rgba(0,0,0,.6)"; const lb = (it.k === "npc" ? "Falar" : it.k === "knock" ? "Bater" : it.k === "rune" ? "Viajar" : it.k === "board" ? "Ler" : it.k === "herb" ? "Colher" : it.k === "lever" ? "Puxar" : it.k === "tablet" ? "Ler" : it.k === "braz" ? "Acender" : it.k === "portal" ? "Sair" : it.k === "monument" ? "Monumento" : it.k === "oracle" ? "Tocar" : it.k === "forgeoff" ? "Forja" : it.k === "cage" ? "Libertar" : it.k === "twdoor" ? "Torre" : it.k === "twup" ? "Subir" : it.k === "twexit" ? "Sair" : it.k === "wobj" ? it.o.w.label : "Abrir") + (PC ? " [F]" : ""), lw = PC ? 40 : 26; ctx.fillRect(o.x - lw / 2, yy - 5, lw, 10); ctx.fillStyle = "#ffe066"; ctx.fillText(lb, o.x, yy); }
  }
  drawTutArrow();
  // efeitos de tela: raios de sol, chuva, relâmpago
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if(w.sun > .05 && !A.dark && nightK() < .5){
    ctx.fillStyle = `rgba(255,240,190,${w.sun * .05})`;
    for(let i = 0; i < 4; i++){ const x0 = ((i * 0.31 + t * .008) % 1.3 - .2) * W; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 70 + i * 15, 0); ctx.lineTo(x0 - 160 + i * 15, H); ctx.lineTo(x0 - 260, H); ctx.fill(); }
  }
  if(w.drops.length){
    ctx.strokeStyle = "rgba(190,210,255,.45)"; ctx.lineWidth = 1; ctx.beginPath();
    const sl = (50 + w.wind * 140) / 640;
    for(const d of w.drops){ ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * sl, d.y - d.l); }
    ctx.stroke();
    ctx.strokeStyle = "rgba(200,220,255,.5)"; for(const sp of w.spl){ ctx.beginPath(); ctx.ellipse(sp.x, sp.y, (0.22 - sp.t) * 30 + 1, (0.22 - sp.t) * 8 + .5, 0, 0, 7); ctx.stroke(); }
  }
  if(w.flash > .5){ ctx.fillStyle = `rgba(235,240,255,${(w.flash - .5) * .7})`; ctx.fillRect(0, 0, W, H); }
  drawCineVignette();
  if(typeof drawSeaScreen === "function") drawSeaScreen();
  drawCineScreen();
}
function questMark(x, y){
  const yy = y + Math.sin(G.t * 4) * 1.5;
  ctx.fillStyle = "#1a1424"; ctx.fillRect(Math.round(x - 2), Math.round(yy - 6), 4, 9);
  ctx.fillStyle = "#ffe066"; ctx.fillRect(Math.round(x - 1), Math.round(yy - 5), 2, 5); ctx.fillRect(Math.round(x - 1), Math.round(yy + 1), 2, 1.5);
}
function drawNpc(n){
  const t = G.t, ph = n.x * .07;
  const fr = n.moving ? (Math.floor(t * 6 + ph) % 2 ? 1 : 2) : 0;
  const bob = n.moving ? -Math.abs(Math.sin((t * 6 + ph) * Math.PI)) : 0;
  const br = n.moving ? 1 : 1 + Math.sin(t * 2.6 + ph) * .03;
  shadow(n.x, n.y + n.r, 5);
  drawSpr(n.spr, n.x, n.y + n.r + 1 + bob, n.flip, false, (n.sc || 1) * CHAR_K, 1, fr, n.moving ? Math.sin((t * 6 + ph) * Math.PI) * .05 : 0, 2 - br, br);
  const qm = questMarkFor(n); if(qm) drawQuestMark(n.x, n.y - 16, qm);
  npcActions(n);
}
function drawPlayer(){
  const P = G.P, C = CLASSES[P.cls], t = G.t, ph = (P.walkT || 0) * 6;
  const fr = P.moving ? (Math.floor(ph) % 2 ? 1 : 2) : 0;
  const bob = P.moving ? -Math.abs(Math.sin(ph * Math.PI)) * 1.3 : 0;
  const rot = P.moving ? Math.sin(ph * Math.PI) * .07 : 0;
  let sy = P.moving ? 1 : 1 + Math.sin(t * 3) * .03, sx = 2 - sy;
  const atk = P.atkAnim > 0 ? 1 - P.atkAnim / .18 : -1;
  if(atk >= 0){ const k = Math.sin(atk * Math.PI); sx = 1 + k * .1; sy = 1 - k * .08; }
  const blink = P.inv > 0 && Math.floor(t * 20) % 2 === 0;
  shadow(P.x, P.y + P.r, 5.5);
  const PO = heroPose(P);
  if(!PO.lie) drawHeroRing(P);
  drawAura();
  drawDashTrail(P);
  ctx.save(); ctx.translate(PO.dx, PO.dy);
  if(PO.lie < .5) drawCape(P, bob);
  if(PO.lie < .5){ drawChargeUi(P); drawOffhand(P, bob, false); }
  if(useMouse() && G.mode === "play"){ // seta de mira (computador)
    const a = Math.atan2(P.face.y, P.face.x), cx = P.x + Math.cos(a) * 11, cy = P.y + P.r - 1 + Math.sin(a) * 6;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, .55); ctx.rotate(a); ctx.globalAlpha = .55 + Math.sin(t * 6) * .15;
    ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-2, -3); ctx.lineTo(-1, 0); ctx.lineTo(-2, 3); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  drawSpr(SPR.hero ? "hero" : C.spr, P.x, P.y + P.r + 1 + bob - (P.lz || 0), P.flip, false, CHAR_K, (blink ? .35 : 1) * PO.alpha, fr, rot + PO.rot, sx * PO.sx, sy * PO.sy);
  if(PO.lie < .5){ drawOffhand(P, bob, true); if(P.drinkT > 0) drawGourdSip(P, bob); else drawHeroWeapon(P, atk, bob); }
  ctx.restore();
  drawPlayerStatus();
}
function drawEnemy(e){
  const sc = e.sc || 1, fy = e.y + e.r + 1 - (e.lz || 0), t = e.t;
  if(e.hidden){ drawHiddenBoss(e); return; }
  shadow(e.x, e.y + e.r, (e.d.fly ? 3 : 5) * sc);
  drawEliteAura(e);
  let sx = 1, sy = 1, rot = 0, fr = 0, bob = 0, alpha = 1;
  if(e.d.ghost) alpha = .62 + Math.sin(G.t * 4 + e.x) * .15;
  const hq = e.hitT > 0 ? e.hitT / .14 : 0; if(hq > 0) e.hitT -= G.dtR || .016;
  if(e.chg && e.chg.st === "prep"){ ctx.strokeStyle = "rgba(255,50,50,.4)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.chg.vx * 110, e.y + e.chg.vy * 110); ctx.stroke(); }
  if(e.d.dummy){ rot = e.flash > 0 ? Math.sin(G.t * 45) * .25 : 0; }
  else if(e.d.fly){ sx = 1 + Math.sin(t * 22) * .28; bob = -7 + Math.sin(t * 4) * 2; if(e.swoop) rot = (e.swoop.vx < 0 ? -1 : 1) * .3; }
  else if(e.d.slime){ const k = Math.sin(t * 6); sy = 1 + k * .14; sx = 1 - k * .1; bob = -Math.max(0, k) * 2.5; }
  else {
    const spd = e.d.fast || e.chg ? 11 : 7;
    if(e.mv){ fr = Math.floor(t * spd) % 2 ? 1 : 2; bob = -Math.abs(Math.sin(t * spd * Math.PI)) * (e.d.fast ? 1.5 : 1); rot = Math.sin(t * spd * Math.PI) * .06; }
    if(e.chg && e.chg.st === "prep"){ rot = Math.sin(G.t * 40) * .08; }
    if(e.cast){ sy = 1 + Math.sin(G.t * 12) * .05; }
    if(e.collapse > 0){ sy = .4 + Math.max(0, .6 - e.collapse) ; sx = 1.3; rot = 0; fr = 0; }
    if(e.throwAnim > 0){ rot = (e.flip ? 1 : -1) * .25 * Math.sin((e.throwAnim / .3) * Math.PI); }
    else { sy = 1 + Math.sin(t * 3) * .035; sx = 2 - sy; }
    if(e.boss){
      if(e.st === "slamWind"){ const k = 1 - Math.max(0, e.timer) / .9; sy = 1 - k * .18; sx = 1 + k * .12; }
      if(e.st === "charge"){ rot = (e.cdir.x < 0 ? -1 : 1) * .18; }
      if(e.st === "roar" || e.st === "quake"){ const k = Math.abs(Math.sin(G.t * 14)); sy = 1 - k * .08; sx = 1 + k * .08; }
      if(e.st === "axeWind"){ rot = (e.flip ? 1 : -1) * .2; }
    }
  }
  let flash = e.flash > 0;
  if(e.boss && (e.st === "slamWind" || e.st === "chargeWind" || e.st === "axeWind") && Math.floor(G.t * 14) % 2 === 0) flash = true;
  if(e.chg && e.chg.st === "prep" && Math.floor(G.t * 14) % 2 === 0) flash = true;
  if(e.invT > 0 && Math.floor(G.t * 10) % 2 === 0) flash = true;
  if(hq > 0){ sx *= 1 + hq * .18; sy *= 1 - hq * .14; }
  if(e.hop) bob -= e.hop;
  if(e.lp && e.lp.st === "prep"){ sy *= .78; sx *= 1.18; if(Math.floor(G.t * 14) % 2 === 0) flash = true; }
  if(e.wob) rot = e.wob;
  if(e.rot) rot = e.rot;
  if(e.spitT > 0){ sy *= 1.12; sx *= .9; }
  const EG = sprGeo(e.x, fy + bob, sc * CHAR_K, e.flip);
  drawEnemyBack(e, EG);
  drawSpr(e.d.spr, e.x, fy + bob, e.flip, flash, sc * CHAR_K, alpha, fr, rot, sx, sy);
  drawEnemyGear(e, EG);
  if(e.type === "xama"){ // cajado com orbe
    const hx = e.x + (e.flip ? -6 : 6) * sc, hy = fy + bob - 10 * sc;
    ctx.fillStyle = "#6b3e1f"; ctx.fillRect(hx - .5, hy - 4, 1.2, 12);
    ctx.fillStyle = e.cast ? (e.cast.k === "cura" ? "#7cff9a" : "#c9a0ff") : "#8a50d0"; ctx.beginPath(); ctx.arc(hx, hy - 5, e.cast ? 2.4 + Math.sin(G.t * 20) * .6 : 1.8, 0, 7); ctx.fill();
  }
  if(e.type === "goblin_bomb" && !(e.throwAnim > 0)){ const hx = e.x + (e.flip ? -5 : 5) * sc, hy = fy + bob - 6 * sc; ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(hx, hy, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = Math.floor(G.t * 8) % 2 ? "#ffe066" : "#ff5a2a"; ctx.fillRect(hx, hy - 3.5, 1, 1); }
  drawEnemyStatus(e);
  drawMobInfo(e, fy, sc, bob);
  if(e.boss){
    const top = fy - 16 * sc * sy + 4 + bob;
    ctx.fillStyle = "#1a1424"; ctx.fillRect(e.x - 7, top - 6, 14, 6);
    ctx.fillStyle = "#f2c230"; ctx.fillRect(e.x - 6, top - 3, 12, 2); ctx.fillRect(e.x - 6, top - 5, 2, 2); ctx.fillRect(e.x - 1, top - 6, 2, 3); ctx.fillRect(e.x + 4, top - 5, 2, 2);
  } else if(e.hp < e.maxHp){
    const w = 14, y = fy - 18;
    ctx.fillStyle = "#1a1424"; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 4);
    ctx.fillStyle = "#c0392b"; ctx.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp / e.maxHp), 2);
  }
}

/* =========================================================
   EQUIPAMENTO VISÍVEL: armas com formato por nível, brilho por raridade,
   partículas do encantamento, reflexo das melhorias, capa nas armaduras fortes
   ========================================================= */
function weaponLook(){
  const it = G.eq && G.eq.arma, D = it ? itemDef(it) : null;
  return { it, col: D ? D.col : "#e8f0ff", col2: D ? D.col2 : "#8a5a2b", tier: it ? itemTier(it) : 1, r: it ? it.r : 0, up: it ? (it.up || 0) : 0, el: (typeof ench === "function" && ench()) ? ench().el : null };
}
const RAR_GLOW = [null, null, "77,166,255", "199,125,255", "255,190,60"];
const EL_FX = { fogo: ["#ff9a3c", "#ffe066", -26], gelo: ["#bff8ff", "#7df9ff", -8], raio: ["#fff59a", "#ffe066", 0] };
function drawHeroRing(P){
  // conjunto completo (4 peças): brilho e faíscas na cor do conjunto
  for(const k in SETS) if(setOn(k, 4)){ const S = SETS[k], a = .18 + Math.sin(G.t * 3) * .08;
    ctx.fillStyle = `rgba(${S.rgb},${a})`; ctx.beginPath(); ctx.ellipse(P.x, P.y + P.r, 12, 4, 0, 0, 7); ctx.fill();
    if(Math.random() < .25) G.parts.push({ x: P.x + rand(-7, 7), y: P.y + rand(-14, 4), vx: rand(-4, 4), vy: -rand(10, 24), life: .7, max: .7, col: `rgb(${S.rgb})`, sz: 1 });
    break; }
  if(G.area && G.area.indoor && G.mode !== "play") return;
  const a = .28 + Math.sin(G.t * 3) * .06;
  ctx.strokeStyle = `rgba(255,224,102,${a})`; ctx.lineWidth = .8;
  ctx.beginPath(); ctx.ellipse(P.x, P.y + P.r + .5, 7.5, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
}
/* Projéteis novos (v0.26): virote da besta, faísca da varinha, esfera do orbe e esfera carregada */
function drawProjNew(p){
  const t = G.t;
  if(p.k === "bolt"){
    const a = Math.atan2(p.vy, p.vx); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a);
    ctx.fillStyle = "#1a1424"; ctx.fillRect(-6, -1, 11, 2); ctx.fillStyle = "#6b4a2a"; ctx.fillRect(-5.5, -.5, 9, 1); ctx.fillStyle = "#d8e0ec"; ctx.fillRect(3, -1.2, 3.2, 2.4); ctx.fillStyle = "#e05a4a"; ctx.fillRect(-6, -1.6, 2, 1); ctx.fillRect(-6, .6, 2, 1);
    ctx.restore(); if(Math.random() < .4) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .12, max: .12, col: "rgba(255,255,255,.5)", sz: 1 }); return true;
  }
  if(p.k === "seaball"){
    ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(p.x, p.y, 3.8, 0, 7); ctx.fill(); ctx.fillStyle = p.col || "#ffffff"; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(p.x - 1.5, p.y - 1.5, 1.2, 1.2); if(Math.random() < .3) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .25, max: .25, col: p.col || "#fff", sz: 1 }); return true;
  }
  if(p.k === "spark"){
    ctx.fillStyle = "rgba(154,208,255,.45)"; ctx.beginPath(); ctx.arc(p.x, p.y, 3.6 + Math.sin(t * 40) * .6, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(p.x - 1.5, p.y - .5, 3, 1); ctx.fillRect(p.x - .5, p.y - 1.5, 1, 3);
    if(Math.random() < .6) G.parts.push({ x: p.x, y: p.y, vx: rand(-6, 6), vy: rand(-6, 6), life: .2, max: .2, col: "#bfe8ff", sz: 1 }); return true;
  }
  if(p.k === "morb" || p.k === "korb"){
    const big = p.k === "korb", R = big ? 7 : 4.2, c = big ? "230,208,255" : "154,208,255";
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 2); g.addColorStop(0, `rgba(${c},.7)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(p.x - R * 2, p.y - R * 2, R * 4, R * 4);
    ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(p.x, p.y, R + .6, 0, 7); ctx.fill();
    ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(p.x - R * .35, p.y - R * .35, R * .3, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(${c},.8)`; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(p.x, p.y, R + 2.5, 1.4, t * 3, 0, 7); ctx.stroke();
    if(Math.random() < .7) G.parts.push({ x: p.x + rand(-R, R), y: p.y + rand(-R, R), vx: rand(-6, 6), vy: rand(-10, 2), life: .35, max: .35, col: `rgb(${c})`, sz: big ? 1.6 : 1.1 });
    return true;
  }
  return false;
}
function drawCape(P, bob){
  const it = G.eq && G.eq.corpo; if(!it || P.cls === "arqueiro") return;   // o arqueiro já tem a capa desenhada no sprite
  const tier = itemTier(it); if(tier < 3 && it.r < 3) return;
  const D = itemDef(it), vs = typeof vipSkinCols === "function" ? vipSkinCols() : null, col = vs ? vs[1] : D.col2, hi = vs ? vs[0] : D.col;
  const K = CHAR_K, top = P.y + P.r + 1 + bob - 16 * K + 7 * K, len = 8.6 * K, fl = P.flip ? 1 : -1;
  const mv = P.moving ? 1 : 0, wave = Math.sin(G.t * (mv ? 14 : 3)) * (mv ? 1.4 : .5);
  ctx.save(); ctx.translate(P.x, top);
  ctx.fillStyle = "#1a1424";
  ctx.beginPath(); ctx.moveTo(-5 * K, 0); ctx.lineTo(5 * K, 0); ctx.lineTo(6.6 * K + fl * mv * 2.5 + wave, len + .8); ctx.lineTo(-6.6 * K + fl * mv * 2.5 - wave * .5, len + 1.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-4.3 * K, .4); ctx.lineTo(4.3 * K, .4); ctx.lineTo(5.9 * K + fl * mv * 2.5 + wave, len); ctx.lineTo(-5.9 * K + fl * mv * 2.5 - wave * .5, len + .4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = hi; ctx.globalAlpha = .45; ctx.fillRect(-3.6 * K, .4, 7.2 * K, .9); ctx.globalAlpha = 1;
  ctx.restore();
}
function drawHeroWeapon(P, atk, bob){
  const L = weaponLook(), t = G.t, K = CHAR_K, T = Math.min(5, L.tier), wt = curWT();
  const hx = P.x + (P.flip ? -4 : 4) * K, hy = P.y + bob + 1 - (P.lz || 0);
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const ol = (x, y, w, h, c) => { px(x - .5, y - .5, w + 1, h + 1, "#1a1424"); px(x, y, w, h, c); };
  const poly = (pts, c, o) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); if(o){ ctx.strokeStyle = "#1a1424"; ctx.lineWidth = 1; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); };
  const chg = P.chg ? Math.min(1, P.chg.t / CHG_FULL) : 0, fin = atk >= 0 && P.atkStep === 2;
  let tipX = 0, tipY = -12;
  ctx.save(); ctx.translate(Math.round(hx), Math.round(hy)); if(P.flip) ctx.scale(-1, 1); ctx.scale(K, K);
  if(P.cls === "guerreiro"){
    if(wt === "lanca"){
      // lança: segura na diagonal; ataca com estocada para a frente
      const k = atk >= 0 ? Math.sin(atk * Math.PI) : 0, ang = P.winT > 0 ? -.05 : atk >= 0 ? 1.5 : chg ? -1.9 - chg * .3 : -.45 + Math.sin(t * 3) * .04;
      ctx.translate(k * (fin ? 9 : 6) - 1, atk >= 0 ? -2 : 0); ctx.rotate(ang);
      const len = [0, 15, 16, 17, 18, 19][T];
      ol(-.6, -len + 3, 1.2, len + 2, T >= 3 ? "#4a3a5a" : "#7a4a26");
      if(T >= 2) px(-1.3, -len + 5, 2.6, .8, T >= 4 ? "#f2c230" : "#9aa3b0");
      ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.moveTo(0, -len - 3.5); ctx.lineTo(2, -len + 2.2); ctx.lineTo(-2, -len + 2.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = L.col; ctx.beginPath(); ctx.moveTo(0, -len - 2.5); ctx.lineTo(1.3, -len + 1.6); ctx.lineTo(-1.3, -len + 1.6); ctx.closePath(); ctx.fill();
      px(-.2, -len - 1.5, .5, 2.5, "#ffffff");
      if(T >= 4){ px(-1.8, -len + 3, 1, 2.4, "#c0392b"); px(.8, -len + 3, 1, 2.8, "#c0392b"); }
      if(T === 5){ ctx.fillStyle = L.col2; ctx.beginPath(); ctx.moveTo(-1.5, -len + 1.8); ctx.lineTo(-3.4, -len - .6); ctx.lineTo(-1.2, -len + .4); ctx.fill(); ctx.beginPath(); ctx.moveTo(1.5, -len + 1.8); ctx.lineTo(3.4, -len - .6); ctx.lineTo(1.2, -len + .4); ctx.fill(); }
      tipX = 0; tipY = -len;
    } else {
      const ang = P.winT > 0 ? -.05 : atk >= 0 ? (P.atkStep === 1 ? 1.4 - atk * 3.6 : -2.2 + atk * 3.6) : chg ? -2.6 - chg * .35 + (P.chg.ready ? Math.sin(t * 50) * .05 : 0) : -.25 + Math.sin(t * 3) * .05;
      if(P.winT > 0) ctx.translate(0, -4);
      ctx.rotate(ang);
      if(wt === "machado"){
        // machado: cabo comprido e lâmina em meia-lua (dupla a partir do nível 3)
        const len = [0, 10, 11, 12, 13, 14][T];
        ol(-.7, -len, 1.4, len + 3, "#6b3e1f"); if(T >= 3) px(-.7, -len + 3, 1.4, 1, "#2a1a10");
        const hy0 = -len + .5, bw = T >= 3 ? 5 : 4.2;
        const blade = sx => [[sx * .6, hy0 - 2.4], [sx * bw, hy0 - 3.8], [sx * (bw + 1), hy0 + .3], [sx * bw, hy0 + 4.2], [sx * .6, hy0 + 2.6]];
        poly(blade(1), L.col, true); if(T >= 3) poly(blade(-1).map(([x, y]) => [x * .8, y]), L.col, true);
        px(bw - .5, hy0 - 3, 1, 6.5, "rgba(255,255,255,.55)");
        if(T >= 4){ px(1.6, hy0 - .6, 2, 1.2, L.col2); }
        if(T === 5){ px(bw + .3, hy0 - 3, .8, 6.6, "#f2c230"); px(-.4, -len - 2.5, .8, 2.5, "#f2c230"); }
        tipX = bw; tipY = hy0;
      } else {
        const len = [0, 9, 11, 13, 15, 16][T], wd = T >= 3 ? 3 : 2;
        ol(-wd / 2, -len - 1, wd, len, L.col);
        px(-wd / 2, -len - 1, wd, 1.5, "#ffffff");
        if(T >= 3) px(-.3, -len + 1, .6, len - 3, L.col2);
        if(T === 1){ ol(-1.5, -1.6, 3, 1, L.col2); }
        else if(T === 2){ ol(-2.5, -2, 5, 1.4, "#c8a040"); }
        else if(T === 3){ ol(-3.5, -2, 7, 1.4, "#d8e0ec"); px(-3.5, -2, 1, 1.4, "#8a94a4"); px(2.5, -2, 1, 1.4, "#8a94a4"); }
        else if(T === 4){ ol(-4, -2.4, 8, 1.6, "#f2c230"); px(-4.5, -3.4, 1.4, 1.2, "#f2c230"); px(3.1, -3.4, 1.4, 1.2, "#f2c230"); px(-.6, -2.4, 1.2, 1.4, "#e74c3c"); }
        else { ol(-4.5, -2.6, 9, 1.8, "#2a2238"); px(-5.2, -4, 1.6, 1.6, "#f2c230"); px(3.6, -4, 1.6, 1.6, "#f2c230"); px(-.7, -2.6, 1.4, 1.6, "#ff5a2a"); px(-.3, -len + 1, .6, len - 4, "#ff9a5a"); }
        ol(-.6, -.6, 1.2, 3, "#6b3e1f"); px(-1, 2.4, 2, 1.2, T >= 3 ? "#f2c230" : "#8a5a2b");
        tipX = 0; tipY = -len;
      }
    }
  } else if(P.cls === "arqueiro"){
    if(wt === "besta"){
      // besta: horizontal, apontada para a frente; dá um coice ao disparar
      const k = atk >= 0 ? Math.sin(atk * Math.PI) : 0, R = [0, 3.4, 3.8, 4.2, 4.6, 5][T];
      ctx.translate(-k * 2, -2 - chg * 1); ctx.rotate(chg ? -.08 : 0);
      ol(-3, -1, 10, 1.8, T >= 3 ? "#4a3a2a" : "#7a4a26"); ol(-3, .4, 2.4, 2.6, T >= 3 ? "#4a3a2a" : "#7a4a26");
      ctx.strokeStyle = "#1a1424"; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(4.4, -R - .2); ctx.quadraticCurveTo(7.2, 0, 4.4, R + .2); ctx.stroke();
      ctx.strokeStyle = L.col; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(4.4, -R - .2); ctx.quadraticCurveTo(7.2, 0, 4.4, R + .2); ctx.stroke();
      ctx.strokeStyle = "#ddd"; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(4.4, -R); ctx.lineTo(atk >= 0 && atk < .5 ? 4.6 : 1.2, -.2); ctx.lineTo(4.4, R); ctx.stroke();
      if(!(atk >= 0 && atk < .6)){ px(1, -.6, 7, .7, "#8a5a2b"); px(7.6, -.9, 1.5, 1.3, "#d8e0ec"); }
      if(T >= 4) px(2, -1.4, 3, .6, L.col2);
      if(T === 5) px(6.2, -R - .6, .9, .9, "#bfe8ff");
      tipX = 8; tipY = -2;
    } else {
      const pull = atk >= 0 ? Math.sin(atk * Math.PI) * 3 : chg * 3.4, R = [0, 5, 6, 7.5, 8.5, 9][T], th = T >= 3 ? 1.8 : 1.4;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#1a1424"; ctx.lineWidth = th + 1; ctx.beginPath(); ctx.arc(-2, -3, R, -1.2, 1.2); ctx.stroke();
      ctx.strokeStyle = L.col; ctx.lineWidth = th; ctx.beginPath(); ctx.arc(-2, -3, R, -1.2, 1.2); ctx.stroke();
      const ty = Math.sin(1.2) * R, tx = -2 + Math.cos(1.2) * R;
      if(T === 2){ px(tx - .5, -3 - ty - 1.5, 1.5, 1.5, L.col2); px(tx - .5, -3 + ty, 1.5, 1.5, L.col2); }
      if(T >= 3){ px(tx - .7, -3 - ty - 1.6, 1.6, 1.8, "#d8e0ec"); px(tx - .7, -3 + ty - .2, 1.6, 1.8, "#d8e0ec"); }
      if(T === 4){ px(-2 + R - .6, -4, 1.5, 2, "#b8f070"); px(-2 + R + .6, -5, 1, 1, "#e8ffd0"); }
      if(T === 5){ px(-2 + R - .6, -4.2, 1.6, 2.4, "#ffffff"); px(tx - 1, -3 - ty - 2.4, 1, 1, "#bfe8ff"); px(tx - 1, -3 + ty + 1.2, 1, 1, "#bfe8ff"); }
      ctx.strokeStyle = T >= 4 ? `rgba(220,255,200,${.8 + Math.sin(t * 6) * .2})` : "#ddd"; ctx.lineWidth = .5;
      ctx.beginPath(); ctx.moveTo(tx, -3 - ty); ctx.lineTo(tx - pull, -3); ctx.lineTo(tx, -3 + ty); ctx.stroke();
      if(pull > .5){ px(-pull, -3.5, 8, 1, "#8a5a2b"); px(-pull + 7, -4, 2, 2, P.chg && P.chg.ready ? "#ffe066" : "#d8e0ec"); }
      tipX = -2 + R; tipY = -3;
    }
  } else {
    const k = atk >= 0 ? Math.sin(atk * Math.PI) : 0;
    if(wt === "varinha"){
      // varinha: curta, um "peteleco" a cada feitiço
      ctx.rotate(-.5 + k * 1.1 - chg * .6); const len = [0, 6, 6.5, 7, 7.5, 8][T];
      ol(-.5, -len, 1, len + 1, L.col2);
      const g = 1.3 + T * .2 + k + chg; ctx.fillStyle = `rgba(190,240,255,${.35 + k * .3})`; ctx.beginPath(); ctx.arc(0, -len - .5, g + 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = L.col; ctx.fillRect(-.5, -len - 2.5, 1, 4); ctx.fillRect(-2, -len - 1, 4, 1); ctx.fillStyle = "#ffffff"; ctx.fillRect(-.5, -len - 1, 1, 1);
      if(T >= 4 && Math.random() < .25) G.parts.push({ x: hx + (P.flip ? -2 : 2), y: hy - len * K, vx: rand(-6, 6), vy: -rand(4, 12), life: .4, max: .4, col: L.col, sz: 1 });
      tipX = Math.sin(.5) * len; tipY = -len;
    } else if(wt === "orbe"){
      // orbe: flutua acima da mão, girando; avança ao lançar
      const fy = Math.sin(t * 3) * .8, R = 2.2 + T * .3 + chg * 1.5, ox = 1 + k * 3, oy = -8 + fy - k * 1;
      const gr = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 2.4); gr.addColorStop(0, `rgba(154,208,255,${.5 + chg * .3})`); gr.addColorStop(1, "rgba(154,208,255,0)"); ctx.fillStyle = gr; ctx.fillRect(ox - R * 2.4, oy - R * 2.4, R * 4.8, R * 4.8);
      ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(ox, oy, R + .5, 0, 7); ctx.fill(); ctx.fillStyle = L.col; ctx.beginPath(); ctx.arc(ox, oy, R, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(ox - R * .5, oy - R * .6, 1, 1);
      ctx.strokeStyle = T >= 4 ? "#ffd27a" : L.col2; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(ox, oy, R + 2, .9, t * 2.5, 0, 7); ctx.stroke();
      if(T === 5){ ctx.strokeStyle = "#c080ff"; ctx.beginPath(); ctx.ellipse(ox, oy, R + 3, 1.2, -t * 1.8, 0, 7); ctx.stroke(); }
      tipX = ox; tipY = oy;
    } else {
      const lift = -k * 3 + Math.sin(t * 2.5) * .4 - chg * 2, len = [0, 13, 14, 15, 16, 17][T];
      ctx.rotate(-.35 * k);
      ol(0, -len + 3 + lift, 1.5, len, T >= 3 ? "#4a3a5a" : "#6b3e1f");
      if(T >= 2) ol(-.5, -len + 5 + lift, 2.5, 1, "#c8a040");
      const oy = -len + 1 + lift, gl = 2.2 + T * .25 + k * 1.6 + chg * 1.4 + Math.sin(t * 4) * .3;
      if(T >= 3){ ctx.fillStyle = "#1a1424"; for(const s of [-1, 1]){ ctx.beginPath(); ctx.moveTo(.75 + s * 1.2, oy + 2.5); ctx.lineTo(.75 + s * 3.4, oy - 2.5); ctx.lineTo(.75 + s * 2.2, oy + 2.8); ctx.fill(); } ctx.fillStyle = T === 5 ? "#c080ff" : "#bff8ff"; for(const s of [-1, 1]){ ctx.beginPath(); ctx.moveTo(.75 + s * 1.3, oy + 2); ctx.lineTo(.75 + s * 3, oy - 1.8); ctx.lineTo(.75 + s * 2, oy + 2.2); ctx.fill(); } }
      ctx.fillStyle = `rgba(125,249,255,${.3 + T * .05})`; ctx.beginPath(); ctx.arc(.75, oy, gl + 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(.75, oy, gl + .5, 0, 7); ctx.fill();
      ctx.fillStyle = L.col; ctx.beginPath(); ctx.arc(.75, oy, gl, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(.75 - gl * .5, oy - gl * .6, 1, 1);
      if(T >= 4){ ctx.strokeStyle = "#ffd27a"; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(.75, oy, gl + 3, 1.4, t * 2, 0, 7); ctx.stroke(); }
      tipX = .75; tipY = oy;
    }
  }
  // reflexo das melhorias (+3 em diante): um brilho que passa pela arma
  if(L.up >= 3){ const ph = (t * .8) % 2.2; if(ph < 1){ ctx.globalAlpha = .7 * Math.sin(ph * Math.PI); px(tipX - 1, tipY + (1 - ph) * 10 - 2, 2, 2, "#ffffff"); ctx.globalAlpha = 1; } }
  ctx.restore();
  // pontos do mundo (a ponta da arma) para brilhos e partículas
  const ca = Math.cos(0), wx = hx + (P.flip ? -tipX : tipX) * K, wy = hy + tipY * K * .9;
  const glow = RAR_GLOW[L.r];
  if(glow && L.r >= 3){ const g = ctx.createRadialGradient(wx, wy, 0, wx, wy, 7 + L.r); g.addColorStop(0, `rgba(${glow},${.35 + Math.sin(t * 4) * .1})`); g.addColorStop(1, `rgba(${glow},0)`); ctx.fillStyle = g; ctx.fillRect(wx - 12, wy - 12, 24, 24); }
  if(glow && Math.random() < (L.r >= 4 ? .3 : L.r >= 3 ? .15 : .05)) G.parts.push({ x: wx + rand(-3, 3), y: wy + rand(-3, 3), vx: rand(-6, 6), vy: rand(-14, -4), life: .6, max: .6, col: `rgb(${glow})`, sz: 1 });
  if(L.r >= 4 && atk >= 0 && Math.random() < .6) G.parts.push({ x: wx, y: wy, vx: 0, vy: 0, life: .35, max: .35, col: "#ffe066", sz: 1.6 });
  const E = L.el && EL_FX[L.el];
  if(E && Math.random() < .35){ const tr = (typeof ench === "function" && ench()) ? ench().t : 1; for(let i = 0; i < tr; i++) G.parts.push({ x: wx + rand(-3, 3), y: wy + rand(-2, 4), vx: rand(-8, 8), vy: E[2] + rand(-6, 6), life: .5, max: .5, col: Math.random() < .5 ? E[0] : E[1], sz: 1.1 }); }
}
