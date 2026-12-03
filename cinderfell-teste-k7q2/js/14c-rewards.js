"use strict";
/* =========================================================
   RECOMPENSAS: CONQUISTAS 🏆 E PRESENTE DIÁRIO 🎁 (calendário de 7 dias)
   - Conquistas são de cada personagem (G.story.ach).
   - As Brasas das conquistas só são dadas uma vez por aparelho/conta (vip().achB);
     num segundo personagem a mesma conquista dá ouro no lugar.
   - O presente diário é da conta (vip().cal) e vai para o herói que estiver jogando.
   ========================================================= */
function achData(){ const st = G.story; return st.ach || (st.ach = { c: {}, done: {}, got: {} }); }
function achCount(k, n = 1){ if(!G.story) return; const c = achData().c; c[k] = (c[k] || 0) + n; }
const maxUp = () => { let m = 0; for(const k in G.eq || {}){ const it = G.eq[k]; if(it && typeof it === "object") m = Math.max(m, it.up || 0); } for(const s of G.inv) if(s.eq) m = Math.max(m, s.eq.up || 0); return m; };
const runeTotal = () => { let n = 0; for(const k in AREAS) n += (AREAS[k].runes || []).length; return n; };
const runesOn = () => Object.keys(G.story.runes || {}).length;
const questsDone = () => { const q = G.story.q || {}; return Object.keys(q).filter(id => QUESTS[id] && q[id].done).length; };
const bestOver = n => Object.values(G.story.best || {}).filter(o => o.k >= n).length;
const petsN = () => (G.pets || []).length;
const petEvo = () => (G.pets || []).some(p => petStage(p.lvl) >= 1) ? 1 : 0;
const cnt = k => (achData().c[k] || 0);
const flag = v => v ? 1 : 0;

