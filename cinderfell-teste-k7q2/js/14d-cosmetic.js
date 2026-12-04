"use strict";
/* =========================================================
   APARÊNCIA E VISUAIS (v0.27) — só visual, nunca muda a força
   • Aparência: escolha o visual de cada peça (cabeça, corpo, botas) entre os equipamentos
     que você já usou e os visuais completos que tem; os atributos continuam os do equipamento.
   • Visuais completos: 4 VIP (Brasas) e 5 das épocas (fichas da barraca da época).
   • Rastros da esquiva, efeito do golpe pesado e comemoração de vitória.
   ========================================================= */
const OUTFIT32 = {"natal":{"pal":{"R":"#c0392b","r":"#e05a4a","D":"#7a1f1f","W":"#f4f4f4","w":"#c8d0dc","K":"#1e1a28","Y":"#f2c230"},"cabeca":{"5":".............Drr................","6":".............DRRrrrr............","7":"............DRRRRRRRrr..........","8":"............DRRRRRRRRRr.........","9":"............DRRRRRRRRDRr........","10":"...........DRRRRRRRRr.DDWW......","11":"...........DRRRRRRRRRr.WwWW.....","12":"..........WWWWWWWWWWWWWWWWW.....","13":"..........WWWWWWWWWWWWW.WW......","14":"..........wwwwwwwwwwwww........."},"corpo":{"20":"...........DrWWWWWWWr...........","21":"........DrrRRRRRWRRRr.Drr.......","22":"........DRRRRRRRWRRRr.DRr.......","23":"........DRRRRRRRWRRRr.DRr.......","24":"........DRRRRRRRWRRRr.DRr.......","25":"........DRRRRRRRWRRRr.DRr.......","26":"........DRRRRRRRWRRRr.DRr.......","27":"........WWWRRRRRWRRRr.WWW.......","28":"...........KKKKKYYKKKK..........","29":"...........KKKKKYYKKKK..........","30":"...........WWWWWWWWWW...........","31":"...........WWWWWWWWWW..........."},"botas":{"35":"............WWWW.WWWW...........","36":"............KKKK.KKKK...........","37":"............KKKK.KKKK...........","38":"............KKKK.KKKKK..........","39":"............KKKKKKKKKK.........."}},"carnaval":{"pal":{"P":"#e0407a","B":"#3ac0e0","Y":"#f2c230","G":"#7cff9a","R":"#ff3030","K":"#1a1424","V":"#6a32a0","v":"#9a62d0","D":"#3a1a60","O":"#a07a10"},"cabeca":{"3":"................GG..............","4":"................GG..............","5":"..............YYGGPP............","6":"............BBYYGGPPBB..........","7":"............BBYYGGPPBB..........","8":"..........PPBBYYGGPPBBYY........","9":"..........PPBBYYGGPPBBYY........","10":"..........PPBBYYGGPPBBYY........","11":"..........PPBBYYGGPPBBYY........","12":"..........YYYYYYRYYYYYYY........","13":"..........YYYYYYYYYYYYY.........","15":"...............YY.YY.YY.........","16":"...............YYKYYKYY........."},"corpo":{"20":"...........Dvvvvvvvvv...........","21":"........DvvYVVYVVYVVv.Dvv.......","22":"........DVVVVYVVYVVYv.DVv.......","23":"........DVVVYVVYVVYVv.DVv.......","24":"........DVVYVVYVVYVVv.DVv.......","25":"........DVVVVYVVYVVYv.DVv.......","26":"........DVVVYVVYVVYVv.DVv.......","27":"........DDDYVVYVVYVVv.DDD.......","28":".......YYYYYVYVVYVVYvYYYYY......","29":".......PPPPPYVVYVVYVvPPPPP......","30":"............DVYVVYVVv...........","31":"............DDDDDDDDD..........."},"botas":{"36":"............YYYY.YYYY...........","37":"............YYYY.YYYY...........","38":"............OOOO.OOOOO..........","39":"............OOOOYOOOOO.........."}},"pascoa":{"pal":{"W":"#f4f4f4","P":"#ff9ec7","p":"#e0407a","L":"#bfe8ff","l":"#e6f6ff","D":"#7aa0c8"},"cabeca":{"1":"...........WW.......W...........","2":"..........WWW.......WWW.........","3":"..........WWP......WWPW.........","4":"..........WWP......WWP..........","5":"..........WWP......WWP..........","6":"..........WWPW.....WWP..........","7":"...........WPW.....WWP..........","8":"...........WPW....WWWP..........","9":"...........WPW....WWWP..........","10":"...........WWW....WWW...........","11":"..........WWWWWWWWWWWWW.........","12":"..........WWWWWWWWWWWWW........."},"corpo":{"20":"...........Dlllllllll...........","21":"........DllLLLLPPPPLl.Dll.......","22":"........DLLLLLLPpPPLl.DLl.......","23":"........DLLLLLLLLLLLl.DLl.......","24":"........DLLLLWLLLLLWl.DLl.......","25":"........DLLLLWLLLLLWl.DLl.......","26":"........DLLLLWLLLLLWl.DLl.......","27":"........DDDLLWLLLLLWl.DDD.......","28":"...........DLWLLLLLWl...........","29":"...........DLWLLLLLWl...........","30":"............DLLLLLLLl...........","31":"............DDDDDDDDD..........."},"botas":{"36":"............WWWW.WWWW...........","37":"............LLLL.LLLL...........","38":"............LLLL.LLLLL..........","39":"............LLLLLLLLLL.........."}},"junina":{"pal":{"S":"#e8c25a","s":"#ffe8a0","D":"#a07a20","R":"#c0392b","W":"#f4e8c8","B":"#2e5fa8","N":"#5a3618"},"cabeca":{"8":".............Dssssss............","9":"............DSSSSSSSD...........","10":"............DSSSSSSSsD..........","11":"...........RRRRRRRRRRRR.........","12":".....DssssssSSSSSSSSSssssssss...","13":".....DDDDDDDDDDDDDDDDDDDDDDDD..."},"corpo":{"20":"...........RWWBBBBBBW...........","21":"........WWRRWWBBBBBBW.RRW.......","22":"........RRWWRRWWBBWWR.WWR.......","23":"........RRWWRRWWRRWWR.WWR.......","24":"........WWRRWWRRWWRRW.RRW.......","25":"........WWRRSSRRWWRRW.RRW.......","26":"........RRWWSSWWRRWWR.WWR.......","27":"........RRWWRRWWRRWWR.WWR.......","28":"...........NNNNNNNNNNN..........","29":"...........NNNNNNNNNNN..........","30":"............RRWWRRWWR...........","31":"............RRWWRRWWR..........."},"botas":{"36":"............NNNN.NNNN...........","37":"............NNNN.NNNN...........","38":"............NNNN.NNNNN..........","39":"............NNNNNNNNNN.........."}},"halloween":{"pal":{"K":"#2a1a3a","k":"#4a3a5a","X":"#140a1e","O":"#ff9a3c","Y":"#ffe066","R":"#a01020","Q":"#e8e0d0"},"cabeca":{"2":".....................X..........","3":"....................X...........","4":"...................X............","5":"..................XX............","6":".................Xk.............","7":"................XKk.............","8":"...............XKKk.............","9":"..............XKKKKk............","10":"..............XKKKKk............","11":"............OOOOYOOOOO..........","12":".......XkkkkOOOOOOOOOOkkkkk.....","13":".......XKKKKKKKKKKKKKKKKKKk.....","14":".......XXXXXXXXXXXXXXXXXXXX....."},"corpo":{"18":".........RR...........RR........","19":".........RR...........RR........","20":".........RRkkkkkkkkkkkRR........","21":".........RRK.QQQQQQQ.kRR........","22":".........XKK.QQRRQQQ.Kk.........","23":".........XKK.QQRRQQQ.Kk.........","24":".........XKK.QQRYQQQ.Kk.........","25":".........XKK.QQRRQQQ.Kk.........","26":"........XKKK.QQRRQQQ.KKk........","27":"........XKKK.QQRRQQQ.KKk........","28":"........XKKK.QQRRQQQ.KKk........","29":"........XKKK.QQRRQQQ.KKk........","30":".......XKKKK.QQQQQQQ.KKKk.......","31":".......XXXXXXXXXXXXXXXXXX......."},"botas":{"36":"............KKKK.KKKK...........","37":"............KKKK.KKKK..K........","38":"............KKKK.KKKKKK.........","39":"............KKKKKKKKKK.........."}},"samurai":{"pal":{"K":"#1e1a28","k":"#3a3448","X":"#0e0a14","R":"#a01020","r":"#d03040","D":"#600810","Y":"#f2c230"},"cabeca":{"4":"..........YY.........YY.........","5":"...........YY.......YY..........","6":"............YY.....YY...........","7":".............YY...YY............","8":"..............YYkYY.............","9":"............XkKYKYKkk...........","10":"...........XKKKKKKKKKk..........","11":"..........XKKKKKKKKKKKk.........","12":"..........XKKKKKYYKKKKk.........","13":"........XkKKKKKKKKKKKKKkk.......","14":"........XKKKKKKKKKKKKKKKk.......","15":"........XKKKKKKKKKKKKKKKk.......","16":"........RRRRXXXXXXXXXRRRR.......","17":"........RRRR.........RRRR.......","18":"........RRRR.........RRRR.......","19":"........RRRR.........RRRR......."},"corpo":{"19":".......KKKK...........KKK.......","20":"......KKKKKKrrrrrrrrrKKKKK......","21":"......KKKKKKRRRRRRRRKKKKKKK.....","22":"......KKKKKKRRRRRRRRrKKKKK......","23":"......RRRRRRKKKKKKKKKRRRRRR.....","24":"......RRRRRRRYRRRRRYrRRRRRR.....","25":"........DRRRRRRRRRRRr.DRr.......","26":"........DRRKKKKKKKKKKKDRr.......","27":"........DDDRRYRRRRRYr.DDD.......","28":"...........DRRRRRRRRr...........","29":"...........KKKKKKKKKKK..........","30":"............DRRRRRRRr...........","31":"............DDDDDDDDD..........."},"botas":{"33":"............KKKK.KKKK...........","34":"............RRRR.RRRR...........","35":"............KKKK.KKKK...........","36":"............KKKK.KKKK...........","37":"............KKKK.KKKK...........","38":"............KKKK.KKKKK..........","39":"............KKKKKKKKKK.........."}},"pirata":{"pal":{"K":"#1e1a28","k":"#3a3448","X":"#0e0a14","Y":"#f2c230","W":"#f4f4f4","R":"#c0392b","N":"#1e3a6a","n":"#2e5a9a","D":"#0e1a3a","B":"#6b4426","b":"#8a5a2b","Q":"#3a2010"},"cabeca":{"9":".........Xkkkkkkkkkkkkk.........","10":"........XKKKKKKWWWKKKKKk........","11":".......XKKKKKKKWKWKKKKKk........","12":".......XKKKKKKKWWWKKKKKKk.......","13":"......XXXKKKKKKKKKKKKKKKXX......","14":"........YYYYYYYYYYYYYYYYY.......","15":"..........RRRRRRRRKKKKR.........","16":"...................K............"},"corpo":{"20":"...........Dnnnnnnnnn...........","21":"......NNNNnNNNWWWWWNn.DNNNN.....","22":"......NNNNNNNYWWWWWYn.DNNNN.....","23":"......NNNNNNNNWWWWWNn.DNNNN.....","24":"......NNNNNNNNWWWWWNn.DNNNN.....","25":"......NNNNNNNYWWWWWYn.DNNNN.....","26":"......NNNNNNNNWWWWWNn.DNNNN.....","27":"......NNNNDNNNWWWWWNn.DNNNN.....","28":"......NNNN.RRRRRRRRRRR.NNNN.....","29":"...........RRRRRRRRRRR..........","30":"............DNWWWWWNn...........","31":"............DDDDDDDDD..........."},"botas":{"32":"...........Qbbbbbbbbbb..........","33":"...........QBBBBQBBBBQ..........","34":"............QBBb.QBBb...........","35":"............QBBb.QBBb...........","36":"............QBBb.QBBb...........","37":"............QBBb.QBBb...........","38":"............QBBb.QBBBb..........","39":"............QQQQQQQQQQ.........."}},"gelo":{"pal":{"I":"#9ad8ff","i":"#e6f8ff","D":"#3a6a9a","C":"#2e5fa8","W":"#ffffff"},"cabeca":{"6":"..............i...i.............","7":"..............iDiii.............","8":"...........i.DiIIIii.i..........","9":"...........iDIiIIIiIii..........","10":"...........iIIiIIIiIIi..........","11":"..........DiIIiIIIiIIii.........","12":"..........DiIIIIIIIIIii.........","13":"..........DIIIIDDDDDDIi.........","14":"..........DIIIi......Di.........","15":"..........DIIIiCCCCCCCi.........","16":"..........DIIIi......Di.........","17":"...........DIIi......Di.........","18":"...........DIIi......Di.........","19":"...........DIID......DD.........","20":"...........DDD.DDD.............."},"corpo":{"19":".......iiii...........iiii......","20":"......iiiiiiiiiiiiiiiiiiii......","21":"......iiiiiiIIIIIIIIiiiiiii.....","22":"......iiiiiiIIICCCCIiiiiii......","23":".......iiiiIIIICCCCIi.iii.......","24":"........DIIIIIICWCCIi.DIi.......","25":"........DIIIIIICCCCIi.DIi.......","26":"........DIIIIIICCCCIi.DIi.......","27":"........DDDIIIICCCCIi.DDD.......","28":"...........DIIIIIIIIi...........","29":"...........DIIIIIIIIi...........","30":"............DIIIIIIIi...........","31":"............DDDDDDDDD..........."},"botas":{"33":"............Diii.Diii...........","34":"............DIIi.DIIi...........","35":"............DCIi.DCIi...........","36":"............DIIi.DIIi...........","37":"............DIIi.DIIi...........","38":"............DIIi.DIIIi..........","39":"............DDDDDDDDDD.........."}},"flores":{"pal":{"G":"#3f8f3a","g":"#7cc35a","D":"#1f5a22","P":"#ff9ec7","Y":"#ffe066","W":"#f4f4f4","O":"#e67e22","N":"#8a5a2b"},"cabeca":{"9":"..........PP.YY.WW.PP.YY........","10":"..........OP.OY.OW.OP.OY........","11":"..........PPGYYGWWGPPGYY........","12":"..........GGGGGGGGGGGGG........."},"corpo":{"20":"..........Dggggggggggg..........","21":"........GGGGGGGGGGGGGgGGG.......","22":"........GGGGGGGGGGGGGgGGG.......","23":"........GGGGGGGGGGGGGgGGG.......","24":"........GGGGPPGGGGGGGgGGG.......","25":"........GGGGGGGGGGGGGgGGG.......","26":"........GGGGGGGGGGGYYgGGG.......","27":"........GGGGGGGGGGGGGgGGG.......","28":".........DGYYYYYYYYYYYg.........","29":".........DGGGGGGGGGGGGg.........","30":".........DGGGGGGGGGGGGg.........","31":".........DGGGGGGGGGGGGg.........","32":".........DGWWGGGGGGGGGg.........","33":".........DGGGGGGGGGGGGg.........","34":".........DGGGGGGGGGGPPg.........","35":".........DGGGGGGGGGGGGg.........","36":"........DGGGGGGYYGGGGGGg........","37":"........DGGGGGGGGGGGGGGg........","38":"........DDDDDDDDDDDDDDDD........"},"botas":{"39":"............NNNN.NNNNN.........."}}};
const COS_SEA_NAMES = { natal: "Papai Noel", carnaval: "Folião de Ouro", pascoa: "Coelhinho", junina: "Caipira", halloween: "Bruxa da Noite" };
const OUTFITS = {
  samurai: { n: "Samurai", ic: "⛩️", b: 500, d: "Kabuto com crista dourada e armadura laminada vermelha." },
  pirata:  { n: "Capitão Pirata", ic: "🏴‍☠️", b: 500, d: "Tricórnio, tapa-olho e casaco de capitão." },
  gelo:    { n: "Cavaleiro de Gelo", ic: "🧊", b: 600, d: "Armadura de cristal azul com espinhos de gelo." },
  flores:  { n: "Bruxa das Flores", ic: "🌸", b: 450, d: "Coroa de flores e vestido do bosque." },
  natal:     { n: COS_SEA_NAMES.natal, ic: "🎄", sea: "natal", d: "Só no Natal, na barraca da praça." },
  carnaval:  { n: COS_SEA_NAMES.carnaval, ic: "🎭", sea: "carnaval", d: "Só no Carnaval, na barraca da praça." },
  pascoa:    { n: COS_SEA_NAMES.pascoa, ic: "🐣", sea: "pascoa", d: "Só na Páscoa, na barraca da praça." },
  junina:    { n: COS_SEA_NAMES.junina, ic: "🌽", sea: "junina", d: "Só na Festa Junina, na barraca da praça." },
  halloween: { n: COS_SEA_NAMES.halloween, ic: "🎃", sea: "halloween", d: "Só no Halloween, na barraca da praça." }
};
Object.assign(AURAS, {
  natal:     { n: "Aura de Neve", ic: "❄️", sea: "natal", col: "#e6f6ff", cols: ["#ffffff", "#bfe8ff"], d: "Flocos de neve caem ao seu redor." },
  carnaval:  { n: "Aura de Confete", ic: "🎊", sea: "carnaval", col: "#e0407a", cols: ["#e0407a", "#f2c230", "#3ac0e0", "#7cff9a"], d: "Confete colorido sem parar." },
  pascoa:    { n: "Aura Primaveril", ic: "🌷", sea: "pascoa", col: "#ff9ec7", cols: ["#ff9ec7", "#c9a0ff", "#ffe066"], d: "Pétalas e brilho de primavera." },
  junina:    { n: "Aura de Fogueira", ic: "🔥", sea: "junina", col: "#ff9a3c", cols: ["#ff9a3c", "#ffe066"], d: "Fagulhas de fogueira de São João." },
  halloween: { n: "Aura Assombrada", ic: "👻", sea: "halloween", col: "#8a50d0", cols: ["#8a50d0", "#ff9a3c", "#2a1a3a"], d: "Névoa roxa e brasas de abóbora." }
});
const TRAILS = {
  arcoiris: { n: "Rastro Arco-íris", ic: "🌈", b: 150, cols: ["#ff3030", "#ff9a3c", "#ffe066", "#7cff9a", "#3ac0e0", "#c9a0ff"], d: "Seu rolamento deixa um arco-íris." },
  sombra:   { n: "Rastro da Sombra", ic: "🌑", b: 150, cols: ["#2a1a3a", "#6a32a0", "#1a1424"], d: "Fumaça escura ao rolar." },
  fogo:     { n: "Rastro de Fogo", ic: "🔥", b: 200, cols: ["#ff5a2a", "#ff9a3c", "#ffe066"], d: "Chamas no chão por onde você rola." },
  natal:     { n: "Rastro de Neve", ic: "❄️", sea: "natal", cols: ["#ffffff", "#bfe8ff"], d: "Época de Natal." },
  carnaval:  { n: "Rastro de Confete", ic: "🎊", sea: "carnaval", cols: ["#e0407a", "#f2c230", "#3ac0e0", "#7cff9a"], d: "Época de Carnaval." },
  pascoa:    { n: "Rastro de Pétalas", ic: "🌷", sea: "pascoa", cols: ["#ff9ec7", "#ffffff"], d: "Época de Páscoa." },
  junina:    { n: "Rastro de Fagulhas", ic: "🎇", sea: "junina", cols: ["#ff9a3c", "#ffe066"], d: "Época de Festa Junina." },
  halloween: { n: "Rastro de Morcegos", ic: "🦇", sea: "halloween", cols: ["#2a1a3a", "#8a50d0", "#ff9a3c"], d: "Época de Halloween." }
};
const CHGFX = {
  raio:    { n: "Golpe Relâmpago", ic: "⚡", b: 200, col: "#fff59a", rgb: "255,245,154", d: "O golpe pesado solta raios." },
  chamas:  { n: "Golpe Flamejante", ic: "🔥", b: 200, col: "#ff7a2e", rgb: "255,122,46", d: "O golpe pesado explode em chamas." },
  cristal: { n: "Golpe de Cristal", ic: "💎", b: 250, col: "#7df9ff", rgb: "125,249,255", d: "Estilhaços de cristal no golpe pesado." }
};
const WINFX = {
  fogos:   { n: "Vitória com Fogos", ic: "🎆", b: 150, d: "Fogos de artifício quando você vence um chefe ou sobe de nível." },
  moedas:  { n: "Chuva de Moedas", ic: "🪙", b: 150, d: "Moedas de ouro voando na vitória." },
  petalas: { n: "Pétalas da Vitória", ic: "🌸", b: 120, d: "Pétalas coloridas na vitória." }
};
const COS_TABLES = { outfit: OUTFITS, aura: AURAS, trail: TRAILS, chgfx: CHGFX, winfx: WINFX };
function cosOwned(id){ return !!vip().own[id]; }
function cosGive(id){ const v = vip(); v.own[id] = true; const [k, n] = id.split(":"); if(k === "outfit") lookAll("outfit:" + n); else if(k !== "outfit" && COS_TABLES[k]) v[k] = n; applyVipLook(); saveVip(); }
function cosOn(k){ const v = vipOwnedOrNull(); return v && v[k] && COS_TABLES[k][v[k]] ? COS_TABLES[k][v[k]] : null; }

