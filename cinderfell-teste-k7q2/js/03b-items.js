"use strict";
/* =========================================================
   EQUIPAMENTOS: raridades, bases, bônus aleatórios, únicos
   ========================================================= */
const RAR = [
  { n: "Comum",    col: "#e8e8e8", aff: 0, mult: 1,    val: 1,  sym: "",  beam: null },
  { n: "Incomum",  col: "#5fe05f", aff: 1, mult: 1.1,  val: 2,  sym: "•", beam: "95,224,95" },
  { n: "Raro",     col: "#4da6ff", aff: 2, mult: 1.25, val: 4,  sym: "◆", beam: "77,166,255" },
  { n: "Épico",    col: "#c77dff", aff: 3, mult: 1.45, val: 9,  sym: "★", beam: "199,125,255" },
  { n: "Lendário", col: "#ffb52e", aff: 3, mult: 1.7,  val: 20, sym: "♛", beam: "255,181,46" }
];
const EQ_SLOTS = ["arma", "mao", "cabeca", "corpo", "botas", "anel1", "anel2", "colar", "mochila"];  // armadura de pet fica no próprio pet
const SLOT_NAMES = { arma: "Arma", mao: "Mão secundária", cabeca: "Cabeça", corpo: "Corpo", botas: "Botas", anel1: "Anel 1", anel2: "Anel 2", colar: "Colar", mochila: "Mochila", anel: "Anel", pet: "Armadura de pet" };
const STACK_MAX = 20;

