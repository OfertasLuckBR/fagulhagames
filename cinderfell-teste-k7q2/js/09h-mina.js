"use strict";
/* =========================================================
   MASMORRA: MINA ABANDONADA (Ato III)
   Entrada → Salão dos Lampiões (acender 4 para abrir o portão) → Galeria (emboscada)
   → Caverna de Cristal (chefe: Colosso de Cristal) → Chave Rúnica e portal de volta.
   Sala do desabamento (oeste da galeria): Tavo (missão da Nina) e o Martelo de Hald (missão do Gorim).
   ========================================================= */
const MINA_GATES = {
  g1: [[19, 18], [20, 18]],   // salão → galeria (abre com os 4 lampiões)
  g2: [[19, 14], [20, 14]],   // fecha atrás de você na emboscada
  g3: [[28, 8], [28, 9]],     // galeria → caverna (abre ao vencer a emboscada)
  g4: [[30, 8], [30, 9]]      // fecha na luta contra o chefe
};
const MINA_LAMPS = [[15.5, 20.6], [25.5, 20.6], [15.5, 26.6], [25.5, 26.6]];
const MINA_PORTAL = [36.5, 24.8], MINA_TAVO = [4.5, 6.5], MINA_HAMMER = [6.5, 9.5], MINA_DIARY = [8.5, 22.6];
const MINA_CRYSTALS = [[32.5, 4.5], [40.5, 4.5], [32.5, 25.5], [40.5, 25.5], [36.5, 15.5], [3.5, 11.5], [26.5, 13.5], [13.5, 5.5]];
const MINA_WAVES = [[["golem_cristal", 1], ["esqueleto", 2], ["morcego", 2]], [["golem_cristal", 2], ["fogo_fatuo", 2]]];
function inMina(){ return G.area && G.area.id === "mina"; }
function minaEnter(fromSave){
  G.dun = null;
  G.mina = { lamps: [false, false, false, false], arena: "idle", wave: 0, boss: "idle", gates: { g1: true, g2: false, g3: true, g4: false } };
  minaGates();
  if(!fromSave) G.timers.push({ t: 1.4, fn: () => inMina() && toast("⚠️ Mina Abandonada: recomendado nível 9 ou mais. Está escuro: acenda os lampiões!") });
}
function minaGates(){
  G.gateSet = new Set();
  if(!inMina() || !G.mina) return;
  for(const k in G.mina.gates) if(G.mina.gates[k]) for(const [x, y] of MINA_GATES[k]) G.gateSet.add(x + "," + y);
}
function minaGate(k, closed){
  const M = G.mina; if(M.gates[k] === closed) return;
  M.gates[k] = closed; minaGates();
  for(const [x, y] of MINA_GATES[k]) burst(x * TS + 8, y * TS + 8, 8, "#8a8f99", 40);
  noise(.4, .12, 0, "lowpass", 600); tone(closed ? 120 : 200, .3, "square", .05, closed ? -40 : 60); G.shake = Math.max(G.shake, 3);
}

