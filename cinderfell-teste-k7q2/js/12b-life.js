"use strict";
/* =========================================================
   MUNDO VIVO: RELÓGIO (1 dia = 24 min), LUZ DO DIA E DA NOITE,
   ROTINA DOS NPCs, PEDRAS RÚNICAS E MINIMAPA
   ========================================================= */

/* ---------- Relógio ---------- */
const MIN_PER_SEC = 1;   // 1 segundo real = 1 minuto no jogo → 24 min reais por dia
function clockMin(){ return G.story && G.story.clock != null ? G.story.clock : 480; }
function hourNow(){ return clockMin() / 60; }
function inHours(h, a, b){ return a <= b ? h >= a && h < b : h >= a || h < b; }
function isNight(){ const h = hourNow(); return h >= 20 || h < 5; }
function clockStr(){ const m = Math.floor(clockMin()), h = Math.floor(m / 60), mm = m % 60; return String(h).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); }
function dayIcon(){ const h = hourNow(); return h >= 5 && h < 7 ? "🌅" : h >= 7 && h < 18 ? "☀️" : h >= 18 && h < 20 ? "🌇" : "🌙"; }
function advanceClock(dt){
  const st = G.story; if(!st) return;
  if(st.clock == null) st.clock = 480;
  if(!st.day) st.day = 1;
  const before = Math.floor(st.clock / 60);
  st.clock += dt * MIN_PER_SEC;
  if(st.clock >= 1440){ st.clock -= 1440; st.day++; }
  const now = Math.floor(st.clock / 60);
  if(now !== before){
    if(now === 20) toast("🌙 Anoiteceu. Cuidado: alguns monstros só saem à noite.");
    if(now === 6) toast("🌅 Amanheceu em Eldoria.");
  }
}
/* ---------- Dormir: escolha a hora de acordar ---------- */
const WAKE_TIMES = [[7, "🌅 De manhã (7h)"], [14, "☀️ À tarde (14h)"], [21, "🌙 À noite (21h)"]];
function enemiesNear(r = 130){ const P = G.P; return G.enemies.some(e => !e.dead && !e.d.still && (e.aggro || e.boss) && Math.hypot(e.x - P.x, e.y - P.y) < r); }
function sleepMenu(where, cost = 0){
  if(G.boss || enemiesNear()){ SFX.deny(); toast("😠 Não dá para dormir com monstros por perto!"); return; }
  ask("", `${where} Dormir até quando? Você acorda com vida e mana cheias.${cost ? ` (💰 ${cost})` : ""}`,
    WAKE_TIMES.map(([h, lb]) => [lb, () => sleepUntil(h, cost)]).concat([["Agora não", null]]));
}
function sleepUntil(h, cost = 0){
  const P = G.P, st = G.story;
  if(cost){ if(P.gold < cost){ SFX.deny(); toast("💰 Ouro insuficiente."); return; } P.gold -= cost; }
  G.mode = "trans"; $("fade").style.opacity = 1; SFX.heal(); gourdRefill(true);
  setTimeout(() => {
    const now = clockMin(); let target = h * 60;
    if(target <= now + 20) st.day = (st.day || 1) + 1;   // já passou dessa hora hoje: acorda amanhã
    st.clock = target;
    const s2 = stats(); P.hp = s2.maxHp; P.mp = s2.maxMp; clearPStatus();
    const pd = activePet && activePet(); if(pd && !pd.dead){ pd.hp = petStats(pd).maxHp; }
    placeNpcs(true); save();
    $("fade").style.opacity = 0; G.mode = "play";
    toast(h === 7 ? "🌅 Bom dia! Vida e mana restauradas." : h === 14 ? "☀️ Boa tarde! Você tirou um belo cochilo." : "🌙 Você acordou à noite. Os monstros noturnos estão soltos!");
  }, 1100);
}
// 0 = dia claro, 1 = noite fechada (com transição no amanhecer e no entardecer)
function nightK(){
  const h = hourNow();
  if(h >= 7 && h < 18) return 0;
  if(h >= 20 || h < 5) return 1;
  if(h >= 18) return (h - 18) / 2;
  return 1 - (h - 5) / 2;
}
function duskK(){ const h = hourNow(); if(h >= 17 && h < 20) return 1 - Math.abs(h - 18.5) / 1.5; if(h >= 5 && h < 7.5) return 1 - Math.abs(h - 6) / 1.5; return 0; }
// Escurecimento da noite: mais claro perto do herói (lanterna)
function drawNightOverlay(cx, cy, vw, vh){
  const indoor = G.area.indoor, k = indoor ? 1 : nightK(), d = indoor ? 0 : duskK(), P = G.P;
  if(d > 0){ ctx.fillStyle = `rgba(255,120,50,${d * .1})`; ctx.fillRect(cx, cy, vw, vh); }
  if(k <= .01) return;
  const a = (indoor ? .46 : G.area.dark ? .5 : .58) * k;
  const g = ctx.createRadialGradient(P.x, P.y - 4, 26, P.x, P.y - 4, Math.max(vw, vh) * .55);
  g.addColorStop(0, `rgba(8,12,38,${a * .25})`); g.addColorStop(1, `rgba(8,12,38,${a})`);
  ctx.fillStyle = g; ctx.fillRect(cx, cy, vw, vh);
}

