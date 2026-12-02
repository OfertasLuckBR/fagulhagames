"use strict";
/* =========================================================
   CENAS DOS CHEFES
   Entrada: faixas de cinema, a câmera viaja até o chefe e aproxima, ele ruge,
            e o nome aparece com um corte de espada na tela.
   Derrota: câmera lenta no chefe, ele pisca e racha em raios de luz, explode em
            clarão branco e aparece "DERROTADO" com o tempo da luta.
   Toque na tela (ou qualquer tecla) para pular.
   ========================================================= */
const BOSS_CARDS = {
  grukk:    { t: "GRUKK", s: "O Líder Goblin", q: "Quer Pedraverde inteira para a tribo dele.", col: "#8fd14f", rgb: "143,209,79" },
  skarn:    { t: "SKARN", s: "O Rei da Toca", q: "Ninguém sai da toca dele com todos os dedos.", col: "#e0a050", rgb: "224,160,80" },
  guardiao: { t: "GUARDIÃO DE ALDOR", s: "A Última Sentinela", q: "Protege a Pedra-Oráculo há cem anos. Não sabe que a guerra acabou.", col: "#7df9ff", rgb: "125,249,255" },
  colosso:  { t: "COLOSSO DE CRISTAL", s: "O Coração da Mina", q: "Os mineiros cavaram fundo demais.", col: "#c9a0ff", rgb: "201,160,255" },
  kharrak:  { t: "KHARRAK", s: "O Besouro de Ferro", q: "Guarda a entrada do Ninho. Nada passa por ele.", col: "#9ad0e0", rgb: "154,208,224" },
  vesper:   { t: "VÉSPER", s: "A Rainha das Teias", q: "Já foi a Tecelã de Valtor.", col: "#dfe8ff", rgb: "223,232,255" },
  arauto:   { t: "IGNAR", s: "O Arauto das Cinzas", q: "Onde ele pisa, nada cresce por cem anos.", col: "#ff9a3c", rgb: "255,154,60" }
};
function bossCard(e){
  const c = BOSS_CARDS[e.type]; if(c) return c;
  const [t, s] = e.d.n.split(","); return { t: t.toUpperCase(), s: (s || "").trim(), q: "", col: "#ffe066", rgb: "255,224,102" };
}
function cineSeen(type){ const st = G.story; st.cineSeen = st.cineSeen || {}; return !!st.cineSeen[type]; }

/* ---------- Início das cenas ---------- */
function startBossIntro(b){
  const seen = cineSeen(b.type);
  G.story.cineSeen[b.type] = true;
  G.cine = { k: "intro", e: b, t: 0, T: seen ? 2.6 : 3.6, card: bossCard(b), zoom: 1, fx: G.P.x, fy: G.P.y, roared: false };
  G.mode = "cine"; input.atk = false; document.body.classList.add("cine");
  SFX.boss(); haptic("warn");
}
function startBossOutro(e, done){
  $("bossbar").classList.add("hidden");
  const fightT = G.boss && G.boss.t0 != null ? G.t - G.boss.t0 : null;
  G.cine = { k: "outro", e, t: 0, T: 3.6, card: bossCard(e), zoom: 1, fx: G.P.x, fy: G.P.y, done, fightT, boomed: false, crack: [] };
  for(let i = 0; i < 9; i++) G.cine.crack.push({ a: Math.random() * 6.283, d: rand(.6, 1), at: .15 + i * .14 });
  G.mode = "cine"; input.atk = false; document.body.classList.add("cine");
  SFX.roar(); G.shake = 8; vibrate(200);
}
function cineSkip(){
  const c = G.cine; if(!c || c.t < .5) return;
  if(c.k === "outro" && !c.boomed) c.t = 1.75; else c.t = Math.max(c.t, c.T - .35);
}
addEventListener("pointerdown", () => { if(G.mode === "cine") cineSkip(); });
addEventListener("keydown", () => { if(G.mode === "cine") cineSkip(); });

