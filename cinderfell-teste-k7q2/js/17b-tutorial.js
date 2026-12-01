"use strict";
/* =========================================================
   TUTORIAL INICIAL E CARTÕES DE NOVA HABILIDADE
   ========================================================= */
const TUT = [
  { t: () => `Bem-vindo a <b>CinderFell</b>, ${esc(G.P.name)}! Em poucos passos você aprende o básico.`, btn: "Vamos lá!" },
  { t: () => isTouch ? "Arraste o polegar no <b>lado " + (SET.hand === "canhoto" ? "direito" : "esquerdo") + " da tela</b> para andar." : "Use <b>WASD</b> ou as <b>setas</b> do teclado para andar.", hl: () => PC ? null : "#joy", ev: "move" },
  { t: () => isTouch ? "Ali na praça tem um <b>boneco de treino</b>. Chegue perto e toque <b>⚔️</b> para atacar (3 golpes)." : "Chegue perto do <b>boneco de treino</b> na praça, mire com o <b>mouse</b> e <b>clique</b> (ou aperte <b>Espaço</b>) para atacar (3 golpes).", hl: () => PC ? null : "#btnAtk", ev: "dummy", n: 3, tgt: "dummy" },
  { t: () => { const s = SKILL_BY_ID[G.P.bar[0]]; return `Agora use a habilidade <b>${s.n}</b> ${isTouch ? `no botão <b>${s.ic}</b>` : "com a tecla <b>1</b> (ela vai na direção do mouse)"}. Habilidades gastam <span style="color:#7cc4ff">mana</span> e precisam recarregar.`; }, hl: () => PC ? "#hb0" : "#sk0", ev: "skill", tgt: "dummy" },
  { t: () => `Treinar cansa! Tome esta poção de treino e beba ${isTouch ? "tocando <b>❤️</b>" : "apertando <b>Q</b> (a mana é no <b>E</b>)"}.`, hl: () => PC ? "#hbQ" : "#btnHp", ev: "potion", enter: () => { addItem("pocao", 1); G.P.hp = Math.max(1, Math.round(stats().maxHp * .6)); } },
  { t: () => `Abra a <b>mochila</b> ${isTouch ? "no botão 🎒" : "com a tecla <b>I</b>"}. Lá você equipa itens, distribui pontos e escolhe habilidades.`, hl: "#btnBag", ev: "bag" },
  { t: () => "Dê uma olhada nas abas (<b>Equip.</b>, <b>Itens</b>, <b>Atributos</b>, <b>Habilidades</b>) e depois feche no <b>✕</b>.", ev: "bagclose" },
  { t: () => `Por fim, fale com o <b>Mestre Doran</b> (o <span style="color:#ffe066">❗</span> na praça). ${isTouch ? "Chegue perto e toque <b>💬</b>" : "Chegue perto e aperte <b>F</b>"}.`, hl: () => PC ? null : "#btnAtk", ev: "doran", tgt: "doran" }
];
let tutCount = 0, tutMoved = 0, tutHlEl = null;
const tutOn = () => G.story && !G.story.tutDone && G.story.tut != null;

