"use strict";
/* =========================================================
   EVENTOS DA ÉPOCA (v0.27)
   Natal e Ano Novo, Carnaval, Páscoa, Festa Junina e Halloween, nas datas reais (Brasília).
   Durante a época: a vila ganha decoração, presentes escondidos aparecem todo dia,
   um chefe da época desce nos Campos do Leste às 15h e às 21h (30 min),
   e a barraca da época troca as fichas por visuais exclusivos.
   O progresso da época é da CONTA (vale para todos os espaços de save).
   ========================================================= */
const SEA_ART = {"krampus":{"rows":["......CC................C.......",".......cC.............CCC.......","........cC...........CcC........",".........cC.........CcC.........","..........cC..DFFFF.cC..........","............DFfffffFF...........","...........DfffffffffF..........","...........DfffffffffF..........","...........Dffrrfssfrr..........","..........DffffssssssfD.........",".....g.....Dffssssssss..........","...NBBBB...Dffssssssss..........","...NbbbB...DfffswwwwwF..........","..NbbbbB..DfffffftttfF..........","..NbbbbB.DffffffftttffF.........",".NRNbbbbBDffffffftttffF.........",".NBbbbbbBfffffffftttfffffff.....",".NbbbbbbBffffffffftffffffff.....",".NbbbbbbBffffffffffffffffff.....",".NbbbbbNBffffffffffffffffff.....",".NbbNbBGNffffffffffffffffff.....","..NByNbBfnnnnnnnynnnnnnnfff.....","..NNNNNNfnnnnnnnnnnnnnnnssss....","......ffffffffffffffffDsssss....",".....sssssDffffffffffD.smsss....",".....sssss.DffffffffF....m......",".....sssss.DffffDffffF..m.......",".........D.DfffD.DfffF.D.m......","...........DffF...DffF..m.......","...........DDDD...DDDD...m......","..........hhhhh...hhhhh.m.......","..........hhhhh...hhhhh........."],"pal":{"f":"#3a2a2a","F":"#5a4040","D":"#24181a","c":"#d8ccb0","C":"#fff4dc","s":"#2a1e1e","r":"#ff3030","t":"#c0392b","w":"#f4f4f4","m":"#9aa3b0","b":"#8a5a2b","B":"#b07a42","N":"#5a3618","g":"#e8c25a","R":"#c0392b","G":"#3f8f3a","y":"#f2c230","n":"#1a1424","h":"#1a1424"}},"reiabobora":{"rows":["..........g..g.vGv.g..g.........","..........ggggggggggggg.........","..........ggggggggggggg.........","..........LOLooLOooLLO..........",".........LLOoooLOoooLOL.........","........LoLOoooLOoooLOoL........","........ooLyyooLOooyyOoL........",".......LooyyyyoLOoyyyyooL.......",".......oooLOoooLOoooLOooL.......",".......oooLOoooLOoooLOooL.......",".......oooLOoooLOoooLOooL.......","........ooyyyyyyyyyyyyoL........","........ooLyyyyyyyyyyOoL........",".........oLOyooyyooyLOL.........",".........DLOoooLOoooLOM.........",".........DmOmooLOoLmmOM.........",".t.......DmmmmmDDmmmmmM.......t.","..ttt...DmmmmmmDDmmmmmmM....ttt.","..ttt...DmmmmmmDDmmmmmmM....ttt.","....tttttmmmmmmDDmmmmmmMttttt...","....tttttmmmmmmDDmmmmmmMttttt...","........DmmmmmmDDmmmmmmM........","........DmmmmmmDDmmmmmmM........",".......DmmmmmmmDDmmmmmmmM.......",".......DmmmmmmmDDmmmmmmmM.......",".......DmmmmmmmDDmmmmmmmM.......",".......DmmmmmmmDDmmmmmmmM.......",".......DmmmmmmmDDmmmmmmmM.......",".......DmmmmmmmDDmmmmmmmM.......","......DmmmmmmmmDDmmmmmmmmM......","......DDDDDDDDDDDDDDDDDDDD......","...............DD..............."],"pal":{"m":"#4a2a6a","M":"#6a4a90","D":"#2a1640","t":"#5a3a1a","o":"#e67e22","O":"#b85a10","L":"#ffa850","y":"#ffe066","v":"#3f8f3a","g":"#f2c230","G":"#c0392b"}},"coelho":{"rows":[".........DFF........DFD.........",".........DfpF......Dfp..........","..........DpF......Dfp..........","..........DpF......Dfp..........","..........DpF......Dfp..........","..........DpF......Dfp..........","..........DpfFFFFFFfFp..........","...........DffffffffF...........","...........DffffffffF...........","..........DffffffffffF..........","..........DffffffffffF..........","..........DffrfffffrfF..........","..........DffrfffffrfF..........","..........DffffffffffF..........","..........DffffpppfffD..........","...........DffffffffF...........","..........DffffwwwfffF..........",".........DfffffwwwffffF..y......","......ww.DffffffffffffF...R.....",".....wwwwffffffffffffffFG.......",".....wwwwffffBBBBBBffffF........","......wwDfffBBBBBBBBfffF........","........DfffBBBBBBBBfffF........","........DfffBBBBBBBBfffF........","........DfffBBBBBBBBfffD........",".........DffBBBBBBBBffF.........",".........DffBBBBBBBBffD.........","..........DffBBBBBBffD..........","...........DDffffffDD...........",".........fffffDDDDDfffff........",".........fffff.....fffff........",".........fffff.....fffff........"],"pal":{"f":"#3a3448","F":"#5a5470","D":"#22202e","p":"#e0a0b8","r":"#ff3030","w":"#f4f4f4","B":"#8a84a0","y":"#f2c230","R":"#ff6b8a","G":"#7cff9a"}},"espantalho":{"rows":["................................","................................","...........OYYYYYYYYY...........",".........OYOOOOOOOOOOOY.........",".....OYYYyYRRRRRRRRRRROYYYYY....",".....OOOOOOOOOOOOOOOOOOOOOOO....","...........Ssssssssss...........","..........SssSSsssSSss..........","..........SssnnSssnnSs..........","..........SssnnSssnnSs..........","..........SssssssssssS..........","...........SsSSSSSSSs...........","...........SSnnnnnnnS...........",".............SnSnSn.............",".O.......cCCccCCccCCccC........O","..ccccccccCCccCCccCCccCcccccccc.","O.ccccccccccCCccCCccCCccccccccc.","..ccccccccccCCccCCccCCccccccccc.",".O.......cCCccCCccCCccC........O",".........cCCccCCccCCccC.......O.","..........ccCCccCCccCC..........","..........ccCCccCCccCC..........","..........CCccCCccCCcc..........","..........CCccCCccCCcc..........","..........ccCCccCCccCC..........","..........ccCCccCCccCC..........","...............nn...............","...........O...nn.O.............","..............Onn....O..........","...............nn...............","...............nn...............","...............nn..............."],"pal":{"n":"#5a3618","c":"#c0392b","C":"#f4e8c8","s":"#d8c090","S":"#a88a5a","y":"#e8c25a","Y":"#ffe8a0","O":"#a07a20","R":"#2e5fa8"}},"momo":{"rows":["........R.......g.......B.......",".........R....g...g....B........",".......y...g.........g...y......","...........ggggggggggg..........","...........ggBggRggBgg..........","...........ggggggggggg..........",".....D......DGGGGGGL............","......D....DGGGGGGGGL...D.......",".......DL.DGGGGGGGGGGL.D........","........DLGGGGGGGGGGGGD.........",".........DGGGGyGGGyGGL..........","..........DGGGGGGGGGGD..........","...........DGGGGGGGGD...........","............Dwwwwwww............","............DGGGGGGL............","........pppDGGGGGGGGLppp........","........pPDGGGGGGGGGGLpp........","........pDGGGGGGGGGGGGLp........",".......ppDGGGGGGGGGGGGLpP.......",".......ppDGGGGGGGGGGGGLpp.......",".......ppDGGGGGGGGGGGGLpP.......",".......ppDGGGGGGGGGGGGLpp.......",".......ppDgggggggggggggpP.......","......ppppgggggggggggggppp......","......PppPpDGGGGGGGGDPppPp......","......ppppppDGGGGGGDpppppp......","......PppPppPDGDDDLppPppPp......","......ppppppDGLpppDLLppppp......","......PppPppDGLPppDGLPppPp......",".....pppppppDGLpppDGLpppppp.....",".....pPppPppDGLPppDGLPppPpp.....","............DDD...DDD..........."],"pal":{"p":"#6a32a0","P":"#ffe066","G":"#5d9a3a","L":"#8acb5a","D":"#3a6a22","y":"#ff3030","w":"#f4f4f4","g":"#f2c230","R":"#e0407a","B":"#3ac0e0"}}};
for(const k in SEA_ART) reg32("sb_" + k, SEA_ART[k].rows, SEA_ART[k].pal);
// ajudantes dos chefes da época (recoloridos dos monstros comuns)
reg("duende", "goblin", { G: "#8acb5a", n: "#c0392b", N: "#7a1f1f", y: "#ffe066", w: "#f4f4f4" }, { 2: "....k..kk..k....", 1: ".......kk......." }, 14);
reg("abobrinha", "slime", { G: "#e67e22", g: "#b85a10", w: "#ffe066", e: "#3a1a00" });
reg("coelhinho", "slime", { G: "#e8e0f0", g: "#b0a0c8", w: "#ffffff", e: "#ff3030" });
reg("palhinha", "slime", { G: "#e8c25a", g: "#a07a20", w: "#fff6b0", e: "#5a3618" });
reg("foliao", "goblin", { G: "#5d9a3a", n: "#e0407a", N: "#6a32a0", y: "#3ac0e0" }, null, 14);
Object.assign(EN, {
  krampus:    { n: "Krampus, o Ladrão de Presentes", spr: "sb_krampus", hp: 800, atk: 12, def: 2, spd: 44, r: 12, xp: 120, gold: [120, 180], aggro: 500, col: "#e74c3c", boss: true, scale: 2.4, lvl: 1, drops: [], event: true, sea: "natal", desc: "Rouba os presentes de Eldoria todo Natal. Joga bolas de neve que deixam você lento e chama duendes travessos.", sfx: "roar" },
  reiabobora: { n: "Rei Abóbora", spr: "sb_reiabobora", hp: 800, atk: 12, def: 2, spd: 40, r: 12, xp: 120, gold: [120, 180], aggro: 500, col: "#e67e22", boss: true, scale: 2.4, lvl: 1, drops: [], event: true, sea: "halloween", desc: "Acorda no Halloween. Atira sementes de fogo e espalha abobrinhas pelo campo.", sfx: "roar" },
  coelho_s:   { n: "Coelho Sombrio", spr: "sb_coelho", hp: 800, atk: 12, def: 2, spd: 54, r: 11, xp: 120, gold: [120, 180], aggro: 500, col: "#b0a0c8", boss: true, scale: 2.3, lvl: 1, drops: [], event: true, sea: "pascoa", desc: "Escondeu todos os ovos de Páscoa. Pula muito e solta coelhinhos mordedores.", sfx: "screech" },
  espantalho: { n: "Espantalho Rei", spr: "sb_espantalho", hp: 800, atk: 12, def: 2, spd: 38, r: 12, xp: 120, gold: [120, 180], aggro: 500, col: "#e8c25a", boss: true, scale: 2.4, lvl: 1, drops: [], event: true, sea: "junina", desc: "Ganhou vida na fogueira de São João. Espalha palha em chamas e milhos estourando.", sfx: "roar" },
  momo:       { n: "Rei Momo Goblin", spr: "sb_momo", hp: 800, atk: 12, def: 2, spd: 42, r: 12, xp: 120, gold: [120, 180], aggro: 500, col: "#e0407a", boss: true, scale: 2.4, lvl: 1, drops: [], event: true, sea: "carnaval", desc: "Roubou a chave da cidade no Carnaval. Joga confete explosivo e chama o bloco dos foliões.", sfx: "cackle" },
  duende:     { n: "Duende Travesso", spr: "duende", hp: 30, atk: 9, def: 0, spd: 62, r: 5, xp: 10, gold: [1, 4], aggro: 200, col: "#8acb5a", lvl: 1, eqc: 0, drops: [], noElite: true, desc: "Ajudante do Krampus. Rápido e chato.", sfx: "cackle" },
  abobrinha:  { n: "Abobrinha", spr: "abobrinha", hp: 34, atk: 9, def: 0, spd: 44, r: 5, xp: 10, gold: [1, 4], aggro: 200, col: "#e67e22", lvl: 1, eqc: 0, drops: [], noElite: true, desc: "Pula atrás de você no Halloween.", sfx: "squish" },
  coelhinho:  { n: "Coelhinho Mordedor", spr: "coelhinho", hp: 28, atk: 9, def: 0, spd: 66, r: 5, xp: 10, gold: [1, 4], aggro: 200, col: "#e8e0f0", lvl: 1, eqc: 0, drops: [], noElite: true, desc: "Fofo, até morder.", sfx: "squish" },
  palhinha:   { n: "Palhinha", spr: "palhinha", hp: 34, atk: 9, def: 0, spd: 44, r: 5, xp: 10, gold: [1, 4], aggro: 200, col: "#e8c25a", lvl: 1, eqc: 0, drops: [], noElite: true, desc: "Um monte de palha que quer dançar quadrilha com você.", sfx: "squish" },
  foliao:     { n: "Folião Goblin", spr: "foliao", hp: 32, atk: 9, def: 0, spd: 58, r: 5, xp: 10, gold: [1, 4], aggro: 200, col: "#e0407a", lvl: 1, eqc: 0, drops: [], noElite: true, desc: "Faz parte do bloco do Rei Momo.", sfx: "cackle" }
});
Object.assign(BOSS_CARDS, {
  krampus:    { t: "KRAMPUS", s: "O Ladrão de Presentes", q: "Este ano, ninguém em Eldoria abre presente.", col: "#e74c3c", rgb: "231,76,60" },
  reiabobora: { t: "REI ABÓBORA", s: "O Senhor do Halloween", q: "Doce ou travessura? Ele já escolheu.", col: "#ff9a3c", rgb: "255,154,60" },
  coelho_s:   { t: "COELHO SOMBRIO", s: "O Ladrão de Ovos", q: "Ele escondeu os ovos. E vai esconder você.", col: "#c9b8e8", rgb: "201,184,232" },
  espantalho: { t: "ESPANTALHO REI", s: "A Alma da Fogueira", q: "Olha a cobra! É mentira!", col: "#e8c25a", rgb: "232,194,90" },
  momo:       { t: "REI MOMO", s: "O Goblin da Folia", q: "A chave da cidade agora é dele.", col: "#e0407a", rgb: "224,64,122" }
});

