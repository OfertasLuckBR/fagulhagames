"use strict";
/* =========================================================
   ENTRADA (toque e teclado)
   ========================================================= */
// isTouch e PC são definidos em 17-settings.js (detectUI)
const joyEl = $("joy"), knob = $("joyKnob");
function setKnob(dx, dy){ knob.style.transform = `translate(${dx}px,${dy}px)`; }
/* ---------- Mouse (modo computador) ---------- */
const mouse = { sx: 0, sy: 0, in: false };
function mouseWorld(){ const c = G.cam || { x: 0, y: 0 }; return { x: c.x + mouse.sx / SCALE, y: c.y + mouse.sy / SCALE }; }
function mouseDir(){ const P = G.P, m = mouseWorld(); return norm(m.x - P.x, m.y - P.y); }
function useMouse(){ return PC && mouse.in && G.P; }
cv.addEventListener("pointermove", e => { if(e.pointerType !== "mouse") return; const r = cv.getBoundingClientRect(); mouse.sx = e.clientX - r.left; mouse.sy = e.clientY - r.top; mouse.in = true; });
cv.addEventListener("pointerleave", e => { if(e.pointerType === "mouse") mouse.in = false; });
function interactOnly(){ const it = findInteract(); if(!it) return false; action(); return true; }
cv.addEventListener("pointerdown", e => {
  e.preventDefault(); ac();
  if(G.mode === "dialog"){ advanceDialog(); return; }
  if(G.mode !== "play") return;
  if(PC && e.pointerType === "mouse"){
    const r = cv.getBoundingClientRect(); mouse.sx = e.clientX - r.left; mouse.sy = e.clientY - r.top; mouse.in = true;
    if(e.button === 2){ if(!interactOnly()) heavyDown(); return; }
    if(e.button === 0){ mouse.down = true; input.atk = true; action(); }
    return;
  }
  const joySide = SET.hand === "canhoto" ? e.clientX > W * .45 : e.clientX < W * .55;
  if(joySide && !joy.active){
    joy.active = true; joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
    const half = 62 * UI_SCALE[SET.btn];
    joyEl.style.left = (e.clientX - half) + "px"; joyEl.style.top = (e.clientY - half) + "px"; joyEl.style.bottom = "auto"; joyEl.style.right = "auto"; setKnob(0, 0);
  }
});
window.addEventListener("pointermove", e => {
  if(!joy.active || e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), R = 50 * UI_SCALE[SET.btn];
  if(d > R){ dx = dx / d * R; dy = dy / d * R; }
  joy.x = dx / R; joy.y = dy / R; setKnob(dx, dy);
});
function endJoy(e){ if(joy.active && e.pointerId === joy.id){ joy.active = false; joy.x = joy.y = 0; setKnob(0, 0); joyEl.style.left = ""; joyEl.style.top = ""; joyEl.style.bottom = ""; joyEl.style.right = ""; } }
window.addEventListener("pointerup", e => { endJoy(e); if(e.pointerType === "mouse" && e.button === 0 && mouse.down){ mouse.down = false; input.atk = false; } });
window.addEventListener("pointercancel", endJoy);
$("dialog").addEventListener("pointerdown", e => { e.preventDefault(); const b = e.target.closest("[data-ch]"); if(b){ e.stopPropagation(); pickChoice(+b.dataset.ch); return; } advanceDialog(); });
$("objective").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); ac(); if(G.mode === "play") openJournal(); });

function holdBtn(id, down, up){
  const el = $(id);
  el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); ac(); el.classList.add("on"); down(); });
  const off = () => { el.classList.remove("on"); if(up) up(); };
  el.addEventListener("pointerup", off); el.addEventListener("pointerleave", off); el.addEventListener("pointercancel", off);
}
holdBtn("btnAtk", () => { if(G.mode === "dialog"){ advanceDialog(); return; } if(G.mode !== "play") return; input.atk = true; action(); }, () => input.atk = false);
holdBtn("btnDodge", () => { if(G.mode === "play") tryDodge(); });
holdBtn("btnHeavy", () => heavyDown(), () => heavyUp());
holdBtn("hbR", () => heavyDown(), () => heavyUp());
holdBtn("hbD", () => { if(G.mode === "play") tryDodge(); });
holdBtn("petRev", () => { if(G.mode === "play") useItem("petisco"); });
for(let i = 0; i < 4; i++) holdBtn("sk" + i, () => { if(G.mode === "play") useSkill(i); });
holdBtn("btnHp", () => { if(G.mode === "play") drinkGourd(); });
for(let i = 0; i < 4; i++) holdBtn("hb" + i, () => { if(G.mode === "play") useSkill(i); });
holdBtn("hbQ", () => { if(G.mode === "play") drinkGourd(); });
holdBtn("hbE", () => { if(G.mode === "play") usePotion("mp"); });
holdBtn("btnMp", () => { if(G.mode === "play") usePotion("mp"); });
holdBtn("btnBag", () => { if(G.mode === "play") openBag(); else if(G.mode === "panel") closePanel(); });
holdBtn("btnPause", () => { if(G.mode === "play") openPause(); });
holdBtn("btnVip", () => { if(G.mode === "play") openVip(); });
holdBtn("btnAch", () => { if(G.mode === "play") openAch(); else if(G.mode === "panel" && panelKind === "ach") closePanel(); });
$("minimap").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); ac(); if(G.mode === "play") openMap(); });