function startTutorial(){
  if(!G.story) return;
  G.story.tutDone = false; G.story.tut = 0; tutCount = 0; tutMoved = 0;
  showTutStep();
}
function showTutStep(){
  const st = TUT[G.story.tut]; if(!st){ endTutorial(); return; }
  tutCount = 0; tutMoved = 0;
  if(st.enter) st.enter();
  const box = $("tut");
  box.innerHTML = `<div class="tut-h">🎓 Tutorial ${G.story.tut + 1}/${TUT.length}<button data-tut="skip">Pular tutorial</button></div><div class="tut-t">${st.t()}</div>${st.btn ? `<button class="btn tut-b" data-tut="next">${st.btn}</button>` : ""}`;
  box.classList.remove("hidden"); box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
  setTutHighlight(st.hl);
  tone(880, .08, "triangle", .05); tone(1175, .12, "triangle", .05, 0, .07);
}
function setTutHighlight(sel){
  if(typeof sel === "function") sel = sel();
  if(tutHlEl) tutHlEl.classList.remove("tut-hl");
  tutHlEl = sel ? document.querySelector(sel) : null;
  if(tutHlEl) tutHlEl.classList.add("tut-hl");
}
function nextTutStep(){
  G.story.tut++;
  SFX.item();
  if(G.story.tut >= TUT.length) endTutorial(); else showTutStep();
  save();
}
function endTutorial(skipped){
  G.story.tutDone = true; $("tut").classList.add("hidden"); setTutHighlight(null);
  if(!skipped){ toast("🎓 Tutorial concluído! Boa aventura!"); SFX.level(); }
  save();
}
/* Chamado pelo jogo quando algo acontece (ataque no boneco, poção, mochila...) */
function tutEvent(ev){
  if(!tutOn()) return;
  const st = TUT[G.story.tut]; if(!st || st.ev !== ev) return;
  if(ev === "doran"){ G.tutAfterTalk = true; return; }   // conclui quando a conversa terminar
  tutCount++;
  if(st.n && tutCount < st.n){ $("tut").querySelector(".tut-t").innerHTML = st.t() + ` <b style="color:#7cff9a">(${tutCount}/${st.n})</b>`; return; }
  setTimeout(nextTutStep, ev === "bag" ? 200 : 450);
}
function tutUpdate(dt){
  if(!tutOn()) return;
  const st = TUT[G.story.tut];
  if(G.tutAfterTalk){ G.tutAfterTalk = false; nextTutStep(); return; }
  if(st && st.ev === "move" && G.P.moving){ tutMoved += dt; if(tutMoved > .9){ tutMoved = -99; tutEvent("move"); } }
  $("tut").classList.toggle("low", G.mode === "panel");
}
/* Seta no mundo apontando para o alvo do passo atual */
function tutTarget(){
  if(!tutOn()) return null;
  const st = TUT[G.story.tut]; if(!st || !st.tgt) return null;
  if(st.tgt === "dummy") return G.enemies.find(e => e.d.dummy) || null;
  if(st.tgt === "doran") return G.npcs.find(n => n.id === "doran") || null;
  return null;
}
function drawTutArrow(){
  const o = tutTarget(); if(!o) return;
  const y = o.y - 30 + Math.sin(G.t * 6) * 3;
  ctx.fillStyle = "#1a1424"; ctx.beginPath(); ctx.moveTo(o.x - 6, y - 7); ctx.lineTo(o.x + 6, y - 7); ctx.lineTo(o.x, y + 2); ctx.fill();
  ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.moveTo(o.x - 4, y - 6); ctx.lineTo(o.x + 4, y - 6); ctx.lineTo(o.x, y); ctx.fill();
}
$("tut").addEventListener("pointerdown", ev => {
  const b = ev.target.closest("[data-tut]"); if(!b) return;
  ev.preventDefault(); ev.stopPropagation();
  if(b.dataset.tut === "next") nextTutStep();
  if(b.dataset.tut === "skip"){ SFX.click(); endTutorial(true); toast("Tutorial pulado. Você pode refazer pelo menu ⚙️ → Configurações."); }
});
function redoTutorial(){
  $("panel").classList.add("hidden"); $("panel").innerHTML = ""; panelKind = null; G.mode = "play";
  G.story.tutDone = false; G.story.tut = 0;
  if(G.area.id !== "vila") changeArea("vila", 15.5, 14.5);
  setTimeout(startTutorial, G.area.id !== "vila" ? 700 : 100);
}