/* ---------- Calendário ---------- */
const SEASONS = {
  natal:     { n: "Natal em Eldoria", ic: "🎄", tok: "Estrelas de Natal", tic: "⭐", gift: "Presente", gic: "🎁", boss: "krampus", minion: "duende", col: "#e74c3c", rgb: "231,76,60", fall: "neve", proj: "#f4f8ff", slow: true,
    intro: "A vila de Pedraverde está enfeitada para o Natal! Procure os 🎁 presentes escondidos todo dia e troque as ⭐ Estrelas na barraca da praça. Às 15h e às 21h, o Krampus aparece nos Campos do Leste." },
  carnaval:  { n: "Carnaval de Eldoria", ic: "🎭", tok: "Confetes Dourados", tic: "🎊", gift: "Saco de Confete", gic: "🎊", boss: "momo", minion: "foliao", col: "#e0407a", rgb: "224,64,122", fall: "confete", proj: "#ffe066",
    intro: "É Carnaval em Pedraverde! Ache os 🎊 sacos de confete escondidos e troque na barraca da praça. Às 15h e às 21h, o Rei Momo Goblin desfila nos Campos do Leste." },
  pascoa:    { n: "Páscoa em Eldoria", ic: "🐣", tok: "Ovos Pintados", tic: "🥚", gift: "Ovo de Páscoa", gic: "🥚", boss: "coelho_s", minion: "coelhinho", col: "#c9a0ff", rgb: "201,160,255", fall: "petala", proj: "#ff9ec7",
    intro: "Páscoa em Pedraverde! Os 🥚 ovos foram escondidos pelo mapa. Às 15h e às 21h, o Coelho Sombrio aparece nos Campos do Leste." },
  junina:    { n: "Festa Junina", ic: "🌽", tok: "Fitas de São João", tic: "🎀", gift: "Espiga de Milho", gic: "🌽", boss: "espantalho", minion: "palhinha", col: "#e8c25a", rgb: "232,194,90", fall: "bandeira", proj: "#ff9a3c", burn: true,
    intro: "Arraiá em Pedraverde! Procure as 🌽 espigas escondidas e troque as 🎀 fitas na barraca da praça. Às 15h e às 21h, o Espantalho Rei acorda nos Campos do Leste." },
  halloween: { n: "Halloween em Eldoria", ic: "🎃", tok: "Doces Assombrados", tic: "🍬", gift: "Abóbora", gic: "🎃", boss: "reiabobora", minion: "abobrinha", col: "#ff9a3c", rgb: "255,154,60", fall: "morcego", proj: "#ff7a2e", burn: true,
    intro: "Halloween em Pedraverde! Abóboras 🎃 aparecem escondidas todo dia. Às 15h e às 21h, o Rei Abóbora acorda nos Campos do Leste." }
};
const SEA_EVT = { hours: [15, 21], dur: 30, area: "campos", at: [32.5, 24.5], minLv: 4 };
function easterUTC(y){ const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return Date.UTC(y, mo - 1, da); }
/* Época de agora: { id, key (época+ano), S, end (ms) } ou null */
function seasonNow(){
  if(window.SEASON_OFF) return null;
  const f = window.SEASON_FORCE; if(f && SEASONS[f]) return { id: f, key: f + "-teste", S: SEASONS[f], end: Date.now() + 5 * 864e5 };
  const d = brDate(), y = d.getUTCFullYear(), mo = d.getUTCMonth() + 1, day = d.getUTCDate(), t = Date.UTC(y, mo - 1, day), D = 864e5;
  const mk = (id, ky, end) => ({ id, key: id + "-" + ky, S: SEASONS[id], end: end - BR_OFFSET * 3600e3 });
  if(mo === 12) return mk("natal", y, Date.UTC(y + 1, 0, 7));
  if(mo === 1 && day <= 6) return mk("natal", y - 1, Date.UTC(y, 0, 7));
  const E = easterUTC(y), carn = E - 47 * D;
  if(t >= carn - 4 * D && t <= carn + D) return mk("carnaval", y, carn + 2 * D);
  if(t >= E - 7 * D && t <= E + D) return mk("pascoa", y, E + 2 * D);
  if((mo === 6 && day >= 10) || (mo === 7 && day <= 10)) return mk("junina", y, Date.UTC(y, 6, 11));
  if((mo === 10 && day >= 24) || (mo === 11 && day <= 2)) return mk("halloween", y, Date.UTC(y, 10, 3));
  return null;
}
/* Próxima época (para mostrar "em breve") */
function seasonNext(){
  const d = brDate(), y = d.getUTCFullYear(), now = Date.now(), list = [];
  for(const yy of [y, y + 1]){ const E = easterUTC(yy); list.push(["carnaval", E - 51 * 864e5], ["pascoa", E - 7 * 864e5], ["junina", Date.UTC(yy, 5, 10)], ["halloween", Date.UTC(yy, 9, 24)], ["natal", Date.UTC(yy, 11, 1)]); }
  const nx = list.map(([id, t]) => [id, t - BR_OFFSET * 3600e3]).filter(([, t]) => t > now).sort((a, b) => a[1] - b[1])[0];
  return nx ? { id: nx[0], S: SEASONS[nx[0]], at: nx[1] } : null;
}
function seaData(){ const s = seasonNow(); if(!s) return null; const v = vip(); v.sea = v.sea || {}; const o = v.sea[s.key] || (v.sea[s.key] = { tok: 0, got: {}, boss: {}, buy: {} }); return o; }
function seaTok(n, why){ const o = seaData(), s = seasonNow(); if(!o) return; o.tok += n; saveVip(); if(G.P) floatText(G.P.x, G.P.y - 30, `+${n} ${s.S.tic}`, s.S.col, true); if(why) toast(`${s.S.tic} +${n} ${s.S.tok}: ${why}`); }

