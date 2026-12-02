"use strict";
/* =========================================================
   TORRE DOS DESAFIOS
   Andares sem fim: monstros mais fortes a cada andar, um Campeão a cada 5,
   um modificador diferente por semana, recompensas e recorde.
   A entrada é um portal na vila (canto sudoeste, perto da casa da Lia).
   ========================================================= */
const TOWER_DOOR = { area: "vila", x: 2.6, y: 19.1 };
const TOWER_LV = 5;                                      // nível mínimo para entrar
const TW_STAIRS = [13, 2.3], TW_EXIT = [13, 17.4], TW_START = [13, 15.6];
const TW_POOLS = [
  ["slime", "slime_ven", "javali", "lobo"],
  ["lobo", "goblin", "goblin_arq", "morcego", "goblin_bomb"],
  ["goblin", "xama", "golem_pedra", "fogo_fatuo", "lobo_sombrio"],
  ["esqueleto", "golem_pedra", "xama", "lobo_sombrio", "fogo_fatuo", "goblin_bomb"]
];
const TW_CHAMPS = ["lobo_alfa", "golem_pedra", "slime_guloso", "esqueleto", "lobo_sombrio"];
const TW_MODS = [
  { id: "furia",    ic: "😡", n: "Fúria",            d: "Monstros causam +30% de dano, mas deixam +40% de ouro." },
  { id: "enxame",   ic: "🐜", n: "Enxame",           d: "50% mais monstros por andar, com 30% menos vida." },
  { id: "elites",   ic: "⭐", n: "Noite das Elites",  d: "Elites aparecem 3 vezes mais e dão +50% de XP." },
  { id: "pressa",   ic: "💨", n: "Pressa",           d: "Monstros 25% mais rápidos. Você também corre 15% mais." },
  { id: "sangue",   ic: "🩸", n: "Sede de Sangue",    d: "Cada monstro derrotado cura 4% da sua vida." },
  { id: "gigantes", ic: "🗿", n: "Gigantes",          d: "Monstros maiores, com +60% de vida e +40% de XP." }
];
/* Semana atual (muda toda segunda-feira) */
function weekNo(){ return Math.floor((Date.now() / 86400000 + 3) / 7); }
function twMod(){ return TW_MODS[weekNo() % TW_MODS.length]; }
function twModIs(id){ return inTower() && G.tw && G.tw.mod === id; }
function inTower(){ return G.area && G.area.id === "torre"; }
function twData(){ return G.story.tower || (G.story.tower = { best: 0, runs: 0 }); }
function twCheckpoints(){ const b = twData().best, l = [1]; for(let f = 5; f <= b; f += 5) l.push(f + 1); return l; }
function twLevel(f){ return G.tw && G.tw.daily ? G.tw.lvb + Math.floor((f - 1) / 2) : 2 + f; }

/* ---------- Portal na vila ---------- */
function nearTowerDoor(){ return G.area && G.area.id === TOWER_DOOR.area && Math.hypot(G.P.x - TOWER_DOOR.x * TS, G.P.y - TOWER_DOOR.y * TS) < 24; }
function towerUnlocked(){ return G.P && G.P.lvl >= TOWER_LV; }
function drawTowerDoor(){
  const X = TOWER_DOOR.x * TS, Y = TOWER_DOOR.y * TS, t = G.t, on = towerUnlocked();
  shadow(X, Y + 2, 10);
  ctx.fillStyle = "#2a2433"; ctx.fillRect(X - 11, Y - 26, 4, 27); ctx.fillRect(X + 7, Y - 26, 4, 27); ctx.fillRect(X - 11, Y - 30, 22, 5);
  ctx.fillStyle = "#6c6478"; ctx.fillRect(X - 10, Y - 25, 2, 25); ctx.fillRect(X + 8, Y - 25, 2, 25); ctx.fillRect(X - 10, Y - 29, 20, 3);
  ctx.fillStyle = "#ffb52e"; ctx.fillRect(X - 1, Y - 29, 2, 2);
  const k = on ? .75 + Math.sin(t * 3) * .2 : .25;
  ctx.fillStyle = `rgba(255,120,40,${k})`; ctx.fillRect(X - 7, Y - 25, 14, 25);
  ctx.fillStyle = `rgba(255,220,140,${k * .7})`; ctx.beginPath(); ctx.ellipse(X, Y - 12, 3 + Math.sin(t * 5) * 1.2, 9, 0, 0, 7); ctx.fill();
  if(on && Math.random() < .25) G.parts.push({ x: X + rand(-6, 6), y: Y - rand(2, 24), vx: 0, vy: -14, life: .6, max: .6, col: "#ffb347", sz: 1.1 });
}
function towerDoorLight(light){ if(G.area && G.area.id === TOWER_DOOR.area) light(TOWER_DOOR.x * TS, TOWER_DOOR.y * TS - 12, 34, "255,140,50", towerUnlocked() ? .35 : .12); }

