"use strict";
/* =========================================================
   DIÁLOGOS E HISTÓRIA
   ========================================================= */
/* Heroína: as falas que se dirigem a quem joga mudam de gênero (v0.29) */
const FEM_TXT = [
  ["quando estiver pronto", "quando estiver pronta"], ["Quando estiver pronto", "Quando estiver pronta"], ["Você está pronto", "Você está pronta"],
  ["como um herói de verdade", "como uma heroína de verdade"], ["desconto de herói", "desconto de heroína"], ["salvo por um herói", "salvo por uma heroína"],
  ["Bem-vindo à", "Bem-vinda à"], ["Bem-vindo ao", "Bem-vinda ao"], ["Bem-vindo de volta", "Bem-vinda de volta"], ["Vá preparado", "Vá preparada"], ["se ficar ferido", "se ficar ferida"],
  ["E o garoto de Pedraverde... tragam-me o medalhão. Ele não faz ideia", "E a garota de Pedraverde... tragam-me o medalhão. Ela não faz ideia"],
  ["Você foi derrotado", "Você foi derrotada"], ["Você está cansado", "Você está cansada"]
];
const femTxt = s => { if(!G.P || G.P.sex !== "f" || !s) return s; for(const [a, b] of FEM_TXT) if(s.includes(a)) s = s.split(a).join(b); return s; };
const fmt = s => femTxt(s.replace(/\{nome\}/g, G.P ? G.P.name : "herói"));
let DLG = null;
function say(lines, onEnd){
  G.mode = "dialog"; DLG = { lines, i: 0, onEnd, shown: 0, full: "", last: -1 };
  $("dChoices").classList.add("hidden"); $("dChoices").innerHTML = ""; $("dNext").style.display = "";
  $("dialog").classList.remove("hidden"); showLine();
}
function showLine(){
  const L = DLG.lines[DLG.i];
  $("dName").textContent = L[0] || ""; $("dName").style.display = L[0] ? "" : "none";
  DLG.full = fmt(L[1]); DLG.shown = 0; DLG.last = -1; $("dText").textContent = "";
}
function advanceDialog(){
  if(!DLG) return;
  if(DLG.shown < DLG.full.length){ DLG.shown = DLG.full.length; return; }
  if(DLG.choices && DLG.i >= DLG.lines.length - 1){ showChoices(); return; }
  DLG.i++;
  if(DLG.i >= DLG.lines.length){
    const cb = DLG.onEnd; DLG = null; $("dialog").classList.add("hidden");
    G.mode = "play"; input.atk = false;
    if(cb) cb();
  } else showLine();
}
function updateDialog(dt){
  if(!DLG) return;
  DLG.shown = Math.min(DLG.full.length, DLG.shown + dt * 48);
  const n = Math.floor(DLG.shown);
  if(n !== DLG.last){ if(n % 3 === 0 && n < DLG.full.length) SFX.blip(); DLG.last = n; $("dText").textContent = DLG.full.slice(0, n); }
  if(DLG.choices && DLG.i >= DLG.lines.length - 1 && n >= DLG.full.length && $("dChoices").classList.contains("hidden")) showChoices();
}

