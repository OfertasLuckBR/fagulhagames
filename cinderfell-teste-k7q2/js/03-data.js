"use strict";
/* =========================================================
   DADOS DO JOGO
   ========================================================= */
const CLASSES = {
  guerreiro: { nome: "Guerreiro", spr: "warrior", hp: 60, mp: 20, atk: 8, def: 4, hpL: 12, mpL: 3, atkL: 2, defL: 2, cd: 0.42, range: 34, spd: 72, skill: "Golpe Giratório", skillCost: 10, icon: "⚔️", mpRegen: 1, desc: "Forte e resistente. Luta corpo a corpo e aguenta muito dano." },
  arqueiro:  { nome: "Arqueiro",  spr: "archer",  hp: 46, mp: 30, atk: 7, def: 2, hpL: 9,  mpL: 4, atkL: 2, defL: 1, cd: 0.45, range: 150, spd: 78, skill: "Rajada de Flechas", skillCost: 10, icon: "🏹", mpRegen: 1.3, desc: "Ágil e certeiro. Ataca de longe com flechas." },
  mago:      { nome: "Mago",      spr: "mage",    hp: 44, mp: 50, atk: 9, def: 1, hpL: 8,  mpL: 7, atkL: 3, defL: 1, cd: 0.55, range: 140, spd: 70, skill: "Bola de Fogo", skillCost: 14, icon: "🔮", mpRegen: 2, desc: "Domina a magia. Causa muito dano, mas tem pouca defesa." }
};

