"use strict";
/* =========================================================
   ESTADO
   ========================================================= */
const G = {
  mode: "title", area: null, P: null, inv: [], eq: {}, story: null,
  enemies: [], projs: [], fx: [], parts: [], texts: [], drops: [], npcs: [], chests: [], timers: [],
  shake: 0, t: 0, boss: null, saveT: 0, cam: { x: 0, y: 0, vw: 1, vh: 1 },
  life: [], leaves: [], smoke: [], scene: null, aggroSfxT: 0, areas: [], minions: [], pets: [], petActive: -1, pet: null, hz: [], respawn: [], specT: 0,
  wx: { type: "sol", timer: 80, rain: 0, cloud: 0, wind: .2, fog: 0, sun: 1, flash: 0, thunderT: 12, drops: [], spl: [], clouds: [], fogs: [], group: null }
};
window.__G = G;
let AREAS = null;

const CLASS_ATTR = { guerreiro: { for: 3, vit: 3, res: 2, sab: 0 }, arqueiro: { for: 3, vit: 2, res: 1, sab: 1 }, mago: { for: 2, vit: 1, res: 0, sab: 3 } };
const ATTR_INFO = {
  for: { n: "Força", ic: "💪", d: "+1 de ataque por ponto" },
  vit: { n: "Vitalidade", ic: "❤️", d: "+6 de vida máxima por ponto" },
  res: { n: "Resistência", ic: "🛡️", d: "+1 de defesa por ponto" },
  sab: { n: "Sabedoria", ic: "🔮", d: "+5 de mana máxima e mais regeneração de mana" }
};
/* Soma tudo: classe + nível + pontos + equipamentos */
function stats(){
  const P = G.P, C = CLASSES[P.cls], L = P.lvl - 1, g = {}, A = P.attr || { for: 0, vit: 0, res: 0, sab: 0 }, CA = CLASS_ATTR[P.cls];
  for(const k of EQ_SLOTS){ const it = G.eq && G.eq[k]; if(!it || typeof it !== "object") continue; const st = itemStats(it); for(const s in st) g[s] = (g[s] || 0) + st[s]; }
  const sb = setBonusStats(); for(const s in sb) g[s] = (g[s] || 0) + sb[s];
  const at = k => CA[k] + (A[k] || 0) + (g[k] || 0);
  const FOR = at("for"), VIT = at("vit"), RES = at("res"), SAB = at("sab");
  return applyBuffs({
    for: FOR, vit: VIT, res: RES, sab: SAB, range: 1,
    maxHp: Math.max(10, Math.round((C.hp + L * C.hpL + VIT * 6 + (g.hp || 0)) * (1 + (g.hpPct || 0)))),
    maxMp: C.mp + L * C.mpL + SAB * 5 + (g.mp || 0),
    atk: C.atk + L * C.atkL + FOR + (g.atk || 0),
    def: C.def + L * C.defL + RES + (g.def || 0),
    crit: Math.min(60, 8 + (P.cls === "arqueiro" ? 4 : 0) + (g.crit || 0)),
    critd: 60 + (g.critd || 0),
    aspd: Math.min(60, g.aspd || 0), mspd: Math.min(50, g.mspd || 0), steal: Math.min(25, g.steal || 0), dodge: Math.min(40, g.dodge || 0),
    regen: g.regen || 0, luck: g.luck || 0, mpRegen: C.mpRegen + SAB * .06 + (g.mpr || 0), block: Math.min(45, g.block || 0), multi: Math.min(40, g.multi || 0), reflexo: !!g.reflexo,
    dmgMult: 1 + (g.dmg || 0), taken: 1 + (g.taken || 0), costMult: Math.max(.4, 1 + (g.cost || 0)),
    slots: (g.cap || 12) + (g.slots || 0) + ((typeof vipOwnedOrNull === "function" && vipOwnedOrNull() && vipOwnedOrNull().slots) || 0), sell: 1 + (g.sell || 0),
    revive: g.revive || 0, autoloot: !!g.autoloot, autosell: !!g.autosell, magnet: g.magnet || 1, eco: !!g.eco, thorns: g.thorns || 0
  }, P);
}
const xpNeed = l => Math.round(XP_BASE * Math.pow(l, XP_EXP));
let XP_BASE = 28, XP_EXP = 1.85;   // v0.22: subir de nível ficou ~2× mais lento do nível 8 em diante
// Defesa reduz o dano em porcentagem (nunca zera): 20 de defesa ≈ -27%, 50 ≈ -48%
const DEF_K = 55;
function defMult(def){ return DEF_K / (DEF_K + Math.max(0, def)); }