/* r: recompensa { g: ouro, it: [id, q], b: Brasas, eq: raridade mínima } */
const ACH_CAT = [["⚔️", "Combate"], ["📈", "Evolução"], ["🌍", "Mundo e missões"], ["🗼", "Torre"]];
const ACHS = [
  { id: "k100",   cat: 0, ic: "🗡️", n: "Caçador",            d: "Derrote 100 monstros.",                     need: 100,  cur: () => cnt("kills"), r: { g: 200 } },
  { id: "k500",   cat: 0, ic: "⚔️", n: "Exterminador",       d: "Derrote 500 monstros.",                     need: 500,  cur: () => cnt("kills"), r: { g: 500, it: ["orbe", 2] } },
  { id: "k2000",  cat: 0, ic: "💀", n: "Lenda da Caça",      d: "Derrote 2.000 monstros.",                   need: 2000, cur: () => cnt("kills"), r: { b: 10, it: ["orbe_chefe", 1] } },
  { id: "el10",   cat: 0, ic: "⭐", n: "Caçador de Elites",  d: "Derrote 10 monstros de elite.",             need: 10,   cur: () => cnt("elites"), r: { eq: 2 } },
  { id: "el50",   cat: 0, ic: "🌟", n: "Terror das Elites",  d: "Derrote 50 monstros de elite.",             need: 50,   cur: () => cnt("elites"), r: { b: 10 } },
  { id: "grukk",  cat: 0, ic: "👹", n: "Fim da Horda",       d: "Derrote Grukk, o Líder Goblin.",            need: 1,    cur: () => flag(G.story.boss_grukk), r: { g: 300 } },
  { id: "skarn",  cat: 0, ic: "👑", n: "Regicida",           d: "Derrote Skarn, o Rei da Toca.",             need: 1,    cur: () => flag(G.story.boss_skarn), r: { it: ["orbe", 2] } },
  { id: "skarn5", cat: 0, ic: "🕳️", n: "Freguês da Toca",    d: "Derrote Skarn 5 vezes.",                    need: 5,    cur: () => G.story.skarnKills || 0, r: { it: ["orbe_chefe", 1] } },
  { id: "guard",  cat: 0, ic: "🗿", n: "Colosso Caído",      d: "Derrote o Guardião de Aldor.",              need: 1,    cur: () => flag(G.story.boss_guardiao), r: { b: 5 } },
  { id: "kharrak", cat: 0, ic: "🪲", n: "Quebra-Carapaça",    d: "Derrote Kharrak, o Besouro de Ferro.",      need: 1,    cur: () => flag(G.story.boss_kharrak), r: { it: ["orbe", 3] } },
  { id: "vesper", cat: 0, ic: "🕷️", n: "A Rainha das Teias",  d: "Derrote Vésper, a Rainha das Teias.",       need: 1,    cur: () => flag(G.story.boss_vesper), r: { b: 10 } },
  { id: "arauto1", cat: 0, ic: "🔥", n: "Caçador de Cinzas",  d: "Derrote o Arauto das Cinzas no evento (12h e 20h).", need: 1, cur: () => cnt("arauto"), r: { it: ["orbe_chefe", 1] } },
  { id: "arauto10", cat: 0, ic: "☄️", n: "Apaga-Meteoros",    d: "Derrote o Arauto das Cinzas 10 vezes.",     need: 10,   cur: () => cnt("arauto"), r: { b: 15 } },
  { id: "pesadelo", cat: 0, ic: "💀", n: "Pesadelo Vivo",      d: "Derrote um chefe na dificuldade Pesadelo.", need: 1,    cur: () => cnt("nightmareBoss"), r: { b: 10 } },
  { id: "colosso", cat: 0, ic: "💎", n: "Coração de Cristal", d: "Derrote o Colosso de Cristal, na Mina Abandonada.", need: 1, cur: () => flag(G.story.colossoKills), r: { it: ["orbe", 2] } },
  { id: "dead1",  cat: 0, ic: "🪦", n: "Faz Parte",          d: "Caia em batalha pela primeira vez.",        need: 1,    cur: () => cnt("deaths"), r: { it: ["pocao", 3] } },
  { id: "lv5",    cat: 1, ic: "5️⃣", n: "Aventureiro",        d: "Chegue ao nível 5.",                        need: 5,    cur: () => G.P.lvl, r: { g: 150 } },
  { id: "lv10",   cat: 1, ic: "🔟", n: "Veterano",           d: "Chegue ao nível 10.",                       need: 10,   cur: () => G.P.lvl, r: { it: ["pocao_g", 3] } },
  { id: "lv15",   cat: 1, ic: "🎖️", n: "Herói",              d: "Chegue ao nível 15.",                       need: 15,   cur: () => G.P.lvl, r: { it: ["orbe", 3] } },
  { id: "lv20",   cat: 1, ic: "🏅", n: "Campeão de Eldoria", d: "Chegue ao nível 20.",                       need: 20,   cur: () => G.P.lvl, r: { b: 10 } },
  { id: "up3",    cat: 1, ic: "🔨", n: "Aprendiz de Ferreiro", d: "Tenha um equipamento +3.",               need: 3,    cur: () => maxUp(), r: { g: 300 } },
  { id: "up5",    cat: 1, ic: "⚒️", n: "Obra-Prima",         d: "Tenha um equipamento +5.",                  need: 5,    cur: () => maxUp(), r: { b: 15 } },
  { id: "ench1",  cat: 1, ic: "✨", n: "Toque Antigo",       d: "Encante sua arma no Monumento dos Antigos.", need: 1,   cur: () => ench() ? ench().t : 0, r: { it: ["orbe", 2] } },
  { id: "ench3",  cat: 1, ic: "🔥", n: "Poder Desperto",     d: "Chegue ao encantamento nível 3.",           need: 3,    cur: () => ench() ? ench().t : 0, r: { b: 15 } },
  { id: "leg",    cat: 1, ic: "♛",  n: "Lendário!",          d: "Encontre um item lendário.",                need: 1,    cur: () => cnt("legend"), r: { b: 10 } },
  { id: "pet2",   cat: 1, ic: "🐾", n: "Melhores Amigos",    d: "Tenha 2 pets.",                             need: 2,    cur: () => petsN(), r: { it: ["petisco", 2] } },
  { id: "petevo", cat: 1, ic: "🐺", n: "Crescendo Juntos",   d: "Evolua um pet.",                            need: 1,    cur: () => petEvo(), r: { it: ["petisco", 1] } },
  { id: "pets4",  cat: 1, ic: "🐉", n: "Zoológico",          d: "Tenha os 4 pets.",                          need: 4,    cur: () => petsN(), r: { b: 10 } },
  { id: "runes",  cat: 2, ic: "🔷", n: "Viajante",           d: "Ative todas as Pedras Rúnicas.",            need: () => runeTotal(), cur: () => runesOn(), r: { g: 300 } },
  { id: "best10", cat: 2, ic: "📖", n: "Estudioso",          d: "Derrote 10 monstros de 10 espécies diferentes.", need: 10, cur: () => bestOver(BEST_TIERS[0]), r: { it: ["orbe", 2] } },
  { id: "q3",     cat: 2, ic: "🤝", n: "Bom Vizinho",        d: "Conclua 3 missões secundárias.",            need: 3,    cur: () => questsDone(), r: { g: 200 } },
  { id: "q7",     cat: 2, ic: "🏡", n: "Herói de Pedraverde", d: "Conclua as 7 missões secundárias.",        need: 7,    cur: () => questsDone(), r: { b: 15 } },
  { id: "d10",    cat: 2, ic: "📋", n: "Rotina de Herói",    d: "Entregue 10 missões diárias.",              need: 10,   cur: () => G.story.dailies || 0, r: { b: 10 } },
  { id: "rep",    cat: 2, ic: "❤️", n: "Ídolo da Vila",      d: "Chegue à reputação máxima em Pedraverde.",  need: () => REP_LV[REP_LV.length - 1][0], cur: () => rep(), r: { b: 10 } },
  { id: "teo",    cat: 2, ic: "🧒", n: "Herói do Teo",       d: "Resgate o Teo da jaula de Grukk.",          need: 1,    cur: () => flag(G.story.teo), r: { g: 200 } },
  { id: "chaves", cat: 2, ic: "🔑", n: "As Três Chaves",     d: "Junte as 3 Chaves Rúnicas de Aldor.",       need: 3,    cur: () => G.story.stage >= 5 || G.story.ruins >= 1 ? 3 : keysCount(), r: { b: 10 } },
  { id: "amigos", cat: 2, ic: "📚", n: "Amigo de Todos",     d: "Conclua as histórias do Pip, do Gorim e da família do Brom.", need: 3, cur: () => ["fogos_pip", "gor3", "nina3"].filter(id => qState(id) === "done").length, r: { b: 15 } },
  { id: "diario", cat: 2, ic: "📖", n: "Diário da Tecelã", d: "Leia as 5 páginas do diário da Vésper no Ninho da Rainha.", need: 5, cur: () => Object.keys((G.story.c2 && G.story.c2.pages) || {}).length, r: { b: 10 } },
  { id: "veumenor", cat: 2, ic: "🪢", n: "O Véu Menor", d: "Desfaça os três nós de seda e encontre a câmara secreta do Ninho.", need: 1, cur: () => cnt("veuMenor"), r: { it: ["orbe_chefe", 1] } },
  { id: "viuva", cat: 0, ic: "🕷️", n: "Caçador da Viúva", d: "Derrote a Viúva Prateada, que só aparece em algumas noites no Bosque das Teias.", need: 1, cur: () => cnt("viuva"), r: { b: 10 } },
  { id: "perf25", cat: 0, ic: "💨", n: "Dança das Sombras", d: "Faça 25 esquivas perfeitas (role bem na hora do golpe).", need: 25, cur: () => cnt("perfect"), r: { b: 5 } },
  { id: "block50", cat: 0, ic: "🛡️", n: "Muralha", d: "Bloqueie 50 golpes com um escudo.", need: 50, cur: () => cnt("blocks"), r: { g: 400 } },
  { id: "chg50", cat: 0, ic: "⚡", n: "Golpe Pesado", d: "Solte 50 golpes pesados completos (segure 💥 até o anel encher).", need: 50, cur: () => cnt("charged"), r: { it: ["orbe", 2] } },
  { id: "arsenal", cat: 1, ic: "🗡️", n: "Arsenal Completo", d: "Equipe todos os tipos de arma da sua classe (espada, machado e lança · arco e besta · cajado, varinha e orbe).", need: 1, cur: () => { const u = new Set([...(G.story.wtUsed || []), WT_DEF[G.P.cls]]); return [...new Set(WT_POOL[G.P.cls])].every(w => u.has(w)) ? 1 : 0; }, r: { b: 8 } },
  { id: "seaall", cat: 1, ic: "🎁", n: "Espírito da Época", d: "Ache todos os presentes escondidos de um dia, em uma época especial (Natal, Carnaval, Páscoa, Junina ou Halloween).", need: 1, cur: () => cnt("seaAll"), r: { b: 5 } },
  { id: "seaboss3", cat: 0, ic: "🎄", n: "Caçador de Época", d: "Derrote 3 chefes de época (Krampus, Rei Momo, Coelho Sombrio, Espantalho Rei ou Rei Abóbora).", need: 3, cur: () => cnt("seaBoss"), r: { b: 8 } },
  { id: "merc5", cat: 1, ic: "🧳", n: "Freguês do Zarek", d: "Compre 5 itens do Mercador Viajante.", need: 5, cur: () => cnt("mercBuy"), r: { g: 600 } },
  { id: "dly7", cat: 0, ic: "⚔️", n: "Desafiante", d: "Vença o Desafio do Dia 7 vezes.", need: 7, cur: () => cnt("dly"), r: { b: 10 } },
  { id: "post20", cat: 0, ic: "🟡", n: "Quebra-Postura", d: "Quebre a postura de chefes, campeões ou elites 20 vezes.", need: 20, cur: () => cnt("postBreak"), r: { b: 8 } },
  { id: "gourd3", cat: 1, ic: "🍶", n: "Cabaça Abençoada", d: "Melhore a cabaça com a Lia 3 vezes.", need: 3, cur: () => cnt("gourdUp"), r: { g: 800 } },
  { id: "conjunto", cat: 1, ic: "🛡️", n: "Vestido para Matar", d: "Equipe as 4 peças de um conjunto (Kharrak, Tecelã ou Cinzas).", need: 1, cur: () => flag(typeof SETS !== "undefined" && Object.keys(SETS).some(k => setOn(k, 4))), r: { b: 15 } },
  { id: "acampamento", cat: 2, ic: "⛺", n: "Amigo do Acampamento", d: "Conclua as 6 missões do acampamento do Bosque das Teias.", need: 6, cur: () => ["coruja", "teresa1", "teresa2", "davi1", "davi2", "olavo1"].filter(id => qState(id) === "done").length, r: { b: 15 } },
  { id: "cap2a",  cat: 2, ic: "🕸️", n: "O Véu de Prata",     d: "Conclua a Parte 1 do Capítulo 2.",         need: 1,    cur: () => flag(G.story.stage >= 6), r: { b: 20 } },
  { id: "cap1",   cat: 2, ic: "📜", n: "Capítulo 1",         d: "Conclua a história do Capítulo 1.",         need: 1,    cur: () => flag(G.story.stage >= 5), r: { b: 20 } },
  { id: "gold5k", cat: 2, ic: "💰", n: "Bolso Cheio",        d: "Tenha 5.000 de ouro de uma vez.",           need: 5000, cur: () => G.P.gold, r: { it: ["pocao_g", 5] } },
  { id: "cal7",   cat: 2, ic: "🎁", n: "Fiel",               d: "Receba o presente do 7º dia.",              need: 1,    cur: () => cnt("cal7"), r: { it: ["orbe", 2] } },
  { id: "tw5",    cat: 3, ic: "🗼", n: "Primeiros Degraus",  d: "Vença o andar 5 da Torre dos Desafios.",    need: 5,    cur: () => twData().best, r: { g: 300 } },
  { id: "tw10",   cat: 3, ic: "🧗", n: "Escalador",          d: "Vença o andar 10 da Torre.",                need: 10,   cur: () => twData().best, r: { it: ["orbe", 3] } },
  { id: "tw20",   cat: 3, ic: "🦅", n: "Acima das Nuvens",   d: "Vença o andar 20 da Torre.",                need: 20,   cur: () => twData().best, r: { b: 10 } },
  { id: "tw30",   cat: 3, ic: "🌌", n: "Topo do Mundo?",     d: "Vença o andar 30 da Torre.",                need: 30,   cur: () => twData().best, r: { b: 20 } },
  { id: "champ5", cat: 3, ic: "🏆", n: "Mata-Campeões",      d: "Derrote 5 Campeões da Torre.",              need: 5,    cur: () => cnt("champs"), r: { it: ["orbe_chefe", 1] } }
];
const ACH_BY_ID = {}; for(const a of ACHS) ACH_BY_ID[a.id] = a;
const achNeed = a => typeof a.need === "function" ? a.need() : a.need;
function achProg(a){ try{ return Math.min(achNeed(a), a.cur() || 0); }catch(e){ return 0; } }
function achReady(){ const A = achData(); return ACHS.filter(a => A.done[a.id] && !A.got[a.id]).length; }

