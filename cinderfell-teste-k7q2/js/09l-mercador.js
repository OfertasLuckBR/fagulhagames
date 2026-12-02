"use strict";
/* =========================================================
   ZAREK, O MERCADOR VIAJANTE (v0.27)
   Aparece um dia sim, um dia não (horário de Brasília), das 10h às 22h,
   cada vez num lugar: Pedraverde, Campos do Leste ou Floresta Sombria.
   Vende por OURO: equipamentos bons para o seu nível e, com pouca chance,
   algo raro de verdade (lendário, único, peça de conjunto, Ovo de Dragão).
   O estoque é sorteado uma vez por visita e fica salvo.
   ========================================================= */
const MERC = { open: 10, close: 22, spots: [["vila", 7.5, 8.6, "Vila de Pedraverde (perto do poço)"], ["campos", 24.5, 20.6, "Campos do Leste"], ["floresta", 22.5, 22.6, "Floresta Sombria"]] };
const MERC_RARE = [   // chances de cada raridade especial por visita (mostradas no painel)
  { k: "leg", ch: .15, n: "Equipamento lendário" },
  { k: "set", ch: .08, n: "Peça de conjunto de chefe" },
  { k: "uq",  ch: .07, n: "Item único" },
  { k: "egg", ch: .04, n: "Ovo de Dragão" }
];
function mercDay(){ return Math.floor((Date.now() + BR_OFFSET * 3600e3) / 864e5); }
function mercState(){
  if(window.MERC_FORCE) return { on: true, day: mercDay(), spot: MERC.spots[0], left: 3 * 3600 };
  const d = brDate(), h = d.getUTCHours() + d.getUTCMinutes() / 60, day = mercDay(), visit = day % 2 === 0;
  const spot = MERC.spots[Math.floor(day / 2) % MERC.spots.length];
  if(visit && h >= MERC.open && h < MERC.close) return { on: true, day, spot, left: Math.round((MERC.close - h) * 3600) };
  // próxima visita
  let nd = visit && h < MERC.open ? day : day + (visit ? 2 : 1);
  const nextAt = nd * 864e5 - BR_OFFSET * 3600e3 + MERC.open * 3600e3;
  return { on: false, day, nextSpot: MERC.spots[Math.floor(nd / 2) % MERC.spots.length], inSec: Math.max(0, Math.round((nextAt - Date.now()) / 1000)) };
}
function mercPrice(it, k = 2.2){ return Math.max(50, Math.round(itemValue(it) * k / 10) * 10); }
function mercStock(){
  const st = G.story, s = mercState(); if(!s.on) return null;
  if(st.merc && st.merc.d === s.day) return st.merc;
  const P = G.P, L = P.lvl, items = [], lvG = 1 + L * .12;
  const eq = (it, k) => items.push({ eq: it, price: mercPrice(it, k) });
  const slots = ["cabeca", "corpo", "botas", "anel", "colar"].sort(() => Math.random() - .5).slice(0, 2);
  for(const sl of slots) eq(genItem({ slot: sl, cls: P.cls, lv: L + 1, minR: 2, maxR: 3, boost: 2 }));
  const used = new Set([...(st.wtUsed || []), WT_DEF[P.cls], curWT()]), novo = [...new Set(WT_POOL[P.cls])].filter(w => !used.has(w));
  eq(genItem({ slot: "arma", cls: P.cls, wt: novo.length ? pick(novo) : null, lv: L + 1, minR: 2, maxR: 3 }));
  if(!G.eq.mao || Math.random() < .5) eq(genItem({ slot: "mao", cls: P.cls, lv: L + 1, minR: 2, maxR: 3 }));
  items.push({ id: "pena_fenix", q: 1, price: Math.round(260 * lvG / 10) * 10 });
  items.push({ id: "orbe_chefe", q: 1, price: Math.round(320 * lvG / 10) * 10 });
  items.push({ id: "esquecimento", q: 1, price: 360 });
  const rares = [];
  for(const R of MERC_RARE) if(Math.random() < R.ch) rares.push(R.k);
  for(const k of rares){
    if(k === "leg"){ const it = genItem({ slot: pick(["arma", "mao", "cabeca", "corpo", "botas"]), cls: P.cls, r: 4, lv: L + 1 }); items.unshift({ eq: it, price: mercPrice(it, 3.2), rare: true }); }
    if(k === "set"){ const it = genSetItem(pick(Object.keys(SETS)), Math.max(14, L)); items.unshift({ eq: it, price: mercPrice(it, 3.5), rare: true }); }
    if(k === "uq"){ const pool = Object.keys(UNIQ).filter(q => !UNIQ[q].quest && !UNIQ[q].excl && !UNIQ[q].cursed); const it = genItem({ uq: pick(pool), lv: L }); items.unshift({ eq: it, price: Math.max(1500, mercPrice(it, 2.5)), rare: true }); }
    if(k === "egg" && !(G.pets || []).some(p => p.type === "dragao") && !count("ovo_dragao")) items.unshift({ id: "ovo_dragao", q: 1, price: Math.round(2500 * (1 + L * .05) / 10) * 10, rare: true });
  }
  st.merc = { d: s.day, items, sold: {}, rare: rares.length > 0 };
  save(); return st.merc;
}
let mercT = 0;
function updateMerc(dt){
  if(!G.story || !G.P || G.mode !== "play") return;
  mercT -= dt; if(mercT > 0) return; mercT = 1;
  const s = mercState(), st = G.story;
  if(s.on && st.mercSeen !== s.day && !tutOn() && G.P.lvl >= 3){
    st.mercSeen = s.day; const M = mercStock();
    toast(`🧳 Zarek, o Mercador Viajante, chegou! Hoje ele está em: ${s.spot[3]} (até as ${MERC.close}h).${M && M.rare ? " Dizem que ele trouxe algo raro..." : ""}`);
    SFX.coin();
  }
}
function mercHere(){ const s = mercState(); return s.on && G.area && G.area.id === s.spot[0] ? s : null; }
function mercObjs(){
  const s = mercHere(); if(!s || G.P.lvl < 3) return [];
  const [aid, x, y] = s.spot;
  return [{ area: aid, x, y, ic: "🧳", label: "Mercador", can: () => true, act: openMerc, draw: () => drawMerc(x * TS, y * TS) }];
}
function drawMerc(x, y){
  const px = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, c, w, h); }, t = G.t;
  // carroça coberta
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x + 16, y + 4, 18, 4, 0, 0, 7); ctx.fill();
  px(x + 2.5, y - 11.5, 27, 12, "#1a1424"); px(x + 3, y - 11, 26, 11, "#8a5a2b"); px(x + 3, y - 11, 26, 2, "#b07a42");
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x + 16, y - 11, 14, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#6a2a5a"; ctx.beginPath(); ctx.ellipse(x + 16, y - 11, 13, 9, 0, Math.PI, 0); ctx.fill();
  for(let i = 0; i < 4; i++) px(x + 6 + i * 6, y - 19 + Math.abs(i - 1.5) * 1.5, 2, 8 - Math.abs(i - 1.5) * 1.5, "#8a4a7a");
  for(const wx of [8, 24]){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(x + wx, y + 1, 4.2, 0, 7); ctx.fill(); ctx.fillStyle = "#6b4426"; ctx.beginPath(); ctx.arc(x + wx, y + 1, 3.4, 0, 7); ctx.fill(); px(x + wx - .5, y - 2.5, 1, 7, "#3a2010"); px(x + wx - 3.5, y + .5, 7, 1, "#3a2010"); }
  const cols = ["#ffe066", "#7df9ff", "#ff6b8a", "#7cff9a"]; for(let i = 0; i < 4; i++) px(x + 7 + i * 5, y - 7, 3, 3, cols[i]);
  // lanterna
  const k = .6 + Math.sin(t * 4) * .2; px(x + 29, y - 18, 1, 6, "#3a2010"); px(x + 28, y - 13, 3, 3, `rgba(255,220,120,${k})`);
  // Zarek
  drawSpr("zarek", x - 4, y + 4, false, false, CHAR_K, 1, Math.floor(t * 2) % 3 === 0 ? 0 : 0);
  const M = G.story.merc; if(M && M.rare && M.d === mercDay()) drawSparkle(x + 16, y - 24, "#ffb52e");
}
function mercDots(dot, u){ const s = mercHere(); if(s) dot(s.spot[1] * TS, s.spot[2] * TS, 2 * u, "#d07ae0"); }

