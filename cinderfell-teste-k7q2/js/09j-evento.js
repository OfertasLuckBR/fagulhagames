"use strict";
/* =========================================================
   EVENTO GLOBAL: O ARAUTO DAS CINZAS
   Todo dia às 12h e às 20h (horário de Brasília), por 30 minutos, um meteoro cai na
   Cratera das Cinzas, nos Campos do Leste. Dentro dele vem Ignar, o Arauto das Cinzas.
   Todo mundo vê o evento no mesmo horário; cada jogador luta no próprio jogo.
   O Arauto fica mais forte junto com você e pode largar itens raros e únicos.
   ========================================================= */
const EVT = { hours: [12, 20], dur: 30, area: "campos", at: [8.5, 6.5], minLv: 4, warn: 10 };
const BR_OFFSET = -3; // Brasília (sem horário de verão)
function brDate(){ return new Date(Date.now() + BR_OFFSET * 3600e3); }
/* Estado do evento agora: { on, id, left (s) } ou { on:false, inSec, h } */
function evtState(){
  if(window.EVT_FORCE) return { on: true, id: "teste-" + dateKey(), left: 1500, h: 12 };
  const d = brDate(), mins = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60, day = d.toISOString().slice(0, 10);
  for(const h of EVT.hours){ const s = h * 60; if(mins >= s && mins < s + EVT.dur) return { on: true, id: day + "-" + h, left: Math.round((s + EVT.dur - mins) * 60), h }; }
  let best = null;
  for(const h of EVT.hours){ let dm = h * 60 - mins; if(dm < 0) dm += 1440; if(!best || dm < best.dm) best = { dm, h }; }
  return { on: false, inSec: Math.round(best.dm * 60), h: best.h };
}
function fmtMMSS(s){ s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h}h${String(m).padStart(2, "0")}` : `${m}:${String(ss).padStart(2, "0")}`; }
function evtData(){ const st = G.story; st.evt = st.evt || { done: {}, kills: 0 }; st.evt.done = st.evt.done || {}; return st.evt; }
function evtDone(id){ return !!evtData().done[id]; }
function evtNextText(){ const s = evtState(); if(s.on) return evtDone(s.id) ? `🔥 Você já venceu o Arauto deste horário. Próximo: ${s.h === 12 ? "20h" : "12h"}` : `🔥 O Arauto das Cinzas está nos Campos do Leste! Restam ${fmtMMSS(s.left)}`; return `🔥 Próximo Arauto das Cinzas: ${s.h}h (em ${fmtMMSS(s.inSec)})`; }

/* ---------- Atualização (avisos, aparição, fuga no fim do horário) ---------- */
let evtT = 0, evtLastOn = null;
function updateEvt(dt){
  const pill = $("evtPill");
  if(!G.story || !G.P || G.mode === "title"){ if(pill) pill.classList.add("hidden"); return; }
  evtT -= dt; if(evtT > 0) return; evtT = .5;
  const s = evtState(), E = evtData(), P = G.P;
  // pílula no topo da tela
  let txt = "";
  if(s.on && !evtDone(s.id)) txt = `🔥 Arauto das Cinzas · ${fmtMMSS(s.left)}`;
  else if(!s.on && s.inSec <= EVT.warn * 60) txt = `🔥 Arauto em ${fmtMMSS(s.inSec)}`;
  if(pill){ pill.textContent = txt; pill.classList.toggle("hidden", !txt || G.mode !== "play" || !!G.boss); }
  // avisos
  if(!s.on && s.inSec <= 5 * 60 && E.warned !== s.h + dateKey()){ E.warned = s.h + dateKey(); if(G.mode === "play") toast("🔥 Em 5 minutos o Arauto das Cinzas cai nos Campos do Leste!"); }
  if(s.on && evtLastOn !== s.id && !evtDone(s.id)){
    evtLastOn = s.id;
    if(G.mode === "play"){ toast(P.lvl >= EVT.minLv ? "🔥 EVENTO: um meteoro caiu na Cratera das Cinzas, nos Campos do Leste! (30 min)" : `🔥 EVENTO: o Arauto das Cinzas chegou! Ele só aparece para heróis de nível ${EVT.minLv} ou mais.`); haptic("warn"); SFX.boom(); }
  }
  if(!s.on) evtLastOn = null;
  // o chefe aparece quando o herói chega perto da cratera
  const A = G.area;
  if(A && A.id === EVT.area && s.on && !evtDone(s.id) && !G.boss && !G.evtFall && P.lvl >= EVT.minLv && G.mode === "play"){
    if(Math.hypot(P.x - EVT.at[0] * TS, P.y - EVT.at[1] * TS) < 7 * TS) arautoFall(s.id);
  }
  // o horário acabou no meio da luta: ele volta para o céu
  if(G.boss && G.boss.type === "arauto" && (!s.on || s.id !== G.boss.evtId)){
    const b = G.boss; b.dead = true; G.boss = null; $("bossbar").classList.add("hidden"); music.play(areaTrack());
    for(const o of G.enemies) if(o.evt) o.dead = true;
    burst(b.x, b.y, 60, "#ff7a2e", 150); G.shake = 6; SFX.whoosh();
    say([["", "O Arauto das Cinzas solta uma risada de brasa e sobe de volta para o céu num rastro de fogo."], ["", "O horário do evento acabou. Ele volta às 12h e às 20h (horário de Brasília)."]]);
  }
}
function evtEnter(id){ G.evtFall = null; }

/* ---------- O meteoro e o Arauto ---------- */
function arautoFall(id){
  const x = EVT.at[0] * TS, y = EVT.at[1] * TS;
  G.evtFall = { x, y, t: 1.6, T: 1.6, id };
  teleHz(x, y, 44, 1.6, Math.round(8 + 2 * G.P.lvl), { rgb: "255,120,40", quiet: true });
  SFX.whoosh(); G.shake = 4; haptic("warn");
  G.timers.push({ t: 1.6, fn: () => { if(!G.evtFall) return; G.evtFall = null; SFX.boom(); G.shake = 12; haptic("heavy"); burst(x, y, 90, "#ff7a2e", 200); for(let i = 0; i < 8; i++){ const a = i / 8 * 6.283; addHz({ k: "fire", x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 26, r: 10, t: 6, dps: 4 }); } spawnArauto(id); } });
}
function spawnArauto(id){
  const P = G.P, L = clamp(P.lvl + 1, EVT.minLv, 60), D = diff(), k = L - 1;
  const b = spawnEnemy("arauto", EVT.at[0] * TS, EVT.at[1] * TS, { elite: false });
  b.lv = L; b.hp = b.maxHp = Math.round(230 * Math.pow(L, 1.25) * D.boss); b.atk = Math.round((6 + 1.7 * L) * D.bossAtk);
  b.def = 2 + Math.floor(k * .4); b.xp = Math.round(120 * (1 + .28 * k) * D.xp); b.goldK = (1 + .15 * k) * D.gold;
  b.st = "roar"; b.timer = 1.6; b.phase = 1; b.aggro = true; b.heard = true; b.evtId = id; G.boss = b; bestSee("arauto");
  $("bossName").textContent = `${EN.arauto.n} · Nv ${L}`; $("bossbar").classList.remove("hidden");
  SFX.boss(); SFX.roar(); music.play("boss");
  if(!evtData().met){ evtData().met = true; say([["Ignar", "Hahaha! Mais uma fagulha que acha que pode apagar o fogo!"], ["Ignar", "Eu sou o Arauto das Cinzas. Onde eu piso, nada cresce por cem anos!"], ["", "Ele fica mais forte junto com você. Fuja dos círculos de fogo e derrube-o antes que o horário acabe!"]]); }
  else floatText(b.x, b.y - 46, "QUEIMEM!", "#ff9a3c", true);
}
function arautoMeteors(e, n){
  const P = G.P;
  for(let i = 0; i < n; i++){ const a = Math.random() * 6.283, r = i === 0 ? 0 : rand(16, 70), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
    teleHz(x, y, 20, 1 + i * .14, Math.round(e.atk * 1.15), { rgb: "255,110,30", src: e, quiet: i > 0, meteor: true, sx: x + 60, sy: y - 140, after: h => addHz({ k: "fire", x: h.x, y: h.y, r: 11, t: 3.5, dps: Math.max(3, e.atk * .3) }) }); }
  SFX.cast(); floatText(e.x, e.y - 44, "Chuva de meteoros!", "#ff9a3c", true);
}
function updateArauto(e, dt, d){
  const P = G.P; e.timer -= dt;
  if(e.phase === 1 && e.hp < e.maxHp * .5){
    e.phase = 2; e.st = "roar"; e.timer = 1.5; e.invT = 1.5; e.spd *= 1.15;
    SFX.roar(); G.shake = 9; haptic("heavy"); floatText(e.x, e.y - 50, "O FOGO NUNCA SE APAGA!", "#ff5a2a", true);
    $("bossName").textContent = `${EN.arauto.n} · Nv ${e.lv} · Fúria`;
    G.fx.push({ k: "ring", x: e.x, y: e.y, life: .8, max: .8, r: 90, col: "#ff7a2e" });
    return;
  }
  const enr = e.phase === 2 ? 1.3 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  if(Math.random() < .4) G.parts.push({ x: e.x + rand(-8, 8), y: e.y - rand(6, 30), vx: rand(-6, 6), vy: -rand(20, 40), life: .6, max: .6, col: pick(["#ff9a3c", "#ffe066", "#ff5a2a"]), sz: 1.6 });
  switch(e.st){
    case "roar": if(e.timer <= 0){ e.st = "chase"; e.timer = 1; } break;
    case "chase":
      e.flip = ax < 0;
      moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt); e.mv = true;
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1; const dd = hurtPlayer(e.atk, e); if(dd) burnP(2.5, Math.max(3, e.atk * .35)); }
      if(e.timer <= 0){
        const r = Math.random(), kids = G.enemies.filter(o => o.evt && !o.dead).length;
        if(r < .32){ e.st = "meteorWind"; e.timer = .6; }
        else if(r < .55){ e.st = "ringWind"; e.timer = .5; floatText(e.x, e.y - 44, "Anel de fogo!", "#ff9a3c", true); }
        else if(r < .75 && d > 40){ e.st = "dashWind"; e.timer = .7 / enr; e.cdir = { x: ax, y: ay }; floatText(e.x, e.y - 44, "!", "#ff5a5a", true); SFX.grunt(); }
        else if(kids < (e.phase === 2 ? 4 : 2)){ e.st = "summon"; e.timer = .8; }
        else { e.st = "meteorWind"; e.timer = .6; }
      }
      break;
    case "meteorWind": if(e.timer <= 0){ arautoMeteors(e, e.phase === 2 ? 7 : 4); e.st = "chase"; e.timer = rand(2, 2.6) / enr; } break;
    case "ringWind":
      if(e.timer <= 0){
        const n = 12, R = e.phase === 2 ? 74 : 60;
        for(let i = 0; i < n; i++){ const a = i / n * 6.283; teleHz(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * .8, 16, .9, Math.round(e.atk * 1.1), { rgb: "255,90,20", src: e, quiet: i > 0, after: h => addHz({ k: "fire", x: h.x, y: h.y, r: 10, t: 3, dps: Math.max(3, e.atk * .3) }) }); }
        if(e.phase === 2) teleHz(e.x, e.y, 30, 1.2, Math.round(e.atk * 1.4), { rgb: "255,60,20", src: e });
        SFX.fire(); e.st = "chase"; e.timer = rand(2, 2.6) / enr;
      }
      break;
    case "dashWind": e.cdir = { x: ax, y: ay }; e.flip = ax < 0; if(e.timer <= 0){ e.st = "dash"; e.timer = .7; e.hitP = false; e.trailT = 0; } break;
    case "dash": {
      const want = 240 * enr * dt, ox = e.x, oy = e.y; moveEnt(e, e.cdir.x * want, e.cdir.y * want);
      e.trailT -= dt; if(e.trailT <= 0){ e.trailT = .08; addHz({ k: "fire", x: e.x, y: e.y + 6, r: 9, t: 3, dps: Math.max(3, e.atk * .3) }); }
      if(!e.hitP && d < e.r + P.r + 4){ e.hitP = true; const dd = hurtPlayer(Math.round(e.atk * 1.4), e); if(dd) burnP(3, Math.max(3, e.atk * .4)); }
      if(Math.hypot(e.x - ox, e.y - oy) < want * .3 || e.timer <= 0){ e.st = "chase"; e.timer = rand(1.8, 2.4) / enr; }
      break;
    }
    case "summon":
      if(e.timer <= 0){
        const n = e.phase === 2 ? 3 : 2;
        for(let i = 0; i < n; i++){ const g = spawnHelperAt(e, "brasinha", rand(-60, 60), rand(-40, 40), Math.max(1, e.lv - 2), "#ff9a3c"); if(g) g.evt = true; }
        SFX.fire(); floatText(e.x, e.y - 44, "Brasas, venham!", "#ffe066", true); e.st = "chase"; e.timer = rand(2, 2.6) / enr;
      }
      break;
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onArautoDefeated(e){
  const st = G.story, E = evtData(), D = diff(), L = e.lv;
  G.boss = null; $("bossbar").classList.add("hidden"); music.play("vitoria"); G.hz = [];
  for(const o of G.enemies) if(!o.dead && o !== e){ o.dead = true; burst(o.x, o.y, 10, o.d.col, 60); }
  E.done[e.evtId] = true; E.kills = (E.kills || 0) + 1;
  // limpa horários antigos para o save não crescer
  const keep = Object.keys(E.done).sort().slice(-6); E.done = Object.fromEntries(keep.map(k => [k, true]));
  for(let i = 0; i < 6; i++) addDrop(e.x, e.y, "gold", Math.round(30 * (1 + .15 * L) * D.gold));
  for(let i = 0; i < 3; i++) addDrop(e.x, e.y, "item", "orbe");
  addDrop(e.x, e.y, "item", "orbe_chefe"); addDrop(e.x, e.y, "item", "brasa_eterna");
  if(Math.random() < .5) addDrop(e.x, e.y, "item", "brasa_eterna");
  dropEquip(e.x - 10, e.y, genItem({ minR: 2, lv: L, boost: 3 * D.rar }));
  dropEquip(e.x + 10, e.y, genItem({ minR: 2, lv: L, boost: 3 * D.rar }));
  const legCh = .2 * D.rar, uqCh = .1 * D.rar;
  let msg = null;
  if(Math.random() < legCh){ G.timers.push({ t: .35, fn: () => dropEquip(e.x, e.y - 10, genItem({ r: 4, lv: L })) }); msg = "♛ Um item LENDÁRIO caiu do Arauto!"; }
  if(Math.random() < uqCh || (!E.uq && E.kills >= 5)){ E.uq = true; const uq = pick(["cinzas", "brasa"]); G.timers.push({ t: .6, fn: () => dropEquip(e.x, e.y + 12, genItem({ uq, lv: L })) }); msg = `✨ ${UNIQ[uq].n}! (só cai do Arauto)`; }
  if(!E.setFirst || Math.random() < .35 * D.rar){ E.setFirst = true; G.timers.push({ t: .9, fn: () => { dropEquip(e.x + 14, e.y + 4, genSetItem("arauto", L)); msg = msg || "🔥 Peça do conjunto Cinzas do Arauto!"; } }); }
  addBrasas(3, "Arauto das Cinzas");
  achCount("arauto");
  G.shake = 12; burst(e.x, e.y, 90, "#ff7a2e", 200); haptic("success");
  G.timers.push({ t: 1.2, fn: () => { if(msg){ SFX.level(); toast(msg); } else toast("🔥 O Arauto das Cinzas caiu! Ele volta no próximo horário."); } });
  save();
}

/* ---------- Desenho: a cratera e o meteoro ---------- */
const EVT_OBJS = [
  { area: "campos", x: EVT.at[0], y: EVT.at[1] + 1.6, ic: "🔥", label: "Cratera",
    can: () => false, act: () => {}, draw: () => drawCrater() }
];
function drawCrater(){
  const s = evtState(), x = EVT.at[0] * TS, y = EVT.at[1] * TS, on = s.on && !evtDone(s.id);
  ctx.fillStyle = "rgba(30,20,16,.55)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(60,44,36,.6)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 22, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#4a3a30"; for(let i = 0; i < 10; i++){ const a = i / 10 * 6.283; ctx.fillRect(x + Math.cos(a) * 30 - 2, y + 4 + Math.sin(a) * 16 - 1.5, 4, 3); }
  if(on){
    const k = .5 + Math.sin(G.t * 4) * .3;
    ctx.fillStyle = `rgba(255,110,30,${.25 + k * .2})`; ctx.beginPath(); ctx.ellipse(x, y + 4, 16, 8, 0, 0, 7); ctx.fill();
    if(Math.random() < .3) G.parts.push({ x: x + rand(-14, 14), y: y + rand(-2, 8), vx: rand(-6, 6), vy: -rand(20, 45), life: .8, max: .8, col: pick(["#ff9a3c", "#ffe066", "#ff5a2a"]), sz: 1.6 });
    if(!G.boss && !G.evtFall) drawSparkle(x, y - 14, "#ff9a3c");
  }
  if(G.evtFall){ const f = G.evtFall, u = 1 - Math.max(0, f.t) / f.T; f.t -= G.dtR || .016;
    const mx = f.x + (1 - u) * 160, my = f.y - (1 - u) * 260;
    ctx.strokeStyle = "rgba(255,150,60,.6)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx + 40, my - 65); ctx.lineTo(mx, my); ctx.stroke();
    ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(mx, my, 7, 0, 7); ctx.fill(); ctx.fillStyle = "#ff5a2a"; ctx.beginPath(); ctx.arc(mx + 2, my - 2, 4, 0, 7); ctx.fill(); }
}
function evtLights(light){
  if(!G.area || G.area.id !== EVT.area) return;
  const s = evtState(); if(s.on && !evtDone(s.id) && !G.boss) light(EVT.at[0] * TS, EVT.at[1] * TS, 44 + Math.sin(G.t * 5) * 4, "255,120,40", .3);
  if(G.boss && G.boss.type === "arauto") light(G.boss.x, G.boss.y - 10, 40, "255,120,40", .22);
}
function evtDots(dot, u){ if(G.area && G.area.id === EVT.area){ const s = evtState(); if(s.on && !evtDone(s.id)) dot(EVT.at[0] * TS, EVT.at[1] * TS, 2 * u, "#ff7a2e"); } }
/* Quem está escondido (debaixo da terra / no teto) não é desenhado; mostra só um rastro */
function drawHiddenBoss(e){
  if(e.type === "kharrak"){ const k = Math.sin(G.t * 20) * 1.5; ctx.fillStyle = "#3a2e22"; ctx.beginPath(); ctx.ellipse(e.x, e.y + 8, 14 + k, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#6a5a4a"; ctx.beginPath(); ctx.ellipse(e.x, e.y + 6, 10, 4, 0, 0, 7); ctx.fill(); return; }
  if(e.type === "vesper"){ ctx.strokeStyle = "rgba(236,230,244,.5)"; ctx.lineWidth = .8; for(let i = 0; i < 3; i++){ const x = G.P.x + Math.sin(G.t * 1.3 + i * 2) * 40; ctx.beginPath(); ctx.moveTo(x, G.cam.y - 10); ctx.lineTo(x + Math.sin(G.t * 2 + i) * 4, G.P.y - 40 - i * 20); ctx.stroke(); } }
}
