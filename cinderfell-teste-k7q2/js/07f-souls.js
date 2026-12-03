"use strict";
/* =========================================================
   COMBATE PESADO (v0.28) — inspirado no ritmo dos jogos de ação "souls"
   • Fôlego: atacar, rolar e o golpe pesado gastam fôlego; ele volta sozinho.
   • Foco: acertar golpes enche até 3 esferas; o golpe pesado gasta todas e fica bem mais forte.
   • Postura: chefes, campeões e elites têm equilíbrio; enchendo a barra, ficam atordoados.
   • Cabaça: goles de cura limitados que enchem ao descansar (Pedras Rúnicas, fogueiras,
     quarto da taverna, Lia) ou ao voltar depois de cair.
   • Visual: câmera que se aproxima nos golpes fortes, tinta e faíscas no impacto, vinheta.
   ========================================================= */
const STA = { atk: 9, finisher: 12, dodge: 22, heavy: 24, regen: 48, delay: .35, minDodge: 12 };
const FOCUS = { orb: 100, max: 300, hit: 9, fin: 14, perfect: 60, blast: 4 };
function staMax(){ const P = G.P, a = P.attr || {}; return Math.round(90 + (a.res || 0) * 1.4 + (a.vit || 0) * .6 + P.lvl * .8); }
function staCostK(){ const d = diff(); return d === DIFFS.facil ? .7 : d === DIFFS.pesadelo ? 1.15 : 1; }
function staInit(P){ if(P.sta === undefined) P.sta = staMax(); if(P.focus === undefined) P.focus = 0; }
/* gasta fôlego; devolve false se não tem nada (e avisa) */
function staSpend(n){
  const P = G.P; staInit(P);
  if(P.sta <= 0 || P.exh){ if(!(P.staWarn > 0)){ P.staWarn = .8; floatText(P.x, P.y - 22, "Sem fôlego!", "#ffd27a"); tone(160, .12, "triangle", .03, -40); } return false; }
  P.sta = Math.max(0, P.sta - n * staCostK()); P.staT = STA.delay;
  if(P.sta <= 0){ P.exh = true; P.staT = .9; }
  return true;
}
function focusGain(n){ const P = G.P; staInit(P); const before = Math.floor(P.focus / FOCUS.orb); P.focus = Math.min(FOCUS.max, P.focus + n); const after = Math.floor(P.focus / FOCUS.orb); if(after > before){ tone(660 + after * 220, .12, "sine", .04, 200); G.fx.push({ k: "ring", x: P.x, y: P.y - 6, life: .25, max: .25, r: 10, col: "#ffd27a" }); } }
function focusOrbs(){ return Math.floor((G.P.focus || 0) / FOCUS.orb); }
function updateSouls(dt){
  const P = G.P; staInit(P);
  const M = staMax();
  if(P.staWarn > 0) P.staWarn -= dt;
  if(P.staT > 0) P.staT -= dt;
  else if(P.sta < M){ P.sta = Math.min(M, P.sta + STA.regen * (P.drinkT > 0 ? .5 : 1) * dt); if(P.exh && P.sta >= M * .3) P.exh = false; }
  if(P.sta > M) P.sta = M;
  // gole da cabaça: cura aos poucos enquanto bebe
  if(P.drinkT > 0){ P.drinkT -= dt; const s = stats(), k = Math.min(dt, Math.max(0, P.drinkT + dt)) / GOURD.time; P.hp = Math.min(s.maxHp, P.hp + P.drinkHeal * k);
    if(Math.random() < .5) G.parts.push({ x: P.x + rand(-6, 6), y: P.y + rand(-14, 2), vx: 0, vy: -rand(10, 24), life: .5, max: .5, col: "#9dff9a", sz: 1.3 }); }
  if(G.punch > 0) G.punch = Math.max(0, G.punch - dt * .9);
  // postura dos inimigos volta devagar
  for(const e of G.enemies){ if(!e.post || e.dead) continue; if(e.postT > 0) e.postT -= dt; else e.post = Math.max(0, e.post - 7 * dt); }
}
/* ---------- Postura ---------- */
let POST_NEXT = 0;
function postMaxOf(e){ return e.postMax || (e.postMax = e.boss ? 100 : e.champ ? 80 : 55); }
function postureOn(e){ return e.boss || e.elite || e.champ; }
function postureAdd(e, n){
  if(!n || !postureOn(e) || e.dead || e.stagT > 0) return;
  e.post = (e.post || 0) + n; e.postT = 2.4;
  if(e.post >= postMaxOf(e)) postureBreak(e);
}
function postureBreak(e){
  e.post = 0; e.postMax = Math.round(postMaxOf(e) * 1.15); e.stagT = e.boss ? 2.8 : 2.2;
  e.kx = 0; e.ky = 0; if(e.st && e.boss) e.stBefore = e.st;
  floatText(e.x, e.y - 34 * (e.sc || 1), "POSTURA QUEBRADA!", "#ffd27a", true);
  G.fx.push({ k: "ring", x: e.x, y: e.y, life: .45, max: .45, r: 30 * (e.sc || 1), col: "#ffd27a" });
  burst(e.x, e.y - 8, 30, "#ffd27a", 120); inkSplash(e.x, e.y - 8, 18);
  G.slowT = Math.max(G.slowT || 0, .3); G.punch = Math.max(G.punch || 0, .1); G.shake = Math.max(G.shake, 6);
  tone(220, .35, "sawtooth", .06, -120); tone(1100, .3, "triangle", .04, -500, .05); haptic("medium");
  achCount("postBreak");
  if(!G.story.postTip){ G.story.postTip = true; toast("🟡 Postura quebrada! O inimigo ficou atordoado e leva +60% de dano. Aproveite com o golpe pesado!"); }
}
/* atordoado: não age (a checagem roda antes da IA de todo inimigo e chefe) */
const _uesBase = updateEnemyStatus;
updateEnemyStatus = function(e, dt){
  if(e.stagT > 0){ e.stagT -= dt; e.mv = false; e.kx *= .8; e.ky *= .8;
    if(Math.random() < .3) G.parts.push({ x: e.x + rand(-8, 8) * (e.sc || 1), y: e.y - 20 * (e.sc || 1) + rand(-3, 3), vx: rand(-8, 8), vy: -rand(4, 10), life: .5, max: .5, col: "#ffe066", sz: 1.4 });
    if(e.stagT <= 0 && e.boss){ e.st = "chase"; e.timer = .6; }
    return true; }
  return _uesBase(e, dt);
};
const _hitBase = hitEnemy;
hitEnemy = function(e, mult, kx, ky, kp){
  if(e.stagT > 0) mult *= 1.6;
  const r = _hitBase(e, mult, kx, ky, kp);
  if(POST_NEXT){ const n = POST_NEXT; POST_NEXT = 0; postureAdd(e, n); }
  return r;
};
/* ---------- Golpe pesado (botão 💥 / R / botão direito do mouse) ---------- */
function heavyDown(){
  const P = G.P; if(G.mode !== "play" || P.chg || P.dash || P.drinkT > 0 || playerStunned()) return;
  staInit(P); if(P.sta < 8){ staSpend(99); return; }
  input.heavy = true; P.chg = { t: 0, last: G.t, ready: false, heavy: true }; tone(220, .4, "sawtooth", .02, 500);
}
function heavyUp(){ input.heavy = false; }
/* multiplicador do golpe pesado conforme as esferas de foco gastas */
function heavyMul(orbs){ return [.55, .85, 1.15, 1.45][orbs]; }
/* ---------- Cabaça ---------- */
const GOURD = { time: .55, base: 3, max: 8, heal: [.35, .45, .55, .65] };
const GOURD_UP = { n: [400, 900, 1800, 3200, 5000], h: [700, 2000, 4500] };
function gourd(){ const st = G.story; st.gourd = st.gourd || { max: GOURD.base, n: GOURD.base, lv: 0 }; return st.gourd; }
function gourdRefill(silent){ const g = gourd(); if(g.n < g.max){ g.n = g.max; if(!silent) toast(`🍶 Cabaça cheia (${g.max} goles).`); } }
function drinkGourd(){
  const P = G.P, g = gourd(), s = stats();
  if(G.mode !== "play" || P.drinkT > 0) return;
  if(g.n <= 0){ usePotion("hp"); return; }
  if(P.hp >= s.maxHp){ toast("Sua vida já está cheia."); return; }
  g.n--; P.drinkT = GOURD.time; P.drinkHeal = Math.round(s.maxHp * GOURD.heal[g.lv] + 10); P.chg = null; input.atk = false;
  SFX.heal(); tone(300, .2, "sine", .04, -80); haptic("light");
  if(!G.story.gourdTip){ G.story.gourdTip = true; toast("🍶 A cabaça enche de novo quando você descansa: Pedras Rúnicas, fogueiras, quarto da taverna ou com a Lia."); }
}
function openGourd(){ G.mode = "panel"; SFX.page(); renderGourd(); }
function renderGourd(){
  const g = gourd(), P = G.P, nUp = g.max - GOURD.base, cn = GOURD_UP.n[nUp], ch = GOURD_UP.h[g.lv];
  openPanel("gourd", `<div class="pbox" style="max-width:520px"><div class="phead"><span>🍶 Cabaça da Lia</span><span class="vbal">💰 ${P.gold}</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small">"Essa cabaça era da minha avó. Cada gole cura de verdade, mas ela só enche quando você descansa. Posso deixar ela maior... ou o remédio mais forte."</div>
    <div class="srow"><span style="font-size:24px">🍶</span><div class="nm"><b>Goles: ${g.max}</b><span class="small muted">${cn ? `Aumentar para ${g.max + 1} goles.` : "Tamanho máximo."}</span></div>${cn ? `<button class="btn mini" data-act="gup" data-k="n" ${P.gold < cn ? "disabled" : ""}>💰 ${cn}</button>` : `<span class="up small">Máximo ✓</span>`}</div>
    <div class="srow"><span style="font-size:24px">🌿</span><div class="nm"><b>Remédio nível ${g.lv + 1}: cura ${Math.round(GOURD.heal[g.lv] * 100)}% da vida</b><span class="small muted">${ch ? `Próximo nível: ${Math.round(GOURD.heal[g.lv + 1] * 100)}% por gole.` : "Remédio mais forte."}</span></div>${ch ? `<button class="btn mini" data-act="gup" data-k="h" ${P.gold < ch ? "disabled" : ""}>💰 ${ch}</button>` : `<span class="up small">Máximo ✓</span>`}</div></div>`);
}
$("panel").addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if(!el || el.dataset.act !== "gup") return;
  const g = gourd(), P = G.P;
  if(el.dataset.k === "n"){ const c = GOURD_UP.n[g.max - GOURD.base]; if(!c || P.gold < c) return; P.gold -= c; g.max++; g.n = g.max; }
  else { const c = GOURD_UP.h[g.lv]; if(!c || P.gold < c) return; P.gold -= c; g.lv++; }
  SFX.level(); achCount("gourdUp"); save(); renderGourd(); });
