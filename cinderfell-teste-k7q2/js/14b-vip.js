"use strict";
/* =========================================================
   LOJA VIP: BRASAS 🔥 (moeda premium), PACOTES DE OURO,
   VISUAIS, PASSE VIP E CONVENIÊNCIAS
   Pagamento real: Google Play Billing (ligado na Fase 4).
   Até lá, as compras com dinheiro funcionam em MODO DE TESTE.
   ========================================================= */

// Troque para false quando o Google Play Billing estiver ligado (Fase 4)
const BILLING_TEST_MODE = true;

/* Produtos vendidos com dinheiro real (os IDs serão cadastrados no Play Console) */
const VIP_PACKS = [
  { id: "brasas_100",  n: "Punhado de Brasas",   b: 100,  bonus: 0,  price: "R$ 4,90" },
  { id: "brasas_550",  n: "Saco de Brasas",      b: 500,  bonus: 50, price: "R$ 22,90" },
  { id: "brasas_1200", n: "Baú de Brasas",       b: 1000, bonus: 200, price: "R$ 44,90", tag: "Popular" },
  { id: "brasas_2600", n: "Fornalha de Brasas",  b: 2000, bonus: 600, price: "R$ 89,90", tag: "Melhor valor" }
];
const VIP_PASS = { id: "passe_vip_30", n: "Passe VIP (30 dias)", price: "R$ 14,90", days: 30, daily: 30, xp: .2, gold: .2 };

/* Ouro: o pacote cresce com o nível, para continuar útil */
const GOLD_PACKS = [{ id: "g1", b: 40, base: 400 }, { id: "g2", b: 100, base: 1100, tag: "+10%" }, { id: "g3", b: 220, base: 2600, tag: "+18%" }];
function goldPackAmount(p){ return Math.round(p.base * (1 + G.P.lvl * .12) / 10) * 10; }

/* Visuais (não mudam a força) */
const SKINS = {
  real:   { n: "Armadura Real",  ic: "👑", b: 300, cols: ["#e8c25a", "#f4f4f4"], d: "Ouro e branco, digna de um rei." },
  sombra: { n: "Manto da Sombra", ic: "🌑", b: 300, cols: ["#2a2238", "#8a50d0"], d: "Preto e roxo, como os servos de Malgrath." },
  brasa:  { n: "Veste da Brasa", ic: "🔥", b: 350, cols: ["#c0392b", "#ff9a3c"], d: "Vermelho e laranja vivo. A cara do CinderFell." },
  gelo:   { n: "Gelo Eterno",    ic: "❄️", b: 350, cols: ["#9ad8ff", "#f4f4f4"], d: "Azul glacial com detalhes prateados." }
};
const AURAS = {
  brasas:  { n: "Aura de Brasas", ic: "🔥", b: 250, col: "#ff9a3c", cols: ["#ff9a3c", "#ffe066", "#ff5a2a"], d: "Fagulhas sobem ao seu redor." },
  arcana:  { n: "Aura Arcana",    ic: "🔮", b: 250, col: "#c9a0ff", cols: ["#c9a0ff", "#7df9ff"], d: "Runas violetas giram aos seus pés." },
  dourada: { n: "Aura Dourada",   ic: "✨", b: 400, col: "#ffe066", cols: ["#ffe066", "#ffffff"], d: "Brilho de herói lendário." }
};
const PET_SKINS = {
  chama:     { n: "Pet em Chamas",  ic: "🔥", b: 200, filter: "sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.05)", d: "Deixa qualquer pet com cores de fogo." },
  espectral: { n: "Pet Espectral",  ic: "👻", b: 200, filter: "grayscale(1) brightness(1.5) sepia(.3) hue-rotate(150deg)", d: "Um pet fantasmagórico, azulado." },
  dourado:   { n: "Pet Dourado",    ic: "🌟", b: 300, filter: "sepia(1) saturate(3) hue-rotate(5deg) brightness(1.25)", d: "Seu pet reluz como ouro." }
};
/* Conveniências */
const CONV = [
  { id: "bolsa_vip", n: "Bolsa VIP (+8 espaços)", ic: "🎒", b: 150, once: true, d: "Aumenta a mochila em 8 espaços para sempre, em qualquer bolsa." },
  { id: "fenix5",    n: "5 Penas da Fênix",       ic: "🪶", b: 80, d: "Ao cair em batalha, uma pena é usada e você renasce na hora com metade da vida." },
  { id: "pocoes",    n: "Kit de Aventura",        ic: "🧪", b: 40, d: "10 Poções de Vida Grandes e 5 Éteres de Mana." }
];

