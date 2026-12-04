"use strict";
/* =========================================================
   ANIMAÇÕES E DETALHES VISUAIS (v0.20)
   1) Monstros: acessórios por tipo, elites com o poder visível no corpo, olhos que brilham,
      mortes diferentes por tipo (slime derrete, esqueleto desmonta, golem racha...)
   2) Herói: ataque com o corpo, pose de habilidade, giro, rolamento, rastro da investida,
      tranco ao levar dano, esquiva, pose de vitória e queda ao ser derrotado
   3) Pets: armadura aparece no corpo e o pet reage (coração, sono, cansaço)
   ========================================================= */

/* ---------- Pontos do sprite (olhos, núcleos) ---------- */
const SPR_PTS = {};
function sprPts(name, chars){
  const k = name + chars; if(SPR_PTS[k]) return SPR_PTS[k];
  const s = SPR[name], rows = s && s.rows, out = [];
  if(rows) rows.forEach((r, j) => { for(let i = 0; i < r.length; i++) if(chars.includes(r[i])) out.push([i + .5, j + .5]); });
  return SPR_PTS[k] = out;
}
/* Geometria de um sprite desenhado: converte coordenadas do sprite (0–16) em coordenadas do mundo */
function sprGeo(x, footY, u, flip){
  const top = footY - 16 * u;
  return { u, top, flip, at: (sx, sy) => [x + (flip ? -1 : 1) * (sx - 8) * u, top + sy * u] };
}
const pxw = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

