"use strict";
/* =========================================================
   COMBATE v0.26: tipos de arma, combo de 3 golpes, golpe carregado,
   esquiva com rolamento (com esquiva perfeita) e mão secundária
   (escudo bloqueia, aljava dá flecha extra, grimório dá mana).
   ========================================================= */
/* Cada tipo de arma ataca de um jeito.
   cd = tempo entre golpes (× o da classe), dmg = dano por golpe,
   reach/arc = alcance e abertura do golpe corpo a corpo, spd = velocidade do projétil */
const WT = {
  espada:  { n: "Espada",  cd: 1,    dmg: 1,    reach: 26, arc: 1.25, kb: 110, d: "Equilibrada. O 3º golpe do combo é um corte largo." },
  machado: { n: "Machado", cd: 1.3,  dmg: 1.25, reach: 28, arc: 1.6,  kb: 160, d: "Lento e pesado: acerta mais gente de uma vez e empurra longe. O 3º golpe racha o chão." },
  lanca:   { n: "Lança",   cd: 1.05, dmg: 1,    reach: 42, arc: .5,   kb: 90,  d: "Alcance enorme numa linha reta. O 3º golpe é uma estocada com avanço." },
  arco:    { n: "Arco",    cd: 1,    dmg: 1,    spd: 240, d: "Equilibrado. O 3º disparo atravessa os inimigos." },
  besta:   { n: "Besta",   cd: 1.55, dmg: 1.6,  spd: 340, pierceN: 1, d: "Lenta, mas cada virote é forte e atravessa 1 inimigo. O 3º disparo solta 3 virotes." },
  cajado:  { n: "Cajado",  cd: 1,    dmg: 1.15, spd: 170, d: "Equilibrado. O 3º feitiço explode." },
  varinha: { n: "Varinha", cd: .62,  dmg: .7,   spd: 250, d: "Feitiços rápidos e fracos. O 3º solta uma rajada de 3." },
  orbe:    { n: "Orbe",    cd: 1.4,  dmg: 1.05, spd: 115, boom: 20, boomMult: .7, d: "Esferas lentas que explodem em área. O 3º explode ainda maior." }
};
const WT_DEF = { guerreiro: "espada", arqueiro: "arco", mago: "cajado" };
function curWT(){ const it = G.eq && G.eq.arma, B = it && !it.uq && BASES[it.b]; return (B && B.wt) || WT_DEF[G.P.cls]; }
const COMBO_WIN = .55;   // tempo para emendar o próximo golpe do combo

/* postura e foco que o próximo golpe do herói dá (ver 07f-souls.js) */
let HIT_POST = 4, HIT_FOCUS = 9, HIT_POW = 0;
function meleeHit(v, reach, arc, mult, kb){
  const P = G.P, ang = Math.atan2(v.y, v.x); let n = 0, first = null;
  for(const e of G.enemies){
    if(e.dead) continue;
    const d = dist(e, P); if(d > reach + e.r) continue;
    let da = Math.abs(Math.atan2(e.y - P.y, e.x - P.x) - ang); if(da > Math.PI) da = 2 * Math.PI - da;
    if(da < arc || d < 10){ POST_NEXT = HIT_POST; hitEnemy(e, mult, v.x, v.y, kb); n++; first = first || e; }
  }
  if(n){ focusGain(HIT_FOCUS); impactFx(first.x, first.y - 6, HIT_POW); }
  return n;
}
/* Explosão mágica (orbe, cajado, golpe carregado) */
function magicBlast(x, y, r, mult, col = "#c9a0ff", skip){
  G.fx.push({ k: "ring", x, y, life: .3, max: .3, r: r * 1.1, col });
  burst(x, y, Math.round(r * .8), col, r * 3.2); burst(x, y, 6, "#ffffff", r * 2);
  tone(180, .25, "sawtooth", .04, -90); noise(.2, .08, 0, "lowpass", 900);
  G.shake = Math.max(G.shake, r > 26 ? 4 : 2);
  let hit = 0;
  for(const e of G.enemies){ if(e.dead || e === skip) continue; const d = dist(e, { x, y }); if(d < r + e.r){ const a = Math.atan2(e.y - y, e.x - x); POST_NEXT = r > 30 ? 10 : 3; hitEnemy(e, mult, Math.cos(a), Math.sin(a), 120); hit++; } }
  if(hit){ focusGain(FOCUS.blast); impactFx(x, y, r > 30 ? 3 : 1); }
}
function shoot(v, o){
  const P = G.P, sp = o.spd || 240, a = Math.atan2(v.y, v.x) + (o.da || 0), c = Math.cos(a), s = Math.sin(a);
  const p = { x: P.x + c * 6, y: P.y + s * 6 - 2, vx: c * sp, vy: s * sp, r: o.r || 3, mult: o.mult, own: "p", life: o.life || .8, k: o.k || "arrow" };
  if(o.pierce){ p.pierce = true; p.hitSet = new Set(); }
  if(o.pierceN){ p.pierceN = o.pierceN; p.hitSet = new Set(); }
  if(o.boom){ p.boom = o.boom; p.boomMult = o.boomMult || .6; p.col = o.col; }
  p.post = o.post !== undefined ? o.post : Math.max(2, Math.round(HIT_POST * .75)); p.focus = o.focus !== undefined ? o.focus : HIT_FOCUS;
  G.projs.push(p); return p;
}

