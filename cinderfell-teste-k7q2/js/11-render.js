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
  SCALE = Math.max(2, Math.round(Math.min(W, H) / (TS * 11)));
}
function drawSpr(name, x, fy, flip, flash, sc = 1, alpha = 1, frame = 0, rot = 0, sx = 1, sy = 1){
  const s = SPR[name], f = Math.min(frame, s.frames.length - 1), img = flash ? s.whites[f] : s.frames[f], w = s.w * sc, h = s.h * sc;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(Math.round(x), Math.round(fy));
  if(rot) ctx.rotate(rot);
  ctx.scale(flip ? -sx : sx, sy);
  ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}
function shadow(x, y, rx){ ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .35, 0, 0, Math.PI * 2); ctx.fill(); }
function inView(x, y, m = 24){ const c = G.cam; return x > c.x - m && x < c.x + c.vw + m && y > c.y - m && y < c.y + c.vh + m + 20; }

function render(){
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0d0a14"; ctx.fillRect(0, 0, cv.width, cv.height);
  if(G.scene){ drawScene(); return; }
  const A = G.area, P = G.P;
  if(!A || !P) return;
  const S = SCALE * DPR, vw = cv.width / S, vh = cv.height / S, mw = A.w * TS, mh = A.h * TS, t = G.t, w = G.wx;
  let cx = mw < vw ? (mw - vw) / 2 : clamp(P.x - vw / 2, 0, mw - vw);
  let cy = mh < vh ? (mh - vh) / 2 : clamp(P.y - vh / 2, 0, mh - vh);
  if(G.shake > 0){ cx += rand(-G.shake, G.shake) / SCALE; cy += rand(-G.shake, G.shake) / SCALE; }
  cx = Math.round(cx * S) / S; cy = Math.round(cy * S) / S;
  G.cam = { x: cx, y: cy, vw, vh };
  ctx.setTransform(S, 0, 0, S, -cx * S, -cy * S);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(A.bg, 0, 0);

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
  drawTower(list); drawMainObjs(list); if(typeof drawMinaObjs === "function") drawMinaObjs(list); if(A.id === TOWER_DOOR.area) list.push({ y: TOWER_DOOR.y * TS + 2, f: drawTowerDoor });
  for(const r of A.runes || []) list.push({ y: r.y * TS, f: () => drawRune(r) });
  for(const e of G.enemies) list.push({ y: e.y, f: () => drawEnemy(e) });
  list.push({ y: P.y, f: drawPlayer });
  if(petAlive()) list.push({ y: G.pet.y, f: drawPet });
  if(A.cage){ const cg = A.cage; list.push({ y: cg.y * TS + 8, f: drawCage }); }
  const tsw = .02 + w.wind * .05;
  for(const tr of A.trees){
    if(!inView(tr.x + 8, tr.y, 30)) continue;
    list.push({ y: tr.y + 13, f: () => { const k = Math.sin(t * 1.3 + tr.ph) * tsw + Math.sin(t * 3.1 + tr.ph * 2) * tsw * .3; ctx.save(); ctx.translate(tr.x + 8, tr.y + 13); ctx.transform(1, 0, -k, 1, 0, 0); ctx.drawImage(tr.img, -11, -20); ctx.restore(); } });
  }
  list.sort((a, b2) => a.y - b2.y);
  for(const o of list) o.f();

  // projéteis
  for(const p of G.projs){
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
      ctx.fillStyle = "rgba(176,122,224,.4)"; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5 + Math.sin(t * 30) * .8, 0, 7); ctx.fill();
      ctx.fillStyle = "#e6d0ff"; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
    } else if(p.k === "rock"){
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(G.t * 6); ctx.fillStyle = "#1a1424"; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = "#9a968a"; ctx.fillRect(-3, -3, 6, 6); ctx.fillStyle = "#b8b4a8"; ctx.fillRect(-3, -3, 3, 2); ctx.restore();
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
      ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(f.x, f.y - 2, f.r, f.ang - 1.1, f.ang + 1.1); ctx.stroke();
      ctx.strokeStyle = `rgba(200,230,255,${k * .6})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(f.x, f.y - 2, f.r - 4, f.ang - .9, f.ang + .9); ctx.stroke();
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
  drawSkillAir(); drawHazardsAir();
  for(const p of G.parts){ ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
  ctx.globalAlpha = 1;
  // fumaça das chaminés
  for(const s of G.smoke){ ctx.fillStyle = `rgba(215,215,220,${Math.max(0, s.life / 2.4) * .28})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
  // chamas dos lampiões
  for(const l of A.lamps){ if(!inView(l.x, l.y)) continue; const fl = Math.sin(t * 13 + l.x) * .5 + Math.sin(t * 7.3 + l.y) * .5; ctx.fillStyle = "#ffb347"; ctx.fillRect(l.x - 1, l.y - 1 + fl * .4, 2, 2); ctx.fillStyle = "#fff2a8"; ctx.fillRect(l.x - .5, l.y - .5 + fl * .4, 1, 1); }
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
  drawNightOverlay(cx, cy, vw, vh);
  // luzes quentes (lampiões, janelas, vaga-lumes, magia)
  const glow = clamp(.25 + dark * 1.6, .25, 1);
  ctx.globalCompositeOperation = "lighter";
  const light = (x, y, r, col, a) => { if(!inView(x, y, r)) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  for(const l of A.lamps) light(l.x, l.y, (l.small ? 16 : 26) + Math.sin(t * 9 + l.x) * 1.5, "255,180,80", .32 * glow);
  if(dark > .15) for(const wn of A.wins) light(wn.x, wn.y + 4, 14, "255,190,90", .25 * glow);
  for(const p of G.projs) if(p.k !== "arrow" && p.k !== "earrow" && p.k !== "axe") light(p.x, p.y, p.k === "fire" ? 30 : 18, p.k === "fire" ? "255,140,50" : "190,140,255", .35);
  for(const f of G.fx) if(f.k === "boom") light(f.x, f.y, f.r * 1.6, "255,150,60", .5 * f.life / f.max);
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
  drawSpr(n.spr, n.x, n.y + n.r + 1 + bob, n.flip, false, n.sc || 1, 1, fr, n.moving ? Math.sin((t * 6 + ph) * Math.PI) * .05 : 0, 2 - br, br);
  const qm = questMarkFor(n); if(qm) drawQuestMark(n.x, n.y - 16, qm);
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
  drawAura();
  if(useMouse() && G.mode === "play"){ // seta de mira (computador)
    const a = Math.atan2(P.face.y, P.face.x), cx = P.x + Math.cos(a) * 11, cy = P.y + P.r - 1 + Math.sin(a) * 6;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, .55); ctx.rotate(a); ctx.globalAlpha = .55 + Math.sin(t * 6) * .15;
    ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-2, -3); ctx.lineTo(-1, 0); ctx.lineTo(-2, 3); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  drawSpr(SPR.hero ? "hero" : C.spr, P.x, P.y + P.r + 1 + bob - (P.lz || 0), P.flip, false, 1, blink ? .35 : 1, fr, rot, sx, sy);
  const W0 = G.eq.arma ? itemDef(G.eq.arma) : { col: "#e8f0ff", col2: "#8a5a2b" }, legend = G.eq.arma && G.eq.arma.r >= 3;
  // arma animada na mão
  const hx = P.x + (P.flip ? -5 : 5), hy = P.y + bob + 1 - (P.lz || 0);
  ctx.save(); ctx.translate(Math.round(hx), Math.round(hy)); if(P.flip) ctx.scale(-1, 1);
  if(P.cls === "guerreiro"){
    const ang = atk >= 0 ? -2.2 + atk * 3.6 : -.25 + Math.sin(t * 3) * .05;
    ctx.rotate(ang);
    ctx.fillStyle = "#1a1424"; ctx.fillRect(-1.5, -12, 3, 11); ctx.fillStyle = W0.col; ctx.fillRect(-.5, -12, 1, 10);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-.5, -12, 1, 2); ctx.fillStyle = "#f2c230"; ctx.fillRect(-2.5, -2, 5, 1.5); ctx.fillStyle = "#6b3e1f"; ctx.fillRect(-.5, -.5, 1, 3);
  } else if(P.cls === "arqueiro"){
    const pull = atk >= 0 ? Math.sin(atk * Math.PI) * 3 : 0;
    ctx.strokeStyle = W0.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-2, -3, 6, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = "#ddd"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(.2, -8.6); ctx.lineTo(.2 - pull, -3); ctx.lineTo(.2, 2.6); ctx.stroke();
    if(pull > .5){ ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-pull, -3.5, 8, 1); }
  } else {
    const k = atk >= 0 ? Math.sin(atk * Math.PI) : 0, lift = -k * 3 + Math.sin(t * 2.5) * .4;
    ctx.rotate(-.35 * k);
    ctx.fillStyle = "#6b3e1f"; ctx.fillRect(0, -10 + lift, 1.5, 13);
    const gl = 2.2 + k * 1.6 + Math.sin(t * 4) * .3;
    ctx.fillStyle = "rgba(125,249,255,.35)"; ctx.beginPath(); ctx.arc(.7, -11 + lift, gl + 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = W0.col; ctx.beginPath(); ctx.arc(.7, -11 + lift, gl, 0, 7); ctx.fill();
    if(Math.random() < .08) G.parts.push({ x: hx + (P.flip ? -1 : 1), y: hy - 11 + lift, vx: rand(-6, 6), vy: rand(-14, -4), life: .5, max: .5, col: "#bff8ff", sz: 1 });
  }
  ctx.restore();
  if(legend && Math.random() < .2) G.parts.push({ x: hx + rand(-3, 3), y: hy - rand(2, 12), vx: rand(-5, 5), vy: -10, life: .5, max: .5, col: RAR[G.eq.arma.r].col, sz: 1 });
  drawPlayerStatus();
}
function drawEnemy(e){
  const sc = e.sc || 1, fy = e.y + e.r + 1, t = e.t;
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
  drawSpr(e.d.spr, e.x, fy + bob, e.flip, flash, sc, alpha, fr, rot, sx, sy);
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