/* ---------- 1) Monstros ---------- */
const GLOW_EYES = { lobo_sombrio: "201,160,255", esqueleto: "255,80,60", golem_pedra: "125,249,255", golem_cristal: "255,255,255", colosso: "125,249,255", guardiao: "255,181,46", lobo_alfa: "255,60,60", grukk: "255,60,60", skarn: "255,181,46" };
function drawEnemyBack(e, G2){
  const t = G.t, u = G2.u;
  if(e.type === "goblin_arq"){ // aljava nas costas
    const [x, y] = G2.at(4, 8.5); pxw(x - 1.6 * u, y - 4 * u, 3.2 * u, 7 * u, "#1a1424"); pxw(x - 1.1 * u, y - 3.5 * u, 2.2 * u, 6 * u, "#8a5a2b");
    for(let i = 0; i < 3; i++){ pxw(x - 1 * u + i * .8 * u, y - 5.5 * u, .5 * u, 2 * u, "#e8e0d0"); pxw(x - 1.2 * u + i * .8 * u, y - 6 * u, .9 * u, .8 * u, "#c0392b"); }
  }
  if(e.elite && e.mods && e.mods.includes("vingativo")){ // espinhos nas costas
    for(let i = 0; i < 3; i++){ const [x, y] = G2.at(4 - i * .3, 6 + i * 2.2); ctx.fillStyle = "#3a0f0f"; ctx.beginPath(); ctx.moveTo(x, y - 1.4 * u); ctx.lineTo(x + (G2.flip ? 3 : -3) * u, y); ctx.lineTo(x, y + 1.4 * u); ctx.fill(); }
  }
  if(e.elite && e.mods && e.mods.includes("veloz") && e.mv){ // rastro de velocidade
    ctx.globalAlpha = .22; drawSpr(e.d.spr, e.x - (e.flip ? -4 : 4), G2.top + 16 * u, e.flip, true, u, .22); ctx.globalAlpha = 1;
  }
}
function drawEnemyGear(e, G2){
  const t = G.t, u = G2.u, mods = e.elite ? e.mods || [] : [];
  // olhos que brilham (sempre nos sombrios; nos outros à noite e em lugares escuros)
  const dark = G.area && (G.area.dark || G.area.indoor || (typeof nightK === "function" && nightK() > .4));
  const eyeCol = mods.includes("vampirico") ? "255,40,40" : GLOW_EYES[e.type];
  if(eyeCol && (dark || e.type === "lobo_sombrio" || mods.includes("vampirico") || e.boss)){
    const ch = e.d.spr.startsWith("golem") || e.d.spr === "crystal" || e.d.spr === "guardian" ? "c" : "e";
    for(const [sx, sy] of sprPts(e.d.spr, ch)){ const [x, y] = G2.at(sx, sy); const a = .5 + Math.sin(t * 5 + x) * .2; ctx.fillStyle = `rgba(${eyeCol},${a * .45})`; ctx.beginPath(); ctx.arc(x, y, 1.8 * u, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(${eyeCol},${Math.min(1, a + .3)})`; ctx.fillRect(x - .5 * u, y - .5 * u, u, u); }
  }
  // por tipo
  switch(e.type){
    case "lobo_sombrio": if(Math.random() < .3) G.parts.push({ x: e.x + rand(-6, 6), y: e.y + rand(-4, 4), vx: rand(-4, 4), vy: -8, life: .8, max: .8, col: "rgba(80,50,120,.6)", sz: 2.4 }); break;
    case "slime_ven": if(Math.random() < .12){ const [x, y] = G2.at(rand(5, 11), 7); G.parts.push({ x, y, vx: 0, vy: -10, life: .6, max: .6, col: "#c9a0ff", sz: 1.2 }); } break;
    case "goblin_bomb": { const [x, y] = G2.at(8, 11.5); for(let i = -1; i <= 1; i++){ ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.arc(x + i * 2.3 * u, y, 1.2 * u, 0, 7); ctx.fill(); } break; }
    case "xama": { // penas e caveirinha no cajado
      const hx = e.x + (e.flip ? -6 : 6) * (e.sc || 1), hy = G2.top + 5 * u;
      pxw(hx - 1.6, hy - 6, 3.2, 2.6, "#e8e0d0"); pxw(hx - 1, hy - 5.2, .8, .8, "#1a1424"); pxw(hx + .3, hy - 5.2, .8, .8, "#1a1424");
      const sw = Math.sin(t * 4) * .6; pxw(hx + 1.6, hy - 4 + sw, 1, 3, "#c0392b"); pxw(hx - 2.6, hy - 4 - sw, 1, 3, "#3f8f3a"); break;
    }
    case "golem_pedra": case "golem_cristal": case "guardiao": case "colosso": { // runas pulsando (mais forte quando a fase muda)
      const k = .35 + Math.sin(t * 3) * .25 + (e.phase >= 2 ? .3 : 0), col = e.type === "guardiao" ? "255,181,46" : e.type === "golem_pedra" ? "125,249,255" : "190,140,255";
      for(const [sx, sy] of [[6, 10], [10, 11], [8, 13]]){ const [x, y] = G2.at(sx, sy); ctx.fillStyle = `rgba(${col},${k})`; ctx.fillRect(x - .5 * u, y - 1.5 * u, u, 3 * u); }
      if(e.type === "golem_cristal" || e.type === "colosso"){ const [x, y] = G2.at(5, 3); ctx.fillStyle = `rgba(150,230,255,${.6 + Math.sin(t * 2) * .2})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1.2 * u, y - 3.2 * u); ctx.lineTo(x + 2.4 * u, y); ctx.fill(); const [x2, y2] = G2.at(10, 2.5); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 + .8 * u, y2 - 2.4 * u); ctx.lineTo(x2 + 1.6 * u, y2); ctx.fill(); }
      break;
    }
    case "grukk": { // machado gigante nas costas
      const [x, y] = G2.at(3.5, 6); ctx.save(); ctx.translate(x, y); ctx.rotate(G2.flip ? .5 : -.5);
      pxw(-.6 * u, -6 * u, 1.2 * u, 10 * u, "#5a3618"); pxw(-3.4 * u, -6.5 * u, 3 * u, 4 * u, "#9aa3b0"); pxw(-3.4 * u, -6.5 * u, .8 * u, 4 * u, "#d8e0ec"); ctx.restore(); break;
    }
  }
  // poderes de elite no corpo
  for(const m of mods){
    if(m === "blindado"){ for(const [sx, sy] of [[6, 9], [10, 9], [8, 11]]){ const [x, y] = G2.at(sx, sy); pxw(x - 1.6 * u, y - 1.1 * u, 3.2 * u, 2.2 * u, "#1a1424"); pxw(x - 1.2 * u, y - .8 * u, 2.4 * u, 1.6 * u, "#9aa3b0"); pxw(x - 1.2 * u, y - .8 * u, 2.4 * u, .5 * u, "#d8e0ec"); } }
    if(m === "incendiario" && Math.random() < .45){ const [x, y] = G2.at(rand(4, 12), rand(4, 12)); G.parts.push({ x, y, vx: rand(-4, 4), vy: -rand(18, 30), life: .5, max: .5, col: pick(["#ff7a2e", "#ffe066", "#ff3030"]), sz: 1.4 }); }
    if(m === "gelido"){ for(const sx of [5, 8, 11]){ const [x, y] = G2.at(sx, 4.5); ctx.fillStyle = "rgba(190,240,255,.9)"; ctx.beginPath(); ctx.moveTo(x - .8 * u, y); ctx.lineTo(x, y - 2.4 * u); ctx.lineTo(x + .8 * u, y); ctx.fill(); } if(Math.random() < .15) G.parts.push({ x: e.x + rand(-6, 6), y: G2.top + rand(2, 10) * u, vx: 0, vy: 10, life: .7, max: .7, col: "#e8faff", sz: 1 }); }
    if(m === "vampirico" && Math.random() < .05){ const [x, y] = G2.at(8, 7); G.parts.push({ x, y, vx: 0, vy: 16, life: .6, max: .6, col: "#a01020", sz: 1.2 }); }
    if(m === "teleportador" && Math.random() < .25) G.parts.push({ x: e.x + rand(-6, 6), y: G2.top + rand(2, 14) * u, vx: rand(-6, 6), vy: rand(-6, 6), life: .4, max: .4, col: "#c9a0ff", sz: 1.2 });
    if(m === "lider"){ const [x, y] = G2.at(8, .5); pxw(x - 2.6 * u, y - 1 * u, 5.2 * u, 1.6 * u, "#1a1424"); pxw(x - 2.2 * u, y - .7 * u, 4.4 * u, 1 * u, "#f2c230"); for(const dx of [-2, 0, 2]) pxw(x + (dx - .4) * u, y - 2 * u, .8 * u, 1.3 * u, "#f2c230"); }
  }
}
/* Mortes diferentes por tipo */
function deathFx(e){
  const d = e.d, x = e.x, y = e.y, sc = e.sc || 1;
  const chunks = (n, col, spd, sz) => { for(let i = 0; i < n; i++){ const a = Math.random() * 6.283, s = rand(spd * .4, spd); G.parts.push({ x, y: y - 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * .6, life: rand(.5, .9), max: .9, col, sz, grav: 260 }); } };
  if(d.slime){ G.fx.push({ k: "puddle", x, y: y + e.r, r: 6 * sc, col: d.col, life: 3, max: 3 }); chunks(8, d.col, 50, 1.6); }
  else if(e.type === "esqueleto" && !e.rebuilt){ chunks(10, "#e8e0d0", 70, 1.6); }
  else if(e.type === "esqueleto"){ chunks(12, "#e8e0d0", 80, 1.8); G.fx.push({ k: "puddle", x, y: y + e.r, r: 5, col: "#c8c0b0", life: 2.5, max: 2.5 }); }
  else if(d.heavy || d.spr === "golemR" || d.spr === "golemC"){ chunks(12, d.col, 80, 2.2); G.fx.push({ k: "puddle", x, y: y + e.r, r: 7 * sc, col: "#5a5448", life: 2.5, max: 2.5 }); }
  else if(e.type === "fogo_fatuo"){ for(let i = 0; i < 16; i++) G.parts.push({ x, y: y - 6, vx: rand(-30, 30), vy: rand(-50, -10), life: .6, max: .6, col: pick(["#8ad8ff", "#ffffff"]), sz: 1.4 }); }
  else if(e.type === "morcego"){ chunks(5, "#3a2a4a", 40, 1.2); }
  else chunks(6, d.col, 55, 1.4);
}

