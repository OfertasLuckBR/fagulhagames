"use strict";
/* =========================================================
   ATUALIZAÇÃO
   ========================================================= */
const input = { l: false, r: false, u: false, d: false, atk: false };
const joy = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };

function update(dt){
  G.playTime += dt;
  // um chefe novo apareceu: cena de entrada (depois do diálogo, se houver)
  if(G.boss && G.boss.boss && !G.boss.dead && G.boss !== G.cineBoss){ G.cineBoss = G.boss; startBossIntro(G.boss); return; }
  const P = G.P, A = G.area, C = CLASSES[P.cls];
  // timers
  for(const tm of G.timers) tm.t -= dt;
  const due = G.timers.filter(tm => tm.t <= 0); G.timers = G.timers.filter(tm => tm.t > 0);
  for(const tm of due) tm.fn();
  if(G.mode !== "play") return;

  // jogador
  let mx = 0, my = 0;
  if(input.l) mx--; if(input.r) mx++; if(input.u) my--; if(input.d) my++;
  if(joy.active){ mx = joy.x; my = joy.y; }
  let len = Math.hypot(mx, my); if(len > 1){ mx /= len; my /= len; len = 1; }
  P.moving = len > .15; G.idleT = P.moving || input.atk ? 0 : (G.idleT || 0) + dt;
  if(P.moving){ P.face = { x: mx / len, y: my / len }; if(Math.abs(mx) > .1) P.flip = mx < 0; }
  else { mx = 0; my = 0; }
  if(useMouse() && !P.dash){ const v = mouseDir(); P.face = v; if(Math.abs(v.x) > .1) P.flip = v.x < 0; }
  updatePlayerStatus(dt); if(G.mode !== "play") return;
  const s = stats(), spd = C.spd * 1.08 * (1 + s.mspd / 100) * (P.charging ? .35 : 1) * (P.chg ? .55 : 1) * (P.drinkT > 0 ? .4 : 1) * playerSpdMul();
  // aceleração curta (arranca rápido, freia com um leve deslize): ágil, mas com peso
  const ka = Math.min(1, dt * (P.moving ? 22 : 16)); P.svx = (P.svx || 0) + (mx * spd - (P.svx || 0)) * ka; P.svy = (P.svy || 0) + (my * spd - (P.svy || 0)) * ka;
  if(Math.abs(P.svx) + Math.abs(P.svy) < .5){ P.svx = 0; P.svy = 0; }
  if(!P.dash) moveEnt(P, (P.svx + P.kx) * dt, (P.svy + P.ky) * dt); else { P.svx = 0; P.svy = 0; }
  updateSkills(dt); updatePet(dt); tutUpdate(dt); skillTutUpdate(dt);
  P.kx -= P.kx * Math.min(1, dt * 10); P.ky -= P.ky * Math.min(1, dt * 10);
  for(const n of G.npcs){ if(n.hidden) continue; const d = dist(n, P), min = P.r + 6; if(d < min && d > 0){ const push = (min - d); const nx = (P.x - n.x) / d, ny = (P.y - n.y) / d; if(!blocked(P.x + nx * push, P.y + ny * push, P.r)){ P.x += nx * push; P.y += ny * push; } } }
  for(const c of worldBlockers()){ const d = dist(c, P), min = P.r + c.r; if(d < min && d > 0){ const nx = (P.x - c.x) / d, ny = (P.y - c.y) / d; if(!blocked(P.x + nx * (min - d), P.y + ny * (min - d), P.r)){ P.x += nx * (min - d); P.y += ny * (min - d); } } }
  for(const c of G.chests){ const d = dist(c, P), min = P.r + 6; if(d < min && d > 0){ const push = (min - d); const nx = (P.x - c.x) / d, ny = (P.y - c.y) / d; if(!blocked(P.x + nx * push, P.y + ny * push, P.r)){ P.x += nx * push; P.y += ny * push; } } }
  for(const c of (A.cage && !G.story.petWolf ? [{ x: A.cage.x * TS + 8, y: A.cage.y * TS + 8 }] : [])){ const d = dist(c, P), min = P.r + 6; if(d < min && d > 0){ const push = (min - d); const nx = (P.x - c.x) / d, ny = (P.y - c.y) / d; if(!blocked(P.x + nx * push, P.y + ny * push, P.r)){ P.x += nx * push; P.y += ny * push; } } }
  P.atkCd -= dt; P.skillCd -= dt; P.inv -= dt; P.atkAnim -= dt;
  if(P.moving){
    const before = Math.floor((P.walkT || 0) * 6); P.walkT = (P.walkT || 0) + dt * spd / 72;
    if(Math.floor(P.walkT * 6) !== before){ const tt = A.map[Math.floor(P.y / TS)]; SFX.step(tt ? tt[Math.floor(P.x / TS)] : "."); if(Math.random() < .25) G.parts.push({ x: P.x + rand(-3, 3), y: P.y + P.r, vx: rand(-8, 8), vy: rand(-8, -2), life: .35, max: .35, col: "rgba(200,180,140,.7)", sz: 1.5 }); }
  }
  P.mp = Math.min(s.maxMp, P.mp + s.mpRegen * dt);
  if(s.regen) P.hp = Math.min(s.maxHp, P.hp + s.regen * dt);
  if(P.fenixCd > 0) P.fenixCd -= dt;
  if(P.hp > s.maxHp) P.hp = s.maxHp;
  heroAttackInput(dt); updateHeroMoves(dt); updateSouls(dt);
  updateHazards(dt); updateRespawn(dt); updateRunes(); advanceClock(dt); updateQuestWorld(dt); updateFireworks(dt); updateToca(dt); updateTower(dt); updateAch(dt); updateMain(dt); updateEvt(dt); updateSea(dt); updateMerc(dt); updatePass(dt); if(typeof updateMina === "function") updateMina(dt); enchParticles(); raidUpdate(); updateRuins(); updateAreaMusic(dt);

  // saídas
  const tx = Math.floor(P.x / TS), ty = Math.floor(P.y / TS);
  for(const ex of A.exits){
    if(tx >= ex.x && tx < ex.x + ex.w && ty >= ex.y && ty < ex.y + ex.h){
      if(ex.cond && !ex.cond()){ if(ex.back) P.x += ex.back * 14; if(ex.backY) P.y += ex.backY * 14; const n = ex.npc && G.npcs.find(q => !q.hidden && (q.id === ex.npc || q.post === ex.npc)); if(n) talkTo(n, false, true); else toast(ex.msg || "O portão está fechado."); return; }
      changeArea(ex.to, ex.sx, ex.sy); return;
    }
  }

  // chefe
  if(A.arenaX && G.story.stage === 3 && !G.story.bossDead && !G.boss && P.x > A.arenaX){ spawnBoss(); return; }

  // NPCs com rotina (dia e noite)
  updateNpcs(dt);

  // inimigos
  G.aggroSfxT -= dt;
  for(const e of G.enemies){
    if(e.dead) continue;
    const d = dist(e, P); e.t += dt; e.atkCd -= dt; e.flash -= dt;
    if(e.invT > 0) e.invT -= dt;
    if(updateEnemyStatus(e, dt) || e.d.dummy){ if(e.d.dummy) e.hp = e.maxHp; e.mv = false; continue; }
    const ox = e.x, oy = e.y;
    if(e.boss){ updateBoss(e, dt, d); e.mv = Math.abs(e.x - ox) + Math.abs(e.y - oy) > .05; continue; }
    let ex = 0, ey = 0;
    const engaged = d < e.aggroR || e.aggro;
    if(engaged && !e.heard){
      e.heard = true; bestSee(e.type);
      if(G.aggroSfxT <= 0 && d < 170){ G.aggroSfxT = 1.2; (SFX[e.d.sfx] || SFX.cackle)(); floatText(e.x, e.y - 18, "!", "#ff5a5a", true); }
      if(e.elite && !G.story.eliteTip){ G.story.eliteTip = true; SFX.elite(); toast("⭐ Monstro de elite! Mais forte e com poderes, mas sempre larga um equipamento."); }
    }
    if(!engaged && !e.chg && !e.swoop) e.heard = false;
    if(mobExtras(e, dt, engaged)){ e.mv = false; continue; }
    if(engaged){
      if(d > e.aggroR * 2.4) e.aggro = false;
      const T = enemyTarget(e), dT = T === P ? d : dist(e, T);
      e.tgt = T; e.dT = dT;
      const ax = (T.x - e.x) / (dT || 1), ay = (T.y - e.y) / (dT || 1);
      const ai = MOB_AI[e.type];
      if(ai){ const v = ai(e, dt, dT, T, ax, ay); ex = v[0]; ey = v[1]; }
      else if(e.ranged){
        if(d < 60){ ex = -ax; ey = -ay; } else if(d > 110){ ex = ax; ey = ay; } else { ex = -ay * .6 * e.strafe; ey = ax * .6 * e.strafe; }
        e.shootCd -= dt;
        if(e.shootCd <= 0 && d < 175){ e.shootCd = rand(1.6, 2.3); G.projs.push({ x: e.x, y: e.y - 2, vx: ax * 140, vy: ay * 140, r: 3, own: "e", lv: e.lv, dmg: e.atk, life: 1.4, k: "earrow" }); tone(500, .06, "triangle", .03, -200); }
        e.flip = ax < 0;
      } else { ex = ax; ey = ay; }
    } else {
      e.wt -= dt;
      if(e.wt <= 0){ e.wt = rand(1, 3); const a = Math.random() * 6.283; e.wd = Math.random() < .4 ? { x: 0, y: 0 } : { x: Math.cos(a) * .4, y: Math.sin(a) * .4 }; }
      ex = e.wd.x; ey = e.wd.y;
    }
    let spd = e.spd * (e.slow > 0 ? .5 : 1) * (e.led > 0 ? 1.2 : 1); if(e.d.slime) spd *= Math.sin(e.t * 6) > 0 ? 1.5 : .15;
    if(Math.abs(ex) > .05 && !e.ranged && !e.d.fly) e.flip = ex < 0;
    if(e.d.fly && !engaged) flyMove(e, ex * spd * dt, ey * spd * dt);
    let tvx = e.d.fly ? 0 : ex * spd * 1.06, tvy = e.d.fly ? 0 : ey * spd * 1.06;
    if(!e.d.slime && !e.d.fly){ const ka = Math.min(1, dt * (e.d.heavy ? 5 : e.d.fast ? 14 : 10)); e.svx = (e.svx || 0) + (tvx - (e.svx || 0)) * ka; e.svy = (e.svy || 0) + (tvy - (e.svy || 0)) * ka; tvx = e.svx; tvy = e.svy; }
    if(Math.abs(e.kx) + Math.abs(e.ky) > .5 || !e.d.fly) moveEnt(e, tvx * dt + e.kx * dt, tvy * dt + e.ky * dt);
    if(!e.chg) e.mv = Math.abs(e.x - ox) + Math.abs(e.y - oy) > .05;
    e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
    const TT = engaged && e.tgt ? e.tgt : P, dTT = TT === P ? d : dist(e, TT);
    if(e.atk > 0 && dTT < e.r + TT.r + 3 && e.atkCd <= 0){
      e.atkCd = e.atkRate || 1; const dmg = Math.round(e.atk * (e.led > 0 ? 1.25 : 1));
      if(TT === P){ const dd = hurtPlayer(dmg, e); if(dd) mobHitPlayer(e, dd); } else hurtPet(dmg, e);
    }
  }
  // separação
  const en = G.enemies;
  for(let i = 0; i < en.length; i++) for(let j = i + 1; j < en.length; j++){
    const a = en[i], b = en[j], d = dist(a, b), min = a.r + b.r;
    if(d < min && d > 0){ const p = (min - d) / 2, nx = (b.x - a.x) / d, ny = (b.y - a.y) / d; if(!a.boss) moveEnt(a, -nx * p, -ny * p); if(!b.boss) moveEnt(b, nx * p, ny * p); }
  }

  // projéteis
  for(const p of G.projs){
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if(p.k === "fire" && Math.random() < .8) G.parts.push({ x: p.x, y: p.y, vx: rand(-15, 15), vy: rand(-15, 15), life: .3, max: .3, col: Math.random() < .5 ? "#ff9a3c" : "#ffe066", sz: 2 });
    if(p.k === "orb" && Math.random() < .5) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .25, max: .25, col: "#c9a0ff", sz: 1.5 });
    if(solidAt(p.x, p.y)){ if(p.k === "fire") explode(p.x, p.y, p.aoe, p.mult); else if(p.boom) magicBlast(p.x, p.y, p.boom, p.boomMult, p.col); else burst(p.x, p.y, 4, "#cccccc", 30); p.dead = true; continue; }
    if(p.own === "p"){
      for(const e of G.enemies){
        if(e.dead || (p.hitSet && p.hitSet.has(e))) continue;
        if(dist(p, e) < e.r * Math.min(e.sc, 1.4) + p.r){
          if(p.k === "fire"){ explode(p.x, p.y, p.aoe, p.mult); p.dead = true; break; }
          const sp = Math.hypot(p.vx, p.vy) || 1;
          if(p.petDmg){ if(p.aoe){ G.fx.push({ k: "boom", x: p.x, y: p.y, life: .25, max: .25, r: p.aoe }); for(const o of G.enemies) if(!o.dead && dist(o, p) < p.aoe + o.r) petHit(o, p.petDmg, 0, 0); } else petHit(e, p.petDmg, p.vx / sp, p.vy / sp); p.dead = true; break; }
          POST_NEXT = p.post || 0; hitEnemy(e, p.mult, p.vx / sp, p.vy / sp, 70);
          if(p.focus && !p.fgot){ p.fgot = true; focusGain(p.focus); }
          if(p.fx && !e.dead) p.fx(e);
          if(p.boom){ magicBlast(p.x, p.y, p.boom, p.boomMult, p.col, e); p.dead = true; break; }
          if(p.pierce) p.hitSet.add(e); else if(p.pierceN > 0){ p.pierceN--; p.hitSet.add(e); } else { p.dead = true; break; }
        }
      }
    } else if(dist(p, P) < P.r + p.r){ const dd = hurtPlayer(p.dmg, p); if(dd && p.onHit) p.onHit(dd); p.dead = true; }
    else if(petAlive() && dist(p, G.pet) < G.pet.r + p.r){ hurtPet(p.dmg, p); p.dead = true; }
    if(p.life <= 0 && !p.dead){ if(p.k === "fire") explode(p.x, p.y, p.aoe, p.mult); else if(p.boom && p.own === "p") magicBlast(p.x, p.y, p.boom, p.boomMult, p.col); p.dead = true; }
  }
  G.projs = G.projs.filter(p => !p.dead);
  G.enemies = G.enemies.filter(e => !e.dead);

  // itens no chão
  for(const dr of G.drops){
    dr.t += dt; dr.vz -= 220 * dt; dr.z = Math.max(0, dr.z + dr.vz * dt); if(dr.z === 0) dr.vz = 0;
    if(dr.t < (dr.auto ? .25 : .35)) continue;
    const d = dist(dr, P);
    if(dr.block > 0){ dr.block -= dt; continue; }
    if(dr.auto || d < 30 * s.magnet){ const sp = (dr.auto ? 320 : 150) * dt; dr.x += (P.x - dr.x) / (d || 1) * Math.min(sp, d); dr.y += (P.y - dr.y) / (d || 1) * Math.min(sp, d); }
    if(d < 7){ if(collectDrop(dr)) dr.dead = true; else { dr.block = 3; dr.auto = false; dr.x += rand(-14, 14); dr.y += rand(8, 14); } }
  }
  G.drops = G.drops.filter(d => !d.dead);

  updateFx(dt);
  G.saveT += dt; if(G.saveT > 20){ G.saveT = 0; save(); }
}
function updateFx(dt){
  for(const f of G.fx) f.life -= dt; G.fx = G.fx.filter(f => f.life > 0);
  for(const p of G.parts){ p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .94; p.vy *= .94; if(p.grav) p.vy += p.grav * dt; p.life -= dt; } G.parts = G.parts.filter(p => p.life > 0);
  for(const t of G.texts){ t.y -= 22 * dt; t.life -= dt; } G.texts = G.texts.filter(t => t.life > 0);
  G.shake = Math.max(0, G.shake - 30 * dt);
}