/* Música da área: vila e campos ganham um noturno à noite */
function areaTrack(){ const A = G.area; if(!A) return null; return (A.id === "vila" || A.id === "campos") && isNight() ? "noite" : A.music; }
let trackT = 0;
function updateAreaMusic(dt){
  trackT -= dt; if(trackT > 0) return; trackT = 2;
  if(G.boss || G.raid || G.mode !== "play") return;
  if(music.name === "vitoria" && G.t - (music.since || 0) < 10) return;
  const want = areaTrack(); if(want && music.name !== want) music.play(want);
}

/* ---------- Rotina dos NPCs ---------- */
// sch: [de, até, x, y, modo]  modo: "stay" (parado), "wander" (passeia), "home" (dentro de casa), "away" (fora de serviço)
function npcSlot(n){ const h = hourNow(); return n.sch ? n.sch.findIndex(s => inHours(h, s[0], s[1])) : -1; }
function placeNpcs(instant){ for(const n of G.npcs) scheduleNpc(n, instant); }
function scheduleNpc(n, instant){
  const i = npcSlot(n); if(i < 0 || i === n.cur) return;
  const first = n.cur == null; n.cur = i;
  const s = n.sch[i], x = s[2] * TS, y = s[3] * TS;
  n.mode = s[4] || "stay"; n.hx = x; n.hy = y;
  const gone = n.mode === "home" || n.mode === "away";
  if(instant || first || (!inView(n.x, n.y, 30) && !inView(x, y, 30)) || n.mode === "away"){
    n.x = x; n.y = y; n.hidden = gone; n.path = null; n.moving = false; return;
  }
  if(n.hidden){ n.hidden = false; burst(n.x, n.y, 6, "#c8b090", 30); }   // sai pela porta
  n.path = findPath(G.area, Math.floor(n.x / TS), Math.floor(n.y / TS), Math.floor(x / TS), Math.floor(y / TS)) || [];
  n.path.push({ x, y }); n.stuck = 0;
}
function findPath(A, sx, sy, tx, ty){
  const W = A.w, H = A.h, start = sy * W + sx, goal = ty * W + tx;
  if(sx < 0 || sy < 0 || tx < 0 || ty < 0 || sx >= W || tx >= W || sy >= H || ty >= H) return null;
  const prev = new Int32Array(W * H).fill(-1), q = [start]; prev[start] = start;
  for(let qi = 0; qi < q.length; qi++){
    const c = q[qi]; if(c === goal) break;
    const cx = c % W, cy = (c / W) | 0;
    for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
      const nx = cx + dx, ny = cy + dy; if(nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const k = ny * W + nx; if(prev[k] !== -1) continue;
      if(SOLID.has(A.map[ny][nx]) && k !== goal) continue;
      prev[k] = c; q.push(k);
    }
  }
  if(prev[goal] === -1) return null;
  const path = []; let c = goal;
  while(c !== start){ path.push({ x: (c % W) * TS + 8, y: ((c / W) | 0) * TS + 8 }); c = prev[c]; }
  return path.reverse();
}
function updateNpcs(dt){
  const P = G.P;
  if(G.raid){ for(const n of G.npcs) n.hidden = true; return; }
  for(const n of G.npcs){
    if(n.sch) scheduleNpc(n);
    if(n.awake > 0){ n.awake -= dt; if(n.awake <= 0 && n.mode === "home" && G.mode === "play"){ n.hidden = true; } }
    if(n.hidden){ n.moving = false; continue; }
    // andando pelo caminho
    if(n.path && n.path.length){
      const p = n.path[0], dx = p.x - n.x, dy = p.y - n.y, d = Math.hypot(dx, dy);
      if(d < 2){ n.path.shift(); if(!n.path.length){ n.path = null; if(n.mode === "home"){ n.hidden = true; tone(180, .08, "triangle", .02); } } continue; }
      if(dist(n, P) < 14){ n.moving = false; continue; }   // espera o herói passar
      const ox = n.x, oy = n.y; moveEnt(n, dx / d * 30 * dt, dy / d * 30 * dt); n.flip = dx < 0; n.moving = true;
      if(Math.hypot(n.x - ox, n.y - oy) < 30 * dt * .3){ n.stuck += dt; if(n.stuck > 2.5){ const last = n.path[n.path.length - 1]; n.x = last.x; n.y = last.y; n.path = null; n.stuck = 0; if(n.mode === "home") n.hidden = true; } }
      continue;
    }
    if(n.mode === "wander"){
      n.t -= dt;
      if(n.t <= 0){ n.t = rand(2, 4); n.tx = n.hx + rand(-28, 28); n.ty = n.hy + rand(-12, 12); }
      const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
      if(d > 2 && dist(n, P) > 26){ moveEnt(n, dx / d * 16 * dt, dy / d * 16 * dt); n.flip = dx < 0; n.moving = true; } else n.moving = false;
    } else n.moving = false;
  }
}
function npcVisible(n){ return !n.hidden; }
// Bater na porta de quem está dormindo
function knockDoor(n){
  tone(220, .06, "square", .05); tone(220, .06, "square", .05, 0, .15);
  if(n.knock === "none") return say([["", "Toc, toc... Ninguém atende. Devem estar dormindo."]]);
  n.hidden = false; n.awake = 6; n.flip = G.P.x < n.x;
  talkTo(n, true);
}

