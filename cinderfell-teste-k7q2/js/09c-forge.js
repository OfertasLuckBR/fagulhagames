"use strict";
/* =========================================================
   ORBES, FERREIRO (+1 A +5) E MONUMENTO DOS ANTIGOS (ENCANTAMENTOS)
   ========================================================= */

/* ---------- Orbes: largados por monstros, elites e chefes ---------- */
function dropOrbs(e){
  const luck = 1 + stats().luck / 100;
  if(e.boss) return;                                    // chefes largam nos próprios eventos
  if(e.champ){ for(let i = 0; i < 2; i++) addDrop(e.x, e.y, "item", "orbe"); addDrop(e.x, e.y, "item", "orbe_chefe"); orbFx(e, true); return; }
  const ch = e.elite ? .45 : e.minion ? .015 : e.type === "lobo_alfa" ? .4 : .045;
  if(Math.random() < ch * luck){ addDrop(e.x, e.y, "item", "orbe"); orbFx(e, false); }
}
function orbFx(e, big){ burst(e.x, e.y - 6, big ? 26 : 12, big ? "#ff9a3c" : "#7df9ff", 70); tone(big ? 660 : 990, .25, "sine", .05, 300, 0, .5); }

/* ---------- Ferreiro Gorim ---------- */
const FORGE = { area: "vila", x: 3.6, y: 7.4, ax: 5.0, ay: 8.6 };
// custo por nível: [ouro base, material, qtd, orbes, orbes do chefe, chance de sucesso]
const UP_COST = [
  null,
  [40, "gosma", 3, 0, 0, 1],
  [80, "pele", 3, 0, 0, 1],
  [150, "presa", 3, 1, 0, .9],
  [250, "orelha", 3, 2, 0, .75],
  [400, "pele_sombria", 2, 2, 1, .6]
];
function canUpgrade(it){ return it && itemDef(it).slot !== "mochila" && (it.up || 0) < 5; }
function upCost(it){ const lv = (it.up || 0) + 1, c = UP_COST[lv]; return { lv, gold: Math.round(c[0] * (1 + it.l / 12)), mat: c[1], q: c[2], orb: c[3], borb: c[4], ch: c[5] }; }
let forgeSel = null;
function forgeList(){
  const out = [];
  for(const k of EQ_SLOTS) if(G.eq[k] && canUpgradeAny(G.eq[k])) out.push({ it: G.eq[k], where: "eq:" + k });
  const pd = activePet(); if(pd && pd.armor) out.push({ it: pd.armor, where: "pet" });
  G.inv.forEach((s, i) => { if(s.eq && canUpgradeAny(s.eq)) out.push({ it: s.eq, where: "inv:" + i }); });
  return out;
}
function canUpgradeAny(it){ return it && itemDef(it).slot !== "mochila"; }
function openForge(){
  G.mode = "panel"; forgeSel = null; SFX.click(); renderForge();
}
function renderForge(){
  const P = G.P, list = forgeList();
  const cells = list.map((o, i) => `<button class="cell ${rarCls(o.it)} ${forgeSel === i ? "sel" : ""}" data-act="fsel" data-i="${i}"><img class="ic" src="${itemURL(o.it)}">${o.it.up ? `<em>+${o.it.up}</em>` : ""}${o.where.startsWith("eq") || o.where === "pet" ? `<b class="nw" style="background:#2e7a9a">E</b>` : ""}</button>`).join("");
  let det = `<div class="muted">Escolha um equipamento. Itens com <b>E</b> estão equipados.</div>`;
  const o = list[forgeSel];
  if(o){
    const it = o.it;
    if((it.up || 0) >= 5) det = `${eqHeader(it)}<div class="up">Este item já está no máximo (+5)!</div>`;
    else {
      const c = upCost(it), nx = Object.assign({}, it, { up: c.lv });
      const ok = P.gold >= c.gold && count(c.mat) >= c.q && count("orbe") >= c.orb && count("orbe_chefe") >= c.borb;
      const need = (have, n, label) => `<span class="${have >= n ? "up" : "down"}">${label}: ${have}/${n}</span>`;
      det = `${eqHeader(it)}<div class="lines">${itemLines(it).join("<br>")}</div>
        <div class="cmp"><b>Melhorar para +${c.lv}:</b> ${diffLines(nx, it).join(" ") || '<span class="muted">pequeno ganho</span>'}</div>
        <div class="small">Custo: ${need(P.gold, c.gold, "💰 Ouro")} · ${need(count(c.mat), c.q, ITEMS[c.mat].n)}${c.orb ? " · " + need(count("orbe"), c.orb, "Orbe de Essência") : ""}${c.borb ? " · " + need(count("orbe_chefe"), c.borb, "Orbe do Chefe") : ""}</div>
        <div class="small">Chance de sucesso: <b class="${c.ch < 1 ? "down" : "up"}">${Math.round(c.ch * 100)}%</b>${c.ch < 1 ? " · se falhar, os materiais são perdidos (o item não quebra)" : ""}</div>
        <button class="btn" data-act="fup" ${ok ? "" : "disabled"}>🔨 Melhorar</button>`;
    }
  }
  openPanel("forge", `<div class="pbox">
    <div class="phead"><span>⚒️ Forja do Gorim</span><span style="color:#ffe066">💰 ${P.gold}</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small" style="margin-bottom:6px">Cada melhoria (+1 a +5) aumenta ataque, defesa e vida do item em 10% (+1). Do +3 em diante é preciso Orbes de Essência, e o +5 pede um Orbe do Chefe.</div>
    <div class="grid">${cells || '<span class="muted">Nenhum equipamento para melhorar.</span>'}</div><div class="detail">${det}</div></div>`);
  G.mode = "panel";
}
function doUpgrade(){
  const o = forgeList()[forgeSel]; if(!o) return;
  const it = o.it, c = upCost(it), P = G.P;
  if(P.gold < c.gold || count(c.mat) < c.q || count("orbe") < c.orb || count("orbe_chefe") < c.borb){ SFX.deny(); return; }
  P.gold -= c.gold; removeItem(c.mat, c.q); if(c.orb) removeItem("orbe", c.orb); if(c.borb) removeItem("orbe_chefe", c.borb);
  for(let i = 0; i < 3; i++) tone(1800 + i * 120, .06, "square", .04, -800, i * .12);
  if(Math.random() < c.ch){
    it.up = c.lv; SFX.level(); toast(`🔨 Sucesso! ${itemName(it)}`); refreshHeroSprite();
    G.fx.push({ k: "ring", x: P.x, y: P.y, life: .6, max: .6, r: 30, col: "#ffb52e" }); burst(P.x, P.y - 6, 24, "#ffb52e", 80);
  } else { SFX.deny(); toast("💥 A peça resistiu ao martelo... Os materiais foram perdidos, mas o item está intacto."); }
  save(); renderForge();
}
function drawForge(){
  const x = FORGE.x * TS, y = FORGE.y * TS, t = G.t, on = !G.npcs.find(n => n.id === "gorim" && n.hidden);
  shadow(x, y + 6, 12);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 13, y - 14, 26, 21);
  ctx.fillStyle = "#7d7a73"; ctx.fillRect(x - 12, y - 13, 24, 19); ctx.fillStyle = "#9a968e"; ctx.fillRect(x - 12, y - 13, 24, 3);
  for(let i = 0; i < 4; i++) ctx.fillRect(x - 12 + i * 7, y - 6 + (i % 2) * 5, 5, 1);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 6, y - 4, 12, 9);
  const f = on ? .6 + Math.sin(t * 14) * .2 + Math.sin(t * 9) * .2 : .2;
  ctx.fillStyle = `rgba(255,120,30,${f})`; ctx.fillRect(x - 5, y - 2, 10, 7); ctx.fillStyle = `rgba(255,230,120,${f})`; ctx.fillRect(x - 3, y + 1, 6, 3);
  ctx.fillStyle = "#4d515c"; ctx.fillRect(x - 4, y - 22, 8, 9); ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 5, y - 23, 10, 2);
  if(on && Math.random() < .3) G.parts.push({ x: x + rand(-2, 2), y: y - 24, vx: rand(-4, 4), vy: -16, life: 1, max: 1, col: "rgba(120,110,110,.6)", sz: 2 });
  if(on && Math.random() < .15) G.parts.push({ x: x + rand(-4, 4), y: y, vx: rand(-15, 15), vy: rand(-30, -10), life: .4, max: .4, col: "#ffd27a", sz: 1 });
  // bigorna
  const ax = FORGE.ax * TS, ay = FORGE.ay * TS;
  shadow(ax, ay + 3, 6);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(ax - 7, ay - 7, 14, 5); ctx.fillRect(ax - 3, ay - 3, 6, 6);
  ctx.fillStyle = "#5c6470"; ctx.fillRect(ax - 6, ay - 6, 12, 3); ctx.fillRect(ax - 2, ay - 3, 4, 5); ctx.fillStyle = "#8a8f99"; ctx.fillRect(ax - 6, ay - 6, 12, 1);
}
function forgeBlockers(){ return [{ x: FORGE.x * TS, y: FORGE.y * TS - 2, r: 12 }, { x: FORGE.ax * TS, y: FORGE.ay * TS - 3, r: 6 }]; }
function nearForge(){ return G.area.id === FORGE.area && Math.hypot(G.P.x - FORGE.ax * TS, G.P.y - FORGE.ay * TS) < 22; }