/* Bases: [chave, espaço, classe, nome, gênero(m/f/fp), nível mínimo, ícone, cor, cor escura, stats] */
const BASES = {};
function base(k, slot, cls, n, g, lv, ic, col, col2, st, wt){ BASES[k] = { k, slot, cls, n, g, lv, ic, col, col2, st, wt }; }
// armas (wt = tipo: cada tipo ataca de um jeito; ver 07e-moves.js)
base("g_w1", "arma", "guerreiro", "Espada de Madeira", "f", 1, "sword", "#c8a070", "#8a5a2b", { atk: 2 }, "espada");
base("g_w2", "arma", "guerreiro", "Espada de Ferro", "f", 4, "sword", "#b8c0cc", "#6c7480", { atk: 6 }, "espada");
base("g_w3", "arma", "guerreiro", "Espada de Aço", "f", 10, "sword", "#e8f0ff", "#9aa3b0", { atk: 11 }, "espada");
base("g_w4", "arma", "guerreiro", "Espada Rúnica", "f", 18, "sword", "#7df9ff", "#2e7a9a", { atk: 17 }, "espada");
base("g_w5", "arma", "guerreiro", "Espada do Cavaleiro Negro", "f", 26, "sword", "#5a5070", "#f2c230", { atk: 25 }, "espada");
base("g_ax1", "arma", "guerreiro", "Machadinha", "f", 1, "axe", "#c8a070", "#8a5a2b", { atk: 3 }, "machado");
base("g_ax2", "arma", "guerreiro", "Machado de Ferro", "m", 4, "axe", "#b8c0cc", "#6c7480", { atk: 8 }, "machado");
base("g_ax3", "arma", "guerreiro", "Machado de Batalha", "m", 10, "axe", "#e8f0ff", "#9aa3b0", { atk: 14 }, "machado");
base("g_ax4", "arma", "guerreiro", "Machado Rúnico", "m", 18, "axe", "#ff9a5a", "#a03a1a", { atk: 21 }, "machado");
base("g_ax5", "arma", "guerreiro", "Machado do Titã", "m", 26, "axe", "#5a5070", "#f2c230", { atk: 31 }, "machado");
base("g_sp1", "arma", "guerreiro", "Lança de Madeira", "f", 1, "spear", "#c8a070", "#8a5a2b", { atk: 2 }, "lanca");
base("g_sp2", "arma", "guerreiro", "Lança de Ferro", "f", 4, "spear", "#b8c0cc", "#6c7480", { atk: 6, crit: 2 }, "lanca");
base("g_sp3", "arma", "guerreiro", "Lança de Aço", "f", 10, "spear", "#e8f0ff", "#9aa3b0", { atk: 11, crit: 3 }, "lanca");
base("g_sp4", "arma", "guerreiro", "Lança Rúnica", "f", 18, "spear", "#7df9ff", "#2e7a9a", { atk: 16, crit: 4 }, "lanca");
base("g_sp5", "arma", "guerreiro", "Lança do Dragão", "f", 26, "spear", "#e05a3a", "#f2c230", { atk: 24, crit: 5 }, "lanca");
base("a_w1", "arma", "arqueiro", "Arco Curto", "m", 1, "bow", "#c8a070", "#8a5a2b", { atk: 2 }, "arco");
base("a_w2", "arma", "arqueiro", "Arco de Caça", "m", 4, "bow", "#8a5a2b", "#5a3618", { atk: 6 }, "arco");
base("a_w3", "arma", "arqueiro", "Arco Longo", "m", 10, "bow", "#5a3618", "#3a2010", { atk: 11 }, "arco");
base("a_w4", "arma", "arqueiro", "Arco Élfico", "m", 18, "bow", "#7cc35a", "#2f7a33", { atk: 17 }, "arco");
base("a_w5", "arma", "arqueiro", "Arco Celeste", "m", 26, "bow", "#dfe8ff", "#7a8ad0", { atk: 25 }, "arco");
base("a_cb1", "arma", "arqueiro", "Besta Leve", "f", 1, "xbow", "#c8a070", "#8a5a2b", { atk: 3 }, "besta");
base("a_cb2", "arma", "arqueiro", "Besta de Ferro", "f", 4, "xbow", "#8a5a2b", "#6c7480", { atk: 9 }, "besta");
base("a_cb3", "arma", "arqueiro", "Besta Pesada", "f", 10, "xbow", "#5a3618", "#9aa3b0", { atk: 15 }, "besta");
base("a_cb4", "arma", "arqueiro", "Besta Élfica", "f", 18, "xbow", "#7cc35a", "#2f7a33", { atk: 23 }, "besta");
base("a_cb5", "arma", "arqueiro", "Besta Celeste", "f", 26, "xbow", "#dfe8ff", "#7a8ad0", { atk: 33 }, "besta");
base("m_w1", "arma", "mago", "Cajado de Carvalho", "m", 1, "staff", "#7df9ff", "#2e7a9a", { atk: 2 }, "cajado");
base("m_w2", "arma", "mago", "Cajado de Safira", "m", 4, "staff", "#3b6fe0", "#1e3a80", { atk: 6 }, "cajado");
base("m_w3", "arma", "mago", "Cajado de Cristal", "m", 10, "staff", "#e0f8ff", "#8ab0c8", { atk: 11 }, "cajado");
base("m_w4", "arma", "mago", "Cajado Astral", "m", 18, "staff", "#ffd27a", "#b07a20", { atk: 17 }, "cajado");
base("m_w5", "arma", "mago", "Cajado do Eclipse", "m", 26, "staff", "#c080ff", "#3a1a60", { atk: 25 }, "cajado");
base("m_wd1", "arma", "mago", "Varinha de Galho", "f", 1, "wand", "#9ad0ff", "#6b3e1f", { atk: 1, aspd: 5 }, "varinha");
base("m_wd2", "arma", "mago", "Varinha de Safira", "f", 4, "wand", "#3b6fe0", "#3a2a1a", { atk: 4, aspd: 6 }, "varinha");
base("m_wd3", "arma", "mago", "Varinha de Cristal", "f", 10, "wand", "#e0f8ff", "#4a3a5a", { atk: 8, aspd: 7 }, "varinha");
base("m_wd4", "arma", "mago", "Varinha Astral", "f", 18, "wand", "#ffd27a", "#4a3a5a", { atk: 12, aspd: 8 }, "varinha");
base("m_wd5", "arma", "mago", "Varinha do Eclipse", "f", 26, "wand", "#c080ff", "#1a1424", { atk: 18, aspd: 10 }, "varinha");
base("m_ob1", "arma", "mago", "Orbe de Vidro", "m", 1, "morb", "#9ad0ff", "#3a6a9a", { atk: 3 }, "orbe");
base("m_ob2", "arma", "mago", "Orbe de Safira", "m", 4, "morb", "#3b6fe0", "#1e3a80", { atk: 8 }, "orbe");
base("m_ob3", "arma", "mago", "Orbe de Cristal", "m", 10, "morb", "#e0f8ff", "#8ab0c8", { atk: 14 }, "orbe");
base("m_ob4", "arma", "mago", "Orbe Astral", "m", 18, "morb", "#ffd27a", "#b07a20", { atk: 21 }, "orbe");
base("m_ob5", "arma", "mago", "Orbe do Eclipse", "m", 26, "morb", "#c080ff", "#3a1a60", { atk: 31 }, "orbe");
// mão secundária: escudo (guerreiro), aljava (arqueiro), grimório (mago)
base("g_sh1", "mao", "guerreiro", "Broquel de Madeira", "m", 1, "shield", "#a87a4a", "#5a3618", { def: 2, block: 6 });
base("g_sh2", "mao", "guerreiro", "Escudo de Ferro", "m", 4, "shield", "#9aa3b0", "#5c6470", { def: 4, block: 8 });
base("g_sh3", "mao", "guerreiro", "Escudo de Aço", "m", 10, "shield", "#d8e0ec", "#8a94a4", { def: 7, block: 10 });
base("g_sh4", "mao", "guerreiro", "Escudo do Paladino", "m", 18, "shield", "#f2c230", "#a07a10", { def: 11, block: 12 });
base("g_sh5", "mao", "guerreiro", "Escudo do Cavaleiro Negro", "m", 26, "shield", "#3a3448", "#f2c230", { def: 16, block: 14 });
base("a_qv1", "mao", "arqueiro", "Aljava de Pano", "f", 1, "quiver", "#c9b48a", "#8a7a5a", { atk: 1, multi: 5 });
base("a_qv2", "mao", "arqueiro", "Aljava de Couro", "f", 4, "quiver", "#8a5a2b", "#5a3618", { atk: 2, multi: 7 });
base("a_qv3", "mao", "arqueiro", "Aljava do Caçador", "f", 10, "quiver", "#4f7a5a", "#24402c", { atk: 4, multi: 9 });
base("a_qv4", "mao", "arqueiro", "Aljava Élfica", "f", 18, "quiver", "#b8f070", "#4f8a2a", { atk: 6, multi: 11 });
base("a_qv5", "mao", "arqueiro", "Aljava Celeste", "f", 26, "quiver", "#dfe8ff", "#7a8ad0", { atk: 9, multi: 13 });
base("m_gr1", "mao", "mago", "Grimório de Aprendiz", "m", 1, "tome", "#8a5a2b", "#5a3618", { mp: 10, mpr: .3 });
base("m_gr2", "mao", "mago", "Grimório do Feiticeiro", "m", 4, "tome", "#2e4fa8", "#1a2a60", { mp: 18, mpr: .5 });
base("m_gr3", "mao", "mago", "Grimório Arcano", "m", 10, "tome", "#a02a3a", "#5a1020", { mp: 28, mpr: .7 });
base("m_gr4", "mao", "mago", "Grimório Astral", "m", 18, "tome", "#e8e8ff", "#7a7ab0", { mp: 40, mpr: 1 });
base("m_gr5", "mao", "mago", "Grimório do Eclipse", "m", 26, "tome", "#3a1a60", "#c080ff", { mp: 55, mpr: 1.4 });
// cabeça
base("g_h1", "cabeca", "guerreiro", "Elmo de Couro", "m", 1, "helm", "#8a5a2b", "#5a3618", { def: 1 });
base("g_h2", "cabeca", "guerreiro", "Elmo de Ferro", "m", 4, "helm", "#9aa3b0", "#5c6470", { def: 3 });
base("g_h3", "cabeca", "guerreiro", "Elmo de Aço", "m", 10, "helm", "#d8e0ec", "#8a94a4", { def: 5 });
base("g_h4", "cabeca", "guerreiro", "Elmo do Paladino", "m", 18, "helm", "#f2c230", "#a07a10", { def: 8 });
base("g_h5", "cabeca", "guerreiro", "Elmo do Cavaleiro Negro", "m", 26, "helm", "#3a3448", "#1e1a28", { def: 12 });
base("a_h1", "cabeca", "arqueiro", "Capuz de Pano", "m", 1, "hood", "#7cc35a", "#2a5a26", { def: 1 });
base("a_h2", "cabeca", "arqueiro", "Capuz de Couro", "m", 4, "hood", "#a5703a", "#5a3618", { def: 2, hp: 5 });
base("a_h3", "cabeca", "arqueiro", "Capuz do Caçador", "m", 10, "hood", "#4f7a5a", "#24402c", { def: 4, hp: 10 });
base("a_h4", "cabeca", "arqueiro", "Capuz Élfico", "m", 18, "hood", "#b8f070", "#4f8a2a", { def: 6, hp: 15 });
base("a_h5", "cabeca", "arqueiro", "Capuz do Bosque Antigo", "m", 26, "hood", "#2f4a2a", "#18261a", { def: 9, hp: 24 });
base("m_h1", "cabeca", "mago", "Chapéu de Aprendiz", "m", 1, "hat", "#b07ae0", "#6a32a0", { def: 1, mp: 8 });
base("m_h2", "cabeca", "mago", "Chapéu de Feiticeiro", "m", 4, "hat", "#5a8ae8", "#2e4fa8", { def: 1, mp: 16 });
base("m_h3", "cabeca", "mago", "Chapéu Arcano", "m", 10, "hat", "#e05a4a", "#8a2a1f", { def: 2, mp: 26 });
base("m_h4", "cabeca", "mago", "Chapéu Astral", "m", 18, "hat", "#f0f0ff", "#8a8ab0", { def: 3, mp: 40 });
base("m_h5", "cabeca", "mago", "Chapéu do Eclipse", "m", 26, "hat", "#2a1a40", "#140a22", { def: 5, mp: 58 });
// corpo
base("g_b1", "corpo", "guerreiro", "Cota de Couro", "f", 1, "armor", "#c0392b", "#7a1f1f", { def: 2, hp: 8 });
base("g_b2", "corpo", "guerreiro", "Cota de Malha", "f", 4, "armor", "#b8c0cc", "#6c7480", { def: 5, hp: 20 });
base("g_b3", "corpo", "guerreiro", "Armadura de Placas", "f", 10, "armor", "#e0e8f4", "#8a94a4", { def: 9, hp: 35 });
base("g_b4", "corpo", "guerreiro", "Armadura do Paladino", "f", 18, "armor", "#f2c230", "#a07a10", { def: 14, hp: 55 });
base("g_b5", "corpo", "guerreiro", "Armadura do Cavaleiro Negro", "f", 26, "armor", "#3a3448", "#1e1a28", { def: 20, hp: 80 });
base("a_b1", "corpo", "arqueiro", "Gibão de Pano", "m", 1, "armor", "#7cc35a", "#3f8f3a", { def: 2, hp: 5 });
base("a_b2", "corpo", "arqueiro", "Couraça de Caçador", "f", 4, "armor", "#a5703a", "#6b4426", { def: 4, hp: 12 });
base("a_b3", "corpo", "arqueiro", "Couraça Reforçada", "f", 10, "armor", "#5a7a6a", "#2c4036", { def: 7, hp: 24 });
base("a_b4", "corpo", "arqueiro", "Manto Élfico", "m", 18, "armor", "#c8f0a0", "#5a9a3a", { def: 10, hp: 36 });
base("a_b5", "corpo", "arqueiro", "Manto do Bosque Antigo", "m", 26, "armor", "#2f4a2a", "#18261a", { def: 14, hp: 52 });
base("m_b1", "corpo", "mago", "Túnica de Aprendiz", "f", 1, "armor", "#6a32a0", "#3a1a60", { def: 1, mp: 10 });
base("m_b2", "corpo", "mago", "Manto de Feiticeiro", "m", 4, "armor", "#2e4fa8", "#1a2a60", { def: 3, mp: 20 });
base("m_b3", "corpo", "mago", "Manto Arcano", "m", 10, "armor", "#a02a3a", "#5a1020", { def: 5, mp: 35 });
base("m_b4", "corpo", "mago", "Vestes Astrais", "fp", 18, "armor", "#e8e8ff", "#7a7ab0", { def: 8, mp: 55 });
base("m_b5", "corpo", "mago", "Vestes do Eclipse", "fp", 26, "armor", "#2a1a40", "#140a22", { def: 11, mp: 78 });
// botas, anéis, colares (todas as classes)
base("bt1", "botas", null, "Botas de Pano", "fp", 1, "boots", "#c9b48a", "#8a7a5a", { def: 1, mspd: 2 });
base("bt2", "botas", null, "Botas de Couro", "fp", 4, "boots", "#8a5a2b", "#5a3618", { def: 2, mspd: 3 });
base("bt3", "botas", null, "Botas de Ferro", "fp", 10, "boots", "#9aa3b0", "#5c6470", { def: 4, mspd: 3 });
base("bt4", "botas", null, "Botas Aladas", "fp", 18, "boots", "#f0f4ff", "#9aa3c0", { def: 5, mspd: 8 });
base("bt5", "botas", null, "Botas do Vento Celeste", "fp", 26, "boots", "#3a3448", "#9ad0ff", { def: 8, mspd: 10 });
base("rg1", "anel", null, "Anel de Cobre", "m", 1, "ring", "#c87533", "#7a4a1f", { hp: 8 });
base("rg2", "anel", null, "Anel de Prata", "m", 4, "ring", "#d8e0ec", "#8a94a4", { hp: 14 });
base("rg3", "anel", null, "Anel de Ouro", "m", 10, "ring", "#f2c230", "#a07a10", { hp: 22 });
base("rg4", "anel", null, "Anel de Platina", "m", 18, "ring", "#e8f8ff", "#8ab0c8", { hp: 32 });
base("rg5", "anel", null, "Anel de Mithril", "m", 26, "ring", "#bfe8ff", "#5a8ab0", { hp: 46 });
base("am1", "colar", null, "Amuleto de Osso", "m", 1, "amulet", "#e8e0d0", "#9a9080", { mp: 8 });
base("am2", "colar", null, "Amuleto de Jade", "m", 4, "amulet", "#3fbf7f", "#1f7a4f", { mp: 14 });
base("am3", "colar", null, "Amuleto de Rubi", "m", 10, "amulet", "#e74c3c", "#8a1f1f", { mp: 22 });
base("am4", "colar", null, "Amuleto Estelar", "m", 18, "amulet", "#b07ae0", "#6a32a0", { mp: 32 });
base("am5", "colar", null, "Amuleto do Eclipse", "m", 26, "amulet", "#c080ff", "#3a1a60", { mp: 46 });
// armaduras de pet
base("pt1", "pet", null, "Coleira de Couro", "f", 1, "collar", "#8a5a2b", "#5a3618", { def: 1, hp: 10 });
base("pt2", "pet", null, "Armadura de Pet de Couro", "f", 4, "collar", "#c08040", "#6b4426", { def: 3, hp: 22 });
base("pt3", "pet", null, "Armadura de Pet de Ferro", "f", 10, "collar", "#b8c0cc", "#6c7480", { def: 6, hp: 40 });
base("pt4", "pet", null, "Barda Rúnica", "f", 18, "collar", "#7df9ff", "#2e7a9a", { def: 10, hp: 70 });
base("pt5", "pet", null, "Barda do Dragão", "f", 26, "collar", "#e05a3a", "#7a1f1f", { def: 15, hp: 100 });
// mochilas (sem bônus aleatórios)
base("bag1", "mochila", null, "Bolsa de Pano", "f", 1, "bag", "#c9b48a", "#8a7a5a", { cap: 16 });
base("bag2", "mochila", null, "Bolsa de Couro", "f", 1, "bag", "#8a5a2b", "#5a3618", { cap: 22 });
base("bag3", "mochila", null, "Mochila de Viajante", "f", 1, "bag", "#4d7aa8", "#2a4a6a", { cap: 30 });
base("bag4", "mochila", null, "Mochila do Aventureiro", "f", 1, "bag", "#a02a3a", "#5a1020", { cap: 38 });
base("bag5", "mochila", null, "Bolsa Dimensional", "f", 1, "bag", "#7a3fd0", "#3a1a70", { cap: 50, sell: .1 });
const BAG_BY_RAR = ["bag1", "bag2", "bag3", "bag4", "bag5"];