/* ---------- Atualização ---------- */
const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
function updateCine(dt){
  const c = G.cine; if(!c) return;
  c.t += dt; updateFx(dt);
  const e = c.e, P = G.P;
  if(c.k === "intro"){
    // câmera: herói → chefe (0 a .7 s), fica no chefe, volta ao herói no fim
    const go = ease(Math.min(1, c.t / .7)), back = ease(Math.max(0, (c.t - (c.T - .6)) / .6));
    const k = go * (1 - back);
    c.fx = P.x + (e.x - P.x) * k; c.fy = P.y + (e.y - 10 - P.y) * k; c.zoom = 1 + .35 * k;
    if(!c.roared && c.t > .75){ c.roared = true; SFX.roar(); G.shake = 9; haptic("heavy"); G.fx.push({ k: "ring", x: e.x, y: e.y, life: .7, max: .7, r: 60, col: c.card.col }); burst(e.x, e.y, 40, c.card.col, 130); }
    if(c.t > .75 && c.t < 2.2 && Math.random() < .5) G.parts.push({ x: e.x + rand(-20, 20), y: e.y + rand(-8, 10), vx: rand(-20, 20), vy: -rand(20, 60), life: .8, max: .8, col: c.card.col, sz: 1.5 });
    if(c.t >= c.T){ G.cine = null; G.mode = "play"; e.t0 = G.t; document.body.classList.remove("cine"); }
    return;
  }
  // derrota
  const k = ease(Math.min(1, c.t / .5)) * (1 - ease(Math.max(0, (c.t - (c.T - .5)) / .5)));
  c.fx = P.x + (e.x - P.x) * k; c.fy = P.y + (e.y - 10 - P.y) * k; c.zoom = 1 + .4 * k;
  if(!c.boomed){
    if(Math.random() < .35){ SFX.hit && SFX.hit(); G.shake = Math.max(G.shake, 3); }
    if(Math.random() < .6) burst(e.x + rand(-12, 12), e.y + rand(-16, 8), 3, c.card.col, 60);
    if(c.t >= 1.7){
      c.boomed = true; SFX.boom(); SFX.boom(); G.shake = 14; vibrate(400);
      burst(e.x, e.y, 120, c.card.col, 220); burst(e.x, e.y, 60, "#ffffff", 180);
      G.fx.push({ k: "ring", x: e.x, y: e.y, life: .9, max: .9, r: 110, col: "#ffffff" });
      G.fx.push({ k: "ring", x: e.x, y: e.y, life: 1.2, max: 1.2, r: 150, col: c.card.col });
      setTimeout(() => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, "triangle", .07, 0, i * .1, .8)); }, 250);
    }
  }
  if(c.t >= c.T){ const done = c.done; G.cine = null; G.mode = "play"; document.body.classList.remove("cine"); if(done) done(); }
}