/* ---------- Ataque normal com combo ---------- */
function playerAttack(){
  const P = G.P, C = CLASSES[P.cls];
  if(P.atkCd > 0 || playerStunned() || P.chg || P.drinkT > 0) return;
  const s = stats(), wt = curWT(), W = WT[wt] || WT[WT_DEF[P.cls]];
  if(G.t - (P.lastAtkT || -9) > (P.lastCd || 0) + COMBO_WIN) P.combo = 0;
  const step = P.combo || 0, fin = step === 2;
  if(!P._eco && !staSpend(fin ? STA.finisher : STA.atk)) return;
  HIT_POST = fin ? 9 : 4; HIT_FOCUS = fin ? FOCUS.fin : FOCUS.hit; HIT_POW = fin ? 2 : 1;
  P.combo = (step + 1) % 3; P.lastAtkT = G.t; if(fin) P.comboDone = true;
  P.atkCd = C.cd * W.cd * (fin ? 1.3 : 1) / (1 + s.aspd / 100); P.lastCd = P.atkCd; P.atkAnim = .18; P.atkStep = step;
  if(s.eco && !P._eco && Math.random() < .15) G.timers.push({ t: .13, fn: () => { const c = P.atkCd, cb = P.combo; P.atkCd = 0; P.combo = 0; P._eco = true; playerAttack(); P._eco = false; P.atkCd = c; P.combo = cb; floatText(P.x, P.y - 22, "Eco!", "#ffb52e"); } });
  const v = aim(P.cls === "guerreiro" ? 60 : C.range * s.range + 10);
  const M = W.dmg * (fin ? 1.6 : 1);
  if(fin){ G.story.comboN = (G.story.comboN || 0) + 1; if(G.story.comboN <= 3) floatText(P.x, P.y - 26, "Combo!", "#ffe066"); }
  if(P.cls === "guerreiro"){
    const ang = Math.atan2(v.y, v.x), side = step === 1 ? -1 : 1;
    if(wt === "lanca"){
      const R = W.reach + (fin ? 14 : 0);
      if(fin){ P.dash = { vx: v.x * 260, vy: v.y * 260, t: .09, T: .09, hit: new Set() }; }
      G.fx.push({ k: "thrust", x: P.x, y: P.y, ang, life: .14, max: .14, r: R, big: fin });
      tone(fin ? 520 : 680, .08, "triangle", .05, -300); noise(.08, .05, 0, "highpass", 2400);
      meleeHit(v, R, fin ? .4 : W.arc, M, W.kb + (fin ? 60 : 0));
    } else if(wt === "machado"){
      if(fin){
        const cx = P.x + v.x * 16, cy = P.y + v.y * 16;
        G.fx.push({ k: "slash", x: P.x, y: P.y, ang, life: .18, max: .18, r: 22, w: 1.5, side });
        G.timers.push({ t: .06, fn: () => { G.fx.push({ k: "crack", x: cx, y: cy + 2, ang, life: .7, max: .7 }); G.fx.push({ k: "ring", x: cx, y: cy, life: .3, max: .3, r: 30, col: "#d8c8a8" }); burst(cx, cy, 16, "#b8a890", 90); G.shake = Math.max(G.shake, 4); tone(90, .3, "square", .06, -40); noise(.25, .1, 0, "lowpass", 600);
          let hit = 0; for(const e of G.enemies){ if(e.dead) continue; if(dist(e, { x: cx, y: cy }) < 28 + e.r){ const a = Math.atan2(e.y - cy, e.x - cx); POST_NEXT = 11; hitEnemy(e, M, Math.cos(a), Math.sin(a), 190); hit++; } } if(hit){ focusGain(FOCUS.fin); impactFx(cx, cy, 2); } } });
        SFX.swing();
      } else {
        G.fx.push({ k: "slash", x: P.x, y: P.y, ang, life: .2, max: .2, r: 22, w: 1.45, side });
        SFX.swing(); tone(160, .1, "square", .03, -60);
        meleeHit(v, W.reach, W.arc, M, W.kb);
      }
    } else {
      G.fx.push({ k: "slash", x: P.x, y: P.y, ang, life: .16, max: .16, r: fin ? 26 : 20, w: fin ? 1.6 : 1.1, side, big: fin });
      SFX.swing();
      meleeHit(v, W.reach + (fin ? 6 : 0), fin ? 1.75 : W.arc, M, W.kb + (fin ? 60 : 0));
    }
    if(fin) G.hitStop = Math.max(G.hitStop || 0, .04);
  } else if(P.cls === "arqueiro"){
    if(wt === "besta"){
      if(fin) for(const da of [-.14, 0, .14]) shoot(v, { spd: W.spd, mult: M * .7, k: "bolt", pierceN: 1, da });
      else shoot(v, { spd: W.spd, mult: M, k: "bolt", pierceN: W.pierceN });
      tone(240, .1, "square", .05, -120); noise(.1, .07, 0, "bandpass", 1800); G.shake = Math.max(G.shake, 1);
    } else {
      if(fin) shoot(v, { spd: 300, mult: M, k: "barrow", pierce: true, life: .9 });
      else shoot(v, { spd: W.spd, mult: M, k: "arrow", life: .7 * s.range });
      SFX.shoot();
    }
    if(s.multi && Math.random() * 100 < s.multi){ shoot(v, { spd: W.spd || 240, mult: M * .6, k: wt === "besta" ? "bolt" : "arrow", da: rand(-.2, .2) }); floatText(P.x, P.y - 20, "+1", "#bfe8ff"); }
  } else {
    if(wt === "varinha"){
      const n = fin ? 3 : 1;
      for(let i = 0; i < n; i++) G.timers.push({ t: i * .07, fn: () => { const w = aim(C.range * s.range + 10); shoot(w, { spd: W.spd, mult: M * (fin ? .75 : 1), k: "spark", r: 3, life: .7, da: rand(-.05, .05) }); tone(1200 + i * 200, .06, "sine", .04, 400); } });
    } else if(wt === "orbe"){
      shoot(v, { spd: W.spd, mult: M, k: "morb", r: 5, life: 1.2, boom: W.boom + (fin ? 10 : 0), boomMult: W.boomMult * (fin ? 1.3 : 1), col: "#9ad0ff" });
      tone(300, .25, "sine", .05, 200);
    } else {
      const p = shoot(v, { spd: W.spd, mult: M, k: "orb", r: fin ? 6 : 4, life: .85 });
      if(fin){ p.boom = 22; p.boomMult = .6; p.col = "#c9a0ff"; p.big = true; }
      SFX.magic();
    }
  }
}