/* Verifica de tempos em tempos (barato) */
let achT = 0;
function updateAch(dt){
  if(!G.P || !G.story) return;
  achT -= dt; if(achT > 0) return; achT = 1;
  const A = achData(), fresh = [];
  if(!A.init){ // primeira vez: conta o que já foi caçado (bestiário) e marca em silêncio o que já estava feito
    let k = 0; for(const o of Object.values(G.story.best || {})) k += o.k || 0;
    A.c.kills = Math.max(A.c.kills || 0, k);
  }
  for(const a of ACHS){
    if(A.done[a.id]) continue;
    if(achProg(a) >= achNeed(a)){ A.done[a.id] = Date.now(); fresh.push(a); }
  }
  if(!A.init){ A.init = true; if(fresh.length) toast(`🏆 Você já tem ${fresh.length} conquista(s)! Receba os prêmios no botão 🏆.`); }
  else if(fresh.length){
    SFX.level(); haptic("success");
    toast(fresh.length === 1 ? `🏆 Conquista: ${fresh[0].n}! Receba o prêmio no botão 🏆.` : `🏆 ${fresh.length} conquistas novas! Veja no botão 🏆.`);
    floatText(G.P.x, G.P.y - 36, "🏆 " + fresh[0].n, "#ffe066", true);
  }
  towerUnlockCheck();
  $("btnAch").classList.toggle("badge", achReady() > 0 || calCanClaim());
}
function rewardText(r){
  const p = [];
  if(r.b) p.push(`🔥 ${r.b}`);
  if(r.g) p.push(`💰 ${r.g}`);
  if(r.it) p.push(`${r.it[1]}× ${ITEMS[r.it[0]].n}`);
  if(r.eq) p.push(`equipamento ${RAR[r.eq].n.toLowerCase()} ou melhor`);
  return p.join(" + ");
}
/* Entrega uma recompensa; o que não cabe na mochila cai no chão */
function grantReward(r, src){
  const P = G.P;
  if(r.g){ P.gold += r.g; floatText(P.x, P.y - 22, `+${r.g} ouro`, "#ffe066"); }
  if(r.it){ const left = addItem(r.it[0], r.it[1]); for(let i = 0; i < left; i++) addDrop(P.x, P.y, "item", r.it[0]); if(left) toast("🎒 Mochila cheia: o resto ficou no chão."); }
  if(r.eq){ const it = genItem({ minR: r.eq, lv: P.lvl, boost: 1.5 }); if(!addEquip(it)) dropEquip(P.x, P.y, it); }
  if(r.b){
    const v = vip(); v.achB = v.achB || {};
    if(src && v.achB[src]){ const g = r.b * 20; P.gold += g; floatText(P.x, P.y - 30, `+${g} ouro`, "#ffe066"); }
    else { if(src) v.achB[src] = true; addBrasas(r.b); }
  }
  SFX.coin(); saveVip(); save();
}
function claimAch(id){
  const A = achData(), a = ACH_BY_ID[id];
  if(!a || !A.done[id] || A.got[id]) return;
  A.got[id] = Date.now();
  const v = vip(), dup = a.r.b && v.achB && v.achB[id];
  grantReward(a.r, "ach:" + id);
  SFX.level();
  toast(dup ? `🏆 ${a.n}: as Brasas desta conquista já saíram em outro herói, então viraram 💰 ${a.r.b * 20} de ouro.` : `🏆 ${a.n}: ${rewardText(a.r)}`);
}