/* ---------- Monumento dos Antigos (encantamento da arma da classe) ---------- */
const MONUMENT = { area: "campos", x: 34.5, y: 21.4 };
const ENCH_EL = {
  fogo: { n: "Fogo", ic: "🔥", col: "#ff7a2e", rgb: "255,122,46", d: "Chance de incendiar: o inimigo queima por 3 s." },
  gelo: { n: "Gelo", ic: "❄️", col: "#9ad8ff", rgb: "154,216,255", d: "Chance de deixar lento; no nível III, às vezes congela." },
  raio: { n: "Raio", ic: "⚡", col: "#ffe066", rgb: "255,224,102", d: "Chance de um raio saltar para outro inimigo próximo." }
};
const ENCH_WPN = { guerreiro: "Lâmina", arqueiro: "Flechas", mago: "Magia" };
// requisitos: [nível, orbes de essência, orbes do chefe]
const ENCH_TIER = [null, [5, 4, 0], [9, 8, 1], [13, 12, 2]];
const AWAKE_REQ = [5, 3];
function ench(){ return G.story && G.story.ench ? G.story.ench : null; }
function enchName(){ const E = ench(); if(!E || !E.t) return null; const el = ENCH_EL[E.el]; return `${ENCH_WPN[G.P.cls]} ${el.n === "Fogo" ? "Flamejante" : el.n === "Gelo" ? "Glacial" : "Trovejante"} ${["", "I", "II", "III"][E.t]}`; }
function openMonument(){
  G.mode = "panel"; SFX.magic(); renderMonument();
}
function renderMonument(sel){
  const P = G.P, st = G.story, E = ench(), awake = !!(st.mon && st.mon.awake);
  const req = (ok, txt) => `<div class="small">${ok ? "✅" : "❌"} ${txt}</div>`;
  let body;
  if(!awake){
    body = `<div class="qcard"><h4>🗿 O monumento está adormecido</h4><div class="small">Runas apagadas cobrem a pedra. Uma inscrição diz: <i>"Só desperto para quem provou sua força e traz a essência dos monstros."</i></div>
      ${req(P.lvl >= AWAKE_REQ[0], `Nível ${AWAKE_REQ[0]} (você: ${P.lvl})`)}${req(count("orbe") >= AWAKE_REQ[1], `${AWAKE_REQ[1]} Orbes de Essência (tem ${count("orbe")})`)}
      <div class="muted small">💡 Orbes de Essência caem de monstros (raro), de elites (comum) e de chefes. Orbes do Chefe caem de chefes e campeões.</div>
      <button class="btn" data-act="mawake" ${P.lvl >= AWAKE_REQ[0] && count("orbe") >= AWAKE_REQ[1] ? "" : "disabled"}>✨ Despertar o monumento</button></div>`;
  } else {
    const t = E ? E.t : 0, nx = ENCH_TIER[t + 1], el = (E && E.el) || sel;
    const cur = E && E.t ? `<div class="qcard"><h4 style="color:${ENCH_EL[E.el].col}">${ENCH_EL[E.el].ic} ${enchName()}</h4><div class="small">+${t * 10}% de dano em todos os ataques e habilidades. ${ENCH_EL[E.el].d} Chance: ${enchChance(t)}%.</div></div>` : "";
    let next = `<div class="qcard"><h4>👑 Encantamento máximo deste monumento!</h4><div class="muted small">Monumentos mais poderosos aguardam nos próximos capítulos.</div></div>`;
    if(nx){
      const ok = P.lvl >= nx[0] && count("orbe") >= nx[1] && count("orbe_chefe") >= nx[2] && el;
      next = `<div class="qcard"><h4>✨ Encantamento ${["", "I", "II", "III"][t + 1]} da ${ENCH_WPN[P.cls]}</h4>
        ${!E || !E.t ? `<div class="small">Escolha o elemento (dá para trocar depois por 3 Orbes de Essência):</div><div class="row-btns">${Object.keys(ENCH_EL).map(k => `<button class="btn ${el === k ? "" : "alt"} mini" data-act="mel" data-el="${k}">${ENCH_EL[k].ic} ${ENCH_EL[k].n}</button>`).join("")}</div>${el ? `<div class="small muted">${ENCH_EL[el].d}</div>` : ""}` : ""}
        <div class="small">Efeito: +${(t + 1) * 10}% de dano e ${enchChance(t + 1)}% de chance do efeito do elemento.</div>
        ${req(P.lvl >= nx[0], `Nível ${nx[0]} (você: ${P.lvl})`)}${req(count("orbe") >= nx[1], `${nx[1]} Orbes de Essência (tem ${count("orbe")})`)}${nx[2] ? req(count("orbe_chefe") >= nx[2], `${nx[2]} Orbe${nx[2] > 1 ? "s" : ""} do Chefe (tem ${count("orbe_chefe")})`) : ""}
        <button class="btn" data-act="mench" data-el="${el || ""}" ${ok ? "" : "disabled"}>✨ Encantar</button></div>`;
    }
    const swap = E && E.t ? `<div class="qcard"><h4>🔄 Trocar elemento</h4><div class="row-btns">${Object.keys(ENCH_EL).filter(k => k !== E.el).map(k => `<button class="btn alt mini" data-act="mswap" data-el="${k}" ${count("orbe") >= 3 ? "" : "disabled"}>${ENCH_EL[k].ic} ${ENCH_EL[k].n} (3 orbes)</button>`).join("")}</div></div>` : "";
    body = cur + next + swap;
  }
  openPanel("monument", `<div class="pbox" style="max-width:560px">
    <div class="phead"><span>🗿 Monumento dos Antigos</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small" style="margin-bottom:6px">Fortalece a ${ENCH_WPN[P.cls].toLowerCase()} ${P.sex === "f" ? "da" : "do"} ${clsName(P.cls, P.sex)}: o encantamento fica no herói, então vale para qualquer arma que você usar.</div>${body}</div>`);
  G.mode = "panel";
}
let monSel = null;
function enchChance(t){ return [0, 15, 22, 30][t]; }
function monAction(act, el){
  const P = G.P, st = G.story;
  if(act === "mawake"){
    if(P.lvl < AWAKE_REQ[0] || count("orbe") < AWAKE_REQ[1]) return SFX.deny();
    removeItem("orbe", AWAKE_REQ[1]); st.mon = { awake: true }; SFX.boss(); G.shake = 6;
    const x = MONUMENT.x * TS, y = MONUMENT.y * TS; burst(x, y - 14, 50, "#7df9ff", 120); G.fx.push({ k: "ring", x, y, life: 1, max: 1, r: 60, col: "#7df9ff" });
    toast("🗿 O Monumento dos Antigos despertou! As runas brilham."); save(); return renderMonument();
  }
  if(act === "mel"){ monSel = el; SFX.click(); return renderMonument(el); }
  if(act === "mench"){
    const E = ench(), t = E ? E.t : 0, nx = ENCH_TIER[t + 1], e2 = (E && E.el) || el || monSel;
    if(!nx || !e2 || P.lvl < nx[0] || count("orbe") < nx[1] || count("orbe_chefe") < nx[2]) return SFX.deny();
    removeItem("orbe", nx[1]); if(nx[2]) removeItem("orbe_chefe", nx[2]);
    st.ench = { el: e2, t: t + 1 }; SFX.level(); G.shake = 5;
    burst(P.x, P.y - 6, 40, ENCH_EL[e2].col, 110); G.fx.push({ k: "ring", x: P.x, y: P.y, life: .8, max: .8, r: 45, col: ENCH_EL[e2].col });
    toast(`✨ ${enchName()}! Sua ${ENCH_WPN[P.cls].toLowerCase()} brilha com o poder do ${ENCH_EL[e2].n.toLowerCase()}.`); save(); return renderMonument();
  }
  if(act === "mswap"){
    const E = ench(); if(!E || count("orbe") < 3) return SFX.deny();
    removeItem("orbe", 3); E.el = el; SFX.magic(); toast(`🔄 Elemento trocado: ${enchName()}`); save(); return renderMonument();
  }
}
// Efeito ao acertar (chamado em hitEnemy)
let chainLock = false;
function enchOnHit(e){
  const E = ench(); if(!E || !E.t || e.dead || e.d.dummy) return;
  if(Math.random() * 100 >= enchChance(E.t)) return;
  const atk = stats().atk;
  if(E.el === "fogo"){ burnE(e, 3, atk * .25 * E.t); }
  else if(E.el === "gelo"){ slowE(e, 2 + E.t * .5); if(E.t >= 3 && Math.random() < .35) freezeE(e, .8); burst(e.x, e.y - 4, 8, "#cdefff", 40); }
  else if(E.el === "raio" && !chainLock){
    let best = null, bd = 80; for(const o of G.enemies){ if(o === e || o.dead || o.d.dummy) continue; const d = dist(o, e); if(d < bd){ bd = d; best = o; } }
    if(best){ chainLock = true; G.fx.push({ k: "bolt", pts: [{ x: e.x, y: e.y - 6 }, { x: best.x, y: best.y - 6 }], life: .25, max: .25 }); tone(1400, .1, "square", .03, -900); hitEnemy(best, .5 + .1 * E.t, 0, 0, 20); chainLock = false; }
  }
}
function burnE(e, t, dps){ if(e.dead) return; e.brn = { t, dps: Math.max(1, dps), tick: .5 }; }
function enchMult(){ const E = ench(); return E && E.t ? 1 + .1 * E.t : 1; }
function enchParticles(){
  const E = ench(); if(!E || !E.t || G.mode !== "play") return;
  const P = G.P; if(Math.random() < .12 + E.t * .06) G.parts.push({ x: P.x + (P.flip ? -6 : 6) + rand(-2, 2), y: P.y - 6 + rand(-6, 2), vx: rand(-4, 4), vy: -12, life: .5, max: .5, col: ENCH_EL[E.el].col, sz: 1.2 });
}
function drawMonument(){
  const x = MONUMENT.x * TS, y = MONUMENT.y * TS, t = G.t, st = G.story, awake = !!(st.mon && st.mon.awake), E = ench(), tier = E ? E.t : 0;
  shadow(x, y + 4, 14);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 14, y - 2, 28, 7); ctx.fillStyle = "#6c7480"; ctx.fillRect(x - 13, y - 1, 26, 5); ctx.fillStyle = "#8a8f99"; ctx.fillRect(x - 13, y - 1, 26, 1);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 8, y - 34, 16, 33); ctx.fillRect(x - 6, y - 37, 12, 3); ctx.fillRect(x - 3, y - 39, 6, 2);
  ctx.fillStyle = "#7d8290"; ctx.fillRect(x - 7, y - 34, 14, 33); ctx.fillStyle = "#9aa0aa"; ctx.fillRect(x - 7, y - 34, 4, 33); ctx.fillStyle = "#5c6470"; ctx.fillRect(x + 4, y - 34, 3, 33);
  ctx.fillStyle = "#7d8290"; ctx.fillRect(x - 5, y - 37, 10, 3);
  ctx.fillStyle = "#3c7d3e"; ctx.fillRect(x - 7, y - 6, 3, 5); ctx.fillRect(x + 4, y - 12, 3, 4);
  const col = E && E.t ? ENCH_EL[E.el].rgb : "125,249,255";
  const g = awake ? .65 + Math.sin(t * 2.5) * .3 : .18;
  ctx.fillStyle = `rgba(${col},${g})`;
  ctx.fillRect(x - 1, y - 31, 2, 5); ctx.fillRect(x - 3, y - 28, 6, 1);
  for(let i = 0; i < 3; i++){ const on = i < tier; ctx.fillStyle = on ? `rgba(${col},${.8 + Math.sin(t * 4 + i) * .2})` : `rgba(${col},${awake ? .25 : .1})`; ctx.fillRect(x - 2, y - 22 + i * 6, 4, 4); }
  if(awake && Math.random() < .2) G.parts.push({ x: x + rand(-6, 6), y: y - rand(5, 36), vx: 0, vy: -10, life: .8, max: .8, col: `rgb(${col})`, sz: 1 });
}
function nearMonument(){ return G.area.id === MONUMENT.area && Math.hypot(G.P.x - MONUMENT.x * TS, G.P.y - MONUMENT.y * TS) < 34; }
function monLight(light){ if(G.area.id !== MONUMENT.area) return; const st = G.story; if(!(st.mon && st.mon.awake)) return; const E = ench(); light(MONUMENT.x * TS, MONUMENT.y * TS - 20, 40, E && E.t ? ENCH_EL[E.el].rgb : "125,249,255", .35); }
// colisão dos objetos fixos (forja, bigorna, monumento)
function worldBlockers(){
  const out = [];
  if(G.area.id === FORGE.area) out.push(...forgeBlockers());
  if(G.area.id === MONUMENT.area) out.push({ x: MONUMENT.x * TS, y: MONUMENT.y * TS - 2, r: 12 });
  if(G.area.id === BOARD.area) out.push({ x: BOARD.x * TS, y: BOARD.y * TS, r: 7 });
  return out;
}