/* ---------- Golpe carregado: segure o ataque depois do 3º golpe do combo ---------- */
const CHG_FULL = .55;
function heroAttackInput(dt){
  const P = G.P;
  if(P.chg){
    if(G.t - P.chg.last > .25){ P.chg = null; return; }   // voltou de uma pausa ou diálogo: cancela
    P.chg.last = G.t;
    if(!(P.chg.heavy ? input.heavy : input.atk) || P.chg.t >= CHG_FULL + .35){ releaseCharge(); return; }
    P.chg.t += dt;
    if(P.chg.t >= CHG_FULL && !P.chg.ready){
      P.chg.ready = true; tone(880, .15, "triangle", .06, 400); tone(1320, .2, "sine", .04, 0, .06);
      G.fx.push({ k: "ring", x: P.x, y: P.y + 2, life: .3, max: .3, r: 16, col: "#ffe066" });
      if(!G.story.chgTip){ G.story.chgTip = true; toast("💥 Golpe pesado pronto! Solte para disparar. Quanto mais esferas de foco (as bolinhas douradas), mais forte."); }
    }
    const a = Math.random() * 6.28, R = P.chg.ready ? 12 : 16;
    if(Math.random() < .6) G.parts.push({ x: P.x + Math.cos(a) * R, y: P.y - 4 + Math.sin(a) * R * .7, vx: -Math.cos(a) * 22, vy: -Math.sin(a) * 18, life: .35, max: .35, col: P.chg.ready ? "#ffe066" : "#ffffff", sz: 1.3 });
    return;
  }
  if(!input.atk) return;
  if(P.dash || P.charging || findInteract()) return;
  playerAttack();
}
function releaseCharge(){
  const P = G.P, c = P.chg; P.chg = null;
  if(!c || c.t < CHG_FULL){ P.combo = 0; if(!c || !c.heavy) playerAttack(); else { P.atkCd = 0; playerAttack(); } return; }
  const s = stats(), wt = curWT(), C = CLASSES[P.cls], W = WT[wt];
  const orbs = focusOrbs(), HM = heavyMul(orbs);
  staSpend(STA.heavy); P.focus = Math.max(0, P.focus - orbs * FOCUS.orb);
  HIT_POST = 16 + orbs * 14; HIT_FOCUS = 0; HIT_POW = 2 + orbs;
  if(orbs){ floatText(P.x, P.y - 30, ["", "Foco I", "Foco II", "FOCO III!"][orbs], "#ffd27a", true); G.punch = Math.max(G.punch || 0, .04 + orbs * .03); inkSplash(P.x, P.y - 6, 10 + orbs * 8); }
  P.atkCd = C.cd * 1.1; P.lastCd = P.atkCd; P.combo = 0; P.atkAnim = .18; P.chgFx = .35;
  G.hitStop = Math.max(G.hitStop || 0, .05); haptic("medium"); achCount("charged");
  if(typeof cosChgBurst === "function") cosChgBurst(P.x, P.y, 30);
  if(P.cls === "guerreiro"){
    const R = (wt === "lanca" ? 46 : wt === "machado" ? 38 : 34) + orbs * 4, M = (wt === "machado" ? 3.4 : 3) * HM;
    P.castT = .4; P.castId = "giro";
    G.fx.push({ k: "spin", x: P.x, y: P.y, life: .3, max: .3, r: R }); G.fx.push({ k: "ring", x: P.x, y: P.y, life: .35, max: .35, r: R + 4, col: "#ffe066" });
    burst(P.x, P.y, 24, "#ffffff", 120); G.shake = Math.max(G.shake, 4); SFX.swing(); tone(330, .3, "sawtooth", .05, -200);
    let hit = null; for(const e of G.enemies){ if(e.dead) continue; const d = dist(e, P); if(d < R + e.r){ const a = Math.atan2(e.y - P.y, e.x - P.x); POST_NEXT = HIT_POST; hitEnemy(e, M, Math.cos(a), Math.sin(a), 200); hit = hit || e; } }
    if(hit) impactFx(hit.x, hit.y - 6, HIT_POW);
  } else if(P.cls === "arqueiro"){
    const v = aim(C.range * 1.6);
    if(wt === "besta"){ for(const da of [-.22, -.11, 0, .11, .22]) shoot(v, { spd: 360, mult: 1.5 * HM, k: "bolt", pierceN: 2, da, post: Math.round(HIT_POST / 3), focus: 0 }); tone(200, .2, "square", .06, -100); }
    else { shoot(v, { spd: 420, mult: 3.6 * HM, k: "barrow", pierce: true, life: 1, r: 5, post: HIT_POST, focus: 0 }); noise(.25, .15, 0, "bandpass", 1500); tone(1400, .2, "triangle", .07, -900); }
    G.shake = Math.max(G.shake, 3);
  } else {
    const v = aim(C.range * 1.4);
    if(wt === "varinha"){ for(let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2; shoot({ x: Math.cos(a), y: Math.sin(a) }, { spd: 210, mult: 1.2 * HM, k: "spark", r: 3, life: .6, post: Math.round(HIT_POST / 3), focus: 0 }); } tone(1500, .3, "sine", .05, -600); burst(P.x, P.y, 20, "#bfe8ff", 90); }
    else { const p = shoot(v, { spd: wt === "orbe" ? 110 : 150, mult: 1.4 * HM, k: "korb", r: 8, life: 1.3, boom: wt === "orbe" ? 44 : 34, boomMult: (wt === "orbe" ? 2.2 : 1.8) * HM, col: "#e6d0ff", post: HIT_POST, focus: 0 }); tone(120, .5, "sawtooth", .05, 160); }
  }
}

