"use strict";
/* =========================================================
   MONSTROS: NÍVEL POR REGIÃO, ELITES, COMPORTAMENTOS,
   EFEITOS NO JOGADOR, PERIGOS NO CHÃO, RENASCIMENTO E BESTIÁRIO
   ========================================================= */

/* ---------- Nível dos monstros e XP ---------- */
const LV_STEP = { hp: .18, atk: .1, xp: .28, gold: .15 };
/* Diferença de nível: lutar contra quem está acima do seu nível é bem mais difícil
   (você causa menos dano e recebe mais). Abaixo do seu nível não muda nada. */
function lvGap(lv){ return lv && G.P ? lv - G.P.lvl : 0; }
function gapOut(lv){ const g = lvGap(lv); return g > 0 ? Math.max(.45, 1 - .09 * g) : 1; }
function gapIn(lv){ const g = lvGap(lv); return g > 0 ? Math.min(1.9, 1 + .11 * g) : 1; }
function mobLevelFor(type, A){ const d = EN[type], base = d.lvl || 1; return A && A.lv ? Math.max(base, randi(A.lv[0], A.lv[1])) : base; }
// Quanto da XP o herói recebe conforme a diferença de nível (monstro mais forte dá bônus)
function xpFactor(mobLv){
  const diff = G.P.lvl - mobLv;
  if(diff < 0) return Math.min(1.5, 1 - diff * .1);
  const T = [1, 1, 1, .8, .6, .4, .25];
  return diff < T.length ? T[diff] : .1;
}
function lvlColor(L){ const d = L - G.P.lvl, f = xpFactor(L); return d >= 3 ? "#ff5a5a" : d >= 1 ? "#ffb52e" : f >= .6 ? "#ffffff" : f >= .25 ? "#9ad0ff" : "#8a8a9a"; }

/* ---------- Dificuldade ----------
   1) Curva de nível: do nível 5 em diante os monstros ficam bem mais resistentes e fortes
      (acompanha o crescimento do herói, que ganha ataque e equipamento a cada nível).
   2) Opção nas Configurações: Normal / Difícil / Pesadelo. Quanto mais difícil, mais XP, ouro e loot. */
const DIFFS = {
  normal:   { n: "Normal",   ic: "🙂", hp: 1,    atk: 1,    boss: 1,    bossAtk: 1,    elite: 1,   xp: 1,    gold: 1,    loot: 1,    rar: 1,    spd: 1,    d: "A aventura do jeito que ela foi feita." },
  dificil:  { n: "Difícil",  ic: "😤", hp: 1.5,  atk: 1.3,  boss: 1.3,  bossAtk: 1.2,  elite: 1.6, xp: 1.3,  gold: 1.25, loot: 1.3,  rar: 1.35, spd: 1.04, d: "Monstros com +50% de vida e +30% de dano, mais elites. +30% de XP e mais loot." },
  pesadelo: { n: "Pesadelo", ic: "💀", hp: 2.2,  atk: 1.65, boss: 1.75, bossAtk: 1.45, elite: 2.4, xp: 1.65, gold: 1.5,  loot: 1.65, rar: 1.8,  spd: 1.1,  d: "Monstros com mais que o dobro de vida, +65% de dano e muitas elites com 2 poderes. +65% de XP, loot bem melhor." }
};
function diff(){ return DIFFS[(typeof SET !== "undefined" && SET.diff) || "normal"] || DIFFS.normal; }
function lvTierHp(L){ return 1 + .17 * Math.pow(Math.max(0, L - 4), 1.15); }
function lvTierAtk(L){ return 1 + .085 * Math.pow(Math.max(0, L - 4), 1.1); }
function eliteChanceFor(L){ return Math.min(.16, .06 + .012 * Math.max(0, L - 7)); }
function setupMob(e, o){
  const d = e.d, base = d.lvl || 1, L = Math.max(base, o.lv || base), k = L - base, D = diff();
  const BK = d.boss && !d.event ? 1.35 : 1;   // chefes da história: +35% de vida, +12% de dano
  const tH = d.boss ? D.boss * BK : lvTierHp(L) * D.hp, tA = d.boss ? D.bossAtk * (BK > 1 ? 1.12 : 1) : lvTierAtk(L) * D.atk;
  e.lv = L; e.hp = e.maxHp = Math.round(d.hp * (1 + LV_STEP.hp * k) * tH); e.atk = Math.round(d.atk * (1 + LV_STEP.atk * k) * tA); e.def = d.def + Math.floor(k * .4) + (L >= 10 ? Math.floor((L - 8) / 2) : 0);
  e.xp = Math.round(d.xp * (1 + LV_STEP.xp * k) * (d.boss ? 1 : (1 + (lvTierHp(L) - 1) * .45)) * D.xp); e.goldK = (1 + LV_STEP.gold * k) * D.gold; e.sc = d.scale || 1;
  if(D.spd > 1 && !d.boss && e.spd) e.spd *= D.spd;
  e.reg = o.reg || null; e.minion = !!o.minion; e.special = !!o.special; e.atkRate = D === DIFFS.pesadelo && !d.boss ? .88 : 1;
  if(d.caster) e.castCd = rand(2, 3.5);
  if(e.type === "goblin_bomb") e.throwCd = rand(1.2, 2.2);
  if(e.type === "javali" || d.charge) e.chCd = rand(1, 2);
  if(d.leap) e.leapCd = rand(1, 2.2);
  if(d.armor){ e.armor = d.armor; e.noKb = true; }
  if(d.hatch){ e.hatchCd = rand(.6, 1.4); e.kids = 0; }
  if(d.dust) e.dustT = rand(1, 2);
  if(d.shade) e.blinkT = rand(3, 5);
  const canElite = !d.boss && !d.dummy && !d.noElite && !o.minion;
  if(o.mods) makeElite(e, o.mods.slice());
  else if(canElite && o.elite !== false && Math.random() < Math.min(.45, (o.eliteChance != null ? o.eliteChance : eliteChanceFor(L)) * D.elite)) makeElite(e);
}