/* ---------- 2) Herói ---------- */
function heroPose(P){
  const t = G.t, o = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, lie: 0 };
  const face = P.flip ? -1 : 1;
  // ataque com o corpo
  if(P.atkAnim > 0){
    // antecipação (recua), golpe rápido (avança e estica) e volta: o corpo inteiro participa
    const u = 1 - P.atkAnim / .18, k = u < .2 ? -u / .2 * .55 : u < .5 ? -.55 + (u - .2) / .3 * 1.55 : 1 - (u - .5) / .5, kp = Math.max(0, k);
    const fin = P.atkStep === 2 ? 1.35 : 1;
    if(P.cls === "guerreiro"){ o.dx += face * k * 2.6 * fin; o.rot += face * k * .22 * fin; o.sx *= 1 + kp * .12; o.sy *= 1 - kp * .09 + Math.max(0, -k) * .06; }
    else if(P.cls === "arqueiro"){ o.dx -= face * kp * 1.4; o.rot -= face * k * .1; o.sy *= 1 - kp * .05; }
    else { o.dy -= kp * 1.8; o.dx += face * k * .8; o.sy *= 1 + kp * .07; o.sx *= 1 - kp * .04; }
  }
  // pose de habilidade
  if(P.castT > 0){
    const k = P.castT / .4, id = P.castId;
    if(id === "giro"){ o.rot += (1 - k) * Math.PI * 2 * face; }
    else if(id === "bola" || id === "meteoro" || id === "nevasca" || id === "corrente"){ o.dx -= face * Math.sin(k * Math.PI) * 1.4; o.rot -= face * Math.sin(k * Math.PI) * .18; }
    else if(id === "grito" || id === "furia"){ o.sy *= 1 + Math.sin(k * Math.PI) * .12; o.sx *= 1 + Math.sin(k * Math.PI) * .08; }
    else o.dy -= Math.sin(k * Math.PI) * 1.5;
    P.castT -= G.dtR || .016;
  }
  // esquiva ativa: corpo inclinado e encolhido na direção do rolamento
  if(P.dash && P.dash.dodge){ const k = Math.sin((1 - P.dash.t / P.dash.T) * Math.PI), dir = Math.sign(P.dash.vx) || face; o.rot += dir * k * .55; o.sy *= 1 - k * .22; o.sx *= 1 + k * .08; o.dy += k * 1.5; }
  // carregando o golpe: agacha e treme um pouco
  if(P.chg){ const k = Math.min(1, P.chg.t / .55); o.sy *= 1 - k * .07; o.sx *= 1 + k * .04; o.dx += (P.chg.ready ? Math.sin(t * 60) * .4 : 0); o.rot -= face * k * .06; }
  // rolamento (habilidade e esquiva)
  if(P.dash && P.dash.roll){ const k = 1 - P.dash.t / P.dash.T; o.rot += k * Math.PI * 2 * face; o.sy *= .85; }
  if(P.rollT > 0){ const k = 1 - P.rollT / .3; o.rot += k * Math.PI * 2 * face; o.sy *= .85; P.rollT -= G.dtR || .016; if(Math.random() < .5) G.parts.push({ x: P.x + rand(-4, 4), y: P.y + P.r, vx: rand(-10, 10), vy: -6, life: .4, max: .4, col: "rgba(200,180,150,.7)", sz: 2 }); }
  // tranco ao levar dano
  if(P.hurtT > 0){ const k = P.hurtT / .25; o.dx -= face * k * 1.6; o.rot -= face * k * .22; P.hurtT -= G.dtR || .016; }
  // pose de vitória
  if(P.winT > 0){ const k = Math.min(1, (1.6 - P.winT) * 4); o.dy -= Math.abs(Math.sin((1.6 - P.winT) * 6)) * 2 * (P.winT > .8 ? 1 : 0); o.sy *= 1 + k * .04; P.winT -= G.dtR || .016; if(Math.random() < .3) G.parts.push({ x: P.x + rand(-8, 8), y: P.y - rand(4, 18), vx: 0, vy: -12, life: .6, max: .6, col: "#ffe066", sz: 1.3 }); }
  // derrotado: cai deitado
  if(P.downAt){ const k = Math.min(1, (performance.now() - P.downAt) / 600); o.rot = face * k * Math.PI / 2; o.dy += k * 3; o.alpha = 1 - k * .3; o.lie = k; }
  return o;
}
/* Rastro da investida e do salto */
function drawDashTrail(P){
  if(!P.dash || P.dash.roll) return;
  if(P.dash.dodge){ // esquiva: rastro azulado (ou o rastro VIP/da época)
    if(typeof cosTrailParts === "function") cosTrailParts(P);
    P.trail = P.trail || []; P.trail.push({ x: P.x, y: P.y, t: G.t }); P.trail = P.trail.filter(p => G.t - p.t < .16);
    for(const p of P.trail){ const a = .4 * (1 - (G.t - p.t) / .16); drawSpr(SPR.hero ? "hero" : CLASSES[P.cls].spr, p.x, p.y + P.r + 1, P.flip, true, CHAR_K, a); } return;
  }
  P.trail = P.trail || []; P.trail.push({ x: P.x, y: P.y, t: G.t });
  P.trail = P.trail.filter(p => G.t - p.t < .18);
  for(const p of P.trail){ const a = .35 * (1 - (G.t - p.t) / .18); drawSpr(SPR.hero ? "hero" : CLASSES[P.cls].spr, p.x, p.y + P.r + 1 - (P.lz || 0), P.flip, true, CHAR_K, a); }
}

