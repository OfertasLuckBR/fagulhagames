"use strict";
/* =========================================================
   PET: companheiro que luta, evolui por nível e usa armadura
   ========================================================= */
const PET_TYPES = {
  lobo:   { n: "Lobo", ic: "🐺", spr: ["petwolf", "petwolf1", "petwolf2"], stages: ["Filhote de Lobo", "Lobo Jovem", "Lobo Ancestral"], role: "Ataque corpo a corpo", perk: "Mordidas rápidas e boa velocidade.", base: { hp: 30, atk: 4, def: 1 }, grow: { hp: 8, atk: 1.6, def: .5 }, spd: 88, atk: { k: "melee", cd: .9, range: 12 }, col: "#c8a070", how: "Resgate o filhote preso numa jaula dos goblins na Floresta Sombria." },
  coruja: { n: "Coruja", ic: "🦉", spr: ["owl", "owl", "owl2"], stages: ["Corujinha", "Coruja Sábia", "Coruja Anciã"], role: "Suporte à distância", perk: "Puxa o loot de longe, aumenta a sorte e ilumina lugares escuros.", base: { hp: 20, atk: 2, def: .5 }, grow: { hp: 5, atk: .9, def: .3 }, spd: 96, atk: { k: "shot", cd: 1.4, range: 95 }, col: "#e8d8b8", fly: true, how: "Capítulo 2: solte a corujinha presa nas teias, no leste do Bosque das Teias, e ajude o Davi a cuidar dela." },
  dragao: { n: "Dragão", ic: "🐉", spr: ["dragon", "dragon", "dragon2"], stages: ["Dragãozinho", "Dragão Jovem", "Dragão das Sombras"], role: "Fogo à distância", perk: "Cospe bolas de fogo que explodem em área.", base: { hp: 24, atk: 5, def: .7 }, grow: { hp: 6, atk: 1.8, def: .4 }, spd: 78, atk: { k: "fire", cd: 1.6, range: 105 }, col: "#e74c3c", fly: true, how: "Choque o Ovo de Dragão que o Grukk guarda." },
  golem:  { n: "Golem", ic: "🗿", spr: ["golem", "golem", "golem2"], stages: ["Golem de Pedrinhas", "Golem de Pedra", "Golem Colossal"], role: "Tanque", perk: "Atrai os inimigos para si (provocação) e aguenta muito dano.", base: { hp: 50, atk: 3, def: 2 }, grow: { hp: 14, atk: 1.1, def: .9 }, spd: 62, atk: { k: "slam", cd: 1.4, range: 14 }, col: "#9aa3b0", how: "Em breve: despertado nas Minas de Cristal (Capítulo 3)." }
};
const PET_STAGE_LV = [1, 20, 45];
const PET_MULT = [1, 1.35, 1.8], PET_SCALE = [.75, .95, 1.2];
const petStage = l => l >= 45 ? 2 : l >= 20 ? 1 : 0;
const petXpNeed = l => Math.round(12 * Math.pow(l, 1.25));
const activePet = () => (G.pets && G.petActive >= 0) ? G.pets[G.petActive] || null : null;
function petStats(pd){
  const T = PET_TYPES[pd.type], m = PET_MULT[petStage(pd.lvl)], L = pd.lvl - 1, a = pd.armor ? itemStats(pd.armor) : {};
  return {
    maxHp: Math.round((T.base.hp + T.grow.hp * L) * m + (a.hp || 0)),
    atk: Math.round((T.base.atk + T.grow.atk * L) * m + (a.atk || 0)),
    def: Math.round((T.base.def + T.grow.def * L) * m + (a.def || 0)),
    regen: a.regen || 0, spd: T.spd
  };
}
function addPet(type, silent){
  G.pets = G.pets || [];
  const pd = { type, name: { lobo: "Lobinho", coruja: "Pena", dragao: "Faísca", golem: "Pedrão" }[type], lvl: 1, xp: 0, hp: 1, armor: null, dead: false, reviveT: 0 };
  pd.hp = petStats(pd).maxHp; G.pets.push(pd); G.petActive = G.pets.length - 1;
  spawnPetBody(); if(!silent) showPetCard(pd, true);
  save(); return pd;
}
/* Corpo do pet no mapa (posição, animação) */
function spawnPetBody(){
  const pd = activePet(); G.pet = null; if(!pd || !G.P) return;
  G.pet = { pd, x: G.P.x - 14, y: G.P.y + 6, r: 5, t: 0, cd: 1, flip: false, mv: false, flash: 0, lunge: 0, d: { scale: 1 } };
}
function petAlive(){ return G.pet && !G.pet.pd.dead; }