/* Itens únicos (nome e efeito fixos) */
const UNIQ = {
  fenix:      { n: "Anel da Fênix", slot: "anel", r: 4, ic: "ring", col: "#ff7a2e", st: { hp: 20, vit: 4 }, sp: { revive: .4 }, d: "Ao morrer, você renasce com 40% da vida. Recarrega em 5 minutos." },
  reiladrao:  { n: "Anel do Rei Ladrão", slot: "anel", r: 4, ic: "ring", col: "#ffd23f", st: { luck: 20 }, sp: { autoloot: 1, autosell: 1 }, d: "Coleta todo o loot sozinho. Com a mochila cheia, vende itens comuns para abrir espaço." },
  saqueador:  { n: "Anel do Saqueador", slot: "anel", r: 3, ic: "ring", col: "#c0a060", st: { luck: 10 }, sp: { autoloot: 1 }, d: "Ao derrotar uma criatura, todo o loot voa direto para a sua mochila.", quest: true },
  mascate:    { n: "Anel do Mascate", slot: "anel", r: 3, ic: "ring", col: "#e0c070", st: {}, sp: { slots: 6, sell: .15 }, d: "+6 espaços na mochila e o Bento paga 15% a mais." },
  vampiro:    { n: "Anel do Vampiro", slot: "anel", r: 3, ic: "ring", col: "#a01020", st: { steal: 4, for: 2 }, sp: {}, d: "Recupera parte do dano causado como vida." },
  arcanista:  { n: "Anel do Arcanista", slot: "anel", r: 3, ic: "ring", col: "#5a8ae8", st: { mp: 30, sab: 3 }, sp: { cost: -.15 }, d: "Habilidades gastam 15% menos mana." },
  bolsofundo: { n: "Anel do Bolso Fundo", slot: "anel", r: 2, ic: "ring", col: "#8a7a5a", st: {}, sp: { slots: 4 }, d: "+4 espaços na mochila." },
  presas:     { n: "Colar de Presas", slot: "colar", r: 2, ic: "amulet", col: "#e8e0d0", st: { crit: 10 }, sp: {}, d: "Feito com presas de lobo." },
  magnetico:  { n: "Anel Magnético", slot: "anel", r: 1, ic: "ring", col: "#9aa3b0", st: {}, sp: { magnet: 3 }, d: "Puxa ouro e itens de muito mais longe." },
  jade:       { n: "Amuleto de Jade Ancestral", slot: "colar", r: 1, ic: "amulet", col: "#3fbf7f", st: { regen: 1 }, sp: {}, d: "Regenera vida aos poucos." },
  guardiao:   { n: "Talismã do Guardião", slot: "colar", r: 3, ic: "amulet", col: "#d8e0ec", st: { res: 4 }, sp: { taken: -.1 }, d: "Reduz 10% de todo dano recebido." },
  tavo:       { n: "Insígnia de Valtor", slot: "colar", r: 3, ic: "medal", col: "#c0a060", st: { hp: 25, res: 3 }, sp: { taken: -.06 }, d: "Presente do soldado Tavo. Reduz 6% de todo dano recebido.", quest: true },
  quitina:    { n: "Anel de Quitina", slot: "anel", r: 3, ic: "ring", col: "#5a7a8a", st: { res: 5, hp: 25 }, sp: { taken: -.05 }, excl: true, d: "Feito da carapaça do Kharrak. Reduz 5% de todo dano recebido." },
  tecela:     { n: "Fuso da Tecelã", slot: "colar", r: 4, ic: "amulet", col: "#dfe8ff", st: { hp: 40, dodge: 6, sab: 3 }, sp: { cost: -.1 }, excl: true, d: "Presente de Vésper. Habilidades gastam 10% menos mana. Os fios de prata ainda brilham." },
  viuva:      { n: "Anel da Viúva", slot: "anel", r: 4, ic: "ring", col: "#dfe8ff", st: { atk: 7, crit: 6, steal: 4 }, sp: { dmg: .06 }, excl: true, d: "Só cai da Viúva Prateada. Rouba 4% do dano como vida e +6% de todo dano causado." },
  cinzas:     { n: "Anel das Cinzas", slot: "anel", r: 4, ic: "ring", col: "#ff7a2e", st: { atk: 8, for: 3, crit: 5 }, sp: { dmg: .1 }, excl: true, d: "Só cai do Arauto das Cinzas. +10% de todo dano causado." },
  brasa:      { n: "Coração de Brasa", slot: "colar", r: 4, ic: "amulet", col: "#ff5a2a", st: { hp: 50, vit: 4, regen: 1.5 }, sp: { taken: -.06 }, excl: true, d: "Só cai do Arauto das Cinzas. Pulsa quente: regenera vida e reduz 6% do dano recebido." },
  medalhao:   { n: "Medalhão Sombrio", slot: "colar", r: 4, ic: "medal", col: "#6a32a0", st: {}, sp: { dmg: .4, hpPct: -.25 }, d: "Tem o selo de Malgrath. Amaldiçoado: +40% de dano, mas -25% de vida máxima.", quest: true, cursed: true }
};
/* Poderes lendários (itens lendários que não são únicos) */
const LPOW = {
  arma:   { k: "eco", n: "Eco da Lâmina", d: "15% de chance de atacar duas vezes." },
  corpo:  { k: "thorns", n: "Espinhos", d: "Devolve 20% do dano corpo a corpo recebido." },
  botas:  { k: "hermes", n: "Passos de Hermes", d: "+15% de velocidade e +5% de esquiva." },
  cabeca: { k: "clareza", n: "Coroa da Clareza", d: "Habilidades gastam 20% menos mana." },
  mao:    { k: "reflexo", n: "Reflexo Perfeito", d: "A esquiva recarrega 40% mais rápido e o golpe depois dela causa +40% de dano." }
};