/* ---------- Presente diário (7 dias) ---------- */
const CAL = [
  { ic: "💰", r: () => ({ g: calGold(1), it: ["pocao", 3] }) },
  { ic: "💧", r: () => ({ it: ["eter", 3] }), extra: ["orbe", 2] },
  { ic: "💰", r: () => ({ g: calGold(2), it: ["pocao_g", 2] }) },
  { ic: "🍖", r: () => ({ it: ["petisco", 1] }), extra: ["orbe", 3] },
  { ic: "🛡️", r: () => ({ g: calGold(3), eq: 2 }) },
  { ic: "🔮", r: () => ({ it: ["orbe", 5] }), extra: ["pocao_g", 3] },
  { ic: "🔥", r: () => ({ b: 25, eq: 3 }), extra: ["orbe_chefe", 1], big: true }
];
function calGold(k){ return Math.round((50 + (G.P ? G.P.lvl : 1) * 20) * k); }
function calData(){ const v = vip(); return v.cal || (v.cal = { day: 0, last: null, cycles: 0, seen: null }); }
function calCanClaim(){ return !!G.P && G.story && G.story.stage >= 1 && calData().last !== dateKey(); }
function calRewardText(i){ const c = CAL[i], r = c.r(); return rewardText(r) + (c.extra ? ` + ${c.extra[1]}× ${ITEMS[c.extra[0]].n}` : ""); }
function claimCal(){
  if(!calCanClaim()) return;
  const C = calData(), i = C.day, c = CAL[i];
  grantReward(c.r(), null);
  if(c.extra) grantReward({ it: c.extra }, null);
  C.last = dateKey(); C.day = (i + 1) % 7; if(i === 6){ C.cycles++; achCount("cal7"); }
  saveVip(); save(); SFX.level(); haptic("success");
  burst(G.P.x, G.P.y - 8, 30, "#ffe066", 90);
  toast(`🎁 Presente do dia ${i + 1}: ${calRewardText(i)}`);
}
/* Abre sozinho na primeira entrada do dia (fora de combate e do tutorial) */
function calAuto(n = 0){
  if(!calCanClaim() || G.story.stage < 2 || calData().seen === dateKey()) return;
  const busy = G.mode !== "play" || G.boss || G.raid || inTower() || G.enemies.some(e => !e.dead && e.aggro && dist(e, G.P) < 140);
  if(busy){ if(n < 15) G.timers.push({ t: 4, fn: () => calAuto(n + 1) }); return; }
  const C = calData();
  C.seen = dateKey(); saveVip();
  achTab = "cal"; openAch();
}

