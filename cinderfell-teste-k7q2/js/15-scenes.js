"use strict";
/* =========================================================
   CENAS ANIMADAS (abertura e história)
   ========================================================= */
function mkScene(k){ return { k, t: 0, dt: .016, parts: [], mon: [], birds: [], flash: 0, eyes: 0, nextBolt: rand(1.5, 4), bolt: null, monT: 0 }; }
const STARS = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random() * .7, s: Math.random() * 1.5 + .4, p: Math.random() * 6 }));
function sSky(cols){ const g = ctx.createLinearGradient(0, 0, 0, H); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40); }
function sStars(a, t){ ctx.fillStyle = "#fff"; for(const s of STARS){ ctx.globalAlpha = a * (.35 + .65 * Math.abs(Math.sin(t * 1.3 + s.p))); ctx.fillRect(s.x * W, s.y * H, s.s, s.s); } ctx.globalAlpha = 1; }
function sGlow(x, y, r, col, a){ if(r <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function sMoon(x, y, r, col){ sGlow(x, y, r * 3.2, "255,235,190", .3); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .2, r * .25, 0, 7); ctx.arc(x + r * .35, y + r * .3, r * .18, 0, 7); ctx.fill(); }
function ridgeY(y0, amp, seed, off, x){ const u = (x + off) * .0045; return y0 - (Math.sin(u * 1.3 + seed) * .5 + Math.sin(u * 3.1 + seed * 2) * .3 + Math.sin(u * 7.7 + seed * 3) * .2) * amp; }
function sRidge(y0, amp, seed, off, col, step = 5){ ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-20, H + 20); for(let x = -20; x <= W + 20 + step; x += step) ctx.lineTo(x, ridgeY(y0, amp, seed, off, x)); ctx.lineTo(W + 20, H + 20); ctx.closePath(); ctx.fill(); }
function sCastle(cx, by, s, col, lit, t, flag){
  const R = (x, y, w, h) => ctx.fillRect(cx + x * s, by - y * s, w * s, h * s);
  ctx.fillStyle = col;
  R(-30, 18, 60, 18); for(let i = -30; i < 30; i += 6) R(i, 21, 3, 3);
  [[-34, 34, 10], [24, 34, 10], [-8, 50, 16]].forEach(([x, h, w]) => { R(x, h, w, h); for(let i = 0; i < w; i += 4) R(x + i, h + 3, 2, 3); });
  const roof = (x0, y0, x1, ap) => { ctx.beginPath(); ctx.moveTo(cx + x0 * s, by - y0 * s); ctx.lineTo(cx + (x0 + x1) / 2 * s, by - ap * s); ctx.lineTo(cx + x1 * s, by - y0 * s); ctx.fill(); };
  roof(-35, 37, -23, 50); roof(23, 37, 35, 50); roof(-9, 53, 9, 72);
  if(flag){
    R(-.5, 81, 1, 9); ctx.fillStyle = flag; ctx.beginPath(); ctx.moveTo(cx + .5 * s, by - 81 * s);
    for(let i = 0; i <= 9; i++) ctx.lineTo(cx + (.5 + i) * s, by - (81 - Math.sin(t * 5 - i * .7) * 1.2) * s);
    for(let i = 9; i >= 0; i--) ctx.lineTo(cx + (.5 + i) * s, by - (77 - Math.sin(t * 5 - i * .7) * 1.2) * s);
    ctx.fill();
  }
  if(lit){ ctx.fillStyle = `rgba(255,200,90,${.75 + Math.sin(t * 3) * .2})`; [[-31, 26], [27, 26], [-3, 42], [2, 42], [-20, 12], [17, 12], [-1, 30]].forEach(([x, y]) => R(x, y, 2, 3)); }
}
function sFog(y, t, a){ ctx.globalAlpha = a; for(let i = 0; i < 7; i++){ const x = ((i * .21 + t * .012 * (1 + i % 3 * .4)) % 1.4 - .2) * W; ctx.drawImage(FOGIMG, x - 170, y - 34 + Math.sin(t * .3 + i) * 8, 340, 76); } ctx.globalAlpha = 1; }
function sSpr(name, x, fy, sc, fr = 0, flip = false, sil = null, br = 1){
  const img = sil ? silhouette(name, sil)[fr] : SPR[name].frames[fr], w = 16 * sc * (2 - br), h = 16 * sc * br;
  ctx.save(); ctx.translate(Math.round(x), Math.round(fy)); if(flip) ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}
