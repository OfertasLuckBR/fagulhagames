"use strict";
/* =========================================================
   CONFIGURAÇÕES, PAUSA E AJUDA
   ========================================================= */
const VERSION = "0.29.1";
const SET_DEF = { music: 70, sfx: 80, vib: true, btn: "M", hand: "destro", eco: false, dmg: true, ui: "auto", gfx: "hd", zoom: "normal", diff: "normal" };
const SET = Object.assign({}, SET_DEF, store.get("eldoria_settings", {}));
// migra o "mudo" da versão antiga
if(store.get("eldoria_muted", false)){ SET.sfx = 0; store.del("eldoria_muted"); }
if(store.get("eldoria_music_muted", false)){ SET.music = 0; store.del("eldoria_music_muted"); }
const UI_SCALE = { P: .82, M: 1, G: 1.2 };
/* Interface: celular (toque) ou computador (teclado + mouse). "auto" detecta pelo aparelho. */
let PC = false, isTouch = true;
function detectUI(){
  let auto = false;
  try{ auto = matchMedia("(hover: hover) and (pointer: fine)").matches; }catch(e){}
  PC = SET.ui === "pc" || (SET.ui !== "mobile" && auto);
  isTouch = !PC;
  document.body.classList.toggle("pc", PC);
}

function applySettings(){
  detectUI();
  muted = SET.sfx === 0; musicMuted = SET.music === 0;
  if(actx){
    sfxBus.gain.setTargetAtTime(SET.sfx / 100, actx.currentTime, .05);
    musBus.gain.setTargetAtTime(.5 * SET.music / 100, actx.currentTime, .1);
  }
  document.body.style.setProperty("--ui", UI_SCALE[SET.btn]);
  document.body.classList.toggle("canhoto", SET.hand === "canhoto");
  if(typeof resize === "function") resize();
}
function saveSettings(){ store.set("eldoria_settings", SET); applySettings(); }

let panelKind = null, settingsFrom = null;
function openPanel(kind, html){ $("toast").classList.add("bot"); panelKind = kind; $("panel").innerHTML = html; $("panel").classList.remove("hidden"); }

/* ---------- Pausa ---------- */
function openPause(){
  if(G.mode !== "play" && !(G.mode === "panel" && panelKind !== "pause")) return;
  G.mode = "panel"; SFX.click();
  const P = G.P, C = CLASSES[P.cls];
  openPanel("pause", `<div class="pbox" style="max-width:420px;text-align:center">
    <div class="phead"><span>⏸️ Pausado</span><button class="xbtn" data-act="close">✕</button></div>
    <div class="muted" style="margin-bottom:6px">${P.name} · ${C.nome} nível ${P.lvl} · ${G.area ? G.area.name : ""} · ${diff().ic} ${diff().n}</div>
    <div class="small" style="margin-bottom:8px;color:#ffc08a">${evtNextText()}</div>
    <div class="menu" style="animation:none">
      <button class="btn" data-act="close">▶ Continuar</button>
      <button class="btn alt" data-act="savenow">💾 Salvar agora<small style="display:block;font-size:11px;font-weight:normal;color:#a99cc4">${G.lastSave ? "Último save: " + new Date(G.lastSave).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "Espaço " + (G.slot + 1)}</small></button>
      <button class="btn alt" data-act="cloudp">☁️ Conta na nuvem</button>
      <button class="btn alt" data-act="settings">⚙️ Configurações</button>
      <button class="btn alt" data-act="help">❓ Como jogar</button>
      <button class="btn alt" data-act="quit">🏠 Salvar e voltar ao menu</button>
    </div></div>`);
}