/* ---------- Pedras Rúnicas (teletransporte) ---------- */
function runeList(){ const out = []; for(const id in AREAS) for(const r of AREAS[id].runes || []) out.push(Object.assign({ area: id }, r)); return out; }
function runeOn(id){ return !!(G.story.runes && G.story.runes[id]); }
function updateRunes(){
  const A = G.area, P = G.P; if(!A.runes) return;
  if(!G.story.runes) G.story.runes = { r_vila: true };
  for(const r of A.runes){
    const x = r.x * TS, y = r.y * TS, d = Math.hypot(P.x - x, P.y - y);
    if(d < 30 && !runeOn(r.id)){
      G.story.runes[r.id] = true; SFX.level(); burst(x, y - 10, 30, "#7df9ff", 90);
      G.fx.push({ k: "ring", x, y, life: .7, max: .7, r: 40, col: "#7df9ff" });
      toast(`✨ Pedra Rúnica ativada: ${r.name}! Toque numa pedra para viajar entre elas.`); save();
    }
    const min = P.r + 6; if(d < min && d > 0){ const nx = (P.x - x) / d, ny = (P.y - y) / d, push = min - d; if(!blocked(P.x + nx * push, P.y + ny * push, P.r)){ P.x += nx * push; P.y += ny * push; } }
  }
}
function nearRune(){ const A = G.area, P = G.P; for(const r of A.runes || []){ if(Math.hypot(P.x - r.x * TS, P.y - r.y * TS) < 24) return r; } return null; }
function drawRune(r){
  const x = r.x * TS, y = r.y * TS, on = runeOn(r.id), t = G.t;
  shadow(x, y + 3, 6);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 5, y - 18, 10, 21); ctx.fillRect(x - 4, y - 20, 8, 2);
  ctx.fillStyle = "#7d8290"; ctx.fillRect(x - 4, y - 18, 8, 20); ctx.fillStyle = "#9aa0aa"; ctx.fillRect(x - 4, y - 18, 3, 20); ctx.fillStyle = "#5c6470"; ctx.fillRect(x + 2, y - 18, 2, 20);
  ctx.fillStyle = "#6c7480"; ctx.fillRect(x - 6, y, 12, 3);
  const g = on ? .7 + Math.sin(t * 3) * .3 : .25;
  ctx.fillStyle = `rgba(125,249,255,${g})`;
  ctx.fillRect(x - 1, y - 15, 2, 3); ctx.fillRect(x - 2, y - 11, 4, 1); ctx.fillRect(x - 1, y - 9, 2, 3); ctx.fillRect(x - 2, y - 4, 1, 2); ctx.fillRect(x + 1, y - 4, 1, 2);
  if(on && Math.random() < .15) G.parts.push({ x: x + rand(-4, 4), y: y - rand(4, 18), vx: 0, vy: -10, life: .6, max: .6, col: "#bff8ff", sz: 1 });
}
function openRunes(cur){
  if(G.boss){ toast("A magia da pedra não funciona durante uma batalha contra chefe!"); SFX.deny(); return; }
  G.mode = "panel"; SFX.magic(); gourdRefill(); G.P.sta = staMax();
  const list = runeList();
  const rows = list.map(r => {
    const here = r.id === cur.id, on = runeOn(r.id);
    return `<div class="srow"><span style="font-size:22px">${on ? "🔷" : "▫️"}</span><div class="nm"><b>${on ? r.name : "???"}</b><span class="small muted">${AREAS[r.area].name}</span></div>${here ? `<span class="muted small">Você está aqui</span>` : on ? `<button class="btn" data-act="rgo" data-id="${r.id}">Viajar</button>` : `<span class="muted small">Não ativada</span>`}</div>`;
  }).join("");
  openPanel("runes", `<div class="pbox" style="max-width:460px">
    <div class="phead"><span>🔷 Pedras Rúnicas</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small" style="margin-bottom:6px">Passe perto de uma pedra para ativá-la. Depois, viaje entre as pedras ativadas de graça.</div>
    ${rows}</div>`);
}
function travelRune(id){
  const r = runeList().find(q => q.id === id); if(!r) return;
  closePanel(); SFX.magic(); burst(G.P.x, G.P.y, 30, "#7df9ff", 90);
  changeArea(r.area, r.x, r.y + 1.3);
}

