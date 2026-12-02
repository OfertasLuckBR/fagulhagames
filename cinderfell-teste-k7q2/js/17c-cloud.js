"use strict";
/* =========================================================
   CONTA NA NUVEM: criar conta (e-mail e senha), entrar, salvar e
   carregar o progresso de qualquer aparelho, e EXCLUIR A CONTA
   (exigência da Play Store). Usa o Firebase (Auth + Firestore).
   Sem configuração em firebase-config.js, fica desativada.
   ========================================================= */
const FB_VER = "10.12.2";
const CLOUD = { adapter: null, user: null, busy: false, lastSync: store.get("cf_last_sync", 0), dirty: false, timer: 0, err: "" };

function cloudConfigured(){ const c = window.FIREBASE_CONFIG; return !!(c && c.apiKey && c.projectId); }
function cloudMock(){ return !cloudConfigured() && store.get("cf_cloud_mock", false); }   // só para testes
function cloudEnabled(){ return cloudConfigured() || cloudMock(); }

/* ---------- Dados enviados: todos os espaços de save + itens VIP ---------- */
function cloudPack(){
  const slots = {};
  for(let i = 0; i < SLOTS; i++){ try{ const v = localStorage.getItem(slotKey(i)); if(v) slots[i] = v; }catch(e){} }
  let play = 0, best = null;
  for(const i in slots){ try{ const d = JSON.parse(slots[i]); play += d.play || 0; if(!best || (d.P && d.P.lvl > best.lvl)) best = { lvl: d.P.lvl, name: cleanName(d.P.name), cls: d.P.cls }; }catch(e){} }
  return { v: 1, slots, last: store.get("eldoria_last_slot", 0), vip: store.get(VIP_KEY, null), play: Math.round(play), best, updatedAt: Date.now(), game: VERSION };
}
function cloudApply(pack){
  for(let i = 0; i < SLOTS; i++){ try{ if(pack.slots && pack.slots[i]) localStorage.setItem(slotKey(i), pack.slots[i]); else localStorage.removeItem(slotKey(i)); }catch(e){} }
  store.set("eldoria_last_slot", pack.last || 0);
  if(pack.vip){ store.set(VIP_KEY, pack.vip); VIPD = null; }
}
function packInfo(p){
  if(!p || !p.slots || !Object.keys(p.slots).length) return "sem progresso salvo";
  const h = Math.floor((p.play || 0) / 3600), m = Math.floor((p.play || 0) % 3600 / 60);
  return `${p.best ? `${p.best.name}, ${CLASSES[p.best.cls] ? CLASSES[p.best.cls].nome : ""} Nv ${p.best.lvl}` : ""} · ${h}h${String(m).padStart(2, "0")} de jogo · ${Object.keys(p.slots).length} save(s)`;
}