/* ---------- Presentes escondidos (7 por dia, em lugares diferentes todo dia) ---------- */
const SEA_GIFT_AREAS = { vila: 2, campos: 3, floresta: 2 };
const seaGiftCache = {};
function seaGifts(aid){
  const s = seasonNow(); if(!s || !SEA_GIFT_AREAS[aid] || !G.area || G.area.id !== aid) return [];
  const k = s.key + dateKey() + aid; if(seaGiftCache[k]) return seaGiftCache[k];
  let seed = 7; for(const ch of k) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
  const R = mulberry32(seed), A = G.area, out = [];
  for(let tries = 0; out.length < SEA_GIFT_AREAS[aid] && tries < 400; tries++){
    const tx = 2 + Math.floor(R() * (A.w - 4)), ty = 2 + Math.floor(R() * (A.h - 4)), x = tx * TS + 8, y = ty * TS + 8;
    if(blocked(x, y, 7) || out.some(o => Math.hypot(o.x - x, o.y - y) < 80)) continue;
    if(aid === "campos" && Math.hypot(x - SEA_EVT.at[0] * TS, y - SEA_EVT.at[1] * TS) < 60) continue;
    out.push({ x, y, i: out.length });
  }
  return seaGiftCache[k] = out;
}
function seaGiftTaken(aid, i){ const o = seaData(); return !!(o && o.got[dateKey()] && o.got[dateKey()].includes(aid + i)); }
function openSeaGift(aid, g){
  const o = seaData(), s = seasonNow(); if(!o || seaGiftTaken(aid, g.i)) return;
  const dk = dateKey(); for(const k in o.got) if(k !== dk) delete o.got[k];
  (o.got[dk] = o.got[dk] || []).push(aid + g.i);
  const n = o.got[dk].length, tot = Object.values(SEA_GIFT_AREAS).reduce((a, b) => a + b, 0);
  SFX.item(); burst(g.x, g.y - 4, 24, s.S.col, 80); haptic("light");
  const r = Math.random(), P = G.P;
  seaTok(3);
  if(r < .35){ const gd = Math.round(25 * (1 + P.lvl * .15)); P.gold += gd; floatText(g.x, g.y - 20, `+${gd} ouro`, "#ffe066"); }
  else if(r < .6) addItem("pocao_g", 1);
  else if(r < .75) addItem("orbe", 1);
  else if(r < .8) addBrasas(2);
  toast(`${s.S.gic} ${s.S.gift} ${n}/${tot} de hoje!${n >= tot ? " Você achou todos! Amanhã tem mais." : ""}`);
  if(n >= tot){ seaTok(10, "todos os presentes do dia"); achCount("seaAll"); }
  achCount("seaGifts"); save(); saveVip();
}
function drawSeaGift(x, y, id){
  const t = G.t, b = Math.sin(t * 3 + x) * 1, px = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, c, w, h); };
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 5, 2, 0, 0, 7); ctx.fill();
  const yy = y - 4 + b;
  if(id === "natal"){ px(x - 4.5, yy - 4.5, 9, 9, "#1a1424"); px(x - 4, yy - 4, 8, 8, "#c0392b"); px(x - .7, yy - 4, 1.4, 8, "#f2c230"); px(x - 4, yy - .7, 8, 1.4, "#f2c230"); px(x - 2.5, yy - 6.5, 2, 2, "#f2c230"); px(x + .5, yy - 6.5, 2, 2, "#f2c230"); }
  else if(id === "halloween"){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x, yy, 5.5, 4.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#e67e22"; ctx.beginPath(); ctx.ellipse(x, yy, 4.8, 3.8, 0, 0, 7); ctx.fill(); px(x - .5, yy - 6, 1.4, 2.5, "#3f8f3a"); px(x - 2.5, yy - 1.5, 1.4, 1.4, "#ffe066"); px(x + 1.2, yy - 1.5, 1.4, 1.4, "#ffe066"); px(x - 2, yy + 1.2, 4, 1, "#ffe066"); }
  else if(id === "pascoa"){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x, yy, 4, 5.4, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#ff9ec7"; ctx.beginPath(); ctx.ellipse(x, yy, 3.3, 4.7, 0, 0, 7); ctx.fill(); px(x - 3, yy - 1, 6, 1.2, "#7df9ff"); px(x - 2.6, yy + 1.6, 5.2, 1, "#ffe066"); }
  else if(id === "junina"){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x, yy, 2.8, 5.4, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.ellipse(x, yy, 2.1, 4.7, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#5d9a3a"; ctx.beginPath(); ctx.moveTo(x - 1, yy + 5); ctx.lineTo(x - 5, yy - 2); ctx.lineTo(x - 1, yy + 1); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 1, yy + 5); ctx.lineTo(x + 5, yy - 2); ctx.lineTo(x + 1, yy + 1); ctx.fill(); }
  else { px(x - 4, yy - 4, 8, 8, "#1a1424"); px(x - 3.4, yy - 3.4, 6.8, 6.8, "#6a32a0"); for(const [a, c, col] of [[-2, -2, "#ffe066"], [1, -1, "#3ac0e0"], [-1, 1, "#e0407a"], [2, 2, "#7cff9a"]]) px(x + a, yy + c, 1.2, 1.2, col); px(x - 1, yy - 6, 2, 2, "#f2c230"); }
  if(Math.random() < .04) G.parts.push({ x: x + rand(-5, 5), y: yy - rand(2, 8), vx: 0, vy: -8, life: .6, max: .6, col: "#ffffff", sz: 1 });
}
/* ---------- Chefe da época (15h e 21h, 30 min, nos Campos do Leste) ---------- */
function seaBossState(){
  const s = seasonNow(); if(!s) return null;
  if(window.SEA_BOSS_FORCE) return { on: true, id: s.key + "-" + dateKey() + "-t", left: 1500, h: 15 };
  const d = brDate(), mins = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60, day = d.toISOString().slice(0, 10);
  for(const h of SEA_EVT.hours){ const st = h * 60; if(mins >= st && mins < st + SEA_EVT.dur) return { on: true, id: day + "-" + h, left: Math.round((st + SEA_EVT.dur - mins) * 60), h }; }
  let best = null; for(const h of SEA_EVT.hours){ let dm = h * 60 - mins; if(dm < 0) dm += 1440; if(!best || dm < best.dm) best = { dm, h }; }
  return { on: false, inSec: Math.round(best.dm * 60), h: best.h };
}
function seaBossDone(id){ const o = seaData(); return !!(o && o.boss[id]); }
let seaT = 0, seaIntroShown = false;
function updateSea(dt){
  const pill = $("seaPill"), s = seasonNow();
  if(!s || !G.story || !G.P || G.mode === "title"){ if(pill) pill.classList.add("hidden"); return; }
  seaT -= dt; if(seaT > 0) return; seaT = .5;
  const o = seaData(), P = G.P;
  if(!o.intro && G.mode === "play" && !tutOn() && (G.story.stage > 1 || G.story.ms || P.lvl >= 2)){ o.intro = true; saveVip(); toast(`${s.S.ic} ${s.S.n}! ${s.S.intro}`); SFX.level(); }
  const b = seaBossState(); let txt = "";
  if(b.on && !seaBossDone(b.id)) txt = `${s.S.ic} ${EN[s.S.boss].n.split(",")[0]} · ${fmtMMSS(b.left)}`;
  else if(!b.on && b.inSec <= 10 * 60) txt = `${s.S.ic} ${EN[s.S.boss].n.split(",")[0]} em ${fmtMMSS(b.inSec)}`;
  if(pill){ pill.textContent = txt; pill.classList.toggle("hidden", !txt || G.mode !== "play" || !!G.boss); pill.style.borderColor = s.S.col; }
  const A = G.area;
  if(A && A.id === SEA_EVT.area && b.on && !seaBossDone(b.id) && !G.boss && P.lvl >= SEA_EVT.minLv && G.mode === "play" && !G.seaFall){
    if(Math.hypot(P.x - SEA_EVT.at[0] * TS, P.y - SEA_EVT.at[1] * TS) < 7 * TS) seaBossArrive(s, b.id);
  }
  if(G.boss && G.boss.d.sea && (!b.on || b.id !== G.boss.seaId)){
    const e = G.boss; e.dead = true; G.boss = null; $("bossbar").classList.add("hidden"); music.play(areaTrack());
    for(const q of G.enemies) if(q.seaMin) q.dead = true;
    burst(e.x, e.y, 50, s.S.col, 150); SFX.whoosh();
    say([["", `${e.d.n.split(",")[0]} foge rindo. O horário acabou: ele volta às 15h e às 21h (horário de Brasília).`]]);
  }
}
function seaBossArrive(s, id){
  const x = SEA_EVT.at[0] * TS, y = SEA_EVT.at[1] * TS; G.seaFall = true;
  burst(x, y, 40, s.S.col, 120); SFX.whoosh(); G.shake = 5;
  G.timers.push({ t: .8, fn: () => { G.seaFall = false; spawnSeaBoss(s, id); } });
}
function spawnSeaBoss(s, id){
  const P = G.P, L = clamp(P.lvl + 1, SEA_EVT.minLv, 60), D = diff(), k = L - 1;
  const b = spawnEnemy(s.S.boss, SEA_EVT.at[0] * TS, SEA_EVT.at[1] * TS, { elite: false });
  b.lv = L; b.hp = b.maxHp = Math.round(210 * Math.pow(L, 1.25) * D.boss); b.atk = Math.round((6 + 1.6 * L) * D.bossAtk);
  b.def = 2 + Math.floor(k * .4); b.xp = Math.round(110 * (1 + .28 * k) * D.xp); b.goldK = (1 + .15 * k) * D.gold;
  b.st = "roar"; b.timer = 1.4; b.phase = 1; b.aggro = true; b.heard = true; b.seaId = id; G.boss = b; bestSee(s.S.boss);
  $("bossName").textContent = `${EN[s.S.boss].n} · Nv ${L}`; $("bossbar").classList.remove("hidden");
  SFX.boss(); music.play("boss");
}
function seaProj(e, ang, sp, S){ G.projs.push({ x: e.x, y: e.y - 8, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 4, dmg: Math.round(e.atk * .8), own: "e", life: 2, k: "seaball", col: S.proj, src: e, onHit: () => { if(S.slow) slowP(1.6); if(S.burn) burnP(2, Math.max(2, e.atk * .25)); } }); }
function updateSeaBoss(e, dt, d){
  const P = G.P, S = SEASONS[e.d.sea]; e.timer -= dt;
  if(e.phase === 1 && e.hp < e.maxHp * .5){ e.phase = 2; e.st = "roar"; e.timer = 1.2; e.invT = 1.2; e.spd *= 1.15; SFX.roar(); G.shake = 8; floatText(e.x, e.y - 50, "AGORA É SÉRIO!", S.col, true); G.fx.push({ k: "ring", x: e.x, y: e.y, life: .8, max: .8, r: 90, col: S.col }); return; }
  const enr = e.phase === 2 ? 1.3 : 1, ax = (P.x - e.x) / (d || 1), ay = (P.y - e.y) / (d || 1);
  if(Math.random() < .25) G.parts.push({ x: e.x + rand(-8, 8), y: e.y - rand(6, 30), vx: rand(-6, 6), vy: -rand(10, 30), life: .6, max: .6, col: S.col, sz: 1.4 });
  switch(e.st){
    case "roar": if(e.timer <= 0){ e.st = "chase"; e.timer = 1; } break;
    case "chase":
      e.flip = ax < 0; moveEnt(e, (ax * e.spd * enr + e.kx) * dt, (ay * e.spd * enr + e.ky) * dt); e.mv = true;
      if(d < e.r + P.r + 4 && e.atkCd <= 0){ e.atkCd = 1; hurtPlayer(e.atk, e); }
      if(e.timer <= 0){ const r = Math.random(), kids = G.enemies.filter(o => o.seaMin && !o.dead).length;
        if(r < .32){ e.st = "volley"; e.timer = .5; floatText(e.x, e.y - 44, "!", S.col, true); }
        else if(r < .55){ e.st = "ring"; e.timer = .5; }
        else if(r < .75 && d > 40){ e.st = "leapWind"; e.timer = .6 / enr; e.cdir = { x: P.x, y: P.y }; SFX.grunt(); }
        else if(kids < (e.phase === 2 ? 5 : 3)){ e.st = "summon"; e.timer = .7; }
        else { e.st = "volley"; e.timer = .5; } }
      break;
    case "volley": if(e.timer <= 0){ const base = Math.atan2(P.y - e.y, P.x - e.x), n = e.phase === 2 ? 7 : 5; for(let i = 0; i < n; i++) seaProj(e, base + (i - (n - 1) / 2) * .2, 150, S); tone(500, .15, "triangle", .04, -200); e.st = "chase"; e.timer = rand(1.8, 2.4) / enr; } break;
    case "ring": if(e.timer <= 0){ const n = 10, R = e.phase === 2 ? 70 : 56; for(let i = 0; i < n; i++){ const a = i / n * 6.283 + Math.random() * .3; teleHz(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * .8, 15, .9, Math.round(e.atk * 1.05), { rgb: S.rgb, src: e, quiet: i > 0 }); } teleHz(P.x, P.y, 20, 1.1, Math.round(e.atk * 1.2), { rgb: S.rgb, src: e }); SFX.cast(); e.st = "chase"; e.timer = rand(2, 2.6) / enr; } break;
    case "leapWind": e.flip = (e.cdir.x - e.x) < 0; if(e.timer <= 0){ teleHz(e.cdir.x, e.cdir.y, 28, .55, Math.round(e.atk * 1.4), { rgb: S.rgb, src: e }); e.st = "leap"; e.timer = .55; e.lx = e.x; e.ly = e.y; } break;
    case "leap": { const k = 1 - Math.max(0, e.timer) / .55; e.x = e.lx + (e.cdir.x - e.lx) * k; e.y = e.ly + (e.cdir.y - e.ly) * k; e.lz = Math.sin(k * Math.PI) * 30; if(e.timer <= 0){ e.lz = 0; G.shake = 5; burst(e.x, e.y, 20, S.col, 90); e.st = "chase"; e.timer = rand(1.6, 2.2) / enr; } break; }
    case "summon": if(e.timer <= 0){ const n = e.phase === 2 ? 3 : 2; for(let i = 0; i < n; i++){ const m = spawnHelperAt(e, S.minion, rand(-60, 60), rand(-40, 40), Math.max(1, e.lv - 2), S.col); if(m) m.seaMin = true; } floatText(e.x, e.y - 44, "Venham!", "#ffe066", true); e.st = "chase"; e.timer = rand(2, 2.6) / enr; } break;
  }
  e.kx -= e.kx * Math.min(1, dt * 10); e.ky -= e.ky * Math.min(1, dt * 10);
}
function onSeaBossDefeated(e){
  const S = SEASONS[e.d.sea], o = seaData(), D = diff(), L = e.lv;
  G.boss = null; $("bossbar").classList.add("hidden"); music.play("vitoria"); G.hz = [];
  for(const q of G.enemies) if(!q.dead && q !== e){ q.dead = true; burst(q.x, q.y, 10, q.d.col, 60); }
  if(o){ o.boss[e.seaId] = true; const keep = Object.keys(o.boss).sort().slice(-6); o.boss = Object.fromEntries(keep.map(k => [k, true])); }
  for(let i = 0; i < 5; i++) addDrop(e.x, e.y, "gold", Math.round(28 * (1 + .15 * L) * D.gold));
  for(let i = 0; i < 2; i++) addDrop(e.x, e.y, "item", "orbe");
  dropEquip(e.x - 10, e.y, genItem({ minR: 2, lv: L, boost: 2.5 * D.rar }));
  if(Math.random() < .15 * D.rar) G.timers.push({ t: .4, fn: () => dropEquip(e.x + 10, e.y, genItem({ r: 4, lv: L })) });
  seaTok(25, EN[e.type].n.split(",")[0]); addBrasas(2);
  achCount("seaBoss"); G.shake = 10; burst(e.x, e.y, 80, S.col, 200); haptic("success"); save(); saveVip();
}
/* ---------- Decoração da vila e efeitos de tela ---------- */
const SEA_DECOR_AT = { tree: [20.5, 12.4], stall: [8.5, 12.6] };
function drawSeaDecor(id){
  const [tx, ty] = SEA_DECOR_AT.tree, x = tx * TS, y = ty * TS, t = G.t, px = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, c, w, h); };
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 12, 4, 0, 0, 7); ctx.fill();
  if(id === "natal"){
    px(x - 2, y - 4, 4, 7, "#5a3618");
    for(let i = 0; i < 4; i++){ const w = 15 - i * 3.4, yy = y - 6 - i * 8; ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.moveTo(x - w - 1, yy + 1); ctx.lineTo(x + w + 1, yy + 1); ctx.lineTo(x, yy - 11); ctx.fill(); ctx.fillStyle = i % 2 ? "#2f7a33" : "#3f8f3a"; ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.lineTo(x, yy - 10); ctx.fill(); }
    const cols = ["#ff3030", "#ffe066", "#7df9ff", "#ff9ec7"]; for(let i = 0; i < 14; i++){ const yy = y - 8 - (i % 7) * 4.6, xx = x + Math.sin(i * 2.3) * (12 - (i % 7) * 1.6); const on = Math.sin(t * 3 + i) > 0; px(xx - .8, yy - .8, 1.6, 1.6, on ? cols[i % 4] : "#3a5a3a"); }
    ctx.fillStyle = "#f2c230"; ctx.beginPath(); for(let i = 0; i < 10; i++){ const a = i / 10 * 6.283 - Math.PI / 2, r = i % 2 ? 1.8 : 4; ctx.lineTo(x + Math.cos(a) * r, y - 41 + Math.sin(a) * r); } ctx.fill();
    for(const [a, c, col] of [[-9, 0, "#c0392b"], [6, 1, "#2e5fa8"], [-2, 2, "#e8c25a"]]){ px(x + a - .5, y + c - 3.5, 6, 5, "#1a1424"); px(x + a, y + c - 3, 5, 4, col); px(x + a + 2, y + c - 3, 1, 4, "#ffffff"); }
  } else if(id === "halloween"){
    for(const [a, c, s] of [[-8, 0, 1], [6, 2, .8], [0, -2, 1.2]]){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x + a, y + c - 3 * s, 6 * s, 5 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#e67e22"; ctx.beginPath(); ctx.ellipse(x + a, y + c - 3 * s, 5.2 * s, 4.2 * s, 0, 0, 7); ctx.fill(); const gl = .6 + Math.sin(t * 6 + a) * .3; px(x + a - 2.5 * s, y + c - 4.5 * s, 1.6 * s, 1.6 * s, `rgba(255,230,100,${gl})`); px(x + a + 1 * s, y + c - 4.5 * s, 1.6 * s, 1.6 * s, `rgba(255,230,100,${gl})`); px(x + a - 2 * s, y + c - 1.5 * s, 4 * s, 1 * s, `rgba(255,230,100,${gl})`); }
  } else if(id === "junina"){
    px(x - 9, y - 4, 18, 4, "#5a3618"); for(let i = 0; i < 5; i++) px(x - 8 + i * 4, y - 6 - (i % 2) * 2, 2, 6, "#8a5a2b");
    for(let i = 0; i < 8; i++){ const a = rand(-6, 6); G.parts.length < 400 && Math.random() < .08 && G.parts.push({ x: x + a, y: y - 6, vx: rand(-4, 4), vy: -rand(18, 36), life: .7, max: .7, col: pick(["#ff9a3c", "#ffe066", "#ff5a2a"]), sz: 1.6 }); }
    const k = .6 + Math.sin(t * 9) * .2; ctx.fillStyle = `rgba(255,150,50,${k})`; ctx.beginPath(); ctx.moveTo(x - 7, y - 4); ctx.quadraticCurveTo(x, y - 22, x + 7, y - 4); ctx.fill(); ctx.fillStyle = `rgba(255,230,100,${k})`; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.quadraticCurveTo(x, y - 14, x + 4, y - 4); ctx.fill();
  } else if(id === "pascoa"){
    for(const [a, c, col] of [[-6, 0, "#ff9ec7"], [3, 1, "#7df9ff"], [8, -1, "#ffe066"], [-1, -3, "#c9a0ff"]]){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.ellipse(x + a, y + c - 3, 3.2, 4.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + a, y + c - 3, 2.6, 3.6, 0, 0, 7); ctx.fill(); }
    px(x - 12, y + 2, 24, 3, "#c9a24a");
  } else {
    px(x - 1, y - 24, 2, 26, "#8a5a2b"); ctx.fillStyle = "#e0407a"; ctx.beginPath(); ctx.moveTo(x + 1, y - 24); ctx.lineTo(x + 14, y - 20); ctx.lineTo(x + 1, y - 16); ctx.fill(); ctx.fillStyle = "#3ac0e0"; ctx.beginPath(); ctx.moveTo(x - 1, y - 14); ctx.lineTo(x - 12, y - 10); ctx.lineTo(x - 1, y - 6); ctx.fill();
  }
}
/* Varal de luzes / bandeirinhas nas casas da vila */
function drawSeaHouses(id){
  const A = G.area; if(!A || A.id !== "vila" || !A.houses) return;
  const t = G.t, cols = id === "natal" ? ["#ff3030", "#ffe066", "#7df9ff", "#7cff9a"] : id === "junina" || id === "carnaval" ? ["#e74c3c", "#f2c230", "#3a8ee8", "#3fbf7f", "#e0407a"] : id === "halloween" ? ["#ff9a3c", "#8a50d0"] : ["#ff9ec7", "#c9a0ff", "#ffe066"];
  for(const h of A.houses){ const y0 = (h.y + h.rh) * TS + 1, x0 = h.x * TS + 2, x1 = (h.x + h.w) * TS - 2, n = Math.floor((x1 - x0) / 5);
    ctx.strokeStyle = "rgba(30,20,30,.6)"; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y0); ctx.stroke();
    for(let i = 0; i <= n; i++){ const u = i / n, xx = x0 + (x1 - x0) * u, yy = y0 + 4 * 4 * u * (1 - u) * .5 + 1, c = cols[i % cols.length];
      if(id === "junina" || id === "carnaval"){ ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(xx - 1.6, yy - .5); ctx.lineTo(xx + 1.6, yy - .5); ctx.lineTo(xx, yy + 2.6); ctx.fill(); }
      else { const on = Math.sin(t * 2.4 + i * 1.7) > -.2; ctx.fillStyle = on ? c : "#3a3040"; ctx.fillRect(xx - .7, yy - .2, 1.4, 1.6); if(on && nightK() > .3){ ctx.fillStyle = c; ctx.globalAlpha = .25; ctx.beginPath(); ctx.arc(xx, yy + .6, 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } } } }
}
/* Efeitos na tela: neve, confete, pétalas, bandeirinhas ao vento, morcegos */
let seaFlakes = [];
function drawSeaScreen(){
  const s = seasonNow(), A = G.area; if(!s || !A || A.indoor || G.mode === "title") { seaFlakes.length = 0; return; }
  const kind = s.S.fall, want = SET.eco ? 25 : kind === "neve" ? 70 : 30;
  while(seaFlakes.length < want) seaFlakes.push({ x: rand(0, W), y: rand(-H, H), v: rand(18, 46), s: rand(1, 2.6), p: rand(0, 6.28), c: pick(["#e0407a", "#f2c230", "#3ac0e0", "#7cff9a", "#ffffff"]) });
  const dt = G.dtR || .016;
  for(const f of seaFlakes){
    f.y += f.v * dt * (kind === "morcego" ? .4 : 1); f.x += Math.sin(G.t * 1.3 + f.p) * 12 * dt + (kind === "morcego" ? f.v * dt : 4 * dt); if(f.y > H + 6){ f.y = -6; f.x = rand(0, W); } if(f.x > W + 10) f.x = -10;
    if(kind === "neve"){ ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(f.x, f.y, f.s, f.s); }
    else if(kind === "confete"){ ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(G.t * 3 + f.p); ctx.fillRect(-f.s, -f.s * .4, f.s * 2, f.s * .8); ctx.restore(); }
    else if(kind === "petala"){ ctx.fillStyle = "rgba(255,170,210,.8)"; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.s * 1.3, f.s * .7, G.t + f.p, 0, 7); ctx.fill(); }
    else if(kind === "bandeira"){ if(f.s > 2.2){ ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + 5, f.y); ctx.lineTo(f.x + 2.5, f.y + 4); ctx.fill(); } }
    else if(kind === "morcego"){ if(f.s > 2.2 && nightK() > .2){ const fl = Math.sin(G.t * 14 + f.p) * 3; ctx.fillStyle = "rgba(20,10,30,.8)"; ctx.beginPath(); ctx.moveTo(f.x - 5, f.y - fl); ctx.lineTo(f.x, f.y + 1); ctx.lineTo(f.x + 5, f.y - fl); ctx.lineTo(f.x, f.y - 1); ctx.fill(); } }
  }
}
/* Fogos de Ano Novo: 31/12 das 18h até 2h, na vila */
function seaFireworks(){ const d = brDate(), m = d.getUTCMonth() + 1, day = d.getUTCDate(), h = d.getUTCHours(); return (m === 12 && day === 31 && h >= 18) || (m === 1 && day === 1 && h < 2); }

