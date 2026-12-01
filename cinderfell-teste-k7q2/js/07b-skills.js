"use strict";
/* =========================================================
   HABILIDADES: 8 por classe, 4 botões à escolha, sobem de nível com o uso
   ========================================================= */
const SK_MAXLV = 10;
const skXpNeed = lv => Math.round(4 * Math.pow(lv, 1.5));
const skMult = lv => 1 + .1 * (lv - 1);
const pc = m => Math.round(m * 100) + "%";
const sec = s => (Math.round(s * 10) / 10) + "s";

const SKILLS = {
  guerreiro: [
    { id: "giro", n: "Golpe Giratório", ic: "🌀", lvl: 1, cost: 10, cd: 2.2, d: L => `Gira a espada e acerta todos em volta (${pc(1.7 * skMult(L))} de dano).` },
    { id: "investida", n: "Investida", ic: "💨", lvl: 5, cost: 8, cd: 5, d: L => `Avança contra o inimigo, causando ${pc(1.3 * skMult(L))} de dano e atordoando por ${sec(1 + .1 * L)}.` },
    { id: "grito", n: "Grito de Guerra", ic: "📣", lvl: 15, cost: 15, cd: 18, d: L => `+${Math.round(30 + 3 * (L - 1))}% de dano por ${sec(10 + .5 * L)}.` },
    { id: "muralha", n: "Muralha de Escudo", ic: "🛡️", lvl: 25, cost: 12, cd: 20, d: L => `Reduz ${Math.round(60 + (L - 1))}% do dano recebido por ${sec(4 + .2 * L)}.` },
    { id: "salto", n: "Salto Esmagador", ic: "⬇️", lvl: 40, cost: 18, cd: 10, d: L => `Salta sobre o inimigo e esmaga a área (${pc(2.2 * skMult(L))} de dano, atordoa).` },
    { id: "furia", n: "Fúria Berserker", ic: "😡", lvl: 65, cost: 20, cd: 30, d: L => `+50% de vel. de ataque e +${10 + L}% de roubo de vida por ${sec(8 + .3 * L)}.` },
    { id: "fenda", n: "Fenda Sísmica", ic: "🌋", lvl: 80, cost: 22, cd: 12, d: L => `Uma onda de terra rasga o chão em linha reta (${pc(1.6 * skMult(L))} por explosão).` },
    { id: "titas", n: "Ira dos Titãs", ic: "🗡️", lvl: 100, cost: 40, cd: 60, d: L => `Uma espada gigante cai do céu (${pc(6 * skMult(L))} de dano em área enorme).` }
  ],
  arqueiro: [
    { id: "rajada", n: "Rajada de Flechas", ic: "🎯", lvl: 1, cost: 10, cd: 2.4, d: L => `Dispara 5 flechas em leque que atravessam inimigos (${pc(.65 * skMult(L))} cada).` },
    { id: "rolamento", n: "Rolamento Evasivo", ic: "🤸", lvl: 5, cost: 6, cd: 4, d: L => `Rola para longe, fica invulnerável por um instante e o próximo ataque causa +${50 + 5 * (L - 1)}% de dano.` },
    { id: "veneno", n: "Flecha Venenosa", ic: "🧪", lvl: 15, cost: 10, cd: 3, d: L => `Flecha que envenena por 4s (${pc(.35 * skMult(L))} do ataque por segundo).` },
    { id: "armadilha", n: "Armadilha de Gelo", ic: "❄️", lvl: 25, cost: 14, cd: 12, d: L => `Arma uma armadilha que congela os inimigos em volta por ${sec(2.5 + .1 * L)}.` },
    { id: "olho", n: "Olho de Águia", ic: "🦅", lvl: 40, passive: true, cost: 0, cd: 0, d: L => `Passiva: +${15 + (L - 1)}% de crítico e +20% de alcance. Sobe de nível com acertos críticos.` },
    { id: "chuva", n: "Chuva de Flechas", ic: "🌧️", lvl: 65, cost: 24, cd: 14, d: L => `Flechas caem do céu numa área por 2,5s (${pc(.6 * skMult(L))} por flecha).` },
    { id: "carregada", n: "Flecha Carregada", ic: "🏹", lvl: 80, cost: 18, cd: 8, d: L => `Carrega por meio segundo e dispara uma flecha que atravessa tudo (${pc(3.5 * skMult(L))}).` },
    { id: "falcoes", n: "Tempestade de Falcões", ic: "🦅", lvl: 100, cost: 40, cd: 60, d: L => `Invoca 6 falcões espectrais que atacam os inimigos (${pc(2 * skMult(L))} por ataque).` }
  ],
  mago: [
    { id: "bola", n: "Bola de Fogo", ic: "🔥", lvl: 1, cost: 14, cd: 2.8, d: L => `Lança uma bola de fogo que explode em área (${pc(2.2 * skMult(L))} de dano).` },
    { id: "gelo", n: "Raio Congelante", ic: "🧊", lvl: 5, cost: 10, cd: 2.5, d: L => `Raio de gelo que causa ${pc(1.3 * skMult(L))} de dano e deixa o alvo lento por 3s.` },
    { id: "piscar", n: "Piscar", ic: "✨", lvl: 15, cost: 8, cd: 6, d: L => `Teleporta alguns metros na direção em que você anda.` },
    { id: "escudo", n: "Escudo Arcano", ic: "🔮", lvl: 25, cost: 15, cd: 20, d: L => `Por ${sec(8 + .4 * L)}, a sua mana absorve 60% do dano recebido.` },
    { id: "corrente", n: "Corrente de Relâmpagos", ic: "⚡", lvl: 40, cost: 18, cd: 6, d: L => `Um raio salta entre até ${5 + Math.floor(L / 3)} inimigos (${pc(1.6 * skMult(L))} no primeiro).` },
    { id: "nevasca", n: "Nevasca", ic: "🌨️", lvl: 65, cost: 26, cd: 16, d: L => `Tempestade de gelo por 4s: dano contínuo e lentidão na área.` },
    { id: "elemental", n: "Invocar Elemental", ic: "👹", lvl: 80, cost: 30, cd: 45, d: L => `Um elemental de fogo luta ao seu lado por ${sec(15 + L)}.` },
    { id: "meteoro", n: "Meteoro", ic: "☄️", lvl: 100, cost: 45, cd: 60, d: L => `Um meteoro gigante cai sobre os inimigos (${pc(7 * skMult(L))} de dano em área).` }
  ]
};
const SKILL_BY_ID = {}; for(const c in SKILLS) for(const s of SKILLS[c]) SKILL_BY_ID[s.id] = s;

