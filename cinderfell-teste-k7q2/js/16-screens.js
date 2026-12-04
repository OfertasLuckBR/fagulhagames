"use strict";
/* =========================================================
   TELAS (título, classe, história, derrota)
   ========================================================= */
const scr = $("screen");
function showScreen(html, onClick, cls = ""){ scr.className = cls; scr.innerHTML = html; scr.onclick = onClick || null; }
function hideScreen(){ scr.className = "hidden"; scr.innerHTML = ""; scr.onclick = null; }
function enterPlay(){ hideScreen(); G.scene = null; G.mode = "play"; }
let audioUnlocked = false;

function titleScreen(){
  G.mode = "title"; if(!G.scene || G.scene.k !== "title") G.scene = mkScene("title");
  if(audioUnlocked) music.play("title");
  const cont = hasSave();
  const menu = `<div class="menu">${cont ? `<button class="btn" data-act="continue">▶ Continuar</button><button class="btn alt" data-act="slots">📂 Heróis salvos</button>` : `<button class="btn" data-act="new">✦ Novo Jogo</button><button class="btn alt" data-act="slots">📥 Importar código</button>`}<button class="btn alt" data-act="cloud">☁️ Conta na nuvem</button><button class="btn alt" data-act="settings">⚙️ Configurações</button></div>`;
  showScreen(`<div class="logo"><b><i>CINDER</i>FELL</b><span>⚔ O REINO DE ELDORIA ⚔</span></div><div class="sub">Capítulo 1 — Como Tudo Começou</div>${audioUnlocked ? menu : `<div class="press">TOQUE PARA COMEÇAR</div>`}<div class="ver">v${VERSION}</div>`,
  ev => {
    if(!audioUnlocked){
      audioUnlocked = true; ac(); music.play("title"); SFX.boom(); G.scene.flash = 1; G.scene.nextBolt = 2.5;
      const p = scr.querySelector(".press"); if(p) p.outerHTML = menu; return;
    }
    const el = ev.target.closest("[data-act]"); if(!el) return; SFX.click();
    const act = el.dataset.act;
    if(act === "settings"){ openSettings("title"); return; }
    if(act === "cloud"){ openCloud(); return; }
    if(act === "continue"){ const l = lastSlot(); if(l >= 0) loadGame(l); return; }
    if(act === "slots"){ slotScreen(); return; }
    if(act === "new"){ G.slot = 0; intro(); }
  }, "scene nobars");
}

