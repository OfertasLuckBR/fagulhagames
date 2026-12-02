"use strict";
/* =========================================================
   PASSE DA TEMPORADA (v0.27)
   Temporadas de 6 semanas. 30 níveis (250 pontos cada).
   Pontos: entrar no dia, derrotar monstros (até 60 por dia), chefes e as
   5 missões da semana (mudam toda segunda-feira).
   Trilha grátis para todos; trilha de Ouro (paga) com Brasas e visuais.
   O passe é da CONTA (vale para todos os heróis).
   ========================================================= */
const PASS = { epoch: Date.UTC(2026, 11, 1, 3), days: 42, levels: 30, per: 250, killCap: 60 };
const PASS_PROD = { id: "passe_temporada", n: "Passe da Temporada (Ouro)", price: "R$ 19,90", b: 900 };
const PASS_WEEKLY = [
  { k: "kills",   n: "Derrote 200 monstros",                   need: 200, pts: 150 },
  { k: "elites",  n: "Derrote 15 monstros de elite",           need: 15,  pts: 150 },
  { k: "perfect", n: "Faça 15 esquivas perfeitas",             need: 15,  pts: 150 },
  { k: "charged", n: "Solte 25 golpes carregados",             need: 25,  pts: 120 },
  { k: "champs",  n: "Derrote 3 Campeões da Torre",            need: 3,   pts: 150 },
  { k: "arauto",  n: "Vença o Arauto das Cinzas 2 vezes",      need: 2,   pts: 200 },
  { k: "dly",     n: "Vença o Desafio do Dia 3 vezes",         need: 3,   pts: 200 },
  { k: "bossAny", n: "Derrote 3 chefes (qualquer um)",         need: 3,   pts: 150 },
  { k: "dailyQ",  n: "Entregue 3 missões do Quadro de Avisos", need: 3,   pts: 150 },
  { k: "mercBuy", n: "Compre 1 item do Mercador Viajante",     need: 1,   pts: 100 }
];
const PASS_ROT = ["samurai", "pirata", "gelo", "flores"], PASS_TRAIL = ["arcoiris", "fogo", "sombra"], PASS_CHG = ["raio", "chamas", "cristal"], PASS_WIN = ["fogos", "moedas", "petalas"];
function passSeason(){ const n = Math.max(0, Math.floor((Date.now() - PASS.epoch) / (PASS.days * 864e5))); const start = PASS.epoch + n * PASS.days * 864e5; return { n, start, end: start + PASS.days * 864e5 }; }
function passWeek(){ return weekNo(); }   // muda toda segunda-feira (igual à Torre)
function passData(){
  const v = vip(), S = passSeason();
  if(!v.bp || v.bp.s !== S.n) v.bp = { s: S.n, pts: 0, prem: false, cf: [], cp: [], wk: null, day: null, kd: 0 };
  const w = passWeek();
  if(!v.bp.wk || v.bp.wk.id !== w){
    const R = mulberry32(w * 7919 + 13), pool = PASS_WEEKLY.slice(), list = [];
    while(list.length < 5){ const i = Math.floor(R() * pool.length); list.push(pool.splice(i, 1)[0].k); }
    v.bp.wk = { id: w, list, c: {}, done: {} };
  }
  if(v.bp.day !== dateKey()){ v.bp.day = dateKey(); v.bp.kd = 0; v.bp.login = false; }
  return v.bp;
}
function passLevel(pts = passData().pts){ return Math.min(PASS.levels, Math.floor(pts / PASS.per)); }
function passAdd(n, why){
  if(!G.P || !n) return; const B = passData(), before = passLevel(B.pts);
  B.pts += n; saveVip();
  const after = passLevel(B.pts);
  if(after > before){ SFX.level(); toast(`🎟️ Passe da Temporada: nível ${after}! Pegue a recompensa no 🏆 (aba Temporada).`); }
  else if(why) floatText(G.P.x, G.P.y - 34, `+${n} 🎟️`, "#ffd27a");
}
/* chamado junto com achCount: conta as missões da semana e dá pontos */
function passTrack(k, n){
  if(!G.P) return; const B = passData();
  if(k === "kills" && B.kd < PASS.killCap){ B.kd += n; B.pts += n; }
  if(k === "bossAny") passAdd(30);
  if(k === "arauto" || k === "seaBoss") passAdd(50);
  if(B.wk.list.includes(k) && !B.wk.done[k]){
    B.wk.c[k] = (B.wk.c[k] || 0) + n; const M = PASS_WEEKLY.find(q => q.k === k);
    if(B.wk.c[k] >= M.need){ B.wk.done[k] = true; toast(`🎟️ Missão da semana concluída: ${M.n} (+${M.pts})`); passAdd(M.pts); }
  }
}
const _achCountBase = achCount;
achCount = function(k, n = 1){ _achCountBase(k, n); try{ passTrack(k, n); }catch(e){} };
let passT = 0;
function updatePass(dt){
  if(!G.P || G.mode !== "play") return; passT -= dt; if(passT > 0) return; passT = 2;
  const B = passData(); if(!B.login && !tutOn()){ B.login = true; passAdd(25, "entrar hoje"); }
}
/* Recompensas por nível */
function passReward(L, prem){
  const S = passSeason().n;
  if(!prem){
    if(L % 5 === 0) return { b: 5, it: ["orbe_chefe", 1], t: `🔥 5 + Orbe do Chefe` };
    const g = 150 + L * 40;
    return [{ g, t: `💰 ${g}` }, { it: ["pocao_g", 3], t: "3 Poções Grandes" }, { it: ["orbe", 2], t: "2 Orbes de Essência" }, { it: ["eter", 3], t: "3 Éteres de Mana" }][L % 4];
  }
  if(L === 30){ const o = PASS_ROT[S % PASS_ROT.length]; return { cos: "outfit:" + o, t: `👘 Visual ${OUTFITS[o].n}` }; }
  if(L === 10){ const o = PASS_TRAIL[S % 3]; return { cos: "trail:" + o, t: `💨 ${TRAILS[o].n}` }; }
  if(L === 15){ const o = PASS_WIN[S % 3]; return { cos: "winfx:" + o, t: `🎆 ${WINFX[o].n}` }; }
  if(L === 20){ const o = PASS_CHG[S % 3]; return { cos: "chgfx:" + o, t: `⚡ ${CHGFX[o].n}` }; }
  if(L === 25) return { eq: 4, t: "♛ Equipamento lendário" };
  if(L === 1) return { b: 50, t: "🔥 50" };
  return L % 2 ? { b: 15, t: "🔥 15" } : { g: 400 + L * 60, it: ["orbe", 1], t: `💰 ${400 + L * 60} + Orbe` };
}
function passClaim(L, prem){
  const B = passData(), list = prem ? B.cp : B.cf;
  if(list.includes(L) || passLevel() < L || (prem && !B.prem)) return;
  const r = passReward(L, prem);
  if(r.eq){ const it = genItem({ r: 4, lv: G.P.lvl, cls: G.P.cls }); if(!addEquip(it)){ bagFull(); return; } }
  if(r.it && invFree() < 1 && !count(r.it[0])){ bagFull(); return; }
  list.push(L);
  if(r.cos){ cosGive(r.cos); toast(`✨ Desbloqueado: ${r.t.slice(2)}`); }
  grantReward({ g: r.g, it: r.it, b: r.b });
  saveVip(); renderAch();
}
function passBuy(withBrasas){
  const B = passData(); if(B.prem) return;
  if(withBrasas){ if(!spendBrasas(PASS_PROD.b)) return; B.prem = true; SFX.level(); toast("🎟️ Trilha de Ouro liberada!"); saveVip(); renderAch(); return; }
  realPurchase(PASS_PROD, () => { passData().prem = true; toast("🎟️ Trilha de Ouro liberada!"); saveVip(); });
  if(typeof vipPending !== "undefined" && vipPending){ G.mode = "panel"; panelKind = "vip"; vipTab = "brasas"; renderVip(); }
}
function passHtml(){
  const B = passData(), S = passSeason(), L = passLevel(), into = B.pts - L * PASS.per, days = Math.ceil((S.end - Date.now()) / 864e5);
  const wk = B.wk.list.map(k => { const M = PASS_WEEKLY.find(q => q.k === k), c = Math.min(M.need, B.wk.c[k] || 0), dn = B.wk.done[k];
    return `<div class="srow ${dn ? "got" : ""}"><div class="nm"><b>${dn ? "✅ " : ""}${M.n}</b><div class="bar bxp" style="margin-top:3px"><i style="width:${c / M.need * 100}%"></i></div><span class="small muted">${c}/${M.need} · +${M.pts} 🎟️</span></div></div>`; }).join("");
  const rows = []; for(let i = 1; i <= PASS.levels; i++){ const f = passReward(i, false), p = passReward(i, true), ok = L >= i;
    const cell = (r, prem) => { const got = (prem ? B.cp : B.cf).includes(i); return `<div class="pcell ${prem ? "prem" : ""} ${got ? "got" : ""}"><span class="small">${r.t}</span>${got ? `<span class="up small">✓</span>` : ok && (!prem || B.prem) ? `<button class="btn mini" data-act="pclaim" data-l="${i}" data-p="${prem ? 1 : 0}">Pegar</button>` : `<span class="muted small">${!ok ? "🔒" : "🔒 Ouro"}</span>`}</div>`; };
    rows.push(`<div class="prow ${ok ? "ok" : ""}"><b class="plv">${i}</b>${cell(f, false)}${cell(p, true)}</div>`); }
  return `<div class="qcard special"><h4>🎟️ Temporada ${S.n + 1} · nível ${L}/${PASS.levels}</h4>
      <div class="bar bxp"><i style="width:${L >= PASS.levels ? 100 : into / PASS.per * 100}%"></i></div>
      <div class="small muted">${L >= PASS.levels ? "Passe completo!" : `${into}/${PASS.per} pontos para o nível ${L + 1}`} · Acaba em ${days} dia(s). Pontos: entrar no dia (+25), monstros (+1, até ${PASS.killCap} por dia), chefes (+30), Arauto e chefes de época (+50) e as missões da semana.</div>
      ${B.prem ? `<div class="up small">🏅 Trilha de Ouro ativa nesta temporada.</div>` : `<div class="small">Trilha de Ouro: Brasas, um equipamento lendário, rastro, efeito do golpe carregado, comemoração de vitória e o visual completo <b>${OUTFITS[PASS_ROT[S.n % 4]].n}</b>.</div>
      <button class="btn" data-act="pbuy">${priceLabel(PASS_PROD)}</button> <button class="btn alt" data-act="pbuyb" ${brasas() < PASS_PROD.b ? "disabled" : ""}>🔥 ${PASS_PROD.b}</button>`}</div>
    <div class="sec">📅 Missões da semana <span class="muted small">(mudam toda segunda)</span></div>${wk}
    <div class="sec">Recompensas <span class="muted small">Grátis · Ouro</span></div><div class="plist">${rows.join("")}</div>`;
}
$("panel").addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if(!el) return; const a = el.dataset.act;
  if(a === "pclaim") passClaim(+el.dataset.l, el.dataset.p === "1");
  else if(a === "pbuy") passBuy(false);
  else if(a === "pbuyb") passBuy(true); });
function passReady(){ const B = passData(), L = passLevel(); for(let i = 1; i <= L; i++){ if(!B.cf.includes(i)) return true; if(B.prem && !B.cp.includes(i)) return true; } return false; }
