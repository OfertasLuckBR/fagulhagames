"use strict";
/* =========================================================
   MISSÃO PRINCIPAL DO CAPÍTULO 1 (expandida na v0.17)
   G.story.stage continua marcando os grandes blocos; G.story.ms marca o passo dentro deles.

   ATO I — Pedraverde (stage 1 → 2)
     slimes → a1_doran → a1_tomas → a1_batedores → a1_bilhete → a1_lia → a1_avisar
     → a1_preparar (3 fogueiras + 4 peles ao Gorim) → a1_pronto → ataque noturno (stage 2)
   ATO II — A Floresta (stage 3 → 4)
     (Teo é levado) a2_rastros → a2_espinhos → a2_lia → a2_oleo → a2_queimar → a2_grukk → a2_teo
   ATO III — As Chaves de Aldor (stage 4)
     a3_doran → a3_aldric → a3_chaves (Alfa Cinzento/Aldric, Skarn/Toca, Colosso/Mina) → a3_portao → Ruínas (st.ruins)
   ========================================================= */
const said = (lines, cb) => { say(lines, cb); return true; };
function ms(){ return G.story ? G.story.ms || null : null; }
function setMs(id, msg){ G.story.ms = id; if(msg) G.timers.push({ t: .7, fn: () => toast("📜 " + msg) }); save(); }
function aldorOpen(){ const st = G.story; return !!st && (st.stage >= 5 || (st.stage >= 4 && st.ruins >= 1)); }
function frag(){ return G.story.frag || (G.story.frag = {}); }
function keysCount(){ const f = frag(); return (f.aldric ? 1 : 0) + (f.skarn ? 1 : 0) + (f.mina ? 1 : 0); }
function thornsUp(){ const st = G.story; return !!st && st.stage === 3 && !st.thornsBurned; }

/* Saves antigos entram no ponto certo da história nova */
function migrateStory(st){
  if(!st) return;
  st.frag = st.frag || {};
  if(st.stage === 2 && !st.raid && st.ms == null) st.ms = null;
  if(st.stage === 3 && st.ms == null) st.ms = "a2_rastros";
  if(st.stage === 4 && !st.ruins && st.ms == null) st.ms = st.teo ? "a3_doran" : "a2_teo";
}

/* ---------- Lugares e objetos do mundo ---------- */
const BEACONS = [[8.5, 9.6], [25.5, 7.6], [30.5, 19.6]];
const CLUES = [
  [9.5, 11.6, "Uma sandália pequenina, de criança, caída na trilha. Pegadas de goblin seguem para o leste."],
  [20.5, 21.6, "Um pedaço de pano xadrez preso num galho. É da camisa do Teo! Ele deve ter rasgado de propósito."],
  [28.5, 13.6, "Pegadas pequenas no meio das grandes... e, mais à frente, uma muralha de espinhos negros que brilha com runas."]
];
const TEO_CAGE = [41.5, 9.5], INSIGNIA_AT = [12.5, 27.5];
const THORN_X = 33;
// chão livre para os objetos (usado ao montar os mapas)
const MAIN_SPOTS = {
  campos: BEACONS.map(b => [b[0], b[1]]),
  floresta: CLUES.map(c => [c[0], c[1]]).concat([TEO_CAGE, INSIGNIA_AT]),
  mina: [[4.5, 6.5], [6.5, 9.5]]
};