/* ---------- Aparência por peça ---------- */
const LOOK_SLOTS = ["cabeca", "corpo", "botas"];
function lookData(){ const st = G.story; st.look = st.look || {}; st.looks = st.looks || { cabeca: [], corpo: [], botas: [] }; for(const s of LOOK_SLOTS) st.looks[s] = st.looks[s] || []; return st; }
function lookAll(val){ const st = lookData(); for(const s of LOOK_SLOTS) st.look[s] = val; }
/* guarda o visual de cada peça que o herói já vestiu */
function lookCollect(){
  if(!G.story || !G.eq) return; const st = lookData();
  for(const s of LOOK_SLOTS){ const it = G.eq[s]; if(!it || it.uq) continue; const key = it.set ? "set:" + it.set : it.b; if(key && !st.looks[s].includes(key)){ st.looks[s].push(key); if(st.looks[s].length > 40) st.looks[s].shift(); } }
}
function lookName(slot, key){
  if(key.startsWith("outfit:")){ const o = OUTFITS[key.slice(7)]; return o ? o.n : key; }
  if(key.startsWith("set:")){ const S = SETS[key.slice(4)]; return S ? S.names[slot] || S.n : key; }
  return BASES[key] ? BASES[key].n : key;
}
/* visual que vai para o sprite: { outfit } ou { t, cols, acc } */
function lookOverride(slot){
  const st = G.story; if(!st || !st.look || !st.look[slot]) return null;
  const key = st.look[slot];
  if(key.startsWith("outfit:")){ const id = key.slice(7); return OUTFIT32[id] && cosOwned("outfit:" + id) ? { outfit: id } : null; }
  if(key.startsWith("set:")){ const S = SETS[key.slice(4)]; return S ? { t: 4, cols: [S.col, S.col2], acc: [S.col2, "#" + S.rgb.split(",").map(v => (+v).toString(16).padStart(2, "0")).join("")] } : null; }
  const B = BASES[key]; if(!B || (B.cls && B.cls !== G.P.cls)) return null;
  const m = /(\d)$/.exec(key); return { t: Math.min(5, m ? +m[1] : 1), cols: [B.col, B.col2] };
}
let lookSlotSel = "cabeca";
function openLook(){ G.mode = "panel"; SFX.page(); renderLook(); }
function renderLook(){
  const st = lookData(), v = vip(), cur = st.look[lookSlotSel] || null;
  const opts = [[null, "Mostrar o equipamento", "🛡️"]];
  for(const id in OUTFITS) if(cosOwned("outfit:" + id)) opts.push(["outfit:" + id, OUTFITS[id].n, OUTFITS[id].ic]);
  for(const k of st.looks[lookSlotSel].slice().reverse()) opts.push([k, lookName(lookSlotSel, k), k.startsWith("set:") ? SETS[k.slice(4)].ic : "👕"]);
  const tabs = LOOK_SLOTS.map(s => `<button data-act="lkslot" data-s="${s}" class="${lookSlotSel === s ? "on" : ""}">${SLOT_NAMES[s]}</button>`).join("");
  const outfits = Object.keys(OUTFITS).filter(id => cosOwned("outfit:" + id));
  openPanel("look", `<div class="pbox" style="max-width:560px"><div class="phead"><span>🎨 Aparência</span><button class="xbtn" data-act="lkback">✕</button></div>
    <div class="charrow"><img src="${SPR.hero.img.toDataURL()}" style="width:64px;height:80px"><div class="muted small" style="flex:1">Escolha como cada peça aparece no herói. Os atributos continuam os do equipamento que você está usando. Peças que você já vestiu ficam guardadas aqui.
      <div class="sexsel" style="margin-top:6px;display:inline-flex"><button data-act="lksex" data-sex="m" class="${heroSex() === "m" ? "on" : ""}">♂ Homem</button><button data-act="lksex" data-sex="f" class="${heroSex() === "f" ? "on" : ""}">♀ Mulher</button></div></div></div>
    ${outfits.length ? `<div class="sec">Visuais completos</div><div class="lkgrid">${outfits.map(id => `<button class="btn alt mini" data-act="lkall" data-k="outfit:${id}">${OUTFITS[id].ic} ${OUTFITS[id].n}</button>`).join("")}<button class="btn alt mini" data-act="lkall" data-k="">🛡️ Tudo do equipamento</button></div>` : `<div class="muted small">Visuais completos: Loja VIP 👑 (aba Visual) ou barraca das épocas especiais.</div>`}
    <div class="tabs">${tabs}</div>
    <div class="lklist">${opts.map(([k, n, ic]) => `<button class="lkopt ${(k || null) === cur ? "on" : ""}" data-act="lkset" data-k="${k || ""}"><span>${ic}</span>${esc(n)}</button>`).join("")}</div></div>`);
}
$("panel").addEventListener("click", ev => {
  const el = ev.target.closest("[data-act]"); if(!el) return; const a = el.dataset.act;
  if(a === "lksex"){ if(G.P.sex === el.dataset.sex || (!G.P.sex && el.dataset.sex === "m")) return; G.P.sex = el.dataset.sex; refreshHeroSprite(); SFX.item(); burst(G.P.x, G.P.y - 6, 14, "#ffe066", 50); save(); renderLook(); }
  else if(a === "lkslot"){ lookSlotSel = el.dataset.s; SFX.click(); renderLook(); }
  else if(a === "lkset"){ lookData().look[lookSlotSel] = el.dataset.k || null; refreshHeroSprite(); SFX.click(); save(); renderLook(); }
  else if(a === "lkall"){ lookAll(el.dataset.k || null); refreshHeroSprite(); SFX.item(); save(); renderLook(); }
  else if(a === "lkback"){ SFX.click(); bagTab = "eq"; openBag(); }
  else if(a === "lookopen"){ openLook(); }
  else if(a === "cosbuy"){ const [k, id] = el.dataset.k.split(":"), o = COS_TABLES[k][id]; if(!o || cosOwned(el.dataset.k)) return; if(!spendBrasas(o.b)) return; cosGive(el.dataset.k); SFX.level(); toast(`✨ ${o.n} desbloqueado!`); save(); saveVip(); renderVip(); }
  else if(a === "coswear"){ const [k, id] = el.dataset.k.split(":"), v = vip(); if(k === "outfit"){ const on = LOOK_SLOTS.every(s => lookData().look[s] === "outfit:" + id); lookAll(on ? null : "outfit:" + id); } else v[k] = v[k] === id ? null : id; applyVipLook(); SFX.click(); save(); saveVip(); renderVip(); }
});
/* Seções extras na aba Visual da Loja VIP */
function cosVisualHtml(){
  const v = vip();
  const row = (k, id, o, using) => { const key = k + ":" + id, own = cosOwned(key);
    return `<div class="srow"><span style="font-size:24px">${o.ic}</span><div class="nm"><b>${o.n}</b><span class="small muted">${o.d}</span></div>${own ? `<button class="btn ${using ? "" : "alt"} mini" data-act="coswear" data-k="${key}">${using ? "Usando ✓" : "Usar"}</button>` : o.sea ? `<span class="muted small">${SEASONS[o.sea].ic} Época</span>` : `<button class="btn mini" data-act="cosbuy" data-k="${key}" ${brasas() < o.b ? "disabled" : ""}>🔥 ${o.b}</button>`}</div>`; };
  const st = G.story ? lookData() : { look: {} };
  const list = (k, T, use) => Object.entries(T).filter(([id, o]) => !o.sea || cosOwned(k + ":" + id)).map(([id, o]) => row(k, id, o, use(id))).join("");
  return `<div class="sec">👘 Visuais completos <span class="muted small">(troque peça por peça em Mochila → 🎨 Aparência)</span></div>${list("outfit", OUTFITS, id => LOOK_SLOTS.every(s => st.look[s] === "outfit:" + id))}
    <div class="sec">💨 Rastro da esquiva</div>${list("trail", TRAILS, id => v.trail === id)}
    <div class="sec">⚡ Golpe pesado</div>${list("chgfx", CHGFX, id => v.chgfx === id)}
    <div class="sec">🎆 Comemoração de vitória</div>${list("winfx", WINFX, id => v.winfx === id)}`;
}
/* ---------- Efeitos ---------- */
function cosTrailParts(P){ const T = cosOn("trail"); if(!T) return; for(let i = 0; i < 2; i++) G.parts.push({ x: P.x + rand(-4, 4), y: P.y + rand(-12, 4), vx: rand(-10, 10), vy: rand(-12, 4), life: .5, max: .5, col: pick(T.cols), sz: rand(1.2, 2.2) }); }
function cosChgCol(){ const C = cosOn("chgfx"); return C ? C.col : null; }
function cosChgBurst(x, y, r){ const C = cosOn("chgfx"); if(!C) return; burst(x, y, 30, C.col, r * 3.5); burst(x, y, 10, "#ffffff", r * 2.5);
  if(C === CHGFX.raio) for(let i = 0; i < 5; i++){ const a = Math.random() * 6.28; G.fx.push({ k: "bolt", pts: [{ x, y: y - 4 }, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .7 }], life: .2, max: .2 }); } }
function cosWin(x, y){
  const C = cosOn("winfx"); if(!C) return;
  if(C === WINFX.fogos) for(let i = 0; i < 4; i++) G.timers.push({ t: .2 + i * .25, fn: () => { const fx = x + rand(-40, 40), fy = y - rand(30, 60), col = pick(["#ff6b8a", "#ffe066", "#7df9ff", "#7cff9a", "#c9a0ff"]); burst(fx, fy, 26, col, 70); tone(rand(500, 900), .2, "triangle", .03, -300); } });
  else for(let i = 0; i < 40; i++) G.parts.push({ x: x + rand(-30, 30), y: y - rand(20, 50), vx: rand(-20, 20), vy: rand(-10, 30), life: 1.4, max: 1.4, col: C === WINFX.moedas ? pick(["#ffe066", "#f2c230", "#ffffff"]) : pick(["#ff9ec7", "#ffe066", "#c9a0ff", "#ffffff"]), sz: rand(1.3, 2.2) });
}
