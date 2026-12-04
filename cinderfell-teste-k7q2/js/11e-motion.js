"use strict";
/* =========================================================
   MOVIMENTO NATURAL (v0.29)
   Todo personagem (herói, monstros, moradores, pets) tem um "rastreador" de movimento que mede a
   velocidade de verdade a cada quadro. A partir dela saem:
   - passada em 4 tempos (pé à frente, passagem, outro pé, passagem) com a velocidade da animação
     presa à velocidade real (andar devagar = passos lentos; correr = passos rápidos)
   - corpo inclinado na direção do movimento, mais ainda ao arrancar e para trás ao frear
   - giro ao virar de lado, respiração e piscadas quando parado
   - estilos por bicho: bípede, quadrúpede (galope), aranha (passinhos rápidos), pesado (pisada que
     treme e levanta poeira), besouro (rasteja), slime (pulo com antecipação) e voadores
   - monstros armam o golpe antes de atacar e dão o bote quando acertam
   ========================================================= */
const GAIT = {
  biped:   { stride: 30, bob: 1.3, lean: .07, sway: .035 },
  quad:    { stride: 36, bob: 1.6, lean: .05, pitch: .12 },
  skitter: { stride: 13, bob: .5, lean: .05, jit: .06 },
  heavy:   { stride: 28, bob: .9, lean: .03, sway: .06, stomp: true },
  crawl:   { stride: 18, bob: .3, lean: .02, sway: .03 }
};
const GAIT_FR = [1, 0, 2, 0];
function gaitStyle(e){
  const s = e.d.spr || "";
  if(/^(wolf|boar)/.test(s)) return "quad";
  if(/^spider/.test(s)) return "skitter";
  if(/^beetle/.test(s)) return "crawl";
  if(e.d.heavy || /^(golem|crystal|guardian)/.test(s)) return "heavy";
  return "biped";
}
/* mede a velocidade real (px/s), a aceleração e as viradas */
function motTrack(o){
  const dt = Math.max(1 / 240, Math.min(.05, G.dtR || .016));
  let m = o._mo;
  if(!m || Math.abs(o.x - m.x) + Math.abs(o.y - m.y) > 48){
    m = o._mo = { x: o.x, y: o.y, v: 0, acc: 0, ph: Math.random(), fl: !!o.flip, turn: 0, blink: rand(1.5, 4), bl: 0, q: 0, last: G.t };
    return m;
  }
  if(m.last === G.t && m.dt0) return m;           // já medido neste quadro (o rastro desenha o herói de novo)
  m.last = G.t; m.dt0 = dt;
  const dx = o.x - m.x, dy = o.y - m.y; m.x = o.x; m.y = o.y;
  const sp = Math.min(400, Math.hypot(dx, dy) / dt), pv = m.v;
  m.v += (sp - m.v) * Math.min(1, dt * 14);
  m.acc += ((m.v - pv) / dt - m.acc) * Math.min(1, dt * 9);
  if(!!o.flip !== m.fl){ m.fl = !!o.flip; m.turn = .12; }
  if(m.turn > 0) m.turn -= dt;
  if(m.bl > 0) m.bl -= dt; else if((m.blink -= dt) <= 0){ m.bl = .13; m.blink = rand(2.2, 5.5); }
  return m;
}
/* pose da passada: { fr, bob, rot, sx, sy } */
function gaitPose(o, m, style, moving, ref = 70){
  const C = GAIT[style] || GAIT.biped, t = G.t, P = { fr: 0, bob: 0, rot: 0, sx: 1, sy: 1, step: false };
  const face = m.fl ? -1 : 1, dt = m.dt0 || .016;
  const go = moving && m.v > 6;
  if(go){
    const k = Math.min(1.35, m.v / ref);
    m.ph += dt * Math.max(m.v, ref * .45) / C.stride;
    const q = m.ph % 1, qi = Math.floor(q * 4), s1 = Math.sin(q * Math.PI * 2), a1 = Math.abs(s1);
    P.fr = GAIT_FR[qi];
    if(qi !== m.q && (qi === 0 || qi === 2)) P.step = true;
    m.q = qi;
    if(style === "quad"){ P.rot = s1 * C.pitch * k * face; P.bob = -a1 * C.bob * k; P.sx = 1 + Math.cos(q * Math.PI * 4) * .05 * k; P.sy = 2 - P.sx; }
    else if(style === "skitter"){ P.fr = Math.floor(m.ph * 8) % 2 ? 1 : 2; P.rot = Math.sin(m.ph * Math.PI * 16) * C.jit; P.bob = -Math.abs(Math.sin(m.ph * Math.PI * 8)) * C.bob; }
    else {
      P.bob = -a1 * C.bob * k;
      P.sy = 1 - (1 - a1) * (style === "heavy" ? .09 : .04) * k + a1 * .02 * k;   // apoia o peso no contato e estica na passagem
      P.sx = 2 - P.sy;
      P.rot = s1 * C.sway * k;
    }
    P.rot += face * C.lean * k;                                                 // inclina para a frente na corrida
  } else {
    m.q = -1;
    const br = Math.sin(t * 2.6 + m.ph * 9);
    P.sy = 1 + br * .028; P.sx = 2 - P.sy;                                      // respiração
    if(m.bl > 0) P.fr = 3;
  }
  // arranque e freada: o corpo vai para a frente ao acelerar e para trás ao parar
  const ac = Math.max(-1, Math.min(1, m.acc / 900));
  P.rot += face * ac * .11;
  if(ac < -.35 && style !== "skitter"){ P.sx *= 1 + -ac * .05; P.sy *= 1 - -ac * .04; }
  // virar de lado: o corpo "gira" (fica fino no meio da virada)
  if(m.turn > 0){ const u = 1 - m.turn / .12; P.sx *= .5 + .5 * Math.abs(Math.cos(u * Math.PI)); }
  return P;
}
/* poeira dos passos */
function stepDust(x, y, n, col = "rgba(200,180,140,.7)", spd = 10){
  if(SET.eco) return;
  for(let i = 0; i < n; i++) G.parts.push({ x: x + rand(-3, 3), y: y + rand(-1, 1), vx: rand(-spd, spd), vy: rand(-spd * .8, -2), life: .4, max: .4, col, sz: rand(1.2, 2.2) });
}

