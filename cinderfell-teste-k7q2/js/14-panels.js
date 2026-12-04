"use strict";
/* =========================================================
   PAINÉIS: MOCHILA (equipamento, itens, atributos) E LOJA
   ========================================================= */
let bagTab = "eq", bagSel = null, discardArm = null, bagOpen = false;
const SLOT_EMPTY = { arma: "⚔️", mao: "🛡️", cabeca: "⛑️", corpo: "🥋", botas: "🥾", anel1: "💍", anel2: "💍", colar: "📿", mochila: "🎒" };
const rarCls = it => "r" + it.r;
const esc = s => String(s).replace(/[<>&"]/g, "");

function statLine(id){
  const it = ITEMS[id], p = [];
  if(it.heal) p.push(`❤️ +${it.heal} vida`); if(it.mana) p.push(`💧 +${it.mana} mana`);
  return p.join(" · ");
}
function eqHeader(it){
  const D = itemDef(it), R = RAR[it.r], U = it.uq ? UNIQ[it.uq] : null;
  const cls = D.cls ? ` · ${CLASSES[D.cls].nome}` : "";
  const bad = !classCanUse(it) ? ` · <span class="down">Não serve para ${clsName(G.P.cls, G.P.sex)}</span>` : "";
  return `<h4 style="color:${R.col}">${R.sym} ${itemName(it)}</h4><div class="muted small">${R.n} · Nível ${it.l} · ${SLOT_NAMES[D.slot]}${cls}${U && U.cursed ? ' · <span class="down">Amaldiçoado</span>' : ""}${bad}</div>`;
}
function compareTarget(it){
  const sl = itemSlot(it);
  if(sl === "pet"){ const pd = activePet(); return pd ? pd.armor : null; }
  if(sl === "anel"){ if(!G.eq.anel1) return null; if(!G.eq.anel2) return null; return itemValue(G.eq.anel1) <= itemValue(G.eq.anel2) ? G.eq.anel1 : G.eq.anel2; }
  return G.eq[sl] || null;
}

function openBag(){
  if(G.mode !== "play") return;
  G.mode = "panel"; panelKind = null; bagOpen = true; bagSel = null; discardArm = null;
  bagTab = G.P.pts > 0 ? "attr" : (bagTab || "eq");
  renderBag(); $("panel").classList.remove("hidden"); $("toast").classList.add("bot"); SFX.click(); tutEvent("bag");
}
function closePanel(){
  $("toast").classList.remove("bot"); panelKind = null; $("panel").classList.add("hidden"); $("panel").innerHTML = "";
  if(bagOpen && bagTab === "inv") for(const s of G.inv) if(s.eq) s.eq.nw = false;
  const wasBag = bagOpen; bagOpen = false; G.mode = "play"; input.atk = false; save(); if(wasBag) tutEvent("bagclose");
}

function renderBag(){
  const P = G.P, s = stats(), C = CLASSES[P.cls];
  const newCount = G.inv.filter(e => e.eq && e.eq.nw).length;
  const tabs = `<div class="tabs"><button data-act="btab" data-t="eq" class="${bagTab === "eq" ? "on" : ""}">🛡️ Equip.</button><button data-act="btab" data-t="inv" class="${bagTab === "inv" ? "on" : ""}">🎒 Itens ${G.inv.length}/${s.slots}${newCount ? ` <i class="dot">${newCount}</i>` : ""}</button><button data-act="btab" data-t="attr" class="${bagTab === "attr" ? "on" : ""}">📊 Atrib.${P.pts ? ` <i class="dot">${P.pts}</i>` : ""}</button><button data-act="btab" data-t="sk" class="${bagTab === "sk" ? "on" : ""}">✨ Habil.</button><button data-act="btab" data-t="pet" class="${bagTab === "pet" ? "on" : ""}">🐾 Pet</button><button data-act="btab" data-t="best" class="${bagTab === "best" ? "on" : ""}" title="Bestiário">📖</button></div>`;
  let body = "";
  if(bagTab === "eq"){
    const slotBtn = k => { const it = G.eq[k]; const sel = bagSel && bagSel.slot === k;
      return `<button class="eqslot ${it ? rarCls(it) : ""} ${sel ? "sel" : ""}" data-act="selEq" data-k="${k}">${it ? `<img class="ic" src="${itemURL(it)}">` : `<span class="ph">${SLOT_EMPTY[k]}</span>`}<span class="lb">${SLOT_NAMES[k]}</span></button>`; };
    let det = `<div class="muted">Toque num espaço para ver o item equipado.</div>`;
    if(bagSel && bagSel.slot){ const it = G.eq[bagSel.slot];
      det = it ? `${eqHeader(it)}<div class="lines">${itemLines(it).join("<br>")}</div>${bagSel.slot !== "mochila" ? `<button class="btn alt" data-act="unequip" data-k="${bagSel.slot}">Desequipar</button>` : `<div class="muted small">Para trocar de mochila, equipe outra pela aba Itens.</div>`}` : `<div class="muted">Nada equipado em ${SLOT_NAMES[bagSel.slot]}.</div>`; }
    body = `<div class="charrow"><img src="${(SPR.hero || SPR[C.spr]).img.toDataURL()}"><div style="flex:1"><b>${esc(P.name)}</b> — ${clsName(P.cls, P.sex)} nível ${P.lvl}
      <div class="sgrid"><span>❤️ ${Math.ceil(P.hp)}/${s.maxHp}</span><span>💧 ${Math.floor(P.mp)}/${s.maxMp}</span><span>💰 ${P.gold}</span><span>⚔️ Ataque ${s.atk}</span><span>🛡️ Defesa ${s.def}</span><span>🎯 Crítico ${s.crit}%</span></div></div></div>
      <div class="eqgrid">${EQ_SLOTS.map(slotBtn).join("")}<button class="eqslot" data-act="lookopen"><span class="ph" style="opacity:.9">🎨</span><span class="lb">Aparência</span></button></div><div class="detail">${det}</div>`;
  } else if(bagTab === "inv"){
    const cells = G.inv.map((e, i) => {
      const sel = bagSel && bagSel.idx === i;
      if(e.eq) return `<button class="cell ${rarCls(e.eq)} ${sel ? "sel" : ""} ${classCanUse(e.eq) ? "" : "nouse"}" data-act="sel" data-i="${i}"><img class="ic" src="${itemURL(e.eq)}">${e.eq.nw ? `<b class="nw">!</b>` : ""}</button>`;
      return `<button class="cell ${sel ? "sel" : ""}" data-act="sel" data-i="${i}"><img class="ic" src="${iconURL(e.id)}">${e.q > 1 ? `<em>${e.q}</em>` : ""}</button>`;
    }).join("");
    const empty = Array.from({ length: Math.max(0, s.slots - G.inv.length) }, () => `<span class="cell empty"></span>`).join("");
    let det = `<div class="muted">Toque num item para ver detalhes. Itens com <b class="nwi">!</b> são novos.</div>`;
    if(bagSel && bagSel.idx != null && G.inv[bagSel.idx]){
      const e = G.inv[bagSel.idx], i = bagSel.idx, arm = discardArm === i;
      const discard = `<button class="btn ${arm ? "danger" : "alt"}" data-act="discard" data-i="${i}">${arm ? "Confirmar descarte" : "🗑️ Descartar"}</button>`;
      if(e.eq){
        const it = e.eq, cur = compareTarget(it), sl = itemSlot(it), ok = classCanUse(it);
        const diff = diffLines(it, cur);
        let eqBtns = "";
        if(ok){
          if(sl === "anel" && G.eq.anel1 && G.eq.anel2) eqBtns = `<button class="btn" data-act="equip" data-i="${i}" data-k="anel1">Trocar Anel 1</button><button class="btn" data-act="equip" data-i="${i}" data-k="anel2">Trocar Anel 2</button>`;
          else eqBtns = `<button class="btn" data-act="equip" data-i="${i}">Equipar</button>`;
        }
        det = `${eqHeader(it)}<div class="lines">${itemLines(it).join("<br>")}</div>${ok ? `<div class="cmp"><span class="muted small">Comparado ao ${cur ? "equipado" : "espaço vazio"}:</span> ${diff.length ? diff.join(" ") : '<span class="muted">igual</span>'}</div>` : ""}<div class="muted small">Vale ${eqSellPrice(it)} de ouro no Bento.</div>${eqBtns}${it.uq && UNIQ[it.uq].quest ? "" : discard}`;
      } else {
        const it = ITEMS[e.id];
        det = `<h4>${it.n}${e.q > 1 ? " ×" + e.q : ""}</h4><div>${statLine(e.id)}</div><div class="muted small">${it.d || ""} Vale ${sellPrice(e.id)} de ouro cada.</div>${it.t === "cons" ? `<button class="btn" data-act="use" data-i="${i}">Usar</button>` : ""}${discard}`;
      }
    }
    body = `<div class="invbar"><span>🎒 ${G.inv.length}/${s.slots} espaços</span><button class="btn alt mini" data-act="sort">↕️ Ordenar</button></div><div class="grid">${cells}${empty}</div><div class="detail">${det}</div>`;
  } else if(bagTab === "best"){
    body = renderBestiary();
  } else if(bagTab === "pet"){
    body = renderPetTab();
  } else if(bagTab === "sk"){
    const bar = P.bar.map((id, i) => { const sk = id && SKILL_BY_ID[id];
      return `<button class="skslot ${bagSel && bagSel.bar === i ? "sel r4" : ""}" data-act="skbar" data-i="${i}"><b class="kb">${i + 1}</b><span class="si">${sk ? sk.ic : "＋"}</span><small>${sk ? sk.n : "Vazio"}</small></button>`; }).join("");
    const rows = SKILLS[P.cls].map(sk => { const st = P.skills[sk.id], L = st ? st.lv : 1, sel = bagSel && bagSel.sk === sk.id;
      const info = sk.passive ? "Sempre ativa" : `💧 ${skCostOf(sk)} de mana · ⏱ ${(Math.round(skCdOf(sk, L) * 10) / 10)}s de recarga`;
      return `<div class="skrow ${st ? "" : "locked"} ${sel ? "sel" : ""}" data-act="sksel" data-id="${sk.id}"><span class="si">${st ? sk.ic : "🔒"}</span><div class="skt"><b>${sk.n}</b>${st ? `<span class="lvb">Nv ${st.lv}${st.lv >= SK_MAXLV ? " (máx.)" : ""}</span>` : `<span class="muted small"> · desbloqueia no nível ${sk.lvl}</span>`}${sk.passive ? '<span class="pas">Passiva</span>' : ""}${P.bar.includes(sk.id) ? `<span class="lvb">Botão ${P.bar.indexOf(sk.id) + 1}</span>` : ""}
        <div class="small">${sk.d(L)}</div>${st && st.lv < SK_MAXLV ? `<div class="skx"><i style="width:${Math.min(100, st.xp / skXpNeed(st.lv) * 100)}%"></i></div>` : ""}<div class="small muted">${info}</div>
        ${sel && st && !sk.passive ? `<div class="row-btns" style="justify-content:flex-start">${[0, 1, 2, 3].map(i => `<button class="btn mini ${P.bar[i] === sk.id ? "" : "alt"}" data-act="skput" data-id="${sk.id}" data-i="${i}">Botão ${i + 1}</button>`).join("")}</div>` : ""}</div></div>`; }).join("");
    body = `<div class="muted small" style="margin-bottom:6px">Toque numa habilidade e escolha em qual botão ela fica. Elas sobem de nível com o uso (até o Nv ${SK_MAXLV}).</div><div class="skbar">${bar}</div>${rows}`;
  } else {
    const row = k => { const I = ATTR_INFO[k];
      return `<div class="arow"><span class="an">${I.ic} <b>${I.n}</b><small>${I.d}</small></span><span class="av">${s[k]}<small>${P.attr[k] ? ` (+${P.attr[k]} pontos)` : ""}</small></span><button class="btn mini" data-act="attr" data-k="${k}" data-n="1" ${P.pts ? "" : "disabled"}>+1</button><button class="btn mini alt" data-act="attr" data-k="${k}" data-n="5" ${P.pts >= 5 ? "" : "disabled"}>+5</button></div>`; };
    const d = [["❤️ Vida máxima", s.maxHp], ["💧 Mana máxima", s.maxMp], ["⚔️ Ataque", s.atk], ["🛡️ Defesa", s.def], ["🎯 Chance de crítico", s.crit + "%"], ["💥 Dano crítico", "+" + s.critd + "%"], ["⚡ Vel. de ataque", "+" + s.aspd + "%"], ["👟 Vel. de movimento", "+" + s.mspd + "%"], ["🩸 Roubo de vida", s.steal + "%"], ["💨 Esquiva", s.dodge + "%"], ["✚ Regeneração", s.regen.toFixed(1) + "/s"], ["🍀 Sorte", "+" + s.luck + "%"]];
    body = `<div class="ptsbox">${P.pts ? `Você tem <b>${P.pts}</b> ponto${P.pts > 1 ? "s" : ""} para distribuir!` : "Sem pontos no momento. Você ganha 3 pontos a cada nível."}</div>
      ${["for", "vit", "res", "sab"].map(row).join("")}
      <div class="dgrid">${d.map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join("")}</div>
      <div class="muted small" style="margin-top:6px">Quer redistribuir? O Bento vende o Pergaminho do Esquecimento.</div>`;
  }
  $("panel").innerHTML = `<div class="pbox"><div class="phead"><span>🎒 Mochila</span><span style="color:#ffe066;font-size:15px">💰 ${P.gold}</span><button class="xbtn" data-act="close">✕</button></div>${tabs}${body}</div>`;
}

function equipFromInv(i, target){
  const e = G.inv[i]; if(!e || !e.eq) return;
  const it = e.eq; if(!classCanUse(it)){ SFX.deny(); return; }
  let slot = itemSlot(it);
  if(slot === "pet"){
    const pd = activePet(); if(!pd){ toast("Você ainda não tem um pet."); SFX.deny(); return; }
    const old = pd.armor; pd.armor = it; it.nw = false; G.inv.splice(i, 1); if(old) G.inv.push({ eq: old });
    pd.hp = Math.min(pd.hp, petStats(pd).maxHp); SFX.item(); bagSel = null; toast(`${pd.name} está usando: ${itemName(it)}`); return;
  }
  if(slot === "anel") slot = target || (!G.eq.anel1 ? "anel1" : !G.eq.anel2 ? "anel2" : "anel1");
  const old = G.eq[slot];
  G.eq[slot] = it; it.nw = false; G.inv.splice(i, 1); if(old) G.inv.push({ eq: old });
  if(G.inv.length > invCap()){ // a nova mochila/anel não comporta os itens atuais
    G.inv.pop(); G.eq[slot] = old; G.inv.splice(i, 0, e); SFX.deny(); toast("Não cabe: a mochila ficaria pequena demais para os seus itens."); return;
  }
  const s = stats(); G.P.hp = Math.min(G.P.hp, s.maxHp); G.P.mp = Math.min(G.P.mp, s.maxMp);
  if(slot === "arma"){ const B = BASES[it.b], w = B && B.wt; G.story.wtUsed = G.story.wtUsed || []; if(w && !G.story.wtUsed.includes(w)) G.story.wtUsed.push(w); if(w && WT[w]) toast(`${WT[w].n}: ${WT[w].d}`); }
  refreshHeroSprite(); SFX.item(); bagSel = null; discardArm = null;
  if(it.uq && UNIQ[it.uq].cursed) toast("☠️ Você sente uma força sombria... +40% de dano, mas menos vida.");
}
function unequip(slot){
  const it = G.eq[slot]; if(!it || slot === "mochila") return;
  G.eq[slot] = null;
  if(G.inv.length + 1 > invCap()){ G.eq[slot] = it; SFX.deny(); toast("🎒 Mochila cheia: libere um espaço antes de desequipar."); return; }
  G.inv.push({ eq: it });
  const s = stats(); G.P.hp = Math.min(G.P.hp, s.maxHp); G.P.mp = Math.min(G.P.mp, s.maxMp);
  refreshHeroSprite(); SFX.click(); bagSel = null;
}
function sortInv(){
  const key = e => e.eq ? [0, -e.eq.r, itemSlot(e.eq), -e.eq.l] : [1, ITEMS[e.id].t === "cons" ? 0 : 1, e.id, 0];
  G.inv.sort((a, b) => { const x = key(a), y = key(b); for(let i = 0; i < 4; i++){ if(x[i] < y[i]) return -1; if(x[i] > y[i]) return 1; } return 0; });
  bagSel = null; SFX.click();
}

/* ---------- Loja do Bento ---------- */
let shopTab = "buy";
const SHOP_BASIC = ["pocao", "pocao_g", "eter", "petisco", "esquecimento"];
function shopRefresh(force){
  const P = G.P;
  if(force || !G.shop || G.shop.lvl !== P.lvl || G.playTime - G.shop.t > 480){
    G.shop = { lvl: P.lvl, t: G.playTime, items: [genItem({ slot: "arma", cls: P.cls, lv: P.lvl, maxR: 2, boost: 1.3 }), ...Array.from({ length: 4 }, () => genItem({ cls: P.cls, lv: P.lvl, maxR: 2, boost: 1.3 }))].filter(it => itemSlot(it) !== "mochila") };
    for(const it of G.shop.items){ it.nw = false; if(itemDef(it).cls && itemDef(it).cls !== P.cls){ const n = genItem({ slot: itemSlot(it), cls: P.cls, lv: P.lvl, maxR: 2 }); Object.assign(it, n, { nw: false }); } }
  }
}
let shopKind = "bento";
const SHOP_TAVERN = ["pocao", "pocao_g", "eter", "petisco"];
const SHOP_OLAVO = ["pocao_g", "eter", "petisco", "pocao"];
const ROOM_PRICE = 15;
function openShop(kind = "bento"){ shopKind = kind; $("toast").classList.add("bot"); G.mode = "panel"; panelKind = null; shopTab = "buy"; bagSel = null; shopRefresh(); renderShop(); $("panel").classList.remove("hidden"); }
function renderShop(){
  const P = G.P, s = stats();
  let rows = "";
  if(shopTab === "buy"){
    const tav = shopKind === "taverna";
    if(tav){ const h = hourNow(), night = h >= 19 || h < 6;
      const free = G.story.freeRoom || passOn(), poor = P.gold < ROOM_PRICE && !free;
      rows += `<div class="sec">🛏️ Quarto <span class="muted small">(${free ? "grátis" : "💰 " + ROOM_PRICE}) · recupera vida e mana e salva o jogo</span></div>` + WAKE_TIMES.map(([h, lb]) => `<div class="srow"><span style="font-size:24px">🛏️</span><div class="nm"><b>Dormir e acordar ${lb.replace(/^\S+ /, "").toLowerCase()}</b><span class="small muted">${h === 21 ? "Para missões e monstros que só aparecem à noite." : h === 14 ? "Pula a manhã: lojas abertas e sol alto." : "Acorda cedo, com o dia todo pela frente."}</span></div><button class="btn" data-act="sleep" data-h="${h}" ${poor ? "disabled" : ""}>Dormir</button></div>`).join(""); }
    rows += `<div class="sec">🧪 Consumíveis</div>` + (tav ? SHOP_TAVERN : shopKind === "olavo" ? SHOP_OLAVO : SHOP_BASIC).map(id => { const it = ITEMS[id];
      return `<div class="srow"><img class="ic" src="${iconURL(id)}"><div class="nm"><b>${it.n}</b>${statLine(id) || `<span class="muted small">${it.d}</span>`}${count(id) ? ` <span class="muted">(tem ${count(id)})</span>` : ""}</div><span class="pr">💰 ${priceBuy(it.p)}</span><button class="btn" data-act="buyc" data-id="${id}" ${P.gold < priceBuy(it.p) ? "disabled" : ""}>Comprar</button></div>`; }).join("");
    if(!tav && shopKind !== "olavo"){
    const bags = [["bag2", 1], ["bag3", 2]].map(([b, r]) => { const it = { u: "", b, r, l: 1, a: [] }, price = priceBuy(itemValue(it)), has = G.eq.mochila && BASES[G.eq.mochila.b].st.cap >= BASES[b].st.cap;
      return `<div class="srow ${rarCls(it)}"><img class="ic" src="${itemURL(it)}"><div class="nm"><b style="color:${RAR[r].col}">${BASES[b].n}</b>🎒 ${BASES[b].st.cap} espaços</div><span class="pr">💰 ${price}</span><button class="btn" data-act="buyb" data-b="${b}" data-r="${r}" ${P.gold < price || has ? "disabled" : ""}>${has ? "Já tem" : "Comprar"}</button></div>`; }).join("");
    rows += `<div class="sec">🎒 Mochilas</div>${bags}`;
    rows += `<div class="sec">⚔️ Equipamentos <span class="muted small">(mudam a cada 8 minutos ou quando você sobe de nível)</span></div>` + (G.shop.items.length ? G.shop.items.map((it, i) => { const price = priceBuy(itemValue(it)), diff = diffLines(it, compareTarget(it));
      return `<div class="srow ${rarCls(it)}"><img class="ic" src="${itemURL(it)}"><div class="nm"><b style="color:${RAR[it.r].col}">${RAR[it.r].sym} ${itemName(it)}</b><span class="small">${itemLines(it).slice(0, 3).join(" · ")}</span><span class="small">${diff.slice(0, 3).join(" ")}</span></div><span class="pr">💰 ${price}</span><button class="btn" data-act="buye" data-i="${i}" ${P.gold < price ? "disabled" : ""}>Comprar</button></div>`; }).join("") : `<div class="muted">Esgotado! Volte mais tarde.</div>`);
    }
  } else {
    const list = G.inv.map((e, i) => ({ e, i }));
    rows = `<div class="row-btns" style="margin:0 0 8px"><button class="btn alt mini" data-act="sellCommon">Vender todos os comuns</button><button class="btn alt mini" data-act="sellMats">Vender materiais</button></div>` +
      (list.length ? list.map(({ e, i }) => {
        if(e.eq){ const it = e.eq, v = eqSellPrice(it);
          return `<div class="srow ${rarCls(it)}"><img class="ic" src="${itemURL(it)}"><div class="nm"><b style="color:${RAR[it.r].col}">${RAR[it.r].sym} ${itemName(it)}</b><span class="small muted">${RAR[it.r].n} · Nível ${it.l}</span></div><span class="pr">${v ? "💰 " + v : ""}</span>${v ? `<button class="btn" data-act="sell" data-i="${i}">Vender</button>` : `<span class="muted small">Não vendável</span>`}</div>`; }
        const it = ITEMS[e.id];
        if(!it.p) return `<div class="srow"><img class="ic" src="${iconURL(e.id)}"><div class="nm"><b>${it.n}</b></div><span class="muted small">Não vendável</span></div>`;
        return `<div class="srow"><img class="ic" src="${iconURL(e.id)}"><div class="nm"><b>${it.n}${e.q > 1 ? " ×" + e.q : ""}</b>${statLine(e.id)}</div><span class="pr">💰 ${sellPrice(e.id)}</span><button class="btn" data-act="sell" data-i="${i}">Vender</button>${e.q > 1 ? `<button class="btn alt" data-act="sellAll" data-i="${i}">Todos</button>` : ""}</div>`;
      }).join("") : `<div class="muted">Nada para vender. Itens equipados não aparecem aqui.</div>`);
  }
  $("panel").innerHTML = `<div class="pbox">
    <div class="phead"><span>${shopKind === "olavo" ? "🛒 Vendinha do Olavo" : shopKind === "taverna" ? "🍺 Taverna do Javali Dourado" : shopKind === "pip" ? "🏪 Loja do Bento (turno do Pip)" : "🏪 Loja do Bento"}</span><span style="color:#ffe066">💰 ${P.gold}</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="tabs"><button data-act="stab" data-t="buy" class="${shopTab === "buy" ? "on" : ""}">Comprar</button><button data-act="stab" data-t="sell" class="${shopTab === "sell" ? "on" : ""}">Vender (${G.inv.length}/${s.slots})</button></div>
    ${rows}</div>`;
}
function sellIndex(i, all){
  const e = G.inv[i]; if(!e) return 0;
  let v = 0;
  if(e.eq){ v = eqSellPrice(e.eq); if(!v) return 0; G.inv.splice(i, 1); }
  else { if(!ITEMS[e.id].p) return 0; const q = all ? e.q : 1; v = sellPrice(e.id) * q; e.q -= q; if(e.q <= 0) G.inv.splice(i, 1); }
  G.P.gold += v; return v;
}

$("panel").addEventListener("click", ev => {
  const el = ev.target.closest("[data-act]"); if(!el) return;
  const act = el.dataset.act, P = G.P, i = el.dataset.i != null ? +el.dataset.i : null;
  switch(act){
    case "close": closePanel(); return;
    case "bsel": bestSel = el.dataset.k; SFX.click(); renderBag(); return;
    case "btab": if(bagTab === "inv" && el.dataset.t !== "inv") for(const s of G.inv) if(s.eq) s.eq.nw = false; bagTab = el.dataset.t; bagSel = null; discardArm = null; SFX.click(); renderBag(); return;
    case "sel": bagSel = { idx: i }; if(discardArm !== i) discardArm = null; SFX.click(); renderBag(); return;
    case "selEq": bagSel = { slot: el.dataset.k }; SFX.click(); renderBag(); return;
    case "equip": equipFromInv(i, el.dataset.k); renderBag(); return;
    case "unequip": unequip(el.dataset.k); renderBag(); return;
    case "use": { const e = G.inv[i]; if(e && e.id){ useItem(e.id); if(!G.inv[i] || G.inv[i].id !== e.id) bagSel = null; } renderBag(); return; }
    case "discard":
      if(discardArm !== i){ discardArm = i; SFX.deny(); renderBag(); return; }
      G.inv.splice(i, 1); discardArm = null; bagSel = null; SFX.click(); toast("Item descartado."); renderBag(); return;
    case "sort": sortInv(); renderBag(); return;
    case "attr": { const n = Math.min(P.pts, +el.dataset.n); if(n <= 0) return; P.attr[el.dataset.k] += n; P.pts -= n; tone(500 + Math.random() * 200, .1, "triangle", .06, 300); renderBag(); return; }
    case "stab": shopTab = el.dataset.t; SFX.click(); renderShop(); return;
    case "petsel": G.petActive = i; spawnPetBody(); petHudKey = ""; SFX.click(); renderBag(); return;
    case "petunarmor": { const pd = activePet(); if(pd && pd.armor){ if(G.inv.length >= invCap()){ bagFull(); return; } G.inv.push({ eq: pd.armor }); pd.armor = null; pd.hp = Math.min(pd.hp, petStats(pd).maxHp); SFX.click(); } renderBag(); return; }
    case "petname": { const pd = activePet(), inp = $("petNameIn"); if(pd && inp){ const v = String(inp.value).replace(/[<>&"'`\\]/g, "").trim().slice(0, 12); if(v) pd.name = v; petHudKey = ""; SFX.item(); toast(`Agora ele se chama ${pd.name}!`); } renderBag(); return; }
    case "sksel": bagSel = { sk: el.dataset.id }; SFX.click(); renderBag(); return;
    case "skbar": { const id = P.bar[i]; bagSel = id ? { sk: id } : { bar: i }; SFX.click(); renderBag(); return; }
    case "skput": { const id = el.dataset.id; if(!P.skills[id]) return; const old = P.bar.indexOf(id); if(old >= 0) P.bar[old] = P.bar[i] === id ? id : P.bar[i]; P.bar[i] = id; SFX.item(); renderBag(); return; }
    case "sleep": {
      const free = G.story.freeRoom || passOn();
      if(P.gold < ROOM_PRICE && !free){ SFX.deny(); return; }
      closePanel(); sleepUntil(+el.dataset.h || 7, free ? 0 : ROOM_PRICE);
      return;
    }
    case "buyc": { const it = ITEMS[el.dataset.id]; if(P.gold < priceBuy(it.p)){ SFX.deny(); return; } if(addItem(el.dataset.id, 1)){ bagFull(); return; } P.gold -= priceBuy(it.p); SFX.buy(); renderShop(); return; }
    case "buyb": { const it = { u: uid(), b: el.dataset.b, r: +el.dataset.r, l: 1, a: [], nw: true }, price = priceBuy(itemValue(it)); if(P.gold < price){ SFX.deny(); return; } if(!addEquip(it)){ bagFull(); return; } P.gold -= price; SFX.buy(); toast(`Comprou: ${BASES[it.b].n}. Equipe pela mochila 🎒`); renderShop(); return; }
    case "buye": { const it = G.shop.items[i], price = priceBuy(itemValue(it)); if(!it || P.gold < price){ SFX.deny(); return; } if(!addEquip(it)){ bagFull(); return; } it.nw = true; P.gold -= price; G.shop.items.splice(i, 1); SFX.buy(); toast(`Comprou: ${itemName(it)}`); renderShop(); return; }
    case "sell": case "sellAll": { const v = sellIndex(i, act === "sellAll"); if(v){ SFX.coin(); } renderShop(); return; }
    case "sellCommon": { let tot = 0; for(let k = G.inv.length - 1; k >= 0; k--){ const e = G.inv[k]; if(e.eq && e.eq.r === 0 && !e.eq.uq) tot += sellIndex(k); } if(tot){ SFX.coin(); toast(`Vendeu os itens comuns por ${tot} de ouro.`); } else toast("Nenhum item comum para vender."); renderShop(); return; }
    case "sellMats": { let tot = 0; for(let k = G.inv.length - 1; k >= 0; k--){ const e = G.inv[k]; if(e.id && ITEMS[e.id].t === "mat") tot += sellIndex(k, true); } if(tot){ SFX.coin(); toast(`Vendeu os materiais por ${tot} de ouro.`); } else toast("Nenhum material para vender."); renderShop(); return; }
  }
});

/* ---------- Aba do pet ---------- */
function renderPetTab(){
  const pd = activePet();
  const types = Object.keys(PET_TYPES);
  if(!pd){
    return `<div class="petempty">🐾 Você ainda não tem um companheiro.</div>${types.map(k => { const T = PET_TYPES[k]; return `<div class="srow"><span class="si" style="font-size:24px">${T.ic}</span><div class="nm"><b>${T.n}</b><span class="small">${T.role}. ${T.perk}</span><span class="small muted">Como conseguir: ${T.how}</span></div></div>`; }).join("")}`;
  }
  const T = PET_TYPES[pd.type], st = petStage(pd.lvl), s = petStats(pd);
  const next = st < 2 ? `Evolui para <b>${T.stages[st + 1]}</b> no nível ${PET_STAGE_LV[st + 1]}` : "Forma final alcançada!";
  const armor = pd.armor ? `<button class="eqslot ${rarCls(pd.armor)}" data-act="petunarmor" style="height:auto;padding:6px"><img class="ic" src="${itemURL(pd.armor)}"><span class="lb" style="color:${RAR[pd.armor.r].col}">${itemName(pd.armor)}</span><span class="lb">toque para remover</span></button>` : `<div class="eqslot" style="height:auto;padding:8px"><span class="ph">🦺</span><span class="lb">Sem armadura. Equipe uma armadura de pet pela aba Itens.</span></div>`;
  const owned = G.pets.map((q, i) => `<button class="petpick ${i === G.petActive ? "sel" : ""}" data-act="petsel" data-i="${i}"><img src="${petPortrait(q)}"><small>${esc(q.name)} Nv ${q.lvl}${q.dead ? " 💤" : ""}</small></button>`).join("");
  const locked = types.filter(k => !G.pets.some(q => q.type === k)).map(k => `<div class="petpick locked" title="${PET_TYPES[k].how}"><span style="font-size:22px">${PET_TYPES[k].ic}</span><small>🔒 ${PET_TYPES[k].n}</small></div>`).join("");
  return `<div class="charrow"><img src="${petPortrait(pd)}" style="width:64px;height:64px"><div style="flex:1">
      <div><input id="petNameIn" class="petname" maxlength="12" value="${esc(pd.name)}"><button class="btn mini alt" data-act="petname">✏️ Renomear</button></div>
      <div class="small"><b>${T.stages[st]}</b> · ${T.role} · Nível ${pd.lvl}</div>
      <div class="skx" style="margin:4px 0"><i style="width:${Math.min(100, pd.xp / petXpNeed(pd.lvl) * 100)}%"></i></div>
      <div class="small muted">${next}</div></div></div>
    <div class="sgrid" style="margin:6px 2px"><span>❤️ ${pd.dead ? 0 : Math.ceil(pd.hp)}/${s.maxHp}</span><span>⚔️ Ataque ${s.atk}</span><span>🛡️ Defesa ${s.def}</span></div>
    <div class="small" style="margin:4px 2px">✨ ${T.perk}</div>
    ${pd.dead ? `<div class="down small">💤 ${esc(pd.name)} está se recuperando: volta em ${Math.ceil(pd.reviveT)}s. ${count("petisco") ? "Use um Petisco Mágico para trazê-lo agora." : "O Bento vende Petiscos Mágicos."}</div>` : ""}
    <div class="sec">🦺 Armadura de pet</div>${armor}
    <div class="sec">🐾 Seus companheiros</div><div class="petlist">${owned}${locked}</div>`;
}