/* ---------- Painel ---------- */
let achTab = "ach", achCat = 0;
function openAch(){
  if(G.mode !== "play") return;
  G.mode = "panel"; SFX.page(); renderAch();
}
function renderAch(){
  const A = achData(), ready = achReady(), canCal = calCanClaim();
  const tabs = `<div class="tabs"><button data-act="atab" data-t="ach" class="${achTab === "ach" ? "on" : ""}">🏆 Conquistas${ready ? ` <i class="dot">${ready}</i>` : ""}</button><button data-act="atab" data-t="cal" class="${achTab === "cal" ? "on" : ""}">🎁 Presente diário${canCal ? ` <i class="dot">!</i>` : ""}</button><button data-act="atab" data-t="pass" class="${achTab === "pass" ? "on" : ""}">🎟️ Temporada${typeof passReady === "function" && passReady() ? ` <i class="dot">!</i>` : ""}</button></div>`;
  let body = "";
  if(achTab === "ach"){
    const total = ACHS.length, done = ACHS.filter(a => A.done[a.id]).length;
    const cats = `<div class="seg" style="margin:6px 0">${ACH_CAT.map(([ic, n], i) => { const r = ACHS.filter(a => a.cat === i && A.done[a.id] && !A.got[a.id]).length; return `<button data-act="acat" data-i="${i}" class="${achCat === i ? "on" : ""}">${ic} ${n}${r ? " •" : ""}</button>`; }).join("")}</div>`;
    const list = ACHS.filter(a => a.cat === achCat).sort((a, b) => (A.got[a.id] ? 1 : 0) - (A.got[b.id] ? 1 : 0) || (A.done[b.id] ? 1 : 0) - (A.done[a.id] ? 1 : 0)).map(a => {
      const need = achNeed(a), cur = achProg(a), pct = Math.round(cur / need * 100), isDone = !!A.done[a.id], got = !!A.got[a.id];
      return `<div class="srow ach ${got ? "got" : isDone ? "ready" : ""}"><span style="font-size:24px">${a.ic}</span><div class="nm"><b>${a.n}</b><span class="small muted">${a.d}</span>
        ${!isDone && need > 1 ? `<div class="bar bxp" style="margin-top:3px"><i style="width:${pct}%"></i></div><span class="small muted">${cur.toLocaleString("pt-BR")} / ${need.toLocaleString("pt-BR")}</span>` : ""}
        <span class="small up">Prêmio: ${rewardText(a.r)}</span></div>
        ${got ? `<span class="up small">✓ Recebido</span>` : isDone ? `<button class="btn mini" data-act="aclaim" data-id="${a.id}">Receber</button>` : `<span class="muted small">${pct}%</span>`}</div>`;
    }).join("");
    body = `<div class="muted small">${done} de ${total} conquistas · As Brasas de cada conquista são dadas uma vez por aparelho.</div>${cats}${list}`;
  } else if(achTab === "pass"){ body = passHtml();
  } else {
    const C = calData(), today = canCal ? C.day : (C.day + 6) % 7;
    body = `<div class="muted small">Entre um dia por vez para receber o próximo presente. Não precisa ser em dias seguidos: o calendário só avança quando você recebe. O 7º dia é o maior!</div>
      <div class="calgrid">${CAL.map((c, i) => { const past = canCal ? i < C.day : i <= today, cur = canCal && i === C.day;
        return `<div class="calcell ${past ? "past" : ""} ${cur ? "cur" : ""} ${c.big ? "big" : ""}"><b>Dia ${i + 1}</b><div class="cic">${past ? "✅" : c.ic}</div><span class="small">${calRewardText(i)}</span></div>`; }).join("")}</div>
      ${canCal ? `<button class="btn" data-act="acal" style="margin-top:8px">🎁 Receber o presente do dia ${C.day + 1}</button>` : `<div class="muted small" style="margin-top:8px">Presente de hoje já recebido. Volte amanhã para o dia ${C.day + 1}!</div>`}
      ${C.cycles ? `<div class="muted small">Semanas completas: ${C.cycles}</div>` : ""}`;
  }
  openPanel("ach", `<div class="pbox" style="max-width:620px">
    <div class="phead"><span>🏆 Recompensas</span><button class="xbtn" data-act="close">✕</button></div>${tabs}<div class="vbody">${body}</div></div>`);
}
function achAction(act, el){
  if(act === "atab"){ achTab = el.dataset.t; SFX.click(); return renderAch(); }
  if(act === "acat"){ achCat = +el.dataset.i; SFX.click(); return renderAch(); }
  if(act === "aclaim"){ claimAch(el.dataset.id); return renderAch(); }
  if(act === "acal"){ claimCal(); return renderAch(); }
}
