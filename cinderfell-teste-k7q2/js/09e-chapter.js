"use strict";
/* =========================================================
   CAPÍTULO 1: ATAQUE À VILA, RUÍNAS DE ALDOR, GUARDIÃO,
   PEDRA-ORÁCULO E O NOVO FINAL
   Etapas: 0 Doran · 1 slimes · 2 volta (ataque à vila) · 3 Grukk
           4 medalhão → Doran → Ruínas (st.ruins 0/1/2) · 5 capítulo concluído
   ========================================================= */

/* ---------- Ataque goblin à vila (meio do capítulo) ---------- */
function raidCheck(){
  const st = G.story;
  if(G.area.id !== "vila" || st.stage !== 2 || st.raid) return;
  G.raid = true;
  for(const n of G.npcs){ n.hidden = true; n.path = null; }
  const spots = [[10, 10.6], [14, 13], [20, 11], [24, 9], [17, 7.5], [10.5, 18]];
  spots.forEach(([x, y], i) => {
    const e = spawnEnemy(i === 5 ? "goblin_arq" : "goblin", x * TS, y * TS, { lv: 5, minion: true, elite: false });
    e.hp = e.maxHp = Math.round(e.maxHp * .6); e.atk = Math.round(e.atk * .65); e.xp = Math.round(e.xp * .7); e.raid = true; e.aggro = true;
  });
  if(G.raidIntroDone){ G.raidIntroDone = false; music.play("boss"); G.timers.push({ t: .5, fn: () => say([["Mestre Doran", "Eles vieram, como dizia o bilhete! Os aldeões estão trancados em casa. Expulse esses goblins, {nome}!"]]) }); return; }
  G.timers.push({ t: .4, fn: () => cutscene([
    { scene: "ataque", t: "Ao voltar dos Campos, {nome} vê fumaça subindo dos telhados de Pedraverde..." },
    { scene: "ataque", t: "Goblins! Eles invadiram a vila enquanto você treinava!", sfx: "roar" }
  ], () => { enterPlay(); music.play("boss"); say([["Mestre Doran", "{nome}! Eu levei os aldeões para dentro das casas. Expulse esses goblins da vila!"]]); }) });
}
function raidUpdate(){
  if(!G.raid) return;
  if(Math.random() < .08) G.parts.push({ x: rand(4, 26) * TS, y: rand(3, 18) * TS, vx: rand(-5, 5), vy: -14, life: 1.2, max: 1.2, col: "rgba(90,80,80,.5)", sz: 3 });
  if(G.enemies.some(e => e.raid && !e.dead)) return;
  G.raid = false; const st = G.story; st.raid = true;
  for(const n of G.npcs) n.cur = null; placeNpcs(true);
  music.play("vila"); SFX.level();
  say([["Mestre Doran", "Você expulsou todos eles! A vila inteira viu a sua coragem, {nome}."], ["Aldeã Marta", "Obrigada! Achei que a gente não ia escapar dessa..."], ["Mestre Doran", "Venha falar comigo na praça. Precisamos entender de onde esses goblins vieram."]],
    () => { questXp(45); P_gold(50); G.timers.push({ t: .8, fn: () => addRep(20) }); save(); });
}
function P_gold(n){ G.P.gold += n; SFX.coin(); toast(`Os aldeões juntaram ${n} moedas de agradecimento.`); }
function raidLeft(){ return G.enemies.filter(e => e.raid && !e.dead).length; }