/* ---------- herói ---------- */
function heroMotion(P){
  const m = motTrack(P), moving = P.moving && !P.dash && !(P.rollT > 0);
  const g = gaitPose(P, m, "biped", moving, CLASSES[P.cls].spd || 70);
  if(g.step && m.v > 95) stepDust(P.x, P.y + P.r, 2);                         // correndo levanta poeira
  // freada brusca: patina e solta poeira para a frente
  if(m.acc < -700 && m.v > 25 && !(m.skid > 0)){ m.skid = .25; stepDust(P.x + (m.fl ? -3 : 3), P.y + P.r, 4, "rgba(210,190,150,.8)", 16); }
  if(m.skid > 0) m.skid -= m.dt0 || .016;
  return g;
}

/* ---------- monstros ---------- */
function enemyMotion(e){
  const m = motTrack(e), o = { fr: 0, bob: 0, rot: 0, sx: 1, sy: 1, dx: 0, dy: 0 };
  if(e.d.dummy || e.dead) return o;
  const face = e.flip ? -1 : 1, P = G.P;
  if(e.d.fly){
    // voadores inclinam para onde vão
    o.rot = Math.max(-.35, Math.min(.35, (m.v / 120) * face * .5));
    return o;
  }
  if(e.d.slime){
    // pulo do slime: agacha (antecipação), estica no ar, achata ao cair
    const ph = (e.t * 6) % (Math.PI * 2), s = Math.sin(ph);
    if(s > 0){ o.bob = -s * 3.2; o.sy = 1 + s * .2 - Math.max(0, s - .85) * .6; o.sx = 2 - o.sy; }
    else { const k = -s; o.sy = 1 - k * .22; o.sx = 1 + k * .18; }
    o.rot = face * (s > 0 ? .06 : 0);
    return o;
  }
  const style = gaitStyle(e), mv = !!e.mv && !(e.stagT > 0) && !(e.hitT > 0);
  const g = gaitPose(e, m, style, mv, Math.max(30, e.spd || 50));
  Object.assign(o, g);
  if(g.step && style === "heavy"){                                             // pisada pesada: poeira e tremor perto do herói
    stepDust(e.x, e.y + e.r, 4, "rgba(170,160,140,.8)", 14);
    if(P && dist(e, P) < 120) G.shake = Math.max(G.shake, e.boss ? 1.6 : .8);
  } else if(g.step && style === "quad" && m.v > 60) stepDust(e.x - face * 4, e.y + e.r, 1);
  // armando o golpe: recua e encolhe um pouco antes de atacar
  const tg = e.tgt || P;
  if(tg && e.atk > 0 && !e.ranged && !e.boss){
    const d = dist(e, tg), near = d < e.r + (tg.r || 5) + 18;
    if(near && e.atkCd > 0 && e.atkCd < .32){
      const k = 1 - e.atkCd / .32, a = Math.atan2(tg.y - e.y, tg.x - e.x);
      o.dx -= Math.cos(a) * k * 2.2; o.dy -= Math.sin(a) * k * 1.2; o.rot -= face * k * .14; o.sy *= 1 - k * .07; o.sx *= 1 + k * .05;
    }
  }
  // o bote: avança, estica e volta
  if(e.biteT > 0){
    const u = 1 - e.biteT / .28, k = Math.sin(Math.min(1, u * 1.6) * Math.PI) * (u < .62 ? 1 : 0) + (u >= .62 ? (1 - u) * .4 : 0);
    const a = e.biteA != null ? e.biteA : (face > 0 ? 0 : Math.PI);
    o.dx += Math.cos(a) * k * 5; o.dy += Math.sin(a) * k * 2.5; o.rot += face * k * .2; o.sx *= 1 + k * .14; o.sy *= 1 - k * .08;
    e.biteT -= G.dtR || .016;
  }
  return o;
}
/* registra o bote quando o monstro acerta (vale para todos os tipos de ataque corpo a corpo) */
const _hurtPlayerMo = hurtPlayer;
hurtPlayer = function(n, src){
  if(src && src.d && !src.dead && !src.ranged){ src.biteT = .28; src.biteA = Math.atan2(G.P.y - src.y, G.P.x - src.x); }
  return _hurtPlayerMo(n, src);
};

/* ---------- moradores ---------- */
function npcMotion(n){
  const m = motTrack(n);
  return gaitPose(n, m, "biped", !!n.moving, 30);
}

/* ---------- herói mais ágil: um passinho à frente no golpe corpo a corpo, coice no tiro ---------- */
const _playerAttackMo = playerAttack;
playerAttack = function(){
  const P = G.P, t0 = P.lastAtkT;
  _playerAttackMo();
  if(P.lastAtkT === t0 || P.lastAtkT !== G.t || P._eco) return;
  const f = P.face || { x: P.flip ? -1 : 1, y: 0 }, fin = P.atkStep === 2, wt = curWT();
  if(P.cls === "guerreiro"){ const k = (wt === "machado" ? 48 : wt === "lanca" ? 40 : 60) * (fin ? 1.5 : 1); P.kx += f.x * k; P.ky += f.y * k; }
  else if(P.cls === "arqueiro"){ P.kx -= f.x * (wt === "besta" ? 34 : 16); P.ky -= f.y * (wt === "besta" ? 34 : 16); }
  else { P.kx -= f.x * 10; P.ky -= f.y * 10; }
  P.atkFx = { t: .2, fin, wt, ang: Math.atan2(f.y, f.x) };
};