function ensureSkills(P){
  if(!P.skills) P.skills = {};
  if(!P.bar) P.bar = [null, null, null, null];
  if(!P.cds) P.cds = {};
  if(!P.buffs) P.buffs = {};
  if(!P.bm) P.bm = {};
  for(const s of SKILLS[P.cls]) if(s.lvl <= P.lvl && !P.skills[s.id]){ P.skills[s.id] = { lv: 1, xp: 0 }; if(!s.passive && !P.bar.includes(s.id)){ const i = P.bar.indexOf(null); if(i >= 0) P.bar[i] = s.id; } }
}
function unlockSkills(){
  const P = G.P;
  for(const s of SKILLS[P.cls]) if(s.lvl <= P.lvl && !P.skills[s.id]){
    P.skills[s.id] = { lv: 1, xp: 0 };
    let placed = false;
    if(!s.passive){ const i = P.bar.indexOf(null); if(i >= 0){ P.bar[i] = s.id; placed = true; } }
    queueSkillTut(s.id);
  }
}
function gainSkillXp(id, n){
  const st = G.P.skills[id]; if(!st || st.lv >= SK_MAXLV) return;
  st.xp += n;
  while(st.lv < SK_MAXLV && st.xp >= skXpNeed(st.lv)){ st.xp -= skXpNeed(st.lv); st.lv++; floatText(G.P.x, G.P.y - 30, `${SKILL_BY_ID[id].n} Nv ${st.lv}!`, "#7df9ff", true); tone(880, .12, "triangle", .06, 0, 0, .4); tone(1320, .2, "triangle", .06, 0, .1, .4); }
  if(st.lv >= SK_MAXLV) st.xp = 0;
}
const skLv = id => (G.P.skills[id] || { lv: 1 }).lv;
const skCdOf = (s, L) => s.cd * (1 - .03 * (L - 1));
const skCostOf = s => Math.round(s.cost * stats().costMult);

/* Efeitos temporários no herói (usados por stats()) */
function applyBuffs(o, P){
  const B = P.buffs || {}, M = P.bm || {};
  if(B.war > 0) o.dmgMult *= 1 + (M.war || .3);
  if(B.wall > 0) o.taken *= (M.wall || .4);
  if(B.fury > 0){ o.aspd = Math.min(90, o.aspd + 50); o.steal += M.fury || 10; }
  if(typeof petAlive === "function" && petAlive() && G.pet.pd.type === "coruja"){ const st = petStage(G.pet.pd.lvl); o.magnet = Math.max(o.magnet, 2 + st); o.luck += 5 + 5 * st; }
  if(P.skills && P.skills.olho){ o.crit = Math.min(75, o.crit + 15 + (P.skills.olho.lv - 1)); o.range = 1.2; }
  return o;
}