/* ---------- Painel de entrada ---------- */
function openTowerPanel(){
  if(!towerUnlocked()){ SFX.deny(); return say([["", `Um portal de fogo pulsa entre duas colunas antigas. Uma voz ecoa: "Só quem chegou ao nível ${TOWER_LV} pode subir a Torre dos Desafios."`]]); }
  G.mode = "panel"; SFX.magic(); renderTowerPanel();
}
function renderTowerPanel(){
  const T = twData(), M = twMod(), cps = twCheckpoints();
  openPanel("tower", `<div class="pbox" style="max-width:520px">
    <div class="phead"><span>🗼 Torre dos Desafios</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="small">Cada andar tem monstros mais fortes. A cada 5 andares surge um <b>Campeão</b> e um baú de tesouro. Ao vencer um andar, suba a escada ou saia pelo portal. Cair na torre não faz perder ouro.</div>
    <div class="qcard special"><h4>${M.ic} Modificador da semana: ${M.n}</h4><div class="small">${M.d}</div><div class="muted small">Muda toda segunda-feira.</div></div>
    <div class="qcard"><h4>🏅 Seu recorde: ${T.best ? "andar " + T.best : "nenhum andar ainda"}</h4><div class="muted small">Recompensas únicas: Orbe do Chefe a cada 10 andares novos e 🔥 Brasas nos andares 10, 20, 30, 40 e 50.</div></div>
    ${dlyCard()}
    <div class="sec">Começar a partir do andar</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px">${cps.map(f => `<button class="btn ${f === 1 ? "alt" : ""}" data-act="twgo" data-f="${f}">Andar ${f}<small style="display:block;font-size:11px;font-weight:normal">Monstros Nv ${twLevel(f)}</small></button>`).join("")}</div>
  </div>`);
}
function towerGo(f){
  closePanel(); SFX.magic(); burst(G.P.x, G.P.y, 30, "#ffb347", 90);
  G.tw = { floor: f, state: "pre", t: 1.2, mod: twMod().id, start: f, gained: 0 };
  twData().runs = (twData().runs || 0) + 1;
  changeArea("torre", TW_START[0], TW_START[1]);
  G.timers.push({ t: .35, fn: () => { if(inTower()) toast(`🗼 Andar ${f} · ${twMod().ic} ${twMod().n}`); } });
}