function gainPetXp(n){
  const pd = activePet(); if(!pd || pd.dead) return;
  const st0 = petStage(pd.lvl); pd.xp += n; let up = false;
  while(pd.xp >= petXpNeed(pd.lvl) && pd.lvl < 100){ pd.xp -= petXpNeed(pd.lvl); pd.lvl++; up = true; }
  if(!up) return;
  pd.hp = petStats(pd).maxHp;
  const p = G.pet; if(p){ floatText(p.x, p.y - 16, `${pd.name} Nv ${pd.lvl}!`, "#7cff9a", true); burst(p.x, p.y, 16, "#7cff9a", 60); }
  tone(784, .12, "triangle", .05); tone(1047, .16, "triangle", .05, 0, .1);
  if(petStage(pd.lvl) > st0){
    const T = PET_TYPES[pd.type];
    if(p){ G.fx.push({ k: "ring", x: p.x, y: p.y, life: .9, max: .9, r: 40, col: "#ffe066" }); burst(p.x, p.y, 50, "#ffe066", 140); }
    SFX.level(); G.shake = 5;
    G.timers.push({ t: .6, fn: () => showPetCard(pd, false, true) });
    toast(`✨ ${pd.name} evoluiu: agora é um ${T.stages[petStage(pd.lvl)]}!`);
  }
}
function petHit(e, dmg, kx = 0, ky = 0){
  if(e.dead || e.invT > 0) return;
  const d = Math.max(1, Math.round(dmg * rand(.9, 1.1) - e.def * .5));
  e.hp -= d; e.flash = .1; e.aggro = true; if(!e.noKb){ e.kx += kx * 50; e.ky += ky * 50; }
  if(e.cast && e.hp > 0) interruptCast(e);
  if(SET.dmg) floatText(e.x, e.y - 12, d, "#9fffb0");
  if(e.d.dummy){ e.hp = e.maxHp; return; }
  if(e.hp <= 0) killEnemy(e);
}
function hurtPet(n, src){
  const p = G.pet; if(!p || p.pd.dead || p.inv > 0) return;
  const s = petStats(p.pd), d = Math.max(1, Math.round(n * rand(.9, 1.1) * defMult(s.def)));
  p.pd.hp -= d; p.flash = .12; p.inv = .5;
  if(SET.dmg) floatText(p.x, p.y - 12, "-" + d, "#ffa0a0");
  if(src){ const a = Math.atan2(p.y - src.y, p.x - src.x); p.x += Math.cos(a) * 4; p.y += Math.sin(a) * 4; }
  if(p.pd.hp <= 0){
    p.pd.hp = 0; p.pd.dead = true; p.pd.reviveT = 60;
    burst(p.x, p.y, 24, "#cccccc", 80); tone(500, .4, "sine", .06, -300);
    toast(`🐾 ${p.pd.name} foi derrotado! Volta em 60s, ou use um Petisco Mágico.`);
  }
}
function revivePet(instant){
  const pd = activePet(); if(!pd) return false;
  if(!pd.dead){ toast(`${pd.name} já está bem!`); return false; }
  pd.dead = false; pd.reviveT = 0; pd.hp = petStats(pd).maxHp;
  spawnPetBody(); const p = G.pet;
  if(p){ burst(p.x, p.y, 30, "#ffe066", 90); G.fx.push({ k: "ring", x: p.x, y: p.y, life: .5, max: .5, r: 24, col: "#ffe066" }); }
  SFX.heal(); if(instant) toast(`🐾 ${pd.name} voltou para a luta!`);
  return true;
}
/* Quem o inimigo persegue: o herói ou o pet (o golem provoca) */
function enemyTarget(e){
  const P = G.P, p = G.pet;
  if(!p || p.pd.dead || e.boss) return P;
  const dp = dist(e, p);
  if(p.pd.type === "golem" && dp < 80) return p;
  return dp < dist(e, P) - 24 ? p : P;
}