/* ---------- Elites ---------- */
const ELITE_MODS = {
  veloz:        { n: "Veloz", ic: "💨", col: "#7df9ff", d: "Corre e ataca bem mais rápido.", fn: e => { e.spd *= 1.55; e.atkRate = .6; } },
  blindado:     { n: "Blindado", ic: "🛡️", col: "#c8d0dc", d: "Recebe 40% menos dano e não é empurrado.", fn: e => { e.armor = .4; e.noKb = true; } },
  vampirico:    { n: "Vampírico", ic: "🩸", col: "#ff3060", d: "Se cura com o dano que causa.", fn: e => { e.leech = .6; } },
  incendiario:  { n: "Incendiário", ic: "🔥", col: "#ff7a2e", d: "Deixa um rastro de fogo que queima.", fn: e => { e.trailT = 0; } },
  gelido:       { n: "Gélido", ic: "❄️", col: "#9ad8ff", d: "Os golpes deixam você lento.", fn: e => { e.chill = true; } },
  vingativo:    { n: "Vingativo", ic: "💥", col: "#ffb52e", d: "Explode logo depois de morrer: afaste-se!", fn: e => { e.vengeful = true; } },
  teleportador: { n: "Teleportador", ic: "🌀", col: "#c9a0ff", d: "Some e reaparece perto de você.", fn: e => { e.blinkT = rand(2.5, 4); } },
  lider:        { n: "Líder", ic: "👑", col: "#ffe066", d: "Chama ajudantes e deixa os aliados mais fortes.", fn: e => { e.leader = true; } }
};
function makeElite(e, mods){
  const keys = Object.keys(ELITE_MODS);
  mods = mods || [pick(keys)];
  const two = diff() === DIFFS.pesadelo ? (e.lv >= 8 ? .8 : .3) : e.lv >= 15 ? .6 : e.lv >= 10 ? .3 : 0;
  if(mods.length < 2 && Math.random() < two){ const m2 = pick(keys); if(!mods.includes(m2)) mods.push(m2); }
  e.elite = true; e.mods = mods;
  e.hp = e.maxHp = Math.round(e.maxHp * 2.6); e.atk = Math.round(e.atk * 1.3); e.xp = Math.round(e.xp * 2.5);
  e.goldK *= 2.5; e.sc *= 1.18; e.r = Math.round(e.r * 1.15); e.aggroR *= 1.15;
  for(const m of mods) ELITE_MODS[m].fn(e);
  e.eName = e.d.n + " " + mods.map(m => ELITE_MODS[m].n).join(" ");
  e.eCol = ELITE_MODS[mods[0]].col;
}
const SUMMON_OF = { lobo_alfa: "lobo", xama: "goblin", goblin_bomb: "goblin", goblin_arq: "goblin", slime: "slime_mini", slime_ven: "slime_mini" };
function summonAround(e, type, n, rad = 40){
  for(let i = 0; i < n; i++){
    for(let k = 0; k < 20; k++){
      const x = e.x + rand(-rad, rad), y = e.y + rand(-rad, rad);
      if(!blocked(x, y, 7)){ const m = spawnEnemy(type, x, y, { lv: Math.max(1, e.lv - 1), minion: true, elite: false }); m.aggro = true; m.heard = true; burst(x, y, 10, m.d.col, 60); break; }
    }
  }
}