/* ---------- Configurações ---------- */
function openSettings(from){
  settingsFrom = from;
  if(from === "title") G.mode = "settings";
  renderSettings();
}
function renderSettings(confirmWipe){
  const tg = (key, on, off) => `<div class="seg"><button data-act="set" data-k="${key}" data-v="1" class="${SET[key] ? "on" : ""}">${on}</button><button data-act="set" data-k="${key}" data-v="0" class="${!SET[key] ? "on" : ""}">${off}</button></div>`;
  const ch = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-act="set" data-k="${key}" data-v="${v}" class="${SET[key] === v ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const sl = (key) => `<input type="range" min="0" max="100" step="5" value="${SET[key]}" data-range="${key}"><b class="rv" id="rv-${key}">${SET[key]}%</b>`;
  openPanel("settings", `<div class="pbox" style="max-width:560px">
    <div class="phead"><span>⚙️ Configurações</span><button class="xbtn" data-act="sclose">✕</button></div>
    <div class="setrow"><label>🎵 Música</label><div class="rng">${sl("music")}</div></div>
    <div class="setrow"><label>🔊 Efeitos sonoros</label><div class="rng">${sl("sfx")}</div></div>
    <div class="setrow"><label>📳 Vibração</label>${tg("vib", "Ligada", "Desligada")}</div>
    <div class="setrow"><label>⚔️ Dificuldade<small>${diff().d}</small></label>${ch("diff", Object.keys(DIFFS).map(k => [k, DIFFS[k].ic + " " + DIFFS[k].n]))}</div>
    <div class="setrow"><label>🎨 Gráficos<small>Detalhado: personagens com volume e contornos mais suaves</small></label>${ch("gfx", [["hd", "Detalhado"], ["classic", "Clássico"]])}</div>
    <div class="setrow"><label>🔍 Câmera<small>Perto deixa os personagens maiores</small></label>${ch("zoom", [["longe", "Longe"], ["normal", "Normal"], ["perto", "Perto"]])}</div>
    <div class="setrow"><label>🔢 Números de dano</label>${tg("dmg", "Mostrar", "Esconder")}</div>
    <div class="setrow"><label>🖥️ Interface<small>Automático detecta se é celular ou computador</small></label>${ch("ui", [["auto", "Automático"], ["mobile", "Celular"], ["pc", "Computador"]])}</div>
    <div class="setrow"><label>🔘 Tamanho dos botões</label>${ch("btn", [["P", "Pequeno"], ["M", "Médio"], ["G", "Grande"]])}</div>
    <div class="setrow"><label>✋ Mão dos botões</label>${ch("hand", [["destro", "Direita"], ["canhoto", "Esquerda"]])}</div>
    <div class="setrow"><label>🔋 Modo econômico<small>30 fps e menos efeitos, para celulares mais simples</small></label>${tg("eco", "Ligado", "Desligado")}</div>
    <div class="setrow"><label>🌐 Idioma</label><div class="seg"><button class="on">Português</button><button disabled>English (em breve)</button></div></div>
    <div class="setrow" style="border:0;justify-content:center;flex-wrap:wrap;gap:6px">
      <button class="btn alt" data-act="help">❓ Como jogar</button>
      ${settingsFrom === "pause" && G.P ? `<button class="btn alt" data-act="retut">🎓 Refazer tutorial</button>` : ""}
      ${confirmWipe ? `<button class="btn danger" data-act="wipe2">⚠️ Confirmar: apagar os 3 espaços</button><button class="btn alt" data-act="settings">Cancelar</button>` : `<button class="btn alt" data-act="wipe">🗑️ Apagar todos os saves</button>`}
    </div>
    <div class="muted" style="text-align:center;font-size:11px;margin-top:6px">CinderFell v${VERSION}</div>
  </div>`);
}
function closeSettings(){
  if(settingsFrom === "pause"){ openPause(); return; }
  $("panel").classList.add("hidden"); $("panel").innerHTML = ""; panelKind = null;
  if(settingsFrom === "title"){ G.mode = "title"; return; }
  G.mode = "play";
}