/* ---------- Efeitos de status nos inimigos ---------- */
function stunE(e, t){ if(e.dead) return; e.stun = Math.max(e.stun || 0, e.boss ? t * .3 : t); }
function freezeE(e, t){ stunE(e, t); e.frz = Math.max(e.frz || 0, e.boss ? t * .3 : t); }
function slowE(e, t){ e.slow = Math.max(e.slow || 0, t); }
function poisonE(e, t, dps){ e.psn = { t, dps: Math.max(1, dps), tick: .5 }; }
/* Devolve true se o inimigo não pode agir neste quadro */
function updateEnemyStatus(e, dt){
  if(e.slow > 0) e.slow -= dt;
  if(e.frz > 0) e.frz -= dt;
  if(e.psn){
    e.psn.t -= dt; e.psn.tick -= dt;
    if(e.psn.tick <= 0){ e.psn.tick = .5; const d = Math.max(1, Math.round(e.psn.dps * .5)); if(!(e.invT > 0)) e.hp -= d; e.flash = .06; if(SET.dmg) floatText(e.x, e.y - 12, d, "#8dff6a"); if(e.hp <= 0){ killEnemy(e); return true; } }
    if(e.psn && e.psn.t <= 0) e.psn = null;
  }
  if(e.brn){
    e.brn.t -= dt; e.brn.tick -= dt;
    if(Math.random() < .35) G.parts.push({ x: e.x + rand(-4, 4), y: e.y + rand(-8, 2), vx: rand(-4, 4), vy: -20, life: .4, max: .4, col: pick(["#ff9a3c", "#ffe066"]), sz: 1.4 });
    if(e.brn.tick <= 0){ e.brn.tick = .5; const d = Math.max(1, Math.round(e.brn.dps * .5)); if(!(e.invT > 0)) e.hp -= d; e.flash = .06; if(SET.dmg) floatText(e.x, e.y - 12, d, "#ff9a3c"); if(e.hp <= 0){ killEnemy(e); return true; } }
    if(e.brn && e.brn.t <= 0) e.brn = null;
  }
  if(e.stun > 0){ e.stun -= dt; return true; }
  return false;
}
function drawEnemyStatus(e){
  const sc = e.sc || 1, top = e.y + e.r + 1 - 16 * sc;
  if(e.frz > 0){ ctx.fillStyle = "rgba(140,210,255,.45)"; ctx.fillRect(e.x - 7 * sc, top, 14 * sc, 16 * sc); ctx.strokeStyle = "rgba(220,245,255,.8)"; ctx.lineWidth = .7; ctx.strokeRect(e.x - 7 * sc, top, 14 * sc, 16 * sc); }
  else if(e.stun > 0){ for(let i = 0; i < 3; i++){ const a = G.t * 6 + i * 2.1; ctx.fillStyle = "#ffe066"; ctx.fillRect(e.x + Math.cos(a) * 6 - 1, top - 2 + Math.sin(a) * 2, 2, 2); } }
  if(e.slow > 0 && Math.random() < .15) G.parts.push({ x: e.x + rand(-5, 5), y: e.y + rand(-6, 4), vx: 0, vy: 8, life: .4, max: .4, col: "#9ad8ff", sz: 1.2 });
  if(e.psn && Math.random() < .2) G.parts.push({ x: e.x + rand(-5, 5), y: e.y + rand(-8, 2), vx: 0, vy: -10, life: .5, max: .5, col: "#7cff6a", sz: 1.3 });
}

