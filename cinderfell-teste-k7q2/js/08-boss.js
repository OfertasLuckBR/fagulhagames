"use strict";
/* =========================================================
   CHEFE: GRUKK
   ========================================================= */
function spawnBoss(){
  const A = G.area, b = spawnEnemy("grukk", A.bossAt.x * TS, A.bossAt.y * TS);
  b.st = "chase"; b.timer = 2.5; G.boss = b; b.aggro = true; b.phase = 1; b.heard = true; bestSee("grukk");
  $("bossName").textContent = EN.grukk.n + " · Fase 1/3"; $("bossbar").classList.remove("hidden");
  SFX.boss(); SFX.roar(); G.shake = 6; music.play("boss");
  say([["Grukk", "HAHAHA! Mais um humano pra esmagar!"], ["Grukk", "Você vai virar comida dos meus lobos!"]]);
}
/* Grukk luta em 3 fases: 100–66% normal, 66–33% furioso (machados), abaixo de 33% enlouquecido (tremores) */
function bossPhase(e, ph){
  e.phase = ph; e.st = "roar"; e.timer = 1.4; e.invT = 1.4;
  SFX.roar(); SFX.boss(); G.shake = 9; vibrate(120);
  G.fx.push({ k: "ring", x: e.x, y: e.y, life: .8, max: .8, r: 70, col: ph === 3 ? "#ff3030" : "#ff9a3c" });
  $("bossName").textContent = EN.grukk.n + " · Fase " + ph + "/3";
  if(ph === 2){
    floatText(e.x, e.y - 36, "GRRR! Venham, goblins!", "#ff6b6b", true);
    const sp = [["goblin", -50, -30], ["goblin", 50, -30], ["goblin_arq", 0, 50]];
    G.timers.push({ t: .6, fn: () => { for(const [tp, ox, oy] of sp) spawnHelper(e, tp, ox, oy); } });
  } else {
    floatText(e.x, e.y - 36, "CHEGA DE BRINCADEIRA!", "#ff3030", true); e.spd *= 1.15;
    G.timers.push({ t: .6, fn: () => { spawnHelper(e, "xama", -60, 20); spawnHelper(e, "goblin_bomb", 60, 20); } });
  }
}
function spawnHelper(e, type, ox, oy){
  for(let k = 0; k < 20; k++){ const x = e.x + ox + rand(-15, 15), y = e.y + oy + rand(-15, 15); if(!blocked(x, y, 7)){ const g = spawnEnemy(type, x, y, { lv: 7, minion: true, elite: false }); g.aggro = true; g.heard = true; burst(x, y, 12, "#5d8a3a", 60); return; } }
}
function updateBoss(e, dt, d){
  if(!e.gapTip){ e.gapTip = true; const g = lvGap(e.lv); if(g >= 2) G.timers.push({ t: 2.5, fn: () => toast(`⚠️ ${e.d.n.split(",")[0]} é nível ${e.lv} e você é nível ${G.P.lvl}: seus golpes vão fazer pouco dano. Fique mais forte antes!`) }); }
  if(e.type === "colosso") return updateColosso(e, dt, d);
  if(e.type === "kharrak") return updateKharrak(e, dt, d);
  if(e.type === "vesper") return updateVesper(e, dt, d);
  if(e.type === "arauto") return updateArauto(e, dt, d);
  if(e.d.sea) return updateSeaBoss(e, dt, d);
  if(e.type === "skarn") return updateSkarn(e, dt, d);
  if(e.type === "guardiao") return updateGuardian(e, dt, d);
  const P = G.P; e.timer -= dt;
  const ph = e.hp < e.maxHp * .33 ? 3 : e.hp < e.maxHp * .66 ? 2 : 1;
  if(ph > e.phase && e.st !== "charge"){ bossPhase(e, ph); return; }
  const enr = e.phase === 3 ? 1.35 : e.phase === 2 ? 1.15 : 1;
  const ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  switch(e.st){
    case "roar":
      if(Math.random() < .5) G.parts.push({ x: e.x + rand(-10, 10), y: e.y + 8, vx: rand(-40, 40), vy: rand(-30, 0), life: .4, max: .4, col: "#a8824e", sz: 2 });
      if(e.timer <= 0){ e.st = "chase"; e.timer = 1.2; }
      break;
    case "axeWind":
      e.flip = ax < 0;
      if(e.timer <= 0){
        const n = e.phase === 3 ? 5 : 3, a0 = Math.atan2(ay, ax);
        for(let i = 0; i < n; i++){ const a = a0 + (i - (n - 1) / 2) * .28; G.projs.push({ x: e.x, y: e.y - 6, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, r: 4, own: "e", lv: e.lv, dmg: Math.round(e.atk * 1.1), life: 1.6, k: "axe" }); }
        SFX.whoosh(); e.st = "chase"; e.timer = rand(2, 2.8) / enr;
      }
      break;
    case "quake":
      e.qt -= dt;
      if(e.qt <= 0){
        if(e.qn > 0){
          e.qn--; e.qt = .45; G.shake = Math.max(G.shake, 3); tone(70, .2, "sine", .1, -20);
          teleHz(P.x + rand(-14, 14), P.y + rand(-14, 14), 26, .9, Math.round(e.atk * 1.3), { rgb: "220,150,60", col: "#a8824e", quiet: true, onHit: () => stunP(.5), after: h => { SFX.slam(); burst(h.x, h.y, 16, "#a8824e", 90); } });
        } else { e.st = "chase"; e.timer = rand(2.2, 3) / enr; }
      }
      break;
    case "chase":
      e.flip = ax < 0;
      moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt);
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1.1; hurtPlayer(e.atk, e); }
      if(e.timer <= 0){
        const r = Math.random();
        if(e.phase >= 3 && r < .3){ e.st = "quake"; e.qn = 4; e.qt = .2; floatText(e.x, e.y - 34, "O chão treme!", "#ffb52e", true); }
        else if(e.phase >= 2 && r < .6 && d > 45){ e.st = "axeWind"; e.timer = .6; }
        else if(d < 70 && Math.random() < .6){ e.st = "slamWind"; e.timer = .9 / enr; }
        else { e.st = "chargeWind"; e.timer = .75 / enr; e.cdir = { x: ax, y: ay }; }
      }
      break;
    case "slamWind":
      if(e.timer <= 0){
        SFX.slam(); G.shake = 7; vibrate(60);
        G.fx.push({ k: "ring", x: e.x, y: e.y, life: .4, max: .4, r: 50, col: "#ff6b3c" });
        burst(e.x, e.y + 6, 30, "#a8824e", 120);
        if(d < 48 + P.r) hurtPlayer(e.atk * 1.5, e);
        e.st = "chase"; e.timer = rand(2.2, 3.2) / enr;
      }
      break;
    case "chargeWind":
      e.cdir = { x: ax, y: ay }; e.flip = ax < 0;
      if(e.timer <= 0){ e.st = "charge"; e.timer = .75; noise(.3, .1); }
      break;
    case "charge": {
      const hitWall = moveEnt(e, e.cdir.x * 200 * dt, e.cdir.y * 200 * dt);
      if(Math.random() < .6) G.parts.push({ x: e.x + rand(-6, 6), y: e.y + 8, vx: rand(-20, 20), vy: rand(-20, 0), life: .4, max: .4, col: "#a8824e", sz: 2 });
      if(d < e.r + P.r + 2) hurtPlayer(e.atk * 1.3, e);
      if(hitWall || e.timer <= 0){ if(hitWall){ G.shake = 5; SFX.slam(); } e.st = "chase"; e.timer = rand(2, 3) / enr; }
      break;
    }
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onBossDefeated(e){
  if(e.type === "skarn") return onSkarnDefeated(e);
  if(e.type === "guardiao") return onGuardianDefeated(e);
  if(e.type === "colosso") return onColossoDefeated(e);
  if(e.type === "kharrak") return onKharrakDefeated(e);
  if(e.type === "vesper") return onVesperDefeated(e);
  if(e.type === "arauto") return onArautoDefeated(e);
  if(e.d.sea) return onSeaBossDefeated(e);
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "orbe");
  for(let i = 0; i < 2; i++) addDrop(e.x, e.y, "item", "orbe_chefe");
  const st = G.story; st.bossDead = true; st.stage = 4; G.boss = null; music.play("vitoria"); G.hz = [];
  questXp(120);
  $("bossbar").classList.add("hidden");
  dropEquip(e.x - 8, e.y, genItem({ slot: "arma", cls: G.P.cls, r: 3, lv: 9 })); dropEquip(e.x + 8, e.y, genItem({ minR: 2, lv: 9, boost: 2 }));
  addDrop(e.x, e.y, "item", "pocao_g");
  if(!G.story.egg){ G.story.egg = true; G.timers.push({ t: .3, fn: () => { addDrop(e.x, e.y + 10, "item", "ovo_dragao"); toast("🥚 Grukk guardava um Ovo de Dragão!"); } }); }
  for(let i = 0; i < 4; i++) addDrop(e.x, e.y, "gold", 50);
  G.shake = 10; burst(e.x, e.y, 60, "#ffe066", 160);
  for(const o of G.enemies) if(!o.dead && o !== e){ o.dead = true; burst(o.x, o.y, 10, o.d.col, 60); }
  save();
  G.timers.push({ t: 1.4, fn: () => say([
    ["Grukk", "Grrr... você é forte... humano..."],
    ["Grukk", "Mas não importa... o Mestre Malgrath... já sabe de você..."],
    ["Grukk", "O reino... vai cair... hahaha..."],
    ["", "Grukk deixou cair um medalhão estranho, frio como gelo."]
  ], () => { giveEquip(genItem({ uq: "medalhao", lv: 9 })); SFX.item(); toast("Obteve: Medalhão Sombrio (lendário, amaldiçoado). Veja na mochila!"); if(!G.story.teo){ G.story.ms = "a2_teo"; G.timers.push({ t: 3.5, fn: () => toast("📜 Um choro vem do norte da clareira: liberte o Teo!") }); } else G.timers.push({ t: 3.5, fn: () => toast("📜 Leve o medalhão ao Mestre Doran, na vila.") }); save(); }) });
}