/* ---------- Ajuda ---------- */
function openHelp(){
  const back = panelKind === "settings" ? "settings" : panelKind === "pause" ? "pause" : "sclose";
  const prevKind = panelKind;
  openPanel("help", `<div class="pbox" style="max-width:600px">
    <div class="phead"><span>❓ Como jogar</span><button class="xbtn" data-act="${back}">✕</button></div>
    <div class="help">
      ${PC ? `<h4>🖥️ No computador</h4>
      <p><b>WASD</b> ou setas: andar · <b>Mouse</b>: mirar · <b>Clique esquerdo</b> ou <b>Espaço</b>: atacar (segure para atacar sem parar)</p>
      <p><b>Shift</b>: esquiva (rolamento) · <b>1 2 3 4</b>: habilidades · <b>Q</b>: poção de vida · <b>E</b>: poção de mana · <b>F</b> ou clique direito: falar / abrir · <b>I</b> ou <b>Tab</b>: mochila · <b>M</b>: mapa · <b>V</b>: Loja VIP · <b>C</b>: conquistas e presente diário · <b>J</b>: diário de missões · <b>Esc</b>: pausa</p>
      <p class="muted">Os ataques e as habilidades vão na direção do cursor. Habilidades de área caem onde o mouse está.</p>` : ""}
      <h4>📱 No celular</h4>
      <p>Arraste o polegar no lado ${SET.hand === "canhoto" ? "direito" : "esquerdo"} da tela para andar. Toque <b>⚔️</b> para atacar (segure para atacar sem parar). Perto de alguém ou de um baú, o mesmo botão vira <b>💬</b> ou <b>🧰</b>.</p>
      <p>Os 4 botões em volta do ataque são suas <b>habilidades</b> (gastam mana e têm tempo de recarga). Escolha quais ficam em cada botão na mochila, aba <b>✨ Habilidades</b>. Elas sobem de nível quanto mais você usa. <b>❤️</b> e <b>💧</b> bebem poções. <b>💨</b> rola para desviar. <b>🎒</b> abre a mochila e <b>⚙️</b> pausa o jogo.</p>

      <h4>⚔️ Combate</h4>
      <p><b>Combo:</b> ataques em sequência formam um combo de 3 golpes; o 3º é mais forte (os pontinhos amarelos embaixo do herói mostram o combo). <b>Golpe pesado:</b> veja "Combate pesado" logo abaixo.</p>
      <p><b>Esquiva:</b> ${PC ? "Shift" : "o botão 💨"} faz o herói rolar na direção em que anda (parado, rola para trás). Enquanto rola, nada acerta você. Se um golpe passar durante o rolamento, é uma <b>esquiva perfeita</b>: o tempo desacelera, a esquiva recarrega na hora e o próximo golpe causa +50% de dano.</p>
      <h4>🔥 Combate pesado</h4>
      <p><b>Fôlego</b> (barra amarela embaixo da mana): atacar, rolar e o golpe pesado gastam fôlego, que volta sozinho quando você para. Sem fôlego, você não ataca nem rola até recuperar um pouco.</p>
      <p><b>Foco</b> (as 3 esferas douradas): cada golpe que acerta enche um pouco; a esquiva perfeita enche bastante. O <b>golpe pesado</b> (${PC ? "segure R ou o botão direito do mouse" : "segure o botão 💥"} e solte quando o anel encher) gasta todas as esferas e fica muito mais forte com elas: com 3 esferas, causa quase o triplo do dano.</p>
      <p><b>Postura</b>: chefes, campeões e elites têm uma barra amarela de equilíbrio. Golpes fortes, o golpe pesado e esquivas perfeitas enchem a barra; cheia, o inimigo fica <b>atordoado</b> por uns segundos e leva +60% de dano.</p>
      <p><b>Cabaça</b> (${PC ? "Q" : "botão 🍶"}): goles de cura limitados. Ela enche de novo quando você descansa: Pedras Rúnicas, fogueiras, quarto da taverna, com a Lia ou ao voltar depois de cair. A Lia aumenta os goles e deixa o remédio mais forte. Sem goles, o botão usa as poções da mochila.</p>
      <h4>🎉 Eventos e novidades</h4>
      <p><b>Épocas especiais</b> (datas reais): Natal e Ano Novo (1/12 a 6/1), Carnaval, Páscoa, Festa Junina (10/6 a 10/7) e Halloween (24/10 a 2/11). A vila ganha decoração, 7 presentes aparecem escondidos todo dia (Pedraverde, Campos do Leste e Floresta Sombria) e um chefe da época desce nos Campos do Leste às 15h e às 21h (30 min). Troque as fichas na barraca da praça por visuais exclusivos.</p>
      <p><b>Zarek, o Mercador Viajante:</b> aparece um dia sim, um dia não, das 10h às 22h, cada vez num lugar. Vende por ouro equipamentos bons e, com pouca chance, algo raro (lendário, único, peça de conjunto ou Ovo de Dragão).</p>
      <p><b>Desafio do Dia:</b> na Torre dos Desafios, 5 andares com tema e modificador do dia e monstros do seu nível. O prêmio vem uma vez por dia. No mesmo painel fica o <b>Ranking</b> (precisa da Conta na nuvem).</p>
      <p><b>Passe da Temporada</b> (🏆 → Temporada): temporadas de 6 semanas, 30 níveis. Ganhe pontos entrando no dia, derrotando monstros e chefes e cumprindo as missões da semana. A trilha grátis é para todos; a Trilha de Ouro traz Brasas e visuais.</p>
      <p><b>🎨 Aparência</b> (Mochila → Equip.): escolha o visual de cada peça entre as que você já usou e os visuais completos que tem. Só muda o visual, nunca a força. Ali também dá para trocar entre ♂ homem e ♀ mulher.</p>
      <p><b>Tipos de arma:</b> guerreiro usa espada (equilibrada), machado (lento, forte e largo) ou lança (alcance enorme em linha); arqueiro usa arco ou besta (lenta, forte e atravessa); mago usa cajado, varinha (rápida e fraca) ou orbe (explode em área). <b>Mão secundária:</b> escudo (bloqueia 70% de um golpe), aljava (chance de flecha extra) ou grimório (mais mana e mana por segundo). Os equipamentos agora vão até o nível 30.</p>

      <h4>💡 Dicas</h4>
      <p>${PC ? "O ataque vai na direção do mouse." : "O ataque mira sozinho no inimigo mais perto."} Ataques fortes de chefes sempre mostram um aviso vermelho antes: saia da área! Venda materiais para o Bento e compre equipamentos melhores. A Curandeira Lia cura e salva o jogo.</p>
      <h4>🌙 Dia e noite</h4>
      <p>Um dia em Eldoria dura 24 minutos. As pessoas da vila trabalham em turnos: a loja do Bento abre das 8h às 16h, e o aprendiz Pip cuida dela até a meia-noite. A taverna do Brom fica aberta 24 horas e aluga quarto a qualquer hora: você escolhe acordar de manhã (7h), à tarde (14h) ou à noite (21h). Também dá para descansar de graça na fogueira do Aldric (Campos) e na barraca da Mirela (Bosque das Teias). Se alguém estiver dormindo, bata na porta. À noite aparecem monstros diferentes.</p>
      <p>🗺️ Toque no minimapa para ver o mapa. 🔷 Passe perto das Pedras Rúnicas para ativá-las e viaje entre elas.</p>
      <h4>📜 Missões e reputação</h4>
      <p>Pessoas com <b style="color:#ffe066">!</b> têm missões e <b style="color:#7cff9a">?</b> querem a entrega. Toque na caixa de objetivo (no alto, à esquerda) para abrir o diário. Todo dia aparece uma missão nova no 📌 Quadro de Avisos da praça; às vezes uma ⭐ especial, difícil e com recompensa épica. Ajudar a vila sobe a sua reputação e dá desconto nas lojas. Algumas escolhas mudam o que acontece.</p>
      <h4>⚒️ Ferreiro e encantamentos</h4>
      <p>O ferreiro Gorim (perto da casa do Doran, das 8h às 16h) melhora equipamentos de +1 a +5. O 🗿 Monumento dos Antigos, nos Campos do Leste, encanta a arma da sua classe com Fogo, Gelo ou Raio: além do nível, ele pede Orbes de Essência (caem de monstros, mais das elites) e Orbes do Chefe (caem de chefes e campeões).</p>
      <p>🕳️ A Toca dos Goblins fica no norte da Floresta Sombria: uma masmorra com alavancas, emboscada, braseiros e o chefe Skarn.</p>
      <p>⛏️ A Mina Abandonada fica no sul dos Campos (o eremita Aldric tem a chave): acenda os lampiões, vença a emboscada e enfrente o Colosso de Cristal.</p>
      <h4>⛔ Nível mínimo da história</h4>
      <p>Alguns passos da história só liberam quando o herói chega a um certo nível (Grukk 7, Chaves 9, Ruínas 11, Bosque 12, Teares 13, Kharrak 14, Ninho 15, Rainha 16). O objetivo na tela avisa quando falta nível. Para subir: missões secundárias (NPCs com !), as diárias do Quadro de Avisos, a Torre dos Desafios e as elites.</p>
      <h4>🕸️ Capítulo 2: o Bosque das Teias</h4>
      <p>Depois da Pedra-Oráculo, fale com o Doran. A trilha fica no sul da Floresta Sombria (monstros de nível 12 a 16). Aranhas se encolhem antes de dar o bote: saia do círculo. A Aranha Cuspideira prende você na teia. No Ninho, as teias do chão deixam você lento. Kharrak e a Rainha podem ser enfrentados de novo depois da história.</p>
      <h4>🛡️ Conjuntos de equipamento</h4>
      <p>Kharrak, Vésper e o Arauto das Cinzas largam peças de conjunto (cabeça, corpo e botas). O anel ou colar único do mesmo chefe é a 4ª peça. Com 2 peças você ganha um bônus; com as 4, um bônus forte e um brilho na cor do conjunto. Cada peça usa o visual mais forte da sua classe, com as cores do conjunto.</p>
      <h4>🦉 Acampamento da Mirela</h4>
      <p>Os resgatados do Bosque das Teias ficam no acampamento e pedem ajuda: a corujinha ferida (vira seu pet), a carroça da Teresa, as caçadas do Davi e a vendinha do Olavo, que vende poções sem precisar voltar à vila.</p>
      <h4>📄 Segredos do Ninho</h4>
      <p>Cinco páginas do Diário da Tecelã estão espalhadas pelo Ninho da Rainha. Uma delas fala de três nós de seda: puxe-os na ordem certa para abrir a câmara secreta perto da entrada. À noite, no Bosque das Teias, às vezes aparece a Viúva Prateada, uma aranha rara que larga o Fio de Luar e o Anel da Viúva.</p>
      <h4>🔥 Evento: Arauto das Cinzas</h4>
      <p>Todo dia às 12h e às 20h (horário de Brasília), por 30 minutos, um meteoro cai na Cratera das Cinzas, no noroeste dos Campos do Leste (nível 4 ou mais). O Arauto fica mais forte junto com você e larga Brasa Eterna, Orbe do Chefe e equipamentos raros. Às vezes cai um item lendário ou um dos únicos do evento: Anel das Cinzas e Coração de Brasa.</p>
      <h4>⚔️ Dificuldade</h4>
      <p>Normal, Difícil ou Pesadelo, nas Configurações. Quanto mais difícil, mais vida, dano e elites os monstros têm, e mais XP, ouro e itens raros eles largam. Muda na hora, para os monstros que aparecerem depois.</p>
      <h4>🗼 Torre dos Desafios</h4>
      <p>A partir do nível ${TOWER_LV}, um portal de fogo se acende na vila, perto da casa da Lia. Na torre, cada andar tem monstros mais fortes; a cada 5 andares aparece um Campeão e um baú. Ao vencer um andar, suba a escada ⬆️ (recupera um pouco de vida) ou saia pelo portal 🌀. Toda semana a torre tem um modificador diferente. Cair lá dentro não faz perder ouro, e você pode recomeçar de 5 em 5 andares até o seu recorde.</p>
      <h4>🏆 Conquistas e presente diário</h4>
      <p>O botão 🏆 ${PC ? "(tecla <b>C</b>) " : ""}mostra as conquistas: objetivos de combate, evolução, mundo e torre, cada um com prêmio. Lá também fica o 🎁 presente diário: entre um dia por vez e receba um presente; o do 7º dia é o maior.</p>
      <h4>👑 Loja VIP</h4>
      <p>Brasas 🔥 são a moeda VIP: compre pacotes ou ganhe jogando (presente diário, missões diárias, chefes e bestiário). Com elas você troca por ouro, compra visuais (não mudam a força), Penas da Fênix, Kit de Aventura, mais espaço na mochila e o Passe VIP (+20% de XP e ouro, Brasas todo dia).</p>
      <h4>⚔️ Evoluir e monstros</h4>
      <p>Todo monstro dá XP: dá para evoluir só caçando, e as missões dão um bônus extra. Os monstros voltam a aparecer depois de um tempo. Cada região tem uma faixa de nível (o número sobre o monstro): <span style="color:#ff5a5a">vermelho</span> é perigoso, <span style="color:#8a8a9a">cinza</span> é fraco demais e dá pouca XP.</p>
      <p>⭐ <b>Elites</b> (nome dourado) são mais fortes e têm poderes, mas sempre largam um equipamento. Círculos vermelhos no chão mostram onde algo vai explodir. A Poção de Vida também cura veneno e queimadura. O 📖 <b>Bestiário</b> fica na mochila.</p>
    </div></div>`);
  panelKind = "help:" + prevKind;
}