/* Objetos que dá para usar no mundo (k: "wobj") */
const WOBJS = [
  ...BEACONS.map((b, i) => ({ area: "campos", x: b[0], y: b[1], ic: "🔥", label: "Acender",
    can: () => ms() === "a1_preparar" && !(G.story.beacons || {})[i],
    act: () => { const st = G.story; st.beacons = st.beacons || {}; st.beacons[i] = true; SFX.fire(); burst(b[0] * TS, b[1] * TS - 10, 24, "#ff9a3c", 80); haptic("light");
      const n = Object.keys(st.beacons).length; toast(`🔥 Fogueira de vigia acesa (${n}/3)`); questXp(15); mainPrepCheck(); save(); },
    draw: () => drawBeacon(b[0] * TS, b[1] * TS, !!(G.story.beacons || {})[i] || G.story.stage >= 2) })),
  ...CLUES.map((c, i) => ({ area: "floresta", x: c[0], y: c[1], ic: "🔍", label: "Examinar",
    can: () => ms() === "a2_rastros" && !(G.story.clues || {})[i],
    act: () => { const st = G.story; st.clues = st.clues || {}; st.clues[i] = true; SFX.page();
      const n = Object.keys(st.clues).length;
      say([["", c[2]]], () => { questXp(20); if(n >= 3) setMs("a2_espinhos", "Os rastros levam a uma muralha de espinhos no leste da floresta."); else toast(`🔍 Pistas do Teo: ${n}/3`); save(); }); },
    draw: () => { if(ms() === "a2_rastros" && !(G.story.clues || {})[i]) drawSparkle(c[0] * TS, c[1] * TS, "#ffe066"); } })),
  { area: "floresta", x: TEO_CAGE[0], y: TEO_CAGE[1], ic: "🔓", label: "Libertar",
    can: () => G.story.stage >= 4 && !G.story.teo && G.story.bossDead,
    act: rescueTeo, draw: () => drawTeoCage() },
  { area: "floresta", x: INSIGNIA_AT[0], y: INSIGNIA_AT[1], ic: "🔍", label: "Examinar",
    can: () => qState("nina2") === "active" && !count("insignia") && !G.story.insigniaGot,
    act: () => { addItem("insignia", 1); G.story.insigniaGot = true; SFX.item(); say([["", "No meio da lama, perto de uma armadura de couro rasgada, brilha uma insígnia amassada da guarda de Valtor. Tem um nome gravado: TAVO."]]); save(); },
    draw: () => { if(qState("nina2") === "active" && !G.story.insigniaGot) drawSparkle(INSIGNIA_AT[0] * TS, INSIGNIA_AT[1] * TS, "#c0a060"); } }
];
function wobjsHere(){ return G.area ? WOBJS.concat(typeof MINA_OBJS !== "undefined" ? MINA_OBJS : [], typeof TEIAS_OBJS !== "undefined" ? TEIAS_OBJS : [], typeof EVT_OBJS !== "undefined" ? EVT_OBJS : [], typeof seaObjs === "function" ? seaObjs() : [], typeof mercObjs === "function" ? mercObjs() : []).filter(o => o.area === G.area.id) : []; }
function mainInteract(){
  const P = G.P;
  for(const o of wobjsHere()) if(o.can() && Math.hypot(P.x - o.x * TS, P.y - o.y * TS) < 22) return { k: "wobj", o: { x: o.x * TS, y: o.y * TS - 10, w: o } };
  // muralha de espinhos
  if(G.area.id === "floresta" && thornsUp() && Math.abs(P.x - (THORN_X * TS + 8)) < 22) return { k: "wobj", o: { x: THORN_X * TS + 8, y: P.y - 12, w: { ic: ms() === "a2_queimar" ? "🔥" : "🌿", label: ms() === "a2_queimar" ? "Queimar" : "Examinar", act: touchThorns } } };
  return null;
}
function drawMainObjs(list){
  for(const o of wobjsHere()) if(o.draw) list.push({ y: o.y * TS + 2, f: o.draw });
  drawTeiasObjs(list);
  if(G.area.id === "floresta" && (thornsUp() || G.burnT > 0)) list.push({ y: 0, f: drawThorns });
}
function mainLights(light){
  teiasLights(light); evtLights(light);
  if(G.area.id === "campos") BEACONS.forEach((b, i) => { if((G.story.beacons || {})[i] || G.story.stage >= 2) light(b[0] * TS, b[1] * TS - 12, 40, "255,150,60", .4); });
  if(G.area.id === "floresta" && thornsUp()) for(let y = 3; y < 31; y += 4) light(THORN_X * TS + 8, y * TS, 22, "170,80,255", .18);
}

/* ---------- Desenhos ---------- */
function drawSparkle(x, y, col){
  const t = G.t, k = .6 + Math.sin(t * 5 + x) * .4;
  ctx.fillStyle = col; ctx.globalAlpha = k; ctx.fillRect(x - .5, y - 7, 1, 5); ctx.fillRect(x - 2.5, y - 5, 5, 1); ctx.globalAlpha = 1;
  if(Math.random() < .08) G.parts.push({ x: x + rand(-3, 3), y: y - 4, vx: 0, vy: -10, life: .5, max: .5, col, sz: 1 });
}
function drawBeacon(x, y, lit){
  shadow(x, y + 2, 6);
  ctx.fillStyle = "#3a2210"; ctx.fillRect(x - 5, y - 9, 2, 11); ctx.fillRect(x + 3, y - 9, 2, 11); ctx.fillRect(x - 1, y - 9, 2, 11);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 6, y - 12, 12, 4); ctx.fillStyle = "#5c4a3a"; ctx.fillRect(x - 5, y - 11, 10, 2);
  if(lit){ const f = Math.sin(G.t * 15 + x) * 1.2; ctx.fillStyle = "#ff7a2e"; ctx.beginPath(); ctx.moveTo(x - 5, y - 12); ctx.lineTo(x, y - 22 + f); ctx.lineTo(x + 5, y - 12); ctx.fill(); ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(x - 2.5, y - 12); ctx.lineTo(x, y - 17 + f); ctx.lineTo(x + 2.5, y - 12); ctx.fill(); if(Math.random() < .25) G.parts.push({ x: x + rand(-3, 3), y: y - 18, vx: 0, vy: -22, life: .5, max: .5, col: "#ffb347", sz: 1 }); }
  else { ctx.fillStyle = "#6b4426"; ctx.fillRect(x - 4, y - 13, 8, 2); }
}
function drawTeoCage(){
  const x = TEO_CAGE[0] * TS, y = TEO_CAGE[1] * TS, open = G.story.teo;
  shadow(x, y + 7, 10);
  if(!open) drawSpr("teo", x, y + 7, Math.sin(G.t) > 0, false, .75, 1, 0, Math.sin(G.t * 3) * .04);
  ctx.fillStyle = "#3a2210"; ctx.fillRect(x - 10, y - 12, 20, 2); ctx.fillRect(x - 10, y + 6, 20, 2);
  ctx.fillStyle = "#6b4426"; for(let i = 0; i < 6; i++){ if(open && (i === 2 || i === 3)) continue; ctx.fillRect(x - 9 + i * 3.6, y - 11, 1.5, 18); }
  if(!open && G.story.bossDead){ ctx.fillStyle = "#9aa3b0"; ctx.fillRect(x + 8, y - 2, 3, 3); }
}
function drawThorns(){
  const A = G.area, X = THORN_X * TS, t = G.t, burn = G.burnT > 0 ? G.burnT : 0;
  for(let ty = 1; ty < A.h - 1; ty++){
    if(SOLID.has(A.map[ty][THORN_X])) continue;
    const Y = ty * TS;
    if(!inView(X + 8, Y + 8, 20)) continue;
    ctx.globalAlpha = burn ? Math.min(1, burn / 1.5) : 1;
    ctx.fillStyle = "#120a1a"; ctx.fillRect(X + 1, Y, 14, 16);
    ctx.fillStyle = "#2a1838"; for(let i = 0; i < 4; i++){ ctx.beginPath(); ctx.moveTo(X + 1 + i * 4, Y + 16); ctx.lineTo(X + 3 + i * 4, Y + 1 + (i % 2) * 3); ctx.lineTo(X + 5 + i * 4, Y + 16); ctx.fill(); }
    ctx.fillStyle = "#4a2a5a"; for(let i = 0; i < 3; i++) ctx.fillRect(X + 3 + i * 4, Y + 4 + ((ty + i) % 3) * 3, 2, 1);
    const k = .4 + Math.sin(t * 3 + ty) * .3; ctx.fillStyle = `rgba(190,110,255,${k})`; ctx.fillRect(X + 7, Y + 6 + (ty % 2) * 4, 2, 2);
    if(burn && Math.random() < .5) G.parts.push({ x: X + rand(2, 14), y: Y + rand(2, 14), vx: rand(-8, 8), vy: -rand(20, 50), life: .7, max: .7, col: Math.random() < .5 ? "#ff7a2e" : "#ffe066", sz: 2 });
  }
  ctx.globalAlpha = 1;
}