/* ---------- Objetos da mina ---------- */
const MINA_OBJS = [
  ...MINA_LAMPS.map((l, i) => ({ area: "mina", x: l[0], y: l[1], ic: "🏮", label: "Acender",
    can: () => G.mina && !G.mina.lamps[i],
    act: () => { const M = G.mina; M.lamps[i] = true; SFX.fire(); burst(l[0] * TS, l[1] * TS - 12, 14, "#ffcf6a", 60);
      const n = M.lamps.filter(Boolean).length;
      if(n < 4) toast(`🏮 Lampião aceso (${n}/4)`); else { toast("🏮 Os quatro lampiões! O portão ao norte se abriu com um rangido."); SFX.item(); minaGate("g1", false); } },
    draw: () => drawLamp(l[0] * TS, l[1] * TS, G.mina && G.mina.lamps[i]) })),
  { area: "mina", x: MINA_DIARY[0], y: MINA_DIARY[1], ic: "📜", label: "Ler", can: () => true,
    act: () => say([["Diário do capataz", "Dia 12: os rapazes acharam uma pedra azul no fundo do túnel. Ela canta quando ninguém está olhando."], ["Diário do capataz", "Dia 15: os cristais da caverna estão crescendo. Juro que um deles se mexeu."], ["Diário do capataz", "Dia 16: o mestre Hald desceu para ver. Ouvimos um estrondo. O teto... (o resto está rasgado)"]]),
    draw: () => { const X = MINA_DIARY[0] * TS, Y = MINA_DIARY[1] * TS; shadow(X, Y + 2, 6); ctx.fillStyle = "#3a2210"; ctx.fillRect(X - 6, Y - 6, 12, 7); ctx.fillStyle = "#e8dcc0"; ctx.fillRect(X - 4, Y - 9, 8, 5); ctx.fillStyle = "#8a7a5a"; ctx.fillRect(X - 3, Y - 8, 6, 1); ctx.fillRect(X - 3, Y - 6, 5, 1); } },
  { area: "mina", x: MINA_TAVO[0], y: MINA_TAVO[1], ic: "💬", label: "Falar",
    can: () => qState("nina3") === "active" && !G.story.tavoFound,
    act: () => say([["Soldado ferido", "Q-quem está aí? ...Você não é um goblin. Graças aos céus!"], ["Tavo", "Sou Tavo, da guarda de Valtor. Minha patrulha seguiu os goblins até aqui... e o teto desabou."], ["Tavo", "Os outros fugiram. Eu fiquei preso com a perna machucada, comendo cogumelo e bebendo água de goteira."], ["Tavo", "Você abriu caminho pela galeria? Então eu consigo sair! Vou para a taverna do meu pai. Obrigado, de verdade."]],
      () => { G.story.tavoFound = true; SFX.item(); toast("📜 Tavo está livre! Conte à família dele, na taverna."); save(); }),
    draw: () => { if(qState("nina3") === "active" && !G.story.tavoFound){ const X = MINA_TAVO[0] * TS, Y = MINA_TAVO[1] * TS; shadow(X, Y + 7, 6); drawSpr("tavo", X, Y + 7, false, false, 1, 1, 0); questMark(X, Y - 14); } } },
  { area: "mina", x: MINA_HAMMER[0], y: MINA_HAMMER[1], ic: "🔨", label: "Pegar",
    can: () => qState("gor2") === "active" && !count("martelo") && !G.story.hammerGot,
    act: () => { addItem("martelo", 1); G.story.hammerGot = true; SFX.item(); say([["", "Entre as pedras do desabamento, um martelo de cabo gasto, com uma runa de fogo na cabeça de ferro. Gravado no cabo: HALD."]]); save(); },
    draw: () => { if(qState("gor2") === "active" && !G.story.hammerGot) drawSparkle(MINA_HAMMER[0] * TS, MINA_HAMMER[1] * TS, "#c8d0dc"); } },
  { area: "mina", x: MINA_PORTAL[0], y: MINA_PORTAL[1], ic: "🌀", label: "Sair",
    can: () => G.mina && G.mina.boss === "dead",
    act: () => { SFX.magic(); burst(G.P.x, G.P.y, 30, "#c9a0ff", 90); changeArea("campos", 36.9, 25.6); },
    draw: () => { if(!G.mina || G.mina.boss !== "dead") return; const X = MINA_PORTAL[0] * TS, Y = MINA_PORTAL[1] * TS, k = .8 + Math.sin(G.t * 4) * .2;
      ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(X, Y - 10, 9, 13, 0, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(150,90,230,${k})`; ctx.beginPath(); ctx.ellipse(X, Y - 10, 7, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(230,200,255,${k * .8})`; ctx.beginPath(); ctx.ellipse(X, Y - 10, 3.5 + Math.sin(G.t * 6), 6, 0, 0, 7); ctx.fill(); } }
];
function drawLamp(x, y, lit){
  shadow(x, y + 2, 4);
  ctx.fillStyle = "#2a1e14"; ctx.fillRect(x - 1, y - 16, 2, 18); ctx.fillRect(x - 1, y - 16, 6, 2);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x + 2, y - 14, 6, 7); ctx.fillStyle = lit ? "#ffcf6a" : "#3a3440"; ctx.fillRect(x + 3, y - 13, 4, 5);
  if(lit){ ctx.fillStyle = `rgba(255,240,180,${.6 + Math.sin(G.t * 9 + x) * .3})`; ctx.fillRect(x + 4, y - 12, 2, 3); }
}
function drawMinaObjs(list){
  if(!inMina() || !G.mina) return;
  for(const k in G.mina.gates) if(G.mina.gates[k]) list.push({ y: MINA_GATES[k][0][1] * TS + 15, f: () => { for(const [x, y] of MINA_GATES[k]){ const X = x * TS, Y = y * TS; ctx.fillStyle = "#1a1424"; ctx.fillRect(X, Y, 16, 16); ctx.fillStyle = "#4a3a2a"; ctx.fillRect(X, Y + 2, 16, 3); ctx.fillRect(X, Y + 11, 16, 3); ctx.fillStyle = "#6c7480"; for(let i = 1; i < 16; i += 4) ctx.fillRect(X + i, Y, 2, 16); } } });
  for(const [x, y] of MINA_CRYSTALS) list.push({ y: y * TS + 4, f: () => { const X = x * TS, Y = y * TS, k = .7 + Math.sin(G.t * 2 + x) * .3;
    ctx.fillStyle = "#1a2a4a"; ctx.fillRect(X - 6, Y + 1, 12, 3);
    ctx.fillStyle = `rgba(120,220,255,${k})`; ctx.beginPath(); ctx.moveTo(X - 5, Y + 2); ctx.lineTo(X - 3, Y - 9); ctx.lineTo(X - 1, Y + 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(X, Y + 2); ctx.lineTo(X + 2, Y - 13); ctx.lineTo(X + 4, Y + 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(X + 3, Y + 2); ctx.lineTo(X + 6, Y - 6); ctx.lineTo(X + 7, Y + 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(X + 1.5, Y - 10, 1, 4); } });
}
function minaLights(light){
  if(!inMina() || !G.mina) return;
  MINA_LAMPS.forEach(([x, y], i) => { if(G.mina.lamps[i]) light(x * TS + 5, y * TS - 10, 70, "255,200,110", .5); });
  for(const [x, y] of MINA_CRYSTALS) light(x * TS, y * TS - 4, 30, "120,220,255", .28);
  if(G.mina.boss === "dead") light(MINA_PORTAL[0] * TS, MINA_PORTAL[1] * TS - 10, 40, "170,110,255", .4);
}

/* ---------- Emboscada e chefe ---------- */
function updateMina(dt){
  if(!inMina() || !G.mina || G.mode !== "play") return;
  const M = G.mina, P = G.P, tx = P.x / TS, ty = P.y / TS;
  if(M.arena === "idle" && tx > 13 && tx < 28 && ty > 5 && ty < 13.4){
    M.arena = "fight"; minaGate("g2", true); SFX.boss(); haptic("warn"); toast("⚔️ Os cristais se mexem... Emboscada! Vença as ondas para seguir."); minaWave(0);
  } else if(M.arena === "fight" && !G.enemies.some(e => !e.dead && e.arena)){
    if(M.wave + 1 < MINA_WAVES.length){ M.wave++; M.arena = "wait"; G.timers.push({ t: 1.2, fn: () => { minaWave(M.wave); M.arena = "fight"; } }); toast(`⚔️ Onda ${M.wave + 1}/${MINA_WAVES.length}!`); }
    else { M.arena = "done"; minaGate("g2", false); minaGate("g3", false); SFX.level(); toast("🏆 Emboscada vencida! A passagem para o leste se abriu."); addDrop(P.x, P.y, "item", "pocao_g"); }
  }
  if(M.boss === "idle" && tx > 31.6 && ty > 3 && ty < 26){ M.boss = "fight"; minaGate("g4", true); spawnColosso(); }
}
function minaWave(i){
  for(const [tp, n] of MINA_WAVES[i]) for(let k = 0; k < n; k++){
    const s = randomSpot([14, 6, 13, 7], 50); if(!s) continue;
    const e = spawnEnemy(tp, s.x, s.y, { lv: randi(9, 10), minion: true, elite: k === 0 && i === 1 ? undefined : false });
    e.aggro = true; e.heard = true; e.arena = true; burst(s.x, s.y, 12, "#8ad8ff", 60);
  }
}
function minaKill(e){ /* reservado para eventos futuros */ }
function spawnColosso(){
  const b = spawnEnemy("colosso", 36.5 * TS, 11 * TS, { elite: false });
  b.st = "chase"; b.timer = 2.2; b.phase = 1; b.aggro = true; b.heard = true; G.boss = b; bestSee("colosso");
  $("bossName").textContent = EN.colosso.n + " · Fase 1/2"; $("bossbar").classList.remove("hidden");
  SFX.boss(); SFX.roar(); G.shake = 8; haptic("warn"); music.play("boss");
  burst(b.x, b.y, 50, "#b48aff", 130);
  say([["", "Os cristais do teto tremem. O chão da caverna se ergue e forma um colosso de cristal violeta."], ["", "No peito dele, presa no cristal, uma pedra azul brilha: a terceira Chave Rúnica!"]]);
}
function colShards(e, n){
  const P = G.P;
  for(let i = 0; i < n; i++){ const a = Math.random() * 6.283, r = i === 0 ? 0 : rand(18, 52); teleHz(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 20, 1.1 + i * .1, Math.round(e.atk * 1.1), { rgb: "150,220,255", src: e }); }
  SFX.cast();
}
function colSpikes(e, ax, ay){
  for(let i = 1; i <= 7; i++) teleHz(e.x + ax * i * 22, e.y + ay * i * 22, 16, .55 + i * .09, Math.round(e.atk * 1.3), { rgb: "190,140,255", src: e });
  SFX.cast(); floatText(e.x, e.y - 40, "Espinhos de cristal!", "#c9a0ff", true);
}
function updateColosso(e, dt, d){
  const P = G.P; e.timer -= dt;
  if(e.phase === 1 && e.hp < e.maxHp * .5){
    e.phase = 2; e.st = "roar"; e.timer = 1.5; e.invT = 1.5; e.spd *= 1.2;
    SFX.roar(); G.shake = 9; haptic("heavy"); floatText(e.x, e.y - 44, "O CORAÇÃO DA MINA DESPERTA!", "#c9a0ff", true);
    $("bossName").textContent = EN.colosso.n + " · Fase 2/2";
    G.timers.push({ t: .7, fn: () => { for(const ox of [-70, 70]){ for(let k = 0; k < 20; k++){ const x = e.x + ox + rand(-15, 15), y = e.y + rand(-20, 20); if(!blocked(x, y, 7)){ const g = spawnEnemy("golem_cristal", x, y, { lv: 10, minion: true, elite: false }); g.aggro = true; g.heard = true; burst(x, y, 14, "#8ad8ff", 60); break; } } } } });
    return;
  }
  const enr = e.phase === 2 ? 1.3 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  switch(e.st){
    case "roar": if(e.timer <= 0){ e.st = "chase"; e.timer = 1; } break;
    case "chase":
      e.flip = ax < 0;
      moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt);
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1.2; hurtPlayer(e.atk, e); }
      if(e.timer <= 0){
        const r = Math.random();
        if(r < .4){ e.st = "shardWind"; e.timer = .55; floatText(e.x, e.y - 36, "Estilhaços!", "#8ad8ff", true); }
        else if(r < .7 && d > 40){ e.st = "spikeWind"; e.timer = .5; e.cdir = { x: ax, y: ay }; }
        else { e.st = "slamWind"; e.timer = 1 / enr; }
      }
      break;
    case "shardWind": if(e.timer <= 0){ colShards(e, e.phase === 2 ? 7 : 4); e.st = "chase"; e.timer = rand(2, 2.8) / enr; } break;
    case "spikeWind": e.cdir = { x: ax, y: ay }; e.flip = ax < 0; if(e.timer <= 0){ colSpikes(e, ax, ay); if(e.phase === 2) G.timers.push({ t: .5, fn: () => { if(!e.dead){ const a2 = Math.atan2(G.P.y - e.y, G.P.x - e.x); colSpikes(e, Math.cos(a2), Math.sin(a2)); } } }); e.st = "chase"; e.timer = rand(2.2, 3) / enr; } break;
    case "slamWind":
      if(e.timer <= 0){
        SFX.slam(); G.shake = 7; G.fx.push({ k: "ring", x: e.x, y: e.y, life: .45, max: .45, r: 56, col: "#b48aff" }); burst(e.x, e.y + 6, 34, "#8ad8ff", 130);
        if(d < 54 + P.r) hurtPlayer(e.atk * 1.5, e);
        e.st = "chase"; e.timer = rand(2, 2.8) / enr;
      }
      break;
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onColossoDefeated(e){
  const st = G.story, M = G.mina;
  G.boss = null; $("bossbar").classList.add("hidden"); music.play("vitoria"); G.hz = [];
  M.boss = "dead"; minaGate("g4", false);
  for(const o of G.enemies) if(!o.dead && o !== e){ o.dead = true; burst(o.x, o.y, 10, o.d.col, 60); }
  for(let i = 0; i < 5; i++) addDrop(e.x, e.y, "gold", 55);
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "orbe");
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "cristal");
  const today = dateKey();
  if(st.colossoDay !== today){ st.colossoDay = today; addDrop(e.x, e.y, "item", "orbe_chefe"); orbFx(e, true); }
  dropEquip(e.x, e.y, genItem({ minR: Math.random() < .4 ? 3 : 2, lv: 11, boost: 2 }));
  G.shake = 10; burst(e.x, e.y, 70, "#b48aff", 170); haptic("success");
  const keyNow = st.stage === 4 && st.ms === "a3_chaves" && !frag().mina;
  if(keyNow){ frag().mina = true; addItem("chave_runa", 1); }
  st.colossoKills = (st.colossoKills || 0) + 1;
  G.timers.push({ t: 1.3, fn: () => say(keyNow
    ? [["", "O colosso se parte em mil pedaços que tilintam pelo chão como sinos."], ["", "No meio dos cacos, a pedra azul continua cantando baixinho. Você pega a terceira Chave Rúnica!"], ["", "Um portal se abre no sul da caverna. Ele leva de volta aos Campos."]]
    : [["", "O colosso se desfaz em cristais. Eles vão crescer de novo... um dia."], ["", "Um portal se abre no sul da caverna. Ele leva de volta aos Campos."]],
    () => { if(keyNow){ SFX.level(); toast(`🔑 Chave Rúnica (${keysCount()}/3)!`); questXp(80); keysCheck(); } save(); }) });
  save();
}