const ITEMS = {
  pocao:   { n: "Poção de Vida", t: "cons", ic: ["potion", "#e74c3c"], p: 15, heal: 40, d: "Recupera 40 de vida." },
  pocao_g: { n: "Poção de Vida Grande", t: "cons", ic: ["potion", "#ff2d7a"], p: 45, heal: 120, d: "Recupera 120 de vida." },
  eter:    { n: "Poção de Mana", t: "cons", ic: ["potion", "#3498db"], p: 20, mana: 30, d: "Recupera 30 de mana." },
  petisco: { n: "Petisco Mágico", t: "cons", ic: ["treat", "#e0a050"], p: 60, d: "Revive o seu pet na hora, com a vida cheia." },
  ovo_dragao: { n: "Ovo de Dragão", t: "cons", ic: ["egg", "#c0392b"], p: 0, d: "Está quentinho e se mexe... Use para chocar!" },
  esquecimento: { n: "Pergaminho do Esquecimento", t: "cons", ic: ["scroll", "#f4e9c8"], p: 120, d: "Devolve todos os pontos de atributo para você distribuir de novo." },
  gosma:  { n: "Gosma de Slime", t: "mat", p: 3, ic: ["mat", "#7cc35a"], d: "Pegajosa. O Bento compra." },
  pele:   { n: "Pele de Lobo", t: "mat", p: 8, ic: ["mat", "#9aa0aa"], d: "Macia e resistente. Vale um bom dinheiro." },
  orelha: { n: "Orelha de Goblin", t: "mat", p: 12, ic: ["mat", "#5d8a3a"], d: "Prova de que você caçou goblins." },
  frasco_ven: { n: "Frasco de Veneno", t: "mat", p: 9, ic: ["potion", "#9a5ae0"], d: "Veneno de slime engarrafado. O Bento paga bem." },
  presa:  { n: "Presa de Javali", t: "mat", p: 10, ic: ["mat", "#f4f0e0"], d: "Dura como pedra." },
  presa_alfa: { n: "Presa do Alfa", t: "mat", p: 30, ic: ["mat", "#ffe0a0"], d: "Troféu raro do chefe da matilha." },
  asa:    { n: "Asa de Morcego", t: "mat", p: 6, ic: ["mat", "#3a2a4a"], d: "Fininha e enrugada." },
  polvora: { n: "Pólvora", t: "mat", p: 14, ic: ["mat", "#4a4a4a"], d: "Cuidado com o fogo!" },
  totem:  { n: "Totem Tribal", t: "mat", p: 18, ic: ["mat", "#6a32a0"], d: "Pequeno ídolo esculpido pelos xamãs." },
  pele_sombria: { n: "Pele Sombria", t: "mat", p: 25, ic: ["mat", "#2a2238"], d: "Parece absorver a luz ao redor." },
  flor_lua: { n: "Flor da Lua", t: "mat", p: 15, ic: ["mat", "#bfe8ff"], d: "Só abre à noite e brilha azulada. Usada em remédios." },
  anel_marta: { n: "Anel da Marta", t: "chave", p: 0, ic: ["ring", "#e8c25a"], d: "Um anel antigo, ainda grudento de gosma. Devolva à Marta!" },
  orbe:   { n: "Orbe de Essência", t: "orb", p: 0, ic: ["orb", "#7df9ff"], d: "Energia antiga que os monstros guardam. Usada no Monumento dos Antigos e pelo Ferreiro." },
  orbe_chefe: { n: "Orbe do Chefe", t: "orb", p: 0, ic: ["orb", "#ff7a2e"], d: "Pulsa com o poder de um chefe derrotado. Necessária para os encantamentos mais fortes." },
  fragmento: { n: "Fragmento Rúnico", t: "mat", p: 16, ic: ["mat", "#8a8478"], d: "Pedaço de golem com runas gravadas." },
  essencia_fatuo: { n: "Chama Fria", t: "mat", p: 18, ic: ["potion", "#8ad8ff"], d: "Uma chaminha azul presa num frasco. Não esquenta nada." },
  osso:   { n: "Osso Antigo", t: "mat", p: 12, ic: ["mat", "#e8e0d0"], d: "Amarelado pelo tempo. Arrepiante." },
  pena_fenix: { n: "Pena da Fênix", t: "vip", p: 0, ic: ["mat", "#ff7a2e"], d: "Item VIP. Se você cair em batalha, ela é usada sozinha e você renasce na hora com metade da vida." },
  bilhete: { n: "Bilhete Goblin", t: "chave", p: 0, ic: ["scroll", "#c8b890"], d: "Rabiscos em língua goblin, com uma lua desenhada. Alguém precisa traduzir isto." },
  oleo: { n: "Óleo Ardente", t: "chave", p: 0, ic: ["potion", "#ff7a2e"], d: "Preparado pela Lia. Queima até espinhos encantados por xamãs." },
  chave_runa: { n: "Chave Rúnica", t: "chave", p: 0, ic: ["medal", "#7df9ff"], d: "Uma das três chaves que os magos de Aldor esconderam. Juntas, abrem o Portão de Aldor." },
  insignia: { n: "Insígnia Amassada", t: "chave", p: 0, ic: ["medal", "#c0a060"], d: "Insígnia da guarda de Valtor. Tem um nome gravado: TAVO." },
  martelo: { n: "Martelo de Hald", t: "chave", p: 0, ic: ["mat", "#9aa3b0"], d: "O martelo do mestre ferreiro Hald, perdido na mina há vinte anos." },
  cristal: { n: "Cristal da Mina", t: "mat", p: 20, ic: ["mat", "#8ad8ff"], d: "Brilha sozinho no escuro. Ferreiros e magos pagam bem." },
  medalhao: { n: "Medalhão Sombrio", t: "chave", p: 0, ic: ["medal", "#6a32a0"], d: "Tem o selo de Malgrath. Pulsa com uma energia fria." }
};
const ICON_URL = {};
function iconURL(id){
  if(!ICON_URL[id]){ const it = ITEMS[id]; ICON_URL[id] = makeIcon(it.ic[0], it.ic[1]).toDataURL(); }
  return ICON_URL[id];
}
const ICON_CANVAS = {};
function iconCanvas(id){ if(!ICON_CANVAS[id]){ const it = ITEMS[id]; ICON_CANVAS[id] = makeIcon(it.ic[0], it.ic[1]); } return ICON_CANVAS[id]; }
const sellPrice = id => { const it = ITEMS[id]; if(it.t === "chave") return 0; return Math.max(1, Math.floor((it.t === "mat" ? it.p : it.p / 2) * (G.P ? stats().sell : 1))); };