/* ---------- Portões de nível: a história só avança com o herói forte o bastante ---------- */
function needLv(lv, name, why){
  const P = G.P, st = G.story;
  if(P.lvl >= lv){ if(st.gate === lv) st.gate = 0; return true; }
  st.gate = lv; SFX.deny();
  say([[name, `${why} Volte quando estiver no nível ${lv}. (Você está no ${P.lvl}.)`], ["", "💡 Para subir: missões secundárias (NPCs com !), as diárias do Quadro de Avisos da praça, a Torre dos Desafios e monstros mais fortes. Elites dão muito XP."]]);
  return false;
}
let gateT = 0;
function gateToast(lv, msg){ const st = G.story; if(G.P.lvl >= lv) return true; st.gate = lv; if(G.t - gateT > 6){ gateT = G.t; toast(`⛔ ${msg} Nível ${lv} necessário (você: ${G.P.lvl}).`); } return false; }
function gateLine(){ const st = G.story, P = G.P; return st && st.gate && P.lvl < st.gate ? `⛔ Suba para o nível ${st.gate} para continuar (você: ${P.lvl}) · missões secundárias, caçadas e Torre` : null; }

/* ---------- Ações ---------- */
function touchThorns(){
  const m = ms();
  if(m === "a2_queimar"){ if(!needLv(7, "", "Do outro lado dos espinhos se ouvem dezenas de goblins e o rugido do Grukk. Entrar agora seria loucura.")) return; return burnThorns(); }
  if(m === "a2_rastros") return say([["", "Uma muralha de espinhos negros fecha o caminho para o leste. Antes de qualquer coisa, procure pistas do Teo pela floresta."]]);
  if(m === "a2_espinhos") return say([["", "Você golpeia os espinhos, mas eles crescem de novo na mesma hora. Runas goblins brilham nos galhos..."], ["", "Isso é magia de xamã. A Curandeira Lia entende dessas coisas: volte à vila e fale com ela."]], () => setMs("a2_lia", "Fale com a Curandeira Lia sobre os espinhos encantados."));
  return say([["", m === "a2_oleo" ? "Os espinhos encantados ainda bloqueiam o caminho. A Lia está preparando o Óleo Ardente: leve os ingredientes a ela." : "Os espinhos encantados bloqueiam o caminho. A Lia sabe como queimá-los."]]);
}
function burnThorns(){
  removeItem("oleo", 1); G.story.thornsBurned = true; G.burnT = 3; SFX.fire(); SFX.boom(); G.shake = 6; haptic("heavy");
  for(let i = 0; i < 6; i++) G.timers.push({ t: i * .15, fn: () => { SFX.fire(); burst(THORN_X * TS + 8, G.P.y + rand(-80, 80), 30, "#ff7a2e", 120); } });
  G.timers.push({ t: 1.2, fn: () => say([["", "O Óleo Ardente toca os espinhos e explode em chamas violeta! Os galhos se contorcem, gritam... e viram cinzas."], ["", "Do outro lado, a clareira de Grukk. Dá para ouvir risadas de goblins e o choro de uma criança."]], () => setMs("a2_grukk", "Derrote Grukk e salve o Teo!")) });
}
function rescueTeo(){
  const st = G.story;
  say([["", "Você força o cadeado da jaula até ele ceder."], ["Teo", "Você veio! Eu sabia que alguém ia vir!"], ["Teo", "O Grukk falava toda hora de um tal de Malgrath... e de umas chaves de pedra que brilham."], ["Teo", "Eu ouvi tudo escondido! Ele disse que o mestre dele quer as chaves para abrir um portão no norte."], ["", "O Guarda Rui aparece correndo na trilha. “Eu levo o menino para casa, {nome}! Volte quando puder — o Mestre Doran vai querer saber de tudo.”"]],
    () => { st.teo = true; questXp(60); addRep(20); setMs("a3_doran", "Volte à vila e fale com o Mestre Doran."); });
}
function mainPrepCheck(){
  const st = G.story;
  if(ms() === "a1_preparar" && Object.keys(st.beacons || {}).length >= 3 && st.pelts){ setMs("a1_pronto", "Tudo pronto! Volte ao Mestre Doran."); SFX.level(); }
}

