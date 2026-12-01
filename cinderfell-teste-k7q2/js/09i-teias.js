"use strict";
/* =========================================================
   CAPÍTULO 2 · PARTE 1 — A RAINHA DAS TEIAS
   stage 5 (depois da Pedra-Oráculo):
     c2_doran → c2_mirela → c2_casulos (3 casulos) → c2_mirela2 → c2_teares (3 Fios de Prata)
     → c2_kharrak (chefe, Bosque) → c2_ninho → c2_rainha (Vésper, Ninho) → c2_fim (Doran) → stage 6

   A história: Vésper era a Tecelã de Valtor e tecia o Véu de Prata que protegia a estrada.
   Morvath, servo de Malgrath, pediu que ela guardasse "uma pedra" (a segunda Chave do Selo).
   A pedra a transformou na Rainha das Teias. Os Fios de Prata guardam as lembranças dela.
   ========================================================= */
function c2(){ const st = G.story; st.c2 = st.c2 || {}; return st.c2; }
function teiasOpen(){ const st = G.story; return !!st && (st.stage >= 6 || (st.stage === 5 && !!c2().go)); }
const CASULOS = [
  [8.5, 10.6, [["Mercador Olavo", "Ar! AR! Pensei que ia morrer embrulhado igual a um presunto! Obrigado, obrigado!"], ["Mercador Olavo", "Vou correr para o acampamento. Se vir o Davi, ele vinha logo atrás de mim."]]],
  [40.5, 9.6, [["Mercadora Teresa", "Eu... ainda estou viva? Minha carroça, minhas sedas... esqueça as sedas. Obrigada!"], ["Mercadora Teresa", "O rapaz que vinha com a gente foi levado mais para o sul, perto do riacho seco."]]],
  [12.5, 27.6, [["Davi", "*cof cof* A Mirela te mandou, né? Ela sempre manda alguém me buscar."], ["Davi", "Eu vi a Rainha, lá no Ninho. Preciso contar uma coisa para a minha irmã. Te encontro no acampamento!"]]]
];
const TEARES = [
  [6.5, 18.6, [["Lembrança", "Uma oficina cheia de luz. Uma mulher de cabelos prateados ri enquanto tece."], ["Lembrança", "“Mais um fio, Valtor, e você dorme segura esta noite.”"]]],
  [30.5, 16.6, [["Lembrança", "Um homem de capa negra e sorriso gentil se curva diante dela."], ["Lembrança", "“Sou Morvath, conselheiro do rei. Guarde esta pedra para o meu mestre, Tecelã, e nada de mal entrará pela estrada.”"]]],
  [22.5, 30.6, [["Lembrança", "A pedra pulsa no escuro. A Tecelã grita."], ["Lembrança", "Os dedos dela se alongam e ficam negros... e oito olhos se abrem no espelho."]]]
];
const CAMPFIRE = [24.5, 4.4];
const C2_MS_LV = { c2_casulos: 12, c2_teares: 13, c2_kharrak: 14, c2_ninho: 15, c2_rainha: 16 };

/* ---------- Objetos do mundo ---------- */
const TEIAS_OBJS = [
  ...CASULOS.map((c, i) => ({ area: "teias", x: c[0], y: c[1], ic: "🗡️", label: "Cortar",
    can: () => ms() === "c2_casulos" && !(c2().cas || {})[i],
    act: () => cutCocoon(i), draw: () => drawCocoon(c[0] * TS, c[1] * TS, !!(c2().cas || {})[i] || G.story.stage >= 6 || !!c2().davi) })),
  ...TEARES.map((t, i) => ({ area: "teias", x: t[0], y: t[1], ic: "🧵", label: "Tocar o tear",
    can: () => ms() === "c2_teares" && !(c2().tear || {})[i] && !G.tearWave,
    act: () => touchLoom(i), draw: () => drawLoom(t[0] * TS, t[1] * TS, i) })),
  { area: "teias", x: 38.5, y: 27.2, ic: "🪲", label: "Desafiar Kharrak",
    can: () => !!G.story.kharrakDead && !G.boss,
    act: () => ask("", "Bater na carapaça vazia e chamar Kharrak de novo? (Orbe do Chefe 1× por dia)", [["Desafiar", () => spawnKharrak(true)], ["Agora não", null]]),
    draw: () => { if(G.story.kharrakDead && !G.boss) drawShell(38.5 * TS, 27.2 * TS); } },
  { area: "ninho", x: 22.5, y: 3.6, ic: "🕸️", label: "Tocar o trono",
    can: () => !!G.story.vesperDead && !G.boss,
    act: () => ask("", "O trono de seda ainda vibra. Chamar o Eco da Rainha para uma nova luta? (Orbe do Chefe 1× por dia)", [["Chamar", () => spawnVesper(true)], ["Agora não", null]]),
    draw: () => {} }
];

/* ---------- Ao entrar nas áreas ---------- */
function teiasEnter(id, fromSave){
  G.tearWave = null;
  const st = G.story;
  if(id === "teias"){
    if(!fromSave && !st.c2Tip){ st.c2Tip = true; G.timers.push({ t: 1.6, fn: () => toast("⚠️ Bosque das Teias: monstros de nível 12 a 15. As aranhas dão um bote: saia do círculo!") }); }
    if(st.vesperDead) for(const e of G.enemies) if(e.type === "casulo_ovos" && Math.random() < .5) e.dead = true;   // as teias estão se soltando
  }
  if(id === "ninho"){
    if(ms() === "c2_ninho") setMs("c2_rainha", "Chegue ao Trono de Seda, no fundo do Ninho.");
    if(!fromSave) G.timers.push({ t: 1.4, fn: () => toast("🕸️ Teias grudentas no chão deixam você lento. Desvie delas!") });
  }
}

