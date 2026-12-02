"use strict";
/* =========================================================
   DESAFIO DO DIA (v0.27) — na Torre dos Desafios
   5 andares com tema e modificador sorteados para o dia (iguais para todo mundo),
   monstros do seu nível e um Campeão no 5º andar. Recompensa garantida uma vez por dia.
   RANKING — Torre (andar recorde) e Arauto (vitórias), com a conta na nuvem.
   ========================================================= */
const DLY = { floors: 5, minLv: 5 };
const DLY_THEMES = [
  { n: "Toca dos Goblins",  ic: "👺", pool: ["goblin", "goblin_arq", "goblin_bomb", "xama"], champ: "xama" },
  { n: "Noite dos Mortos",  ic: "💀", pool: ["esqueleto", "fogo_fatuo", "morcego"], champ: "esqueleto" },
  { n: "Feras Selvagens",   ic: "🐺", pool: ["lobo", "javali", "lobo_sombrio"], champ: "lobo_alfa" },
  { n: "Ninho de Aranhas",  ic: "🕷️", pool: ["aranha", "aranhinha", "besouro"], champ: "aranha" },
  { n: "Golens e Fantasmas", ic: "🗿", pool: ["golem_pedra", "fogo_fatuo", "slime"], champ: "golem_pedra" }
];
function dlyDay(){ return Math.floor((Date.now() + BR_OFFSET * 3600e3) / 864e5); }
function dlyToday(){ const d = dlyDay(), R = mulberry32(d * 2654435761 >>> 0); return { day: d, th: DLY_THEMES[Math.floor(R() * DLY_THEMES.length)], mod: TW_MODS[Math.floor(R() * TW_MODS.length)] }; }
function dlyDone(){ return G.story.dly === dlyDay(); }
function dlyCard(){
  const D = dlyToday(), P = G.P, ok = P.lvl >= DLY.minLv, done = dlyDone();
  return `<div class="qcard ${done ? "" : "special"}"><h4>⚔️ Desafio do Dia: ${D.th.ic} ${D.th.n} · ${D.mod.ic} ${D.mod.n}</h4>
    <div class="small">${DLY.floors} andares com monstros do seu nível (Nv ${P.lvl}) e um Campeão no último. ${D.mod.d}</div>
    <div class="small up">Prêmio (1 vez por dia): equipamento épico, Orbe do Chefe, 2 Orbes, ouro e 🔥 3.</div>
    ${done ? `<div class="muted small">✅ Você já venceu o desafio de hoje. Amanhã tem outro!</div>` : `<button class="btn" data-act="dlygo" ${ok ? "" : "disabled"}>Entrar no desafio</button>`}
    <button class="btn alt" data-act="rankopen">🏅 Ranking</button></div>`;
}
function dlyGo(){
  if(dlyDone()) return; const D = dlyToday();
  closePanel(); SFX.magic(); burst(G.P.x, G.P.y, 30, "#ffb347", 90);
  G.tw = { floor: 1, state: "pre", t: 1.2, mod: D.mod.id, start: 1, gained: 0, daily: true, pool: D.th.pool.filter(k => EN[k]), champ: EN[D.th.champ] ? D.th.champ : "lobo_alfa", lvb: G.P.lvl };
  changeArea("torre", TW_START[0], TW_START[1]);
  G.timers.push({ t: .35, fn: () => toast(`⚔️ Desafio do Dia · ${D.th.ic} ${D.th.n} · ${D.mod.ic} ${D.mod.n}`) });
}
function dlyClear(f){
  const tw = G.tw, P = G.P; tw.gained++;
  addDrop(P.x, P.y - 10, "gold", Math.round((20 + P.lvl * 6) * (tw.mod === "furia" ? 1.4 : 1)));
  if(f < DLY.floors){ SFX.level(); floatText(P.x, P.y - 30, `Andar ${f}/${DLY.floors}!`, "#ffe066", true); toast(`⚔️ Andar ${f} de ${DLY.floors} vencido! Suba a escada ⬆️.`); return; }
  tw.won = true; G.story.dly = dlyDay(); achCount("dly");
  const x = 13 * TS + 8, y = 9 * TS;
  dropEquip(x - 10, y, genItem({ cls: P.cls, minR: 3, lv: P.lvl + 1 }));
  addDrop(x, y, "item", "orbe_chefe"); addDrop(x, y, "item", "orbe"); addDrop(x, y, "item", "orbe");
  for(let i = 0; i < 3; i++) addDrop(x, y, "gold", Math.round(30 * (1 + P.lvl * .15)));
  addBrasas(3, "Desafio do Dia");
  music.play("vitoria"); SFX.level(); haptic("success"); G.shake = 6; burst(x, y, 60, "#ffe066", 160);
  floatText(P.x, P.y - 30, "DESAFIO VENCIDO!", "#ffe066", true);
  toast("⚔️ Desafio do Dia vencido! Pegue os prêmios e saia pelo portal 🌀."); save();
}
/* ---------- Ranking (Firestore: coleção "ranking") ---------- */
function rankEntryFromPack(p){
  let tower = 0, arauto = 0, best = p.best || null;
  for(const i in p.slots || {}){ try{ const d = JSON.parse(p.slots[i]), st = d.story || {}; tower = Math.max(tower, (st.tower && st.tower.best) || 0); arauto += (st.evt && st.evt.kills) || 0; }catch(e){} }
  if(!best) return null;
  return { name: String(best.name || "Herói").slice(0, 16), cls: best.cls, lvl: Math.min(99, best.lvl | 0), tower: Math.min(500, tower | 0), arauto: Math.min(100000, arauto | 0), at: Date.now() };
}
let rankTab = "tower", rankCache = { t: 0, list: null, err: "" };
async function openRank(){
  G.mode = "panel"; SFX.page();
  openPanel("rank", rankShell(`<div class="muted">Carregando...</div>`));
  if(!cloudEnabled()){ openPanel("rank", rankShell(`<div class="muted small">O ranking liga junto com a Conta na nuvem (☁️ no menu de pausa). Ela ainda não está ativa nesta versão.</div>`)); return; }
  await cloudInit();
  if(!CLOUD.adapter || !CLOUD.adapter.rankTop){ openPanel("rank", rankShell(`<div class="muted small">${CLOUD.err || "Sem conexão."}</div>`)); return; }
  try{
    if(CLOUD.user){ const e = rankEntryFromPack(cloudPack()); if(e) await CLOUD.adapter.rankPut(e); }
    const list = await CLOUD.adapter.rankTop(rankTab, 50);
    renderRank(list);
  }catch(e){ openPanel("rank", rankShell(`<div class="muted small">Não deu para carregar o ranking agora. Tente de novo mais tarde.</div>`)); }
}
function rankShell(body){
  return `<div class="pbox" style="max-width:520px"><div class="phead"><span>🏅 Ranking</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="tabs"><button data-act="rtab" data-t="tower" class="${rankTab === "tower" ? "on" : ""}">🗼 Torre</button><button data-act="rtab" data-t="arauto" class="${rankTab === "arauto" ? "on" : ""}">🔥 Arauto</button></div>
    ${!CLOUD.user && cloudEnabled() ? `<div class="muted small">Entre na sua Conta na nuvem (☁️ no menu de pausa) para aparecer no ranking.</div>` : ""}<div class="vbody">${body}</div></div>`;
}
function renderRank(list){
  const me = CLOUD.user && CLOUD.user.uid;
  const rows = (list || []).map((r, i) => `<div class="srow ${r.uid === me ? "mrare" : ""}"><b style="width:28px;text-align:center">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</b><div class="nm"><b>${esc(r.name)}</b><span class="small muted">${CLASSES[r.cls] ? CLASSES[r.cls].icon + " " + CLASSES[r.cls].nome : ""} · Nv ${r.lvl}</span></div><b>${rankTab === "tower" ? `Andar ${r.tower}` : `${r.arauto} vitórias`}</b></div>`).join("");
  openPanel("rank", rankShell(rows || `<div class="muted small">Ninguém no ranking ainda. Seja o primeiro!</div>`));
}
$("panel").addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if(!el) return; const a = el.dataset.act;
  if(a === "dlygo") dlyGo();
  else if(a === "rankopen") openRank();
  else if(a === "rtab"){ rankTab = el.dataset.t; openRank(); } });