/* ---------- Usar habilidade de um botão ---------- */
function targetPoint(range){
  const P = G.P;
  // Computador: a área cai onde o mouse está (limitada ao alcance)
  if(useMouse()){
    const m = mouseWorld(), d = Math.hypot(m.x - P.x, m.y - P.y), v = norm(m.x - P.x, m.y - P.y), r = Math.min(d, range);
    const x = P.x + v.x * r, y = P.y + v.y * r; let e = null, bd = 24;
    for(const en of G.enemies){ if(en.dead) continue; const dd = dist(en, { x, y }); if(dd < bd){ bd = dd; e = en; } }
    return { x, y, e };
  }
  const e = nearestEnemy(range);
  if(e) return { x: e.x, y: e.y, e };
  return { x: P.x + P.face.x * Math.min(70, range), y: P.y + P.face.y * Math.min(70, range), e: null };
}
function useSkill(slot){
  const P = G.P, id = P.bar[slot]; if(!id) { toast("Botão vazio: escolha uma habilidade na mochila (aba Habilidades)."); return; }
  const s = SKILL_BY_ID[id], L = skLv(id);
  if(s.passive) return;
  if((P.cds[id] || 0) > 0) return;
  if(P.dash || P.charging || playerStunned()) return;
  const cost = skCostOf(s);
  if(P.mp < cost){ toast("Mana insuficiente!"); SFX.deny(); P.cds[id] = .3; return; }
  const ok = SK_FN[id](P, L, s);
  if(ok === false) return;
  P.mp -= cost; P.cds[id] = skCdOf(s, L); P.atkAnim = .18; P.castT = .4; P.castId = id;
  gainSkillXp(id, 1); tutEvent("skill");
}
const SK_FN = {
  /* ----- Guerreiro ----- */
  giro(P, L){
    G.fx.push({ k: "spin", x: P.x, y: P.y, life: .3, max: .3, r: 34 }); SFX.swing(); noise(.2, .12, .05); G.shake = 3;
    for(const e of G.enemies){ const d = dist(e, P); if(d < 34 + e.r){ const a = Math.atan2(e.y - P.y, e.x - P.x); hitEnemy(e, 1.7 * skMult(L), Math.cos(a), Math.sin(a), 180); } }
  },
  investida(P, L){
    const t = useMouse() ? null : nearestEnemy(140), v = useMouse() ? mouseDir() : t ? norm(t.x - P.x, t.y - P.y) : P.face;
    P.face = v; if(Math.abs(v.x) > .1) P.flip = v.x < 0;
    P.dash = { vx: v.x * 420, vy: v.y * 420, t: .2, T: .2, hit: new Set(), mult: 1.3 * skMult(L), stun: 1 + .1 * L };
    P.inv = Math.max(P.inv, .3); SFX.whoosh();
  },
  grito(P, L){ P.buffs.war = 10 + .5 * L; P.bm.war = .3 + .03 * (L - 1); SFX.roar(); G.fx.push({ k: "ring", x: P.x, y: P.y, life: .6, max: .6, r: 46, col: "#ff6b3c" }); floatText(P.x, P.y - 26, "GRITO DE GUERRA!", "#ff8a5a", true); },
  muralha(P, L){ P.buffs.wall = 4 + .2 * L; P.bm.wall = Math.max(.2, .4 - .01 * (L - 1)); tone(300, .3, "square", .06, 200, 0, .3); },
  salto(P, L){
    const T = targetPoint(150), d = Math.hypot(T.x - P.x, T.y - P.y) || 1, v = norm(T.x - P.x, T.y - P.y), spd = Math.min(d, 150) / .38;
    if(Math.abs(v.x) > .1) P.flip = v.x < 0;
    P.dash = { vx: v.x * spd, vy: v.y * spd, t: .38, T: .38, leap: true, hit: new Set(), land: () => {
      SFX.slam(); G.shake = 7; G.fx.push({ k: "ring", x: P.x, y: P.y, life: .45, max: .45, r: 50, col: "#c8a070" }); burst(P.x, P.y + 4, 30, "#a8824e", 130);
      for(const e of G.enemies){ const dd = dist(e, P); if(dd < 45 + e.r){ const a = Math.atan2(e.y - P.y, e.x - P.x); hitEnemy(e, 2.2 * skMult(L), Math.cos(a), Math.sin(a), 200); stunE(e, .8); } }
    } };
    P.inv = Math.max(P.inv, .45); SFX.whoosh();
  },
  furia(P, L){ P.buffs.fury = 8 + .3 * L; P.bm.fury = 10 + L; SFX.roar(); burst(P.x, P.y, 24, "#ff3030", 90); },
  fenda(P, L){
    const v = aim(120), x0 = P.x, y0 = P.y;
    for(let i = 1; i <= 7; i++) G.timers.push({ t: i * .07, fn: () => {
      const x = x0 + v.x * 18 * i, y = y0 + v.y * 18 * i;
      G.fx.push({ k: "boom", x, y, life: .3, max: .3, r: 18 }); burst(x, y, 10, "#a8824e", 80); noise(.15, .1, 0, "lowpass", 400);
      for(const e of G.enemies) if(dist(e, { x, y }) < 18 + e.r) hitEnemy(e, 1.6 * skMult(L), v.x, v.y, 120);
    } });
    G.shake = 5;
  },
  titas(P, L){
    const T = targetPoint(170);
    G.areas.push({ k: "tele", x: T.x, y: T.y, r: 70, t: .7, T: .7, col: "255,220,120", fn: a => {
      G.fx.push({ k: "bigsword", x: a.x, y: a.y, life: .5, max: .5, r: 70 }); G.fx.push({ k: "boom", x: a.x, y: a.y, life: .5, max: .5, r: 70 });
      SFX.boom(); G.shake = 12; vibrate(80); burst(a.x, a.y, 60, "#ffe066", 200);
      for(const e of G.enemies) if(dist(e, a) < 70 + e.r){ hitEnemy(e, 6 * skMult(L), 0, 0, 0); stunE(e, 1.5); }
    } });
    tone(200, .7, "sawtooth", .06, 600, 0, .5);
  },
  /* ----- Arqueiro ----- */
  rajada(P, L){
    const v = aim(CLASSES.arqueiro.range + 20), base = Math.atan2(v.y, v.x);
    for(let i = -2; i <= 2; i++){ const a = base + i * .17; G.projs.push({ x: P.x, y: P.y - 2, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, r: 3, mult: .65 * skMult(L), own: "p", life: .75, k: "arrow", pierce: true, hitSet: new Set() }); }
    SFX.shoot(); tone(700, .12, "triangle", .05, -300, .04);
  },
  rolamento(P, L){
    let v;
    if(useMouse()){ // rola para onde está andando; parado, rola para longe do cursor
      const mx = (input.r ? 1 : 0) - (input.l ? 1 : 0), my = (input.d ? 1 : 0) - (input.u ? 1 : 0);
      if(mx || my) v = norm(mx, my); else { const m = mouseDir(); v = { x: -m.x, y: -m.y }; }
    } else { const e = nearestEnemy(120); v = e ? norm(P.x - e.x, P.y - e.y) : { x: -P.face.x, y: -P.face.y }; }
    P.dash = { vx: v.x * 330, vy: v.y * 330, t: .22, T: .22, roll: true, hit: new Set() };
    P.inv = Math.max(P.inv, .4); P.buffs.roll = 3; P.bm.roll = .5 + .05 * (L - 1); SFX.whoosh();
  },
  veneno(P, L){
    const v = aim(CLASSES.arqueiro.range + 20), atk = stats().atk;
    G.projs.push({ x: P.x + v.x * 6, y: P.y + v.y * 6 - 2, vx: v.x * 250, vy: v.y * 250, r: 3, mult: 1, own: "p", life: .8, k: "parrow", fx: e => poisonE(e, 4, atk * .35 * skMult(L)) });
    SFX.shoot(); tone(300, .15, "sine", .04, -100);
  },
  armadilha(P, L){ G.areas.push({ k: "trap", x: P.x, y: P.y + 4, r: 18, t: 20, L }); tone(500, .1, "square", .04); tone(800, .1, "square", .04, 0, .1); },
  chuva(P, L){ const T = targetPoint(170); G.areas.push({ k: "rain", x: T.x, y: T.y, r: 50, t: 2.5, tick: 0, mult: .6 * skMult(L) }); SFX.shoot(); },
  carregada(P, L){ P.charging = { t: .5, L }; tone(300, .5, "sawtooth", .04, 900); },
  falcoes(P, L){ for(let i = 0; i < 6; i++) G.minions.push({ k: "falcon", x: P.x + rand(-10, 10), y: P.y - 20, t: 4.5, cd: i * .2, mult: 2 * skMult(L), tg: null }); tone(1400, .4, "sine", .05, -600, 0, .5); },
  /* ----- Mago ----- */
  bola(P, L){
    const v = aim(CLASSES.mago.range + 20);
    G.projs.push({ x: P.x + v.x * 6, y: P.y + v.y * 6 - 3, vx: v.x * 150, vy: v.y * 150, r: 5, mult: 2.2 * skMult(L), own: "p", life: 1, k: "fire", aoe: 36 });
    SFX.fire();
  },
  gelo(P, L){
    const v = aim(CLASSES.mago.range + 20);
    G.projs.push({ x: P.x + v.x * 6, y: P.y + v.y * 6 - 3, vx: v.x * 210, vy: v.y * 210, r: 4, mult: 1.3 * skMult(L), own: "p", life: .9, k: "ice", fx: e => slowE(e, 3) });
    tone(1200, .2, "sine", .06, -700, 0, .4);
  },
  piscar(P){
    let dx = P.face.x, dy = P.face.y, max = 75; if(joy.active && (joy.x || joy.y)){ const n = norm(joy.x, joy.y); dx = n.x; dy = n.y; }
    if(useMouse()){ const m = mouseWorld(), n = norm(m.x - P.x, m.y - P.y); dx = n.x; dy = n.y; max = Math.max(10, Math.min(75, Math.hypot(m.x - P.x, m.y - P.y))); }
    burst(P.x, P.y, 16, "#c9a0ff", 60);
    for(let d = max; d > 5; d -= 5){ const x = P.x + dx * d, y = P.y + dy * d; if(!blocked(x, y, P.r)){ P.x = x; P.y = y; break; } }
    burst(P.x, P.y, 20, "#e6d0ff", 70); P.inv = Math.max(P.inv, .3); tone(900, .15, "sine", .06, 600, 0, .5);
  },
  escudo(P, L){ P.buffs.arcane = 8 + .4 * L; tone(600, .4, "sine", .06, 300, 0, .6); },
  corrente(P, L){
    let cur = nearestEnemy(150); if(!cur){ toast("Nenhum inimigo por perto."); return false; }
    const hit = new Set(), pts = [{ x: P.x, y: P.y - 6 }], max = 5 + Math.floor(L / 3);
    let mult = 1.6 * skMult(L);
    for(let i = 0; i < max && cur; i++){
      hit.add(cur); pts.push({ x: cur.x, y: cur.y - 4 }); hitEnemy(cur, mult, 0, 0, 0); mult *= .85;
      let nx = null, nd = 80; for(const e of G.enemies){ if(hit.has(e) || e.dead) continue; const d = dist(e, cur); if(d < nd){ nd = d; nx = e; } }
      cur = nx;
    }
    G.fx.push({ k: "bolt", pts, life: .25, max: .25 }); noise(.2, .12, 0, "highpass", 2500); tone(1500, .15, "sawtooth", .04, -900);
  },
  nevasca(P, L){ const T = targetPoint(160); G.areas.push({ k: "bliz", x: T.x, y: T.y, r: 55, t: 4, tick: 0, mult: .5 * skMult(L) }); noise(1.2, .08, 0, "highpass", 3000, 1, .5); },
  elemental(P, L){ G.minions = G.minions.filter(m => m.k !== "elem"); G.minions.push({ k: "elem", x: P.x + 14, y: P.y, t: 15 + L, cd: .6, mult: 1 * skMult(L) }); SFX.fire(); burst(P.x + 14, P.y, 20, "#ff9a3c", 80); },
  meteoro(P, L){
    const T = targetPoint(170);
    G.areas.push({ k: "tele", x: T.x, y: T.y, r: 80, t: 1, T: 1, col: "255,120,40", meteor: true, fn: a => {
      G.fx.push({ k: "boom", x: a.x, y: a.y, life: .6, max: .6, r: 80 }); SFX.boom(); SFX.fire(); G.shake = 14; vibrate(100); burst(a.x, a.y, 70, "#ff9a3c", 220);
      for(const e of G.enemies) if(dist(e, a) < 80 + e.r){ const an = Math.atan2(e.y - a.y, e.x - a.x); hitEnemy(e, 7 * skMult(L), Math.cos(an), Math.sin(an), 220); }
    } });
    tone(150, 1, "sawtooth", .05, 400, 0, .5);
  }
};
function norm(x, y){ const d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; }