/* ---------- Ações ---------- */
function cutCocoon(i){
  const C = c2(); C.cas = C.cas || {}; C.cas[i] = true;
  SFX.swing(); SFX.hiss(); burst(CASULOS[i][0] * TS, CASULOS[i][1] * TS - 8, 30, "#ece6f4", 90); haptic("medium");
  const n = Object.keys(C.cas).length;
  say(CASULOS[i][2], () => {
    questXp(40);
    // as aranhas vêm ver o barulho
    const cx = CASULOS[i][0] * TS, cy = CASULOS[i][1] * TS, list = i === 2 ? ["aranha", "aranha", "aranha_cuspe", "casulo_ovos"] : ["aranha", "aranha", "aranha_cuspe"];
    for(const tp of list){ for(let k = 0; k < 20; k++){ const a = Math.random() * 6.283, r = rand(50, 80), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if(!blocked(x, y, 7)){ const e = spawnEnemy(tp, x, y, { lv: randi(12, 13), minion: true, elite: tp === "aranha" && Math.random() < .3 ? undefined : false }); e.aggro = tp !== "casulo_ovos"; e.heard = true; burst(x, y, 10, "#8a7a9a", 50); break; } } }
    toast("🕷️ As aranhas ouviram! Cuidado!");
    if(n >= 3){ C.davi = true; refreshNpcs(); setMs("c2_mirela2", "Todos foram libertados. Volte ao acampamento da Mirela."); }
    else G.timers.push({ t: 1.5, fn: () => toast(`🕸️ Casulos cortados: ${n}/3`) });
    save();
  });
}
function touchLoom(i){
  SFX.page(); haptic("light");
  say(TEARES[i][2], () => {
    const tx = TEARES[i][0] * TS, ty = TEARES[i][1] * TS;
    floatText(tx, ty - 26, "As guardiãs do tear acordaram!", "#ece6f4", true); SFX.elite();
    G.tearWave = { i, n: 0 };
    const list = ["aranha", "aranha", "aranha_cuspe", i === 2 ? "besouro" : "mariposa"];
    list.forEach((tp, k) => { for(let q = 0; q < 20; q++){ const a = k / list.length * 6.283 + rand(-.4, .4), r = rand(46, 70), x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r; if(!blocked(x, y, 7)){ const e = spawnEnemy(tp, x, y, { lv: randi(13, 14), minion: true, elite: k === 0 ? undefined : false, eliteChance: .35 }); e.tear = i; e.aggro = true; e.heard = true; G.tearWave.n++; burst(x, y, 12, "#ece6f4", 60); break; } } });
  });
}
function loomDone(i){
  const C = c2(); C.tear = C.tear || {}; C.tear[i] = true; G.tearWave = null;
  addItem("fio_prata", 1); SFX.item(); SFX.heal(); questXp(70);
  burst(TEARES[i][0] * TS, TEARES[i][1] * TS - 12, 40, "#dfe8ff", 110);
  const n = Object.keys(C.tear).length;
  toast(`🧵 Fio de Prata (${n}/3)`);
  if(n >= 3) G.timers.push({ t: 1.2, fn: () => say([
    ["", "Os três Fios de Prata se enrolam sozinhos no seu pulso e apontam para o sudeste, onde as árvores são mais escuras."],
    ["", "Por um instante você ouve uma voz cantando baixinho: “Dorme, Valtor, dorme... o Véu te guarda até o sol...”"],
    ["", "Mais à frente, entre as árvores, algo de metal se arrasta. A entrada do Ninho tem um guarda."]
  ], () => setMs("c2_kharrak", "Derrote Kharrak, o Besouro de Ferro, na clareira do sudeste.")) });
  save();
}

/* ---------- Atualização ---------- */
let teiasT = 0;
function updateTeias(dt){
  const st = G.story; if(!st || !G.area) return;
  // saves que terminaram o Capítulo 1 entram no Capítulo 2
  if(st.stage === 5 && !st.ms && !c2().go && st.ruinsDone) st.ms = "c2_doran";
  if(G.mode !== "play") return;
  const A = G.area, P = G.P;
  // teias grudentas do Ninho
  if(A.sticky){
    let on = false;
    for(const [sx, sy, r] of A.sticky) if(Math.hypot(P.x - sx * TS, P.y - sy * TS) < r * TS){ on = true; break; }
    if(on){ const s = pst(); if(!(s.slow > 0)) floatText(P.x, P.y - 24, "Grudento!", "#ece6f4"); s.slow = Math.max(s.slow || 0, .25); }
  }
  teiasT -= dt; if(teiasT > 0) return; teiasT = .3;
  if(A.id === "teias"){
    if(G.tearWave && !G.enemies.some(e => !e.dead && e.tear === G.tearWave.i)) loomDone(G.tearWave.i);
    const ar = A.arena;
    if(ms() === "c2_kharrak" && !st.kharrakDead && !G.boss && Math.hypot(P.x - ar.x * TS, P.y - ar.y * TS) < 5 * TS) spawnKharrak(false);
  }
  if(A.id === "ninho" && !G.boss && !st.vesperDead && P.y < 11.2 * TS && ms() === "c2_rainha") spawnVesper(false);
}
function refreshNpcs(){ const A = G.area; G.npcs = A.npcs.filter(n => !n.req || n.req()).map(n => ({ ...n, x: 0, y: 0, hx: 0, hy: 0, r: 5, t: Math.random() * 3, tx: 0, ty: 0, cur: null, hidden: false })); placeNpcs(true); }
function teiasKill(e){ /* a contagem das ondas é feita em updateTeias */ }