/* Bônus aleatórios */
const AFF = {
  for:   { n: "Força",            suf: "do Urso",       adj: ["Robusto", "Robusta", "Robustas"],         v: (L) => 1 + L * .35 },
  vit:   { n: "Vitalidade",       suf: "da Vida",       adj: ["Vigoroso", "Vigorosa", "Vigorosas"],      v: (L) => 1 + L * .35 },
  res:   { n: "Resistência",      suf: "da Muralha",    adj: ["Resistente", "Resistente", "Resistentes"], v: (L) => 1 + L * .3 },
  sab:   { n: "Sabedoria",        suf: "do Sábio",      adj: ["Sábio", "Sábia", "Sábias"],               v: (L) => 1 + L * .35 },
  atk:   { n: "Ataque",           suf: "da Fúria",      adj: ["Afiado", "Afiada", "Afiadas"],            v: (L) => 1 + L * .5, slots: ["arma", "mao", "anel", "colar"] },
  def:   { n: "Defesa",           suf: "do Guardião",   adj: ["Reforçado", "Reforçada", "Reforçadas"],   v: (L) => 1 + L * .4, slots: ["mao", "cabeca", "corpo", "botas", "anel"] },
  hp:    { n: "Vida máxima",      suf: "do Troll",      adj: ["Vivo", "Viva", "Vivas"],                  v: (L) => 8 + L * 3 },
  mp:    { n: "Mana máxima",      suf: "do Arcano",     adj: ["Místico", "Mística", "Místicas"],         v: (L) => 6 + L * 2 },
  crit:  { n: "% Crítico",        suf: "da Precisão",   adj: ["Preciso", "Precisa", "Precisas"],         v: () => 4, pct: 1 },
  critd: { n: "% Dano crítico",   suf: "do Carrasco",   adj: ["Cruel", "Cruel", "Cruéis"],               v: () => 14, pct: 1, slots: ["arma", "anel", "colar", "cabeca"] },
  aspd:  { n: "% Vel. de ataque", suf: "da Pressa",     adj: ["Ágil", "Ágil", "Ágeis"],                  v: () => 7, pct: 1, slots: ["arma", "anel", "colar"] },
  mspd:  { n: "% Vel. de movimento", suf: "do Vento",   adj: ["Veloz", "Veloz", "Velozes"],              v: () => 5, pct: 1, slots: ["botas", "anel"] },
  steal: { n: "% Roubo de vida",  suf: "do Vampiro",    adj: ["Sanguinário", "Sanguinária", "Sanguinárias"], v: () => 2, pct: 1, slots: ["arma", "anel", "colar"] },
  dodge: { n: "% Esquiva",        suf: "da Sombra",     adj: ["Esquivo", "Esquiva", "Esquivas"],         v: () => 3, pct: 1, slots: ["botas", "corpo", "cabeca", "anel", "mao"] },
  regen: { n: "Vida por segundo", suf: "da Renovação",  adj: ["Renovador", "Renovadora", "Renovadoras"], v: (L) => .4 + L * .08, dec: 1 },
  luck:  { n: "% Sorte",          suf: "da Fortuna",    adj: ["Sortudo", "Sortuda", "Sortudas"],         v: () => 8, pct: 1, slots: ["anel", "colar", "botas", "cabeca"] }
};
const STAT_LABEL = { atk: "Ataque", def: "Defesa", hp: "Vida máxima", mp: "Mana máxima", for: "Força", vit: "Vitalidade", res: "Resistência", sab: "Sabedoria", crit: "% Crítico", critd: "% Dano crítico", aspd: "% Vel. de ataque", mspd: "% Vel. de movimento", steal: "% Roubo de vida", dodge: "% Esquiva", regen: "Vida por segundo", luck: "% Sorte", cap: "Espaços", block: "% Bloqueio", multi: "% Flecha extra", mpr: "Mana por segundo" };
const STAT_ORDER = ["atk", "def", "hp", "mp", "for", "vit", "res", "sab", "crit", "critd", "aspd", "mspd", "steal", "dodge", "block", "multi", "regen", "mpr", "luck", "cap"];
const GIDX = { m: 0, f: 1, fp: 2 };

