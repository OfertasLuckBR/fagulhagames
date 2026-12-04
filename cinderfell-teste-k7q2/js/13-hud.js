"use strict";
/* =========================================================
   HUD
   ========================================================= */
let hudT = 0, lastAct = "";
function updateHUD(dt){
  hudT -= dt; if(hudT > 0) return; hudT = .08;
  const show = G.P && ["play", "dialog", "panel", "trans"].includes(G.mode);
  $("hud").classList.toggle("hidden", !show);
  $("joy").classList.toggle("hidden", !(show && isTouch));
  document.body.classList.toggle("pc", PC);
  if(!show) return;
  const P = G.P, s = stats(), C = CLASSES[P.cls];
  $("hName").textContent = `${P.name} · ${clsName(P.cls, P.sex)} Nv ${P.lvl}`;
  $("hpFill").style.width = (P.hp / s.maxHp * 100) + "%"; $("hpTxt").textContent = `${Math.ceil(P.hp)}/${s.maxHp}`;
  $("mpFill").style.width = (P.mp / s.maxMp * 100) + "%"; $("mpTxt").textContent = `${Math.floor(P.mp)}/${s.maxMp}`;
  $("xpFill").style.width = (P.xp / xpNeed(P.lvl) * 100) + "%";
  const gl = `💰 ${P.gold}  🔥 ${brasas()}   ✦ XP ${P.xp}/${xpNeed(P.lvl)}`; if($("gold").textContent !== gl) $("gold").textContent = gl;
  const ob = trackedText() || objective(); if($("objective").textContent !== ob) $("objective").textContent = ob;
  const st = P.st || {}, ps = [];
  if(st.psn) ps.push(`<span style="color:#8dff6a">☠️ Veneno ${Math.ceil(st.psn.t)}s</span>`);
  if(st.burn) ps.push(`<span style="color:#ff9a3c">🔥 Queimando ${Math.ceil(st.burn.t)}s</span>`);
  if(st.slow > 0) ps.push(`<span style="color:#9ad8ff">🐌 Lento ${Math.ceil(st.slow)}s</span>`);
  if(st.stun > 0) ps.push(`<span style="color:#ffe066">💫 Tonto</span>`);
  const psh = ps.join(""); if($("pstat").innerHTML !== psh) $("pstat").innerHTML = psh;
  $("hpCount").textContent = count("pocao") + count("pocao_g");
  $("mpCount").textContent = count("eter");
  if(PC){ $("hbQn").textContent = $("hpCount").textContent; $("hbEn").textContent = $("mpCount").textContent; }
  for(let i = 0; i < 4; i++){
    const b = $((PC ? "hb" : "sk") + i), id = P.bar[i], sk = id && SKILL_BY_ID[id], key = id || "";
    if(b.dataset.id !== key){ b.dataset.id = key; b.querySelector(".si").textContent = sk ? sk.ic : "＋"; b.classList.toggle("empty", !sk); b.title = sk ? `${sk.n} (tecla ${i + 1})` : "Vazio: escolha na mochila (aba Habilidades)"; }
    if(sk){ const cost = skCostOf(sk), cd = Math.max(0, P.cds[id] || 0), tot = skCdOf(sk, skLv(id)); b.querySelector("small").textContent = cost; b.classList.toggle("dim", P.mp < cost); b.querySelector(".cdo").style.setProperty("--p", (cd > 0 ? cd / tot * 360 : 0) + "deg"); }
    else { b.querySelector("small").textContent = ""; b.querySelector(".cdo").style.setProperty("--p", "0deg"); }
  }
  $("btnBag").classList.toggle("badge", P.pts > 0 || G.inv.some(e => e.eq && e.eq.nw));
  const it = G.mode === "play" ? findInteract() : null;
  const a = it ? (it.k === "npc" ? "💬" : it.k === "knock" ? "🚪" : it.k === "rune" ? "🔷" : it.k === "board" ? "📌" : it.k === "herb" ? "🌸" : it.k === "lever" ? "⚙️" : it.k === "tablet" ? "📜" : it.k === "braz" ? "🔥" : it.k === "portal" ? "🌀" : it.k === "monument" ? "🗿" : it.k === "oracle" ? "🔮" : it.k === "forgeoff" ? "⚒️" : it.k === "cage" ? "🔓" : it.k === "twdoor" || it.k === "twexit" ? "🌀" : it.k === "twup" ? "⬆️" : it.k === "wobj" ? it.o.w.ic : "🧰") : C.icon;
  if(a !== lastAct){ $("btnAtk").textContent = a; lastAct = a; }
  updatePetHud(); updateMinimap(.08);
  if(G.boss) $("bossFill").style.width = Math.max(0, G.boss.hp / G.boss.maxHp * 100) + "%";
  updateSoulsHud();
}
function objective(){
  const st = G.story;
  const two = towerObjective(); if(two) return two;
  const mo = mainObjective(); if(mo) return mo;
  switch(st.stage){
    case 0: return "📜 Fale com o Mestre Doran na praça da vila";
    case 1: return `📜 Derrote slimes nos Campos do Leste (${st.slimes}/5)`;
    case 2: return G.raid ? `⚔️ Defenda a vila! Goblins restantes: ${raidLeft()}` : st.raid ? "📜 Fale com o Mestre Doran na praça" : "📜 Volte à vila e fale com o Mestre Doran";
    case 3: return "📜 Derrote Grukk no fundo da Floresta Sombria";
    case 4: return recLv(!st.ruins ? "📜 Leve o medalhão ao Mestre Doran, na vila" : st.ruins === 1 ? "📜 Vá às Ruínas de Aldor (norte dos Campos) e chegue à Pedra-Oráculo" : "📜 Toque a Pedra-Oráculo nas Ruínas de Aldor", st.ruins === 1 ? 10 : 0);
    default: return st.ruins === 1 && !st.ruinsDone ? "📜 Epílogo: visite a Pedra-Oráculo nas Ruínas de Aldor" : st.stage >= 6 ? "✅ Capítulo 2 · Parte 1 concluída! Valtor em breve..." : "✅ Capítulo 1 concluído!";
  }
}