function sEmbers(S, dt, col, rate){
  if(Math.random() < rate * dt) S.parts.push({ x: rand(0, W), y: H + 6, vx: rand(-10, 10), vy: -rand(25, 70), life: rand(3, 6), max: 6, s: rand(1, 2.6), c: col });
  for(const p of S.parts){ p.x += (p.vx + Math.sin(S.t * 2 + p.y * .02) * 14) * dt; p.y += p.vy * dt; p.life -= dt; ctx.fillStyle = `rgba(${p.c},${Math.max(0, p.life / p.max)})`; ctx.fillRect(p.x, p.y, p.s, p.s); }
  S.parts = S.parts.filter(p => p.life > 0);
}
function sBolt(S, dt, every, eyes){
  S.nextBolt -= dt;
  if(S.nextBolt <= 0){
    S.nextBolt = rand(every * .6, every * 1.4); S.flash = 1; if(eyes) S.eyes = 2.4;
    const pts = []; let x = rand(W * .15, W * .85), y = -5; while(y < H * .55){ pts.push([x, y]); x += rand(-28, 28); y += rand(14, 34); } pts.push([x, y]);
    S.bolt = { pts, life: .28 };
    if(actx && actx.state === "running") setTimeout(() => SFX.thunder(), 180);
  }
  if(S.bolt && S.bolt.life > 0){
    S.bolt.life -= dt; ctx.strokeStyle = `rgba(255,235,255,${Math.min(1, S.bolt.life * 4)})`; ctx.lineWidth = 3;
    ctx.beginPath(); S.bolt.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = "#fff"; ctx.stroke();
  }
}
function sEyes(x, y, size, a){
  if(a <= 0) return; a = Math.min(1, a);
  for(const ex of [x - size * 1.3, x + size * 1.3]){
    sGlow(ex, y, size * 2.6, "255,30,20", .4 * a);
    ctx.fillStyle = `rgba(255,50,30,${a})`; ctx.beginPath(); ctx.ellipse(ex, y, size, size * .38, ex < x ? .22 : -.22, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,235,140,${a})`; ctx.fillRect(ex - 1.5, y - size * .3, 3, size * .6);
  }
}
function sBirds(S, dt, col){
  if(S.birds.length < 6 && Math.random() < dt * .8) S.birds.push({ x: -20, y: rand(H * .12, H * .4), v: rand(30, 55), p: rand(0, 6), s: rand(3, 6) });
  ctx.strokeStyle = col; ctx.lineWidth = 1.5;
  for(const b of S.birds){ b.x += b.v * dt; const f = Math.sin(S.t * 9 + b.p) * b.s * .6; ctx.beginPath(); ctx.moveTo(b.x - b.s, b.y - f); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + b.s, b.y - f); ctx.stroke(); }
  S.birds = S.birds.filter(b => b.x < W + 30);
}
const heroSpr = () => G.P ? (SPR.hero ? "hero" : clsSpr(G.P.cls, G.P.sex)) : "warrior";
const heroScale = () => Math.max(3, Math.round(Math.min(W, H) / 105));

const SCENES = {
  title(S, t, dt){
    sSky(["#090619", "#231340", "#5a2240", "#8a3a3a"]); sStars(1, t);
    sMoon(W * .9, H * .17, Math.min(W, H) * .065, "#f4e9c8");
    ctx.fillStyle = "rgba(20,10,35,.55)"; for(let i = 0; i < 5; i++){ const x = ((i * .27 + t * .006) % 1.3 - .15) * W; ctx.beginPath(); ctx.ellipse(x, H * (.12 + i * .05), 90, 14, 0, 0, 7); ctx.fill(); }
    sBolt(S, dt, 9, true); sEyes(W * .42, H * .2, Math.min(W, H) * .022, S.eyes); S.eyes -= dt;
    sRidge(H * .6, H * .14, 1, t * 3, "#24163d");
    const s = Math.max(1.1, Math.min(W, H) / 250);
    sCastle(W * .76, ridgeY(H * .6, H * .14, 1, t * 3, W * .76) + 6, s, "#150d26", true, t, "#7a1f1f");
    sRidge(H * .73, H * .1, 4, t * 8, "#170f2a"); sFog(H * .72, t, .2);
    sRidge(H * .9, H * .07, 7, t * 16, "#0b0716");
    const hs = heroScale();
    [["warrior", .12, 0], ["mage", .19, 1], ["archer", .26, 2]].forEach(([n, fx, i]) => { const x = W * fx; sSpr(n, x, ridgeY(H * .9, H * .07, 7, t * 16, x) + 3, hs, 0, i === 2, null, 1 + Math.sin(t * 2.5 + i) * .03); });
    sEmbers(S, dt, "255,140,60", 14);
  },
  reino(S, t, dt){
    sSky(["#3d7fd6", "#8cc4f2", "#e8f2ff"]);
    const sx = W * .18, sy = H * .2; sGlow(sx, sy, 160, "255,245,200", .55);
    ctx.strokeStyle = "rgba(255,250,220,.25)"; ctx.lineWidth = 3; for(let i = 0; i < 12; i++){ const a = i / 12 * 6.283 + t * .15; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 40, sy + Math.sin(a) * 40); ctx.lineTo(sx + Math.cos(a) * 75, sy + Math.sin(a) * 75); ctx.stroke(); }
    ctx.fillStyle = "#fff8de"; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)"; for(let i = 0; i < 5; i++){ const x = ((i * .29 + t * .01) % 1.3 - .15) * W, y = H * (.12 + (i % 3) * .08); for(const [dx, dy, r] of [[0, 0, 22], [22, 4, 16], [-20, 6, 14], [8, -10, 15]]){ ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); } }
    sRidge(H * .58, H * .12, 2, t * 2, "#7aa3c4");
    const s = Math.max(1.1, Math.min(W, H) / 260);
    sCastle(W * .62, ridgeY(H * .58, H * .12, 2, t * 2, W * .62) + 6, s, "#8f94ad", false, t, "#c0392b");
    sRidge(H * .72, H * .09, 5, t * 5, "#5aa648"); sRidge(H * .86, H * .06, 8, t * 10, "#3f8a32");
    for(let i = 0; i < 4; i++){ const x = W * (.12 + i * .22), y = ridgeY(H * .86, H * .06, 8, t * 10, x); ctx.fillStyle = "#2f7a33"; ctx.beginPath(); ctx.arc(x, y - 14, 14, 0, 7); ctx.fill(); ctx.fillStyle = "#6b3e1f"; ctx.fillRect(x - 2, y - 4, 4, 8); }
    sBirds(S, dt, "#2a2a40");
  },
  trevas(S, t, dt){
    sSky(["#120203", "#3a0707", "#7a1a10", "#c0401a"]);
    const cx = W * .5, cy = H * .26;
    for(let i = 0; i < 46; i++){ const a = i * 2.4 + t * (.12 + (i % 5) * .02), r = 30 + i * 7; ctx.fillStyle = `rgba(${15 + i % 3 * 8},3,6,.45)`; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r * .45, 40 + i, 14 + i * .3, a * .2, 0, 7); ctx.fill(); }
    S.eyes = Math.max(S.eyes, Math.min(1, (t - 1) / 2));
    ctx.fillStyle = `rgba(5,0,0,${.6 * Math.min(1, t / 2)})`; ctx.beginPath(); ctx.moveTo(cx, cy - H * .16); ctx.quadraticCurveTo(cx + W * .2, cy, cx + W * .28, H * .62); ctx.lineTo(cx - W * .28, H * .62); ctx.quadraticCurveTo(cx - W * .2, cy, cx, cy - H * .16); ctx.fill();
    sEyes(cx, cy, Math.min(W, H) * .035, S.eyes); S.eyes -= dt * .2;
    sBolt(S, dt, 3.2, false);
    sRidge(H * .66, H * .14, 3, t * 3, "#1a0505");
    const tx = W * .5, ty = ridgeY(H * .66, H * .14, 3, t * 3, tx) + 4, ts = Math.max(1, Math.min(W, H) / 300);
    ctx.fillStyle = "#0d0202"; ctx.beginPath(); ctx.moveTo(tx - 14 * ts, ty); ctx.lineTo(tx - 8 * ts, ty - 90 * ts); ctx.lineTo(tx - 12 * ts, ty - 100 * ts); ctx.lineTo(tx, ty - 130 * ts); ctx.lineTo(tx + 12 * ts, ty - 100 * ts); ctx.lineTo(tx + 8 * ts, ty - 90 * ts); ctx.lineTo(tx + 14 * ts, ty); ctx.fill();
    ctx.fillStyle = `rgba(255,40,20,${.7 + Math.sin(t * 4) * .3})`; ctx.fillRect(tx - 2 * ts, ty - 105 * ts, 4 * ts, 6 * ts);
    sRidge(H * .84, H * .06, 6, t * 8, "#0a0202");
    sEmbers(S, dt, "255,70,40", 30);
  },
  ataque(S, t, dt){
    sSky(["#0e0712", "#3a1022", "#9a3a1a", "#d0601a"]); sStars(.4, t);
    sRidge(H * .62, H * .1, 2, t * 3, "#2a0f18");
    const gy = H * .78, s = Math.max(1, Math.min(W, H) / 320);
    for(let i = 0; i < 6; i++){
      const x = W * (.06 + i * .17), w = (40 + (i % 3) * 10) * s, h = (26 + (i % 2) * 8) * s;
      sGlow(x + w / 2, gy - h, 90 * s, "255,120,40", .35 + Math.sin(t * 6 + i) * .08);
      ctx.fillStyle = "#140709"; ctx.fillRect(x, gy - h, w, h + 2); ctx.beginPath(); ctx.moveTo(x - 4 * s, gy - h); ctx.lineTo(x + w / 2, gy - h - 22 * s); ctx.lineTo(x + w + 4 * s, gy - h); ctx.fill();
      ctx.fillStyle = `rgba(255,170,60,${.7 + Math.sin(t * 9 + i) * .3})`; ctx.fillRect(x + w * .3, gy - h * .6, 5 * s, 6 * s);
      if(Math.random() < dt * 22) S.parts.push({ x: x + w / 2 + rand(-w * .4, w * .4), y: gy - h - rand(0, 14 * s), vx: rand(-6, 6), vy: -rand(30, 70), life: rand(.6, 1.2), max: 1.2, s: rand(2, 5) * s, fire: true });
    }
    for(const p of S.parts){ p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; const k = p.life / p.max; ctx.fillStyle = k > .5 ? `rgba(255,${150 + k * 100 | 0},60,${k})` : `rgba(60,40,40,${k * .8})`; ctx.fillRect(p.x, p.y, p.s * (k > .5 ? 1 : 2), p.s * (k > .5 ? 1 : 2)); }
    S.parts = S.parts.filter(p => p.life > 0);
    ctx.fillStyle = "#0a0508"; ctx.fillRect(-20, gy, W + 40, H);
    S.monT -= dt; if(S.monT <= 0){ S.monT = rand(.35, .8); S.mon.push({ k: pick(["goblin", "wolf", "goblin", "goblinA"]), x: -30, v: rand(110, 190), p: rand(0, 6) }); }
    const hs = heroScale();
    for(const m of S.mon){ m.x += m.v * dt; const ph = t * 10 + m.p; sSpr(m.k, m.x, gy + 2 - Math.abs(Math.sin(ph * Math.PI / 2)) * 4, hs, Math.floor(ph) % 2 ? 1 : 2, false, "#000"); }
    S.mon = S.mon.filter(m => m.x < W + 60);
  },
  heroi(S, t, dt){
    sSky(["#1d2050", "#7a4a7a", "#ff9a6a", "#ffd08a"]); sStars(Math.max(0, .5 - t * .05), t);
    const sx = W * .72, sy = H * .66 - Math.min(t, 8) * 4; sGlow(sx, sy, 220, "255,210,140", .6);
    ctx.fillStyle = "#fff0c8"; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,240,200,.06)"; for(let i = 0; i < 6; i++){ const a = -2.2 + i * .25 + Math.sin(t * .3) * .05; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * W, sy + Math.sin(a) * W); ctx.lineTo(sx + Math.cos(a + .08) * W, sy + Math.sin(a + .08) * W); ctx.fill(); }
    sRidge(H * .66, H * .1, 3, t * 2, "#5a3a6a");
    sCastle(W * .88, ridgeY(H * .66, H * .1, 3, t * 2, W * .88) + 4, Math.max(.6, Math.min(W, H) / 520), "#3a2448", true, t, "#7a1f1f");
    ctx.fillStyle = "#1f3a24"; ctx.beginPath(); ctx.moveTo(-20, H + 20); ctx.lineTo(-20, H * .7); ctx.quadraticCurveTo(W * .3, H * .66, W * .55, H * .86); ctx.lineTo(W + 20, H * .9); ctx.lineTo(W + 20, H + 20); ctx.fill();
    const hx = W * .3, hy = H * .69 + 2, hs = Math.round(heroScale() * 1.15);
    ctx.strokeStyle = "#2f5a34"; ctx.lineWidth = 2; ctx.beginPath();
    for(let i = 0; i < 60; i++){ const x = i / 60 * W * .55, y = H * .7 + (x / (W * .55)) ** 2 * H * .16 - (x < W * .3 ? (W * .3 - x) / (W * .3) * H * .04 : 0); const s2 = Math.sin(t * 2 + i) * 4; ctx.moveTo(x, y + 4); ctx.lineTo(x + s2, y - 8); }
    ctx.stroke();
    sSpr(heroSpr(), hx, hy, hs, 0, false, null, 1 + Math.sin(t * 2.2) * .025);
    sBirds(S, dt, "#3a2040");
    if(Math.random() < dt * 6) S.parts.push({ x: -10, y: rand(H * .3, H * .9), vx: rand(60, 110), vy: rand(-10, 10), life: 8, max: 8, s: 2, c: pick(["255,160,190", "255,230,150"]) });
    for(const p of S.parts){ p.x += p.vx * dt; p.y += (p.vy + Math.sin(t * 3 + p.x * .05) * 12) * dt; p.life -= dt; ctx.fillStyle = `rgba(${p.c},.8)`; ctx.fillRect(p.x, p.y, p.s, p.s * .7); }
    S.parts = S.parts.filter(p => p.life > 0 && p.x < W + 20);
  },
  capitulo(S, t, dt){
    const g = ctx.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .45, Math.max(W, H) * .7); g.addColorStop(0, "#2a1a45"); g.addColorStop(1, "#050308"); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    const s = Math.max(2, Math.min(W, H) / 120), cx = W / 2, top = H * .12, len = H * .5;
    ctx.globalAlpha = .38;
    sGlow(cx, top + len * .5, len * .8, "255,220,150", .15 + Math.sin(t * 2) * .05);
    ctx.fillStyle = "#1a1424"; ctx.fillRect(cx - 4 * s, top, 8 * s, len); ctx.fillStyle = "#cdd6e6"; ctx.fillRect(cx - 3 * s, top + s, 6 * s, len - s); ctx.fillStyle = "#eef3fb"; ctx.fillRect(cx - 3 * s, top + s, 2 * s, len - s);
    ctx.beginPath(); ctx.moveTo(cx - 4 * s, top + s); ctx.lineTo(cx, top - 8 * s); ctx.lineTo(cx + 4 * s, top + s); ctx.fillStyle = "#cdd6e6"; ctx.fill();
    ctx.fillStyle = "#f2c230"; ctx.fillRect(cx - 14 * s, top + len, 28 * s, 4 * s); ctx.fillStyle = "#6b3e1f"; ctx.fillRect(cx - 2.5 * s, top + len + 4 * s, 5 * s, 16 * s); ctx.fillStyle = "#f2c230"; ctx.fillRect(cx - 4 * s, top + len + 20 * s, 8 * s, 5 * s);
    ctx.globalAlpha = 1;
    const gy = top + ((t * .5) % 1.4) * len; ctx.globalAlpha = .5; const gg = ctx.createLinearGradient(0, gy - 30, 0, gy + 30); gg.addColorStop(0, "rgba(255,255,255,0)"); gg.addColorStop(.5, "rgba(255,255,255,.85)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(cx - 3 * s, Math.max(top, gy - 30), 6 * s, 60);
    ctx.globalAlpha = 1;
    sEmbers(S, dt, "255,215,120", 22);
  },
  vitoria(S, t, dt){
    sSky(["#2a3a5a", "#e0a070", "#ffe0a0"]);
    const sx = W * .5, sy = H * .42; sGlow(sx, sy, 260, "255,220,150", .6);
    ctx.fillStyle = "rgba(255,240,200,.07)"; for(let i = 0; i < 8; i++){ const a = 1.2 + i * .1 + Math.sin(t * .4 + i) * .02; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * W, sy + Math.sin(a) * W); ctx.lineTo(sx + Math.cos(a + .04) * W, sy + Math.sin(a + .04) * W); ctx.fill(); }
    const trees = (y, col, sz, off) => { ctx.fillStyle = col; for(let x = -30; x < W + 40; x += sz * 1.3){ const xx = x + ((off * 37) % (sz * 1.3)); ctx.beginPath(); ctx.moveTo(xx - sz * .6, y); ctx.lineTo(xx, y - sz * 2.2 - Math.sin(xx) * sz * .4); ctx.lineTo(xx + sz * .6, y); ctx.fill(); } ctx.fillRect(-20, y, W + 40, H); };
    trees(H * .7, "#2c3f3a", 26, 1); trees(H * .82, "#1a2a20", 36, 2);
    S.monT -= dt; if(S.monT <= 0){ S.monT = rand(.5, 1.1); S.mon.push({ k: pick(["goblin", "goblinA"]), x: W * .35, v: rand(90, 150), p: rand(0, 6) }); }
    const hs = Math.max(2, heroScale() - 1);
    for(const m of S.mon){ m.x += m.v * dt; const ph = t * 12 + m.p; sSpr(m.k, m.x, H * .82 + 2 - Math.abs(Math.sin(ph * Math.PI / 2)) * 3, hs, Math.floor(ph) % 2 ? 1 : 2, false, "#000"); }
    S.mon = S.mon.filter(m => m.x < W + 40);
    ctx.fillStyle = "#0f1a14"; ctx.fillRect(-20, H * .9, W + 40, H);
  },
  medalhao(S, t, dt){
    const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, "#2a1040"); g.addColorStop(1, "#05020a"); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    const cx = W / 2, cy = H * .42, sz = Math.min(W, H) * .34, pulse = 1 + Math.sin(t * 2.4) * .04;
    sGlow(cx, cy, sz * 1.6 * pulse, "170,80,255", .45);
    ctx.fillStyle = "#c9a0ff"; for(let i = 0; i < 14; i++){ const a = i / 14 * 6.283 + t * .5, r = sz * .78; ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a); ctx.globalAlpha = .5 + Math.sin(t * 3 + i) * .3; ctx.fillRect(-2, -5, 4, 10); ctx.fillRect(-4, -1, 8, 2); ctx.restore(); }
    ctx.globalAlpha = 1;
    const ic = iconCanvas("medalhao"); ctx.drawImage(ic, cx - sz / 2 * pulse, cy - sz / 2 * pulse, sz * pulse, sz * pulse);
    if(Math.random() < dt * 30){ const a = rand(0, 6.283), r = sz * rand(.9, 1.5); S.parts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, tx: cx, ty: cy, life: 1.2, max: 1.2 }); }
    for(const p of S.parts){ p.life -= dt; p.x += (p.tx - p.x) * dt * 1.6; p.y += (p.ty - p.y) * dt * 1.6; ctx.fillStyle = `rgba(210,160,255,${p.life / p.max})`; ctx.fillRect(p.x, p.y, 2, 2); }
    S.parts = S.parts.filter(p => p.life > 0);
  },
  aldor(S, t, dt){
    sSky(["#0a0618", "#24123e", "#4a2a6a"]); sStars(.9, t);
    sMoon(W * .82, H * .2, Math.min(W, H) * .05, "#e8dcff");
    // torres de cristal da cidade antiga
    const base = H * .78, tw = Math.max(8, W / 60);
    [[.12, .42], [.2, .3], [.28, .5], [.38, .36], [.5, .62], [.62, .4], [.7, .52], [.8, .33], [.9, .45]].forEach(([fx, fh], i) => {
      const x = W * fx, h = H * fh * .8, w = tw * (1 + (i % 3) * .3);
      ctx.fillStyle = "#1a0f2e"; ctx.fillRect(x - w / 2, base - h, w, h);
      ctx.beginPath(); ctx.moveTo(x - w / 2 - 2, base - h); ctx.lineTo(x, base - h - w * 2.2); ctx.lineTo(x + w / 2 + 2, base - h); ctx.fill();
      const g = .45 + Math.sin(t * 2 + i) * .3; ctx.fillStyle = `rgba(150,220,255,${g})`;
      for(let k = 1; k < 5; k++) ctx.fillRect(x - 1.5, base - h + k * h / 5, 3, 4);
      sGlow(x, base - h - w * 2.2, w * 2.4, "140,200,255", .25 + Math.sin(t * 1.7 + i) * .1);
    });
    sRidge(H * .86, 18, 3, t * 4, "#120a22");
    // selo e as três chaves
    const cx = W / 2, cy = H * .38, R = Math.min(W, H) * .17;
    ctx.strokeStyle = `rgba(190,140,255,${.55 + Math.sin(t * 2) * .2})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R * .7, 0, 7); ctx.stroke();
    for(let i = 0; i < 12; i++){ const a = i / 12 * 6.283 + t * .3, r0 = R * .74, r1 = R * (i % 3 ? .86 : .96); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(cx, cy, R * .3, 0, 7); ctx.stroke();
    const ks = Math.max(18, R * .45);
    for(let i = 0; i < 3; i++){ const a = i / 3 * 6.283 - t * .6, kx = cx + Math.cos(a) * R, ky = cy + Math.sin(a) * R; sGlow(kx, ky, ks * 1.4, "125,249,255", .35); ctx.drawImage(iconCanvas("chave_runa"), kx - ks / 2, ky - ks / 2, ks, ks); }
    sEmbers(S, dt, "190,150,255", 14);
  },
  doran(S, t, dt){
    sSky(["#1a0f08", "#2e1a0e", "#3a2412"]);
    ctx.fillStyle = "rgba(0,0,0,.25)"; for(let x = 0; x < W; x += 34) ctx.fillRect(x, 0, 2, H * .72);
    const wx = W * .5, wy = H * .2; ctx.fillStyle = "#0b1030"; ctx.fillRect(wx - 40, wy - 30, 80, 60); sMoon(wx + 12, wy - 6, 10, "#f4e9c8"); ctx.fillStyle = "#3a2412"; ctx.fillRect(wx - 2, wy - 30, 4, 60); ctx.fillRect(wx - 40, wy - 2, 80, 4); ctx.strokeStyle = "#1a0f08"; ctx.lineWidth = 4; ctx.strokeRect(wx - 40, wy - 30, 80, 60);
    const ty = H * .66; ctx.fillStyle = "#5a3618"; ctx.fillRect(W * .2, ty, W * .6, 12); ctx.fillStyle = "#3a2210"; ctx.fillRect(W * .23, ty + 12, 10, H); ctx.fillRect(W * .77 - 10, ty + 12, 10, H);
    ctx.fillStyle = "#120a06"; ctx.fillRect(-20, H * .9, W + 40, H);
    const hs = Math.round(heroScale() * 1.4);
    sSpr("doran", W * .3, ty, hs, 0, false, null, 1 + Math.sin(t * 2) * .02);
    sSpr(heroSpr(), W * .7, ty, hs, 0, true, null, 1 + Math.sin(t * 2.3 + 1) * .02);
    const fl = Math.sin(t * 13) * .5 + Math.sin(t * 7) * .5, cx = W * .5;
    sGlow(cx, ty - 30, 220 + fl * 10, "255,170,80", .45);
    ctx.fillStyle = "#e8e0d0"; ctx.fillRect(cx - 4, ty - 22, 8, 22); ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.ellipse(cx, ty - 28 + fl, 3.5, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff2a8"; ctx.beginPath(); ctx.ellipse(cx, ty - 26 + fl, 1.6, 3.5, 0, 0, 7); ctx.fill();
    const ms = Math.max(20, hs * 6); sGlow(cx + 40, ty - 6, ms * 1.5, "170,80,255", .3 + Math.sin(t * 3) * .1); ctx.drawImage(iconCanvas("medalhao"), cx + 40 - ms / 2, ty - ms + 2, ms, ms);
  }
};
if(typeof TEIAS_SCENES !== "undefined") Object.assign(SCENES, TEIAS_SCENES);
function drawScene(){
  const S = G.scene; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.save(); const z = 1 + Math.min(S.t, 14) * .005; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  (SCENES[S.k] || SCENES.title)(S, S.t, S.dt);
  ctx.restore();
  if(S.flash > 0){ ctx.fillStyle = `rgba(255,235,235,${S.flash * .55})`; ctx.fillRect(0, 0, W, H); S.flash = Math.max(0, S.flash - S.dt * 2.5); }
}
