"use strict";
/* =========================================================
   ÁREAS E ENTIDADES
   ========================================================= */
function solidAt(x, y){
  const A = G.area, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
  if(tx < 0 || ty < 0 || tx >= A.w || ty >= A.h) return true;
  if(tx === THORN_X && A.id === "floresta" && thornsUp()) return true;
  if(G.gateSet && G.gateSet.size && G.gateSet.has(tx + "," + ty)) return true;
  if(A.veil && !(G.story && G.story.c2 && G.story.c2.veil) && A.veil.some(v => v[0] === tx && v[1] === ty)) return true;
  return SOLID.has(A.map[ty][tx]);
}
function blocked(x, y, r){ return solidAt(x - r, y - r) || solidAt(x + r, y - r) || solidAt(x - r, y + r) || solidAt(x + r, y + r); }
function moveEnt(e, dx, dy){
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3));
  let hit = false;
  for(let i = 0; i < steps; i++){
    const sx = dx / steps, sy = dy / steps;
    if(!blocked(e.x + sx, e.y, e.r)) e.x += sx; else hit = true;
    if(!blocked(e.x, e.y + sy, e.r)) e.y += sy; else hit = true;
  }
  return hit;
}

function loadArea(id, x, y, fromSave){
  const A = AREAS[id]; G.area = A;
  G.P.x = x; G.P.y = y; G.P.kx = G.P.ky = 0; G.P.downAt = 0; G.P.winT = 0; G.P.hurtT = 0; G.P.castT = 0; G.P.rollT = 0; G.P.trail = [];
  G.enemies = []; G.hz = []; G.respawn = []; G.specT = 1; G.projs = []; G.drops = []; G.fx = []; G.parts = []; G.texts = []; G.boss = null; G.areas = []; G.minions = []; G.P.dash = null; G.P.charging = null; G.P.chg = null; G.P.combo = 0;
  $("bossbar").classList.add("hidden");
  G.npcs = A.npcs.filter(n => !n.req || n.req()).map(n => ({ ...n, x: 0, y: 0, hx: 0, hy: 0, r: 5, t: Math.random() * 3, tx: 0, ty: 0, cur: null, hidden: false }));
  placeNpcs(true);
  G.chests = A.chests.map(c => ({ ...c, x: c.x * TS + 8, y: c.y * TS + 8, r: 6, open: !!G.story.chests[c.id] }));
  for(const [type, fx, fy] of A.fixed || []) spawnEnemy(type, fx * TS, fy * TS);
  for(const [type, n, reg] of A.enemies){
    for(let i = 0; i < n; i++){ const s = randomSpot(reg, 7 * TS); if(s) spawnEnemy(type, s.x, s.y, { lv: mobLevelFor(type, A), reg }); }
  }
  G.raid = false; raidCheck(); ruinsEnter();
  if(G.story && G.story.stage >= 1) G.timers.push({ t: 2.5, fn: () => { if(G.mode === "play") vipDailyLogin(); } });
  G.timers.push({ t: 3.4, fn: () => calAuto() });
  if(id === "torre") twEnter(); else G.tw = null;
  if(G.cine){ const c = G.cine; G.cine = null; document.body.classList.remove("cine"); if(c.k === "outro" && c.done) c.done(); }
  teiasEnter(id, fromSave); evtEnter(id, fromSave);
  if(id === "mina") minaEnter(fromSave); else if(id === "toca"){ tocaReset(); if(!fromSave) G.timers.push({ t: 1.4, fn: () => toast("⚠️ Toca dos Goblins: recomendado nível 8 ou mais.") }); } else { G.dun = null; G.gateSet = null; }
  G.smoke = []; G.rareFx = []; G.slowT = 0; spawnLife(); spawnPetBody();
  if(A.indoor && G.wx){ const w = G.wx; w.rain = 0; w.drops = []; w.spl = []; w.cloud = 0; w.flash = 0; w.fog = 0; }
  if(!G.scene) music.play(areaTrack());
  showAreaName(A.name);
  if(!fromSave) save();
}
function randomSpot(reg, minD){
  for(let k = 0; k < 80; k++){
    const tx = reg[0] + Math.floor(Math.random() * reg[2]), ty = reg[1] + Math.floor(Math.random() * reg[3]);
    const x = tx * TS + 8, y = ty * TS + 8;
    if(!blocked(x, y, 7) && Math.hypot(x - G.P.x, y - G.P.y) > minD) return { x, y };
  }
  return null;
}
function spawnEnemy(type, x, y, o = {}){
  const d = EN[type];
  const e = { type, d, x, y, r: d.r, hp: d.hp, maxHp: d.hp, atk: d.atk, def: d.def, spd: d.spd, aggroR: d.aggro, ranged: !!d.ranged, boss: !!d.boss,
    kx: 0, ky: 0, t: Math.random() * 5, atkCd: 0.6, flash: 0, wt: 0, wd: { x: 0, y: 0 }, shootCd: rand(1, 2), strafe: Math.random() < .5 ? 1 : -1, flip: false, aggro: false };
  setupMob(e, o);
  if(!d.fly && G.area && blocked(e.x, e.y, e.r)){ const f = freeSpot(e.x, e.y, e.r); if(f){ e.x = f.x; e.y = f.y; } }
  G.enemies.push(e); return e;
}
/* Lugar livre mais perto (monstro nunca nasce dentro de parede, casa ou árvore) */
function freeSpot(x, y, r){
  for(let ring = 1; ring <= 8; ring++){
    let best = null, bd = 1e9;
    for(let i = -ring; i <= ring; i++) for(let j = -ring; j <= ring; j++){
      if(Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
      const nx = x + i * TS * .5, ny = y + j * TS * .5;
      if(blocked(nx, ny, r + 1)) continue;
      const dd = i * i + j * j; if(dd < bd){ bd = dd; best = { x: nx, y: ny }; }
    }
    if(best) return best;
  }
  return null;
}

function changeArea(to, sx, sy){
  G.mode = "trans"; $("fade").style.opacity = 1;
  setTimeout(() => {
    loadArea(to, sx * TS, sy * TS);
    $("fade").style.opacity = 0; G.mode = "play";
  }, 260);
}

/* Efeitos */
function burst(x, y, n, col, spd = 70){ if(SET.eco) n = Math.ceil(n / 2); for(let i = 0; i < n; i++){ const a = Math.random() * 6.283, s = Math.random() * spd; G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(.3, .7), max: .7, col, sz: rand(1, 2.5) }); } }
function floatText(x, y, txt, col, big){ G.texts.push({ x, y, txt: String(txt), col, life: .9, big: !!big }); }
let toastTimer = 0;
function toast(msg){ if(typeof femTxt === "function") msg = femTxt(msg); const t = $("toast"); t.classList.toggle("bot", G.mode === "panel" || G.mode === "settings"); t.textContent = msg; t.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.style.opacity = 0, 2400); }
let areaTimer = 0;
function showAreaName(n){ const a = $("areaName"); a.textContent = n; a.style.opacity = 1; clearTimeout(areaTimer); areaTimer = setTimeout(() => a.style.opacity = 0, 2200); }