function updatePet(dt){
  const pd = activePet();
  if(pd && pd.dead){ pd.reviveT -= dt; if(pd.reviveT <= 0){ revivePet(false); toast(`🐾 ${pd.name} voltou!`); } return; }
  const p = G.pet; if(!p) return;
  const P = G.P, T = PET_TYPES[pd.type], s = petStats(pd);
  p.t += dt; p.cd -= dt; p.flash -= dt; p.inv = (p.inv || 0) - dt; p.lunge = Math.max(0, p.lunge - dt);
  if(pd.hp < s.maxHp) pd.hp = Math.min(s.maxHp, pd.hp + (s.regen + s.maxHp * .015) * dt);
  const dP = dist(p, P);
  if(dP > 260){ p.x = P.x - 12; p.y = P.y + 6; }
  // alvo: inimigo perto do herói
  let tg = null, bd = 120;
  for(const e of G.enemies){ if(e.dead || e.d.dummy && !(G.story && !G.story.tutDone)) continue; const d = dist(e, P); if(d < bd && dist(e, p) < 170){ bd = d; tg = e; } }
  if(dP > 160) tg = null;
  let gx, gy, sp = s.spd;
  if(tg){
    const d = dist(p, tg), ranged = T.atk.k === "shot" || T.atk.k === "fire";
    if(ranged){ if(d > T.atk.range * .8){ gx = tg.x; gy = tg.y; } else if(d < 40){ gx = p.x + (p.x - tg.x); gy = p.y + (p.y - tg.y); } else { gx = p.x; gy = p.y; } }
    else { gx = tg.x; gy = tg.y; }
    p.flip = tg.x < p.x;
    if(p.cd <= 0 && d < (ranged ? T.atk.range : T.atk.range + tg.r + p.r)){
      p.cd = T.atk.cd; p.lunge = .15;
      const v = norm(tg.x - p.x, tg.y - p.y);
      if(T.atk.k === "melee"){ petHit(tg, s.atk, v.x, v.y); tone(300, .06, "square", .03, -100); }
      else if(T.atk.k === "slam"){ G.fx.push({ k: "ring", x: p.x, y: p.y, life: .3, max: .3, r: 22, col: "#c8b8a0" }); noise(.15, .08, 0, "lowpass", 400); for(const e of G.enemies) if(!e.dead && dist(e, p) < 22 + e.r) petHit(e, s.atk, 0, 0); }
      else if(T.atk.k === "shot"){ G.projs.push({ x: p.x, y: p.y - 6, vx: v.x * 220, vy: v.y * 220, r: 3, own: "p", petDmg: s.atk, life: .6, k: "feather" }); tone(1200, .05, "triangle", .02, -400); }
      else { G.projs.push({ x: p.x, y: p.y - 4, vx: v.x * 160, vy: v.y * 160, r: 4, own: "p", petDmg: s.atk, life: .8, k: "pfire", aoe: 16 }); tone(300, .12, "sawtooth", .03, -150); }
    }
  } else {
    const back = P.flip ? 1 : -1; gx = P.x + back * 16; gy = P.y + 6;
    if(dP < 26 && Math.hypot(gx - p.x, gy - p.y) < 12){ gx = p.x; gy = p.y; }
    if(dP > 60) sp *= 1.6;
  }
  const dx = gx - p.x, dy = gy - p.y, dd = Math.hypot(dx, dy);
  p.mv = dd > 2;
  if(p.mv){ const st = Math.min(dd, sp * dt); if(T.fly){ p.x += dx / dd * st; p.y += dy / dd * st; } else moveEnt(p, dx / dd * st, dy / dd * st); if(!tg && Math.abs(dx) > 1) p.flip = dx < 0; }
}

function petFrame(pd){ const T = PET_TYPES[pd.type]; return T.spr[petStage(pd.lvl)]; }
function drawPet(){
  const p = G.pet; if(!p || p.pd.dead) return;
  const pd = p.pd, T = PET_TYPES[pd.type], st = petStage(pd.lvl), sc = PET_SCALE[st], name = petFrame(pd);
  const fly = T.fly ? 8 + Math.sin(p.t * 5) * 2 : 0;
  const PM = T.fly ? null : gaitPose(p, motTrack(p), pd.type === "golem" ? "heavy" : pd.type === "lobo" ? "quad" : "biped", !!p.mv, 80);
  const fr = PM ? PM.fr % 3 : 0;
  const bob = PM ? PM.bob : 0;
  const lunge = p.lunge > 0 ? (p.flip ? -2 : 2) : 0;
  shadow(p.x, p.y + p.r, 4 * sc * (T.fly ? .7 : 1));
  const flipped = pd.type === "lobo" || pd.type === "dragao" ? p.flip : false;
  const pf = petFilter(); if(pf) ctx.filter = pf;
  const prot = PM ? (flipped ? PM.rot : 0) : 0, pbr = PM ? PM.sy : 1 + Math.sin(p.t * 3) * .03, pbx = PM ? (flipped ? PM.sx : 1) : 1;
  drawSpr(name, p.x + lunge, p.y + p.r + 1 + bob - fly, flipped, p.flash > 0, sc * CHAR_K, 1, fr, prot, pbx, pbr);
  if(pf) ctx.filter = "none";
  const an = petArmorSpr(pd); if(an) drawSpr(an, p.x + lunge, p.y + p.r + 1 + bob - fly, flipped, p.flash > 0, sc * CHAR_K, 1, 0, prot, 1, pbr);
  drawPetGear(p, p.y + p.r + 1 + bob - fly, sc, fly);
  if(false && pd.armor){ const R = RAR[pd.armor.r], D = itemDef(pd.armor); ctx.fillStyle = D.col; ctx.fillRect(p.x - 3 * sc, p.y + p.r - 9 * sc - fly + bob, 6 * sc, 2 * sc); if(pd.armor.r >= 2 && Math.random() < .08) G.parts.push({ x: p.x + rand(-4, 4), y: p.y - 4 - fly, vx: 0, vy: -8, life: .5, max: .5, col: R.col, sz: 1 }); }
  const s = petStats(pd);
  if(pd.hp < s.maxHp){ const w = 12, y = p.y + p.r - 16 * sc - fly - 3; ctx.fillStyle = "#1a1424"; ctx.fillRect(p.x - w / 2 - 1, y - 1, w + 2, 4); ctx.fillStyle = "#5fe05f"; ctx.fillRect(p.x - w / 2, y, w * Math.max(0, pd.hp / s.maxHp), 2); }
  if(st === 2 && Math.random() < .1) G.parts.push({ x: p.x + rand(-6, 6), y: p.y - 6 - fly, vx: 0, vy: -10, life: .5, max: .5, col: "#ffe066", sz: 1 });
}