/* ---------- Cartão de nova habilidade ---------- */
const SK_TIPS = {
  giro: "Ótima quando estiver cercado: acerta todos à sua volta.",
  investida: "Use para alcançar arqueiros e inimigos que ficam de longe. O alvo fica atordoado.",
  grito: "Use antes de enfrentar um grupo ou um chefe para causar muito mais dano.",
  muralha: "Ative logo antes de um ataque forte de chefe, quando aparecer o aviso vermelho.",
  salto: "Pule no meio do grupo: todos em volta ficam atordoados.",
  furia: "Combine com o Grito de Guerra para derrubar chefes rapidinho.",
  fenda: "Mire numa fila de inimigos: a onda atinge todos no caminho.",
  titas: "Guarde para os chefes: o dano é enorme, mas a recarga é longa.",
  rajada: "Rende mais quando os inimigos estão em grupo à sua frente.",
  rolamento: "Use para fugir de um ataque. O próximo tiro sai bem mais forte!",
  veneno: "Acerte e se afaste: o veneno continua causando dano sozinho.",
  armadilha: "Arme a armadilha e atraia os inimigos até ela.",
  olho: "Funciona sozinha. Quanto mais críticos você acertar, mais forte ela fica.",
  chuva: "Perfeita contra grupos parados ou presos na Armadilha de Gelo.",
  carregada: "Você fica lento enquanto carrega: use quando estiver seguro.",
  falcoes: "Os falcões caçam sozinhos por alguns segundos. Ótimo contra hordas.",
  bola: "Explode em área: mire no meio do grupo.",
  gelo: "Deixa os inimigos lentos para você manter distância.",
  piscar: "Teleporta na direção em que você anda. Perfeito para escapar de um cerco.",
  escudo: "Com o escudo ativo, a mana protege a sua vida. Leve poções de mana!",
  corrente: "Quanto mais inimigos juntos, mais saltos o raio dá.",
  nevasca: "Os inimigos dentro da nevasca ficam lentos e tomando dano.",
  elemental: "O elemental atira sozinho em quem chegar perto. Uma ajuda e tanto!",
  meteoro: "Cai 1 segundo depois do aviso: use em inimigos lentos ou atordoados."
};
let skTutT = 0;
function queueSkillTut(id){ (G.skTut = G.skTut || []).push(id); skTutT = 1.2; }
function skillTutUpdate(dt){
  if(!G.skTut || !G.skTut.length || G.mode !== "play" || tutOn()) return;
  skTutT -= dt; if(skTutT > 0) return;
  showSkillTut(G.skTut.shift());
}
function showSkillTut(id){
  const s = SKILL_BY_ID[id], P = G.P, slot = P.bar.indexOf(id);
  G.mode = "panel";
  openPanel("skilltut", `<div class="pbox sktut">
    <div class="sk-big">${s.ic}</div>
    <div class="muted small">✨ NOVA HABILIDADE · desbloqueada no nível ${s.lvl}</div>
    <h3>${s.n}</h3>
    <p>${s.d(1)}</p>
    <p class="tip">💡 ${SK_TIPS[id] || ""}</p>
    <div class="small muted">${s.passive ? "Passiva: funciona sozinha, não precisa de botão." : `💧 ${skCostOf(s)} de mana · ⏱ ${Math.round(skCdOf(s, 1) * 10) / 10}s de recarga<br>${slot >= 0 ? `Já está no <b>botão ${slot + 1}</b>${isTouch ? "" : ` (tecla <b>${slot + 1}</b>)`}.` : "Seus 4 botões estão ocupados: escolha onde colocar."}`}<br>Ela sobe de nível conforme você usa (até o Nv ${SK_MAXLV}).</div>
    <div class="row-btns">${!s.passive && slot < 0 ? `<button class="btn" data-act="sktut-bag">Escolher botão</button>` : ""}<button class="btn ${!s.passive && slot < 0 ? "alt" : ""}" data-act="sktut-ok" data-i="${slot}">${s.passive || slot < 0 ? "Entendi" : "Experimentar!"}</button></div>
  </div>`);
  SFX.magic(); tone(1319, .3, "triangle", .05, 0, .15, .5);
}
$("panel").addEventListener("click", ev => {
  const el = ev.target.closest("[data-act]"); if(!el) return;
  if(el.dataset.act === "sktut-ok"){
    const i = +el.dataset.i; closePanel();
    if(i >= 0){ const b = $((PC ? "hb" : "sk") + i); b.classList.add("tut-hl"); setTimeout(() => b.classList.remove("tut-hl"), 4500); }
  }
  if(el.dataset.act === "sktut-bag"){ closePanel(); bagTab = "sk"; openBag(); bagTab = "sk"; renderBag(); }
});