/* ---------- Minimapa ---------- */
const MINI_COL = { "#": "#2a2430", j: "#ffb347", ":": "#6a5a4a", C: "#3a3242", c: "#0d0a14", T: "#1e4a1f", t: "#14331a", o: "#6c7480", O: "#6c7480", B: "#2a5a26", "=": "#b89a6a", P: "#9a968e", w: "#3a78c8", "~": "#3a78c8", R: "#7a3a2a", W: "#a07850", D: "#5a3618", F: "#8a5a2b", g: "#2f6b34", u: "#2f6b34", n: "#4a5a52", N: "#cfc8dc", v: "#3a3044", Y: "#1e1626", J: "#b48aff" };
function miniBase(A){
  if(A.mini) return A.mini;
  const c = document.createElement("canvas"); c.width = A.w; c.height = A.h; const x = c.getContext("2d");
  for(let j = 0; j < A.h; j++) for(let i = 0; i < A.w; i++){ const ch = A.map[j][i]; x.fillStyle = MINI_COL[ch] || (A.dark ? "#2f6b34" : SOLID.has(ch) ? "#5a6a50" : "#4f9a3e"); x.fillRect(i, j, 1, 1); }
  return A.mini = c;
}
function drawMiniOn(cv2, big){
  const A = G.area, P = G.P; if(!A || !P) return;
  const c = cv2.getContext("2d"), Wc = cv2.width, Hc = cv2.height;
  const s = Math.min(Wc / A.w, Hc / A.h), ox = (Wc - A.w * s) / 2, oy = (Hc - A.h * s) / 2;
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, Wc, Hc);
  c.drawImage(miniBase(A), ox, oy, A.w * s, A.h * s);
  const nk = nightK(); if(nk > 0){ c.fillStyle = `rgba(8,12,38,${nk * .35})`; c.fillRect(ox, oy, A.w * s, A.h * s); }
  const pt = (x, y) => [ox + x / TS * s, oy + y / TS * s];
  const dot = (x, y, r, col, ring) => { const [a, b] = pt(x, y); c.fillStyle = ring || "#000"; c.beginPath(); c.arc(a, b, r + 1, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); };
  const u = big ? 2.2 : 1.3;
  for(const ex of A.exits){ const [a, b] = pt((ex.x + ex.w / 2) * TS, (ex.y + ex.h / 2) * TS); c.fillStyle = "#7cff9a"; c.fillRect(a - 1.5 * u, b - 1.5 * u, 3 * u, 3 * u); }
  for(const r of A.runes || []) dot(r.x * TS, r.y * TS, 1.6 * u, runeOn(r.id) ? "#7df9ff" : "#4a6a70");
  for(const ch of G.chests) if(!ch.open) dot(ch.x, ch.y, 1.1 * u, "#f2c230");
  for(const e of G.enemies) if(!e.dead && !e.d.dummy) dot(e.x, e.y, (e.boss ? 2.2 : e.elite ? 1.5 : 1) * u, e.elite || e.boss ? "#ffb52e" : "#ff4d4d");
  if(A.id === BOARD.area && G.story.stage >= 1 && !daily().done) dot(BOARD.x * TS, BOARD.y * TS, 1.6 * u, "#ffe066");
  for(const n of G.npcs){ if(n.hidden && !questMarkFor(n)) continue; const q = !!questMarkFor(n); dot(n.x, n.y, (q ? 1.8 : 1.2) * u, q ? "#ffe066" : "#e8d8b8"); }
  if(A.id === TOWER_DOOR.area && towerUnlocked()) dot(TOWER_DOOR.x * TS, TOWER_DOOR.y * TS, 1.8 * u, "#ff9a3c");
  if(A.id === "torre" && G.tw && G.tw.state === "clear") dot(TW_STAIRS[0] * TS, TW_STAIRS[1] * TS, 2 * u, "#ffe066");
  mainMiniDots(dot, u);
  if(petAlive()) dot(G.pet.x, G.pet.y, 1.1 * u, "#9fffb0");
  dot(P.x, P.y, 1.8 * u, "#ffffff", "#1a1424");
}
let miniT = 0;
function updateMinimap(dt){
  miniT -= dt; if(miniT > 0) return; miniT = .2;
  const mc = $("minimap"); if(!mc) return;
  drawMiniOn(mc.querySelector("canvas"), false);
  const tl = `${dayIcon()} ${clockStr()} · Dia ${G.story.day || 1}`;
  const el = $("clock"); if(el.textContent !== tl) el.textContent = tl;
}
function openMap(){
  if(G.mode !== "play") return;
  G.mode = "panel"; SFX.page();
  const runes = runeList(), on = runes.filter(r => runeOn(r.id)).length;
  openPanel("map", `<div class="pbox" style="max-width:680px">
    <div class="phead"><span>🗺️ ${G.area.name}</span><span class="muted">${dayIcon()} ${clockStr()} · Dia ${G.story.day || 1}</span><button class="xbtn" data-act="close">✕</button></div>
    <canvas id="bigmap" width="640" height="420" style="width:100%;max-height:58vh;object-fit:contain;image-rendering:pixelated;background:#0d0a14;border-radius:8px"></canvas>
    <div class="maplegend small"><span><i style="background:#fff"></i>Você</span><span><i style="background:#e8d8b8"></i>Pessoas</span><span><i style="background:#ffe066"></i>Missão</span><span><i style="background:#ff4d4d"></i>Monstros</span><span><i style="background:#ffb52e"></i>Elite/chefe</span><span><i style="background:#7df9ff"></i>Pedra Rúnica (${on}/${runes.length})</span><span><i style="background:#7cff9a;border-radius:0"></i>Saída</span><span><i style="background:#f2c230"></i>Baú</span></div>
    <div class="muted small">🌙 À noite as lojas comuns fecham e alguns monstros só aparecem no escuro. A taverna fica aberta 24 horas.</div></div>`);
  drawMiniOn($("bigmap"), true);
}