/* ---------- Adaptador Firebase (carregado só quando a pessoa abre a conta) ---------- */
async function fbAdapter(){
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [{ initializeApp }, A, F] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
  const app = initializeApp(window.FIREBASE_CONFIG), auth = A.getAuth(app), db = F.getFirestore(app);
  const ref = uid => F.doc(db, "saves", uid);
  return {
    onUser(cb){ A.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email } : null)); },
    signUp: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
    signIn: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    signOut: () => A.signOut(auth),
    reset: e => A.sendPasswordResetEmail(auth, e),
    async upload(pack){ await F.setDoc(ref(auth.currentUser.uid), pack); },
    async download(){ const s = await F.getDoc(ref(auth.currentUser.uid)); return s.exists() ? s.data() : null; },
    async rankPut(e){ if(auth.currentUser) await F.setDoc(F.doc(db, "ranking", auth.currentUser.uid), e); },
    async rankTop(field, n){ const q = F.query(F.collection(db, "ranking"), F.orderBy(field, "desc"), F.limit(n)); const s = await F.getDocs(q); return s.docs.map(d => Object.assign({ uid: d.id }, d.data())); },
    async deleteAll(pass){
      const u = auth.currentUser;
      await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, pass));
      await F.deleteDoc(ref(u.uid)); try{ await F.deleteDoc(F.doc(db, "ranking", u.uid)); }catch(e){} await A.deleteUser(u);
    }
  };
}
/* Adaptador de teste: simula o servidor no próprio aparelho (para desenvolvimento) */
function mockAdapter(){
  const db = () => store.get("cf_mock_db", { users: {}, docs: {} }), put = d => store.set("cf_mock_db", d);
  let cb = null, cur = store.get("cf_mock_user", null);
  const err = code => { const e = new Error(code); e.code = code; return e; };
  const setUser = u => { cur = u; store.set("cf_mock_user", u); cb && cb(u); };
  return {
    onUser(f){ cb = f; setTimeout(() => f(cur), 0); },
    async signUp(e, p){ const d = db(); if(d.users[e]) throw err("auth/email-already-in-use"); if(p.length < 6) throw err("auth/weak-password"); d.users[e] = { p, uid: "u" + Date.now() }; put(d); setUser({ uid: d.users[e].uid, email: e }); },
    async signIn(e, p){ const d = db(), u = d.users[e]; if(!u || u.p !== p) throw err("auth/invalid-credential"); setUser({ uid: u.uid, email: e }); },
    async signOut(){ setUser(null); },
    async reset(){ },
    async upload(pack){ const d = db(); d.docs[cur.uid] = pack; put(d); },
    async download(){ return db().docs[cur.uid] || null; },
    async rankPut(e){ if(!cur) return; const d = db(); d.rank = d.rank || {}; d.rank[cur.uid] = e; put(d); },
    async rankTop(field, n){ const r = db().rank || {}; return Object.entries(r).map(([uid, e]) => Object.assign({ uid }, e)).sort((a, b) => (b[field] || 0) - (a[field] || 0)).slice(0, n); },
    async deleteAll(p){ const d = db(), u = d.users[cur.email]; if(!u || u.p !== p) throw err("auth/invalid-credential"); delete d.docs[cur.uid]; delete d.users[cur.email]; put(d); setUser(null); }
  };
}
async function cloudInit(){
  if(CLOUD.adapter || !cloudEnabled()) return CLOUD.adapter;
  try{
    CLOUD.adapter = cloudMock() ? mockAdapter() : await fbAdapter();
    await new Promise(res => { let first = true; CLOUD.adapter.onUser(u => { CLOUD.user = u; if(first){ first = false; res(); } else if(panelKind === "cloud") renderCloud(); }); });
  }catch(e){ CLOUD.adapter = null; CLOUD.err = "Sem conexão com a internet (ou o servidor está fora do ar)."; }
  return CLOUD.adapter;
}
const AUTH_ERR = {
  "auth/email-already-in-use": "Este e-mail já tem uma conta. Toque em Entrar.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/wrong-password": "Senha incorreta.",
  "auth/user-not-found": "Não existe conta com este e-mail.",
  "auth/too-many-requests": "Muitas tentativas. Espere um pouco e tente de novo.",
  "auth/network-request-failed": "Sem conexão com a internet.",
  "auth/requires-recent-login": "Por segurança, saia e entre de novo antes de excluir a conta."
};
function authMsg(e){ return AUTH_ERR[e && e.code] || ("Erro: " + ((e && (e.code || e.message)) || "desconhecido")); }