/* ---------- Efeitos de status no jogador ---------- */
function pst(){ const P = G.P; return P.st || (P.st = {}); }
function poisonP(t, dps){ const s = pst(); if(!s.psn) floatText(G.P.x, G.P.y - 24, "Envenenado!", "#8dff6a"); s.psn = { t: Math.max(t, s.psn ? s.psn.t : 0), dps: Math.max(dps, s.psn ? s.psn.dps : 0), tick: s.psn ? s.psn.tick : .5 }; }
function burnP(t, dps){ const s = pst(); if(!s.burn) floatText(G.P.x, G.P.y - 24, "Queimando!", "#ff9a3c"); s.burn = { t: Math.max(t, s.burn ? s.burn.t : 0), dps: Math.max(dps, s.burn ? s.burn.dps : 0), tick: s.burn ? s.burn.tick : .5 }; }
function slowP(t){ const s = pst(); if(!(s.slow > 0)) floatText(G.P.x, G.P.y - 24, "Lento!", "#9ad8ff"); s.slow = Math.max(s.slow || 0, t); }
function stunP(t){ const s = pst(); if(!(s.stun > 0)) floatText(G.P.x, G.P.y - 24, "Tonto!", "#ffe066", true); s.stun = Math.max(s.stun || 0, t); }
function cureP(){ const s = pst(), had = !!(s.psn || s.burn); s.psn = null; s.burn = null; return had; }
function clearPStatus(){ if(G.P) G.P.st = {}; }
function playerSpdMul(){ const s = G.P.st, k = twModIs("pressa") ? 1.15 : 1; if(!s) return k; if(s.stun > 0) return 0; return (s.slow > 0 ? .55 : 1) * k; }
function playerStunned(){ return !!(G.P && G.P.st && G.P.st.stun > 0); }
function updatePlayerStatus(dt){
  const P = G.P, s = P.st; if(!s) return;
  if(s.slow > 0) s.slow -= dt;
  if(s.stun > 0) s.stun -= dt;
  for(const k of ["psn", "burn"]){
    const o = s[k]; if(!o) continue;
    o.t -= dt; o.tick -= dt;
    if(o.tick <= 0){
      o.tick = .5; const d = Math.max(1, Math.round(o.dps * .5));
      P.hp -= d; if(SET.dmg) floatText(P.x + rand(-4, 4), P.y - 16, "-" + d, k === "psn" ? "#8dff6a" : "#ff9a3c");
      if(P.hp <= 0){ playerDown(); return; }
    }
    if(o.t <= 0) s[k] = null;
  }
  if(s.psn && Math.random() < .25) G.parts.push({ x: P.x + rand(-4, 4), y: P.y + rand(-8, 2), vx: 0, vy: -12, life: .5, max: .5, col: "#8dff6a", sz: 1.3 });
  if(s.burn && Math.random() < .5) G.parts.push({ x: P.x + rand(-4, 4), y: P.y + rand(-6, 4), vx: rand(-5, 5), vy: -22, life: .4, max: .4, col: pick(["#ff9a3c", "#ffe066", "#ff5a2a"]), sz: 1.5 });
  if(s.slow > 0 && Math.random() < .15) G.parts.push({ x: P.x + rand(-5, 5), y: P.y + rand(-6, 4), vx: 0, vy: 8, life: .4, max: .4, col: "#9ad8ff", sz: 1.2 });
}
function drawPlayerStatus(){
  const P = G.P, s = P.st; if(!s) return;
  if(s.stun > 0) for(let i = 0; i < 3; i++){ const a = G.t * 6 + i * 2.1; ctx.fillStyle = "#ffe066"; ctx.fillRect(P.x + Math.cos(a) * 6 - 1, P.y - 16 + Math.sin(a) * 2, 2, 2); }
}
// Inimigo acertou o jogador corpo a corpo
function mobHitPlayer(e, dd){
  if(e.d.poison) poisonP(3.5, Math.max(2, e.atk * .45));
  if(e.d.burnTouch) burnP(2.5, Math.max(2, e.atk * .4));
  if(e.chill) slowP(2);
  if(e.leech){ const h = Math.max(1, Math.round(dd * e.leech)); e.hp = Math.min(e.maxHp, e.hp + h); floatText(e.x, e.y - 14, "+" + h, "#ff3060"); }
}