function talkTo(n, knocked, skipQ){
  const st = G.story, nm = n.name, P = G.P, h = hourNow();
  if(Math.abs(P.x - n.x) > 1) n.flip = P.x < n.x;
  if((!knocked || mainMark(n)) && mainTalk(n)) return;
  if(!knocked && !skipQ && !(n.id === "doran" && (st.stage === 0 || st.stage === 2)) && questTalk(n)) return;
  if(n.id === "pip" && st.pipMad && Math.random() < .5) return say([[nm, "Hunf. Não falo com dedo-duro... (O Pip ainda está chateado.)"]], n.mode !== "wander" ? () => openShop("pip") : null);
  const sp = n.cur != null && n.sch ? n.sch[n.cur] : null, atTavern = !!sp && G.area.id === "vila" && sp[2] > 20 && sp[2] < 25 && sp[3] > 18;
  switch(n.id){
    case "doran":
      tutEvent("doran");
      if(knocked && (st.stage !== 0 && st.stage !== 2 && !(st.stage === 4 && !st.ruins))) return say([[nm, "*boceja* {nome}? A essa hora? Vá descansar, amanhã tem treino."]]);
      if(atTavern && st.stage !== 0 && st.stage !== 2) return say([[nm, pick(["Um velho também merece uma caneca de vez em quando, hehe.", "O Brom faz o melhor ensopado de Eldoria. Prove!", "Descanse também, {nome}. Heróis cansados cometem erros."])]]);
      if(st.stage === 0) return say([
        [nm, "Ah, {nome}! Finalmente acordou. Temos notícias terríveis do norte..."],
        [nm, "Dizem que Malgrath, o Senhor das Sombras, despertou depois de cem anos."],
        [nm, "Os monstros estão ficando agitados e cada vez mais perto da vila."],
        [nm, "Você sempre sonhou em ser um herói, não é? Então chegou a hora de treinar de verdade."],
        [nm, "Siga a estrada para o leste até os Campos e derrote 5 slimes."],
        [nm, "Tome estas poções. Use os botões ❤️ e 💧 quando precisar!"]
      ], () => { addItem("pocao", 3); addItem("eter", 1); st.stage = 1; st.slimes = 0; SFX.item(); toast("Recebeu 3 Poções de Vida e 1 Poção de Mana"); save(); });
      if(st.stage === 1) return say([[nm, `Os Campos ficam a leste, seguindo a estrada. Derrote os slimes (${st.slimes}/5).`]]);
      if(st.stage === 2) return say([
        [nm, st.raid ? "Muito bem, {nome}! E obrigado por defender a vila." : "Muito bem, {nome}! Você está pegando o jeito."],
        [nm, st.raid ? "Aqueles goblins vieram da Floresta Sombria. Eles estão cada vez mais ousados." : "Mas tenho más notícias: goblins estão atacando viajantes na Floresta Sombria."],
        [nm, "O líder deles, um brutamontes chamado Grukk, ficou ousado demais."],
        [nm, "Se ninguém fizer nada, a vila será a próxima."],
        [nm, "Avisei o guarda Tomás para deixar você entrar na floresta. Ela fica depois dos Campos."],
        [nm, "Leve estas 60 moedas. Compre um equipamento melhor com o Bento antes de ir."]
      ], () => { P.gold += 60; st.stage = 3; SFX.coin(); toast("Recebeu 60 moedas de ouro"); questXp(40); save(); });
      if(st.stage === 3) return say([[nm, "Grukk está no coração da Floresta Sombria, depois dos Campos."], [nm, "Leve poções! E se ficar ferido, a Lia cuida de você."]]);
      if(st.stage === 4 && !st.ruins) return say([
        [nm, "Você derrotou Grukk?! Estou orgulhoso, {nome}. Mas... o que é isso na sua mão?"],
        [nm, "Este símbolo... é o selo de Malgrath! Não pode ser coincidência."],
        [nm, "Ao norte dos Campos ficam as Ruínas de Aldor, a antiga cidade dos magos. Lá existe uma Pedra-Oráculo que revela a verdade sobre objetos mágicos."],
        [nm, "O portão das ruínas tem uma fechadura com a forma deste medalhão. Vá até lá. Mas cuidado: dizem que algo guarda a pedra."]
      ], () => { st.ruins = 1; SFX.item(); toast("📜 Nova etapa: vá às Ruínas de Aldor, ao norte dos Campos do Leste."); save(); });
      if(st.stage === 4) return say([[nm, st.ruins >= 2 ? "O guardião caiu? Então toque a Pedra-Oráculo, {nome}. Precisamos saber o que esse medalhão significa." : "As Ruínas de Aldor ficam ao norte dos Campos. O medalhão abre o portão. Cuidado com o guardião!"]]);
      if(st.stage >= 5 && !st.ruinsDone && !st.ruins) return say([
        [nm, "{nome}, andei pensando naquele medalhão... Nas Ruínas de Aldor, ao norte dos Campos, há uma Pedra-Oráculo."],
        [nm, "Ela pode nos dizer o que Malgrath quer com ele. O portão abre com o medalhão. Vá quando estiver pronto."]
      ], () => { st.ruins = 1; save(); });
      return say([
        [nm, "Aquele medalhão... é o selo de Malgrath. Ele está reunindo um exército."],
        [nm, "Descanse, {nome}. Quando chegar a hora, partiremos para o Reino de Valtor."],
        [nm, "Enquanto isso, fique mais forte. Os goblins que fugiram se esconderam numa toca ao norte da Floresta Sombria. E aquele monumento antigo nos Campos... dizem que ele encanta armas."],
        ["", "(Capítulo 2 — A Saga: em breve!)"]
      ]);
    case "bento":
      if(knocked) return say([[nm, "Zzz... Hã? A loja está FECHADA! Abre às 8h."], [nm, "Se precisar de poção, o Brom vende na taverna. Ela fica aberta dia e noite."]]);
      if(atTavern) return say([[nm, "Fim do expediente! Agora quem cuida da loja é o Pip, até a meia-noite."]]);
      return say([[nm, "Bem-vindo à Loja do Bento! Armas, armaduras, poções... e compro tudo que você achar por aí!"]], () => openShop("bento"));
    case "gorim":
      if(n.cur != null && n.sch[n.cur][2] > 20) return say([[nm, pick(["Martelo descansa à noite. Volte à forja de dia, das 8h às 16h.", "Hah! Uma boa caneca depois de um dia de fogo e ferro!"])]]);
      return say([[nm, pick(["Gorim, o Ferreiro! Traga ouro e materiais e eu deixo seu equipamento afiado como nunca.", "Do +3 em diante preciso de Orbes de Essência. Eles caem dos monstros, principalmente das elites.", "Viu o monumento antigo nos Campos do Leste? Dizem que encanta as armas de quem traz orbes..."])]], () => openForge());
    case "pip":
      if(n.mode === "wander") return say([[nm, pick(["Oi! Sou o Pip, aprendiz do Bento. De tarde e à noite sou eu que cuido da loja!", "Um dia vou ter minha própria loja em Valtor!", "O Bento diz que eu conto mal o troco... calúnia!"])]]);
      return say([[nm, "Boa noite! O Bento foi descansar, mas a loja continua aberta até a meia-noite."]], () => openShop("pip"));
    case "brom": case "nina":
      return say([[nm, n.id === "brom" ? pick(["Bem-vindo à Taverna do Javali Dourado! Aberta dia e noite.", "Ensopado quente, poções e uma cama macia. Do que precisa?"]) : pick(["Madrugada tranquila... Precisa de algo?", "Meu pai, o Brom, está dormindo. Eu cuido da taverna agora!"])]], () => openShop("taverna"));
    case "lia":
      return say([[nm, knocked ? "Hmm... ferido a essa hora? Entre, entre, deixe-me ver isso." : "Venha, deixe-me cuidar dos seus ferimentos..."]], () => {
        const s = stats(); P.hp = s.maxHp; P.mp = s.maxMp; SFX.heal(); burst(P.x, P.y, 18, "#7cff9a", 60); gourdRefill(true);
        save(); toast("Vida, mana e cabaça restauradas. Jogo salvo!"); openGourd();
      });
    case "rui":
      return st.stage >= 3
        ? say([[nm, "Turno da noite é comigo. Pode passar, mas à noite a floresta é ainda pior: lobos sombrios rondam por lá."]])
        : say([[nm, "Ninguém passa à noite! E de dia, só com a permissão do Mestre Doran."]]);
    case "tomas":
      return st.stage >= 3
        ? say([[nm, "O Mestre Doran avisou que você viria. Cuidado lá dentro: a floresta está cheia de goblins!"]])
        : say([[nm, "Alto lá! A Floresta Sombria é perigosa demais."], [nm, "Só deixo passar quem tiver a permissão do Mestre Doran."]]);
    case "vil1":
      if(atTavern) return say([[nm, pick(["Depois de um dia inteiro no poço, nada como uma sopa quente!", "O Juca já está na terceira caneca... de suco de maçã, ele jura."])]]);
      if(h >= 7 && h < 12) return say([[nm, pick(["Bom dia! Toda manhã eu pego água no poço da praça.", "A água do poço é a mais fresca de Eldoria!"])]]);
      return say([[nm, pick(["Dizem que o Bento compra até gosma de slime! Que nojo...", "Ouvi uivos de lobos perto dos Campos ontem à noite.", "A Lia cura qualquer ferida. Vá vê-la quando estiver mal!", "Tem um baú escondido atrás da loja do Bento. Mas não conte que fui eu que falei!"])]]);
    case "vil2":
      if(atTavern) return say([[nm, pick(["Ufa, a horta deu trabalho hoje!", "Dizem que à noite aparecem morcegos nos Campos. Eu é que não saio!"])]]);
      return say([[nm, pick(["Meu avô contava histórias sobre Malgrath... achei que era só lenda.", "Os goblins roubaram duas das minhas galinhas!", "Se for para a floresta, leve muitas poções.", "Os arqueiros goblins atiram de longe. Chegue perto deles rápido!", "Ouvi um filhote chorando na Floresta Sombria, perto da trilha. Será que os goblins prenderam algum bichinho?"])]]);
  }
}