const EN = {
  boneco:     { n: "Boneco de Treino", spr: "dummy", hp: 9999, atk: 0, def: 0, spd: 0, r: 6, xp: 0, gold: [0, 0], aggro: 0, col: "#e0bd5a", lvl: 1, eqc: 0, drops: [], dummy: true, nobest: true },
  slime:      { n: "Slime", spr: "slime", hp: 14, atk: 5, def: 0, spd: 26, r: 6, xp: 5, gold: [1, 4], aggro: 70, col: "#7cc35a", lvl: 1, eqc: .06, drops: [["gosma", .5], ["pocao", .06]], slime: true, split: "slime_mini",
    desc: "Uma bolha de gosma que pula atrás de tudo que se mexe. Ao morrer, se divide em dois slimes pequenos.", sfx: "squish" },
  slime_mini: { n: "Slime Pequeno", spr: "slime", hp: 6, atk: 3, def: 0, spd: 34, r: 4, xp: 2, gold: [0, 1], aggro: 110, col: "#7cc35a", lvl: 1, eqc: 0, drops: [["gosma", .2]], slime: true, scale: .65, noElite: true,
    desc: "O que sobra de um slime derrotado. Fraco, mas rápido e insistente.", sfx: "squish" },
  slime_ven:  { n: "Slime Venenoso", spr: "slimeP", hp: 22, atk: 6, def: 0, spd: 24, r: 6, xp: 9, gold: [2, 6], aggro: 75, col: "#b07ae0", lvl: 3, eqc: .08, drops: [["gosma", .5], ["frasco_ven", .3]], slime: true, poison: true,
    desc: "Seu toque envenena. Ao morrer, deixa uma poça tóxica: não fique em cima dela! A Poção de Vida cura o veneno.", sfx: "squish" },
  javali:     { n: "Javali", spr: "boar", hp: 40, atk: 11, def: 3, spd: 30, r: 6, xp: 13, gold: [3, 8], aggro: 85, col: "#7a4a2a", lvl: 2, eqc: .1, drops: [["presa", .4], ["pocao", .08]],
    desc: "Raspa a pata no chão e dispara em linha reta. Se acertar, deixa você tonto. Desvie e ele bate na parede.", sfx: "grunt" },
  lobo:       { n: "Lobo", spr: "wolf", hp: 28, atk: 8, def: 1, spd: 58, r: 6, xp: 11, gold: [3, 7], aggro: 95, col: "#9aa0aa", lvl: 3, eqc: .1, drops: [["pele", .45], ["pocao", .08]], fast: true,
    desc: "Rápido e feroz. Costuma andar em bando.", sfx: "growl" },
  lobo_alfa:  { n: "Lobo Alfa", spr: "wolfA", hp: 75, atk: 12, def: 2, spd: 60, r: 7, xp: 34, gold: [10, 18], aggro: 110, col: "#5a4a48", lvl: 4, eqc: .3, drops: [["pele", .9], ["presa_alfa", .5], ["pocao", .2]], scale: 1.3, fast: true, howl: true,
    desc: "O chefe da matilha. Uiva para chamar outros lobos e deixa o bando mais forte. Derrote-o primeiro!", sfx: "growl" },
  morcego:    { n: "Morcego", spr: "bat", hp: 12, atk: 6, def: 0, spd: 72, r: 5, xp: 7, gold: [1, 3], aggro: 105, col: "#3a2a4a", lvl: 5, eqc: .05, drops: [["asa", .45]], fly: true,
    desc: "Voa por cima de tudo, dá rasantes rápidos e foge. Vive na escuridão da floresta e sai nos Campos à noite.", sfx: "screech" },
  goblin:     { n: "Goblin", spr: "goblin", hp: 36, atk: 10, def: 2, spd: 40, r: 6, xp: 15, gold: [5, 11], aggro: 90, col: "#7cc35a", lvl: 5, eqc: .14, drops: [["orelha", .45], ["pocao", .1], ["eter", .08]],
    desc: "Guerreiro baixinho e covarde, mas perigoso em grupo.", sfx: "cackle" },
  goblin_arq: { n: "Goblin Arqueiro", spr: "goblinA", hp: 26, atk: 9, def: 1, spd: 34, r: 6, xp: 16, gold: [5, 11], aggro: 125, col: "#c0392b", ranged: true, lvl: 5, eqc: .14, drops: [["orelha", .45], ["eter", .1]],
    desc: "Fica longe e atira flechas. Chegue perto para ele não ter espaço.", sfx: "cackle" },
  goblin_bomb:{ n: "Goblin Bombardeiro", spr: "goblinB", hp: 28, atk: 15, def: 1, spd: 32, r: 6, xp: 18, gold: [6, 13], aggro: 130, col: "#4a4a4a", ranged: true, lvl: 6, eqc: .15, drops: [["polvora", .45], ["orelha", .3]],
    desc: "Arremessa bombas. Um círculo vermelho mostra onde ela vai cair: saia de dentro!", sfx: "cackle" },
  xama:       { n: "Xamã Goblin", spr: "goblinX", hp: 34, atk: 9, def: 1, spd: 30, r: 6, xp: 22, gold: [8, 15], aggro: 130, col: "#6a32a0", ranged: true, lvl: 7, eqc: .18, drops: [["totem", .4], ["eter", .2]], caster: true,
    desc: "Cura os goblins e lança raios sombrios. Enquanto conjura aparece uma barra roxa: acerte-o para interromper o feitiço!", sfx: "cackle" },
  lobo_sombrio:{ n: "Lobo Sombrio", spr: "wolfS", hp: 52, atk: 13, def: 2, spd: 68, r: 6, xp: 26, gold: [8, 14], aggro: 120, col: "#2a2238", lvl: 7, eqc: .2, drops: [["pele_sombria", .4], ["pele", .4]], fast: true, ghost: true,
    desc: "Caça na Floresta Sombria à noite e quando a névoa cobre tudo. Com o dia claro, ele some nas sombras.", sfx: "growl" },
  slime_guloso:{ n: "Slime Guloso", spr: "slimeG", hp: 150, atk: 9, def: 2, spd: 22, r: 9, xp: 60, gold: [20, 30], aggro: 90, col: "#d8c050", lvl: 4, eqc: .6, drops: [["gosma", 1], ["pocao", .5]], slime: true, split: "slime", scale: 1.9, noElite: true,
    desc: "Um slime enorme e guloso que engole tudo que brilha. Dizem que guarda tesouros na barriga.", sfx: "squish" },
  skarn:      { n: "Skarn, o Rei da Toca", spr: "skarn", hp: 4200, atk: 19, def: 5, spd: 38, r: 11, xp: 260, gold: [200, 260], aggro: 500, col: "#4a7a5a", boss: true, scale: 2.1, lvl: 10, drops: [],
    desc: "Chefe da Toca dos Goblins. Ex-bombardeiro que se coroou rei. Faz chover bombas e chama seus bombardeiros.", sfx: "roar" },
  golem_pedra:{ n: "Golem de Pedra", spr: "golemR", hp: 80, atk: 15, def: 6, spd: 22, r: 7, xp: 26, gold: [6, 12], aggro: 80, col: "#8a8478", lvl: 6, eqc: .18, drops: [["fragmento", .45], ["pocao", .1]], scale: 1.2, heavy: true,
    desc: "Pedras antigas animadas por magia. Lento, mas bate forte e é duro de quebrar. Ataques de Raio e habilidades fortes ajudam.", sfx: "grunt" },
  fogo_fatuo: { n: "Fogo-Fátuo", spr: "wisp", hp: 30, atk: 11, def: 0, spd: 40, r: 5, xp: 20, gold: [4, 9], aggro: 130, col: "#8ad8ff", lvl: 6, eqc: .12, drops: [["essencia_fatuo", .4], ["eter", .15]], fly: true, ghost: true, ranged: true,
    desc: "Uma chama azulada que flutua entre as ruínas e lança faíscas geladas que deixam você lento.", sfx: "cast" },
  esqueleto:  { n: "Esqueleto", spr: "skeleton", hp: 44, atk: 13, def: 2, spd: 44, r: 6, xp: 22, gold: [5, 10], aggro: 110, col: "#e8e0d0", lvl: 7, eqc: .15, drops: [["osso", .5]], rebuild: true,
    desc: "Guerreiros antigos que se levantam à noite nas Ruínas de Aldor. Às vezes os ossos se juntam de novo depois de caírem!", sfx: "screech" },
  pilar:      { n: "Pilar Rúnico", spr: "pylon", hp: 70, atk: 0, def: 3, spd: 0, r: 7, xp: 10, gold: [0, 0], aggro: 0, col: "#ffb52e", lvl: 8, eqc: 0, drops: [], noElite: true, nobest: true, still: true },
  golem_cristal:{ n: "Golem de Cristal", spr: "golemC", hp: 95, atk: 17, def: 7, spd: 24, r: 7, xp: 34, gold: [8, 14], aggro: 90, col: "#8ad8ff", lvl: 9, eqc: .2, drops: [["cristal", .5], ["pocao", .1]], scale: 1.25, heavy: true, shatter: true,
    desc: "Golens que cresceram no fundo da Mina Abandonada. Ao se partir, soltam estilhaços: afaste-se quando um deles cair!", sfx: "grunt" },
  colosso:    { n: "Colosso de Cristal", spr: "crystal", hp: 6000, atk: 23, def: 7, spd: 26, r: 12, xp: 380, gold: [260, 320], aggro: 500, col: "#b48aff", boss: true, scale: 2.4, lvl: 11, drops: [],
    desc: "O coração vivo da Mina Abandonada, guardião da terceira Chave Rúnica. Faz chover estilhaços, ergue espinhos de cristal em linha e, ferido, chama golens de cristal.", sfx: "grunt" },
  guardiao:   { n: "Guardião de Aldor", spr: "guardian", hp: 4200, atk: 21, def: 6, spd: 24, r: 12, xp: 300, gold: [220, 280], aggro: 500, col: "#7d8290", boss: true, scale: 2.4, lvl: 10, drops: [],
    desc: "Colosso de pedra que protege a Pedra-Oráculo há séculos. Na metade da luta, ergue um escudo ligado a dois Pilares Rúnicos: destrua os pilares para quebrá-lo.", sfx: "grunt" },
  grukk:      { n: "Grukk, o Líder Goblin", spr: "grukk", hp: 2000, atk: 17, def: 4, spd: 36, r: 11, xp: 180, gold: [180, 220], aggro: 500, col: "#5d8a3a", boss: true, scale: 2, lvl: 9, drops: [],
    desc: "Chefe dos goblins da Floresta Sombria. Luta em 3 fases: fica mais furioso, joga machados e faz o chão tremer.", sfx: "roar" }
};