/* ---------- Objetos do mundo (presentes, árvore, barraca) ---------- */
function seaObjs(){
  const s = seasonNow(), A = G.area; if(!s || !A) return [];
  const out = [];
  for(const g of seaGifts(A.id)) if(!seaGiftTaken(A.id, g.i)) out.push({ area: A.id, x: g.x / TS, y: g.y / TS, ic: s.S.gic, label: "Pegar", can: () => true, act: () => openSeaGift(A.id, g), draw: () => drawSeaGift(g.x, g.y, s.id) });
  if(A.id === "vila"){
    out.push({ area: "vila", x: SEA_DECOR_AT.tree[0], y: SEA_DECOR_AT.tree[1], ic: s.S.ic, label: "", can: () => false, act: () => {}, draw: () => { drawSeaDecor(s.id); } });
    out.push({ area: "vila", x: SEA_DECOR_AT.stall[0], y: SEA_DECOR_AT.stall[1], ic: "🛍️", label: "Barraca", can: () => true, act: openSeaShop, draw: () => drawSeaStall(s) });
  }
  if(A.id === SEA_EVT.area){ const b = seaBossState(); if(b && b.on && !seaBossDone(b.id) && !G.boss) out.push({ area: A.id, x: SEA_EVT.at[0], y: SEA_EVT.at[1], ic: "", label: "", can: () => false, act: () => {}, draw: () => drawSparkle(SEA_EVT.at[0] * TS, SEA_EVT.at[1] * TS - 10, s.S.col) }); }
  return out;
}
function drawSeaStall(s){
  const [tx, ty] = SEA_DECOR_AT.stall, x = tx * TS, y = ty * TS, px = (a, c, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, c, w, h); };
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 14, 4, 0, 0, 7); ctx.fill();
  px(x - 12.5, y - 7.5, 25, 11, "#1a1424"); px(x - 12, y - 7, 24, 10, "#8a5a2b"); px(x - 12, y - 7, 24, 2, "#b07a42");
  px(x - 11, y - 20, 1.5, 13, "#5a3618"); px(x + 9.5, y - 20, 1.5, 13, "#5a3618");
  for(let i = 0; i < 6; i++) px(x - 13 + i * 4.4, y - 24, 4.4, 5, i % 2 ? "#f4f4f4" : s.S.col);
  px(x - 13, y - 19.5, 26.4, 1, "#1a1424");
  const it = [s.S.col, "#f2c230", "#7df9ff"]; for(let i = 0; i < 3; i++) px(x - 8 + i * 6, y - 10, 4, 3, it[i]);
  drawSparkle(x, y - 28, s.S.col);
}