/* ---------- Atualização (avanços, áreas, invocações, efeitos) ---------- */
function updateSkills(dt){
  const P = G.P;
  for(const id in P.cds) if(P.cds[id] > 0) P.cds[id] -= dt;
  for(const k in P.buffs) if(P.buffs[k] > 0) P.buffs[k] -= dt;
  P.lz = 0;
  if(P.dash){
    const D = P.dash;
    moveEnt(P, D.vx * dt, D.vy * dt); D.t -= dt;
    if(D.leap) P.lz = Math.sin((1 - D.t / D.T) * Math.PI) * 16;
    if(Math.random() < .7) G.parts.push({ x: P.x + rand(-3, 3), y: P.y + 4, vx: 0, vy: 0, life: .3, max: .3, col: D.roll ? "#cde" : "#ffffff", sz: 2 });
    if(D.mult) for(const e of G.enemies){ if(D.hit.has(e) || e.dead || D.leap) continue; if(dist(e, P) < e.r + P.r + 6){ D.hit.add(e); const v = norm(D.vx, D.vy); hitEnemy(e, D.mult, v.x, v.y, 170); stunE(e, D.stun); } }
    if(D.t <= 0){ P.dash = null; P.lz = 0; if(D.land) D.land(); }
  }
  if(P.charging){
    P.charging.t -= dt;
    const a = Math.random() * 6.28; G.parts.push({ x: P.x + Math.cos(a) * 14, y: P.y - 4 + Math.sin(a) * 14, vx: -Math.cos(a) * 28, vy: -Math.sin(a) * 28, life: .45, max: .45, col: "#ffe066", sz: 1.5 });
    if(P.charging.t <= 0){
      const L = P.charging.L, v = aim(CLASSES.arqueiro.range * 1.6); P.charging = null;
      G.projs.push({ x: P.x + v.x * 6, y: P.y + v.y * 6 - 2, vx: v.x * 400, vy: v.y * 400, r: 5, mult: 3.5 * skMult(L), own: "p", life: 1, k: "barrow", pierce: true, hitSet: new Set() });
      noise(.25, .15, 0, "bandpass", 1500); tone(1400, .2, "triangle", .07, -900); G.shake = 3;
    }
  }
  // áreas no chão
  for(const a of G.areas){
    a.t -= dt;
    if(a.k === "tele"){ if(a.t <= 0){ a.fn(a); a.dead = true; } continue; }
    if(a.k === "trap"){
      for(const e of G.enemies) if(!e.dead && dist(e, a) < a.r + e.r){
        a.dead = true; tone(1500, .3, "sine", .06, -1000, 0, .5); noise(.3, .1, 0, "highpass", 3000);
        G.fx.push({ k: "ring", x: a.x, y: a.y, life: .4, max: .4, r: 45, col: "#9ad8ff" }); burst(a.x, a.y, 30, "#cdefff", 110);
        for(const o of G.enemies) if(dist(o, a) < 45 + o.r){ hitEnemy(o, 1 * skMult(a.L), 0, 0, 0); freezeE(o, 2.5 + .1 * a.L); }
        break;
      }
    }
    if(a.k === "rain" || a.k === "bliz"){
      a.tick -= dt;
      if(a.k === "rain" && Math.random() < .8) G.fx.push({ k: "fall", x: a.x + rand(-a.r, a.r) * .8, y: a.y + rand(-a.r, a.r) * .6, life: .2, max: .2 });
      if(a.k === "bliz" && Math.random() < .9) G.parts.push({ x: a.x + rand(-a.r, a.r), y: a.y - a.r * .6 + rand(-10, 10), vx: rand(10, 30), vy: rand(30, 60), life: .8, max: .8, col: "#eaf6ff", sz: 1.5 });
      if(a.tick <= 0){
        a.tick = a.k === "rain" ? .12 : .4;
        const inside = G.enemies.filter(e => !e.dead && dist(e, a) < a.r + e.r);
        if(a.k === "rain"){ if(inside.length){ hitEnemy(pick(inside), a.mult, 0, 0, 20); } if(Math.random() < .3) tone(900, .05, "triangle", .02, -400); }
        else for(const e of inside){ hitEnemy(e, a.mult, 0, 0, 0); slowE(e, 1); }
      }
    }
    if(a.t <= 0) a.dead = true;
  }
  G.areas = G.areas.filter(a => !a.dead);
  // invocações
  for(const m of G.minions){
    m.t -= dt; m.cd -= dt;
    if(m.k === "falcon"){
      if(m.cd > 0){ m.x += (P.x - m.x) * dt * 3; m.y += (P.y - 22 - m.y) * dt * 3; continue; }
      if(!m.tg || m.tg.dead){ const near = G.enemies.filter(e => !e.dead && dist(e, P) < 220); m.tg = near.length ? pick(near) : null; }
      if(!m.tg){ m.x += (P.x - m.x) * dt * 3; m.y += (P.y - 22 - m.y) * dt * 3; continue; }
      const v = norm(m.tg.x - m.x, m.tg.y - 4 - m.y); m.x += v.x * 260 * dt; m.y += v.y * 260 * dt; m.fx = v.x;
      if(dist(m, m.tg) < 8){ hitEnemy(m.tg, m.mult, v.x, v.y, 60); m.cd = .45; m.tg = null; tone(1600, .06, "sine", .03, -600); }
    } else if(m.k === "elem"){
      const tx = P.x + (P.flip ? 16 : -16), ty = P.y - 6 + Math.sin(G.t * 3) * 3; m.x += (tx - m.x) * dt * 4; m.y += (ty - m.y) * dt * 4;
      if(Math.random() < .5) G.parts.push({ x: m.x + rand(-3, 3), y: m.y + rand(-2, 4), vx: rand(-6, 6), vy: rand(-22, -10), life: .4, max: .4, col: Math.random() < .5 ? "#ff9a3c" : "#ffe066", sz: 1.6 });
      if(m.cd <= 0){ const e = nearestEnemyFrom(m, 140); if(e){ m.cd = 1.1; const v = norm(e.x - m.x, e.y - m.y); G.projs.push({ x: m.x, y: m.y, vx: v.x * 170, vy: v.y * 170, r: 4, mult: m.mult, own: "p", life: 1, k: "orb2" }); tone(400, .1, "sine", .03, 200); } }
    }
  }
  G.minions = G.minions.filter(m => m.t > 0);
}
function nearestEnemyFrom(o, range){ let best = null, bd = range; for(const e of G.enemies){ if(e.dead) continue; const d = dist(e, o); if(d < bd){ bd = d; best = e; } } return best; }