const uid = () => Math.random().toString(36).slice(2, 8) + (Date.now() % 1e6).toString(36);
function tierFor(lv){ return lv >= 26 ? 5 : lv >= 18 ? 4 : lv >= 10 ? 3 : lv >= 4 ? 2 : 1; }
function rollRarity(minR = 0, maxR = 4, boost = 1){
  const luck = G.P ? 1 + stats().luck / 100 : 1;
  const w = [70, 22 * luck * boost, 6.5 * luck * boost, 1.3 * luck * boost, .2 * luck * boost];
  let tot = 0; for(let i = minR; i <= maxR; i++) tot += w[i];
  let x = Math.random() * tot;
  for(let i = minR; i <= maxR; i++){ x -= w[i]; if(x <= 0) return i; }
  return minR;
}
function rollAffixes(slot, L, r, n, exclude = []){
  const pool = slot === "pet" ? ["atk", "def", "hp", "regen"].filter(k => !exclude.includes(k)) : Object.keys(AFF).filter(k => (!AFF[k].slots || AFF[k].slots.includes(slot)) && !exclude.includes(k));
  const out = [];
  for(let i = 0; i < n && pool.length; i++){
    const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], A = AFF[k];
    let v = A.v(L) * RAR[r].mult * rand(.7, 1.15);
    v = A.dec ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
    out.push([k, v]);
  }
  return out;
}
/* Cria um equipamento. opts: { slot, cls, lv, r, minR, maxR, boost, uq } */
function genItem(o = {}){
  const P = G.P, lv = Math.max(1, o.lv || (P ? P.lvl : 1));
  if(o.uq){ const U = UNIQ[o.uq]; return { u: uid(), uq: o.uq, r: U.r, l: lv, a: [], nw: true }; }
  let r = o.r != null ? o.r : rollRarity(o.minR || 0, o.maxR != null ? o.maxR : 4, o.boost || 1);
  let slot = o.slot || pick(["arma", "arma", "arma", "mao", "mao", "cabeca", "cabeca", "corpo", "corpo", "corpo", "botas", "botas", "anel", "anel", "colar", "colar", "mochila", "pet"]);
  if(slot === "mochila"){ if(r === 0) r = 1; return { u: uid(), b: BAG_BY_RAR[r], r, l: lv, a: [], nw: true }; }
  if(slot === "anel" || slot === "colar"){
    if(r === 0) r = 1;
    const uniq = Object.keys(UNIQ).filter(k => UNIQ[k].slot === slot && UNIQ[k].r === r && !UNIQ[k].quest && !UNIQ[k].excl);
    if(uniq.length && (r === 4 || Math.random() < .25)) return { u: uid(), uq: pick(uniq), r, l: lv, a: [], nw: true };
  }
  let cls = null;
  if(["arma", "mao", "cabeca", "corpo"].includes(slot)) cls = o.cls || (P && Math.random() < .8 ? P.cls : pick(Object.keys(CLASSES)));
  // arma: sorteia o tipo (espada, machado, lança...); o tipo pode vir pedido em o.wt
  const wt = slot === "arma" ? (o.wt || pick(WT_POOL[cls] || [null])) : null;
  const cands = Object.values(BASES).filter(B => B.slot === slot && B.cls === cls && B.lv <= lv && (!wt || B.wt === wt));
  const B = cands.sort((a, b) => b.lv - a.lv)[r >= 3 || Math.random() < .75 ? 0 : Math.min(1, cands.length - 1)] || cands[0];
  const it = { u: uid(), b: B.k, r, l: lv, a: rollAffixes(slot, lv, r, RAR[r].aff), nw: true };
  if(r === 4 && LPOW[slot]) it.lp = LPOW[slot].k;
  return it;
}
function itemDef(it){ return it.uq ? UNIQ[it.uq] : BASES[it.b]; }
/* Tipos de arma de cada classe (a espada/arco/cajado aparecem com mais frequência) */
const WT_POOL = { guerreiro: ["espada", "espada", "machado", "lanca"], arqueiro: ["arco", "arco", "besta"], mago: ["cajado", "cajado", "varinha", "orbe"] };
/* ---------- Conjuntos de equipamento (ligados aos chefes) ----------
   3 peças (cabeça, corpo, botas) + o acessório único do mesmo chefe = 4 peças.
   Cada peça tem o visual mais forte da classe, com as cores do conjunto. */