function newPlayer(cls, name){
  return { cls, name, lvl: 1, xp: 0, gold: 20, hp: 1, mp: 1, x: 0, y: 0, r: 5, face: { x: 0, y: 1 }, flip: false, atkCd: 0, skillCd: 0, inv: 0, kx: 0, ky: 0, moving: false, atkAnim: 0, attr: { for: 0, vit: 0, res: 0, sab: 0 }, pts: 0, fenixCd: 0, skills: {}, bar: [null, null, null, null], cds: {}, buffs: {}, bm: {} };
}
function starterGear(cls){
  const pre = { guerreiro: "g", arqueiro: "a", mago: "m" }[cls], mk = b => ({ u: uid(), b, r: 0, l: 1, a: [], nw: false });
  return { arma: mk(pre + "_w1"), mao: null, cabeca: null, corpo: mk(pre + "_b1"), botas: null, anel1: null, anel2: null, colar: null, mochila: mk("bag1") };
}

/* Inventário: pilhas {id, q} (poções, materiais) e equipamentos {eq: item}. Cada entrada ocupa 1 espaço. */
const invCap = () => stats().slots;
const invFree = () => invCap() - G.inv.length;
function count(id){ let n = 0; for(const s of G.inv) if(s.id === id) n += s.q; return n; }
/* Adiciona e devolve quantos NÃO couberam */
function addItem(id, q = 1){
  for(const s of G.inv){ if(q <= 0) break; if(s.id === id && s.q < STACK_MAX){ const k = Math.min(q, STACK_MAX - s.q); s.q += k; q -= k; } }
  const force = ITEMS[id] && ITEMS[id].t === "chave";   // itens de história nunca se perdem
  while(q > 0 && (G.inv.length < invCap() || force)){ const k = Math.min(q, STACK_MAX); G.inv.push({ id, q: k }); q -= k; }
  return q;
}
function removeItem(id, q = 1){
  for(let i = G.inv.length - 1; i >= 0 && q > 0; i--){ const s = G.inv[i]; if(s.id !== id) continue; const k = Math.min(q, s.q); s.q -= k; q -= k; if(s.q <= 0) G.inv.splice(i, 1); }
}
function addEquip(it){
  if(G.inv.length >= invCap() && !autoSellCommon()) return false;
  G.inv.push({ eq: it }); return true;
}
/* Rei Ladrão: vende um item comum para abrir espaço */
function autoSellCommon(){
  if(!stats().autosell) return false;
  const i = G.inv.findIndex(s => s.eq && s.eq.r === 0 && !s.eq.uq);
  if(i < 0) return false;
  const v = eqSellPrice(G.inv[i].eq); G.P.gold += v; floatText(G.P.x, G.P.y - 26, `+${v} ouro (venda automática)`, "#ffe066"); G.inv.splice(i, 1);
  return true;
}
/* Dá um equipamento ao jogador; se não couber, cai no chão */
function giveEquip(it){ if(it.uq && G.inv.length >= invCap()){ G.inv.push({ eq: it }); toast("🎒 Mochila acima do limite: venda ou guarde algo."); return true; } if(!addEquip(it)) { addDrop(G.P.x, G.P.y, "eq", it); toast("🎒 Mochila cheia! O item ficou no chão."); return false; } return true; }

/* Salvar / carregar: 3 espaços, backup automático e código de transferência */
const SLOTS = 3;
const slotKey = i => `${SAVE_KEY}_slot${i}`;
G.slot = store.get("eldoria_last_slot", 0); G.playTime = 0; G.lastSave = 0;
// migra o save antigo (de um espaço só) para o Espaço 1
(() => { try{ const old = localStorage.getItem(SAVE_KEY); if(old && !localStorage.getItem(slotKey(0))) localStorage.setItem(slotKey(0), old); if(old) localStorage.removeItem(SAVE_KEY); }catch(e){} })();