/* ---------- Heróis salvos (3 espaços) ---------- */
const fmtPlay = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${m}min` : `${m}min`; };
const fmtDate = t => { if(!t) return ""; const d = new Date(t); return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
function slotScreen(){
  G.mode = "title";
  const card = i => {
    const m = slotMeta(i);
    if(!m) return `<div class="slot-card empty"><h3>Espaço ${i + 1}</h3><div class="slot-img">＋</div><p class="muted">Vazio</p><button class="btn" data-act="snew" data-i="${i}">✦ Novo herói</button></div>`;
    const C = CLASSES[m.cls];
    return `<div class="slot-card"><h3>Espaço ${i + 1}</h3><img class="slot-img" src="${SPR[clsSpr(m.cls, m.sex)].img.toDataURL()}">
      <b>${m.name}</b><div>${C.icon} ${clsName(m.cls, m.sex)} · Nível ${m.lvl}</div>
      <div class="muted">📍 ${m.area}${m.stage >= 5 ? " · ✅ Cap. 1" : ""}<br>⏱ ${fmtPlay(m.play)} · 💾 ${fmtDate(m.t)}</div>
      <div class="sbtns"><button class="btn" data-act="sload" data-i="${i}">▶ Jogar</button><button class="btn alt" data-act="sexp" data-i="${i}" title="Código de transferência">📤</button><button class="btn alt" data-act="sdel" data-i="${i}" title="Apagar">🗑️</button></div></div>`;
  };
  showScreen(`<h2 class="stitle">📂 Heróis salvos</h2><div class="slots">${[0, 1, 2].map(card).join("")}</div>
    <div class="row-btns"><button class="btn alt" data-act="simp">📥 Importar código</button><button class="btn alt" data-act="sback">← Voltar</button></div>`,
  ev => {
    const el = ev.target.closest("[data-act]"); if(!el) return; SFX.click();
    const act = el.dataset.act, i = +el.dataset.i;
    if(act === "sback") titleScreen();
    else if(act === "snew"){ G.slot = i; intro(); }
    else if(act === "sload") loadGame(i);
    else if(act === "sexp") exportScreen(i);
    else if(act === "simp") importScreen();
    else if(act === "sdel"){
      const m = slotMeta(i);
      showScreen(`<div class="cut"><p>Apagar <b>${m.name}</b> (${clsName(m.cls, m.sex)} nível ${m.lvl}) do Espaço ${i + 1}?<br><span class="muted">Isso não pode ser desfeito. Se quiser guardar, copie o código de transferência antes.</span></p></div>
        <div class="row-btns"><button class="btn danger" data-act="yes">🗑️ Apagar</button><button class="btn alt" data-act="no">Cancelar</button></div>`,
        e2 => { const b = e2.target.closest("[data-act]"); if(!b) return; SFX.click(); if(b.dataset.act === "yes"){ deleteSlot(i); toast("Herói apagado."); } slotScreen(); }, "scene dimbg nobars");
    }
  }, "scene dimbg nobars");
}
function copyText(ta){
  const done = () => { toast("📋 Código copiado!"); SFX.item(); };
  try{ if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); document.execCommand("copy"); done(); }); return; } }catch(e){}
  ta.select(); try{ document.execCommand("copy"); done(); }catch(e){ toast("Selecione o texto e copie manualmente."); }
}
function exportScreen(i){
  const m = slotMeta(i), code = exportCode(i);
  showScreen(`<h2 class="stitle">📤 Código de transferência</h2>
    <p class="muted" style="max-width:560px;margin:4px 0 8px">Copie este código e guarde num lugar seguro (WhatsApp, e-mail, bloco de notas). Em outro aparelho, abra <b>Heróis salvos → Importar código</b> e cole. Herói: <b>${m.name}</b>, nível ${m.lvl}.</p>
    <textarea id="codeBox" class="codebox" readonly>${code}</textarea>
    <div class="row-btns"><button class="btn" data-act="copy">📋 Copiar código</button><button class="btn alt" data-act="back">← Voltar</button></div>`,
  ev => { const el = ev.target.closest("[data-act]"); if(!el) return; if(el.dataset.act === "copy") copyText($("codeBox")); else { SFX.click(); slotScreen(); } }, "scene dimbg nobars");
}
function importScreen(){
  showScreen(`<h2 class="stitle">📥 Importar herói</h2>
    <p class="muted" style="max-width:560px;margin:4px 0 8px">Cole abaixo o código de transferência (começa com <b>ELD1-</b>).</p>
    <textarea id="codeBox" class="codebox" placeholder="Cole o código aqui..."></textarea>
    <div id="impRes"></div>
    <div class="row-btns"><button class="btn" data-act="check">🔍 Verificar código</button><button class="btn alt" data-act="back">← Voltar</button></div>`,
  ev => {
    const el = ev.target.closest("[data-act]"); if(!el) return; SFX.click();
    const act = el.dataset.act;
    if(act === "back"){ slotScreen(); return; }
    if(act === "check"){
      const s = parseCode($("codeBox").value);
      if(!s){ SFX.deny(); $("impRes").innerHTML = `<p class="down">Código inválido ou incompleto. Confira se copiou tudo, do ELD1- até o final.</p>`; return; }
      const C = CLASSES[s.P.cls];
      $("impRes").innerHTML = `<p>Herói encontrado: <b>${s.P.name}</b> · ${clsName(s.P.cls, s.P.sex)} nível ${s.P.lvl}. Salvar em qual espaço?</p><div class="row-btns">${[0, 1, 2].map(i => { const m = slotMeta(i); return `<button class="btn ${m ? "alt" : ""}" data-act="put" data-i="${i}">Espaço ${i + 1}${m ? ` <small>(substitui ${m.name})</small>` : " (vazio)"}</button>`; }).join("")}</div>`;
      $("impRes").dataset.code = $("codeBox").value;
      return;
    }
    if(act === "put"){
      const s = parseCode($("impRes").dataset.code), i = +el.dataset.i;
      if(s && importToSlot(s, i)){ toast(`✅ ${s.P.name} importado para o Espaço ${i + 1}!`); SFX.chest(); slotScreen(); }
      else toast("Não foi possível importar.");
    }
  }, "scene dimbg nobars");
  $("codeBox").addEventListener("keydown", e => e.stopPropagation());
}
function cutscene(pages, onEnd, opt = {}){
  G.mode = "cut"; let i = -1, timer = null, busy = false, done = false;
  const finish = () => { if(done) return; done = true; clearTimeout(timer); scr.onclick = null; onEnd(); };
  const go = n => {
    if(busy || done) return; clearTimeout(timer);
    if(n >= pages.length){ finish(); return; }
    const p = pages[n], swap = p.scene && (!G.scene || G.scene.k !== p.scene);
    const show = () => {
      i = n; busy = false;
      if(swap) G.scene = mkScene(p.scene);
      scr.className = "scene " + (p.title ? "" : "story");
      scr.innerHTML = `${opt.skip ? `<button class="skip" data-skip="1">Pular ⏭</button>` : ""}<div class="cut ${p.title ? "title" : ""}">${p.title ? `<h1>${p.title}</h1>` : ""}<p>${fmt(p.t || "")}</p></div><div class="tap">Toque para continuar ▶</div>`;
      if(p.sfx) SFX[p.sfx]();
      timer = setTimeout(() => go(i + 1), (p.dur || 4.5 + (p.t || "").length * .045) * 1000);
    };
    if(swap && i >= 0){ busy = true; $("fade").style.opacity = 1; setTimeout(() => { show(); $("fade").style.opacity = 0; }, 280); }
    else show();
  };
  scr.onclick = ev => {
    if(ev.target && ev.target.closest && ev.target.closest("[data-skip]")){ SFX.click(); finish(); return; }
    if(busy) return; SFX.page(); go(i + 1);
  };
  go(0);
}
function intro(){
  music.play("title");
  cutscene([
    { scene: "reino", t: "Há cem anos, o reino de Eldoria vive em paz." },
    { scene: "trevas", t: "Mas nas Terras Cinzentas do norte, um antigo mal desperta: <b style='color:#ff8a7a'>Malgrath, o Senhor das Sombras</b>.", sfx: "roar" },
    { scene: "ataque", t: "Seus monstros começam a atacar estradas e aldeias, espalhando medo por todo o reino." },
    { scene: "heroi", t: "Na pequena Vila de Pedraverde, um jovem sonha em se tornar um herói..." }
  ], classScreen, { skip: true });
}
function classScreen(){
  G.mode = "class"; let sel = null;
  if(!G.scene || G.scene.k !== "title") G.scene = mkScene("title");
  let sex = "m";
  const card = k => { const C = CLASSES[k]; return `<div class="card" data-cls="${k}"><img src="${SPR[clsSpr(k, sex)].img.toDataURL()}"><h3>${C.icon} <span class="cn">${clsName(k, sex)}</span></h3><p>${C.desc}</p>
    <div class="st"><span>❤️ ${C.hp}</span><span>💧 ${C.mp}</span><span>⚔️ ${C.atk}</span><span>🛡️ ${C.def}</span></div><div class="sk">✨ ${C.skill}</div></div>`; };
  showScreen(`<h2 style="margin:0;color:#ffe9b0;text-shadow:0 2px 4px #000">Escolha sua classe e se é homem ou mulher</h2><div class="cards">${Object.keys(CLASSES).map(card).join("")}</div>
    <div class="namerow"><div class="sexsel"><button data-sex="m" class="on">♂ Homem</button><button data-sex="f">♀ Mulher</button></div><input id="heroName" maxlength="12" value="Aren" placeholder="Nome do herói"></div>
    <button class="btn" id="startBtn" disabled style="padding:12px 26px;font-size:17px">Começar aventura</button>`, null, "scene dimbg nobars");
  scr.onclick = ev => {
    const sb = ev.target.closest("[data-sex]");
    if(sb){ sex = sb.dataset.sex; SFX.click();
      scr.querySelectorAll("[data-sex]").forEach(b => b.classList.toggle("on", b === sb));
      scr.querySelectorAll(".card").forEach(c => { c.querySelector("img").src = SPR[clsSpr(c.dataset.cls, sex)].img.toDataURL(); c.querySelector(".cn").textContent = clsName(c.dataset.cls, sex); });
      const nm = $("heroName"); if(nm.value === "Aren" || nm.value === "Ayla") nm.value = sex === "f" ? "Ayla" : "Aren";
      nm.placeholder = sex === "f" ? "Nome da heroína" : "Nome do herói"; return; }
    const c = ev.target.closest(".card");
    if(c){ sel = c.dataset.cls; scr.querySelectorAll(".card").forEach(x => x.classList.toggle("sel", x === c)); $("startBtn").disabled = false; SFX.click(); tone(300 + Object.keys(CLASSES).indexOf(sel) * 100, .2, "triangle", .06, 200, 0, .4); return; }
    if(ev.target.id === "startBtn" && sel){ const name = cleanName($("heroName").value); SFX.click(); newGame(sel, name, sex); }
  };
  $("heroName").addEventListener("keydown", e => e.stopPropagation());
}
function newGame(cls, name, sex){
  G.P = newPlayer(cls, cleanName(name)); G.P.sex = sex === "f" ? "f" : "m"; G.timers = []; G.boss = null; G.tw = null; G.playTime = 0;
  G.inv = []; G.eq = starterGear(cls); G.shop = null; G.pets = []; G.petActive = -1; G.pet = null; refreshHeroSprite(); ensureSkills(G.P);
  G.story = { stage: 0, slimes: 0, chests: {}, bossDead: false, frag: {} };
  const s = stats(); G.P.hp = s.maxHp; G.P.mp = s.maxMp;
  cutscene([{ scene: "capitulo", title: "Capítulo 1", t: "Como Tudo Começou", sfx: "boom", dur: 3.8 }], () => {
    enterPlay(); const A = AREAS.vila; loadArea("vila", A.start.x * TS, A.start.y * TS);
    setTimeout(() => { if(G.mode === "play") startTutorial(); }, 900);
  });
}
function playerDie(){
  G.P.downAt = performance.now();
  achCount("deaths");
  if(twOnDeath()) return;
  G.mode = "dead"; const lost = Math.floor(G.P.gold * .2); G.P.gold -= lost;
  SFX.hurt(); tone(200, .8, "sawtooth", .08, -150, .2); vibrate(250); music.play(null);
  setTimeout(() => showScreen(`<div class="cut"><h1 style="color:#ff6b6b">Você foi ${heroSex() === "f" ? "derrotada" : "derrotado"}...</h1><p>Você acorda na vila, cuidado pela Curandeira Lia.<br>Perdeu ${lost} de ouro.</p></div><div class="menu"><button class="btn" data-act="wake">Levantar</button></div>`,
    ev => { if(!ev.target.closest("[data-act]")) return; SFX.click(); const s = stats(); G.P.hp = s.maxHp; G.P.mp = s.maxMp; gourdRefill(true); G.P.focus = 0; enterPlay(); loadArea("vila", 8.5 * TS, 19.6 * TS); }), 700);
}
