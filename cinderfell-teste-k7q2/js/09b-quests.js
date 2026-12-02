"use strict";
/* =========================================================
   MISSÕES: SECUNDÁRIAS, DIÁRIAS (COM ESPECIAIS), REPUTAÇÃO,
   ESCOLHAS NO DIÁLOGO, DIÁRIO E QUADRO DE AVISOS
   ========================================================= */

/* ---------- Reputação com a Vila de Pedraverde ---------- */
const REP_LV = [[0, "Desconhecido", 0], [40, "Conhecido", .05], [120, "Amigo da Vila", .1], [250, "Herói de Pedraverde", .15]];
function rep(){ return G.story ? G.story.rep || 0 : 0; }
function repLv(){ let L = REP_LV[0]; for(const r of REP_LV) if(rep() >= r[0]) L = r; return L; }
function repNext(){ return REP_LV.find(r => r[0] > rep()); }
function addRep(n){
  if(!n) return;
  const before = repLv(); G.story.rep = Math.max(0, rep() + n);
  const P = G.P; floatText(P.x, P.y - 38, (n > 0 ? "+" : "") + n + " reputação", n > 0 ? "#ffd27a" : "#ff8080", true);
  const after = repLv();
  if(after !== before && n > 0) G.timers.push({ t: 1.2, fn: () => { SFX.level(); toast(`🏅 Reputação: agora você é "${after[1]}" em Pedraverde! Desconto de ${Math.round(after[2] * 100)}% nas lojas.`); } });
}
function priceBuy(p){ return Math.max(1, Math.ceil(p * (1 - repLv()[2]))); }

/* ---------- Escolhas no diálogo ---------- */
// ask(nome, texto, [[rótulo, função], ...])
function ask(name, text, opts){ say([[name, text]]); DLG.choices = opts; }
function showChoices(){
  const box = $("dChoices"); if(!DLG || !DLG.choices){ box.innerHTML = ""; box.classList.add("hidden"); return; }
  box.innerHTML = DLG.choices.map((o, i) => `<button class="btn ${i ? "alt" : ""}" data-ch="${i}">${PC ? `<b class="kk">${i + 1}</b> ` : ""}${o[0]}</button>`).join("");
  box.classList.remove("hidden"); $("dNext").style.display = "none";
}
function pickChoice(i){
  if(!DLG || !DLG.choices || !DLG.choices[i]) return;
  const fn = DLG.choices[i][1]; DLG = null;
  $("dialog").classList.add("hidden"); $("dChoices").classList.add("hidden"); $("dChoices").innerHTML = ""; $("dNext").style.display = "";
  G.mode = "play"; input.atk = false; SFX.click();
  if(fn) fn();
}

