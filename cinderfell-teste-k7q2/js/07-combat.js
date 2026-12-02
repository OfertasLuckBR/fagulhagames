"use strict";
/* =========================================================
   COMBATE
   ========================================================= */
function nearestEnemy(range){ let best = null, bd = range; for(const e of G.enemies){ const d = dist(e, G.P); if(d < bd){ bd = d; best = e; } } return best; }
function aim(range){
  const P = G.P;
  // Computador: mira exatamente para onde está o cursor
  if(useMouse()){ const v = mouseDir(); P.face = v; if(Math.abs(v.x) > .1) P.flip = v.x < 0; return v; }
  const e = nearestEnemy(range);
  if(e){ const d = dist(e, P) || 1; P.face = { x: (e.x - P.x) / d, y: (e.y - P.y) / d }; if(Math.abs(P.face.x) > .1) P.flip = P.face.x < 0; }
  return P.face;
}
function dmgCalc(s, mult, def){ let d = s.atk * mult * s.dmgMult * rand(.88, 1.12) - def * .6; const crit = Math.random() * 100 < s.crit; if(crit) d *= 1 + s.critd / 100; return { d: Math.max(1, Math.round(d)), crit }; }

function hitEnemy(e, mult, kx, ky, kp = 90){
  if(e.dead) return;
  if(e.invT > 0){ floatText(e.x, e.y - 14 * e.sc, "Imune", "#b8c0cc"); return; }
  const s = stats();
  mult *= bestBonus(e.type) * enchMult() * gapOut(e.lv);
  if(G.P.buffs && G.P.buffs.roll > 0){ mult *= 1 + (G.P.bm.roll || .5); G.P.buffs.roll = 0; floatText(G.P.x, G.P.y - 24, "Golpe certeiro!", "#9ad0ff"); }
  const r = dmgCalc(s, mult, e.def);
  if(e.armor) r.d = Math.max(1, Math.round(r.d * (1 - e.armor)));
  if(r.crit && G.P.skills && G.P.skills.olho) gainSkillXp("olho", .25);
  e.hp -= r.d; e.flash = .12; e.aggro = true; e.hitT = .14;
  G.fx.push({ k: "spark", x: e.x - kx * 4, y: e.y - 4 - ky * 2, life: .14, max: .14, a: Math.random() * 3, big: r.crit });
  if(r.crit){ G.hitStop = Math.max(G.hitStop || 0, .06); G.shake = Math.max(G.shake, 2); }
  if(s.steal && G.P.hp < s.maxHp){ G.P.hp = Math.min(s.maxHp, G.P.hp + r.d * s.steal / 100); }
  const kb = e.noKb ? 0 : e.boss ? .12 : 1; e.kx += kx * kp * kb; e.ky += ky * kp * kb;
  if(SET.dmg) floatText(e.x, e.y - 12 * e.sc, r.d, r.crit ? "#ffe066" : "#ffffff", r.crit);
  r.crit ? SFX.crit() : SFX.hit();
  haptic(r.crit ? "light" : "tick");
  burst(e.x, e.y, 4, "#ffffff", 50);
  if(e.d.dummy){ e.hp = e.maxHp; tutEvent("dummy"); return; }
  if(e.cast && e.hp > 0) interruptCast(e);
  if(e.hp > 0) enchOnHit(e);
  if(e.hp > 0 && setOn("arauto", 4) && Math.random() < .3){ burnE(e, 3, s.atk * .18); if(Math.random() < .5) burst(e.x, e.y - 4, 6, "#ff7a2e", 40); }
  if(e.hp <= 0) killEnemy(e);
}

/* playerAttack: ver 07e-moves.js (tipos de arma, combo e golpe carregado) */
function playerSkill(){ useSkill(0); }
function explode(x, y, rad, mult){
  G.fx.push({ k: "boom", x, y, life: .35, max: .35, r: rad });
  burst(x, y, 22, "#ff9a3c", 110); burst(x, y, 10, "#ffe066", 80);
  SFX.fire(); G.shake = Math.max(G.shake, 4);
  for(const e of G.enemies){ const d = dist(e, { x, y }); if(d < rad + e.r){ const a = Math.atan2(e.y - y, e.x - x); hitEnemy(e, mult, Math.cos(a), Math.sin(a), 150); } }
}