/* ---------- Visual ---------- */
function inkSplash(x, y, n){ for(let i = 0; i < n; i++){ const a = Math.random() * 6.28, s = rand(30, 110); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - 10, life: rand(.35, .7), max: .7, col: Math.random() < .7 ? "rgba(18,10,22,.9)" : "#f4e8d0", sz: rand(1.4, 3.2) }); } }
function impactFx(x, y, power){
  if(SET.eco) return;
  for(let i = 0; i < 4 + power * 3; i++){ const a = Math.random() * 6.28; G.parts.push({ x, y, vx: Math.cos(a) * rand(60, 140), vy: Math.sin(a) * rand(40, 100), life: .18, max: .18, col: "#fff6d0", sz: 1.1 }); }
  if(power >= 2){ inkSplash(x, y, 8 + power * 3); G.punch = Math.max(G.punch || 0, .035 * power); }
}
let vigCv = null, vigKey = "";
function drawCineVignette(){
  if(SET.eco || SET.cinema === false) return;
  const key = cv.width + "x" + cv.height;
  if(key !== vigKey){ vigKey = key; vigCv = document.createElement("canvas"); vigCv.width = 256; vigCv.height = 256; const x = vigCv.getContext("2d"), g = x.createRadialGradient(128, 128, 70, 128, 128, 182); g.addColorStop(0, "rgba(8,4,14,0)"); g.addColorStop(1, "rgba(8,4,14,.55)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  ctx.fillStyle = G.boss ? "rgba(14,6,18,.12)" : "rgba(14,8,20,.07)"; ctx.fillRect(0, 0, cv.width, cv.height);   // tom mais escuro e dramático
  const k = G.boss || G.punch > 0 ? 1 : .7;
  ctx.globalAlpha = k; ctx.imageSmoothingEnabled = true; ctx.drawImage(vigCv, 0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
}
/* barra de postura de elites e campeões (chefes usam a barra do topo) */
function drawPostureBars(){
  for(const e of G.enemies){ if(e.dead || e.boss || !e.post || !postureOn(e)) continue;
    const w = 18, x = e.x - w / 2, y = e.y - e.r - 18 * (e.sc || 1);
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x - .5, y - .5, w + 1, 2.5); ctx.fillStyle = "#ffd27a"; ctx.fillRect(x, y, w * Math.min(1, e.post / postMaxOf(e)), 1.5); }
}
/* desenho da cabaça na mão enquanto bebe */
function drawGourdSip(P, bob){
  if(!(P.drinkT > 0)) return; const f = P.flip ? -1 : 1, k = 1 - P.drinkT / GOURD.time, x = P.x + f * 3 * CHAR_K, y = P.y + bob - 8 * CHAR_K - Math.sin(Math.min(1, k * 2) * Math.PI / 2) * 3;
  ctx.save(); ctx.translate(x, y); ctx.rotate(f * (-.4 - k * .8));
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(0, 1.5, 3.2, 3.4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -2.6, 2.1, 2.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#c8902a"; ctx.beginPath(); ctx.ellipse(0, 1.5, 2.6, 2.8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -2.6, 1.5, 1.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#7a1f1f"; ctx.fillRect(-1.8, -.8, 3.6, .9); ctx.fillStyle = "#5a3618"; ctx.fillRect(-.5, -5.2, 1, 1.4);
  ctx.restore();
}
/* HUD: fôlego e esferas de foco */
let soulsHudT = 0;
function updateSoulsHud(){
  const P = G.P; if(!P) return; staInit(P);
  const M = staMax(), f = $("staFill"); if(f){ const w = (P.sta / M * 100).toFixed(1) + "%"; if(f.style.width !== w) f.style.width = w; f.parentNode.classList.toggle("exh", !!P.exh); }
  const o = focusOrbs(), part = (P.focus % FOCUS.orb) / FOCUS.orb, el = $("focusOrbs");
  if(el){ const key = o + ":" + Math.round(part * 10); if(el.dataset.k !== key){ el.dataset.k = key; el.innerHTML = [0, 1, 2].map(i => `<i class="${i < o ? "on" : ""}" style="${i === o ? `--p:${Math.round(part * 100)}%` : ""}"></i>`).join(""); } }
  const g = gourd(), hc = $("hpCount"), lab = g.n > 0 ? String(g.n) : String(count("pocao") + count("pocao_g"));
  if(hc && hc.textContent !== lab) hc.textContent = lab;
  if(PC){ const q = $("hbQn"); if(q && q.textContent !== lab) q.textContent = lab; }
  const hb = $("btnHp"); if(hb){ const ic = g.n > 0 ? "🍶" : "❤️"; if(hb.firstChild && hb.firstChild.nodeType === 3 && hb.firstChild.textContent !== ic) hb.firstChild.textContent = ic; }
  if(G.boss){ const pb = $("bossPost"); if(pb) pb.style.width = Math.min(100, (G.boss.post || 0) / postMaxOf(G.boss) * 100) + "%"; }
}