const cleanName = n => String(n || "").replace(/[<>&"'`\\]/g, "").trim().slice(0, 12) || "Aren";
function validSave(s){ return !!(s && s.P && CLASSES[s.P.cls] && s.story && typeof s.P.lvl === "number" && Array.isArray(s.inv)); }
function readRaw(k){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }catch(e){ return null; } }
function readSlot(i){
  const a = readRaw(slotKey(i)); if(validSave(a)) return { data: a, fromBak: false };
  const b = readRaw(slotKey(i) + "_bak"); if(validSave(b)) return { data: b, fromBak: true };
  return null;
}
function snapshot(){
  const P = G.P;
  return { v: 3, t: Date.now(), play: Math.floor(G.playTime), P: { cls: P.cls, name: P.name, lvl: P.lvl, xp: P.xp, hp: P.hp, mp: P.mp, gold: P.gold, attr: P.attr, pts: P.pts, skills: P.skills, bar: P.bar, sex: P.sex === "f" ? "f" : "m" }, inv: G.inv, eq: G.eq, story: G.story, shop: G.shop || null, pets: G.pets || [], petActive: G.petActive, area: G.area.id, x: P.x, y: P.y };
}
function save(manual){
  if(!G.P || !G.area) return false;
  const k = slotKey(G.slot);
  try{
    const prev = localStorage.getItem(k);
    if(prev && validSave(readRaw(k))) localStorage.setItem(k + "_bak", prev);   // guarda o save anterior como backup
    localStorage.setItem(k, JSON.stringify(snapshot()));
    store.set("eldoria_last_slot", G.slot); G.lastSave = Date.now();
    if(typeof saveVip === "function") saveVip();
    if(typeof cloudAfterSave === "function") cloudAfterSave();
    return true;
  }catch(e){ if(manual) toast("⚠️ Não foi possível salvar: o armazenamento do aparelho está cheio."); return false; }
}
function hasSave(){ for(let i = 0; i < SLOTS; i++) if(readSlot(i)) return true; return false; }
function lastSlot(){ const l = store.get("eldoria_last_slot", 0); if(readSlot(l)) return l; for(let i = 0; i < SLOTS; i++) if(readSlot(i)) return i; return -1; }
function deleteSlot(i){ try{ localStorage.removeItem(slotKey(i)); localStorage.removeItem(slotKey(i) + "_bak"); }catch(e){} }
function slotMeta(i){
  const r = readSlot(i); if(!r) return null; const s = r.data;
  return { name: cleanName(s.P.name), cls: s.P.cls, sex: s.P.sex === "f" ? "f" : "m", lvl: s.P.lvl, area: (AREAS && AREAS[s.area] ? AREAS[s.area].name : ""), stage: s.story.stage, t: s.t || 0, play: s.play || 0 };
}
function loadGame(i = G.slot){
  const r = readSlot(i); if(!r) return false;
  const s = migrateSave(r.data); G.slot = i; G.timers = []; G.boss = null; G.tw = null;
  G.P = newPlayer(s.P.cls, cleanName(s.P.name)); Object.assign(G.P, s.P); G.P.name = cleanName(s.P.name);
  G.P.cds = {}; G.P.buffs = {}; G.P.bm = {}; ensureSkills(G.P);
  G.inv = s.inv || []; G.eq = s.eq; if(G.eq && G.eq.mao === undefined) G.eq.mao = null; G.story = s.story; migrateStory(G.story); G.playTime = s.play || 0; G.shop = s.shop || null;
  G.pets = s.pets || []; G.petActive = s.petActive != null ? s.petActive : -1; G.pet = null;
  refreshHeroSprite();
  if(G.P.hp <= 0) G.P.hp = stats().maxHp;
  enterPlay(); loadArea(s.area && AREAS[s.area] ? s.area : "vila", s.x, s.y, true);
  if(G.story.tutDone == null) G.story.tutDone = G.story.stage > 0 || G.P.lvl > 1;
  if(!G.story.tutDone) setTimeout(() => { if(G.mode === "play" && tutOn()) showTutStep(); }, 900);
  else $("tut").classList.add("hidden");
  if(r.fromBak) setTimeout(() => toast("⚠️ O save estava danificado e foi recuperado do backup."), 900);
  store.set("eldoria_last_slot", i);
  return true;
}
/* Código de transferência (copiar e colar em outro aparelho) */
const b64e = str => btoa(unescape(encodeURIComponent(str)));
const b64d = b => decodeURIComponent(escape(atob(b)));
function checksum(str){ let h = 7; for(let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h.toString(36); }
function exportCode(i){ const r = readSlot(i); if(!r) return ""; const b = b64e(JSON.stringify(r.data)); return "ELD1-" + checksum(b) + "-" + b; }
function parseCode(code){
  const m = /^ELD1-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/.exec(String(code || "").replace(/\s+/g, ""));
  if(!m || checksum(m[2]) !== m[1]) return null;
  try{ const s = JSON.parse(b64d(m[2])); if(!validSave(s)) return null; s.P.name = cleanName(s.P.name); return s; }catch(e){ return null; }
}
function importToSlot(s, i){ try{ localStorage.setItem(slotKey(i), JSON.stringify(s)); return true; }catch(e){ return false; } }
