"use strict";
/* =========================================================
   MASMORRA: TOCA DOS GOBLINS
   Salas fechadas: alavancas → arena com ondas → braseiros em ordem → chefe Skarn
   ========================================================= */
const TOCA_GATES = {
  g1: [[18, 19], [19, 19]],   // sala das alavancas → arena
  g2: [[18, 14], [19, 14]],   // entrada da arena (fecha na luta)
  g3: [[26, 9], [26, 10]],    // arena → sala dos braseiros
  g4: [[33, 15], [34, 15]],   // braseiros → corredor do chefe
  g5: [[33, 18], [34, 18]]    // entrada do salão do trono (fecha na luta)
};
const TOCA_LEVERS = [[15.5, 21.2], [22.5, 21.2], [18.9, 27.6]];
const TOCA_BRAZ = [[30.5, 5.6, 3], [37.5, 5.6, 1], [30.5, 13.4, 4], [37.5, 13.4, 2]];   // x, y, marcas
const TOCA_TABLET = [34, 4.4];
const TOCA_PORTAL = [36.5, 26.2];
function inToca(){ return G.area && G.area.id === "toca"; }
function tocaReset(){
  G.dun = { levers: [false, false, false], arena: "idle", wave: 0, braz: [false, false, false, false], next: 1, solved: false, boss: "idle", gates: { g1: true, g2: false, g3: true, g4: true, g5: false }, chest: false };
  rebuildGates();
}
function rebuildGates(){
  G.gateSet = new Set();
  if(!inToca() || !G.dun) return;
  for(const k in G.dun.gates) if(G.dun.gates[k]) for(const [x, y] of TOCA_GATES[k]) G.gateSet.add(x + "," + y);
}
function setGate(k, closed){
  if(G.dun.gates[k] === closed) return;
  G.dun.gates[k] = closed; rebuildGates();
  for(const [x, y] of TOCA_GATES[k]) burst(x * TS + 8, y * TS + 8, 8, "#8a8f99", 40);
  noise(.4, .12, 0, "lowpass", 600); tone(closed ? 120 : 200, .3, "square", .05, closed ? -40 : 60);
  G.shake = Math.max(G.shake, 3);
}
function drawGates(){
  if(!inToca()) return;
  for(const k in G.dun.gates) if(G.dun.gates[k]) for(const [x, y] of TOCA_GATES[k]){
    const X = x * TS, Y = y * TS;
    ctx.fillStyle = "#1a1424"; ctx.fillRect(X, Y, 16, 16); ctx.fillStyle = "#3a3040"; ctx.fillRect(X, Y + 1, 16, 2); ctx.fillRect(X, Y + 13, 16, 2);
    ctx.fillStyle = "#6c7480"; for(let i = 1; i < 16; i += 4) ctx.fillRect(X + i, Y, 2, 16); ctx.fillStyle = "#9aa0aa"; for(let i = 1; i < 16; i += 4) ctx.fillRect(X + i, Y, 1, 16);
  }
}
/* ---------- Interações da masmorra ---------- */
function tocaInteract(){
  if(!inToca()) return null;
  const P = G.P, D = G.dun, near = (x, y, r = 20) => Math.hypot(P.x - x * TS, P.y - y * TS) < r;
  for(let i = 0; i < 3; i++) if(!D.levers[i] && near(TOCA_LEVERS[i][0], TOCA_LEVERS[i][1])) return { k: "lever", o: { x: TOCA_LEVERS[i][0] * TS, y: TOCA_LEVERS[i][1] * TS - 4, i } };
  if(near(TOCA_TABLET[0], TOCA_TABLET[1] + .6, 24)) return { k: "tablet", o: { x: TOCA_TABLET[0] * TS, y: TOCA_TABLET[1] * TS } };
  if(!D.solved) for(let i = 0; i < 4; i++) if(!D.braz[i] && near(TOCA_BRAZ[i][0], TOCA_BRAZ[i][1])) return { k: "braz", o: { x: TOCA_BRAZ[i][0] * TS, y: TOCA_BRAZ[i][1] * TS - 4, i } };
  if(D.boss === "dead" && near(TOCA_PORTAL[0], TOCA_PORTAL[1], 22)) return { k: "portal", o: { x: TOCA_PORTAL[0] * TS, y: TOCA_PORTAL[1] * TS - 6 } };
  return null;
}
function tocaAction(it){
  const D = G.dun;
  if(it.k === "lever"){
    D.levers[it.o.i] = true; tone(300, .15, "square", .05, -100); noise(.2, .08, 0, "lowpass", 500);
    const n = D.levers.filter(Boolean).length;
    if(n < 3) toast(`⚙️ Alavanca puxada (${n}/3). Algo rangeu ao longe...`);
    else { toast("⚙️ As três alavancas! O portão ao norte se abriu."); setGate("g1", false); SFX.item(); }
    return;
  }
  if(it.k === "tablet") return say([["Tábua de pedra", "Rabiscos goblins dizem: \"O fogo da Toca nasce pequeno e cresce. Acenda da marca solitária até a de quatro marcas.\""], ["", "Cada braseiro da sala tem riscos gravados: 1, 2, 3 ou 4."]]);
  if(it.k === "braz"){
    const i = it.o.i, mk = TOCA_BRAZ[i][2];
    if(mk === D.next){
      D.braz[i] = true; D.next++; SFX.fire(); burst(it.o.x, it.o.y - 6, 14, "#ff9a3c", 60);
      if(D.next > 4){ D.solved = true; SFX.level(); toast("🔥 Os quatro braseiros ardem! O portão ao sul se abriu."); setGate("g4", false); }
    } else {
      D.braz = [false, false, false, false]; D.next = 1; SFX.deny(); G.shake = 4;
      toast("💨 As chamas se apagam! Algo acordou no escuro...");
      for(let k = 0; k < 2; k++){ const s = randomSpot([30, 6, 8, 7], 40); if(s){ const e = spawnEnemy("morcego", s.x, s.y, { lv: 9, minion: true, elite: false }); e.aggro = true; } }
    }
    return;
  }
  if(it.k === "portal"){ SFX.magic(); burst(G.P.x, G.P.y, 30, "#c9a0ff", 90); changeArea("floresta", 9.9, 3.8); }
}
/* ---------- Eventos por sala ---------- */
const TOCA_WAVES = [[["goblin", 3], ["goblin_arq", 1]], [["goblin", 2], ["xama", 1], ["goblin_bomb", 1]]];
function updateToca(dt){
  if(!inToca() || !G.dun) return;
  const D = G.dun, P = G.P, tx = P.x / TS, ty = P.y / TS;
  // arena
  if(D.arena === "idle" && tx > 13.5 && tx < 25.5 && ty > 5 && ty < 13.2){
    D.arena = "fight"; setGate("g2", true); SFX.boss(); toast("⚔️ Uma emboscada! Derrote todas as ondas para sair.");
    spawnWave(0);
  } else if(D.arena === "fight"){
    const alive = G.enemies.some(e => !e.dead && e.arena);
    if(!alive){
      if(D.wave + 1 < TOCA_WAVES.length){ D.wave++; G.timers.push({ t: 1.2, fn: () => spawnWave(D.wave) }); D.arena = "wait"; G.timers.push({ t: 1.3, fn: () => { if(D.arena === "wait") D.arena = "fight"; } }); toast(`⚔️ Onda ${D.wave + 1}/${TOCA_WAVES.length}!`); }
      else { D.arena = "done"; setGate("g2", false); setGate("g3", false); SFX.level(); toast("🏆 Emboscada vencida! O portão leste se abriu."); addDrop(P.x, P.y, "item", "pocao_g"); }
    }
  }
  // chefe
  if(D.boss === "idle" && tx > 27.5 && ty > 19.6){
    D.boss = "fight"; setGate("g5", true); spawnSkarn();
  }
}
function spawnWave(i){
  for(const [tp, n] of TOCA_WAVES[i]) for(let k = 0; k < n; k++){
    const s = randomSpot([14, 6, 11, 7], 50); if(!s) continue;
    const e = spawnEnemy(tp, s.x, s.y, { lv: randi(8, 9), minion: true, elite: k === 0 && i === 1 ? undefined : false });
    e.aggro = true; e.heard = true; e.arena = true; burst(s.x, s.y, 12, "#5d8a3a", 60);
  }
}
/* ---------- Chefe: Skarn, o Rei da Toca ---------- */
function spawnSkarn(){
  const b = spawnEnemy("skarn", 33 * TS, 23 * TS, { elite: false });
  b.st = "chase"; b.timer = 2; b.phase = 1; b.aggro = true; b.heard = true; G.boss = b; bestSee("skarn");
  $("bossName").textContent = EN.skarn.n + " · Fase 1/2"; $("bossbar").classList.remove("hidden");
  SFX.boss(); SFX.roar(); G.shake = 6; music.play("boss");
  say([["Skarn", "QUEM OUSA ENTRAR NA MINHA TOCA?!"], ["Skarn", "O Grukk era fraco. EU sou o verdadeiro rei! Bombas, bombas, BOMBAS!"]]);
}
function skarnBombs(e, n){
  const P = G.P;
  for(let i = 0; i < n; i++){
    const a = Math.random() * 6.283, r = i === 0 ? 0 : rand(16, 46);
    teleHz(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 22, 1.2 + i * .12, Math.round(e.atk * 1.2), { bomb: true, sx: e.x, sy: e.y - 18, fl: .8 + i * .05, src: e });
  }
  SFX.fuse(); e.throwAnim = .3;
}
function updateSkarn(e, dt, d){
  const P = G.P; e.timer -= dt;
  if(e.phase === 1 && e.hp < e.maxHp * .5 && e.st !== "charge"){
    e.phase = 2; e.st = "roar"; e.timer = 1.4; e.invT = 1.4; e.spd *= 1.2;
    SFX.roar(); G.shake = 9; floatText(e.x, e.y - 36, "BOMBARDEIROS, AQUI!", "#ff6b6b", true);
    $("bossName").textContent = EN.skarn.n + " · Fase 2/2";
    G.timers.push({ t: .6, fn: () => { spawnHelper(e, "goblin_bomb", -60, 0); spawnHelper(e, "goblin_bomb", 60, 0); } });
    return;
  }
  const enr = e.phase === 2 ? 1.3 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  switch(e.st){
    case "roar": if(e.timer <= 0){ e.st = "chase"; e.timer = 1; } break;
    case "chase":
      e.flip = ax < 0;
      moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt);
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1.1; hurtPlayer(e.atk, e); }
      if(e.timer <= 0){
        const r = Math.random();
        if(r < .5){ e.st = "bombWind"; e.timer = .5; floatText(e.x, e.y - 34, "Bombas!", "#ffb52e", true); }
        else if(d < 70){ e.st = "slamWind"; e.timer = .9 / enr; }
        else { e.st = "chargeWind"; e.timer = .75 / enr; e.cdir = { x: ax, y: ay }; }
      }
      break;
    case "bombWind": e.flip = ax < 0; if(e.timer <= 0){ skarnBombs(e, e.phase === 2 ? 6 : 3); e.st = "chase"; e.timer = rand(2.2, 3) / enr; } break;
    case "slamWind":
      if(e.timer <= 0){
        SFX.slam(); G.shake = 7; G.fx.push({ k: "ring", x: e.x, y: e.y, life: .4, max: .4, r: 50, col: "#ff6b3c" }); burst(e.x, e.y + 6, 30, "#6a5a4a", 120);
        if(d < 48 + P.r) hurtPlayer(e.atk * 1.5, e);
        e.st = "chase"; e.timer = rand(2, 3) / enr;
      }
      break;
    case "chargeWind": e.cdir = { x: ax, y: ay }; e.flip = ax < 0; if(e.timer <= 0){ e.st = "charge"; e.timer = .75; noise(.3, .1); } break;
    case "charge": {
      const hitWall = moveEnt(e, e.cdir.x * 210 * dt, e.cdir.y * 210 * dt);
      if(d < e.r + P.r + 2) hurtPlayer(e.atk * 1.3, e);
      if(hitWall || e.timer <= 0){ if(hitWall){ G.shake = 5; SFX.slam(); stunE(e, .8); } e.st = "chase"; e.timer = rand(2, 3) / enr; }
      break;
    }
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onSkarnDefeated(e){
  const st = G.story, D = G.dun;
  G.boss = null; $("bossbar").classList.add("hidden"); music.play("vitoria"); G.hz = [];
  D.boss = "dead"; setGate("g5", false);
  for(const o of G.enemies) if(!o.dead && o !== e){ o.dead = true; burst(o.x, o.y, 10, o.d.col, 60); }
  for(let i = 0; i < 4; i++) addDrop(e.x, e.y, "gold", 45);
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "orbe");
  const today = dateKey();
  if(st.skarnDay !== today){ st.skarnDay = today; addDrop(e.x, e.y, "item", "orbe_chefe"); orbFx(e, true); toast("🔶 Skarn deixou um Orbe do Chefe! (um por dia)"); }
  else toast("Skarn derrotado! (O Orbe do Chefe dele só cai uma vez por dia.)");
  dropEquip(e.x, e.y, genItem({ minR: Math.random() < .35 ? 3 : 2, lv: 10, boost: 2 }));
  st.skarnKills = (st.skarnKills || 0) + 1;
  const keyNow = st.stage === 4 && st.ms === "a3_chaves" && !frag().skarn;
  if(keyNow){ frag().skarn = true; addItem("chave_runa", 1); G.timers.push({ t: 5.5, fn: () => { SFX.level(); toast(`🔑 Na coroa de Skarn estava encrustada uma Chave Rúnica (${keysCount()}/3)!`); keysCheck(); } }); }
  G.shake = 10; burst(e.x, e.y, 60, "#ffe066", 160);
  G.chests.push({ id: "toca_tmp", tmp: true, x: TOCA_PORTAL[0] * TS - 34, y: TOCA_PORTAL[1] * TS, r: 6, gold: 120, item: "pocao_g", q: 2, open: false });
  G.timers.push({ t: 1.2, fn: () => say(keyNow
    ? [["Skarn", "Grrr... a coroa... e a pedra azul... eram minhas..."], ["Skarn", "O Senhor Malgrath ia pagar... um reino inteiro... por ela..."], ["", "Encrustada na coroa torta de Skarn, uma pedra azul brilha: uma Chave Rúnica!"], ["", "Um portal mágico se abriu no fundo do salão. Ele leva de volta à Floresta Sombria."]]
    : [["Skarn", "Grrr... a coroa... era minha..."], ["Skarn", "O Senhor Malgrath... prometeu... um reino de ouro..."], ["", "Um portal mágico se abriu no fundo do salão. Ele leva de volta à Floresta Sombria."]]) });
  save();
}
function drawToca(list){
  if(!inToca()) return;
  const D = G.dun, t = G.t;
  TOCA_LEVERS.forEach(([x, y], i) => list.push({ y: y * TS, f: () => {
    const X = x * TS, Y = y * TS; shadow(X, Y + 2, 4);
    ctx.fillStyle = "#1a1424"; ctx.fillRect(X - 4, Y - 3, 8, 5); ctx.fillStyle = "#5c6470"; ctx.fillRect(X - 3, Y - 2, 6, 3);
    ctx.save(); ctx.translate(X, Y - 2); ctx.rotate(D.levers[i] ? .7 : -.7); ctx.fillStyle = "#6b3e1f"; ctx.fillRect(-.7, -9, 1.6, 9); ctx.fillStyle = D.levers[i] ? "#7cff9a" : "#c0392b"; ctx.beginPath(); ctx.arc(.1, -9, 1.8, 0, 7); ctx.fill(); ctx.restore();
  } }));
  TOCA_BRAZ.forEach(([x, y, mk], i) => list.push({ y: y * TS, f: () => {
    const X = x * TS, Y = y * TS, lit = D.solved || D.braz[i]; shadow(X, Y + 3, 6);
    ctx.fillStyle = "#1a1424"; ctx.fillRect(X - 6, Y - 8, 12, 6); ctx.fillRect(X - 2, Y - 3, 4, 6); ctx.fillRect(X - 5, Y + 2, 10, 2);
    ctx.fillStyle = "#6c5a40"; ctx.fillRect(X - 5, Y - 7, 10, 4); ctx.fillStyle = "#8a7050"; ctx.fillRect(X - 5, Y - 7, 10, 1);
    ctx.fillStyle = "#e8d8b8"; for(let k = 0; k < mk; k++) ctx.fillRect(X - 4 + k * 2.4, Y - 5, 1, 2);
    if(lit){ const f = Math.sin(t * 16 + i) * 1.2; ctx.fillStyle = "#ff7a2e"; ctx.beginPath(); ctx.moveTo(X - 4, Y - 8); ctx.lineTo(X, Y - 16 + f); ctx.lineTo(X + 4, Y - 8); ctx.fill(); ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(X - 2, Y - 8); ctx.lineTo(X, Y - 13 + f); ctx.lineTo(X + 2, Y - 8); ctx.fill(); if(Math.random() < .2) G.parts.push({ x: X + rand(-2, 2), y: Y - 12, vx: 0, vy: -20, life: .4, max: .4, col: "#ffb347", sz: 1 }); }
  } }));
  list.push({ y: TOCA_TABLET[1] * TS, f: () => { const X = TOCA_TABLET[0] * TS, Y = TOCA_TABLET[1] * TS; ctx.fillStyle = "#1a1424"; ctx.fillRect(X - 7, Y - 10, 14, 12); ctx.fillStyle = "#8a8f99"; ctx.fillRect(X - 6, Y - 9, 12, 10); ctx.fillStyle = "#4d515c"; for(let k = 0; k < 4; k++) ctx.fillRect(X - 4, Y - 7 + k * 2, 8 - (k % 2) * 3, 1); } });
  if(D.boss === "dead") list.push({ y: TOCA_PORTAL[1] * TS, f: () => {
    const X = TOCA_PORTAL[0] * TS, Y = TOCA_PORTAL[1] * TS, k = .8 + Math.sin(t * 4) * .2;
    ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(X, Y - 10, 9, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(150,90,230,${k})`; ctx.beginPath(); ctx.ellipse(X, Y - 10, 7, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(230,200,255,${k * .8})`; ctx.beginPath(); ctx.ellipse(X, Y - 10, 3.5 + Math.sin(t * 6), 6, 0, 0, 7); ctx.fill();
    if(Math.random() < .3) G.parts.push({ x: X + rand(-6, 6), y: Y - rand(2, 20), vx: 0, vy: -10, life: .6, max: .6, col: "#c9a0ff", sz: 1.2 });
  } });
}
function tocaLights(light){
  if(!inToca()) return;
  TOCA_BRAZ.forEach(([x, y], i) => { if(G.dun.solved || G.dun.braz[i]) light(x * TS, y * TS - 10, 34, "255,150,60", .4); });
  if(G.dun.boss === "dead") light(TOCA_PORTAL[0] * TS, TOCA_PORTAL[1] * TS - 10, 40, "170,110,255", .4);
}