/* ---------- 3) Pets ---------- */
/* Armaduras de pet: camadas desenhadas por cima do corpo, no formato de cada bicho.
   Nível 1 = coleira, 2 = barda de couro, 3 = placas de ferro (e capacete), 4 = placas com runas brilhando. */
const PET_ARMOR = {"lobo":[[[10,7,"Aaag"]],[[9,4,"kkkkkk"],[10,3,"kahhhhaAg"],[11,3,"kaaaaaak"],[12,3,"kaaaaaak"],[13,3,"kAgAAgAk"]],[[5,10,"sSs"],[9,4,"kkkkkk"],[10,3,"kshhhhsAg"],[11,3,"kSssssSshs"],[12,3,"kSsSsSssSk"],[13,3,"kAgAAgAk"]]],"dragao":[[[7,9,"Aa"],[8,9,"g"]],[[7,3,"kkk"],[8,2,"kahhak"],[9,2,"kaaaaAk"],[10,3,"kAgAk"],[11,6,"A"]],[[3,10,"sshss"],[7,3,"kkk"],[8,2,"kshhsk"],[9,2,"kSsssSk"],[10,3,"kAgAshs"],[11,7,"sSs"]]],"coruja":[[[8,4,"AaagaaaA"]],[[8,3,"kahhaahak"],[9,2,"kaaaaaaaaak"],[10,2,"kaaagaagaak"],[11,3,"kAAAAAAAk"]],[[1,5,"kssssk"],[2,4,"kshhhhsk"],[8,3,"kshhsshsk"],[9,2,"kSssssssSsk"],[10,2,"kSsAgAAgsSk"],[11,3,"kAAAAAAAk"]]],"golem":[[[10,5,"AaggaA"]],[[6,5,"kahhak"],[7,5,"kaaaak"],[8,5,"kaAAak"],[9,5,"kAggAk"],[10,5,"AaggaA"]],[[0,5,"kkggkk"],[1,5,"kshhsk"],[5,1,"kssk"],[5,11,"kssk"],[6,1,"kSSkkshhskkSSk"],[7,5,"ksAAsk"],[8,5,"kSggSk"],[9,5,"kAggAk"],[10,5,"AaggaA"]]]};
function hexMix(a, b, k){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); }
function petArmorSpr(pd){
  const it = pd.armor; if(!it || !PET_ARMOR[pd.type]) return null;
  const tier = Math.min(3, itemTier(it)), D = itemDef(it), key = `parm_${pd.type}_${tier}_${D.col}_${D.col2 || ""}`;
  if(!SPR[key]){
    const rows = Array.from({ length: 16 }, () => "................".split(""));
    for(const [r, c, str] of PET_ARMOR[pd.type][tier - 1]) for(let i = 0; i < str.length; i++) rows[r][c + i] = str[i];
    SPRDEF[key] = rows.map(r => r.join(""));
    const col = /^#[0-9a-f]{6}$/i.test(D.col) ? D.col : "#8a5a2b", col2 = /^#[0-9a-f]{6}$/i.test(D.col2 || "") ? D.col2 : hexMix(col, "#000000", .4);
    reg(key, key, { k: "#1a1424", a: col, A: col2, h: hexMix(col, "#ffffff", .45), s: "#c8ccd8", S: "#7a8090", g: "#f2c230" });
  }
  return key;
}
function drawPetGear(p, footY, sc, fly){
  const pd = p.pd, it = pd.armor, u = sc * CHAR_K;
  const flipped = pd.type === "lobo" || pd.type === "dragao" ? p.flip : false;
  const G2 = sprGeo(p.x, footY, u, flipped);
  if(it && itemTier(it) >= 4){
    // runas da Barda Rúnica: brilho pulsando e faíscas subindo do corpo
    const [x, y] = G2.at(7, 10.5), k = .35 + Math.sin(G.t * 4) * .25;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(125,249,255,${k * .5})`; ctx.beginPath(); ctx.ellipse(x, y, 5 * u, 2.4 * u, 0, 0, 7); ctx.fill(); ctx.restore();
    if(Math.random() < .12) G.parts.push({ x: x + rand(-4, 4) * u, y: y + rand(-2, 1) * u, vx: 0, vy: -10, life: .6, max: .6, col: "#7df9ff", sz: 1 });
  }
  // reações
  const P = G.P, near = Math.hypot(p.x - P.x, p.y - P.y) < 26, s = petStats(pd);
  const [hx, hy] = G2.at(8, 1);
  if(pd.hp < s.maxHp * .3){ if(Math.random() < .03) G.parts.push({ x: hx + 3, y: hy, vx: 0, vy: 12, life: .5, max: .5, col: "#9ad0ff", sz: 1.3 }); }
  else if(G.idleT > 6 && !p.mv){ const k = (G.t * .8) % 1; ctx.globalAlpha = 1 - k; ctx.fillStyle = "#e8e8ff"; ctx.font = `bold ${4 + k * 2}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("z", hx + 3 + k * 4, hy - k * 6); ctx.globalAlpha = 1; }
  else if(near && !p.mv && !P.moving && Math.random() < .006) G.texts.push({ x: hx, y: hy - 2, txt: "❤", col: "#ff6b8a", life: .9, big: false });
}