const KEYMAP = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", ArrowUp: "u", w: "u", W: "u", ArrowDown: "d", s: "d", S: "d" };
window.addEventListener("keydown", e => {
  if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if(KEYMAP[e.key]){ input[KEYMAP[e.key]] = true; e.preventDefault(); return; }
  const k = e.key.toLowerCase();
  if(G.mode === "dialog" && DLG && DLG.choices && /^[1-4]$/.test(k) && !$("dChoices").classList.contains("hidden")){ pickChoice(+k - 1); return; }
  if(G.mode === "dialog" && (k === " " || k === "enter" || k === "f")){ if(!e.repeat) advanceDialog(); e.preventDefault(); return; }
  if(G.mode === "cut" && (k === " " || k === "enter") && scr.onclick){ scr.onclick({ target: scr }); e.preventDefault(); return; }
  if((G.mode === "panel" || G.mode === "settings") && k === "escape"){ onBack(); return; }
  if(G.mode === "panel" && !panelKind && (k === "i" || k === "b")){ closePanel(); return; }
  if(G.mode === "panel" && ((panelKind === "journal" && k === "j") || (panelKind === "map" && k === "m") || (panelKind === "vip" && k === "v") || (panelKind === "ach" && k === "c"))){ closePanel(); return; }
  if(G.mode === "play" && k === "escape"){ openPause(); return; }
  if(G.mode !== "play") return;
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.key === "Shift" && !e.repeat){ flashEl("hbD"); tryDodge(); return; }
  // Espaço / J / Enter: ataca (ou fala/abre se houver algo perto). F: só interage.
  if((k === " " || k === "enter") && !e.repeat){ input.atk = true; action(); e.preventDefault(); return; }
  if(k === "j"){ openJournal(); return; }
  if(k === "f" && !e.repeat){ interactOnly(); return; }
  // Habilidades: 1 2 3 4 (e K L U O como alternativa)
  const skk = { "1": 0, "2": 1, "3": 2, "4": 3, k: 0, l: 1, u: 2, o: 3 }[k];
  if(skk != null){ if(!e.repeat){ flashBtn(skk); useSkill(skk); } return; }
  const dig = /^Digit([1-4])$/.exec(e.code || ""); if(dig && !e.repeat){ const i = +dig[1] - 1; flashBtn(i); useSkill(i); return; }
  if(k === "q" && !e.repeat){ flashEl("hbQ"); drinkGourd(); return; }
  if(k === "r" && !e.repeat){ flashEl("hbR"); heavyDown(); return; }
  if(k === "e" && !e.repeat){ flashEl("hbE"); usePotion("mp"); return; }
  if(k === "i" || k === "b" || k === "tab"){ e.preventDefault(); openBag(); }
  if(k === "m"){ openMap(); }
  if(k === "v"){ openVip(); }
  if(k === "c"){ openAch(); }
});
window.addEventListener("keyup", e => {
  if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if(KEYMAP[e.key]) input[KEYMAP[e.key]] = false;
  const k = e.key.toLowerCase(); if((k === " " || k === "enter") && !mouse.down) input.atk = false;
  if(k === "r") heavyUp();
});
window.addEventListener("pointerup", e => { if(e.pointerType === "mouse" && e.button === 2) heavyUp(); });
window.addEventListener("blur", () => { for(const k in input) input[k] = false; mouse.down = false; });
function flashEl(id){ const b = $(id); if(!b) return; b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 120); }
function flashBtn(i){ flashEl((PC ? "hb" : "sk") + i); }
document.addEventListener("visibilitychange", () => {
  if(document.hidden){ save(); for(const k in input) input[k] = false; if(G.mode === "play") openPause(); if(actx) actx.suspend(); }
  else if(actx && audioUnlocked) actx.resume();
});
document.addEventListener("contextmenu", e => e.preventDefault());