function killEnemy(e){
  if(e.d.rebuild && !e.rebuilt && Math.random() < .4){ e.rebuilt = true; e.hp = Math.round(e.maxHp * .5); e.collapse = 2.2; e.cast = null; tone(300, .3, "square", .04, -150); burst(e.x, e.y, 14, "#e8e0d0", 60); return; }
  e.dead = true; const d = e.d;
  if(!e.boss) G.fx.push({ k: "die", spr: d.spr, x: e.x, y: e.y + e.r + 1, flip: e.flip, sc: e.sc || 1, life: .45, max: .45 });
  G.hitStop = Math.max(G.hitStop || 0, e.boss ? .25 : .035);
  burst(e.x, e.y, 16, d.col, 90); SFX.kill(); deathFx(e); if(e.boss){ G.P.winT = 1.6; if(typeof cosWin === "function") cosWin(G.P.x, G.P.y); }
  if(e.boss) vibrate(350); else haptic(e.elite ? "medium" : "light");
  const xf = e.boss ? 1 : xpFactor(e.lv), xp = Math.max(1, Math.round(e.xp * xf * vipXpMult()));
  gainXp(xp); gainPetXp(xp);
  floatText(e.x + 8, e.y - 20, "+" + xp + " XP", xf < .6 ? "#8a8a9a" : xf > 1 ? "#7cff9a" : "#9ad0ff");
  if(xf <= .4 && !G.story.xpTip){ G.story.xpTip = true; G.timers.push({ t: .8, fn: () => toast("Monstros bem mais fracos que você dão pouca XP. Procure áreas do seu nível!") }); }
  const s = stats(), luck = 1 + s.luck / 100, n0 = G.drops.length;
  addDrop(e.x, e.y, "gold", Math.round(randi(d.gold[0], d.gold[1]) * luck * (e.goldK || 1) * vipGoldMult()));
  const D = diff();
  for(const [id, ch] of d.drops) if(Math.random() < Math.min(1, ch * luck * (1 + (D.loot - 1) * .5))) addDrop(e.x, e.y, "item", id);
  if(!e.boss && Math.random() < (d.eqc || 0) * luck * D.loot) dropEquip(e.x, e.y, genItem({ lv: e.lv + randi(-1, 1), boost: D.rar }));
  if(s.autoloot) for(let i = n0; i < G.drops.length; i++) G.drops[i].auto = true;
  const st = G.story;
  if(e.type === "slime" && st.stage === 1 && !st.ms && st.slimes < 5){
    st.slimes++;
    if(st.slimes >= 5){ st.ms = "a1_doran"; toast("Treinamento concluído! Volte e fale com o Mestre Doran."); SFX.item(); questXp(25); save(); }
    else toast(`Slimes derrotados: ${st.slimes}/5`);
  }
  questKill(e); mainKill(e); if(typeof minaKill === "function") minaKill(e);
  achCount("kills"); if(e.elite) achCount("elites"); twKill(e);
  if(e.boss && diff() === DIFFS.pesadelo) achCount("nightmareBoss");
  if(e.boss) achCount("bossAny");
  if(e.boss){ const bk = "boss_" + e.type; if(!G.story[bk]){ G.story[bk] = true; G.timers.push({ t: 2, fn: () => addBrasas(20, `primeira vitória contra ${d.n.split(",")[0]}`) }); } }
  if(e.boss) startBossOutro(e, () => onBossDefeated(e)); else onMobDeath(e);
  if(e.boss) bestKill(e.type);
}
/* XP de missão: um empurrão extra, mas não obrigatório para evoluir */
function questXp(n){ const P = G.P; G.timers.push({ t: .4, fn: () => { floatText(P.x, P.y - 30, "+" + n + " XP (missão)", "#7cff9a", true); gainXp(n); } }); }
function addDrop(x, y, kind, val){ const d = { x: x + rand(-7, 7), y: y + rand(-7, 7), kind, val, t: 0, z: 0, vz: 60 }; G.drops.push(d); return d; }
/* Larga um equipamento com som e brilho de acordo com a raridade */
function dropEquip(x, y, it){
  const d = addDrop(x, y, "eq", it);
  if(it.r === 2) tone(1047, .25, "sine", .06, 0, .05, .5);
  if(it.r === 3){ [784, 988, 1175].forEach((f, i) => tone(f, .35, "triangle", .06, 0, i * .07, .6)); }
  if(it.r === 4){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .4, "triangle", .07, 0, i * .08, .7)); G.shake = Math.max(G.shake, 3); haptic("success"); achCount("legend"); toast(it.uq ? `✨ ${UNIQ[it.uq].n}!` : "♛ Um item LENDÁRIO caiu!"); }
  if(it.r >= 3 || it.uq) rareMoment(x, y, it);
  return d;
}
/* Momento do item raro: câmera lenta, feixe de luz do céu e anel de brilho.
   Épico: só o feixe. Lendário e únicos: feixe maior + câmera lenta. */