/* ---------- Aldeões trabalhando ---------- */
function npcActions(n){
  if(n.hidden || n.moving) return;
  const t = G.t;
  if(n.id === "gorim" && typeof FORGE !== "undefined" && G.area.id === FORGE.area && Math.hypot(n.x - FORGE.ax * TS, n.y - FORGE.ay * TS) < 30){
    if(Math.floor(t * 1.6) !== Math.floor((t - (G.dtR || .016)) * 1.6)){ for(let i = 0; i < 6; i++) G.parts.push({ x: n.x + (n.flip ? -7 : 7), y: n.y - 2, vx: rand(-30, 30), vy: rand(-40, -10), life: .35, max: .35, col: pick(["#ffe066", "#ff9a3c"]), sz: 1 }); if(G.P && Math.hypot(G.P.x - n.x, G.P.y - n.y) < 120) tone(1400, .05, "square", .015, -300); }
  }
  if(n.id === "lia" && Math.random() < .02) G.parts.push({ x: n.x + rand(-5, 5), y: n.y - rand(4, 12), vx: 0, vy: -8, life: .7, max: .7, col: "#7cff9a", sz: 1 });
  if((n.id === "brom" || n.id === "nina") && Math.random() < .01) G.parts.push({ x: n.x + (n.flip ? -6 : 6), y: n.y - 8, vx: 0, vy: -6, life: .9, max: .9, col: "rgba(255,255,255,.5)", sz: 1.5 });
}