/* ---------- Andares ---------- */
function twEnter(){
  if(!G.tw){ // carregou um save salvo dentro da torre: volta para a porta
    G.timers.push({ t: .05, fn: () => { loadArea("vila", TOWER_DOOR.x * TS, (TOWER_DOOR.y + 1.2) * TS); toast("Você saiu da Torre dos Desafios."); } });
    return;
  }
  music.play(G.tw.floor % 5 === 0 ? "boss" : "masmorra");
}
function twSpawnFloor(){
  const tw = G.tw, f = tw.floor, mod = tw.mod, lv = twLevel(f);
  const pool = tw.daily ? tw.pool : TW_POOLS[Math.min(TW_POOLS.length - 1, Math.floor((f - 1) / 5))].concat(f > 5 ? TW_POOLS[Math.min(TW_POOLS.length - 1, Math.floor((f - 1) / 5)) - 1] : []);
  const champ = f % 5 === 0;
  let n = Math.min(12, 3 + Math.ceil(f / 2)); if(champ) n = Math.ceil(n / 2); if(mod === "enxame") n = Math.round(n * 1.5);
  const elC = Math.min(.35, .06 + f * .012) * (mod === "elites" ? 3 : 1);
  for(let i = 0; i < n; i++){
    const s = randomSpot([3, 3, 20, 8], 30); if(!s) continue;
    const e = spawnEnemy(pick(pool), s.x, s.y, { lv, minion: false, eliteChance: Math.min(.8, elC) });
    twBuff(e); e.aggro = true; e.heard = true; e.tw = true;
    burst(s.x, s.y, 10, "#ffb347", 50);
  }
  if(champ){
    const tp = tw.daily ? tw.champ : TW_CHAMPS[(f / 5 - 1) % TW_CHAMPS.length], keys = Object.keys(ELITE_MODS);
    const m1 = pick(keys); let m2 = pick(keys); while(m2 === m1) m2 = pick(keys);
    const c = spawnEnemy(tp, 13 * TS, 6 * TS, { lv: lv + 1, mods: [m1, m2] });
    c.hp = c.maxHp = Math.round(c.maxHp * 3.2); c.sc *= 1.3; c.r = Math.round(c.r * 1.2); c.xp *= 3; c.goldK *= 2; c.twChamp = true; c.noKb = true;
    c.eName = "Campeão " + c.eName;
    twBuff(c); c.aggro = true; c.heard = true; c.tw = true;
    G.boss = c; $("bossName").textContent = "🏆 " + c.eName; $("bossbar").classList.remove("hidden");
    SFX.boss(); SFX.roar(); G.shake = 6; haptic("warn"); music.play("boss");
    floatText(c.x, c.y - 30, "CAMPEÃO!", "#ffb52e", true);
  }
  tw.state = "fight";
}
function twBuff(e){
  const m = G.tw.mod;
  if(m === "furia"){ e.atk = Math.round(e.atk * 1.3); e.goldK *= 1.4; }
  if(m === "enxame"){ e.hp = e.maxHp = Math.max(1, Math.round(e.maxHp * .7)); }
  if(m === "elites" && e.elite) e.xp = Math.round(e.xp * 1.5);
  if(m === "pressa") e.spd *= 1.25;
  if(m === "gigantes"){ e.hp = e.maxHp = Math.round(e.maxHp * 1.6); e.xp = Math.round(e.xp * 1.4); e.sc *= 1.22; e.r = Math.round(e.r * 1.12); }
}
function updateTower(dt){
  if(!inTower() || !G.tw) return;
  const tw = G.tw;
  if(tw.state === "pre"){ tw.t -= dt; if(tw.t <= 0) twSpawnFloor(); return; }
  if(tw.state === "fight" && !G.enemies.some(e => !e.dead && !e.d.dummy)){
    tw.state = "clear"; twClear();
  }
}
function twKill(e){
  if(!inTower() || !G.tw) return;
  if(G.tw.mod === "sangue"){ const s = stats(), h = Math.round(s.maxHp * .04); G.P.hp = Math.min(s.maxHp, G.P.hp + h); floatText(G.P.x, G.P.y - 18, "+" + h, "#7cff9a"); }
  if(e.twChamp){ G.boss = null; $("bossbar").classList.add("hidden"); achCount("champs"); }
}
function twClear(){
  const tw = G.tw, f = tw.floor, T = twData(), P = G.P;
  if(tw.daily) return dlyClear(f);
  const isNew = f > T.best;
  if(isNew) T.best = f;
  tw.gained++;
  const gold = Math.round((15 + f * 9) * (tw.mod === "furia" ? 1.4 : 1));
  addDrop(P.x, P.y - 10, "gold", gold);
  if(f % 5 === 0){
    G.chests.push({ id: "tw_" + f, tmp: true, x: 13 * TS + 8, y: 9 * TS, r: 6, gold: 40 + f * 12, item: f >= 15 ? "pocao_g" : "pocao", q: 2, open: false });
    for(let i = 0; i < Math.min(4, Math.ceil(f / 5)); i++) addDrop(13 * TS, 9 * TS + 8, "item", "orbe");
    music.play("vitoria");
  }
  if(isNew && f % 10 === 0){
    addDrop(P.x, P.y - 10, "item", "orbe_chefe"); orbFx(P, true);
    const v = vip(); v.twB = v.twB || 0;
    if(f <= 50 && f > v.twB){ v.twB = f; G.timers.push({ t: 1.4, fn: () => addBrasas(10, `andar ${f} da Torre`) }); }
  }
  SFX.level(); haptic("success");
  floatText(P.x, P.y - 30, `Andar ${f} vencido!`, "#ffe066", true);
  toast(isNew ? `🏆 Andar ${f} vencido: novo recorde! Suba a escada ⬆️ ou saia pelo portal 🌀.` : `🏆 Andar ${f} vencido! Suba a escada ⬆️ ou saia pelo portal 🌀.`);
  save();
}
function twNextFloor(){
  const tw = G.tw, s = stats(), P = G.P;
  tw.floor++; tw.state = "pre"; tw.t = 1.4;
  P.hp = Math.min(s.maxHp, P.hp + s.maxHp * .25); P.mp = Math.min(s.maxMp, P.mp + s.maxMp * .4);
  G.chests = G.chests.filter(c => !c.open); G.enemies = G.enemies.filter(e => !e.dead); G.hz = []; G.projs = [];
  $("fade").style.opacity = 1; G.mode = "trans";
  setTimeout(() => {
    P.x = TW_START[0] * TS; P.y = TW_START[1] * TS; P.kx = P.ky = 0;
    if(petAlive()){ G.pet.x = P.x + 10; G.pet.y = P.y; }
    $("fade").style.opacity = 0; G.mode = "play";
    music.play(tw.floor % 5 === 0 ? "boss" : "masmorra");
    showAreaName(`Andar ${tw.floor}`);
    floatText(P.x, P.y - 24, "+25% vida", "#7cff9a");
  }, 260);
  SFX.magic();
}
function twExit(){
  const tw = G.tw;
  if(tw && tw.daily) toast(tw.won ? "⚔️ Desafio do Dia vencido!" : "Você saiu do Desafio do Dia. Pode tentar de novo hoje.");
  else if(tw && tw.state === "fight") toast(`Você saiu da torre no andar ${tw.floor}.`);
  else if(tw) toast(`🗼 Fim da subida: ${tw.gained} andar(es) vencido(s). Recorde: andar ${twData().best}.`);
  G.tw = null; G.boss = null; $("bossbar").classList.add("hidden");
  SFX.magic(); changeArea("vila", TOWER_DOOR.x, TOWER_DOOR.y + 1.2);
}
/* Cair dentro da torre: volta para a vila sem perder ouro */
function twOnDeath(){
  if(!inTower() || !G.tw) return false;
  const tw = G.tw, best = twData().best;
  G.tw = null; G.boss = null; $("bossbar").classList.add("hidden");
  G.mode = "dead"; G.P.downAt = performance.now(); SFX.hurt(); tone(200, .8, "sawtooth", .08, -150, .2); vibrate(250); music.play(null);
  save();
  setTimeout(() => showScreen(`<div class="cut"><h1 style="color:#ffb52e">A torre venceu desta vez...</h1><p>Você caiu no andar ${tw.floor} e o portal o levou de volta à vila.<br>Andares vencidos nesta subida: ${tw.gained} · Recorde: andar ${best}.<br><span class="muted">Na torre você não perde ouro.</span></p></div><div class="menu"><button class="btn" data-act="wake">Levantar</button></div>`,
    ev => { if(!ev.target.closest("[data-act]")) return; SFX.click(); const s = stats(); G.P.hp = s.maxHp; G.P.mp = s.maxMp; enterPlay(); loadArea("vila", TOWER_DOOR.x * TS, (TOWER_DOOR.y + 1.2) * TS); }), 700);
  return true;
}