/* ---------- Ruínas de Aldor ---------- */
function ruinsEnter(){
  const st = G.story;
  if(G.area.id !== "ruinas") return;
  if(st.stage === 4 && !st.ruins) st.ruins = 1;
  if(!st.ruinsGate){
    st.ruinsGate = true;
    if(count("chave_runa")) removeItem("chave_runa", count("chave_runa"));
    G.timers.push({ t: .6, fn: () => G.area.id === "ruinas" && say([["", "As três Chaves Rúnicas giram nas fechaduras e o Medalhão Sombrio vibra na sua mochila. O portão de pedra se abre com um estrondo..."], ["", "Ruínas de uma cidade antiga se espalham à sua frente. Lá no alto, uma pedra enorme brilha fraquinho: a Pedra-Oráculo."]]) });
  }
  G.ruinsBoss = "idle";
}
function oracleNear(){ const A = G.area; if(!A.oracle) return false; return Math.hypot(G.P.x - A.oracle.x * TS, G.P.y - A.oracle.y * TS) < 30; }
function updateRuins(){
  if(G.area.id !== "ruinas") return;
  const st = G.story, P = G.P, O = G.area.oracle;
  // o Guardião acorda quando o herói se aproxima do pátio do oráculo
  if(G.ruinsBoss === "idle" && st.stage >= 4 && Math.hypot(P.x - O.x * TS, P.y - (O.y + 4) * TS) < 7 * TS){ G.ruinsBoss = "fight"; spawnGuardian(); }
  const b = G.boss;
  if(b && b.type === "guardiao" && b.shield){
    const alive = (b.pylons || []).filter(p => !p.dead);
    if(!alive.length){ b.shield = false; b.invT = 0; stunE(b, 3); b.st = "chase"; b.timer = 3; floatText(b.x, b.y - 40, "O escudo se partiu!", "#ffe066", true); SFX.boss(); G.shake = 8; burst(b.x, b.y - 10, 40, "#ffb52e", 120); }
    else b.invT = 1;
  }
}
function spawnGuardian(){
  const O = G.area.oracle, b = spawnEnemy("guardiao", O.x * TS, (O.y + 4.4) * TS, { elite: false });
  b.st = "chase"; b.timer = 2.5; b.phase = 1; b.aggro = true; b.heard = true; G.boss = b; bestSee("guardiao");
  $("bossName").textContent = EN.guardiao.n; $("bossbar").classList.remove("hidden");
  SFX.boss(); G.shake = 8; music.play("boss");
  burst(b.x, b.y, 50, "#9a968a", 120);
  say([["", "O chão treme. As pedras do pátio se erguem e formam um colosso com olhos de fogo!"], ["Guardião de Aldor", "INTRUSO... O ORÁCULO... NÃO É PARA OS VIVOS..."]]);
}
function updateGuardian(e, dt, d){
  const P = G.P; e.timer -= dt;
  if(e.phase === 1 && e.hp < e.maxHp * .55){
    e.phase = 2; e.shield = true; e.invT = 1; e.st = "chase"; e.timer = 2;
    floatText(e.x, e.y - 44, "ESCUDO RÚNICO!", "#ffb52e", true); SFX.roar(); G.shake = 6;
    const O = G.area.oracle; e.pylons = [];
    for(const dx of [-5.5, 5.5]){ const p = spawnEnemy("pilar", (O.x + dx) * TS, (O.y + 3) * TS, { elite: false, minion: true }); p.aggro = true; e.pylons.push(p); burst(p.x, p.y, 20, "#ffb52e", 80); }
    toast("🛡️ O Guardião está protegido! Destrua os dois Pilares Rúnicos.");
  }
  if(e.phase === 2 && !e.shield && e.hp < e.maxHp * .25 && !e.enraged){ e.enraged = true; e.spd *= 1.35; floatText(e.x, e.y - 44, "FÚRIA ANCESTRAL!", "#ff6b3c", true); SFX.roar(); }
  const enr = e.enraged ? 1.3 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  switch(e.st){
    case "chase":
      e.flip = ax < 0;
      moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt);
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1.3; hurtPlayer(e.atk, e); }
      if(e.timer <= 0){
        if(d < 80 && Math.random() < .55){ e.st = "slamWind"; e.timer = 1 / enr; }
        else { e.st = "rockWind"; e.timer = .6; }
      }
      break;
    case "slamWind":
      if(e.timer <= 0){
        SFX.slam(); G.shake = 8; vibrate(60); G.fx.push({ k: "ring", x: e.x, y: e.y, life: .45, max: .45, r: 58, col: "#ffb52e" }); burst(e.x, e.y + 6, 34, "#9a968a", 130);
        if(d < 56 + P.r){ const dd = hurtPlayer(Math.round(e.atk * 1.5), e); if(dd) stunP(.6); }
        e.st = "chase"; e.timer = rand(2.2, 3) / enr;
      }
      break;
    case "rockWind":
      e.flip = ax < 0;
      if(e.timer <= 0){
        const n = e.enraged ? 5 : 3, a0 = Math.atan2(ay, ax);
        for(let i = 0; i < n; i++){ const a = a0 + (i - (n - 1) / 2) * .3; G.projs.push({ x: e.x, y: e.y - 16, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, r: 5, own: "e", lv: e.lv, dmg: Math.round(e.atk * 1.1), life: 1.8, k: "rock" }); }
        SFX.whoosh(); e.st = "chase"; e.timer = rand(2.2, 3.2) / enr;
      }
      break;
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onGuardianDefeated(e){
  const st = G.story;
  G.boss = null; $("bossbar").classList.add("hidden"); music.play("vitoria"); G.ruinsBoss = "dead";
  for(const o of G.enemies) if(!o.dead && o !== e && (o.type === "pilar")) o.dead = true;
  for(let i = 0; i < 4; i++) addDrop(e.x, e.y, "gold", 55);
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "orbe");
  for(let i = 0; i < 2; i++) addDrop(e.x, e.y, "item", "fragmento");
  const today = dateKey();
  if(st.guardDay !== today){ st.guardDay = today; addDrop(e.x, e.y, "item", "orbe_chefe"); orbFx(e, true); }
  dropEquip(e.x, e.y, genItem({ minR: st.ruins === 2 || st.stage >= 5 ? 2 : 3, lv: 10, boost: 2 }));
  G.shake = 12; burst(e.x, e.y, 70, "#ffb52e", 170);
  const first = st.ruins === 1;
  if(st.ruins === 1) st.ruins = 2;
  G.timers.push({ t: 1.2, fn: () => say(first
    ? [["Guardião de Aldor", "...TALVEZ... VOCÊ SEJA... AQUELE QUE ELES ESPERAVAM..."], ["", "O colosso desmorona. A Pedra-Oráculo começa a brilhar intensamente."]]
    : [["", "O Guardião desmorona outra vez. As pedras voltarão a se erguer na próxima visita."]]) });
  save();
}
function drawOracle(){
  const A = G.area; if(!A.oracle) return;
  const x = A.oracle.x * TS, y = A.oracle.y * TS, t = G.t, st = G.story, on = st.ruins >= 2 || st.ruinsDone;
  shadow(x, y + 6, 16);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 16, y - 2, 32, 9); ctx.fillStyle = "#8a8a7a"; ctx.fillRect(x - 15, y - 1, 30, 7); ctx.fillStyle = "#a8a898"; ctx.fillRect(x - 15, y - 1, 30, 2);
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 7, y - 30); ctx.lineTo(x + 7, y - 30); ctx.lineTo(x + 11, y); ctx.fill();
  ctx.fillStyle = "#6c6c60"; ctx.beginPath(); ctx.moveTo(x - 9.5, y - 1); ctx.lineTo(x - 6, y - 28.5); ctx.lineTo(x + 6, y - 28.5); ctx.lineTo(x + 9.5, y - 1); ctx.fill();
  ctx.fillStyle = "#8a8a7a"; ctx.fillRect(x - 6, y - 28, 4, 26);
  const g = on ? .7 + Math.sin(t * 3) * .3 : .25 + Math.sin(t * 1.5) * .1;
  ctx.fillStyle = `rgba(180,140,255,${g})`; ctx.beginPath(); ctx.ellipse(x, y - 17, 4.5, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${g})`; ctx.beginPath(); ctx.arc(x, y - 17, 1.6, 0, 7); ctx.fill();
  if(on && Math.random() < .3) G.parts.push({ x: x + rand(-8, 8), y: y - rand(4, 30), vx: 0, vy: -12, life: .8, max: .8, col: "#c9a0ff", sz: 1.2 });
}
function oracleLight(light){ const A = G.area; if(!A.oracle) return; const on = G.story.ruins >= 2 || G.story.ruinsDone; light(A.oracle.x * TS, A.oracle.y * TS - 17, on ? 50 : 22, "180,140,255", on ? .45 : .2); }
function touchOracle(){
  const st = G.story;
  if(G.boss){ toast("O Guardião não deixa você chegar perto!"); return; }
  if(st.ruins < 2 && !st.ruinsDone) return say([["", "A pedra está fria e apagada. Algo ainda protege este lugar..."]]);
  if(st.ruinsDone) return say([["", "A Pedra-Oráculo brilha em silêncio."]], () => ask("", "Rever a visão de Malgrath?", [["Rever a visão", () => chapterFinale(true)], ["Não", null]]));
  chapterFinale(false);
}

/* ---------- O novo final do Capítulo 1 ---------- */
function chapterFinale(replay){
  for(const dr of G.drops) collectDrop(dr, true);
  G.drops = []; music.play("title");
  cutscene([
    { scene: "trevas", t: "Ao tocar a Pedra-Oráculo, o Medalhão Sombrio queima em sua mão. Uma visão invade a mente de {nome}..." },
    { scene: "trevas", t: "Um trono de ossos nas Terras Cinzentas. Malgrath ergue a mão, e três sombras se ajoelham diante dele.", sfx: "thunder" },
    { scene: "medalhao", t: "“Morvath, desperte os mortos sob a Cidade de Valtor. Kael, prepare a minha fortaleza nas montanhas.”" },
    { scene: "trevas", t: "“E o garoto de Pedraverde... tragam-me o medalhão. Ele não faz ideia do que carrega.”", sfx: "roar" },
    { scene: "doran", t: "De volta à vila, Doran ouve tudo em silêncio. “Então é verdade... o medalhão é uma das Chaves do Selo.”" },
    { scene: "doran", t: "“Se Malgrath reunir todas as chaves, o selo que o prende se quebra de vez. Precisamos chegar a Valtor antes dos servos dele.”" },
    { scene: "heroi", t: "“Partimos ao amanhecer.” A jornada de {nome} está só começando." },
    { scene: "capitulo", title: "Fim do Capítulo 1", t: "Continua em: Capítulo 2 — A Saga", sfx: "boom", dur: 6 }
  ], () => {
    const st = G.story, first = st.stage < 5;
    st.stage = Math.max(st.stage, 5); st.ruinsDone = true; enterPlay();
    const s = stats(); G.P.hp = s.maxHp; G.P.mp = s.maxMp;
    loadArea("vila", 15.5 * TS, 13.8 * TS);
    if(!replay){ if(first) questXp(150); toast("Capítulo 1 concluído! Jogo salvo."); }
  }, { skip: replay });
}
// compatibilidade: chamada antiga
function chapterEnd(){ chapterFinale(false); }

/* ---------- Portão de Aldor (desenhado nos Campos) ---------- */
function drawAldorGate(){
  if(G.area.id !== "campos") return;
  const x = 20 * TS, y = 1.6 * TS, open = aldorOpen();
  for(const sx of [-1, 1]){ const px = x + sx * 22; ctx.fillStyle = "#1a1424"; ctx.fillRect(px - 6, y - 26, 12, 30); ctx.fillStyle = "#9a968a"; ctx.fillRect(px - 5, y - 25, 10, 28); ctx.fillStyle = "#b8b4a8"; ctx.fillRect(px - 5, y - 25, 3, 28); }
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 28, y - 32, 56, 8); ctx.fillStyle = "#8a8678"; ctx.fillRect(x - 27, y - 31, 54, 6);
  ctx.fillStyle = open ? "rgba(180,140,255,.8)" : "#4d515c"; ctx.beginPath(); ctx.arc(x, y - 28, 2.5, 0, 7); ctx.fill();
  if(!open){ ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 17, y - 24, 34, 26); ctx.fillStyle = "#6c6860"; ctx.fillRect(x - 16, y - 23, 15, 24); ctx.fillRect(x + 1, y - 23, 15, 24); ctx.fillStyle = "#4d515c"; ctx.beginPath(); ctx.arc(x, y - 12, 4, 0, 7); ctx.fill(); }
}