/* ---------- Barraca da época: troca fichas por visuais e itens ---------- */
function seaShopItems(s){
  const id = s.id;
  return [
    { k: "out_" + id, n: `Visual completo: ${COS_SEA_NAMES[id]}`, ic: s.S.ic, c: 120, cos: ["outfit:" + id], d: "Cabeça, corpo e botas exclusivos da época (só visual). Escolha na mochila, aba Equip. → 🎨 Aparência." },
    { k: "aura_" + id, n: `Aura: ${s.S.n}`, ic: "✨", c: 80, cos: ["aura:" + id], d: "Aura exclusiva da época." },
    { k: "trail_" + id, n: `Rastro da esquiva: ${s.S.n}`, ic: "💨", c: 50, cos: ["trail:" + id], d: "Seu rolamento deixa um rastro com as cores da época." },
    { k: "pot", n: "3 Poções de Vida Grandes", ic: "🧪", c: 8, give: () => addItem("pocao_g", 3) },
    { k: "orbe", n: "Orbe de Essência", ic: "🔮", c: 12, give: () => addItem("orbe", 1) },
    { k: "orbec", n: "Orbe do Chefe", ic: "💠", c: 40, give: () => addItem("orbe_chefe", 1) },
    { k: "brasas", n: "20 Brasas (1 vez por época)", ic: "🔥", c: 60, once: true, give: () => addBrasas(20, s.S.n) }
  ];
}
function openSeaShop(){
  const s = seasonNow(); if(!s){ toast("A barraca fechou. Volta na próxima época!"); return; }
  G.mode = "panel"; SFX.page(); renderSeaShop();
}
function renderSeaShop(){
  const s = seasonNow(), o = seaData(); if(!s){ closePanel(); return; }
  const left = Math.max(0, s.end - Date.now()), days = Math.ceil(left / 864e5);
  const rows = seaShopItems(s).map(it => { const own = it.cos && it.cos.every(c => cosOwned(c)), done = it.once && o.buy[it.k];
    return `<div class="srow"><span style="font-size:22px">${it.ic}</span><div class="nm"><b>${it.n}</b>${it.d ? `<span class="small muted">${it.d}</span>` : ""}</div>${own || done ? `<span class="up small">Seu ✓</span>` : `<button class="btn mini" data-act="seabuy" data-k="${it.k}" ${o.tok < it.c ? "disabled" : ""}>${s.S.tic} ${it.c}</button>`}</div>`; }).join("");
  const b = seaBossState(), tot = Object.values(SEA_GIFT_AREAS).reduce((a, c) => a + c, 0), got = (o.got[dateKey()] || []).length;
  openPanel("seashop", `<div class="pbox" style="max-width:560px"><div class="phead"><span>${s.S.ic} ${s.S.n}</span><span class="vbal">${s.S.tic} ${o.tok}</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted small">${s.S.intro}</div>
    <div class="small" style="margin:6px 0">${s.S.gic} Achados hoje: <b>${got}/${tot}</b> (Pedraverde, Campos do Leste e Floresta Sombria) · ${b.on ? (seaBossDone(b.id) ? "✅ Chefe deste horário vencido" : `⚔️ Chefe nos Campos agora (${fmtMMSS(b.left)})`) : `⏰ Chefe às ${b.h}h (em ${fmtMMSS(b.inSec)})`} · A época acaba em ${days} dia(s).</div>
    ${rows}<div class="muted small">As fichas e os visuais valem para todos os seus heróis. Visuais da época só podem ser ganhos durante a época.</div></div>`);
}
function seaBuy(k){
  const s = seasonNow(), o = seaData(); if(!s) return;
  const it = seaShopItems(s).find(q => q.k === k); if(!it || o.tok < it.c) return SFX.deny();
  if(it.give && (k === "pot" || k === "orbe" || k === "orbec") && invFree() < 1){ toast("🎒 Mochila cheia."); return SFX.deny(); }
  o.tok -= it.c; if(it.once) o.buy[k] = true;
  if(it.cos) for(const c of it.cos) cosGive(c);
  if(it.give) it.give();
  SFX.level(); toast(`${s.S.ic} ${it.n}!`); achCount("seaBuy"); save(); saveVip(); renderSeaShop();
}
$("panel").addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if(el && el.dataset.act === "seabuy") seaBuy(el.dataset.k); });