/* ---------- Esquiva (botão 💨 / Shift) ---------- */
const DODGE_CD = .9;
function tryDodge(){
  const P = G.P;
  if(G.mode !== "play" || !P || P.downAt) return;
  if((P.dodgeCd || 0) > 0 || (P.dash && !P.dash.dodge) || P.charging || playerStunned()) return;
  let mx = 0, my = 0;
  if(input.l) mx--; if(input.r) mx++; if(input.u) my--; if(input.d) my++;
  if(joy.active){ mx = joy.x; my = joy.y; }
  let v = Math.hypot(mx, my) > .2 ? norm(mx, my) : null;
  if(!v){ // parado: rola para trás (para longe de quem está mirando)
    const f = useMouse() ? mouseDir() : P.face; v = { x: -f.x, y: -f.y };
  }
  const s = stats();
  staInit(P); if(P.exh || P.sta < STA.minDodge){ staSpend(99); return; }
  staSpend(STA.dodge);
  P.chg = null;
  P.dash = { vx: v.x * 265, vy: v.y * 265, t: .2, T: .2, dodge: true, hit: new Set() };
  if(Math.abs(v.x) > .1) P.flip = v.x < 0;
  P.inv = Math.max(P.inv, .32); P.dodgeT = .32; P.dodgeCd = DODGE_CD * (s.reflexo ? .6 : 1); P.dodgeMax = P.dodgeCd; P.perfDone = false;
  if(s.reflexo){ P.buffs.roll = 1.4; P.bm.roll = .4; }
  P.combo = 0;
  SFX.whoosh(); haptic("tick");
  for(let i = 0; i < 6; i++) G.parts.push({ x: P.x + rand(-4, 4), y: P.y + P.r, vx: -v.x * rand(10, 40) + rand(-8, 8), vy: -v.y * rand(10, 30) - rand(2, 10), life: .4, max: .4, col: "rgba(200,180,150,.75)", sz: 2 });
  G.story.dodges = (G.story.dodges || 0) + 1;
}
/* Esquiva perfeita: um golpe passou enquanto você rolava */
function perfectDodge(){
  const P = G.P, s = stats();
  if(P.perfDone) return; P.perfDone = true;
  P.dodgeCd = 0; P.buffs.roll = 2; P.bm.roll = s.reflexo ? .9 : .5;
  G.slowT = Math.max(G.slowT || 0, .2); focusGain(FOCUS.perfect); P.sta = Math.min(staMax(), P.sta + 15);
  if(G.boss && dist(G.boss, P) < 90) postureAdd(G.boss, 10);
  floatText(P.x, P.y - 26, "Esquiva perfeita!", "#9ad0ff", true);
  G.fx.push({ k: "ring", x: P.x, y: P.y, life: .35, max: .35, r: 22, col: "#9ad0ff" });
  tone(1568, .15, "sine", .05, 0); tone(2093, .25, "sine", .04, 0, .06);
  achCount("perfect");
}
function updateHeroMoves(dt){
  const P = G.P;
  if(P.dodgeCd > 0) P.dodgeCd -= dt;
  if(P.dodgeT > 0) P.dodgeT -= dt;
  if(P.blockT > 0) P.blockT -= dt;
  if(P.chgFx > 0) P.chgFx -= dt;
  const b = PC ? $("hbD") : $("btnDodge");
  if(b){ const p = P.dodgeCd > 0 ? P.dodgeCd / (P.dodgeMax || DODGE_CD) * 360 : 0, q = Math.round(p / 6); if(b._q !== q){ b._q = q; b.querySelector(".cdo").style.setProperty("--p", p + "deg"); } }
}