const SETS = {
  kharrak: { n: "Carapaça de Kharrak", ic: "🪲", src: "Kharrak, o Besouro de Ferro (Bosque das Teias)", names: { cabeca: "Elmo de Kharrak", corpo: "Couraça de Kharrak", botas: "Grevas de Kharrak" }, uq: ["quitina"], col: "#7a9aaa", col2: "#2e3e48", rgb: "154,208,224",
    b2: { def: 8, hp: 50 }, b4: { hp: 60, res: 4, taken: -.12 }, d2: "+8 defesa e +50 vida", d4: "+60 vida, +4 resistência e -12% de todo dano recebido" },
  vesper:  { n: "Seda da Tecelã", ic: "🕸️", src: "Vésper, a Rainha das Teias (Ninho da Rainha)", names: { cabeca: "Véu da Tecelã", corpo: "Manto da Tecelã", botas: "Sapatilhas da Tecelã" }, uq: ["tecela"], col: "#e8ecfa", col2: "#7a6aa0", rgb: "223,232,255",
    b2: { dodge: 6, mp: 30 }, b4: { sab: 4, cost: -.15, mspd: 8 }, web: true, d2: "+6% esquiva e +30 mana", d4: "+4 sabedoria, habilidades gastam 15% menos mana, +8% velocidade e teias não prendem você" },
  arauto:  { n: "Cinzas do Arauto", ic: "🔥", src: "Ignar, o Arauto das Cinzas (evento das 12h e 20h)", names: { cabeca: "Coroa das Cinzas", corpo: "Peitoral das Cinzas", botas: "Botas das Cinzas" }, uq: ["cinzas", "brasa"], col: "#3e3438", col2: "#ff6a1a", rgb: "255,122,46",
    b2: { atk: 8, crit: 5 }, b4: { for: 4, dmg: .15 }, burn: true, d2: "+8 ataque e +5% crítico", d4: "+4 força, +15% de dano e seus golpes incendeiam os inimigos" }
};
const SET_SLOTS = ["cabeca", "corpo", "botas"];
function setOfItem(it){ if(!it) return null; if(it.set) return it.set; if(it.uq) for(const k in SETS) if(SETS[k].uq.includes(it.uq)) return k; return null; }
function setCount(k){
  if(!G.eq || !SETS[k]) return 0; let n = 0;
  for(const s of SET_SLOTS){ const it = G.eq[s]; if(it && it.set === k) n++; }
  for(const s of ["anel1", "anel2", "colar"]){ const it = G.eq[s]; if(it && it.uq && SETS[k].uq.includes(it.uq)){ n++; break; } }
  return n;
}
function setOn(k, n){ return setCount(k) >= n; }
function setBonusStats(){ const g = {}; for(const k in SETS){ const c = setCount(k), S = SETS[k]; if(c >= 2) for(const s in S.b2) g[s] = (g[s] || 0) + S.b2[s]; if(c >= 4) for(const s in S.b4) g[s] = (g[s] || 0) + S.b4[s]; } return g; }
/* Peça de conjunto: prefere uma que o herói ainda não tem */
function genSetItem(k, lv){
  const own = new Set(); for(const s of SET_SLOTS){ const e = G.eq[s]; if(e && e.set === k) own.add(s); } for(const x of G.inv) if(x.eq && x.eq.set === k) own.add(itemSlot(x.eq));
  const free = SET_SLOTS.filter(s => !own.has(s)), slot = pick(free.length ? free : SET_SLOTS);
  const it = genItem({ slot, cls: G.P.cls, r: 3, lv }); it.set = k; delete it.lp; return it;
}
function itemSlot(it){ return itemDef(it).slot; }
/* Melhorias do Ferreiro (+1 a +5): aumentam os atributos principais do item */
const UP_KEYS = ["atk", "def", "hp", "mp", "pdef", "patk"], UP_BONUS = .1;
function itemName(it){ const n = itemName0(it); return it.up ? `+${it.up} ${n}` : n; }
function itemName0(it){
  if(it.uq) return UNIQ[it.uq].n;
  if(it.set && SETS[it.set]) return SETS[it.set].names[itemSlot(it)] || SETS[it.set].n;
  const B = BASES[it.b]; if(B.slot === "mochila") return B.n;
  let n = B.n;
  if(it.a.length >= 2) n += " " + AFF[it.a[1][0]].adj[GIDX[B.g]];
  if(it.a.length >= 1) n += " " + AFF[it.a[0][0]].suf;
  if(it.lp) n = LPOW[itemSlot(it)].n + ": " + n;
  return n;
}
function itemStats(it){
  const D = itemDef(it), s = {};
  const scale = it.uq ? 1 : (1 + (it.l - D.lv) * .05) * RAR[it.r].mult;
  for(const k in D.st){ const v = D.st[k]; s[k] = k === "cap" || k === "mspd" || k === "sell" || k === "crit" || k === "steal" || k === "luck" || k === "regen" || k === "aspd" || k === "block" || k === "multi" || k === "mpr" ? v : Math.max(1, Math.round(v * scale)); }
  for(const [k, v] of it.a) s[k] = (s[k] || 0) + v;
  if(it.uq) Object.assign(s, Object.fromEntries(Object.entries(UNIQ[it.uq].sp).map(([k, v]) => [k, v])));
  if(it.lp === "eco") s.eco = 1;
  if(it.lp === "thorns") s.thorns = .2;
  if(it.lp === "hermes"){ s.mspd = (s.mspd || 0) + 15; s.dodge = (s.dodge || 0) + 5; }
  if(it.lp === "clareza") s.cost = (s.cost || 0) - .2;
  if(it.lp === "reflexo") s.reflexo = 1;
  if(it.up) for(const k of UP_KEYS) if(s[k]) s[k] = Math.round(s[k] * (1 + UP_BONUS * it.up)) + (s[k] > 0 ? it.up : 0);
  return s;
}
function itemValue(it){ return Math.round(itemValue0(it) * (1 + .3 * (it.up || 0))); }
function itemValue0(it){
  const D = itemDef(it);
  if(it.uq) return 120 * RAR[it.r].val;
  if(D.slot === "mochila") return [40, 120, 450, 1100, 2600][it.r];
  return Math.round((8 + it.l * 5) * RAR[it.r].val);
}
function eqSellPrice(it){ return it.uq && UNIQ[it.uq].quest ? 0 : Math.max(1, Math.floor(itemValue(it) * .3 * stats().sell)); }
const ICONS = {};
function itemCanvas(it){ const D = itemDef(it), col = it.set && SETS[it.set] ? (it.set === "arauto" ? SETS[it.set].col2 : SETS[it.set].col) : D.col, k = D.ic + col; return ICONS[k] || (ICONS[k] = makeIcon(D.ic, col)); }
const ICON_URLS = {};
function itemURL(it){ const D = itemDef(it), k = D.ic + (it.set && SETS[it.set] ? (it.set === "arauto" ? SETS[it.set].col2 : SETS[it.set].col) : D.col); return ICON_URLS[k] || (ICON_URLS[k] = itemCanvas(it).toDataURL()); }
function classCanUse(it){ const D = itemDef(it); return !D.cls || D.cls === G.P.cls; }