/* As Brasas e os itens VIP são da CONTA (valem para todos os espaços de save), não de um herói só */
const VIP_KEY = "eldoria_vip";
let VIPD = null;
function vip(){
  if(!VIPD) VIPD = Object.assign({ brasas: 0, own: {}, skin: null, aura: null, pskin: null, pass: 0, claim: null, slots: 0 }, store.get(VIP_KEY, {}));
  const st = G.story;
  if(st && st.vip){   // migração da v0.14.0 (VIP ficava dentro do save)
    const o = st.vip; VIPD.brasas += o.brasas || 0; Object.assign(VIPD.own, o.own || {}); VIPD.pass = Math.max(VIPD.pass, o.pass || 0); VIPD.slots = Math.max(VIPD.slots, o.slots || 0);
    for(const k of ["skin", "aura", "pskin"]) if(!VIPD[k] && o[k]) VIPD[k] = o[k];
    delete st.vip; saveVip();
  }
  return VIPD;
}
function saveVip(){ if(VIPD){ VIPD.at = Date.now(); store.set(VIP_KEY, VIPD); } }
function vipOwnedOrNull(){ return VIPD || (store.get(VIP_KEY, null) ? vip() : null); }
function brasas(){ return vip().brasas; }
function addBrasas(n, why){
  if(!n) return; vip().brasas += n; saveVip();
  if(G.P) floatText(G.P.x, G.P.y - 34, `+${n} 🔥`, "#ff9a3c", true);
  if(why) toast(`🔥 +${n} Brasas: ${why}`);
}
/* No app instalado (APK/AAB), o modo de teste NÃO simula compras: os botões pagos
   mostram "Em breve" até o Google Play Billing ser ligado. A simulação só roda no navegador. */
function isNativeApp(){ try{ return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }catch(e){ return false; } }
function payOff(){ return BILLING_TEST_MODE && isNativeApp(); }
function priceLabel(p){ return payOff() ? "Em breve" : p.price; }

function passOn(){ return vip().pass > Date.now(); }
function passDays(){ return Math.max(0, Math.ceil((vip().pass - Date.now()) / 86400000)); }
function vipXpMult(){ return passOn() ? 1 + VIP_PASS.xp : 1; }
function vipGoldMult(){ return passOn() ? 1 + VIP_PASS.gold : 1; }

/* ---------- Pagamento ---------- */
let vipPending = null;
function realPurchase(prod, onOk){
  if(payOff()){ SFX.deny(); toast("💳 Compras com dinheiro chegam em breve. Ganhe Brasas jogando!"); return; }
  if(BILLING_TEST_MODE){ vipPending = { prod, onOk }; SFX.click(); return renderVip(); }
  // Fase 4: chamar o plugin do Google Play Billing aqui (ex.: cordova-plugin-purchase / RevenueCat)
  toast("Pagamento indisponível no momento.");
}
function spendBrasas(n){
  if(brasas() < n){ SFX.deny(); toast("🔥 Brasas insuficientes. Veja os pacotes na aba Brasas."); vipTab = "brasas"; renderVip(); return false; }
  vip().brasas -= n; SFX.coin(); return true;
}

/* ---------- Ganhar Brasas jogando (pouco, mas dá) ---------- */
function vipDailyLogin(){
  const v = vip(), k = dateKey();
  if(v.login === k) return;
  v.login = k; addBrasas(2, "presente diário por jogar");
}
function claimPass(){
  const v = vip(); if(!passOn() || v.claim === dateKey()) return;
  v.claim = dateKey(); addBrasas(VIP_PASS.daily, "Passe VIP do dia"); SFX.level(); save(); saveVip(); renderVip();
}