/* ---------- Eventos ---------- */
let mainT = 0;
function updateMain(dt){
  if(G.burnT > 0) G.burnT -= dt;
  updateTeias(dt);
  mainT -= dt; if(mainT > 0) return; mainT = .5;
  if(!G.story || G.mode !== "play" || !G.area) return;
  const st = G.story, A = G.area, P = G.P;
  // batedores goblins nos Campos
  if(A.id === "campos" && ms() === "a1_batedores" && st.scouts > 0 && !G.enemies.some(e => e.scout && !e.dead)){
    for(let i = 0; i < st.scouts; i++){
      const s = randomSpot([24, 2, 12, 8], 80); if(!s) continue;
      const e = spawnEnemy(i === 2 ? "goblin_arq" : "goblin", s.x, s.y, { lv: 5, minion: true, elite: false });
      e.hp = e.maxHp = Math.round(e.maxHp * .65); e.atk = Math.round(e.atk * .6); e.xp = Math.round(e.xp * .8); e.scout = true;
    }
    if(!G.scoutTip){ G.scoutTip = true; toast("👀 Batedores goblins no norte dos Campos!"); }
  }
  // Alfa Cinzento: só à noite, perto da cabana do Aldric
  if(A.id === "campos" && ms() === "a3_chaves" && st.alfaQuest && !st.alfaDead){
    if(isNight()){
      if(!G.enemies.some(e => e.alfaC && !e.dead)){
        const s = randomSpot([24, 18, 12, 8], 90);
        if(s){ const e = spawnEnemy("lobo_alfa", s.x, s.y, { lv: Math.max(9, P.lvl), mods: ["veloz", "vampirico"], minion: true });
          e.hp = e.maxHp = Math.round(e.maxHp * 2.2); e.xp = Math.round(e.xp * 2); e.alfaC = true; e.champ = "Alfa Cinzento"; e.aggro = true; e.heard = true;
          SFX.elite(); toast("🐺 Um uivo gelado corta a noite: o Alfa Cinzento chegou!"); }
      }
    } else if(!G.alfaTip){ G.alfaTip = true; toast("🌙 O Alfa Cinzento só aparece à noite. Durma na taverna ou na fogueira do Aldric e escolha acordar à noite."); }
  }
}
function mainKill(e){
  const st = G.story; teiasKill(e);
  if(e.scout && st.scouts > 0){
    st.scouts--;
    if(st.scouts <= 0){ addDrop(e.x, e.y, "item", "bilhete"); floatText(e.x, e.y - 20, "Um bilhete!", "#ffe066", true); setMs("a1_bilhete", "O batedor deixou cair um bilhete. Pegue e leve ao Mestre Doran."); }
    else toast(`👀 Batedores restantes: ${st.scouts}`);
  }
  if(e.alfaC){ st.alfaDead = true; save(); G.timers.push({ t: 1, fn: () => toast("🐺 O Alfa Cinzento caiu! Volte à cabana do Aldric.") }); }
}

/* ---------- Texto do objetivo ---------- */
const MS_LV = { a1_batedores: 3, a2_rastros: 5, a2_espinhos: 5, a2_queimar: 7, a2_grukk: 8, a3_aldric: 9, a3_chaves: 10, a3_portao: 11 };
function recLv(txt, lv){ return txt && lv && G.P.lvl < lv ? `${txt} · ⚠️ recomendado Nv ${lv}` : txt; }
function mainObjective(){ const gl = gateLine(); if(gl) return gl; const tt = teiasObjective(); if(tt) return tt; const t = mainObjective0(); return recLv(t, MS_LV[G.story.ms]); }
function mainObjective0(){
  const st = G.story, m = st.ms, f = frag();
  switch(m){
    case "a1_doran": return "📜 Volte à vila e fale com o Mestre Doran";
    case "a1_tomas": return "📜 Fale com o guarda no portão leste dos Campos";
    case "a1_batedores": return `📜 Derrote os batedores goblins no norte dos Campos (${3 - (st.scouts || 0)}/3)`;
    case "a1_bilhete": return count("bilhete") ? "📜 Leve o bilhete goblin ao Mestre Doran" : "📜 Pegue o bilhete que o batedor deixou cair (norte dos Campos)";
    case "a1_lia": return "📜 Peça à Curandeira Lia para traduzir o bilhete";
    case "a1_avisar": return "📜 Conte ao Mestre Doran o que diz o bilhete";
    case "a1_preparar": { const b = Object.keys(st.beacons || {}).length; return `📜 Prepare a vila: fogueiras de vigia nos Campos ${b}/3 · ${st.pelts ? "portão reforçado ✔" : `4 Peles de Lobo ao Gorim (${Math.min(4, count("pele"))}/4)`}`; }
    case "a1_pronto": return "📜 Avise o Mestre Doran que a vila está pronta";
    case "a2_rastros": return `📜 Procure pistas do Teo na Floresta Sombria (${Object.keys(st.clues || {}).length}/3)`;
    case "a2_espinhos": return "📜 Siga os rastros até a muralha de espinhos (leste da floresta)";
    case "a2_lia": return "📜 Fale com a Curandeira Lia sobre os espinhos encantados";
    case "a2_oleo": return `📜 Leve à Lia: Totem Tribal ${Math.min(3, count("totem"))}/3 · Flor da Lua ${Math.min(3, count("flor_lua"))}/3`;
    case "a2_queimar": return "📜 Use o Óleo Ardente na muralha de espinhos";
    case "a2_grukk": return "📜 Derrote Grukk na clareira, além da muralha";
    case "a2_teo": return "📜 Liberte o Teo da jaula, na clareira de Grukk";
    case "a3_doran": return "📜 Leve o medalhão ao Mestre Doran, na vila";
    case "a3_aldric": return "📜 Procure Aldric, o eremita, perto do monumento nos Campos";
    case "a3_chaves": {
      const parts = [f.aldric ? "✔ Aldric" : st.alfaDead ? "volte ao Aldric" : "Alfa Cinzento (Campos, à noite)", f.skarn ? "✔ Toca" : "Skarn (Toca dos Goblins)", f.mina ? "✔ Mina" : "Mina Abandonada (sul dos Campos)"];
      return `📜 Chaves Rúnicas ${keysCount()}/3: ${parts.join(" · ")}`;
    }
    case "a3_portao": return "📜 Você tem as 3 Chaves Rúnicas! Fale com o Mestre Doran";
  }
  return null;
}