function rareMoment(x, y, it){
  const big = it.r >= 4 || !!it.uq, R = RAR[it.r];
  G.rareFx = G.rareFx || [];
  G.rareFx.push({ x, y, t: 0, T: big ? 2.4 : 1.4, big, col: R.beam || "255,255,255" });
  if(big){ G.slowT = Math.max(G.slowT || 0, .9); G.hitStop = 0; setTimeout(() => { tone(1568, .6, "sine", .05, 0, 0, .8); tone(2093, .8, "sine", .03, 0, .12, .9); }, 120); }
}

function gainXp(n){
  const P = G.P; P.xp += n; let up = false;
  while(P.xp >= xpNeed(P.lvl)){ P.xp -= xpNeed(P.lvl); P.lvl++; P.pts = (P.pts || 0) + 3; up = true; }
  if(up) unlockSkills();
  if(up){
    const s = stats(); P.hp = s.maxHp; P.mp = s.maxMp;
    SFX.level(); haptic("success"); G.fx.push({ k: "ring", x: P.x, y: P.y, life: .6, max: .6, r: 30, col: "#ffe066" }); G.fx.push({ k: "pillar", x: P.x, y: P.y, life: 1.2, max: 1.2 });
    burst(P.x, P.y, 30, "#ffe066", 90);
    floatText(P.x, P.y - 24, "NÍVEL " + P.lvl + "!", "#ffe066", true); if(typeof cosWin === "function") cosWin(P.x, P.y);
    toast(`Nível ${P.lvl}! Você ganhou pontos de atributo: abra a mochila 🎒 para distribuir.`);
    if(G.story && G.story.gate && P.lvl >= G.story.gate){ G.story.gate = 0; G.timers.push({ t: 2.6, fn: () => toast("✅ Agora você está forte o bastante: a história pode continuar!") }); }
    save();
  }
}

function hurtPlayer(n, src){
  const P = G.P;
  if(G.mode !== "play") return 0;
  if(P.inv > 0){ if(P.dodgeT > 0) perfectDodge(); return 0; }
  const s = stats();
  if(Math.random() * 100 < s.dodge){ P.inv = .35; P.rollT = .3; floatText(P.x, P.y - 16, "Esquivou!", "#9ad0ff"); tone(900, .08, "sine", .04, 400); return 0; }
  let d = Math.max(1, Math.round(n * rand(.9, 1.1) * defMult(s.def) * s.taken * gapIn(src && (src.lv || (src.src && src.src.lv)))));
  // escudo: chance de bloquear 70% do golpe
  if(s.block && Math.random() * 100 < s.block){ d = Math.max(1, Math.round(d * .3)); P.blockT = .3; floatText(P.x, P.y - 22, "Bloqueou!", "#d8e0ec"); tone(1300, .08, "square", .04, -500); noise(.08, .06, 0, "highpass", 3000); burst(P.x + (P.flip ? -6 : 6), P.y - 6, 6, "#ffffff", 50); achCount("blocks"); }
  if(!G.story.dodgeTip && !(G.story.dodges > 0) && P.lvl >= 2){ G.story.dodgeTip = true; G.timers.push({ t: .6, fn: () => toast(isTouch ? "💨 Dica: toque no botão 💨 para rolar e desviar dos golpes. Rolando na hora certa é uma esquiva perfeita!" : "💨 Dica: aperte Shift para rolar e desviar dos golpes. Rolando na hora certa é uma esquiva perfeita!") }); }
  if(P.buffs && P.buffs.arcane > 0 && P.mp > 0){ const ab = Math.min(Math.round(d * .6), Math.floor(P.mp)); P.mp -= ab; d -= ab; if(ab) floatText(P.x + 8, P.y - 10, "🔮" + ab, "#c9a0ff"); }
  P.hp -= d; P.inv = .7; P.hurtT = .25;
  if(s.thorns && src && src.d && !src.dead && !src.boss){ const r = Math.max(1, Math.round(d * s.thorns * 2)); src.hp -= r; src.flash = .12; floatText(src.x, src.y - 14, r, "#ffb52e"); if(src.hp <= 0) killEnemy(src); }
  else if(s.thorns && src && src.boss){ const r = Math.max(1, Math.round(d * s.thorns)); src.hp -= r; src.flash = .12; if(src.hp <= 0) killEnemy(src); }
  if(SET.dmg) floatText(P.x, P.y - 16, "-" + d, "#ff5a5a");
  SFX.hurt(); G.shake = Math.max(G.shake, 3); haptic(d >= s.maxHp * .2 ? "heavy" : "medium");
  if(src){ const a = Math.atan2(P.y - src.y, P.x - src.x); P.kx = Math.cos(a) * 130; P.ky = Math.sin(a) * 130; }
  if(P.hp <= 0) playerDown();
  return d;
}
function playerDown(){
  const P = G.P, s = stats();
  if(s.revive && !(P.fenixCd > 0)){
    P.hp = Math.round(s.maxHp * s.revive); P.fenixCd = 300; P.inv = 2; clearPStatus();
    G.fx.push({ k: "ring", x: P.x, y: P.y, life: .8, max: .8, r: 40, col: "#ff7a2e" }); burst(P.x, P.y, 50, "#ff9a3c", 140);
    SFX.level(); toast("🔥 Anel da Fênix: você renasceu das cinzas!"); return;
  }
  if(count("pena_fenix") > 0){
    removeItem("pena_fenix", 1); P.hp = Math.round(s.maxHp * .5); P.inv = 2; clearPStatus();
    G.fx.push({ k: "ring", x: P.x, y: P.y, life: .8, max: .8, r: 40, col: "#ff9a3c" }); burst(P.x, P.y, 40, "#ff9a3c", 130);
    SFX.level(); toast(`🪶 Pena da Fênix: você renasceu! (restam ${count("pena_fenix")})`); return;
  }
  P.hp = 0; clearPStatus(); playerDie();
}