/* Linhas de atributos de um item (para a mochila e a loja) */
function fmtStat(k, v){ const pct = AFF[k] && AFF[k].pct || ["crit", "critd", "aspd", "mspd", "steal", "dodge", "luck", "block", "multi"].includes(k); return `+${v}${pct ? "%" : ""} ${STAT_LABEL[k].replace("% ", "")}`; }
function itemLines(it){
  const s = itemStats(it), out = [];
  for(const k of STAT_ORDER) if(s[k]) out.push(k === "cap" ? `🎒 ${s[k]} espaços` : fmtStat(k, s[k]));
  if(it.uq) out.push(`<span class="uqd">✦ ${UNIQ[it.uq].d}</span>`);
  if(it.lp) out.push(`<span class="lpd">♛ ${LPOW[itemSlot(it)].n}: ${LPOW[itemSlot(it)].d}</span>`);
  if(BASES[it.b] && BASES[it.b].st.sell) out.push(`<span class="uqd">✦ Itens vendidos valem +10%</span>`);
  const wt = BASES[it.b] && BASES[it.b].wt; if(wt && typeof WT !== "undefined" && WT[wt]) out.push(`<span class="wtd">⚔️ ${WT[wt].n}: ${WT[wt].d}</span>`);
  if(BASES[it.b] && BASES[it.b].slot === "mao") out.push(`<span class="wtd">${{ guerreiro: "🛡️ Escudo: chance de bloquear 70% de um golpe.", arqueiro: "🏹 Aljava: chance de disparar uma flecha extra.", mago: "📖 Grimório: mais mana e mana por segundo." }[BASES[it.b].cls]}</span>`);
  const sk = setOfItem(it);
  if(sk){ const S = SETS[sk], c = setCount(sk); out.push(`<span class="setd">${S.ic} Conjunto ${S.n} (${c}/4)</span>`, `<span class="setd ${c >= 2 ? "on" : ""}">(2 peças) ${S.d2}</span>`, `<span class="setd ${c >= 4 ? "on" : ""}">(4 peças) ${S.d4}</span>`, `<span class="setd">Cai de: ${S.src}</span>`); }
  return out;
}
function diffLines(it, cur){
  const a = itemStats(it), b = cur ? itemStats(cur) : {}, out = [];
  for(const k of STAT_ORDER){ const d = Math.round(((a[k] || 0) - (b[k] || 0)) * 10) / 10; if(d) out.push(`<span class="${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${d > 0 ? "+" : ""}${d} ${STAT_LABEL[k].replace("% ", "")}</span>`); }
  return out;
}