/* ---------- Painel ---------- */
let vipTab = "brasas";
function openVip(){
  if(G.mode !== "play") return;
  G.mode = "panel"; panelKind = "vip"; $("toast").classList.add("bot"); SFX.page(); renderVip();
}
function renderVip(){
  const v = vip(), P = G.P;
  const tabs = [["brasas", "🔥 Brasas"], ["ouro", "💰 Ouro"], ["visual", "🎨 Visual"], ["passe", "👑 Passe VIP"], ["conv", "🧰 Utilidades"]]
    .map(([k, l]) => `<button data-act="vtab" data-t="${k}" class="${vipTab === k ? "on" : ""}">${l}</button>`).join("");
  let body = "";
  if(vipTab === "brasas"){
    body = `<div class="muted small">Brasas são a moeda VIP. Também dá para ganhar algumas jogando: presente diário, conquistas, Torre dos Desafios, missões diárias, chefes e marcos do bestiário.</div>
      <div class="vgrid">${VIP_PACKS.map(p => `<div class="vcard">${p.tag ? `<span class="vtag">${p.tag}</span>` : ""}<div class="vic">🔥</div><b>${p.b + p.bonus}</b><span class="small">${p.n}${p.bonus ? `<br><span class="up">+${p.bonus} de bônus</span>` : ""}</span><button class="btn" data-act="vbuy" data-id="${p.id}">${priceLabel(p)}</button></div>`).join("")}</div>`;
  } else if(vipTab === "ouro"){
    body = `<div class="muted small">Troque Brasas por ouro para comprar os itens mais caros. O pacote cresce com o seu nível (Nv ${P.lvl}).</div>
      <div class="vgrid">${GOLD_PACKS.map(p => `<div class="vcard">${p.tag ? `<span class="vtag">${p.tag}</span>` : ""}<div class="vic">💰</div><b>${goldPackAmount(p)}</b><span class="small">de ouro</span><button class="btn" data-act="vgold" data-id="${p.id}" ${brasas() < p.b ? "disabled" : ""}>🔥 ${p.b}</button></div>`).join("")}</div>`;
  } else if(vipTab === "visual"){
    const row = (kind, id, o) => { const own = v.own[kind + ":" + id], on = v[kind] === id;
      return `<div class="srow"><span style="font-size:24px">${o.ic}</span><div class="nm"><b>${o.n}</b><span class="small muted">${o.d}</span></div>${own ? `<button class="btn ${on ? "" : "alt"} mini" data-act="vwear" data-k="${kind}" data-id="${id}">${on ? "Usando ✓" : "Usar"}</button>` : `<button class="btn mini" data-act="vown" data-k="${kind}" data-id="${id}" ${brasas() < o.b ? "disabled" : ""}>🔥 ${o.b}</button>`}</div>`; };
    body = `<div class="muted small">Só visual: não muda a força do herói.</div>
      <div class="sec">🛡️ Visual do herói</div>${Object.entries(SKINS).map(([id, o]) => row("skin", id, o)).join("")}${v.skin ? `<button class="btn alt mini" data-act="vwear" data-k="skin" data-id="">Voltar ao visual dos equipamentos</button>` : ""}
      <div class="sec">✨ Auras</div>${Object.entries(AURAS).filter(([id, o]) => !o.sea || v.own["aura:" + id]).map(([id, o]) => row("aura", id, o)).join("")}${v.aura ? `<button class="btn alt mini" data-act="vwear" data-k="aura" data-id="">Sem aura</button>` : ""}
      <div class="sec">🐾 Visual do pet</div>${Object.entries(PET_SKINS).map(([id, o]) => row("pskin", id, o)).join("")}${v.pskin ? `<button class="btn alt mini" data-act="vwear" data-k="pskin" data-id="">Pet normal</button>` : ""}${typeof cosVisualHtml === "function" ? cosVisualHtml() : ""}`;
  } else if(vipTab === "passe"){
    const on = passOn(), claimed = v.claim === dateKey();
    body = `<div class="qcard ${on ? "special" : ""}"><h4>👑 ${VIP_PASS.n}</h4>
      <div class="small">• <b>${VIP_PASS.daily} Brasas por dia</b> (resgate aqui) · • <b>+20% de XP</b> · • <b>+20% de ouro</b> dos monstros · • Quarto da taverna grátis · • Coroa VIP no seu nome</div>
      ${on ? `<div class="small up">Ativo: faltam ${passDays()} dia(s).</div>${claimed ? `<div class="muted small">Brasas de hoje já resgatadas. Volte amanhã!</div>` : `<button class="btn" data-act="vclaim">Resgatar ${VIP_PASS.daily} 🔥 de hoje</button>`}` : ""}
      <button class="btn ${on ? "alt" : ""}" data-act="vpass">${on ? "Renovar (+30 dias)" : "Assinar"} · ${priceLabel(VIP_PASS)}</button>
      <div class="muted small">Pagamento único de 30 dias, sem renovação automática.</div></div>`;
  } else {
    body = CONV.map(c => { const owned = c.once && v.slots >= 8; return `<div class="srow"><span style="font-size:24px">${c.ic}</span><div class="nm"><b>${c.n}</b><span class="small muted">${c.d}</span></div>${owned ? `<span class="up small">Comprado ✓</span>` : `<button class="btn mini" data-act="vconv" data-id="${c.id}" ${brasas() < c.b ? "disabled" : ""}>🔥 ${c.b}</button>`}</div>`; }).join("")
      + `<div class="muted small">Penas da Fênix na mochila: ${count("pena_fenix")}</div>`;
  }
  if(vipPending){ const p = vipPending.prod;
    body = `<div class="qcard special"><h4>🛒 Confirmar compra</h4><div><b>${p.n}</b> · ${p.price}</div>
      <div class="small muted">${BILLING_TEST_MODE ? "MODO DE TESTE: no app da Play Store esta compra será paga pelo Google Play. Aqui nada é cobrado." : ""}</div>
      <button class="btn" data-act="vok">${BILLING_TEST_MODE ? "Simular compra" : "Comprar"}</button> <button class="btn alt" data-act="vcancel">Cancelar</button></div>`; }
  $("panel").classList.remove("hidden");
  $("panel").innerHTML = `<div class="pbox vip">
    <div class="phead"><span>👑 Loja VIP</span><span class="vbal">🔥 ${brasas()}</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="tabs">${tabs}</div><div class="vbody">${body}</div>
    <div class="muted small vfoot">${payOff() ? "Compras com dinheiro chegam em breve. " : BILLING_TEST_MODE ? "⚠️ Modo de teste: nenhuma cobrança real. " : ""}Compras com dinheiro passam pelo Google Play. <button class="linkbtn" data-act="vrestore">Restaurar compras</button></div></div>`;
}
function vipAction(act, el){
  const v = vip(), id = el.dataset.id;
  switch(act){
    case "vtab": vipTab = el.dataset.t; SFX.click(); return renderVip();
    case "vbuy": { const p = VIP_PACKS.find(q => q.id === id); return realPurchase(p, () => addBrasas(p.b + p.bonus, p.n)); }
    case "vpass": return realPurchase(VIP_PASS, () => { v.pass = Math.max(Date.now(), v.pass) + VIP_PASS.days * 86400000; toast("👑 Passe VIP ativo! Resgate suas Brasas de hoje."); });
    case "vclaim": return claimPass();
    case "vok": { const p = vipPending; vipPending = null; if(p){ p.onOk(); SFX.level(); save(); saveVip(); } return renderVip(); }
    case "vcancel": vipPending = null; SFX.click(); return renderVip();
    case "vgold": { const p = GOLD_PACKS.find(q => q.id === id); if(!spendBrasas(p.b)) return; const g = goldPackAmount(p); G.P.gold += g; toast(`💰 +${g} de ouro!`); save(); saveVip(); return renderVip(); }
    case "vown": {
      const k = el.dataset.k, tbl = { skin: SKINS, aura: AURAS, pskin: PET_SKINS }[k], o = tbl[id];
      if(!spendBrasas(o.b)) return; v.own[k + ":" + id] = true; v[k] = id; applyVipLook(); SFX.level(); toast(`✨ ${o.n} desbloqueado!`); save(); saveVip(); return renderVip();
    }
    case "vwear": { v[el.dataset.k] = id || null; applyVipLook(); SFX.click(); save(); saveVip(); return renderVip(); }
    case "vconv": {
      const c = CONV.find(q => q.id === id); if(c.once && v.slots >= 8) return;
      if(c.id === "pocoes" && invFree() < 2){ toast("🎒 Mochila cheia."); return SFX.deny(); }
      if(c.id === "fenix5" && invFree() < 1 && !count("pena_fenix")){ toast("🎒 Mochila cheia."); return SFX.deny(); }
      if(!spendBrasas(c.b)) return;
      if(c.id === "bolsa_vip"){ v.slots = 8; toast("🎒 Mochila +8 espaços!"); }
      if(c.id === "fenix5") addItem("pena_fenix", 5);
      if(c.id === "pocoes"){ addItem("pocao_g", 10); addItem("eter", 5); }
      save(); saveVip(); return renderVip();
    }
    case "vrestore": toast(BILLING_TEST_MODE ? "Restaurar compras funciona no app da Play Store." : "Compras restauradas."); return;
  }
}
/* ---------- Aplicar visuais ---------- */
function applyVipLook(){ refreshHeroSprite(); }
function vipSkinCols(){ const v = vipOwnedOrNull(); return v && v.skin && SKINS[v.skin] ? SKINS[v.skin].cols : null; }
function petFilter(){ const v = vipOwnedOrNull(); return v && v.pskin && PET_SKINS[v.pskin] ? PET_SKINS[v.pskin].filter : null; }
function drawAura(){
  const v = vipOwnedOrNull(); if(!v || !v.aura || !AURAS[v.aura]) return;
  const A = AURAS[v.aura], P = G.P, t = G.t;
  ctx.strokeStyle = A.col; ctx.globalAlpha = .35 + Math.sin(t * 4) * .15; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(P.x, P.y + P.r, 9 + Math.sin(t * 3), 3.5, 0, 0, 7); ctx.stroke();
  if(v.aura === "arcana") for(let i = 0; i < 3; i++){ const a = t * 2 + i * 2.09; ctx.fillStyle = A.col; ctx.fillRect(P.x + Math.cos(a) * 9 - 1, P.y + P.r + Math.sin(a) * 3.5 - 1, 2, 2); }
  ctx.globalAlpha = 1;
  if(G.mode === "play" && Math.random() < (v.aura === "dourada" ? .5 : .35)) G.parts.push({ x: P.x + rand(-7, 7), y: P.y + rand(-4, 6), vx: rand(-4, 4), vy: v.aura === "arcana" ? -8 : -22, life: .6, max: .6, col: pick(A.cols), sz: 1.2 });
}