/* ---------- Kharrak, o Besouro de Ferro ---------- */
function spawnKharrak(rematch){
  const A = G.area, st = G.story, b = spawnEnemy("kharrak", A.arena.x * TS, (A.arena.y - .5) * TS, { elite: false });
  b.st = "roar"; b.timer = 1.6; b.phase = 1; b.aggro = true; b.heard = true; b.armor = .35; b.noKb = true; G.boss = b; bestSee("kharrak");
  $("bossName").textContent = EN.kharrak.n + " · Fase 1/2"; $("bossbar").classList.remove("hidden");
  SFX.boss(); SFX.roar(); G.shake = 8; haptic("warn"); music.play("boss");
  for(let i = 0; i < 40; i++) G.parts.push({ x: b.x + rand(-30, 30), y: b.y + rand(-10, 14), vx: rand(-60, 60), vy: rand(-80, -10), life: .8, max: .8, col: pick(["#5a4a3a", "#8a7a6a", "#3a2e22"]), sz: 2 });
  if(!rematch) say([["", "O chão da clareira se abre. Uma carapaça de ferro do tamanho de uma carroça sai da terra, soltando pedras para todo lado."], ["Mirela", "(gritando de longe) É o Kharrak! Quando ele bater de cabeça na pedra, a carapaça abre: É AÍ QUE VOCÊ BATE!"]]);
}
function updateKharrak(e, dt, d){
  const P = G.P; e.timer -= dt;
  if(e.phase === 1 && e.hp < e.maxHp * .5 && e.st !== "charge" && e.st !== "burrow"){
    e.phase = 2; e.st = "roar"; e.timer = 1.4; e.invT = 1.4; e.spd *= 1.15;
    SFX.roar(); G.shake = 9; haptic("heavy"); floatText(e.x, e.y - 44, "A CARAPAÇA SE FECHA!", "#9ad0e0", true);
    $("bossName").textContent = EN.kharrak.n + " · Fase 2/2";
    G.timers.push({ t: .6, fn: () => { for(const ox of [-60, 60]) spawnHelperAt(e, "besouro", ox, 20, e.lv - 1, "#5a7a8a"); } });
    return;
  }
  const enr = e.phase === 2 ? 1.25 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  if(e.open > 0){ e.open -= dt; if(e.open <= 0){ e.armor = .35; } }
  switch(e.st){
    case "roar": if(e.timer <= 0){ e.st = "chase"; e.timer = 1.2; } break;
    case "chase":
      e.flip = ax < 0;
      moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt);
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1.1; const dd = hurtPlayer(e.atk, e); if(dd) mobHitPlayer(e, dd); }
      if(e.timer <= 0){
        const r = Math.random();
        if(r < .45 && d > 40){ e.st = "chargeWind"; e.timer = .85 / enr; e.cdir = { x: ax, y: ay }; floatText(e.x, e.y - 40, "Investida!", "#ff9a3c", true); SFX.grunt(); }
        else if(r < .75){ e.st = "burrow"; e.timer = 1.4; e.invT = 99; e.hidden = true; SFX.slam(); G.shake = 5; burst(e.x, e.y + 8, 30, "#6a5a4a", 90); floatText(e.x, e.y - 30, "Cavou para baixo da terra!", "#c8b890", true); }
        else if(e.phase === 2){ e.st = "spin"; e.timer = 3.2; e.armor = .8; floatText(e.x, e.y - 40, "Rolando!", "#9ad0e0", true); SFX.whoosh(); }
        else { e.st = "stompWind"; e.timer = .9; }
      }
      break;
    case "chargeWind":
      e.cdir = { x: ax, y: ay }; e.flip = ax < 0;
      if(e.timer <= 0){ e.st = "charge"; e.timer = 1.1; e.hitP = false; }
      break;
    case "charge": {
      const want = 260 * enr * dt, ox = e.x, oy = e.y; moveEnt(e, e.cdir.x * want, e.cdir.y * want);
      if(Math.random() < .7) G.parts.push({ x: e.x + rand(-8, 8), y: e.y + 10, vx: rand(-30, 30), vy: rand(-20, 0), life: .4, max: .4, col: "#8a7a6a", sz: 2 });
      if(!e.hitP && d < e.r + P.r + 4){ e.hitP = true; const dd = hurtPlayer(Math.round(e.atk * 1.5), e); if(dd) stunP(.6); }
      const blockedNow = Math.hypot(e.x - ox, e.y - oy) < want * .3;
      if(blockedNow){ SFX.slam(); G.shake = 8; haptic("heavy"); burst(e.x, e.y, 30, "#c8d0dc", 110); stunE(e, 2.2); e.open = 2.6; e.armor = 0; floatText(e.x, e.y - 40, "Carapaça aberta! BATA AGORA!", "#ffe066", true); e.st = "chase"; e.timer = rand(2.6, 3.2); }
      else if(e.timer <= 0){ e.st = "chase"; e.timer = rand(1.8, 2.4) / enr; }
      break;
    }
    case "burrow":
      // vai por baixo da terra até perto do herói
      { const v = norm(P.x - e.x, P.y - e.y); moveEnt(e, v.x * 120 * dt, v.y * 120 * dt); }
      if(Math.random() < .5) G.parts.push({ x: e.x + rand(-6, 6), y: e.y + 6, vx: rand(-20, 20), vy: -rand(10, 40), life: .4, max: .4, col: "#6a5a4a", sz: 2 });
      if(e.timer <= 0){
        e.st = "emerge"; e.timer = .9; e.tx = P.x; e.ty = P.y;
        teleHz(P.x, P.y, 30, .9, Math.round(e.atk * 1.6), { rgb: "200,160,90", src: e, onHit: () => stunP(.5) });
      }
      break;
    case "emerge":
      if(e.timer <= 0){ e.x = e.tx; e.y = e.ty; moveEnt(e, 0, 0); e.hidden = false; e.invT = 0; SFX.slam(); G.shake = 7; burst(e.x, e.y + 6, 36, "#6a5a4a", 120); e.st = "chase"; e.timer = rand(1.8, 2.4) / enr; }
      break;
    case "spin": {
      const v = norm(P.x - e.x, P.y - e.y); moveEnt(e, v.x * e.spd * 1.9 * dt, v.y * e.spd * 1.9 * dt); e.rot = (e.rot || 0) + dt * 14;
      if(d < e.r + P.r + 6 && e.atkCd <= 0){ e.atkCd = .7; hurtPlayer(Math.round(e.atk * .9), e); }
      if(e.timer <= 0){ e.rot = 0; e.armor = 0; e.open = 2.2; stunE(e, 1.4); floatText(e.x, e.y - 40, "Tonto! Carapaça aberta!", "#ffe066", true); e.st = "chase"; e.timer = 2.8; }
      break;
    }
    case "stompWind":
      if(e.timer <= 0){
        SFX.slam(); G.shake = 7; G.fx.push({ k: "ring", x: e.x, y: e.y, life: .45, max: .45, r: 52, col: "#c8b890" }); burst(e.x, e.y + 6, 30, "#8a7a6a", 120);
        if(d < 52 + P.r) hurtPlayer(Math.round(e.atk * 1.3), e);
        e.st = "chase"; e.timer = rand(1.8, 2.4) / enr;
      }
      break;
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function spawnHelperAt(e, type, ox, oy, lv, col){
  for(let k = 0; k < 20; k++){ const x = e.x + ox + rand(-15, 15), y = e.y + oy + rand(-15, 15); if(!blocked(x, y, 7)){ const g = spawnEnemy(type, x, y, { lv, minion: true, elite: false }); g.aggro = true; g.heard = true; burst(x, y, 12, col, 60); return g; } }
  return null;
}
function bossLoot(e, key, lv, uq, uqCh){
  const st = G.story, today = dateKey(), D = diff();
  for(let i = 0; i < 5; i++) addDrop(e.x, e.y, "gold", Math.round(60 * D.gold));
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "orbe");
  if(st[key + "Day"] !== today){ st[key + "Day"] = today; addDrop(e.x, e.y, "item", "orbe_chefe"); orbFx(e, true); }
  dropEquip(e.x - 8, e.y, genItem({ minR: Math.random() < .35 * D.rar ? 3 : 2, lv, boost: 2 * D.rar }));
  if(D !== DIFFS.normal) dropEquip(e.x + 8, e.y, genItem({ minR: 2, lv, boost: 2 * D.rar }));
  const firstUq = !st[key + "Uq"];
  if(uq && (firstUq || Math.random() < uqCh)){ st[key + "Uq"] = true; G.timers.push({ t: .4, fn: () => { dropEquip(e.x, e.y + 10, genItem({ uq, lv })); toast(`✨ ${UNIQ[uq].n}!`); } }); }
}
function onKharrakDefeated(e){
  const st = G.story;
  G.boss = null; $("bossbar").classList.add("hidden"); music.play("vitoria"); G.hz = [];
  for(const o of G.enemies) if(!o.dead && o !== e){ o.dead = true; burst(o.x, o.y, 10, o.d.col, 60); }
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "quitina");
  bossLoot(e, "kharrak", 14, "quitina", .2);
  G.shake = 10; burst(e.x, e.y, 70, "#9ad0e0", 170); haptic("success");
  const first = !st.kharrakDead; st.kharrakDead = true;
  if(first && ms() === "c2_kharrak"){
    G.timers.push({ t: 1.4, fn: () => say([
      ["", "A carapaça de Kharrak racha de cima a baixo e ele afunda na terra, imóvel."],
      ["", "Atrás dele, um túnel coberto de seda desce para o escuro. Lá de dentro vem um cheiro doce e um som... parece alguém cantando."],
      ["Mirela", "(chegando ofegante) Você derrubou o Kharrak?! ...Eu fico aqui na entrada. Se a Rainha sair, ela vai ter que passar por mim."]
    ], () => { questXp(150); setMs("c2_ninho", "Entre no Ninho da Rainha (túnel atrás da clareira)."); }) });
  }
  save();
}