/* ---------- Jaula do filhote na Floresta Sombria ---------- */
function drawCage(){
  const A = G.area; if(!A.cage) return;
  const c = A.cage, x = c.x * TS + 8, y = c.y * TS + 8, open = G.story.petWolf;
  shadow(x, y + 7, 9);
  if(!open) drawSpr("petwolf", x, y + 6, false, false, .65, 1, 0, Math.sin(G.t * 3) * .05);
  ctx.fillStyle = "#3a2210"; ctx.fillRect(x - 9, y - 9, 18, 2); ctx.fillRect(x - 9, y + 6, 18, 2);
  ctx.fillStyle = "#6b4426";
  for(let i = 0; i < 5; i++){ if(open && i === 2) continue; ctx.fillRect(x - 8 + i * 4, y - 8 + (open && i === 3 ? 4 : 0), 1.5, 15 - (open && i === 3 ? 4 : 0)); }
  if(!open){ ctx.fillStyle = "#9aa3b0"; ctx.fillRect(x + 7, y - 1, 3, 3); }
}
function rescueCub(){
  say([["", "Um filhote de lobo está preso numa jaula dos goblins. Ele treme e choraminga baixinho..."], ["", "Você força o cadeado até ele ceder. O filhote sai devagar... e lambe a sua mão!"]], () => {
    G.story.petWolf = true; addPet("lobo");
  });
}

/* ---------- Cartão de pet (novo companheiro ou evolução) ---------- */
function petPortrait(pd, big){ const c = SPR[petFrame(pd)].img; return c.__url || (c.__url = c.toDataURL()); }
function showPetCard(pd, isNew, evolved){
  const T = PET_TYPES[pd.type], st = petStage(pd.lvl), s = petStats(pd);
  G.mode = "panel";
  openPanel("petcard", `<div class="pbox sktut">
    <img class="pet-big" src="${petPortrait(pd)}">
    <div class="muted small">${isNew ? "🐾 NOVO COMPANHEIRO" : "✨ EVOLUÇÃO"}</div>
    <h3>${esc(pd.name)} · ${T.stages[st]}</h3>
    <p>${T.role}. ${T.perk}</p>
    <p class="tip">💡 Ele segue você e ataca sozinho. Ganha experiência junto com você e evolui no <b>nível 20</b> (médio porte) e no <b>nível 45</b> (adulto). Se cair, volta em 60s, ou na hora com um <b>Petisco Mágico</b>.</p>
    <div class="small muted">❤️ ${s.maxHp} · ⚔️ ${s.atk} · 🛡️ ${s.def}${isNew ? "<br>Veja e equipe a armadura dele na mochila, aba 🐾 Pet." : ""}</div>
    <div class="row-btns"><button class="btn" data-act="petcard-ok">${isNew ? "Vamos juntos!" : "Incrível!"}</button></div></div>`);
  SFX.chest();
}
$("panel").addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if(el && el.dataset.act === "petcard-ok") closePanel(); });

/* ---------- Cartão do pet no HUD ---------- */
let petHudKey = "";
function updatePetHud(){
  const pd = activePet(), card = $("petcard");
  if(!pd){ card.classList.add("hidden"); return; }
  card.classList.remove("hidden");
  const s = petStats(pd), key = petFrame(pd);
  if(key !== petHudKey){ $("petImg").src = petPortrait(pd); petHudKey = key; }
  $("petName").textContent = `${pd.name} · Nv ${pd.lvl}`;
  $("petHp").style.width = (pd.dead ? 0 : pd.hp / s.maxHp * 100) + "%";
  card.classList.toggle("dead", pd.dead);
  $("petInfo").textContent = pd.dead ? `volta em ${Math.ceil(pd.reviveT)}s` : "";
  $("petRev").classList.toggle("hidden", !(pd.dead && count("petisco") > 0));
}