/* ---------- Sincronização ---------- */
async function cloudRankSync(){ try{ if(CLOUD.adapter && CLOUD.user && CLOUD.adapter.rankPut){ const e = rankEntryFromPack(cloudPack()); if(e) await CLOUD.adapter.rankPut(e); } }catch(e){} }
async function cloudUpload(silent){
  if(!CLOUD.adapter || !CLOUD.user || CLOUD.busy) return false;
  CLOUD.busy = true;
  try{ await CLOUD.adapter.upload(cloudPack()); CLOUD.lastSync = Date.now(); store.set("cf_last_sync", CLOUD.lastSync); CLOUD.dirty = false; cloudRankSync(); if(!silent) toast("☁️ Progresso salvo na nuvem!"); return true; }
  catch(e){ if(!silent) toast("☁️ " + authMsg(e)); return false; }
  finally{ CLOUD.busy = false; if(panelKind === "cloud") renderCloud(); }
}
// chamada depois de cada save local: envia no máximo a cada 60 s
function cloudAfterSave(){
  if(!CLOUD.user) return;
  CLOUD.dirty = true;
  if(!CLOUD.timer) CLOUD.timer = setTimeout(() => { CLOUD.timer = 0; if(CLOUD.dirty) cloudUpload(true); }, 60000);
}
// ao entrar: decide entre o progresso da nuvem e o do aparelho
async function cloudReconcile(){
  let remote = null;
  try{ remote = await CLOUD.adapter.download(); }catch(e){ toast("☁️ " + authMsg(e)); return; }
  const local = cloudPack(), hasLocal = Object.keys(local.slots).length > 0, hasRemote = remote && remote.slots && Object.keys(remote.slots).length > 0;
  if(!hasRemote){ if(hasLocal) await cloudUpload(); return; }
  if(!hasLocal){ cloudApply(remote); afterCloudLoad(); return; }
  cloudChoice = { remote, local }; renderCloud();
}
let cloudChoice = null;
function afterCloudLoad(){
  toast("☁️ Progresso da nuvem carregado!");
  if(G.P){ const l = lastSlot(); if(l >= 0){ closePanel(); loadGame(l); } }
  else if(G.mode === "title") titleScreen();
}

