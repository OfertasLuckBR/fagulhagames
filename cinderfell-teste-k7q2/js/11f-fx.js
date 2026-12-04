"use strict";
/* =========================================================
   EFEITOS DE ATAQUE (v0.29)
   - rastro da arma: a lâmina deixa um leque de luz na cor do encantamento/raridade
   - corte em lua crescente que varre de um lado para o outro (em vez de só um arco fino)
   - impacto: estrela de luz, riscos na direção do golpe e faíscas do elemento
   - golpe final do combo e golpe pesado: onda de choque no chão
   - projéteis com rastro, clarão ao disparar
   No modo Econômico os efeitos ficam mais leves.
   ========================================================= */
const ELC = { fogo: "255,140,50", gelo: "150,235,255", raio: "255,240,120" };
function weaponFxCol(){
  const L = typeof weaponLook === "function" ? weaponLook() : null;
  const cc = typeof cosChgCol === "function" ? cosChgCol() : null;
  if(L && L.el && ELC[L.el]) return ELC[L.el];
  if(L && RAR_GLOW[L.r]) return RAR_GLOW[L.r];
  if(cc){ const h = cc.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(","); }
  return "215,232,255";
}
/* ---------- rastro da arma ---------- */
function weaponTipTrack(P, B, M, tx, ty, hx, hy){
  const on = P.atkAnim > 0 || (P.castT > 0 && P.castId === "giro");
  if(!on){ P.tipH = null; return; }
  try{
    const sc = M.transformPoint(new DOMPoint(tx, ty)), w = B.inverse().transformPoint(sc);
    (P.tipH = P.tipH || []).push({ x: w.x, y: w.y, hx, hy, t: G.t });
  }catch(e){ P.tipH = null; }
}
function drawWeaponTrail(P){
  const H = P.tipH; if(!H || H.length < 2) return;
  const life = .11; while(H.length && G.t - H[0].t > life) H.shift();
  if(H.length < 2) return;
  const col = weaponFxCol(), melee = P.cls === "guerreiro";
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for(let i = 1; i < H.length; i++){
    const a = H[i - 1], b = H[i], k = 1 - (G.t - b.t) / life;
    ctx.fillStyle = `rgba(${col},${(melee ? .32 : .2) * k})`;
    ctx.beginPath(); ctx.moveTo(a.hx + (a.x - a.hx) * .35, a.hy + (a.y - a.hy) * .35); ctx.lineTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b.hx + (b.x - b.hx) * .35, b.hy + (b.y - b.hy) * .35); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = `rgba(255,255,255,.75)`; ctx.lineWidth = melee ? 1.2 : .8; ctx.lineCap = "round";
  ctx.beginPath(); H.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  ctx.restore();
  const tip = H[H.length - 1];
  if(!SET.eco && Math.random() < .5) G.parts.push({ x: tip.x, y: tip.y, vx: rand(-14, 14), vy: rand(-18, 4), life: .25, max: .25, col: `rgb(${col})`, sz: 1.1 });
}
/* ---------- corte em lua crescente ---------- */
function drawSlash2(f, k){
  const w = f.w || 1.1, sd = f.side || 1, e = 1 - k, a0 = f.ang - w, a1 = f.ang + w, span = a1 - a0;
  const hd = Math.min(1, e * 2.2), tl = Math.max(0, e * 2.2 - 1.05);          // a ponta varre rápido, a cauda vem atrás
  const head = sd > 0 ? a0 + span * hd : a1 - span * hd, tail = sd > 0 ? a0 + span * tl : a1 - span * tl;
  const lo = Math.min(head, tail), hi = Math.max(head, tail); if(hi - lo < .02) return;
  const R = f.r * (1 + e * .12), th = (f.big ? 7 : 5.2) * (1 - e * .4), col = f.col || weaponFxCol(), cx = f.x, cy = f.y - 2;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  // corpo do corte: mais grosso no meio
  const N = 14; ctx.beginPath();
  for(let i = 0; i <= N; i++){ const a = lo + (hi - lo) * i / N; ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .82); }
  for(let i = N; i >= 0; i--){ const a = lo + (hi - lo) * i / N, tk = Math.sin(i / N * Math.PI); ctx.lineTo(cx + Math.cos(a) * (R - th * tk), cy + Math.sin(a) * (R - th * tk) * .82); }
  ctx.closePath(); ctx.fillStyle = `rgba(${col},${.55 * k})`; ctx.fill();
  // fio branco na borda
  ctx.strokeStyle = `rgba(255,255,255,${.95 * k})`; ctx.lineWidth = f.big ? 2 : 1.4; ctx.beginPath();
  for(let i = 0; i <= N; i++){ const a = lo + (hi - lo) * i / N; ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .82); } ctx.stroke();
  if(f.big){ ctx.strokeStyle = `rgba(255,224,102,${.7 * k})`; ctx.lineWidth = 1; ctx.beginPath(); for(let i = 0; i <= N; i++){ const a = lo + (hi - lo) * i / N; ctx.lineTo(cx + Math.cos(a) * (R + 3), cy + Math.sin(a) * (R + 3) * .82); } ctx.stroke(); }
  ctx.restore();
  if(!SET.eco && k > .3 && Math.random() < .7){ const a = head; G.parts.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * .82, vx: Math.cos(a) * 30 + rand(-10, 10), vy: Math.sin(a) * 20 - 10, life: .22, max: .22, col: Math.random() < .5 ? "#ffffff" : `rgb(${col})`, sz: 1.2 }); }
}
/* ---------- efeitos novos ---------- */
function drawFxMore(f, k){
  if(f.k === "hitstar"){
    const r = (f.big ? 11 : 7) * (1.15 - k * .5), n = f.big ? 8 : 6;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r * 1.3); g.addColorStop(0, `rgba(255,255,255,${.85 * k})`); g.addColorStop(.4, `rgba(${f.col},${.5 * k})`); g.addColorStop(1, `rgba(${f.col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r * 1.3, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.beginPath();
    for(let i = 0; i < n * 2; i++){ const a = f.a + i * Math.PI / n, rr = i % 2 ? r * .22 : r * (i % 4 ? .75 : 1.1); ctx.lineTo(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore(); return true;
  }
  if(f.k === "streaks"){
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for(const s of f.l){ const d0 = s.d * (1 - k) * .5, d1 = s.d * (1.1 - k * .7);
      ctx.strokeStyle = `rgba(${f.col},${k})`; ctx.lineWidth = s.w * k + .3;
      ctx.beginPath(); ctx.moveTo(f.x + Math.cos(s.a) * d0, f.y + Math.sin(s.a) * d0 * .75); ctx.lineTo(f.x + Math.cos(s.a) * d1, f.y + Math.sin(s.a) * d1 * .75); ctx.stroke(); }
    ctx.restore(); return true;
  }
  if(f.k === "shock"){
    const e = 1 - k, R = f.r * (.25 + e * .9);
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${.8 * k})`; ctx.lineWidth = 2.2 * k + .4; ctx.beginPath(); ctx.ellipse(f.x, f.y, R, R * .38, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(${f.col},${.6 * k})`; ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.ellipse(f.x, f.y, R * .8, R * .3, 0, 0, 7); ctx.stroke();
    ctx.restore(); return true;
  }
  if(f.k === "muzzle"){
    const r = f.r * (1.2 - k * .6);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, `rgba(255,255,255,${.8 * k})`); g.addColorStop(1, `rgba(${f.col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(${f.col},${k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f.x, f.y, r * 1.2, 0, 7); ctx.stroke();
    ctx.restore(); return true;
  }
  return false;
}
/* ---------- rastro dos projéteis ---------- */
const PROJ_COL = { arrow: "235,225,200", parrow: "235,225,200", barrow: "255,224,102", bolt: "230,240,255", spark: "170,225,255", morb: "154,208,255", korb: "230,208,255", fire: "255,150,60", orb: "201,160,255", earrow: "200,80,80", seaball: "255,255,255" };
function drawProjTrails(){
  if(!G.projs.length) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
  for(const p of G.projs){
    const col = p.col && /^#/.test(p.col) ? null : PROJ_COL[p.k]; if(!col) continue;
    const h = p.th || (p.th = []); h.push(p.x, p.y); if(h.length > 14) h.splice(0, 2);
    if(h.length < 4) continue;
    const n = h.length / 2, big = p.k === "korb" || p.k === "fire" || p.k === "barrow", W = big ? 4 : p.k === "morb" ? 3 : 1.6;
    for(let i = 1; i < n; i++){ const k = i / n; ctx.strokeStyle = `rgba(${col},${k * (p.own === "e" ? .35 : .55)})`; ctx.lineWidth = W * k; ctx.beginPath(); ctx.moveTo(h[i * 2 - 2], h[i * 2 - 1]); ctx.lineTo(h[i * 2], h[i * 2 + 1]); ctx.stroke(); }
  }
  ctx.restore();
}
/* clarão ao disparar */
const _shootFx = shoot;
shoot = function(v, o){
  const r = _shootFx(v, o), P = G.P, a = Math.atan2(v.y, v.x) + ((o && o.da) || 0);
  if(!(o && o.da) && !SET.eco){
    const col = PROJ_COL[(o && o.k) || "arrow"] || "255,255,255", x = P.x + Math.cos(a) * 9, y = P.y + Math.sin(a) * 9 - 3;
    G.fx.push({ k: "muzzle", x, y, r: o && (o.k === "korb" || o.k === "morb") ? 9 : 6, col, life: .14, max: .14 });
    for(let i = 0; i < 4; i++){ const b = a + rand(-.6, .6); G.parts.push({ x, y, vx: Math.cos(b) * rand(40, 90), vy: Math.sin(b) * rand(30, 70), life: .18, max: .18, col: `rgb(${col})`, sz: 1 }); }
  }
  return r;
};
/* impacto mais forte em cada acerto */
const _hitFx = hitEnemy;
hitEnemy = function(e, mult, kx, ky, kp){
  const n0 = G.fx.length, hp0 = e.hp;
  const r = _hitFx(e, mult, kx, ky, kp);
  if(e.hp >= hp0 && !e.dead) return r;                    // imune / nada aconteceu
  let crit = false; for(let i = n0; i < G.fx.length; i++) if(G.fx[i].k === "spark" && G.fx[i].big) crit = true;
  const L = typeof weaponLook === "function" ? weaponLook() : null, el = L && L.el, col = el && ELC[el] ? ELC[el] : crit ? "255,224,102" : "255,246,220";
  const x = e.x - (kx || 0) * 3, y = e.y - 5 * (e.sc || 1), a = Math.atan2(ky || 0, kx || 1);
  G.fx.push({ k: "hitstar", x, y, a: Math.random() * 3, big: crit, col, life: crit ? .2 : .14, max: crit ? .2 : .14 });
  if(!SET.eco){
    const l = []; const nn = crit ? 7 : 4; for(let i = 0; i < nn; i++) l.push({ a: a + rand(-.7, .7), d: rand(10, crit ? 26 : 18), w: rand(1, 2.2) });
    G.fx.push({ k: "streaks", x, y, l, col, life: .16, max: .16 });
    if(el === "fogo") for(let i = 0; i < 6; i++) G.parts.push({ x, y, vx: rand(-30, 30), vy: -rand(20, 60), life: .45, max: .45, col: pick(["#ff7a2e", "#ffe066", "#ff3030"]), sz: 1.4 });
    else if(el === "gelo") for(let i = 0; i < 6; i++){ const b = Math.random() * 6.28; G.parts.push({ x, y, vx: Math.cos(b) * 50, vy: Math.sin(b) * 40, life: .4, max: .4, col: pick(["#e8faff", "#9ae8ff"]), sz: 1.5, grav: 160 }); }
    else if(el === "raio" && Math.random() < .6){ const b = Math.random() * 6.28; G.fx.push({ k: "bolt", pts: [{ x, y }, { x: x + Math.cos(b) * 14, y: y + Math.sin(b) * 10 }], life: .12, max: .12 }); }
  }
  return r;
};
/* golpe final do combo: onda de choque no chão */
const _paFx = playerAttack;
playerAttack = function(){
  const P = G.P, t0 = P.lastAtkT;
  _paFx();
  if(P.lastAtkT === t0 || P.lastAtkT !== G.t || P._eco) return;
  if(P.atkStep === 2 && !SET.eco){
    const f = P.face || { x: 1, y: 0 }, col = weaponFxCol();
    G.fx.push({ k: "shock", x: P.x + f.x * 12, y: P.y + P.r + f.y * 6, r: P.cls === "guerreiro" ? 34 : 24, col, life: .32, max: .32 });
  }
};
/* golpe pesado / carregado solto: onda maior */
if(typeof releaseCharge === "function"){
  const _rcFx = releaseCharge;
  releaseCharge = function(){
    const P = G.P, had = !!P.chg, lvl = P.chg ? Math.min(1, P.chg.t / (typeof CHG_FULL !== "undefined" ? CHG_FULL : 1)) : 0;
    const r = _rcFx.apply(this, arguments);
    if(had && !P.chg && !SET.eco){
      const col = weaponFxCol();
      G.fx.push({ k: "shock", x: P.x, y: P.y + P.r, r: 30 + lvl * 26, col, life: .45, max: .45 });
      G.timers.push({ t: .08, fn: () => G.fx.push({ k: "shock", x: P.x, y: P.y + P.r, r: 22 + lvl * 18, col: "255,255,255", life: .35, max: .35 }) });
    }
    return r;
  };
}