/* ---------- Missões secundárias ---------- */
// obj: kill (derrotar), have (ter itens na mochila; take = entregar)
const QUESTS = {
  anel_marta: {
    n: "O Anel da Marta", giver: ["vil1"], req: () => G.story.stage >= 1,
    d: "Um slime enorme engoliu o anel da mãe da Marta perto do lago dos Campos do Leste.",
    obj: [{ k: "have", id: "anel_marta", n: 1, take: true, txt: "Recupere o anel com o Slime Guloso (lago dos Campos)" }],
    offer: [["Ai, {nome}, que desgraça! Eu estava lavando roupa no lago dos Campos..."], ["...e um slime ENORME engoliu o anel da minha mãe! Ele engole tudo que brilha."]],
    accept: "Eu recupero o seu anel!", remind: "O slime guloso fica perto do lago, a oeste da estrada dos Campos. Tome cuidado!",
    done: [["Meu anel! Você conseguiu! Obrigada, obrigada!"], ["Tome, este anel era do meu falecido marido, um caçador de tesouros. Ele dizia que o tesouro sempre vinha até ele..."]],
    reward: { xp: 80, uq: "saqueador", rep: 30 }
  },
  horta_juca: {
    n: "Praga na Horta", giver: ["vil2"], req: () => G.story.stage >= 1,
    d: "Javalis estão destruindo as plantações nos Campos do Leste.",
    obj: [{ k: "kill", t: "javali", n: 5, txt: "Derrote Javalis nos Campos" }],
    offer: [["Esses javalis malditos! Toda noite eles reviram as plantações dos Campos."], ["Se ninguém der um jeito, não vai sobrar nada para a colheita."]],
    accept: "Deixa comigo!", haggle: "Quanto você paga?",
    remind: "Os javalis raspam a pata no chão antes de correr. Desvie e eles batem na parede!",
    done: [["Ufa! Agora sim a horta vai crescer em paz. Tome, é merecido!"]],
    reward: { xp: 60, gold: 60, items: [["pocao", 3]], rep: 20 }
  },
  flores_lia: {
    n: "Flores da Lua", giver: ["lia"], req: () => G.story.stage >= 1,
    d: "A Lia precisa de Flores da Lua para um remédio. Elas só abrem à noite, nos Campos do Leste.",
    obj: [{ k: "have", id: "flor_lua", n: 5, take: true, txt: "Colha Flores da Lua nos Campos (só à noite)" }],
    offer: [["Preciso preparar um remédio forte, mas me faltam Flores da Lua."], ["Elas crescem nos Campos e só abrem à noite, brilhando azuladas. Pode colher 5 para mim?"]],
    accept: "Vou colher as flores.", remind: "Lembre: as Flores da Lua só abrem à noite. De dia parecem botões fechados.",
    done: [["Que lindas! Com elas faço o melhor remédio de Eldoria. Leve estas, você vai precisar."]],
    reward: { xp: 70, items: [["pocao_g", 3]], rep: 25 }
  },
  ronda_tomas: {
    n: "A Fera do Portão", giver: ["tomas", "rui"], req: () => G.story.stage >= 1,
    d: "Um Lobo Alfa está atacando viajantes perto do portão dos Campos.",
    obj: [{ k: "kill", t: "lobo_alfa", n: 1, txt: "Derrote o Lobo Alfa dos Campos" }],
    offer: [["Ei, você! Um Lobo Alfa anda atacando os viajantes perto deste portão."], ["Ele chama a matilha inteira quando uiva. Eu não posso sair do posto... você daria conta?"]],
    accept: "Eu cuido do Alfa.", remind: "O Lobo Alfa fica no lado leste dos Campos, perto do portão. Derrote-o antes dos outros lobos!",
    done: [["O Alfa caiu? Você é corajoso! Pegue isto do arsenal da guarda."]],
    reward: { xp: 90, equip: { minR: 2 }, rep: 25 }
  },
  encomenda_bento: {
    n: "Encomenda do Bento", giver: ["bento", "pip"], req: () => G.story.stage >= 1,
    d: "O Bento recebeu uma grande encomenda de peles e presas de um mercador de Valtor.",
    obj: [{ k: "have", id: "pele", n: 6, take: true, txt: "Pele de Lobo" }, { k: "have", id: "presa", n: 3, take: true, txt: "Presa de Javali" }],
    offer: [["Negócio da China, {nome}! Um mercador de Valtor quer peles de lobo e presas de javali."], ["Traga 6 Peles de Lobo e 3 Presas de Javali e eu pago muito melhor que o normal!"]],
    accept: "Fechado!", remind: null,
    done: [["Perfeito! O mercador vai adorar. Aqui está o pagamento... e uma bolsa que sobrou no estoque."]],
    reward: { xp: 50, gold: 120, equip: { slot: "mochila", r: 2 }, rep: 20 }
  },
  sopa_brom: {
    n: "O Ensopado Especial", giver: ["brom", "nina"], req: () => G.story.stage >= 1,
    d: "O Brom quer fazer seu famoso ensopado especial, que leva asas de morcego.",
    obj: [{ k: "have", id: "asa", n: 4, take: true, txt: "Asa de Morcego (morcegos saem à noite)" }],
    offer: [["Meu ensopado especial é famoso até em Valtor! Mas o ingrediente secreto acabou..."], ["Asas de morcego! Eles saem nos Campos à noite. Me traz 4?"]],
    accept: "Vou caçar morcegos.", remind: null,
    done: [["Hahaha! Hoje à noite tem ensopado especial! Obrigado, amigo."], ["E daqui pra frente, o quarto da taverna é por conta da casa!"]],
    reward: { xp: 60, gold: 70, items: [["pocao_g", 2]], rep: 20, flag: "freeRoom" }
  },
  pip1: {
    n: "Um Estilingue para o Pip", giver: ["pip"], req: () => G.story.stage >= 1,
    d: "O Pip quer virar aventureiro e precisa de um estilingue. Ele sabe montar um com gosma e presas.",
    obj: [{ k: "have", id: "gosma", n: 5, take: true, txt: "Gosma de Slime" }, { k: "have", id: "presa", n: 2, take: true, txt: "Presa de Javali" }],
    offer: [["{nome}! Posso te contar um segredo? Eu não quero ser vendedor a vida toda. Quero ser AVENTUREIRO!"], ["Todo aventureiro começa com uma arma. Com 5 gosmas de slime e 2 presas de javali eu monto um estilingue! Me ajuda?"]],
    accept: "Vou buscar os materiais.", remind: null,
    done: [["Gosma pra liga, presa pro cabo... PRONTO! O estilingue mais bonito de Pedraverde!"], ["*plic!* ...Acertei a placa da loja. Não conta pro Bento, tá? Toma, pelo trabalho."]],
    reward: { xp: 50, gold: 40, rep: 10 }
  },
  pip2: {
    n: "A Caçada Noturna", giver: ["pip"], req: () => G.story.stage >= 2 && qState("pip1") === "done",
    d: "O Pip quer ver um aventureiro de verdade caçando morcegos à noite nos Campos.",
    obj: [{ k: "kill", t: "morcego", n: 5, txt: "Derrote Morcegos (Campos, à noite)" }],
    offer: [["Agora que tenho estilingue, quero aprender a caçar! Os morcegos dos Campos saem à noite..."], ["Derrota 5 deles? Eu fico olhando lá do portão, bem escondidinho. Juro que não chego perto!"]],
    accept: "Combinado, mas fique no portão!", remind: null,
    done: [["Uau, você viu aquele mergulho? E você PÁ, PÁ, PÁ! Eu anotei tudo no meu caderno de aventuras."], ["Toma um Petisco Mágico que eu guardava. Pro seu pet, claro. Ele também lutou bem!"]],
    reward: { xp: 70, items: [["petisco", 1]], rep: 10 }
  },
  fogos_pip: {
    n: "Os Fogos do Pip", giver: ["pip"], req: () => G.story.stage >= 3 && qState("pip2") === "done",
    d: "O Pip quer fazer fogos de artifício escondido do Bento. Ele precisa de pólvora dos goblins.",
    obj: [{ k: "have", id: "polvora", n: 3, take: true, txt: "Pólvora (Goblins Bombardeiros da floresta)" }],
    offer: [["Psiu! {nome}! Quero fazer fogos de artifício para alegrar a vila..."], ["Mas o Bento NÃO pode saber! Os goblins bombardeiros carregam pólvora. Me traz 3?"]],
    accept: "Segredo nosso.", remind: null,
    choice: true,
    reward: { xp: 80, rep: 0 }
  },
  gor1: {
    n: "Fole Novo para a Forja", giver: ["gorim"], req: () => G.story.stage >= 1,
    d: "O fole da forja do Gorim está furado. Ele precisa de couro e presas para fazer um novo.",
    obj: [{ k: "have", id: "pele", n: 3, take: true, txt: "Pele de Lobo" }, { k: "have", id: "presa", n: 3, take: true, txt: "Presa de Javali" }],
    offer: [["Ouviu esse chiado? É o meu fole, furado que nem peneira. Sem ar, o fogo não esquenta direito."], ["Traga 3 Peles de Lobo e 3 Presas de Javali e eu faço um fole novo. E te devo uma!"]],
    accept: "Vou caçar o material.", remind: "Lobos e javalis vivem nos Campos do Leste. As presas ficam no javali, as peles no lobo... óbvio, né?",
    done: [["Couro bom, presas firmes! Agora sim a forja vai rugir."], ["Meu velho mestre, Hald, dizia que forja com fôlego faz lâmina com alma. Tome, pelo trabalho."]],
    reward: { xp: 60, gold: 60, items: [["orbe", 1]], rep: 15 }
  },
  gor2: {
    n: "O Martelo de Hald", giver: ["gorim"], req: () => qState("gor1") === "done" && !!G.story.minaOpen,
    d: "O mestre do Gorim, Hald, desapareceu no desabamento da Mina Abandonada há vinte anos, com o seu martelo.",
    obj: [{ k: "have", id: "martelo", n: 1, take: true, txt: "Ache o Martelo de Hald (sala do desabamento, Mina Abandonada)" }],
    offer: [["Então o Aldric abriu a mina? Faz vinte anos que ninguém entra lá..."], ["Meu mestre, Hald, desceu para ver uns cristais estranhos e nunca voltou. Se achar o martelo dele, traga para mim. É tudo que eu peço."]],
    accept: "Vou procurar o martelo.", remind: "A sala do desabamento fica a oeste da galeria grande da mina. O martelo tem uma runa de fogo.",
    done: [["É ele... O martelo do mestre Hald. Ainda sinto o calor da runa."], ["Obrigado, {nome}. De verdade. Agora o velho pode descansar em paz."]],
    reward: { xp: 150, gold: 100, rep: 20 }
  },
  gor3: {
    n: "A Lâmina de Hald", giver: ["gorim"], req: () => qState("gor2") === "done",
    d: "Com o martelo do mestre, o Gorim quer forjar uma arma lendária para você.",
    obj: [{ k: "have", id: "cristal", n: 3, take: true, txt: "Cristal da Mina" }, { k: "have", id: "orbe_chefe", n: 1, take: true, txt: "Orbe do Chefe" }],
    offer: [["Andei pensando... O mestre Hald sempre quis forjar uma arma com cristal da mina. Nunca teve a chance."], ["Com o martelo dele, 3 Cristais da Mina e 1 Orbe do Chefe, eu forjo essa arma. Para você."]],
    accept: "Vou buscar os materiais.", remind: "Os Golens de Cristal da mina soltam cristais. O Orbe do Chefe cai de chefes e campeões.",
    done: [["*TANG! TANG! TANG!* ... Pronto. A Lâmina de Hald, forjada com o martelo dele e o fogo da minha forja."], ["Ela é sua, herói. Use bem."]],
    reward: { xp: 180, equip: { slot: "arma", r: 4 }, rep: 25 }
  },
  nina1: {
    n: "Notícias do Tavo", giver: ["brom", "nina"], req: () => G.story.stage >= 2 && !!G.story.raid,
    d: "O Tavo, filho do Brom e irmão da Nina, é soldado de Valtor. A patrulha dele sumiu perto da vila há um mês.",
    obj: [{ k: "flag", f: "tavoTomas", n: 1, txt: "Pergunte ao guarda do portão leste dos Campos sobre a patrulha do Tavo" }],
    offer: [["Você viu como os goblins estão ousados... Isso me lembra o nosso Tavo. Ele é soldado de Valtor."], ["A patrulha dele passou pelos Campos há um mês e nunca mais deu notícia. O guarda do portão deve saber de algo. Pode perguntar?"]],
    accept: "Vou perguntar ao guarda.", remind: null,
    done: [["Para a Floresta Sombria? E acharam um acampamento perto do riacho... Então ainda há esperança."], ["Obrigado por perguntar. Isto é para você."]],
    reward: { xp: 50, gold: 40, rep: 10 }
  },
  nina2: {
    n: "A Insígnia no Riacho", giver: ["brom", "nina"], req: () => qState("nina1") === "done" && G.story.stage >= 3,
    d: "Restos de um acampamento da patrulha do Tavo foram vistos perto do riacho, no sul da Floresta Sombria.",
    obj: [{ k: "have", id: "insignia", n: 1, take: true, txt: "Procure sinais do Tavo no sul da Floresta Sombria" }],
    offer: [["Se há um acampamento perto do riacho da floresta, talvez o Tavo tenha deixado alguma coisa lá."], ["Por favor, procure. Qualquer coisa. Eu preciso saber."]],
    accept: "Vou procurar no riacho.", remind: "O riacho fica no sul da Floresta Sombria, perto da trilha que sai dos Campos.",
    done: [["É a insígnia dele... Olha atrás: tem um mapa riscado com a ponta de uma faca."], ["Uma mina... ao sul dos Campos. Ele foi para a Mina Abandonada! Ele pode estar vivo!"]],
    reward: { xp: 80, gold: 60, rep: 15 }
  },
  nina3: {
    n: "Resgate na Mina", giver: ["brom", "nina"], req: () => qState("nina2") === "done" && !!G.story.minaOpen,
    d: "O mapa na insígnia aponta para a Mina Abandonada. O Tavo pode estar preso lá dentro.",
    obj: [{ k: "flag", f: "tavoFound", n: 1, txt: "Encontre o Tavo na Mina Abandonada (sala do desabamento)" }],
    offer: [["O Aldric abriu a Mina Abandonada? Então é agora ou nunca!"], ["Encontre o nosso Tavo, {nome}. Ele está lá dentro, eu sinto."]],
    accept: "Vou trazer o Tavo de volta.", remind: "O desabamento fica a oeste da galeria grande da mina. Cuidado com os cristais!",
    done: [["TAVO! Ele entrou pela porta mancando, sujo de terra... e rindo! Você trouxe ele de volta!"], ["Isto era dele. Ele insistiu que fosse seu: a Insígnia de Valtor. Que ela te proteja como você protegeu a nossa família."]],
    reward: { xp: 180, uq: "tavo", rep: 30 }
  }
};
function qData(){ return G.story.q || (G.story.q = {}); }
function qState(id){
  const Q = QUESTS[id], s = qData()[id];
  if(s && s.done) return "done";
  if(s) return qReady(id) ? "ready" : "active";
  return Q.req() ? "avail" : "locked";
}
function objProg(o, s){ if(o.k === "flag") return G.story[o.f] ? 1 : 0; return o.k === "kill" ? Math.min(o.n, (s.p && s.p[o.t]) || 0) : Math.min(o.n, count(o.id)); }
function qReady(id){ const Q = QUESTS[id], s = qData()[id]; return !!s && Q.obj.every(o => objProg(o, s) >= o.n); }
function acceptQuest(id, extra){
  qData()[id] = Object.assign({ p: {}, t: Date.now() }, extra || {}); SFX.item();
  toast(`📜 Nova missão: ${QUESTS[id].n}`); if(!G.story.track) G.story.track = id; save();
}
function giveReward(R, n){
  const P = G.P, parts = [];
  if(R.gold){ P.gold += R.gold; parts.push(`${R.gold} de ouro`); SFX.coin(); }
  for(const [id, q] of R.items || []){ if(addItem(id, q)) addDrop(P.x, P.y, "item", id); parts.push(`${q}× ${ITEMS[id].n}`); }
  if(R.uq){ const it = genItem({ uq: R.uq, lv: Math.max(P.lvl, 3) }); giveEquip(it); parts.push(itemName(it)); }
  if(R.equip){ const it = genItem(Object.assign({ lv: P.lvl }, R.equip)); giveEquip(it); parts.push(itemName(it)); }
  if(R.flag) G.story[R.flag] = true;
  if(R.pet && !(G.pets || []).some(p => p.type === R.pet)) G.timers.push({ t: 1.4, fn: () => addPet(R.pet) });
  if(parts.length) toast("🎁 Recebeu: " + parts.join(", "));
  if(R.xp) questXp(R.xp);
  if(R.rep) G.timers.push({ t: .7, fn: () => addRep(R.rep) });
}
function finishQuest(id, R){
  const Q = QUESTS[id], s = qData()[id];
  for(const o of Q.obj) if(o.take) removeItem(o.id, o.n);
  s.done = true; if(G.story.track === id) G.story.track = null;
  giveReward(R || Q.reward); SFX.level(); save();
}
const SHOPKEEPERS = ["bento", "pip", "brom", "nina"];
// Devolve true se a conversa foi de missão
function questTalk(n){
  const nm = n.name, ids = Object.keys(QUESTS).filter(id => QUESTS[id].giver.includes(n.id));
  for(const id of ids) if(qState(id) === "ready"){ turnIn(id, n); return true; }
  if(!SHOPKEEPERS.includes(n.id)) for(const id of ids) if(qState(id) === "active" && QUESTS[id].remind){ const Q = QUESTS[id], s = qData()[id]; say([[nm, Q.remind], ["", "📜 " + Q.obj.map(o => `${o.txt}: ${objProg(o, s)}/${o.n}`).join(" · ")]]); return true; }
  for(const id of ids) if(qState(id) === "avail" && !(n.declined && SHOPKEEPERS.includes(n.id))){ offerQuest(id, n); return true; }
  return false;
}
function offerQuest(id, n){
  const Q = QUESTS[id], nm = n.name, lines = Q.offer.map(l => [nm, l[0]]), last = lines.pop();
  const opts = [[Q.accept, () => acceptQuest(id)]];
  if(Q.haggle) opts.push([Q.haggle, () => ask(nm, "Pagar? Achei que você fazia isso pela vila... Tá bom, tá bom, pago 40 de ouro a mais. Mas não espalhe!", [["Aceitar o dinheiro", () => acceptQuest(id, { haggle: true })], ["Esquece, faço pela vila", () => { acceptQuest(id); addRep(5); }]])]);
  opts.push(["Agora não", () => { n.declined = true; talkTo(n, false, true); }]);
  const run = () => ask(nm, last[1], opts);
  if(lines.length) say(lines, run); else run();
}
function turnIn(id, n){
  const Q = QUESTS[id], nm = n.name, s = qData()[id];
  if(Q.choice) return turnInPip(n);
  let R = Q.reward;
  if(s.haggle) R = Object.assign({}, R, { gold: (R.gold || 0) + 40, rep: Math.max(0, R.rep - 15) });
  say(Q.done.map(l => [nm, l[0]]), () => finishQuest(id, R));
}
function turnInPip(n){
  ask(n.name, "Você trouxe a pólvora?! Me dá, me dá! Ninguém precisa saber...", [
    ["Entregar ao Pip", () => say([[n.name, "Uhuuu! Hoje à noite olhe para o céu da praça!"]], () => { finishQuest("fogos_pip", { xp: 80, gold: 40, rep: 15, flag: "fireworks" }); })],
    ["Contar ao Bento", () => say([[n.name, "O QUÊ? Dedo-duro! Eu só queria alegrar a vila..."], ["Bento, o Mercador", "Pólvora?! Perto da minha loja? Fez bem em me contar, {nome}. Tome uma recompensa."], ["", "O Pip ficou chateado com você."]], () => { G.story.pipMad = true; finishQuest("fogos_pip", { xp: 80, gold: 110, rep: 5 }); })]
  ]);
}
// Marcas sobre as cabeças: "!" missão disponível, "?" pronta para entregar
function questMarkFor(n){
  const mm = mainMark(n); if(mm) return mm;
  if(n.id === "doran" && (G.story.stage === 0 || (G.story.stage === 2 && G.story.raid) || (G.story.stage >= 5 && !G.story.ruinsDone && !G.story.ruins))) return "!";
  let mark = null;
  for(const id in QUESTS){ const Q = QUESTS[id]; if(!Q.giver.includes(n.id)) continue; const s = qState(id); if(s === "ready") return "?"; if(s === "avail") mark = "!"; }
  return mark;
}
function drawQuestMark(x, y, m){
  if(m === "!") return questMark(x, y);
  const yy = y + Math.sin(G.t * 4) * 1.5;
  ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 2.5; ctx.strokeStyle = "#1a1424";
  ctx.strokeText("?", x, yy - 1); ctx.fillStyle = "#7cff9a"; ctx.fillText("?", x, yy - 1);
}
// Eventos: monstro derrotado
function questKill(e){
  const qd = qData();
  for(const id in qd){ const s = qd[id], Q = QUESTS[id]; if(!Q || s.done) continue;
    for(const o of Q.obj) if(o.k === "kill" && o.t === e.type){ s.p[o.t] = (s.p[o.t] || 0) + 1; const v = Math.min(o.n, s.p[o.t]); if(v <= o.n && s.p[o.t] <= o.n) toast(`📜 ${Q.n}: ${o.txt} ${v}/${o.n}${v >= o.n ? " ✔" : ""}`); }
  }
  if(e.type === "slime_guloso" && qd.anel_marta && !qd.anel_marta.done && !count("anel_marta")) addDrop(e.x, e.y, "item", "anel_marta");
  dailyKill(e);
}