function openChest(c){
  c.open = true; if(!c.tmp) G.story.chests[c.id] = true; SFX.chest();
  burst(c.x, c.y - 4, 16, "#ffe066", 60);
  addDrop(c.x, c.y + 6, "gold", c.gold);
  if(c.item === "@arma2") dropEquip(c.x, c.y + 6, genItem({ slot: "arma", cls: G.P.cls, minR: 1, lv: Math.max(4, G.P.lvl) }));
  else for(let i = 0; i < c.q; i++) addDrop(c.x, c.y + 6, "item", c.item);
  dropEquip(c.x, c.y + 6, genItem({ minR: G.area.dark ? 2 : 1, lv: Math.max(G.P.lvl, G.area.dark ? 5 : 2), boost: 1.5 }));
  save();
}

function findInteract(){
  const P = G.P;
  let best = null, bd = 27;
  for(const n of G.npcs){ if(n.hidden) continue; const d = dist(n, P); if(d < bd){ bd = d; best = n; } }
  if(best) return { k: "npc", o: best };
  for(const n of G.npcs) if(n.hidden && n.mode === "home" && dist(n, P) < 22) return { k: "knock", o: n };
  const r = nearRune(); if(r) return { k: "rune", o: { x: r.x * TS, y: r.y * TS - 6, r } };
  const mi = mainInteract(); if(mi) return mi;
  const tc = tocaInteract(); if(tc) return tc;
  const tw = towerInteract(); if(tw) return tw;
  if(oracleNear()) return { k: "oracle", o: { x: G.area.oracle.x * TS, y: G.area.oracle.y * TS - 32 } };
  if(nearMonument()) return { k: "monument", o: { x: MONUMENT.x * TS, y: MONUMENT.y * TS - 30 } };
  if(nearForge() && !G.npcs.some(n => n.id === "gorim" && !n.hidden)) return { k: "forgeoff", o: { x: FORGE.ax * TS, y: FORGE.ay * TS - 4 } };
  if(nearBoard()) return { k: "board", o: { x: BOARD.x * TS, y: BOARD.y * TS - 8 } };
  const hb = nearHerb(); if(hb >= 0) return { k: "herb", o: { x: G.area.herbs[hb][0] * TS, y: G.area.herbs[hb][1] * TS, i: hb } };
  for(const c of G.chests) if(!c.open && dist(c, P) < 20) return { k: "chest", o: c };
  const cg = G.area && G.area.cage; if(cg && !G.story.petWolf){ const o = { x: cg.x * TS + 8, y: cg.y * TS + 8 }; if(dist(o, P) < 24) return { k: "cage", o }; }
  return null;
}
function action(){
  const it = findInteract();
  if(it){ input.atk = false; if(it.k === "npc") talkTo(it.o); else if(it.k === "knock") knockDoor(it.o); else if(it.k === "rune") openRunes(it.o.r); else if(it.k === "board") openBoard(); else if(it.k === "monument") openMonument(); else if(it.k === "oracle") touchOracle(); else if(it.k === "forgeoff") say([["", "A forja está apagada. O Gorim trabalha aqui das 8h às 16h."]]); else if(["lever", "tablet", "braz", "portal"].includes(it.k)) tocaAction(it); else if(it.k.startsWith("tw")) towerAction(it); else if(it.k === "wobj") it.o.w.act(); else if(it.k === "herb") pickHerb(it.o.i); else if(it.k === "cage") rescueCub(); else openChest(it.o); return; }
  playerAttack();
}

let fullWarnT = 0;
function bagFull(){ if(G.t - fullWarnT > 2.5){ fullWarnT = G.t; toast("🎒 Mochila cheia! Venda ou descarte algo para pegar mais itens."); SFX.deny(); } }
/* Devolve true se o item foi pego */
function collectDrop(dr, silent){
  const P = G.P;
  if(dr.kind === "gold"){ P.gold += dr.val; if(!silent){ SFX.coin(); floatText(P.x, P.y - 20, "+" + dr.val + " ouro", "#ffe066"); } return true; }
  if(dr.kind === "eq"){
    if(!addEquip(dr.val)){ if(!silent) bagFull(); return false; }
    if(!silent){ SFX.item(); const it = dr.val; floatText(P.x, P.y - 22, itemName(it), RAR[it.r].col, it.r >= 3); } return true;
  }
  const left = addItem(dr.val, 1);
  if(left){ if(!silent) bagFull(); return false; }
  if(!silent){ SFX.item(); floatText(P.x, P.y - 20, ITEMS[dr.val].n, "#ffffff"); }
  return true;
}