/* ---------- Marcas "!" nos NPCs ---------- */
function mainMark(n){
  const st = G.story, m = st.ms, id = n.id;
  if(teiasMark(n)) return "!";
  const who = {
    a1_doran: ["doran"], a1_tomas: ["tomas", "rui"], a1_bilhete: count("bilhete") ? ["doran"] : [], a1_lia: ["lia"], a1_avisar: ["doran"],
    a1_preparar: !st.pelts && count("pele") >= 4 ? ["gorim"] : [], a1_pronto: ["doran"], a2_lia: ["lia"],
    a2_oleo: count("totem") >= 3 && count("flor_lua") >= 3 ? ["lia"] : [], a3_doran: ["doran"], a3_aldric: ["aldric"],
    a3_chaves: st.alfaDead && !frag().aldric ? ["aldric"] : [], a3_portao: ["doran"]
  }[m] || [];
  if(who.includes(id)) return "!";
  if(id === "vil2" && st.teo && !st.teoThanks) return "!";
  return null;
}

/* ---------- Conversas da missão principal ----------
   Devolve true quando a conversa foi tratada aqui. */
function mainTalk(n){
  const st = G.story, m = st.ms, nm = n.name, P = G.P;
  if(teiasTalk(n)) return true;
  switch(n.id){
    case "doran": {
      if(st.stage === 1 && st.slimes >= 5 && !m) st.ms = "a1_doran";
      const M = st.ms;
      if(M === "a1_doran") return said([
        [nm, "Muito bem, {nome}! Cinco slimes, nenhum arranhão sério. Você está pronto para coisa maior."],
        [nm, "Mas tenho uma preocupação. O guarda Tomás mandou recado: viu goblins rondando os Campos. Goblins! Tão perto da vila..."],
        [nm, "Vá até o portão leste dos Campos e fale com ele. De noite quem fica no posto é o Rui."]
      ], () => { questXp(20); setMs("a1_tomas", "Fale com o guarda no portão leste dos Campos."); });
      if(M === "a1_tomas") return said([[nm, "O portão fica no fim da estrada dos Campos, a leste. O guarda vai te explicar tudo."]]);
      if(M === "a1_batedores") return said([[nm, "Batedores goblins nos Campos? Isso não é bom sinal... Derrote-os, {nome}, e veja o que eles carregam."]]);
      if(M === "a1_bilhete"){
        if(!count("bilhete")) return said([[nm, "O batedor deixou cair alguma coisa? Volte e pegue, pode ser importante!"]]);
        return said([
          [nm, "Um bilhete? Deixe-me ver... Hmm. Rabiscos goblins. Uma lua... e um desenho que parece a nossa vila."],
          [nm, "Não consigo ler isto. Mas a Lia consegue! Quando era jovem, ela cuidou de goblins feridos nas montanhas e aprendeu a língua deles."],
          [nm, "Leve o bilhete até ela, na casa de cura."]
        ], () => setMs("a1_lia", "Leve o bilhete à Curandeira Lia."));
      }
      if(M === "a1_lia") return said([[nm, "A casa da Lia fica no sudoeste da vila, a de telhado roxo."]]);
      if(M === "a1_avisar") return said([
        [nm, "“Quando a lua sorrir, a Toca desce. Fogo nas casas. O velho primeiro.” ...O velho sou eu, não é?"],
        [nm, "Grukk quer me tirar do caminho. Então vamos estar prontos para ele."],
        [nm, "Primeiro: há três fogueiras de vigia nos Campos, abandonadas desde a última guerra. Acenda todas, para vermos os goblins chegando."],
        [nm, "Segundo: o portão da vila está podre. Leve 4 Peles de Lobo ao Gorim, o ferreiro: ele sabe reforçar madeira com couro e ferro."],
        [nm, "Os lobos dos Campos têm as peles que precisamos. Vá, {nome}!"]
      ], () => { st.beacons = st.beacons || {}; setMs("a1_preparar", "Acenda as 3 fogueiras de vigia nos Campos e leve 4 Peles de Lobo ao Gorim."); });
      if(M === "a1_preparar") return said([[nm, `Fogueiras de vigia acesas: ${Object.keys(st.beacons || {}).length}/3. ${st.pelts ? "O Gorim já reforçou o portão." : "E não esqueça das 4 Peles de Lobo para o Gorim."}`]]);
      if(M === "a1_pronto") return said([
        [nm, "As fogueiras estão acesas e o portão está firme. Bom trabalho, {nome}."],
        [nm, "Agora só nos resta esperar. Descanse um pouco..."]
      ], startNightRaid);
      if(st.stage === 2 && st.raid) return said([
        [nm, "Você salvou a vila, {nome}. Graças às fogueiras, vimos os goblins chegando e ninguém se feriu..."],
        ["Fazendeiro Juca", "MESTRE DORAN! O Teo! Levaram o meu Teo!"],
        ["Fazendeiro Juca", "Eu vi pela janela! Um goblin enorme jogou ele num saco e correu para a Floresta Sombria!"],
        [nm, "...Então o ataque era uma distração. Grukk queria um refém."],
        [nm, "{nome}, avisei o guarda Tomás: a partir de agora você pode entrar na floresta. Siga os rastros do Teo."],
        [nm, "Leve estas 60 moedas e compre o que precisar. E tome cuidado: a floresta é bem mais perigosa que os Campos."]
      ], () => { P.gold += 60; SFX.coin(); st.stage = 3; st.clues = {}; questXp(40); setMs("a2_rastros", "Siga os rastros do Teo na Floresta Sombria (depois dos Campos)."); });
      if(st.stage === 3){
        const hint = {
          a2_rastros: "Os rastros do Teo devem começar logo na entrada da Floresta Sombria. Procure com atenção.",
          a2_espinhos: "Uma muralha de espinhos? Vá até ela e veja do que se trata.",
          a2_lia: "Espinhos encantados... A Lia entende de magia de xamã. Fale com ela!",
          a2_oleo: "A Lia precisa de Totens Tribais dos xamãs goblins e de Flores da Lua, que abrem à noite nos Campos.",
          a2_queimar: "Você tem o Óleo Ardente? Então queime aqueles espinhos e traga o Teo de volta!",
          a2_grukk: "Grukk está na clareira, além dos espinhos. Leve poções, {nome}!"
        }[M] || "Grukk está no coração da Floresta Sombria.";
        return said([[nm, hint]]);
      }
      if(st.stage === 4 && !st.ruins){
        if(M === "a2_teo") return said([[nm, "Grukk caiu?! Mas... e o Teo? Ele não está com você? Volte à clareira, depressa!"]]);
        if(M === "a3_doran" || !M) return said([
          [nm, "O Teo está em casa, são e salvo. O Juca não para de chorar de alegria. E Grukk... derrotado! Estou orgulhoso, {nome}."],
          [nm, "Mas o que é isso na sua mão? ...Este símbolo é o selo de Malgrath!"],
          [nm, "E o Teo ouviu Grukk falar de “chaves de pedra que brilham”... Só podem ser as Chaves Rúnicas de Aldor."],
          [nm, "Ao norte dos Campos ficam as Ruínas de Aldor, a antiga cidade dos magos. Lá existe uma Pedra-Oráculo que revela a verdade sobre objetos mágicos."],
          [nm, "Mas o portão das ruínas tem três fechaduras. Quando Aldor caiu, os magos esconderam as três chaves."],
          [nm, "Só uma pessoa viva sabe onde elas estão: Aldric, o velho eremita que mora perto do monumento, nos Campos. Fale com ele."]
        ], () => { questXp(30); setMs("a3_aldric", "Procure Aldric, o eremita, perto do monumento nos Campos."); });
        if(M === "a3_aldric") return said([[nm, "Aldric mora numa cabana perto do monumento antigo, no sudeste dos Campos. É meio ranzinza, mas sabe mais sobre Aldor do que qualquer livro."]]);
        if(M === "a3_chaves") return said([[nm, `Chaves Rúnicas: ${keysCount()}/3. Os servos de Malgrath também estão atrás delas, {nome}. Seja rápido!`]]);
        if(M === "a3_portao" && !needLv(11, nm, "As três chaves! Mas o guardião das ruínas derrubou exércitos inteiros, {nome}. Não vou mandar você para a morte.")) return true;
        if(M === "a3_portao") return said([
          [nm, "As três Chaves Rúnicas! Você conseguiu o que nenhum aventureiro conseguiu em cem anos."],
          [nm, "Leve-as ao Portão de Aldor, no norte dos Campos. Com elas e o medalhão, o portão vai se abrir."],
          [nm, "Dizem que um guardião protege a Pedra-Oráculo. Prepare-se bem antes de tocar nela."]
        ], () => { st.ruins = 1; questXp(40); setMs(null); toast("📜 Vá às Ruínas de Aldor, ao norte dos Campos do Leste."); save(); });
      }
      return false;
    }
    case "tomas": case "rui": {
      if(m === "a1_tomas") return said([
        [nm, "{nome}! Ainda bem que o Doran mandou você. Ontem vi três goblins nos Campos, perto das pedras do norte."],
        [nm, "Não estavam caçando... estavam olhando a vila, contando as casas. São batedores."],
        [nm, "Eu não posso largar o portão. Dê um jeito neles e veja o que carregam, tá bom?"]
      ], () => { st.scouts = 3; setMs("a1_batedores", "Derrote os 3 batedores goblins no norte dos Campos."); });
      if(qState("nina1") === "active" && !st.tavoTomas) return said([
        [nm, "A patrulha do Tavo? Lembro sim. Passaram por aqui faz um mês, indo para a Floresta Sombria atrás de goblins."],
        [nm, "Nunca voltaram. Dizem que acharam restos de um acampamento perto do riacho, no sul da floresta..."]
      ], () => { st.tavoTomas = true; toast("📜 Notícias do Tavo: volte à taverna."); save(); });
      return false;
    }
    case "lia": {
      if(m === "a1_lia") return said([
        [nm, "Um bilhete goblin? Faz tantos anos que não leio isso... Deixe-me ver."],
        [nm, "“Quando a lua sorrir, a Toca desce. Fogo nas casas. O velho primeiro. — G.”"],
        [nm, "“G”... Grukk! E “o velho”... só pode ser o Doran! Corra e conte a ele, {nome}!"]
      ], () => { removeItem("bilhete", 1); questXp(25); setMs("a1_avisar", "Conte ao Mestre Doran o que diz o bilhete."); });
      if(m === "a2_lia") return said([
        [nm, "Espinhos que crescem de novo, com runas brilhando? Isso é Espinheiro de Xamã. Fogo comum não queima."],
        [nm, "Mas eu sei fazer um Óleo Ardente. Preciso de 3 Totens Tribais, que os xamãs goblins carregam..."],
        [nm, "...e de 3 Flores da Lua, que só abrem à noite nos Campos. Traga tudo e eu preparo o óleo."]
      ], () => setMs("a2_oleo", "Leve à Lia 3 Totens Tribais (xamãs goblins) e 3 Flores da Lua (Campos, à noite)."));
      if(m === "a2_oleo"){
        if(count("totem") >= 3 && count("flor_lua") >= 3) return said([
          [nm, "Totens e Flores da Lua! Agora é só misturar... um pouco de óleo de lamparina... e uma prece."],
          [nm, "Pronto: Óleo Ardente. Jogue nos espinhos e afaste-se! E traga o Teo de volta, {nome}."]
        ], () => { removeItem("totem", 3); removeItem("flor_lua", 3); addItem("oleo", 1); SFX.item(); questXp(30); setMs("a2_queimar", "Use o Óleo Ardente na muralha de espinhos da floresta."); });
        return said([[nm, `Ainda faltam ingredientes: Totem Tribal ${Math.min(3, count("totem"))}/3 e Flor da Lua ${Math.min(3, count("flor_lua"))}/3. Os xamãs ficam no meio da floresta; as flores abrem à noite nos Campos.`]], () => { const s = stats(); P.hp = s.maxHp; P.mp = s.maxMp; SFX.heal(); save(); toast("Vida e mana restauradas. Jogo salvo!"); });
      }
      return false;
    }
    case "gorim": {
      if(m === "a1_preparar" && !st.pelts){
        if(count("pele") >= 4) return said([
          [nm, "Peles de lobo para o portão? O Doran está certo, aquela madeira não aguenta um empurrão de goblin."],
          [nm, "Couro curtido por cima, tiras de ferro... e pronto! Vai aguentar até um javali bravo."]
        ], () => { removeItem("pele", 4); st.pelts = true; SFX.slam(); questXp(25); toast("🔨 O Gorim reforçou o portão da vila!"); mainPrepCheck(); save(); });
        return said([[nm, `Para reforçar o portão preciso de 4 Peles de Lobo (você tem ${count("pele")}). Os lobos dos Campos têm de sobra.`]], () => openForge());
      }
      return false;
    }
    case "aldric": {
      if(st.stage < 4 || (st.stage === 4 && (m === "a2_teo" || m === "a3_doran"))) return said([[nm, pick([
        "Hmpf. Visitas. Pois não? Se veio ver o monumento, ele não morde. Ainda.",
        "Aldor... ninguém mais lembra de Aldor. Os jovens só pensam em ouro e espadas.",
        "Está vendo aquele portão de pedra no norte? Já foi a entrada da cidade mais bonita de Eldoria."
      ])]]);
      if(m === "a3_aldric" && !needLv(9, nm, "Hmpf. As chaves estão com bichos que comem aventureiros no café da manhã. Você ainda é verde demais.")) return true;
      if(m === "a3_aldric") return said([
        [nm, "Hmm? Esse medalhão... O selo de Malgrath! Então ele despertou mesmo."],
        [nm, "Sente-se, jovem. Vou contar o que meu avô me contou, e o avô dele contou a ele..."]
      ], () => cutscene([
        { scene: "aldor", t: "Há cem anos, Aldor era a cidade dos magos: torres de cristal, bibliotecas que nunca dormiam." },
        { scene: "aldor", t: "Até que Malgrath, o mais talentoso dos aprendizes, quis o poder da Pedra-Oráculo só para si.", sfx: "thunder" },
        { scene: "aldor", t: "A guerra durou uma noite. Ao amanhecer, os últimos magos prenderam Malgrath num selo nas Terras Cinzentas." },
        { scene: "aldor", t: "E trancaram o caminho até a Pedra com três Chaves Rúnicas, que foram escondidas longe umas das outras." }
      ], () => { enterPlay(); say([
        [nm, "Uma das chaves está comigo. Minha família guarda há gerações."],
        [nm, "Mas não vou entregá-la a qualquer um. Toda noite, uma fera ronda minha cabana: o Alfa Cinzento. Derrote-o e a chave é sua."],
        [nm, "A segunda chave... os goblins roubaram há uns anos. Deve estar com o rei deles, naquela toca imunda ao norte da floresta."],
        [nm, "A terceira desceu com os mineiros para a Mina Abandonada, aqui no sul dos Campos, antes do desabamento."],
        [nm, "Tome: a chave da entrada da mina. Ninguém entra lá há vinte anos. Cuidado com o que cresceu no escuro."]
      ], () => { st.alfaQuest = true; st.minaOpen = true; questXp(40); setMs("a3_chaves", "Junte as 3 Chaves Rúnicas: Alfa Cinzento (à noite), Skarn (Toca) e a Mina Abandonada."); }); }));
      if(m === "a3_chaves"){
        if(st.alfaDead && !frag().aldric) return said([
          [nm, "Ouvi o uivo dele parar no meio da noite... Você derrotou o Alfa Cinzento!"],
          [nm, "Palavra é palavra. Tome a primeira Chave Rúnica. Que ela abra o caminho certo."]
        ], () => { frag().aldric = true; addItem("chave_runa", 1); SFX.level(); questXp(60); toast(`🔑 Chave Rúnica (${keysCount()}/3)!`); keysCheck(); save(); });
        return said([[nm, frag().aldric ? `Faltam ${3 - keysCount()} chave(s). A da Toca está com o rei goblin; a da Mina, no fundo da caverna de cristal.` : "O Alfa Cinzento só aparece à noite, aqui perto da cabana. Se quiser passar o tempo, o Brom aluga quarto na taverna."]]);
      }
      return said([[nm, pick(["Aldor vai abrir de novo... Nunca pensei que viveria para ver isso.", "Quando tocar a Pedra-Oráculo, prepare o coração. Ela mostra a verdade, e a verdade nem sempre é bonita."])]]);
    }
    case "vil2": {
      if(st.stage === 3 && !st.teo) return said([[nm, pick(["Por favor, {nome}... traga o meu Teo de volta. Ele só tem oito anos!", "Não consigo dormir, não consigo comer... Cada barulho lá fora eu acho que é ele voltando."])]]);
      if(st.teo && !st.teoThanks) return said([
        [nm, "{nome}! O Teo me contou tudo: a jaula, o Grukk, você chegando como um herói de verdade!"],
        [nm, "Eu não tenho muito, mas isto aqui era do meu pai. Ele dizia que dava sorte. Fique com você."]
      ], () => { st.teoThanks = true; giveReward({ gold: 150, items: [["pocao_g", 2]], rep: 30, xp: 50 }); });
      return false;
    }
    case "teo": return said([[nm, pick([
      "Quando eu crescer, quero ser herói que nem você! Já estou treinando com um graveto.",
      "O Grukk tinha um bafo HORRÍVEL. Mas eu não chorei. Quase nada.",
      "Meu pai diz que eu não posso mais brincar perto da floresta. Nunca mais. Nem um pouquinho.",
      "Você vai mesmo para as Ruínas de Aldor? Me traz uma pedrinha de lá?"
    ])]]);
    case "tavo": return said([[nm, pick([
      "Devo a minha vida a você, {nome}. Se um dia passar por Valtor, procure a guarda e diga meu nome.",
      "Aquela mina... os cristais se mexiam no escuro. Ainda sonho com isso.",
      "Minha irmã não larga do meu pé desde que voltei. E eu não estou reclamando."
    ])]]);
    case "vil1": {
      if(st.stage === 3 && !st.teo && Math.random() < .6) return said([[nm, "Coitado do Juca... O Teo é tudo que ele tem desde que a mulher se foi. Traga o menino de volta, {nome}."]]);
      return false;
    }
  }
  return false;
}
/* Fim do Ato I: o ataque noturno */
function startNightRaid(){
  const st = G.story;
  cutscene([
    { scene: "ataque", t: "Naquela noite, a lua aparece fina e torta no céu, como um sorriso." },
    { scene: "ataque", t: "Nos Campos, as fogueiras de vigia mostram sombras correndo pela estrada. Os sinos da vila tocam!", sfx: "roar" }
  ], () => { enterPlay(); st.clock = 22 * 60; st.stage = 2; st.ms = null; st.raid = false; questXp(30); G.raidIntroDone = true; raidCheck(); });
}
function keysCheck(){
  if(ms() === "a3_chaves" && keysCount() >= 3) setMs("a3_portao", "Você tem as 3 Chaves Rúnicas! Volte ao Mestre Doran.");
}
/* Pontos no minimapa */
function mainMiniDots(dot, u){
  const st = G.story, A = G.area, m = st.ms;
  teiasDots(dot, u); evtDots(dot, u); if(typeof mercDots === "function") mercDots(dot, u);
  if(A.id === "campos"){
    if(m === "a1_preparar") BEACONS.forEach((b, i) => { if(!(st.beacons || {})[i]) dot(b[0] * TS, b[1] * TS, 1.6 * u, "#ff9a3c"); });
    if(st.minaOpen) dot(37 * TS, 27 * TS, 1.5 * u, "#7df9ff");
  }
  if(A.id === "floresta"){
    if(m === "a2_rastros") CLUES.forEach((c, i) => { if(!(st.clues || {})[i]) dot(c[0] * TS, c[1] * TS, 1.6 * u, "#ffe066"); });
    if(thornsUp()) for(let y = 3; y < A.h - 2; y += 3) dot(THORN_X * TS + 8, y * TS, .9 * u, "#b06aff");
    if(m === "a2_teo") dot(TEO_CAGE[0] * TS, TEO_CAGE[1] * TS, 1.8 * u, "#ffe066");
  }
}
