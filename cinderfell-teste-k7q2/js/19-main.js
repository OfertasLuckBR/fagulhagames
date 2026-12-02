"use strict";
/* =========================================================
   LOOP PRINCIPAL
   ========================================================= */
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => { setTimeout(resize, 150); setTimeout(resize, 500); });
applySettings();
AREAS = makeAreas();
window.__AREAS = AREAS;
window.__T = { loadArea, talkTo, openShop, openBag, closePanel, playerAttack, playerSkill, chapterEnd, advanceDialog, gainXp, addItem, save, genItem, giveEquip, unlock: () => unlockSkills(), SK: SKILLS, useSkill, addPet, gainPetXp, activePet, petStats, hurtPet, revivePet, dropEquip, itemName, stats, equipFromInv, refreshHeroSprite, music, openSettings, openPause, SET, get actx(){ return actx; } };
let last = performance.now(), ecoAcc = 0;
function loop(now){
  let raw = (now - last) / 1000; last = now;
  if(SET.eco){ ecoAcc += raw; if(ecoAcc < 1 / 32){ requestAnimationFrame(loop); return; } raw = ecoAcc; ecoAcc = 0; }
  const dt = Math.min(.05, raw); G.t += dt; G.dtR = dt;
  try{
    if(G.scene){ G.scene.dt = dt; G.scene.t += dt; }
    if(G.slowT > 0){ G.slowT -= raw; }
    if(G.mode === "play" && G.slowT > 0) update(dt * .28);
    else if(G.mode === "play"){ if(G.hitStop > 0){ G.hitStop -= raw; update(dt * .12); } else update(dt); }
    else if(G.mode === "dialog"){ updateDialog(dt); updateFx(dt); }
    else if(G.mode === "cine") updateCine(dt);
    if(G.area && !G.scene && ["play", "dialog", "panel", "trans", "cine"].includes(G.mode)){ updateWeather(dt); updateLife(dt); }
    updateAmbience(dt);
    render(); updateHUD(dt);
  }catch(err){ console.error(err); }
  requestAnimationFrame(loop);
}
titleScreen();
requestAnimationFrame(loop);