/* ---------- Desenho ---------- */
function drawSkillGround(){
  for(const a of G.areas){
    if(a.k === "tele"){ const k = 1 - a.t / a.T; ctx.fillStyle = `rgba(${a.col},${.12 + k * .25})`; ctx.beginPath(); ctx.arc(a.x, a.y, a.r * (.4 + k * .6), 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(${a.col},.9)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.stroke(); }
    else if(a.k === "trap"){ ctx.fillStyle = "rgba(160,220,255,.35)"; ctx.beginPath(); ctx.arc(a.x, a.y, 6 + Math.sin(G.t * 5), 0, 7); ctx.fill(); ctx.strokeStyle = "#cdefff"; ctx.lineWidth = 1; for(let i = 0; i < 6; i++){ const an = i * 1.047; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + Math.cos(an) * 6, a.y + Math.sin(an) * 6); ctx.stroke(); } }
    else if(a.k === "rain"){ ctx.fillStyle = "rgba(255,230,150,.12)"; ctx.beginPath(); ctx.ellipse(a.x, a.y, a.r, a.r * .7, 0, 0, 7); ctx.fill(); }
    else if(a.k === "bliz"){ ctx.fillStyle = "rgba(200,235,255,.22)"; ctx.beginPath(); ctx.ellipse(a.x, a.y, a.r, a.r * .7, 0, 0, 7); ctx.fill(); }
  }
}
function drawSkillAir(){
  const P = G.P;
  for(const m of G.minions){
    if(m.k === "falcon"){ const f = Math.sin(G.t * 20 + m.x) * 3; ctx.strokeStyle = "rgba(170,230,255,.9)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(m.x - 5, m.y - f); ctx.lineTo(m.x, m.y); ctx.lineTo(m.x + 5, m.y - f); ctx.stroke(); }
    else if(m.k === "elem"){ ctx.fillStyle = "rgba(255,140,40,.5)"; ctx.beginPath(); ctx.arc(m.x, m.y, 7 + Math.sin(G.t * 9), 0, 7); ctx.fill(); ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(m.x, m.y, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = "#1a1424"; ctx.fillRect(m.x - 2, m.y - 1, 1, 1); ctx.fillRect(m.x + 1, m.y - 1, 1, 1); }
  }
  for(const a of G.areas) if(a.meteor){ const k = 1 - a.t / a.T, y = a.y - 160 * (1 - k); ctx.fillStyle = "rgba(255,120,40,.6)"; ctx.beginPath(); ctx.arc(a.x + 40 * (1 - k), y, 10, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(a.x + 40 * (1 - k), y, 5, 0, 7); ctx.fill(); }
  const B = P.buffs || {};
  if(B.wall > 0){ ctx.strokeStyle = `rgba(160,200,255,${.5 + Math.sin(G.t * 8) * .2})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(P.x, P.y - 3, 12, 0, 7); ctx.stroke(); }
  if(B.arcane > 0){ ctx.strokeStyle = `rgba(200,150,255,${.45 + Math.sin(G.t * 6) * .2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(P.x, P.y - 3, 13, 0, 7); ctx.stroke(); }
  if((B.war > 0 || B.fury > 0) && Math.random() < .3) G.parts.push({ x: P.x + rand(-5, 5), y: P.y + rand(-8, 4), vx: 0, vy: -16, life: .4, max: .4, col: B.fury > 0 ? "#ff3030" : "#ff9a5a", sz: 1.4 });
}