/* ---------- Visual: armas por tipo, mão secundária, carga e combo ---------- */
function drawOffhand(P, bob, front){
  const it = G.eq && G.eq.mao; if(!it) return;
  const D = itemDef(it), T = Math.min(5, itemTier(it)), K = CHAR_K, f = P.flip ? -1 : 1, t = G.t;
  const vs = typeof vipSkinCols === "function" ? vipSkinCols() : null, col = vs ? vs[0] : D.col, col2 = vs ? vs[1] : D.col2;
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const ol = (x, y, w, h, c) => { px(x - .5, y - .5, w + 1, h + 1, "#1a1424"); px(x, y, w, h, c); };
  const foot = P.y + P.r + 1 + bob - (P.lz || 0);
  ctx.save(); ctx.translate(Math.round(P.x), Math.round(foot)); ctx.scale(f * K, K);
  if(P.cls === "guerreiro" && front){
    // escudo no braço de trás, na frente do corpo; ao bloquear, vai para a frente
    const bl = P.blockT > 0 ? P.blockT / .3 : 0;
    ctx.translate(-5 + bl * 6, -8 - bl * 1); ctx.scale(.72, .72);
    if(T === 1){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill(); ctx.fillStyle = col2; ctx.fillRect(-3, -.4, 6, .8); ctx.fillRect(-.4, -3, .8, 6); ctx.fillStyle = "#c8c8c8"; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); }
    else {
      const w = T >= 3 ? 3.6 : 3.2, h = T >= 3 ? 5 : 4.4;
      const shape = (s) => { ctx.beginPath(); ctx.moveTo(-w - s, -h + 1 - s); ctx.lineTo(w + s, -h + 1 - s); ctx.lineTo(w + s, 0); ctx.quadraticCurveTo(w + s, h * .6, 0, h + s * 1.4); ctx.quadraticCurveTo(-w - s, h * .6, -w - s, 0); ctx.closePath(); };
      ctx.fillStyle = "#1a1424"; shape(.7); ctx.fill(); ctx.fillStyle = T >= 3 ? col2 : col; shape(0); ctx.fill();
      if(T >= 3){ ctx.fillStyle = col; shape(-.9); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-w + .6, -h + 1.4, 1, h);
      if(T === 2){ px(-.4, -h + 1.5, .8, h * 1.6, col2); }
      if(T >= 4){ ctx.fillStyle = T === 5 ? "#ff5a2a" : "#ffffff"; ctx.fillRect(-.5, -h + 2.2, 1, 5); ctx.fillRect(-2, -h + 3.6, 4, 1); }
      if(T === 5){ ctx.fillStyle = "#f2c230"; for(const sx of [-1, 1]){ ctx.beginPath(); ctx.moveTo(sx * w, -h + 1); ctx.lineTo(sx * (w + 1.6), -h - .8); ctx.lineTo(sx * (w - .6), -h + 1); ctx.fill(); } }
    }
    if(bl > 0){ ctx.globalAlpha = bl; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(0, 0, 5.5 + (1 - bl) * 3, -1.2, 1.2); ctx.stroke(); ctx.globalAlpha = 1; }
  } else if(P.cls === "arqueiro" && !front){
    // aljava nas costas, flechas aparecendo acima do ombro
    ctx.translate(-3.2, -11); ctx.rotate(-.5);
    ol(-1.6, -1, 3.2, 8, col);
    px(-1.6, 1.5, 3.2, .8, col2); px(-1.6, 5, 3.2, .8, col2);
    for(let i = 0; i < 3; i++){ px(-1 + i * 1, -3.5 - (i % 2), .6, 2.6, "#8a5a2b"); px(-1.2 + i * 1, -4.2 - (i % 2), 1, 1.2, T >= 4 ? "#b8f070" : i === 1 ? "#e05a4a" : "#f4f4f4"); }
    if(T === 5 && Math.random() < .1) G.parts.push({ x: P.x - f * 4, y: foot - 16, vx: 0, vy: -10, life: .5, max: .5, col: "#dfe8ff", sz: 1 });
  } else if(P.cls === "mago" && front){
    // grimório flutuando ao lado, folheando sozinho
    const fy = Math.sin(t * 2.2) * 1.2, open = .6 + Math.sin(t * 1.3) * .2;
    ctx.translate(-8, -10 + fy); ctx.scale(.75, .75);
    ctx.fillStyle = `rgba(200,170,255,${.18 + T * .03})`; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill();
    ol(-3.4, -2.2, 3.2, 4.4, col); ol(.2, -2.2, 3.2, 4.4, col);
    px(-3, -1.8, 2.8 * open, 3.6, "#efe6cc"); px(.4 + 2.8 * (1 - open), -1.8, 2.8 * open, 3.6, "#efe6cc");
    px(-.2, -2.4, .4, 4.8, col2);
    if(T >= 3){ px(-2.4, -1, 1.6, .4, "#6a4aa0"); px(1, -.4, 1.8, .4, "#6a4aa0"); }
    if(T >= 4 && Math.random() < .2) G.parts.push({ x: P.x - f * 8.5 * K, y: foot - 10 * K + fy, vx: rand(-4, 4), vy: -rand(6, 14), life: .5, max: .5, col: T === 5 ? "#c080ff" : "#ffe066", sz: 1 });
  }
  ctx.restore();
}
/* Anel de carga sob o herói e pontinhos do combo */
function drawChargeUi(P){
  if(P.chg){
    const k = Math.min(1, P.chg.t / CHG_FULL), r = 10;
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(P.x, P.y + P.r, r, r * .38, 0, 0, 7); ctx.stroke();
    const cc = typeof cosChgCol === "function" ? cosChgCol() : null;
    ctx.strokeStyle = P.chg.ready ? (cc || `rgba(255,224,102,${.75 + Math.sin(G.t * 20) * .25})`) : "#ffffff"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(P.x, P.y + P.r, r, r * .38, 0, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke();
  } else if(P.combo && G.t - (P.lastAtkT || -9) < (P.lastCd || 0) + COMBO_WIN){
    for(let i = 0; i < 3; i++){ ctx.fillStyle = i < P.combo ? "#ffe066" : "rgba(255,255,255,.25)"; ctx.fillRect(P.x - 4 + i * 3, P.y + P.r + 3, 2, 2); }
  }
}