/* ---------- Perigos no chão (bombas, fogo, veneno, tremores) ---------- */
function addHz(h){ G.hz.push(h); return h; }
function teleHz(x, y, r, t, dmg, opt = {}){ return addHz(Object.assign({ k: "tele", x, y, r, t, T: t, dmg }, opt)); }
function updateHazards(dt){
  const P = G.P;
  for(const h of G.hz){
    h.t -= dt;
    if(h.k === "tele"){
      if(h.bomb && Math.random() < .5){ const u = clamp((h.T - h.t) / (h.fl || .8), 0, 1); if(u >= 1) G.parts.push({ x: h.x + 2, y: h.y - 6, vx: rand(-10, 10), vy: -20, life: .25, max: .25, col: "#ffe066", sz: 1 }); }
      if(h.t > 0) continue;
      h.dead = true;
      G.fx.push({ k: "boom", x: h.x, y: h.y, life: .35, max: .35, r: h.r });
      burst(h.x, h.y, 18, h.col || "#ff9a3c", 100); if(!h.quiet) SFX.fire(); G.shake = Math.max(G.shake, 4);
      if(dist(h, P) < h.r + P.r){ const dd = hurtPlayer(h.dmg, h.src && !h.src.dead ? h.src : { x: h.x, y: h.y }); if(dd && h.onHit) h.onHit(dd); }
      if(petAlive() && dist(h, G.pet) < h.r + G.pet.r) hurtPet(h.dmg, { x: h.x, y: h.y });
      if(h.after) h.after(h);
    } else {
      if(h.t <= 0){ h.dead = true; continue; }
      h.tick = (h.tick || 0) - dt;
      if(h.tick <= 0 && dist(h, P) < h.r + P.r * .5){ h.tick = .5; if(h.k === "fire") burnP(2.5, h.dps); else poisonP(3, h.dps); }
      if(Math.random() < (h.k === "fire" ? .3 : .12)) G.parts.push({ x: h.x + rand(-h.r, h.r) * .7, y: h.y + rand(-h.r, h.r) * .5, vx: 0, vy: h.k === "fire" ? -18 : -6, life: .5, max: .5, col: h.k === "fire" ? pick(["#ff9a3c", "#ffe066"]) : "#8dff6a", sz: 1.4 });
    }
  }
  G.hz = G.hz.filter(h => !h.dead);
}
function drawHazards(){
  const t = G.t;
  for(const h of G.hz){
    if(h.k === "tele"){
      const k = 1 - Math.max(0, h.t) / h.T, col = h.rgb || "255,60,40";
      ctx.fillStyle = `rgba(${col},${.1 + k * .15})`; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(${col},.28)`; ctx.beginPath(); ctx.arc(h.x, h.y, Math.max(.1, h.r * k), 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(${col},${.6 + Math.sin(t * 20) * .25})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 7); ctx.stroke();
    } else {
      const fire = h.k === "fire", a = Math.min(1, h.t) * (fire ? .45 + Math.sin(t * 18 + h.x) * .1 : .4);
      ctx.fillStyle = fire ? `rgba(255,110,30,${a})` : h.dust ? `rgba(180,140,230,${a})` : `rgba(120,230,80,${a})`;
      ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * .7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = fire ? `rgba(255,220,120,${a * .7})` : `rgba(190,120,240,${a * .6})`;
      ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r * .5, h.r * .35, 0, 0, 7); ctx.fill();
    }
  }
}
// Bombas no ar (desenhadas por cima das entidades)
function drawHazardsAir(){
  for(const h of G.hz){
    if(h.meteor && h.t > 0){ const u = 1 - h.t / h.T, x = h.sx + (h.x - h.sx) * u, y = h.sy + (h.y - h.sy) * u;
      ctx.strokeStyle = "rgba(255,150,60,.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + (h.sx - h.x) * .12, y + (h.sy - h.y) * .12); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = "#ff5a2a"; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe066"; ctx.fillRect(x - 1, y - 1, 2, 2); continue; }
    if(!h.bomb) continue;
    const fl = h.fl || .8, u = clamp((h.T - h.t) / fl, 0, 1);
    const x = h.sx + (h.x - h.sx) * u, y = h.sy + (h.y - h.sy) * u - Math.sin(u * Math.PI) * 34;
    ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = "#4a4a5a"; ctx.fillRect(x - 1.5, y - 2, 1.5, 1.5);
    ctx.fillStyle = Math.floor(G.t * 16) % 2 ? "#ffe066" : "#ff5a2a"; ctx.fillRect(x + 1, y - 4.5, 1.5, 1.5);
  }
}

/* ---------- Comportamentos especiais ---------- */
function keepRange(e, dT, ax, ay, near, far){ if(dT < near) return [-ax, -ay]; if(dT > far) return [ax, ay]; return [-ay * .6 * e.strafe, ax * .6 * e.strafe]; }
function flyMove(e, dx, dy){ const A = G.area; e.x = clamp(e.x + dx, 8, A.w * TS - 8); e.y = clamp(e.y + dy, 8, A.h * TS - 8); }
const MOB_AI = {
  pilar(){ return [0, 0]; },
  fogo_fatuo(e, dt, dT, T, ax, ay){
    e.shootCd -= dt; e.flip = ax < 0;
    if(e.shootCd <= 0 && dT < 160){ e.shootCd = rand(1.8, 2.6); G.projs.push({ x: e.x, y: e.y - 8, vx: ax * 110, vy: ay * 110, r: 4, own: "e", lv: e.lv, dmg: e.atk, life: 1.8, k: "wisp", onHit: () => slowP(1.2) }); tone(1200, .12, "sine", .03, -500); }
    const v = keepRange(e, dT, ax, ay, 70, 120), sp = e.spd * (e.slow > 0 ? .5 : 1);
    flyMove(e, v[0] * sp * dt + Math.sin(e.t * 2) * 10 * dt, v[1] * sp * dt + Math.cos(e.t * 1.7) * 10 * dt);
    return [0, 0];
  },
  javali(e, dt, dT, T, ax, ay){
    if(e.chg){
      e.chg.t -= dt;
      if(e.chg.st === "prep"){
        e.flip = e.chg.vx < 0;
        if(Math.random() < .5) G.parts.push({ x: e.x - e.chg.vx * 6, y: e.y + 5, vx: -e.chg.vx * 30 + rand(-10, 10), vy: rand(-15, -3), life: .35, max: .35, col: "#a8824e", sz: 1.6 });
        if(e.chg.t <= 0){ e.chg.st = "run"; e.chg.t = .65; SFX.grunt(); }
        return [0, 0];
      }
      const ox = e.x, oy = e.y, want = 230 * dt; moveEnt(e, e.chg.vx * want, e.chg.vy * want); e.mv = true;
      const hit = Math.hypot(e.x - ox, e.y - oy) < want * .35;
      if(Math.random() < .6) G.parts.push({ x: e.x + rand(-4, 4), y: e.y + 6, vx: rand(-20, 20), vy: rand(-15, 0), life: .35, max: .35, col: "#a8824e", sz: 1.8 });
      const P = G.P;
      if(!e.chg.hitP && dist(e, P) < e.r + P.r + 2){ e.chg.hitP = true; e.atkCd = 1; const dd = hurtPlayer(Math.round(e.atk * 1.4), e); if(dd) stunP(.7); }
      if(hit){ G.shake = Math.max(G.shake, 3); SFX.slam(); stunE(e, 1.3); burst(e.x, e.y, 10, "#a8824e", 70); e.chg = null; e.chCd = rand(2.5, 3.5); }
      else if(e.chg.t <= 0){ e.chg = null; e.chCd = rand(2, 3); }
      return [0, 0];
    }
    e.chCd -= dt;
    if(e.chCd <= 0 && dT > 24 && dT < 120){ e.chg = { st: "prep", t: .7, vx: ax, vy: ay }; floatText(e.x, e.y - 16, "!", "#ff5a5a", true); return [0, 0]; }
    return [ax * .7, ay * .7];
  },
  morcego(e, dt, dT, T, ax, ay){
    e.sw = (e.sw || rand(.8, 1.6)) - dt;
    if(e.swoop){
      e.swoop.t -= dt; flyMove(e, e.swoop.vx * 185 * dt, e.swoop.vy * 185 * dt); e.flip = e.swoop.vx < 0;
      if(e.swoop.t <= 0){ e.swoop = null; e.sw = rand(1.3, 2.2); }
      return [0, 0];
    }
    const ang = Math.atan2(e.y - T.y, e.x - T.x) + dt * 1.8 * e.strafe, R = 40;
    const v = norm(T.x + Math.cos(ang) * R - e.x, T.y + Math.sin(ang) * R - e.y);
    if(e.sw <= 0 && dT < 75){ e.swoop = { t: .42, vx: ax, vy: ay }; if(G.aggroSfxT <= 0){ SFX.screech(); G.aggroSfxT = .6; } }
    const sp = e.spd * (e.slow > 0 ? .5 : 1);
    flyMove(e, v.x * sp * dt, v.y * sp * dt); e.flip = v.x < 0;
    return [0, 0];
  },
  besouro(e, dt, dT, T, ax, ay){ return MOB_AI.javali(e, dt, dT, T, ax, ay); },
  aranha(e, dt, dT, T, ax, ay){ return spiderLeap(e, dt, dT, T, ax, ay); },
  aranha_sombria(e, dt, dT, T, ax, ay){ return spiderLeap(e, dt, dT, T, ax, ay); },
  viuva(e, dt, dT, T, ax, ay){
    e.shootCd = (e.shootCd == null ? 2 : e.shootCd) - dt;
    if(e.shootCd <= 0 && dT < 150 && !e.lp){ e.shootCd = rand(2.6, 3.4); const a0 = Math.atan2(ay, ax); for(let i = -2; i <= 2; i++) spitWeb(e, Math.cos(a0 + i * .22), Math.sin(a0 + i * .22), 130, .8); }
    return spiderLeap(e, dt, dT, T, ax, ay);
  },
  aranha_cuspe(e, dt, dT, T, ax, ay){
    e.shootCd -= dt; e.flip = ax < 0;
    if(e.shootCd <= 0 && dT < 170){ e.shootCd = rand(2, 2.8); e.spitT = .25; spitWeb(e, ax, ay, 125); }
    if(e.spitT > 0){ e.spitT -= dt; return [0, 0]; }
    return keepRange(e, dT, ax, ay, 70, 125);
  },
  mariposa(e, dt, dT, T, ax, ay){
    e.dustT -= dt;
    if(e.dustT <= 0 && dT < 110){ e.dustT = rand(1.6, 2.4); addHz({ k: "poison", x: e.x, y: e.y + 4, r: 13, t: 4.5, dps: Math.max(2, e.atk * .45), dust: true }); G.parts.push({ x: e.x, y: e.y, vx: 0, vy: 10, life: .6, max: .6, col: "#c9a0ff", sz: 2 }); }
    return MOB_AI.morcego(e, dt, dT, T, ax, ay);
  },
  casulo_ovos(e, dt, dT, T, ax, ay){
    e.hatchCd -= dt; e.wob = dT < 90 ? Math.sin(G.t * 30) * .08 : 0;
    if(e.hatchCd <= 0 && dT < 140){
      e.hatchCd = rand(3, 4.2);
      const alive = G.enemies.filter(o => o.mom === e && !o.dead).length;
      if(alive < 3){
        for(let k = 0; k < 10; k++){ const x = e.x + rand(-12, 12), y = e.y + rand(-6, 12); if(!blocked(x, y, 4)){ const m = spawnEnemy("aranhinha", x, y, { lv: e.lv, minion: true, elite: false }); m.mom = e; m.aggro = true; m.heard = true; burst(x, y, 8, "#ece6f4", 40); break; } }
        tone(300, .1, "sine", .03, 300);
      }
    }
    return [0, 0];
  },
  goblin_bomb(e, dt, dT, T, ax, ay){
    e.throwCd -= dt; e.flip = ax < 0;
    if(e.throwCd <= 0 && dT < 155){
      e.throwCd = rand(2.6, 3.4); e.throwAnim = .3;
      const tx = T.x + rand(-8, 8), ty = T.y + rand(-8, 8);
      teleHz(tx, ty, 22, 1.3, e.atk, { bomb: true, sx: e.x, sy: e.y - 8, fl: .8, src: e });
      SFX.fuse(); tone(400, .1, "triangle", .03, -150);
    }
    return keepRange(e, dT, ax, ay, 70, 120);
  },
  xama(e, dt, dT, T, ax, ay){
    e.flip = ax < 0;
    if(e.cast){
      e.cast.t -= dt;
      if(Math.random() < .6){ const a = Math.random() * 6.283; G.parts.push({ x: e.x + Math.cos(a) * 9, y: e.y - 6 + Math.sin(a) * 6, vx: -Math.cos(a) * 18, vy: -Math.sin(a) * 18, life: .4, max: .4, col: e.cast.k === "cura" ? "#7cff9a" : "#c9a0ff", sz: 1.3 }); }
      if(e.cast.t <= 0){ finishCast(e, T); e.cast = null; e.castCd = rand(3, 4.5); }
      return [0, 0];
    }
    e.castCd -= dt;
    if(e.castCd <= 0 && dT < 170){
      const hurt = G.enemies.find(o => o !== e && !o.dead && !o.d.dummy && o.hp < o.maxHp * .7 && dist(o, e) < 110);
      e.cast = { k: hurt ? "cura" : "raio", t: 1.6, T: 1.6 }; SFX.cast();
      floatText(e.x, e.y - 24, hurt ? "Cura Tribal..." : "Raio Sombrio...", hurt ? "#7cff9a" : "#c9a0ff");
      return [0, 0];
    }
    return keepRange(e, dT, ax, ay, 75, 125);
  }
};
/* Aranhas: encolhem, marcam o chão e saltam (o "bote") */
function spiderLeap(e, dt, dT, T, ax, ay){
  if(e.lp){
    e.lp.t -= dt;
    if(e.lp.st === "prep"){ e.flip = e.lp.tx < e.x; if(e.lp.t <= 0){ e.lp.st = "jump"; e.lp.t = e.lp.T = .38; e.lp.sx = e.x; e.lp.sy = e.y; SFX.whoosh(); } return [0, 0]; }
    const u = 1 - Math.max(0, e.lp.t) / e.lp.T, nx = e.lp.sx + (e.lp.tx - e.lp.sx) * u, ny = e.lp.sy + (e.lp.ty - e.lp.sy) * u;
    moveEnt(e, nx - e.x, ny - e.y); e.hop = Math.sin(u * Math.PI) * 14; e.mv = true;
    if(e.lp.t <= 0){ e.hop = 0; e.lp = null; e.leapCd = rand(2.4, 3.8); burst(e.x, e.y + 4, 8, "#8a7a9a", 50); }
    return [0, 0];
  }
  e.leapCd -= dt;
  if(e.leapCd <= 0 && dT > 30 && dT < 115){
    const tx = T.x + rand(-4, 4), ty = T.y + rand(-4, 4);
    e.lp = { st: "prep", t: .5, tx, ty };
    teleHz(tx, ty, 15, .88, Math.round(e.atk * 1.3), { rgb: "200,180,255", src: e, quiet: true });
    floatText(e.x, e.y - 16, "!", "#ff5a5a", true); SFX.hiss();
    return [0, 0];
  }
  return [ax, ay];
}
function spitWeb(e, ax, ay, sp, dmgK = 1){
  G.projs.push({ x: e.x, y: e.y - 4, vx: ax * sp, vy: ay * sp, r: 4, own: "e", lv: e.lv, dmg: Math.round(e.atk * dmgK), life: 1.6, k: "web", onHit: () => { if(setOn("vesper", 4)){ floatText(G.P.x, G.P.y - 26, "A seda repele a teia!", "#dfe8ff"); return; } stunP(.45); slowP(1.6); floatText(G.P.x, G.P.y - 26, "Preso na teia!", "#ece6f4"); } });
  tone(700, .08, "sine", .03, -300);
}
function finishCast(e, T){
  if(e.cast.k === "cura"){
    for(const o of G.enemies) if(!o.dead && !o.d.dummy && dist(o, e) < 110){ const h = Math.round(o.maxHp * .35); o.hp = Math.min(o.maxHp, o.hp + h); floatText(o.x, o.y - 14, "+" + h, "#7cff9a"); burst(o.x, o.y, 10, "#7cff9a", 50); }
    G.fx.push({ k: "ring", x: e.x, y: e.y, life: .5, max: .5, r: 60, col: "#7cff9a" }); SFX.heal();
  } else {
    const a0 = Math.atan2(T.y - e.y, T.x - e.x);
    for(let i = -1; i <= 1; i++){ const a = a0 + i * .26; G.projs.push({ x: e.x, y: e.y - 4, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, r: 4, own: "e", lv: e.lv, dmg: e.atk, life: 1.6, k: "dark", onHit: () => slowP(1.5) }); }
    SFX.magic();
  }
}
function interruptCast(e){
  if(!e.cast) return;
  e.cast = null; e.castCd = rand(2.5, 3.5); stunE(e, .6);
  floatText(e.x, e.y - 24, "Interrompido!", "#ffe066", true); SFX.interrupt(); burst(e.x, e.y - 6, 12, "#c9a0ff", 60);
}
function blinkNear(e){
  const P = G.P;
  for(let k = 0; k < 15; k++){
    const a = Math.random() * 6.283, r = rand(26, 40), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
    if(!blocked(x, y, e.r)){ burst(e.x, e.y, 14, "#c9a0ff", 60); e.x = x; e.y = y; burst(x, y, 14, "#c9a0ff", 60); e.atkCd = Math.max(e.atkCd, .5); tone(900, .12, "sine", .04, 500); return; }
  }
}
// Coisas que todo monstro faz a cada quadro. Devolve true se ele deve ficar parado.
function mobExtras(e, dt, engaged){
  if(e.led > 0) e.led -= dt;
  if(e.collapse > 0){ e.collapse -= dt; if(e.collapse <= 0){ floatText(e.x, e.y - 18, "Os ossos se juntam!", "#e8e0d0"); burst(e.x, e.y, 12, "#e8e0d0", 50); } return true; }
  if(e.throwAnim > 0) e.throwAnim -= dt;
  if(e.howlT > 0){ e.howlT -= dt; return true; }
  if(engaged && e.d.howl && !e.howled){
    e.howled = true; e.howlT = .9; SFX.howl(); floatText(e.x, e.y - 22, "AUUUUU!", "#ffe066", true);
    G.fx.push({ k: "ring", x: e.x, y: e.y, life: .7, max: .7, r: 70, col: "#ffe066" });
    summonAround(e, "lobo", 2, 60); return true;
  }
  if(engaged && e.leader && !e.summoned){
    e.summoned = true; floatText(e.x, e.y - 22, "Às armas!", "#ffe066", true); SFX.elite();
    summonAround(e, SUMMON_OF[e.type] || e.type, 2);
  }
  if((e.leader || e.d.howl) && engaged) for(const o of G.enemies) if(o !== e && !o.dead && dist(o, e) < 90) o.led = .5;
  if(e.trailT != null && e.mv){ e.trailT -= dt; if(e.trailT <= 0){ e.trailT = .3; addHz({ k: "fire", x: e.x, y: e.y + 3, r: 6, t: 2.5, dps: Math.max(2, e.atk * .35) }); } }
  if(e.blinkT != null && engaged && !e.cast){ e.blinkT -= dt; if(e.blinkT <= 0){ e.blinkT = rand(3, 5); if(dist(e, G.P) > 34) blinkNear(e); } }
  return false;
}
// Quando o monstro morre
function onMobDeath(e){
  const d = e.d;
  bestKill(e.type);
  queueRespawn(e); dropOrbs(e);
  e.cast = null;
  if(d.split) G.timers.push({ t: .05, fn: () => { for(let i = 0; i < 2; i++){ const x = e.x + (i ? 6 : -6), y = e.y + rand(-3, 3); if(blocked(x, y, 4)) continue; const m = spawnEnemy(d.split, x, y, { lv: e.lv, minion: true, elite: false }); m.aggro = true; m.heard = true; m.kx = (i ? 1 : -1) * 90; } } });
  if(d.shatter){ floatText(e.x, e.y - 16, "Estilhaços!", "#8ad8ff", true); teleHz(e.x, e.y, 30, .9, Math.round(e.atk * 1.1), { rgb: "140,220,255" }); }
  if(d.poison) addHz({ k: "poison", x: e.x, y: e.y + 2, r: 13, t: 5, dps: Math.max(2, e.atk * .5) });
  if(e.vengeful){ floatText(e.x, e.y - 18, "Cuidado!", "#ffb52e", true); teleHz(e.x, e.y, 32, 1, Math.round(e.atk * 1.6), { rgb: "255,170,40" }); }
  if(e.elite){ dropEquip(e.x, e.y, genItem({ lv: e.lv, minR: 1, boost: diff().rar })); floatText(e.x, e.y - 30, "Elite derrotado!", "#ffe066", true); }
}

/* ---------- Renascimento e aparições especiais ---------- */
function offscreenSpot(reg){
  for(let k = 0; k < 12; k++){ const s = randomSpot(reg, 130); if(s && !inView(s.x, s.y, 24)) return s; }
  return null;
}
function queueRespawn(e){ if(G.area.noRespawn || !e.reg || e.minion || e.boss || e.special) return; G.respawn.push({ type: e.type, reg: e.reg, t: rand(30, 50) }); }
function updateRespawn(dt){
  if(G.boss) return;
  for(const r of G.respawn){
    r.t -= dt; if(r.t > 0) continue;
    const s = offscreenSpot(r.reg); if(!s){ r.t = 3; continue; }
    r.done = true; spawnEnemy(r.type, s.x, s.y, { lv: mobLevelFor(r.type, G.area), reg: r.reg });
  }
  if(G.respawn.length) G.respawn = G.respawn.filter(r => !r.done);
  // aparições que dependem do clima (ex.: Lobo Sombrio na névoa)
  const A = G.area; if(!A.special) return;
  G.specT -= dt; if(G.specT > 0) return; G.specT = 5;
  for(const [type, n, reg, cond] of A.special){
    const on = SPECIAL_COND[cond](), list = G.enemies.filter(e => e.type === type && !e.dead);
    if(on && list.length < n){ const s = offscreenSpot(reg); if(s) spawnEnemy(type, s.x, s.y, { lv: mobLevelFor(type, A), special: true }); }
    if(!on) for(const e of list) if(!e.aggro || dist(e, G.P) > 160){ e.dead = true; burst(e.x, e.y, 16, "#6a32a0", 50); }
  }
}
const SPECIAL_COND = { fog: () => isNight() || G.wx.type === "neblina" || G.wx.type === "tempestade", night: () => isNight() };
const SPECIAL_TXT = { fog: "à noite ou na névoa", night: "só à noite" };

/* ---------- Bestiário ---------- */
const BEST_TIERS = [10, 50, 150];   // revela o saque / +5% de dano / +10% de dano
function bestData(){ return G.story.best || (G.story.best = {}); }
function bestSee(type){
  const d = EN[type]; if(!d || d.nobest || !G.story) return;
  const b = bestData(); if(b[type]) return;
  b[type] = { k: 0 };
  if(G.mode === "play") toast(`📖 Novo no bestiário: ${d.n}`);
}
function bestKill(type){
  const d = EN[type]; if(!d || d.nobest) return;
  const b = bestData(); if(!b[type]) b[type] = { k: 0 };
  const o = b[type]; o.k++;
  if(o.k === BEST_TIERS[0]) toast(`📖 ${d.n}: ${o.k} abatidos! O saque dele foi revelado no bestiário.`);
  if(o.k === BEST_TIERS[1]){ toast(`📖 ${d.n}: ${o.k} abatidos! Agora você causa +5% de dano neles.`); addBrasas(5); }
  if(o.k === BEST_TIERS[2]) toast(`📖 ${d.n}: ${o.k} abatidos! Mestre caçador: +10% de dano neles.`);
}
function bestBonus(type){ const o = G.story && G.story.best && G.story.best[type]; if(!o) return 1; return o.k >= BEST_TIERS[2] ? 1.1 : o.k >= BEST_TIERS[1] ? 1.05 : 1; }
const MOB_IMG = {};
function mobImg(type, sil){
  const key = type + (sil ? "_s" : "");
  if(!MOB_IMG[key]){ const name = EN[type].spr; MOB_IMG[key] = (sil ? silhouette(name, "#3a2d56")[0] : SPR[name].frames[0]).toDataURL(); }
  return MOB_IMG[key];
}
function mobHabitat(type){
  const out = [];
  for(const id in AREAS){
    const A = AREAS[id];
    const inA = (A.enemies || []).some(x => x[0] === type) || (A.special || []).some(x => x[0] === type) || (A.boss === type);
    const sp = (A.special || []).find(x => x[0] === type), base = (A.enemies || []).some(x => x[0] === type);
    if(inA) out.push(A.name + (sp && !base ? ` (${SPECIAL_TXT[sp[3]]})` : ""));
  }
  return out;
}
function mobLvRange(type){
  const d = EN[type], base = d.lvl || 1; let lo = 99, hi = 0;
  for(const id in AREAS){ const A = AREAS[id]; const inA = (A.enemies || []).some(x => x[0] === type) || (A.special || []).some(x => x[0] === type); if(!inA) continue; const a = A.lv ? Math.max(base, A.lv[0]) : base, b = A.lv ? Math.max(base, A.lv[1]) : base; lo = Math.min(lo, a); hi = Math.max(hi, b); }
  if(hi === 0) return "Nv " + base;
  return lo === hi ? "Nv " + lo : `Nv ${lo}–${hi}`;
}
let bestSel = null;
function renderBestiary(){
  const b = bestData(), list = Object.keys(EN).filter(k => !EN[k].nobest);
  const seen = list.filter(k => b[k]).length;
  const cells = list.map(k => {
    const o = b[k], sel = bestSel === k;
    return `<button class="cell bcell ${sel ? "sel" : ""} ${o ? "" : "unk"}" data-act="bsel" data-k="${k}"><img class="ic" src="${mobImg(k, !o)}">${o && o.k ? `<em>${o.k}</em>` : ""}</button>`;
  }).join("");
  let det = `<div class="muted">Toque num monstro para ver os detalhes.</div>`;
  if(bestSel){
    const d = EN[bestSel], o = b[bestSel];
    if(!o) det = `<h4>???</h4><div class="muted">Você ainda não encontrou este monstro.</div>`;
    else {
      const next = BEST_TIERS.find(t => o.k < t), prev = [0, ...BEST_TIERS].filter(t => t <= o.k).pop();
      const pct = next ? Math.round((o.k - prev) / (next - prev) * 100) : 100;
      const drops = d.drops.length ? d.drops.map(([id]) => ITEMS[id].n).join(", ") : "Nada especial";
      const bonus = Math.round((bestBonus(bestSel) - 1) * 100);
      const hab = mobHabitat(bestSel);
      det = `<h4>${d.n}${d.boss ? ' <span class="small" style="color:#ff6b6b">CHEFE</span>' : ""}</h4>
        <div class="muted small">${d.boss ? "Nv " + d.lvl : mobLvRange(bestSel)}${hab.length ? " · 📍 " + hab.join(", ") : ""}</div>
        <div class="lines">${d.desc || ""}</div>
        <div class="small">🎁 ${o.k >= BEST_TIERS[0] || d.boss ? drops : `🔒 Derrote ${BEST_TIERS[0]} para revelar o saque`}</div>
        <div class="small">⚔️ Abatidos: <b>${o.k}</b>${next ? ` · próximo marco: ${next}` : " · domínio completo!"}${bonus ? ` · <span class="up">+${bonus}% de dano</span>` : ""}</div>
        <div class="bar bxp"><i style="width:${pct}%"></i></div>`;
    }
  }
  return `<div class="muted small" style="margin-bottom:6px">Encontrados: <b>${seen}/${list.length}</b> · Marcos: ${BEST_TIERS[0]} abatidos revelam o saque, ${BEST_TIERS[1]} dão +5% de dano e ${BEST_TIERS[2]} dão +10% contra aquele monstro.</div>
    <div class="grid">${cells}</div><div class="detail">${det}</div>
    <div class="muted small" style="margin-top:6px">⭐ Elites (nome dourado) são mais fortes, têm poderes especiais e sempre largam um equipamento.</div>`;
}

/* ---------- Desenho: aura de elite, nível e barras ---------- */
function drawMobInfo(e, fy, sc, bob){
  const top = fy - 16 * sc + bob;
  if(e.cast){
    const k = 1 - e.cast.t / e.cast.T, w = 18, y = top - 9;
    ctx.fillStyle = "#1a1424"; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 4);
    ctx.fillStyle = e.cast.k === "cura" ? "#7cff9a" : "#b07ae0"; ctx.fillRect(e.x - w / 2, y, w * k, 2);
  }
  const show = e.heard || e.hp < e.maxHp || e.elite || e.champ;
  if(!show || e.boss) return;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 5px sans-serif"; ctx.lineWidth = 1.5; ctx.strokeStyle = "#000";
  const lab = e.champ ? "☠ " + e.champ + " · Nv " + e.lv : e.viuva ? "🕷️ Viúva Prateada · Nv " + e.lv : (e.elite ? "★ " + e.mods.map(m => ELITE_MODS[m].n).join(" ") + " · " : "") + "Nv " + e.lv, y = top - (e.cast ? 13 : 7);
  ctx.strokeText(lab, e.x, y); ctx.fillStyle = e.champ ? "#ff9a3c" : e.elite ? "#ffe066" : lvlColor(e.lv); ctx.fillText(lab, e.x, y);
}
function drawEliteAura(e){
  if(e.boss && e.phase === 3){
    const r = 16 + Math.sin(G.t * 8) * 2; ctx.fillStyle = `rgba(255,40,40,${.16 + Math.sin(G.t * 8) * .06})`; ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r, r, r * .45, 0, 0, 7); ctx.fill();
    if(Math.random() < .4) G.parts.push({ x: e.x + rand(-12, 12), y: e.y + rand(-20, 6), vx: 0, vy: -20, life: .5, max: .5, col: pick(["#ff3030", "#ff7a2e"]), sz: 1.6 });
    return;
  }
  if(!e.elite) return;
  const r = 7 * e.sc + Math.sin(G.t * 5) * 1;
  ctx.strokeStyle = e.eCol; ctx.globalAlpha = .55 + Math.sin(G.t * 5) * .2; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r, r, r * .45, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  if(Math.random() < .25) G.parts.push({ x: e.x + rand(-6, 6) * e.sc, y: e.y + rand(-8, 4) * e.sc, vx: 0, vy: -14, life: .5, max: .5, col: e.eCol, sz: 1.2 });
}