/* ---------- Painel ---------- */
function openMerc(){ const M = mercStock(); if(!M){ toast("O Mercador já foi embora."); return; } G.mode = "panel"; SFX.page(); renderMerc(); }
function mercItemRow(e, i, M){
  const sold = M.sold[i], P = G.P;
  let ic, nm, sub = "";
  if(e.eq){ const R = RAR[e.eq.r]; ic = `<img class="ic" src="${itemURL(e.eq)}" style="width:28px;height:28px">`; nm = `<b style="color:${R.col}">${R.sym} ${esc(itemName(e.eq))}</b>`; sub = `${R.n} · Nv ${e.eq.l} · ${SLOT_NAMES[itemSlot(e.eq)]}<br>${itemLines(e.eq).slice(0, 3).join(" · ")}`; }
  else { const D = ITEMS[e.id]; ic = `<span style="font-size:22px">${e.id === "ovo_dragao" ? "🥚" : e.id === "pena_fenix" ? "🪶" : e.id === "orbe_chefe" ? "💠" : "📜"}</span>`; nm = `<b>${D.n}</b>`; sub = D.d; }
  return `<div class="srow ${e.rare ? "mrare" : ""}">${ic}<div class="nm">${e.rare ? `<span class="vtag">RARO</span> ` : ""}${nm}<span class="small muted">${sub}</span></div>${sold ? `<span class="muted small">Vendido</span>` : `<button class="btn mini" data-act="mbuy" data-i="${i}" ${P.gold < e.price ? "disabled" : ""}>💰 ${e.price}</button>`}</div>`;
}
function renderMerc(){
  const M = mercStock(), s = mercState(); if(!M){ closePanel(); return; }
  const lines = ["Ah, um rosto conhecido! Zarek, ao seu dispor. Coisas de longe, preços justos... quase justos.", "Hoje a carroça está cheia. Olhe com calma, mas não muito: daqui a pouco eu sigo viagem.", "Cada estrada me dá uma coisa diferente. Às vezes, algo que ninguém mais vende."];
  openPanel("merc", `<div class="pbox" style="max-width:600px"><div class="phead"><span>🧳 Zarek, o Mercador Viajante</span><span class="vbal">💰 ${G.P.gold}</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small">"${lines[M.d % lines.length]}"</div>
    <div class="small" style="margin:4px 0 6px">⏰ Vai embora em ${fmtMMSS(s.left || 0)}. Volta daqui a 2 dias, em outro lugar.</div>
    ${M.items.map((e, i) => mercItemRow(e, i, M)).join("")}
    <div class="muted small" style="margin-top:6px">Chance de cada visita trazer algo raro: ${MERC_RARE.map(R => `${R.n} ${Math.round(R.ch * 100)}%`).join(" · ")}.</div></div>`);
}
function mercBuy(i){
  const M = mercStock(), e = M && M.items[i]; if(!e || M.sold[i]) return;
  if(G.P.gold < e.price){ SFX.deny(); toast("💰 Ouro insuficiente."); return; }
  if(e.eq){ if(!addEquip(e.eq)){ bagFull(); return; } }
  else { if(addItem(e.id, e.q) > 0){ bagFull(); return; } }
  G.P.gold -= e.price; M.sold[i] = true; SFX.coin();
  if(e.rare){ SFX.level(); achCount("mercRare"); }
  achCount("mercBuy"); toast(`🧳 Comprado: ${e.eq ? itemName(e.eq) : ITEMS[e.id].n}`); save(); renderMerc();
}
$("panel").addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if(el && el.dataset.act === "mbuy") mercBuy(+el.dataset.i); });