/* ---------- Interação, desenho e HUD ---------- */
function towerInteract(){
  const P = G.P;
  if(nearTowerDoor()) return { k: "twdoor", o: { x: TOWER_DOOR.x * TS, y: TOWER_DOOR.y * TS - 20 } };
  if(!inTower() || !G.tw) return null;
  const near = (p, r = 22) => Math.hypot(P.x - p[0] * TS, P.y - p[1] * TS) < r;
  if(G.tw.state === "clear" && near(TW_STAIRS) && !(G.tw.daily && G.tw.floor >= DLY.floors)) return { k: "twup", o: { x: TW_STAIRS[0] * TS, y: TW_STAIRS[1] * TS - 4 } };
  if(near(TW_EXIT, 20)) return { k: "twexit", o: { x: TW_EXIT[0] * TS, y: TW_EXIT[1] * TS - 10 } };
  return null;
}
function towerAction(it){
  if(it.k === "twdoor") return openTowerPanel();
  if(it.k === "twup") return twNextFloor();
  if(it.k === "twexit") return twExit();
}
function drawTower(list){
  if(!inTower()) return;
  const t = G.t, tw = G.tw;
  // escada para o próximo andar
  list.push({ y: TW_STAIRS[1] * TS, f: () => {
    const X = TW_STAIRS[0] * TS, Y = TW_STAIRS[1] * TS, open = tw && tw.state === "clear";
    for(let i = 0; i < 4; i++){ ctx.fillStyle = i % 2 ? "#4d4458" : "#5c5268"; ctx.fillRect(X - 14 + i, Y - 14 + i * 4, 28 - i * 2, 4); }
    if(open){ const k = .5 + Math.sin(t * 5) * .3; ctx.fillStyle = `rgba(255,224,102,${k})`; ctx.fillRect(X - 14, Y - 15, 28, 2); if(Math.random() < .3) G.parts.push({ x: X + rand(-12, 12), y: Y - rand(0, 12), vx: 0, vy: -16, life: .5, max: .5, col: "#ffe066", sz: 1 }); }
    else { ctx.fillStyle = "#1a1424"; for(let i = -12; i < 14; i += 4) ctx.fillRect(X + i, Y - 16, 2, 18); }
  } });
  // portal de saída
  list.push({ y: TW_EXIT[1] * TS, f: () => {
    const X = TW_EXIT[0] * TS, Y = TW_EXIT[1] * TS, k = .7 + Math.sin(t * 4) * .2;
    ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(X, Y - 8, 9, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(150,90,230,${k})`; ctx.beginPath(); ctx.ellipse(X, Y - 8, 7, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(230,200,255,${k * .8})`; ctx.beginPath(); ctx.ellipse(X, Y - 8, 3 + Math.sin(t * 6), 4.5, 0, 0, 7); ctx.fill();
  } });
}
function towerLights(light){
  if(!inTower()) return;
  light(TW_EXIT[0] * TS, TW_EXIT[1] * TS - 8, 34, "170,110,255", .35);
  if(G.tw && G.tw.state === "clear") light(TW_STAIRS[0] * TS, TW_STAIRS[1] * TS - 6, 46, "255,224,102", .45);
}
function towerObjective(){
  if(!inTower() || !G.tw) return null;
  const tw = G.tw, left = G.enemies.filter(e => !e.dead && !e.d.dummy).length;
  if(tw.state === "pre") return `🗼 Andar ${tw.floor}: prepare-se...`;
  if(tw.state === "fight") return `🗼 Andar ${tw.floor} · Monstros: ${left}${G.boss && G.boss.twChamp ? " · Campeão!" : ""}`;
  return `🗼 Andar ${tw.floor} vencido! Suba a escada ⬆️ ou saia 🌀`;
}
/* Aviso quando o portal fica disponível */
function towerUnlockCheck(){
  const st = G.story;
  if(st.towerTip || !towerUnlocked() || G.mode !== "play") return;
  st.towerTip = true;
  G.timers.push({ t: 1.5, fn: () => toast("🗼 Um portal de fogo se acendeu na vila, perto da casa da Lia: a Torre dos Desafios!") });
}