/* ---------- Desenho no mundo (chefe derrotado rachando) ---------- */
function drawCineWorld(){
  const c = G.cine; if(!c || c.k !== "outro" || c.boomed) return;
  const e = c.e, u = c.t / 1.7;
  // raios de luz saindo das rachaduras
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for(const r of c.crack){ if(c.t < r.at) continue; const a = r.a + c.t * .4, len = (40 + 120 * Math.min(1, (c.t - r.at) * 2)) * r.d, w = 3 + u * 5;
    const g = ctx.createLinearGradient(e.x, e.y - 8, e.x + Math.cos(a) * len, e.y - 8 + Math.sin(a) * len);
    g.addColorStop(0, `rgba(255,255,255,${.8 * u + .2})`); g.addColorStop(1, `rgba(${c.card.rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(e.x, e.y - 8);
    ctx.lineTo(e.x + Math.cos(a - .06) * len, e.y - 8 + Math.sin(a - .06) * len); ctx.lineTo(e.x + Math.cos(a + .06) * len, e.y - 8 + Math.sin(a + .06) * len); ctx.fill(); }
  ctx.restore();
  // o chefe tremendo e piscando
  const sv = { ...e, dead: false, hidden: false, hop: 0, x: e.x + rand(-1.5, 1.5) * (1 + u * 2), flash: Math.floor(c.t * (8 + u * 16)) % 2 ? 1 : 0, invT: 0, st: "stun", cast: null, lp: null };
  ctx.save(); ctx.globalAlpha = 1 - Math.max(0, u - .85) * 4; drawEnemy(sv); ctx.restore();
  const gl = ctx.createRadialGradient(e.x, e.y - 8, 2, e.x, e.y - 8, 30 + u * 40);
  gl.addColorStop(0, `rgba(255,255,255,${.5 * u})`); gl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(e.x, e.y - 8, 30 + u * 40, 0, 7); ctx.fill();
}

/* ---------- Desenho na tela (faixas de cinema e textos) ---------- */
function drawCineScreen(){
  const c = G.cine; if(!c) return;
  const Wd = cv.width, Hd = cv.height, d = DPR, t = c.t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // faixas pretas
  const bar = Hd * .12 * ease(Math.min(1, t / .35)) * (1 - ease(Math.max(0, (t - (c.T - .35)) / .35)));
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, Wd, bar); ctx.fillRect(0, Hd - bar, Wd, bar);
  const card = c.card, fs = Math.min(Wd / 12, Hd / 6.5);
  if(c.k === "intro"){
    const a0 = .85, a1 = c.T - .45; if(t < a0) return;
    const u = Math.min(1, (t - a0) / .35), out = Math.max(0, (t - a1) / .3), alpha = Math.max(0, 1 - out);
    const cy = Hd * .62;
    // corte de espada atravessando a tela
    const sw = ease(Math.min(1, (t - a0) / .25));
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgba(${card.rgb},.85)`; ctx.beginPath(); ctx.moveTo(0, cy + fs * .35); ctx.lineTo(Wd * sw, cy - fs * .15); ctx.lineTo(Wd * sw, cy - fs * .05); ctx.lineTo(0, cy + fs * .45); ctx.fill();
    const g = ctx.createLinearGradient(0, cy - fs, 0, cy + fs * .9); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, cy - fs, Wd, fs * 1.9);
    // nome
    const slide = (1 - ease(u)) * Wd * .2;
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = `900 ${fs}px Georgia, 'Times New Roman', serif`;
    ctx.lineWidth = fs * .09; ctx.strokeStyle = "#0a0610"; ctx.strokeText(card.t, Wd / 2 - slide, cy);
    ctx.shadowColor = card.col; ctx.shadowBlur = fs * .5 * (0.6 + Math.sin(t * 6) * .2);
    ctx.fillStyle = "#fff"; ctx.fillText(card.t, Wd / 2 - slide, cy); ctx.shadowBlur = 0;
    // título
    ctx.font = `italic 700 ${fs * .38}px Georgia, serif`; ctx.fillStyle = card.col;
    ctx.globalAlpha = alpha * ease(Math.min(1, Math.max(0, (t - a0 - .2) / .3)));
    ctx.fillText(`— ${card.s} —`, Wd / 2 + slide * .5, cy + fs * .55);
    if(card.q){ ctx.font = `${fs * .26}px sans-serif`; ctx.fillStyle = "#e8e0f0"; ctx.globalAlpha = alpha * ease(Math.min(1, Math.max(0, (t - a0 - .5) / .4))); ctx.fillText(card.q, Wd / 2, cy + fs * 1.0); }
    ctx.restore();
    return;
  }
  // derrota: clarão e "DERROTADO"
  if(c.boomed){
    const ft = t - 1.7, flash = Math.max(0, 1 - ft / .45);
    if(flash > 0){ ctx.fillStyle = `rgba(255,255,255,${flash * .9})`; ctx.fillRect(0, 0, Wd, Hd); }
    const u = ease(Math.min(1, ft / .35)), alpha = Math.max(0, 1 - Math.max(0, (t - (c.T - .45)) / .35));
    const cy = Hd * .42, sc = 1.4 - .4 * u;
    ctx.save(); ctx.globalAlpha = alpha * u; ctx.textAlign = "center";
    ctx.translate(Wd / 2, cy); ctx.scale(sc, sc);
    ctx.font = `900 ${fs * .55}px Georgia, serif`; ctx.lineWidth = fs * .07; ctx.strokeStyle = "#0a0610";
    ctx.strokeText(card.t, 0, -fs * .45); ctx.fillStyle = card.col; ctx.fillText(card.t, 0, -fs * .45);
    ctx.font = `900 ${fs * 1.05}px Georgia, serif`; ctx.lineWidth = fs * .1;
    ctx.strokeText("DERROTADO", 0, fs * .55); ctx.shadowColor = "#ffcc33"; ctx.shadowBlur = fs * .4;
    const gg = ctx.createLinearGradient(0, -fs * .2, 0, fs * .6); gg.addColorStop(0, "#fff6c0"); gg.addColorStop(1, "#f2b430"); ctx.fillStyle = gg; ctx.fillText("DERROTADO", 0, fs * .55);
    ctx.shadowBlur = 0;
    if(c.fightT != null){ const s = Math.round(c.fightT), m = Math.floor(s / 60); ctx.font = `700 ${fs * .26}px sans-serif`; ctx.fillStyle = "#e8e0f0"; ctx.fillText(`Tempo de luta: ${m ? m + "min " : ""}${s % 60}s · ${diff().ic} ${diff().n}`, 0, fs * 1.05); }
    ctx.restore();
  }
}