/* ---------- Vésper, a Rainha das Teias ---------- */
function spawnVesper(rematch){
  const A = G.area, st = G.story, b = spawnEnemy("vesper", A.throne.x * TS, (A.throne.y + 3.2) * TS, { elite: false });
  b.st = "intro"; b.timer = rematch ? 1.2 : .1; b.phase = 1; b.aggro = true; b.heard = true; G.boss = b; b.rematch = !!rematch; bestSee("vesper");
  if(rematch){ b.eco = true; }
  $("bossName").textContent = (rematch ? "Eco de " : "") + EN.vesper.n + " · Fase 1/3"; $("bossbar").classList.remove("hidden");
  SFX.boss(); SFX.hiss(); G.shake = 6; haptic("warn"); music.play("boss");
  burst(b.x, b.y, 50, "#ece6f4", 120);
  if(!rematch) say([
    ["Vésper", "Mais um... Mais um que vem roubar os meus fios..."],
    ["Vésper", "Eu teci o Véu para proteger Valtor. E vocês me deixaram sozinha com a pedra. Sozinha por um ano inteiro!"],
    ["", "Os Fios de Prata na sua mochila começam a brilhar. A Rainha recua, confusa, cobrindo os oito olhos."],
    ["Vésper", "Esse brilho... Não. NÃO! Saia da minha cabeça!"]
  ]);
}
function vesperPhase(e, ph){
  e.phase = ph; e.st = "roar"; e.timer = 1.6; e.invT = 1.6; e.hidden = false;
  SFX.roar(); SFX.hiss(); G.shake = 8; haptic("heavy");
  G.fx.push({ k: "ring", x: e.x, y: e.y, life: .8, max: .8, r: 80, col: "#dfe8ff" });
  $("bossName").textContent = (e.eco ? "Eco de " : "") + EN.vesper.n + " · Fase " + ph + "/3";
  if(ph === 2){ floatText(e.x, e.y - 50, "Morvath prometeu... prometeu que a cidade ficaria a salvo!", "#dfe8ff", true); e.spd *= 1.1; }
  else { floatText(e.x, e.y - 50, "♪ Dorme, Valtor, dorme... ♪", "#dfe8ff", true); e.spd *= 1.15; }
}
function updateVesper(e, dt, d){
  const P = G.P, A = G.area; e.timer -= dt;
  const ph = e.hp < e.maxHp * .3 ? 3 : e.hp < e.maxHp * .6 ? 2 : 1;
  if(ph > e.phase && !e.hidden && e.st !== "leap"){ vesperPhase(e, ph); return; }
  const enr = e.phase === 3 ? 1.35 : e.phase === 2 ? 1.15 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  switch(e.st){
    case "intro": if(e.timer <= 0 && G.mode === "play"){ e.st = "chase"; e.timer = 1.4; } break;
    case "roar": if(e.timer <= 0){ e.st = "chase"; e.timer = 1; } break;
    case "chase": {
      e.flip = ax < 0;
      const v = d > 70 ? [ax, ay] : d < 46 ? [-ax * .6, -ay * .6] : [-ay * .7 * e.strafe, ax * .7 * e.strafe];
      moveEnt(e, (v[0] * e.spd * enr + e.kx) * dt, (v[1] * e.spd * enr + e.ky) * dt); e.mv = true;
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1; const dd = hurtPlayer(e.atk, e); if(dd) poisonP(3, Math.max(3, e.atk * .35)); }
      if(e.timer <= 0){
        const r = Math.random(), sacs = G.enemies.filter(o => o.type === "casulo_ovos" && !o.dead).length;
        if(e.phase >= 2 && r < .22){ e.st = "ceiling"; e.timer = 4.2; e.dropT = .7; e.hidden = true; e.invT = 99; floatText(e.x, e.y - 40, "Ela subiu para o teto!", "#dfe8ff", true); SFX.whoosh(); burst(e.x, e.y, 24, "#ece6f4", 90); }
        else if(r < .45){ e.st = "volley"; e.timer = .55; e.spitT = .55; }
        else if(r < .68 && d > 40){ e.st = "leapWind"; e.timer = .8 / enr; e.tx = P.x; e.ty = P.y; teleHz(P.x, P.y, 30, .8 / enr + .45, Math.round(e.atk * 1.6), { rgb: "220,200,255", src: e }); SFX.hiss(); }
        else if(r < .84 && sacs < (e.phase >= 2 ? 4 : 2)){ e.st = "eggs"; e.timer = .9; floatText(e.x, e.y - 40, "Meus filhos!", "#ece6f4", true); }
        else { e.st = "venom"; e.timer = .7; }
      }
      break;
    }
    case "volley":
      e.flip = ax < 0;
      if(e.timer <= 0){
        const n = e.phase === 3 ? 7 : e.phase === 2 ? 5 : 3, a0 = Math.atan2(ay, ax);
        for(let i = 0; i < n; i++){ const a = a0 + (i - (n - 1) / 2) * .24; spitWeb(e, Math.cos(a), Math.sin(a), 135, .9); }
        e.st = "chase"; e.timer = rand(1.6, 2.3) / enr;
      }
      break;
    case "leapWind": if(e.timer <= 0){ e.st = "leap"; e.timer = e.T = .45; e.sx = e.x; e.sy = e.y; SFX.whoosh(); } break;
    case "leap": {
      const u = 1 - Math.max(0, e.timer) / e.T; moveEnt(e, e.sx + (e.tx - e.sx) * u - e.x, e.sy + (e.ty - e.sy) * u - e.y); e.hop = Math.sin(u * Math.PI) * 26;
      if(e.timer <= 0){ e.hop = 0; G.shake = 6; SFX.slam(); burst(e.x, e.y + 6, 30, "#8a7a9a", 100); e.st = "chase"; e.timer = rand(1.6, 2.2) / enr; }
      break;
    }
    case "eggs":
      if(e.timer <= 0){
        const n = e.phase >= 2 ? 3 : 2;
        for(let i = 0; i < n; i++){ for(let k = 0; k < 20; k++){ const x = rand(11, 34) * TS, y = rand(3, 10) * TS; if(!blocked(x, y, 8) && Math.hypot(x - P.x, y - P.y) > 50){ const s = spawnEnemy("casulo_ovos", x, y, { lv: e.lv - 2, minion: true, elite: false }); s.hatchCd = rand(1, 2); s.aggroR = 500; burst(x, y, 14, "#ece6f4", 60); break; } } }
        e.st = "chase"; e.timer = rand(1.8, 2.4) / enr;
      }
      break;
    case "venom":
      if(e.timer <= 0){
        const n = e.phase === 3 ? 6 : 4;
        for(let i = 0; i < n; i++){ const a = Math.random() * 6.283, r = i === 0 ? 0 : rand(20, 60), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; teleHz(x, y, 18, 1 + i * .08, Math.round(e.atk * .9), { rgb: "140,230,90", src: e, quiet: true, after: h => addHz({ k: "poison", x: h.x, y: h.y, r: 15, t: 4, dps: Math.max(3, e.atk * .4) }) }); }
        SFX.cast(); e.st = "chase"; e.timer = rand(1.8, 2.4) / enr;
      }
      break;
    case "ceiling":
      // escondida no teto: fios caem atrás do herói e depois ela despenca em cima dele
      e.dropT -= dt;
      if(e.dropT <= 0 && e.timer > 1.2){ e.dropT = .65 / enr; teleHz(P.x + rand(-6, 6), P.y + rand(-6, 6), 16, .8, Math.round(e.atk * .8), { rgb: "236,230,244", src: e, quiet: true, onHit: () => slowP(1.2) }); }
      if(e.timer <= 1.1 && !e.fall){ e.fall = true; e.tx = P.x; e.ty = P.y; teleHz(P.x, P.y, 36, 1.05, Math.round(e.atk * 2), { rgb: "255,90,120", src: e, onHit: () => stunP(.7) }); floatText(P.x, P.y - 30, "Ela vai cair!", "#ff5a7a", true); }
      if(e.timer <= 0){ e.fall = false; e.hidden = false; e.invT = 0; e.x = e.tx; e.y = e.ty; moveEnt(e, 0, 0); G.shake = 9; SFX.slam(); burst(e.x, e.y, 40, "#ece6f4", 130); e.st = "chase"; e.timer = rand(1.6, 2) / enr; }
      break;
  }
  if(e.phase === 3 && !e.hidden && Math.random() < dt * .25 && e.st === "chase"){
    // a Canção do Véu: anel de teias em todas as direções
    for(let i = 0; i < 12; i++){ const a = i / 12 * 6.283 + G.t; spitWeb(e, Math.cos(a), Math.sin(a), 95, .7); }
    floatText(e.x, e.y - 46, "♪ ...o Véu te guarda até o sol... ♪", "#dfe8ff", true);
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onVesperDefeated(e){
  const st = G.story, first = !st.vesperDead && ms() === "c2_rainha";
  G.boss = null; $("bossbar").classList.add("hidden"); G.hz = []; e.hidden = false;
  for(const o of G.enemies) if(!o.dead && o !== e){ o.dead = true; burst(o.x, o.y, 10, o.d.col, 60); }
  for(let i = 0; i < 4; i++) addDrop(e.x, e.y, "item", "seda");
  bossLoot(e, "vesper", 16, first ? null : "tecela", .15);
  G.shake = 10; burst(e.x, e.y, 80, "#dfe8ff", 180); haptic("success");
  if(!first){ music.play("vitoria"); G.timers.push({ t: 1.2, fn: () => say([["", "O eco da Rainha se desfaz em fios de luz. Por um instante, você ouve uma risada suave, quase humana."]]) }); save(); return; }
  st.vesperDead = true; save();
  G.timers.push({ t: 1.6, fn: () => {
    for(const dr of G.drops) collectDrop(dr, true);
    G.drops = []; music.play("title");
    cutscene([
      { scene: "teias", t: "A Rainha das Teias desaba sobre o trono de seda. Os três Fios de Prata saltam da sua mochila e voam até ela." },
      { scene: "tecela", t: "Os fios se trançam sozinhos. Por um instante, no lugar da aranha, há uma mulher de cabelos prateados." },
      { scene: "tecela", t: "“Eu me chamava Vésper. Eu tecia o Véu de Prata que protegia a estrada de Valtor... até a noite em que Morvath veio.”" },
      { scene: "trevas", t: "“Ele prometeu proteger a cidade se eu guardasse uma pedra para o mestre dele. Eu aceitei. E a pedra me transformou nisto.”", sfx: "thunder" },
      { scene: "tecela", t: "“Leve a pedra. É a segunda Chave do Selo. Morvath está sob Valtor, acordando os mortos. Não deixe que ele a tenha.”" },
      { scene: "vesperluz", t: "“Obrigada por me lembrar de quem eu era.” Vésper vira mil fios de luz, e as teias do bosque começam a se soltar das árvores." },
      { scene: "capitulo", title: "Capítulo 2 · Parte 1", t: "A Rainha das Teias — concluída. Continua em: Valtor, a Cidade dos Mortos", sfx: "boom", dur: 5 }
    ], () => {
      enterPlay(); music.play(areaTrack());
      removeItem("fio_prata", count("fio_prata")); addItem("chave_seda", 1);
      giveEquip(genItem({ uq: "tecela", lv: 16 })); st.vesperUq = true;
      questXp(250); SFX.level();
      toast("Obteve: Chave do Selo (Seda) e Fuso da Tecelã (lendário)!");
      setMs("c2_fim", "Volte a Pedraverde e conte tudo ao Mestre Doran.");
    });
  } });
}

/* ---------- Conversas ---------- */
function teiasTalk(n){
  const st = G.story, m = st.ms, nm = n.name, C = c2();
  switch(n.id){
    case "doran":
      if(m === "c2_doran") return said([
        [nm, "{nome}, sente-se. Passei a noite pensando na sua visão."],
        [nm, "Malgrath quer as Chaves do Selo, e o medalhão é uma delas. As outras... ninguém sabe onde estão."],
        [nm, "Mas o servo dele, Morvath, está em Valtor. E para chegar a Valtor só existe um caminho: a Estrada de Prata, ao sul da Floresta Sombria."],
        [nm, "Faz um ano que a estrada sumiu debaixo de teias. Chamam o lugar de Bosque das Teias. Quem entra não volta."],
        [nm, "Uma caçadora de Valtor acampou na entrada, procurando o irmão. Chama-se Mirela. Ninguém conhece aquele bosque como ela."],
        [nm, "Vá até a trilha do sul da floresta e encontre-a. E cuidado: os monstros de lá são muito mais fortes. Fique mais forte antes de ir fundo."]
      ], () => { C.go = true; questXp(40); setMs("c2_mirela", "Siga a trilha do sul da Floresta Sombria até o Bosque das Teias e encontre a Mirela."); });
      if(m === "c2_fim") return said([
        [nm, "Uma rainha aranha que já foi a Tecelã de Valtor... e Morvath por trás de tudo. Que história terrível, {nome}."],
        [nm, "E você trouxe a segunda Chave do Selo. Malgrath agora sabe que alguém está atrapalhando os planos dele."],
        [nm, "A Estrada de Prata está livre. Quando estiver pronto, Valtor nos espera. Mas antes, descanse. Você mereceu."],
        [nm, "Tome. A vila juntou isto para você. Não é muito, mas é de coração."]
      ], () => { st.stage = 6; st.ms = null; giveReward({ gold: 500, items: [["pocao_g", 5], ["orbe", 3]], rep: 40, xp: 200 }); addBrasas(25, "Capítulo 2 · Parte 1"); toast("✅ Capítulo 2 · Parte 1 concluída!"); save(); });
      if(st.stage === 5 && C.go) return said([[nm, {
        c2_mirela: "A trilha para o Bosque das Teias começa no sul da Floresta Sombria. Procure a Mirela no acampamento.",
        c2_casulos: "Pessoas presas em casulos? Que horror... Corte os casulos, {nome}, e traga essa gente para casa.",
        c2_mirela2: "Todos salvos? A Mirela deve estar esperando você no acampamento.",
        c2_teares: "Os Teares de Prata... A Dama Vésper era famosa até aqui. Eu vi o Véu uma vez, quando era jovem. Brilhava como a lua.",
        c2_kharrak: "Um besouro de ferro? Procure o ponto fraco. Toda armadura tem uma fresta.",
        c2_ninho: "O Ninho... Leve muitas poções, {nome}. E volte.",
        c2_rainha: "O Ninho... Leve muitas poções, {nome}. E volte."
      }[m] || "Valtor fica além do Bosque das Teias. Tome cuidado."]]);
      return false;
    case "mirela":
      if(m === "c2_mirela") return said([
        [nm, "Pare aí! ...Ah. Você não é uma aranha. Desculpe a flecha apontada."],
        [nm, "Sou Mirela, caçadora de Valtor. Meu irmão Davi entrou no bosque faz cinco dias, com dois mercadores. Nenhum voltou."],
        [nm, "Faz um ano que este bosque virou isto. As teias cobriram a Estrada de Prata, e as aranhas embrulham tudo que se mexe em casulos."],
        [nm, "Se eles estiverem vivos, estão em casulos. Vi três grandes daqui: um a oeste, um a leste e um no sul, perto do riacho seco."],
        [nm, "Corte os casulos e traga eles de volta. Mas cuidado: quando um casulo se rompe, as aranhas vêm ver o que foi."]
      ], () => { C.cas = C.cas || {}; questXp(30); setMs("c2_casulos", "Corte os 3 casulos gigantes do Bosque das Teias."); });
      if(m === "c2_casulos") return said([[nm, `Casulos cortados: ${Object.keys(C.cas || {}).length}/3. Um a oeste, um a leste, um no sul perto do riacho seco. As aranhas dão um bote: quando uma se encolher, saia do lugar!`]], () => { const s = stats(); G.P.hp = s.maxHp; G.P.mp = s.maxMp; SFX.heal(); toast("A Mirela fez um curativo: vida e mana cheias."); });
      if(m === "c2_mirela2") return said([
        ["Davi", "Mirela! Eu disse que voltava, não disse? ...Tá, eu demorei um pouquinho."],
        [nm, "Seu bobo. *abraça o irmão* ...Obrigada, {nome}. De verdade."],
        ["Davi", "Escuta: lá no Ninho eu vi a Rainha. Uma aranha do tamanho de uma casa... mas ela CANTAVA. A canção de ninar de Valtor, a que a mãe cantava."],
        [nm, "...A Canção do Véu. Só uma pessoa sabia todas as estrofes: a Dama Vésper, a Tecelã. Ela teceu o Véu de Prata que protegia esta estrada."],
        [nm, "A Vésper sumiu faz um ano. Na mesma noite em que as teias apareceram."],
        [nm, "Há três Teares de Prata no bosque, onde ela trabalhava. Os fios deles guardam as lembranças de quem teceu."],
        [nm, "Se a Rainha for mesmo a Vésper, os teares vão mostrar. Mas as aranhas protegem os teares como se fossem ovos. Vá preparado."]
      ], () => { questXp(60); addRep(20); setMs("c2_teares", "Toque os 3 Teares de Prata do bosque e derrote as guardiãs."); });
      if(m === "c2_teares") return said([[nm, `Fios de Prata: ${count("fio_prata")}/3. Um tear fica a oeste, outro no meio do bosque e o último no sul.`]], () => { const s = stats(); G.P.hp = s.maxHp; G.P.mp = s.maxMp; SFX.heal(); toast("Vida e mana cheias."); });
      if(m === "c2_kharrak") return said([[nm, "O Kharrak dorme na clareira do sudeste, na frente do Ninho. Quando ele investir, saia da frente: se bater de cabeça na pedra, a carapaça abre. É aí que você bate!"]]);
      if(m === "c2_ninho" || m === "c2_rainha") return said([[nm, "Se a Rainha for a Vésper... não sei se dá para salvar alguém assim. Mas se der, é você quem vai conseguir."]]);
      return said([[nm, pick(["As teias estão se soltando das árvores. Acho que daqui a uns meses dá até para ver o sol aqui dentro.", "O Davi não para de contar para todo mundo que foi salvo por um herói. Ele exagera tudo. Mas dessa vez, não.", "Quando você for a Valtor, me avise. Eu conheço a cidade como a palma da mão."])]]);
    case "davi": return said([[nm, pick(["Nunca mais entro num bosque sozinho. Talvez. Provavelmente.", "A Rainha cantava tão bonito... Era triste. Muito triste.", "Minha irmã é a melhor arqueira de Valtor. Não conta para ela que eu disse isso."])]]);
  }
  return false;
}
function teiasObjective(){
  const st = G.story, m = st.ms, C = c2();
  const t = {
    c2_doran: "📜 Fale com o Mestre Doran sobre a viagem a Valtor",
    c2_mirela: "📜 Encontre a Mirela no Bosque das Teias (trilha ao sul da Floresta Sombria)",
    c2_casulos: `📜 Corte os casulos gigantes no Bosque das Teias (${Object.keys(C.cas || {}).length}/3)`,
    c2_mirela2: "📜 Volte ao acampamento da Mirela",
    c2_teares: `📜 Toque os Teares de Prata e derrote as guardiãs (${Object.keys(C.tear || {}).length}/3)`,
    c2_kharrak: "📜 Derrote Kharrak, o Besouro de Ferro (clareira do sudeste)",
    c2_ninho: "📜 Entre no Ninho da Rainha (túnel atrás da clareira)",
    c2_rainha: "📜 Chegue ao Trono de Seda, no fundo do Ninho",
    c2_fim: "📜 Volte a Pedraverde e conte tudo ao Mestre Doran"
  }[m];
  return t ? recLv(t, C2_MS_LV[m]) : null;
}
function teiasMark(n){
  const m = G.story.ms;
  const who = { c2_doran: ["doran"], c2_mirela: ["mirela"], c2_mirela2: ["mirela"], c2_fim: ["doran"] }[m] || [];
  return who.includes(n.id) ? "!" : null;
}
function teiasDots(dot, u){
  const A = G.area, m = ms(), C = c2();
  if(A.id === "floresta" && (m === "c2_mirela")) dot(24.5 * TS, 32 * TS, 1.8 * u, "#ece6f4");
  if(A.id !== "teias" && A.id !== "ninho") return;
  if(A.id === "teias"){
    if(m === "c2_casulos") CASULOS.forEach((c, i) => { if(!(C.cas || {})[i]) dot(c[0] * TS, c[1] * TS, 1.7 * u, "#ece6f4"); });
    if(m === "c2_teares") TEARES.forEach((t, i) => { if(!(C.tear || {})[i]) dot(t[0] * TS, t[1] * TS, 1.7 * u, "#dfe8ff"); });
    if(m === "c2_kharrak" || m === "c2_ninho") dot(A.arena.x * TS, A.arena.y * TS, 1.8 * u, "#ff9a3c");
  }
  if(A.id === "ninho" && m === "c2_rainha") dot(A.throne.x * TS, A.throne.y * TS, 1.8 * u, "#ff5a7a");
}

/* ---------- Desenhos ---------- */
function drawTeiasObjs(list){
  const A = G.area; if(!A) return;
  if(A.id === "teias") list.push({ y: CAMPFIRE[1] * TS + 2, f: drawCampfire });
  if(A.sticky) list.push({ y: -999, f: drawSticky });
  if(A.throne) list.push({ y: A.throne.y * TS - 40, f: drawThrone });
}
function teiasLights(light){
  const A = G.area; if(!A) return;
  if(A.id === "teias"){
    light(CAMPFIRE[0] * TS, CAMPFIRE[1] * TS - 6, 56 + Math.sin(G.t * 9) * 3, "255,150,60", .5);
    TEARES.forEach((t, i) => light(t[0] * TS, t[1] * TS - 12, (c2().tear || {})[i] ? 30 : 22, "220,230,255", (c2().tear || {})[i] ? .35 : .2));
  }
  if(A.id === "ninho" && A.throne) light(A.throne.x * TS, A.throne.y * TS, 70, "200,180,255", .3);
}
function drawCampfire(){
  const x = CAMPFIRE[0] * TS, y = CAMPFIRE[1] * TS, f = Math.sin(G.t * 15) * 1.2;
  shadow(x, y + 2, 7);
  ctx.fillStyle = "#4a3a2a"; ctx.fillRect(x - 7, y - 1, 14, 3); ctx.fillStyle = "#6b4a2a"; ctx.fillRect(x - 6, y - 3, 12, 2);
  ctx.fillStyle = "#8a8478"; for(let i = 0; i < 7; i++){ const a = i / 7 * 6.283; ctx.fillRect(x + Math.cos(a) * 8 - 1, y + Math.sin(a) * 3 - 1, 2.5, 2); }
  ctx.fillStyle = "#ff7a2e"; ctx.beginPath(); ctx.moveTo(x - 5, y - 2); ctx.lineTo(x, y - 14 + f); ctx.lineTo(x + 5, y - 2); ctx.fill();
  ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(x - 2.5, y - 2); ctx.lineTo(x, y - 9 + f); ctx.lineTo(x + 2.5, y - 2); ctx.fill();
  if(Math.random() < .25) G.parts.push({ x: x + rand(-3, 3), y: y - 12, vx: rand(-4, 4), vy: -24, life: .7, max: .7, col: "#ffb347", sz: 1 });
  // tenda
  const tx = x + 62, ty = y - 16; ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.moveTo(tx - 14, ty + 6); ctx.lineTo(tx, ty - 14); ctx.lineTo(tx + 14, ty + 6); ctx.fill();
  ctx.fillStyle = "#6a5a3a"; ctx.beginPath(); ctx.moveTo(tx - 12, ty + 5); ctx.lineTo(tx, ty - 12); ctx.lineTo(tx + 12, ty + 5); ctx.fill();
  ctx.fillStyle = "#3a2e1e"; ctx.beginPath(); ctx.moveTo(tx - 3, ty + 5); ctx.lineTo(tx, ty - 4); ctx.lineTo(tx + 3, ty + 5); ctx.fill();
}
function drawCocoon(x, y, open){
  shadow(x, y + 4, 8);
  // fios que prendem o casulo
  ctx.strokeStyle = "rgba(236,230,244,.5)"; ctx.lineWidth = .7; ctx.beginPath();
  for(const [dx, dy] of [[-14, -22], [14, -24], [-16, 4], [16, 6]]){ ctx.moveTo(x, y - 10); ctx.lineTo(x + dx, y + dy); } ctx.stroke();
  if(open){
    ctx.fillStyle = "#cfc8dc"; ctx.beginPath(); ctx.ellipse(x - 4, y + 2, 5, 2.5, -.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 4, y + 3, 4.5, 2, .4, 0, 7); ctx.fill();
    ctx.fillStyle = "#ece6f4"; ctx.fillRect(x - 6, y - 4, 2, 6); ctx.fillRect(x + 3, y - 6, 2, 8);
    return;
  }
  const wob = Math.sin(G.t * 2 + x) * .06;
  ctx.save(); ctx.translate(x, y + 2); ctx.rotate(wob);
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(0, -9, 6.5, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#d8d2e4"; ctx.beginPath(); ctx.ellipse(0, -9, 5.5, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#f4f0fa"; ctx.beginPath(); ctx.ellipse(-1.5, -12, 2.5, 5, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(120,110,140,.7)"; ctx.lineWidth = .6; for(let i = 0; i < 6; i++){ ctx.beginPath(); ctx.moveTo(-5.5, -17 + i * 3); ctx.lineTo(5.5, -15 + i * 3); ctx.stroke(); }
  ctx.restore();
  if(ms() === "c2_casulos") drawSparkle(x, y - 22, "#ece6f4");
  if(Math.random() < .01) floatText(x, y - 26, "Mmmf!", "#ece6f4");
}
function drawLoom(x, y, i){
  const done = (c2().tear || {})[i], act = ms() === "c2_teares" && !done;
  shadow(x, y + 2, 9);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 10, y - 20, 3, 22); ctx.fillRect(x + 7, y - 20, 3, 22); ctx.fillRect(x - 11, y - 21, 22, 3);
  ctx.fillStyle = "#8a6a4a"; ctx.fillRect(x - 9, y - 19, 1.5, 20); ctx.fillRect(x + 8, y - 19, 1.5, 20); ctx.fillRect(x - 10, y - 20, 20, 1.5); ctx.fillRect(x - 9, y - 3, 18, 1.5);
  const k = .5 + Math.sin(G.t * 3 + i) * .3;
  ctx.strokeStyle = done ? `rgba(223,232,255,${.6 + k * .3})` : `rgba(223,232,255,${.25 + k * .2})`; ctx.lineWidth = .7;
  ctx.beginPath(); for(let j = 0; j < 8; j++){ ctx.moveTo(x - 7 + j * 2, y - 18); ctx.lineTo(x - 7 + j * 2, y - 3); } ctx.stroke();
  if(!done){ ctx.fillStyle = "rgba(236,230,244,.55)"; ctx.beginPath(); ctx.moveTo(x - 9, y - 19); ctx.quadraticCurveTo(x, y - 8, x + 9, y - 19); ctx.lineTo(x + 9, y - 14); ctx.quadraticCurveTo(x, y - 4, x - 9, y - 14); ctx.fill(); }
  if(act) drawSparkle(x, y - 26, "#dfe8ff");
}
function drawShell(x, y){
  shadow(x, y + 4, 16);
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x, y - 4, 16, 10, 0, 3.14, 6.283); ctx.fill();
  ctx.fillStyle = "#4a5a66"; ctx.beginPath(); ctx.ellipse(x, y - 4, 14.5, 8.5, 0, 3.14, 6.283); ctx.fill();
  ctx.fillStyle = "#7a8a96"; ctx.fillRect(x - 8, y - 10, 4, 2); ctx.fillStyle = "#1a1424"; ctx.fillRect(x - .5, y - 12, 1.5, 8); ctx.fillRect(x + 4, y - 9, 6, 1);
}
function drawSticky(){
  const A = G.area;
  for(const [sx, sy, r] of A.sticky){
    const x = sx * TS, y = sy * TS, R = r * TS; if(!inView(x, y, R + 4)) continue;
    ctx.fillStyle = "rgba(220,214,236,.12)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(236,230,244,.45)"; ctx.lineWidth = .7; ctx.beginPath();
    for(let i = 0; i < 8; i++){ const a = i / 8 * 6.283 + sx; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
    for(const f of [.35, .65, .95]){ for(let i = 0; i <= 8; i++){ const a = i / 8 * 6.283 + sx, px = x + Math.cos(a) * R * f, py = y + Math.sin(a) * R * f; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
    ctx.stroke();
  }
}
function drawThrone(){
  const A = G.area, x = A.throne.x * TS, y = A.throne.y * TS, R = 64;
  ctx.strokeStyle = "rgba(236,230,244,.35)"; ctx.lineWidth = 1; ctx.beginPath();
  for(let i = 0; i < 12; i++){ const a = Math.PI + i / 11 * Math.PI; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R * 1.4, y + Math.sin(a) * R * .9); }
  for(const f of [.25, .45, .65, .85, 1]){ for(let i = 0; i < 12; i++){ const a = Math.PI + i / 11 * Math.PI, px = x + Math.cos(a) * R * 1.4 * f, py = y + Math.sin(a) * R * .9 * f; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
  ctx.stroke();
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x, y + 8, 26, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#cfc8dc"; ctx.beginPath(); ctx.ellipse(x, y + 7, 24, 8.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#ece6f4"; ctx.beginPath(); ctx.ellipse(x - 6, y + 5, 10, 3, 0, 0, 7); ctx.fill();
}

/* ---------- Cenas ---------- */
const TEIAS_SCENES = {
  teias(S, t, dt){
  sSky(["#05030a", "#120a1e", "#1e1430"]); sStars(.5, t);
  sMoon(W * .78, H * .2, Math.min(W, H) * .05, "#e8e0ff");
  ctx.strokeStyle = "rgba(236,230,244,.35)"; ctx.lineWidth = 1;
  const cx = W * .5, cy = H * .38, R = Math.min(W, H) * .42;
  ctx.beginPath(); for(let i = 0; i < 16; i++){ const a = i / 16 * 6.283; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R * 1.6, cy + Math.sin(a) * R); } ctx.stroke();
  for(let k = 1; k < 8; k++){ ctx.beginPath(); for(let i = 0; i <= 16; i++){ const a = i / 16 * 6.283, f = k / 8 + Math.sin(t + i) * .005; const px = cx + Math.cos(a) * R * 1.6 * f, py = cy + Math.sin(a) * R * f; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  sSpr("queen", cx, cy + 40 + Math.sin(t * 1.5) * 4, heroScale() * 2.2, Math.floor(t * 3) % 2, false, "#000");
  sEyes(cx, cy + 2, 4 + Math.sin(t * 2), .9);
  sRidge(H * .9, 30, 7, t * 3, "#06040a");
  sEmbers(S, dt, "223,232,255", 12);
},
  tecela(S, t, dt){
  sSky(["#1a1426", "#2a2240", "#3a3260"]);
  const cx = W * .5, base = H * .78;
  sGlow(cx, base - H * .25, Math.min(W, H) * .6, "223,232,255", .35 + Math.sin(t * 2) * .05);
  // tear
  const w = Math.min(W, H) * .5, h = Math.min(W, H) * .42;
  ctx.fillStyle = "#3a2a1a"; ctx.fillRect(cx - w / 2, base - h, 8, h); ctx.fillRect(cx + w / 2 - 8, base - h, 8, h); ctx.fillRect(cx - w / 2, base - h, w, 8);
  ctx.strokeStyle = "rgba(223,232,255,.75)"; ctx.lineWidth = 1.2; ctx.beginPath(); for(let i = 1; i < 24; i++){ const x = cx - w / 2 + i * w / 24; ctx.moveTo(x, base - h + 8); ctx.lineTo(x + Math.sin(t * 2 + i) * 2, base - 6); } ctx.stroke();
  ctx.fillStyle = "rgba(223,232,255,.18)"; ctx.fillRect(cx - w / 2 + 10, base - h + 10, (w - 20) * Math.min(1, t / 5), h - 20);
  sSpr("vesperH", cx, base, heroScale() * 1.6, 0, false, null, 1 + Math.sin(t * 2) * .02);
  ctx.fillStyle = "#0e0a16"; ctx.fillRect(-20, base, W + 40, H);
  sEmbers(S, dt, "223,232,255", 18);
},
  vesperluz(S, t, dt){
  sSky(["#0a0a1a", "#1a2040", "#405080"]);
  const cx = W * .5, base = H * .78;
  sGlow(cx, base - 40, Math.min(W, H) * (.4 + t * .05), "223,232,255", Math.min(.8, .3 + t * .1));
  sSpr("vesperH", cx, base - t * 6, heroScale() * 1.6, 0, false, null, 1);
  ctx.fillStyle = `rgba(223,232,255,${Math.min(.85, t * .18)})`; ctx.fillRect(0, 0, W, H);
  if(Math.random() < dt * 60) S.parts.push({ x: cx + rand(-30, 30), y: base - rand(0, 60), vx: rand(-20, 20), vy: -rand(40, 90), life: 2, max: 2, s: rand(1, 2.5), c: "255,255,255" });
  for(const p of S.parts){ p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; ctx.fillStyle = `rgba(${p.c},${Math.max(0, p.life / p.max)})`; ctx.fillRect(p.x, p.y, p.s, p.s * 3); }
  S.parts = S.parts.filter(p => p.life > 0);
  sSpr(heroSpr(), W * .25, base, heroScale(), 0, false, "#0a0a1a");
}
};