function usePotion(kind){
  const P = G.P, s = stats();
  if(kind === "hp"){
    const missing = s.maxHp - P.hp;
    if(missing <= 0 && !(P.st && (P.st.psn || P.st.burn))){ toast("Sua vida já está cheia."); return; }
    let id = null;
    if(count("pocao_g") && (missing >= 80 || !count("pocao"))) id = "pocao_g"; else if(count("pocao")) id = "pocao";
    if(!id){ toast("Você não tem poções de vida!"); SFX.deny(); return; }
    useItem(id);
  } else {
    if(P.mp >= s.maxMp){ toast("Sua mana já está cheia."); return; }
    if(!count("eter")){ toast("Você não tem poções de mana!"); SFX.deny(); return; }
    useItem("eter");
  }
}
function useItem(id){
  const it = ITEMS[id], P = G.P, s = stats();
  if(id === "petisco"){ if(!activePet()){ toast("Você ainda não tem um pet."); return false; } if(!revivePet(true)) return false; removeItem(id); return true; }
  if(id === "ovo_dragao"){ removeItem(id); G.timers.push({ t: .1, fn: () => { toast("🥚 O ovo racha... e um dragãozinho sai bocejando fumaça!"); addPet("dragao"); } }); SFX.fire(); return true; }
  if(id === "esquecimento"){
    const tot = Object.values(P.attr).reduce((a, b) => a + b, 0);
    if(!tot){ toast("Você ainda não distribuiu nenhum ponto."); return false; }
    P.pts += tot; P.attr = { for: 0, vit: 0, res: 0, sab: 0 }; removeItem(id); SFX.magic(); toast(`Seus ${tot} pontos de atributo foram devolvidos.`); return true;
  }
  if(it.heal){ const cured = cureP(); if(cured) floatText(P.x, P.y - 26, "Curado!", "#7cff9a"); if(P.hp >= s.maxHp){ if(cured){ removeItem(id); SFX.heal(); return true; } toast("Sua vida já está cheia."); return false; } P.hp = Math.min(s.maxHp, P.hp + it.heal); floatText(P.x, P.y - 16, "+" + it.heal, "#7cff9a"); burst(P.x, P.y, 12, "#7cff9a", 50); }
  if(it.mana){ if(P.mp >= s.maxMp){ toast("Sua mana já está cheia."); return false; } P.mp = Math.min(s.maxMp, P.mp + it.mana); floatText(P.x, P.y - 16, "+" + it.mana, "#7cc4ff"); burst(P.x, P.y, 12, "#7cc4ff", 50); }
  removeItem(id); SFX.heal(); if(it.heal) tutEvent("potion"); return true;
}