/* ---------- Tela da conta ---------- */
let cloudPrevMode = "play";
async function openCloud(){
  cloudPrevMode = G.mode === "panel" || G.mode === "settings" ? "play" : G.mode;
  G.mode = "panel"; panelKind = "cloud"; $("toast").classList.add("bot");
  renderCloud(true);
  await cloudInit(); renderCloud();
}
function renderCloud(loading){
  const P = $("panel"); P.classList.remove("hidden");
  let body;
  if(!cloudEnabled()) body = `<div class="qcard"><h4>☁️ Em breve</h4><div class="small">A conta na nuvem será ativada na versão da Play Store. Até lá, use <b>Exportar código</b> no menu inicial para levar o save para outro aparelho.</div></div>`;
  else if(loading && !CLOUD.adapter) body = `<div class="muted">Conectando...</div>`;
  else if(!CLOUD.adapter) body = `<div class="qcard"><h4>⚠️ Sem conexão</h4><div class="small">${CLOUD.err}</div><button class="btn" data-act="cretry">Tentar de novo</button></div>`;
  else if(cloudChoice){
    const { remote, local } = cloudChoice;
    body = `<div class="qcard special"><h4>☁️ Qual progresso usar?</h4><div class="small">Existe progresso salvo na nuvem e neste aparelho.</div>
      <div class="srow"><div class="nm"><b>☁️ Nuvem</b><span class="small muted">${packInfo(remote)}<br>Salvo em ${new Date(remote.updatedAt).toLocaleString("pt-BR")}</span></div><button class="btn mini" data-act="cuse" data-w="remote">Usar este</button></div>
      <div class="srow"><div class="nm"><b>📱 Este aparelho</b><span class="small muted">${packInfo(local)}</span></div><button class="btn mini" data-act="cuse" data-w="local">Usar este</button></div>
      <div class="muted small">O progresso que você não escolher será substituído.</div></div>`;
  }
  else if(!CLOUD.user){
    body = `<div class="small" style="margin-bottom:8px">Crie uma conta para guardar seu progresso e suas Brasas na nuvem e jogar em qualquer aparelho.</div>
      <input id="cfEmail" class="cfin" type="email" placeholder="E-mail" autocomplete="email">
      <input id="cfPass" class="cfin" type="password" placeholder="Senha (mínimo 6 caracteres)" autocomplete="current-password">
      <div class="row-btns"><button class="btn" data-act="clogin">Entrar</button><button class="btn alt" data-act="csignup">Criar conta</button></div>
      <button class="linkbtn small" data-act="creset">Esqueci minha senha</button>
      <div class="muted small" style="margin-top:6px">Ao criar a conta você concorda com a <a href="${window.PRIVACY_URL || "#"}" target="_blank" class="linkbtn">Política de Privacidade</a>.</div>`;
  } else {
    const last = CLOUD.lastSync ? new Date(CLOUD.lastSync).toLocaleString("pt-BR") : "nunca";
    body = `<div class="qcard"><h4>☁️ Conectado</h4><div class="small">${CLOUD.user.email}</div><div class="muted small">Última sincronização: ${last}${CLOUD.busy ? " · sincronizando..." : ""}</div>
      <div class="muted small">O jogo envia seu progresso para a nuvem sozinho a cada minuto enquanto você joga.</div></div>
      <div class="row-btns"><button class="btn" data-act="cup">☁️ Salvar agora na nuvem</button><button class="btn alt" data-act="cdown">📥 Baixar da nuvem</button></div>
      <div class="row-btns"><button class="btn alt" data-act="cout">Sair da conta</button></div>
      <div class="qcard" style="margin-top:10px;border-color:#7a2a2a"><h4>🗑️ Excluir conta</h4><div class="small">Apaga para sempre sua conta e o progresso guardado na nuvem (o save deste aparelho continua aqui). Para confirmar, digite sua senha:</div>
      <input id="cfDel" class="cfin" type="password" placeholder="Senha"><button class="btn danger" data-act="cdel">Excluir minha conta</button></div>`;
  }
  P.innerHTML = `<div class="pbox" style="max-width:500px"><div class="phead"><span>☁️ Conta na nuvem</span><button class="xbtn" data-act="cclose">✕</button></div>${CLOUD.err && CLOUD.adapter ? `<div class="down small">${CLOUD.err}</div>` : ""}${body}</div>`;
  CLOUD.err = CLOUD.adapter ? CLOUD.err : CLOUD.err;
}
async function cloudAction(act, el){
  const A = CLOUD.adapter, email = ($("cfEmail") || {}).value, pass = ($("cfPass") || {}).value;
  const run = async (fn, okMsg) => { CLOUD.err = ""; try{ await fn(); if(okMsg) toast(okMsg); return true; }catch(e){ CLOUD.err = authMsg(e); SFX.deny(); renderCloud(); return false; } };
  switch(act){
    case "cclose": cloudChoice = null; CLOUD.err = ""; closePanel(); if(cloudPrevMode === "title"){ G.mode = "title"; } return;
    case "cretry": CLOUD.err = ""; renderCloud(true); await cloudInit(); return renderCloud();
    case "clogin": if(await run(() => A.signIn((email || "").trim(), pass || ""), "☁️ Você entrou na sua conta!")){ SFX.level(); renderCloud(); await cloudReconcile(); renderCloud(); } return;
    case "csignup": if(await run(() => A.signUp((email || "").trim(), pass || ""), "☁️ Conta criada!")){ SFX.level(); renderCloud(); await cloudReconcile(); renderCloud(); } return;
    case "creset": if(!email){ CLOUD.err = "Digite seu e-mail no campo acima."; return renderCloud(); } if(await run(() => A.reset(email.trim()), "📧 Enviamos um e-mail para criar uma nova senha.")) renderCloud(); return;
    case "cup": if(G.P) save(); await cloudUpload(); return;
    case "cdown": {
      let r; try{ r = await A.download(); }catch(e){ CLOUD.err = authMsg(e); return renderCloud(); }
      if(!r){ toast("☁️ Ainda não há nada salvo na nuvem."); return; }
      cloudChoice = { remote: r, local: cloudPack() }; return renderCloud();
    }
    case "cuse": {
      const c = cloudChoice; cloudChoice = null;
      if(el.dataset.w === "remote"){ cloudApply(c.remote); store.set("cf_last_sync", Date.now()); afterCloudLoad(); }
      else await cloudUpload();
      return renderCloud();
    }
    case "cout": await run(() => A.signOut(), "Você saiu da conta. O progresso continua neste aparelho."); return renderCloud();
    case "cdel": {
      const p = ($("cfDel") || {}).value; if(!p){ CLOUD.err = "Digite a senha para confirmar."; return renderCloud(); }
      if(await run(() => A.deleteAll(p), "🗑️ Sua conta e os dados na nuvem foram excluídos.")){ CLOUD.lastSync = 0; store.del("cf_last_sync"); renderCloud(); }
      return;
    }
  }
}
// ao abrir o jogo, se já houver login salvo, conecta em segundo plano (sem travar nada)
setTimeout(() => { if(cloudEnabled()) cloudInit(); }, 3000);