/* ---------- Missão diária (renova à meia-noite do aparelho) ---------- */
const DAILY = [
  { id: "d_slime", t: "Limpeza dos Campos", o: { k: "kill", t: "slime", n: 12, pl: "Slimes" } },
  { id: "d_javali", t: "Caça ao Javali", o: { k: "kill", t: "javali", n: 6, pl: "Javalis" } },
  { id: "d_lobo", t: "Matilha Perigosa", o: { k: "kill", t: "lobo", n: 8, pl: "Lobos" } },
  { id: "d_morcego", t: "Patrulha Noturna", o: { k: "kill", t: "morcego", n: 6, pl: "Morcegos" }, hint: "Os morcegos saem à noite." },
  { id: "d_elite", t: "Caçador de Elites", o: { k: "elite", n: 2 }, hint: "Elites têm o nome dourado." },
  { id: "d_flor", t: "Colheita Noturna", o: { k: "have", id: "flor_lua", n: 4, take: true }, hint: "As Flores da Lua abrem à noite, nos Campos." },
  { id: "d_gosma", t: "Encomenda Grudenta", o: { k: "have", id: "gosma", n: 8, take: true } },
  { id: "d_goblin", t: "Fora, Goblins!", o: { k: "kill", t: "goblin", n: 10, pl: "Goblins" }, req: () => G.story.stage >= 3 },
  { id: "d_xama", t: "Silêncio dos Xamãs", o: { k: "kill", t: "xama", n: 3, pl: "Xamãs Goblins" }, req: () => G.story.stage >= 3, hint: "Interrompa os feitiços acertando o xamã." },
  { id: "d_golem", t: "Quebra-Pedras", o: { k: "kill", t: "golem_pedra", n: 5, pl: "Golens de Pedra" }, req: () => G.story.stage >= 4, hint: "Os golens ficam nas Ruínas de Aldor." },
  { id: "d_esq", t: "Descanse em Paz", o: { k: "kill", t: "esqueleto", n: 6, pl: "Esqueletos" }, req: () => G.story.stage >= 4, hint: "Os esqueletos se levantam à noite nas Ruínas." },
  { id: "d_bomb", t: "Sem Explosões", o: { k: "kill", t: "goblin_bomb", n: 4, pl: "Goblins Bombardeiros" }, req: () => G.story.stage >= 3 }
];
const SPECIAL = [
  { id: "s_presa", t: "Presa Sangrenta", d: "Um Lobo Alfa lendário, Vampírico e Veloz, caça nos Campos do Leste à noite.", area: "campos", type: "lobo_alfa", mods: ["vampirico", "veloz"], lvAdd: 4, night: true, reg: [26, 3, 12, 24] },
  { id: "s_rei", t: "O Rei Gosma", d: "Um slime colossal e blindado apareceu nos Campos e chama outros slimes para protegê-lo.", area: "campos", type: "slime_guloso", mods: ["blindado", "lider"], lvAdd: 5, reg: [10, 4, 22, 22] },
  { id: "s_colosso", t: "O Colosso Rachado", d: "Um golem gigante, Blindado e Vingativo, vaga pelas Ruínas de Aldor.", area: "ruinas", type: "golem_pedra", mods: ["blindado", "vingativo"], lvAdd: 3, req: () => G.story.stage >= 4, reg: [6, 12, 30, 12] },
  { id: "s_xama", t: "O Xamã Renegado", d: "Um xamã goblin que some e reaparece lidera um bando na Floresta Sombria.", area: "floresta", type: "xama", mods: ["teleportador", "lider"], lvAdd: 4, req: () => G.story.stage >= 3, reg: [14, 3, 18, 28] }
];
const ODESC = o => o.k === "kill" ? `Derrote ${o.n} ${o.pl || EN[o.t].n}` : o.k === "elite" ? `Derrote ${o.n} monstros de elite` : `Entregue ${o.n}× ${ITEMS[o.id].n}`;
function dateKey(){ const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function hashStr(s){ let h = 2166136261; for(const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function daily(){
  const st = G.story, key = dateKey();
  if(!st.daily || st.daily.date !== key){
    const R = mulberry32(hashStr(key + (G.slot || 0)));
    const sp = SPECIAL.filter(s => !s.req || s.req()), pool = DAILY.filter(d => !d.req || d.req());
    const special = st.stage >= 1 && R() < .15 && sp.length;
    st.daily = special ? { date: key, sp: true, id: sp[Math.floor(R() * sp.length)].id, p: 0, done: false } : { date: key, sp: false, id: pool[Math.floor(R() * pool.length)].id, p: 0, done: false };
  }
  return st.daily;
}
function dailyDef(){ const d = daily(); return d.sp ? SPECIAL.find(s => s.id === d.id) : DAILY.find(s => s.id === d.id); }
function dailyNeed(){ const d = daily(), D = dailyDef(); return d.sp ? 1 : D.o.n; }
function dailyProg(){ const d = daily(), D = dailyDef(); if(d.sp) return d.p; return D.o.k === "have" ? Math.min(D.o.n, count(D.o.id)) : Math.min(D.o.n, d.p); }
function dailyReady(){ return !daily().done && dailyProg() >= dailyNeed(); }
function dailyReward(){
  const L = G.P.lvl, sp = daily().sp;
  return sp ? { xp: Math.round(xpNeed(L) * .8), gold: 100 + L * 15, equip: { r: 3 }, rep: 20 } : { xp: Math.round(xpNeed(L) * .35), gold: 30 + L * 8, rep: 8, rare: true };
}
function dailyKill(e){
  if(!G.story || G.story.stage < 1) return;
  const d = daily(), D = dailyDef(); if(d.done) return;
  if(d.sp){ if(e.champ === D.t){ d.p = 1; toast(`⭐ ${D.t} foi derrotado! Entregue a missão no Quadro de Avisos da praça.`); SFX.level(); } return; }
  if((D.o.k === "kill" && D.o.t === e.type) || (D.o.k === "elite" && e.elite)){ if(d.p < D.o.n){ d.p++; toast(`📋 Diária: ${D.t} ${d.p}/${D.o.n}${d.p >= D.o.n ? " ✔ (entregue no Quadro de Avisos)" : ""}`); } }
}
function msToMidnight(){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }
function fmtLeft(ms){ const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60; return `${h}h${String(m).padStart(2, "0")}`; }
function openBoard(){
  G.mode = "panel"; SFX.page();
  const d = daily(), D = dailyDef(), R = dailyReward(), ready = dailyReady();
  const rw = `${R.xp} XP · ${R.gold} de ouro · +${R.rep} reputação${d.sp ? " · ⭐ item ÉPICO garantido" : " · chance de item raro"}`;
  const body = d.done
    ? `<div class="qcard"><h4>✅ ${d.sp ? "⭐ " : ""}${D.t}</h4><div class="muted">Missão de hoje concluída! Uma nova aparece à meia-noite (em ${fmtLeft(msToMidnight())}).</div></div>`
    : `<div class="qcard ${d.sp ? "special" : ""}"><h4>${d.sp ? "⭐ MISSÃO ESPECIAL: " : "📋 "}${D.t}</h4>
      <div>${d.sp ? D.d : ODESC(D.o)}</div>${D.hint ? `<div class="muted small">💡 ${D.hint}</div>` : ""}
      ${d.sp ? `<div class="muted small">📍 ${AREAS[D.area].name}${D.night ? " · só à noite" : ""} · Nível ${specialLv(D)} · ${D.mods.map(m => ELITE_MODS[m].n).join(" e ")}</div>` : ""}
      <div class="small" style="margin-top:4px">Progresso: <b>${dailyProg()}/${dailyNeed()}</b></div>
      <div class="small">🎁 ${rw}</div>
      <div class="muted small">Renova à meia-noite (em ${fmtLeft(msToMidnight())}).</div>
      ${ready ? `<button class="btn" data-act="dturn">Entregar missão</button>` : ""}</div>`;
  openPanel("board", `<div class="pbox" style="max-width:520px">
    <div class="phead"><span>📌 Quadro de Avisos</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small" style="margin-bottom:6px">Todo dia aparece uma missão nova. Às vezes surge uma ⭐ <b>especial</b>: bem mais difícil, mas com recompensa épica.</div>${body}</div>`);
}
function specialLv(D){ const A = AREAS[D.area]; return Math.max(A.lv ? A.lv[1] : 1, G.P.lvl) + D.lvAdd; }
function turnInDaily(){
  if(!dailyReady()) return;
  const d = daily(), D = dailyDef(), R = dailyReward();
  if(!d.sp && D.o.k === "have" && D.o.take) removeItem(D.o.id, D.o.n);
  d.done = true; G.story.dailies = (G.story.dailies || 0) + 1; achCount("dailyQ");
  G.timers.push({ t: 1.4, fn: () => addBrasas(d.sp ? 25 : 5, d.sp ? "missão especial concluída" : "missão diária concluída") });
  closePanel();
  const r2 = Object.assign({}, R); delete r2.rare;
  if(R.rare && Math.random() < .4) r2.equip = { minR: 2 };
  giveReward(r2); SFX.level(); save();
}

/* ---------- Coisas da missão no mundo ---------- */
const BOARD = { area: "vila", x: 18.3, y: 12.2 };
function nearBoard(){ return G.area.id === BOARD.area && Math.hypot(G.P.x - BOARD.x * TS, G.P.y - BOARD.y * TS) < 22; }
function drawBoard(){
  const x = BOARD.x * TS, y = BOARD.y * TS, d = daily(), alert = !d.done && (dailyReady() || d.sp);
  shadow(x, y + 3, 7);
  ctx.fillStyle = "#4a2e16"; ctx.fillRect(x - 6, y - 8, 2, 11); ctx.fillRect(x + 4, y - 8, 2, 11);
  ctx.fillStyle = "#1a1424"; ctx.fillRect(x - 8, y - 17, 16, 11); ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 7, y - 16, 14, 9);
  ctx.fillStyle = "#f4e9c8"; ctx.fillRect(x - 6, y - 15, 4, 5); ctx.fillRect(x - 1, y - 14, 4, 5); ctx.fillRect(x + 3, y - 15, 3, 4);
  ctx.fillStyle = d.sp && !d.done ? "#ffb52e" : "#c0392b"; ctx.fillRect(x - 5, y - 15, 1, 1); ctx.fillRect(x, y - 14, 1, 1);
  if(!d.done) drawQuestMark(x, y - 24, dailyReady() ? "?" : "!");
  if(alert && d.sp && Math.random() < .1) G.parts.push({ x: x + rand(-6, 6), y: y - rand(8, 16), vx: 0, vy: -8, life: .6, max: .6, col: "#ffd27a", sz: 1 });
}
// Flores da Lua (Campos): fechadas de dia, abertas à noite
function nightId(){ const h = hourNow(), day = G.story.day || 1; return h < 5 ? day - 1 : day; }
function herbOpen(i){ return isNight() && (G.story.herbs || {})[G.area.id + i] !== nightId(); }
function nearHerb(){ const A = G.area; if(!A.herbs) return -1; for(let i = 0; i < A.herbs.length; i++){ const [x, y] = A.herbs[i]; if(herbOpen(i) && Math.hypot(G.P.x - x * TS, G.P.y - y * TS) < 18) return i; } return -1; }
function pickHerb(i){
  if(addItem("flor_lua", 1)){ bagFull(); return; }
  if(!G.story.herbs) G.story.herbs = {}; G.story.herbs[G.area.id + i] = nightId();
  const [x, y] = G.area.herbs[i]; burst(x * TS, y * TS, 14, "#bfe8ff", 50); SFX.item(); floatText(G.P.x, G.P.y - 20, ITEMS.flor_lua.n, "#bfe8ff");
}
function drawHerbs(){
  const A = G.area; if(!A.herbs) return;
  for(let i = 0; i < A.herbs.length; i++){
    const x = A.herbs[i][0] * TS, y = A.herbs[i][1] * TS; if(!inView(x, y)) continue;
    const picked = (G.story.herbs || {})[A.id + i] === nightId() && isNight();
    ctx.fillStyle = "#2f6b34"; ctx.fillRect(x - .5, y - 4, 1, 5); ctx.fillRect(x - 2, y - 2, 2, 1); ctx.fillRect(x + 1, y - 1, 2, 1);
    if(picked) continue;
    if(isNight()){ const g = .7 + Math.sin(G.t * 3 + i) * .3; ctx.fillStyle = `rgba(190,232,255,${g})`; ctx.fillRect(x - 2, y - 7, 4, 3); ctx.fillRect(x - 1, y - 8, 2, 5); ctx.fillStyle = "#ffffff"; ctx.fillRect(x - .5, y - 6.5, 1, 1); if(Math.random() < .03) G.parts.push({ x, y: y - 6, vx: rand(-3, 3), vy: -6, life: .8, max: .8, col: "#bfe8ff", sz: 1 }); }
    else { ctx.fillStyle = "#4c8a40"; ctx.fillRect(x - 1, y - 6, 2, 3); ctx.fillStyle = "#cfe8d0"; ctx.fillRect(x - .5, y - 7, 1, 1); }
  }
}
function herbLights(light){ const A = G.area; if(!A.herbs || !isNight()) return; for(let i = 0; i < A.herbs.length; i++) if(herbOpen(i)) light(A.herbs[i][0] * TS, A.herbs[i][1] * TS - 5, 12, "160,220,255", .35); }
// Monstros das missões: Slime Guloso e campeões das missões especiais
let qSpawnT = 0;
function updateQuestWorld(dt){
  qSpawnT -= dt; if(qSpawnT > 0) return; qSpawnT = 2;
  const A = G.area, qd = qData();
  if(A.id === "campos" && qd.anel_marta && !qd.anel_marta.done && !count("anel_marta") && !G.enemies.some(e => e.type === "slime_guloso" && !e.champSp) && !G.drops.some(d => d.val === "anel_marta")){
    const s = offscreenSpot([7, 18, 7, 7]) || randomSpot([7, 18, 7, 7], 60);
    if(s){ const e = spawnEnemy("slime_guloso", s.x, s.y, { elite: false, minion: true }); e.champ = "Slime Guloso"; }
  }
  if(G.story.stage >= 1){
    const d = daily();
    if(d.sp && !d.done && d.p < 1){
      const D = dailyDef();
      if(D.area === A.id && (!D.night || isNight()) && !G.enemies.some(e => e.champ === D.t)){
        const s = offscreenSpot(D.reg);
        if(s){ const e = spawnEnemy(D.type, s.x, s.y, { lv: specialLv(D), mods: D.mods.slice(), minion: true }); e.champ = D.t; e.champSp = true; e.hp = e.maxHp = Math.round(e.maxHp * 1.6); e.xp = Math.round(e.xp * 1.5); toast(`⭐ ${D.t} está por perto...`); SFX.elite(); }
      }
    }
  }
}
// Fogos do Pip: à noite, na praça
function updateFireworks(dt){
  if(!(G.story.fireworks || (typeof seaFireworks === "function" && seaFireworks())) || G.area.id !== "vila" || !isNight()) return;
  if(Math.random() < dt * .7){
    const x = rand(12, 19) * TS, y = rand(4, 9) * TS, col = pick(["#ff6b8a", "#ffe066", "#7df9ff", "#7cff9a", "#c9a0ff"]);
    G.timers.push({ t: .5, fn: () => { burst(x, y, 26, col, 70); if(inView(x, y)) tone(rand(500, 900), .2, "triangle", .02, -300); } });
    G.parts.push({ x, y: y + 40, vx: 0, vy: -80, life: .5, max: .5, col: "#ffd27a", sz: 1.5 });
  }
}

/* ---------- Diário de missões ---------- */
function trackedText(){
  const id = G.story && G.story.track; if(!id || !QUESTS[id]) return null;
  const Q = QUESTS[id], s = qData()[id]; if(!s || s.done) return null;
  if(qReady(id)) return `❗ ${Q.n}: volte e fale com ${giverName(Q)}`;
  const o = Q.obj.find(o => objProg(o, s) < o.n) || Q.obj[0];
  return `❗ ${Q.n}: ${o.txt} (${objProg(o, s)}/${o.n})`;
}
function giverName(Q){ const id = Q.giver[0]; for(const a in AREAS){ const n = AREAS[a].npcs.find(n => n.id === id); if(n) return n.name.split(",")[0].replace(/ \(.*/, ""); } return "quem pediu"; }
function openJournal(){
  if(G.mode !== "play") return;
  G.mode = "panel"; SFX.page(); renderJournal();
}
function renderJournal(){
  const qd = qData(), L = repLv(), nx = repNext();
  const pct = nx ? Math.round((rep() - L[0]) / (nx[0] - L[0]) * 100) : 100;
  const act = Object.keys(qd).filter(id => QUESTS[id] && !qd[id].done), done = Object.keys(qd).filter(id => QUESTS[id] && qd[id].done);
  const card = id => { const Q = QUESTS[id], s = qd[id], ready = qReady(id), tr = G.story.track === id;
    return `<div class="qcard ${tr ? "tracked" : ""}"><h4>${ready ? "✔️" : "❗"} ${Q.n} <span class="muted small">· ${giverName(Q)}</span></h4><div class="small">${Q.d}</div>
      ${Q.obj.map(o => `<div class="small">${objProg(o, s) >= o.n ? "✅" : "▫️"} ${o.txt}: <b>${objProg(o, s)}/${o.n}</b></div>`).join("")}
      ${ready ? `<div class="small up">Pronta! Fale com ${giverName(Q)} para receber a recompensa.</div>` : ""}
      <button class="btn mini ${tr ? "" : "alt"}" data-act="qtrack" data-id="${id}">${tr ? "📍 Acompanhando" : "Acompanhar"}</button></div>`; };
  const d = G.story.stage >= 1 ? daily() : null, D = d ? dailyDef() : null;
  const main = objective() || "Capítulo 1 concluído!";
  $("panel").classList.remove("hidden"); panelKind = "journal"; $("toast").classList.add("bot");
  $("panel").innerHTML = `<div class="pbox" style="max-width:600px">
    <div class="phead"><span>📜 Diário de Missões</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="qcard"><h4>🏅 ${L[1]} <span class="muted small">· reputação em Pedraverde: ${rep()}${nx ? " / " + nx[0] : ""}</span></h4><div class="bar bxp"><i style="width:${pct}%"></i></div><div class="muted small">${L[2] ? `Desconto de ${Math.round(L[2] * 100)}% nas lojas. ` : ""}${nx ? `Próximo título: ${nx[1]} (${Math.round(nx[2] * 100)}% de desconto).` : "Título máximo!"}</div></div>
    <div class="qcard"><h4>👑 Missão principal</h4><div class="small">${main.replace(/^📜 /, "")}</div><button class="btn mini ${G.story.track ? "alt" : ""}" data-act="qtrack" data-id="">${G.story.track ? "Acompanhar" : "📍 Acompanhando"}</button></div>
    ${d ? `<div class="qcard ${d.sp && !d.done ? "special" : ""}"><h4>${d.sp ? "⭐" : "📋"} Diária: ${D.t}</h4><div class="small">${d.done ? "Concluída hoje! Nova missão à meia-noite." : `${d.sp ? D.d : ODESC(D.o)} · <b>${dailyProg()}/${dailyNeed()}</b>${dailyReady() ? " ✔ Entregue no Quadro de Avisos da praça." : ""}`}</div></div>` : ""}
    <div class="sec">Missões secundárias (${act.length})</div>
    ${act.length ? act.map(card).join("") : `<div class="muted small">Nenhuma no momento. Procure pessoas com <b style="color:#ffe066">!</b> sobre a cabeça.</div>`}
    ${done.length ? `<div class="sec">Concluídas (${done.length})</div><div class="muted small">${done.map(id => "✅ " + QUESTS[id].n).join("<br>")}</div>` : ""}
  </div>`;
}