/* ---------- Cliques nos painéis de sistema ---------- */
$("panel").addEventListener("click", ev => {
  const el = ev.target.closest("[data-act]"); if(!el) return;
  const act = el.dataset.act;
  switch(act){
    case "settings": SFX.click(); openSettings(panelKind === "pause" ? "pause" : (settingsFrom || "pause")); return;
    case "help": SFX.click(); openHelp(); return;
    case "pause": openPause(); return;
    case "savenow": if(save(true)){ SFX.item(); toast("💾 Jogo salvo no Espaço " + (G.slot + 1) + "!"); } panelKind = "x"; openPause(); return;
    case "sclose": SFX.click(); closeSettings(); return;
    case "quit": save(); $("panel").classList.add("hidden"); $("panel").innerHTML = ""; panelKind = null; G.boss = null; titleScreen(); return;
    case "set": {
      const k = el.dataset.k, v = el.dataset.v;
      SET[k] = (k === "btn" || k === "hand" || k === "ui" || k === "gfx" || k === "zoom" || k === "diff") ? v : v === "1";
      saveSettings(); SFX.click(); if(k === "vib" && SET.vib) vibrate(60);
      if(k === "gfx" && (v === "hd") !== GFX_HD){ if(G.P && G.area) save(); toast("🎨 Aplicando os gráficos..."); setTimeout(() => location.reload(), 500); return; }
      if(k === "diff" && G.P && G.area){ toast(`${diff().ic} Dificuldade ${diff().n}: vale para os monstros que aparecerem daqui pra frente.`); }
      renderSettings(); return;
    }
    case "wipe": SFX.deny(); renderSettings(true); return;
    case "rgo": travelRune(el.dataset.id); return;
    case "cloudp": closePanel(); openCloud(); return;
    case "cclose": case "cretry": case "clogin": case "csignup": case "creset": case "cup": case "cdown": case "cuse": case "cout": case "cdel": cloudAction(act, el); return;
    case "vok": case "vcancel": case "vtab": case "vbuy": case "vpass": case "vclaim": case "vgold": case "vown": case "vwear": case "vconv": case "vrestore": vipAction(act, el); return;
    case "qtrack": G.story.track = el.dataset.id || null; SFX.click(); renderJournal(); return;
    case "dturn": turnInDaily(); return;
    case "twgo": towerGo(+el.dataset.f); return;
    case "atab": case "acat": case "aclaim": case "acal": achAction(act, el); return;
    case "fsel": forgeSel = +el.dataset.i; SFX.click(); renderForge(); return;
    case "fup": doUpgrade(); return;
    case "mawake": case "mel": case "mench": case "mswap": monAction(act, el.dataset.el); return;
    case "retut": SFX.click(); redoTutorial(); return;
    case "wipe2": for(let i = 0; i < SLOTS; i++) deleteSlot(i); G.P = null; G.area = null; toast("Progresso apagado."); $("panel").classList.add("hidden"); $("panel").innerHTML = ""; panelKind = null; titleScreen(); return;
  }
});
$("panel").addEventListener("input", ev => {
  const k = ev.target.dataset && ev.target.dataset.range; if(!k) return;
  SET[k] = +ev.target.value; $("rv-" + k).textContent = SET[k] + "%"; saveSettings();
});
$("panel").addEventListener("change", ev => { if(ev.target.dataset && ev.target.dataset.range === "sfx") SFX.coin(); });

/* ---------- Botão Voltar do Android (Capacitor) ---------- */
function onBack(){
  if(G.mode === "panel" || G.mode === "settings"){
    if(panelKind === "pause") closePanel();
    else if(panelKind === "settings") closeSettings();
    else if(panelKind && panelKind.startsWith("help:")){ const prev = panelKind.slice(5); if(prev === "settings") renderSettings(); else if(prev === "pause") openPause(); else closeSettings(); }
    else closePanel();
    return;
  }
  if(G.mode === "dialog"){ advanceDialog(); return; }
  if(G.mode === "play"){ openPause(); return; }
  if(G.mode === "title"){ try{ window.Capacitor.Plugins.App.exitApp(); }catch(e){} }
}
try{ const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if(App) App.addListener("backButton", onBack); }catch(e){}
/* Tela cheia no Android: esconde a barra de status e a de navegação (e de novo ao voltar ao app) */
function hideSystemBars(){ try{ const SB = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SystemBars; if(SB) SB.hide(); }catch(e){} }
hideSystemBars();
try{ const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if(App) App.addListener("resume", hideSystemBars); }catch(e){}