/* ---------- Migração de saves antigos (v1/v2 → v3) ---------- */
const OLD_EQ = {
  espada_madeira: ["g_w1", 0], espada_ferro: ["g_w2", 0], espada_aco: ["g_w3", 0], machado_grukk: ["g_w3", 3],
  arco_curto: ["a_w1", 0], arco_caca: ["a_w2", 0], arco_longo: ["a_w3", 0], arco_grukk: ["a_w3", 3],
  cajado_carvalho: ["m_w1", 0], cajado_safira: ["m_w2", 0], cajado_cristal: ["m_w3", 0], cajado_grukk: ["m_w3", 3]
};
const OLD_ARMOR = { tunica: 1, couro: 2, malha: 3 };
function migrateSave(s){
  if(s.v >= 3) return s;
  const cls = s.P.cls, pre = { guerreiro: "g", arqueiro: "a", mago: "m" }[cls];
  const conv = id => {
    if(OLD_EQ[id]){ const [b, r] = OLD_EQ[id]; return { u: uid(), b, r, l: Math.max(BASES[b].lv, s.P.lvl), a: r ? rollAffixes("arma", s.P.lvl, r, RAR[r].aff) : [], nw: false }; }
    if(OLD_ARMOR[id]){ const b = pre + "_b" + OLD_ARMOR[id]; return { u: uid(), b, r: 0, l: BASES[b].lv, a: [], nw: false }; }
    if(id === "medalhao") return { u: uid(), uq: "medalhao", r: 4, l: s.P.lvl, a: [], nw: false };
    return null;
  };
  const eq = { arma: null, cabeca: null, corpo: null, botas: null, anel1: null, anel2: null, colar: null, mochila: { u: uid(), b: "bag1", r: 0, l: 1, a: [], nw: false } };
  const oe = s.eq || {};
  if(typeof oe.arma === "string") eq.arma = conv(oe.arma);
  if(typeof oe.armadura === "string") eq.corpo = conv(oe.armadura);
  const inv = [];
  for(const e of s.inv || []){
    const c = conv(e.id);
    if(c){ for(let i = 0; i < e.q; i++) inv.push({ eq: i ? conv(e.id) : c }); }
    else if(ITEMS[e.id]) inv.push({ id: e.id, q: e.q });
  }
  s.eq = eq; s.inv = inv;
  s.P.attr = s.P.attr || { for: 0, vit: 0, res: 0, sab: 0 };
  if(s.P.pts == null) s.P.pts = (s.P.lvl - 1) * 3;
  s.v = 3;
  return s;
}

/* ---------- Visual do herói: ver 03c-hero.js (pixel art 32×40 por camadas) ---------- */
function itemTier(it){ if(!it) return 0; if(it.uq) return 3; const m = /(\d)$/.exec(it.b || ""); return m ? +m[1] : 1; }
