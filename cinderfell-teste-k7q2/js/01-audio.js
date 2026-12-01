"use strict";
/* =========================================================
   SOM E MÚSICA (tudo gerado por código, sem arquivos)
   ========================================================= */
let actx = null, muted = false, musicMuted = false; // controlados pelas Configurações
let sfxBus = null, musBus = null, revIn = null, noiseBuf = null, amb = null;
function ac(){
  if(!actx){
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    const master = actx.createGain(); master.gain.value = .9; comp.connect(master); master.connect(actx.destination);
    sfxBus = actx.createGain(); sfxBus.gain.value = muted ? 0 : 1; sfxBus.connect(comp);
    musBus = actx.createGain(); musBus.gain.value = musicMuted ? 0 : .5; musBus.connect(comp);
    const rev = actx.createConvolver(), len = Math.floor(actx.sampleRate * 2.6), ir = actx.createBuffer(2, len, actx.sampleRate);
    for(let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for(let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir; revIn = actx.createGain(); revIn.gain.value = .5; revIn.connect(rev);
    const rg = actx.createGain(); rg.gain.value = .45; rev.connect(rg); rg.connect(comp);
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for(let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    initAmbience(); applySettings();
  }
  if(actx.state === "suspended" && !document.hidden) actx.resume();
  return actx;
}
function sendRev(a, g, amt){ if(!amt) return; const s = a.createGain(); s.gain.value = amt; g.connect(s); s.connect(revIn); }
function tone(f, d, type = "square", v = .07, slide = 0, delay = 0, rv = 0){
  if(muted) return;
  try{
    const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(sfxBus); sendRev(a, g, rv);
    o.start(t); o.stop(t + d + .02);
  }catch(e){}
}
function noise(d, v = .1, delay = 0, ftype = "", freq = 1000, q = 1, rv = 0){
  if(muted) return;
  try{
    const a = ac(), t = a.currentTime + delay, s = a.createBufferSource(), g = a.createGain();
    s.buffer = noiseBuf; let node = s;
    if(ftype){ const f = a.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; f.Q.value = q; s.connect(f); node = f; }
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    node.connect(g); g.connect(sfxBus); sendRev(a, g, rv);
    s.start(t, Math.random() * Math.max(0, 1.95 - d)); s.stop(t + d + .02);
  }catch(e){}
}
const SFX = {
  swing(){ noise(.12, .14, 0, "bandpass", 1800, .8); tone(380, .1, "triangle", .04, -200); },
  shoot(){ tone(950, .09, "triangle", .06, -550); noise(.06, .05, 0, "highpass", 3000); },
  magic(){ tone(480, .2, "sine", .08, 520, 0, .4); tone(960, .2, "sine", .03, 900, .03, .4); },
  fire(){ noise(.35, .18, 0, "lowpass", 900); tone(220, .3, "sawtooth", .05, -130); },
  hit(){ tone(190, .07, "square", .05, -90); noise(.05, .08, 0, "bandpass", 900); },
  crit(){ tone(1200, .06, "square", .05); tone(1650, .08, "square", .05, 0, .05); noise(.08, .1, 0, "highpass", 2000); },
  hurt(){ tone(170, .22, "sawtooth", .09, -100); noise(.1, .1, 0, "lowpass", 700); },
  kill(){ tone(420, .22, "square", .05, -320); noise(.2, .08, .02, "lowpass", 1200); },
  coin(){ tone(988, .06, "square", .04); tone(1319, .12, "square", .04, 0, .06, .2); },
  item(){ tone(660, .08, "triangle", .07); tone(880, .14, "triangle", .07, 0, .08, .3); },
  level(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, "square", .045, 0, i * .09, .4)); tone(1047, .6, "triangle", .05, 0, .45, .5); },
  chest(){ tone(140, .25, "sawtooth", .03, 60); [392, 523, 659, 784].forEach((f, i) => tone(f, .18, "triangle", .07, 0, .15 + i * .08, .4)); },
  heal(){ [523, 659, 784].forEach((f, i) => tone(f, .35, "sine", .07, 0, i * .08, .5)); },
  blip(){ tone(720, .025, "square", .02); },
  buy(){ tone(1047, .07, "square", .04); tone(1568, .14, "square", .04, 0, .07, .2); },
  boss(){ tone(110, .8, "sawtooth", .1, -40, 0, .4); tone(82, 1, "sawtooth", .09, 0, .3, .4); noise(1, .12, 0, "lowpass", 300); },
  roar(){ tone(140, .9, "sawtooth", .1, -70, 0, .3); tone(95, .9, "square", .06, -40, .05); noise(.8, .12, 0, "bandpass", 500, .7); },
  slam(){ noise(.5, .3, 0, "lowpass", 500); tone(90, .45, "sine", .2, -50); },
  deny(){ tone(180, .14, "square", .05); },
  click(){ tone(600, .04, "triangle", .05); },
  page(){ noise(.15, .05, 0, "highpass", 2500); },
  step(s){ const f = s === "=" ? 1300 : s === "P" ? 2600 : 650; noise(.045, s === "P" ? .07 : .045, 0, "bandpass", f * rand(.85, 1.15), 1.5); },
  squish(){ tone(160, .12, "sine", .05, 200); },
  growl(){ tone(85, .5, "sawtooth", .05, 20); noise(.4, .05, 0, "lowpass", 300); },
  cackle(){ [0, .09, .18].forEach((d, i) => tone(520 + i * 60, .07, "square", .03, 200, d)); },
  thunder(){ noise(1.9, .35, 0, "lowpass", 220, .7, .5); tone(55, 1.6, "sine", .12, -20, .05); },
  boom(){ tone(70, 1.2, "sine", .3, -35, 0, .5); noise(1, .25, 0, "lowpass", 400, 1, .6); },
  whoosh(){ noise(.6, .12, 0, "bandpass", 600, .6, .4); },
  screech(){ tone(2600, .14, "square", .02, 900); tone(3100, .1, "square", .015, -600, .08); },
  grunt(){ tone(110, .25, "sawtooth", .06, -30); noise(.2, .06, 0, "lowpass", 400); },
  howl(){ tone(380, 1.1, "sine", .06, 260, 0, .4); tone(570, .9, "sine", .03, 200, .15, .4); },
  cast(){ tone(300, .5, "sine", .04, 500, 0, .4); tone(600, .5, "triangle", .02, 400, .05, .4); },
  interrupt(){ tone(900, .08, "square", .05, -600); noise(.15, .08, 0, "highpass", 2000); },
  fuse(){ noise(.25, .03, 0, "highpass", 4000); },
  hiss(){ noise(.35, .07, 0, "highpass", 3500, .6); tone(1800, .12, "sawtooth", .012, -900); },
  elite(){ [392, 494, 587].forEach((f, i) => tone(f, .25, "square", .035, 0, i * .07, .4)); }
};
/* ---------- Vibração ----------
   No app Android usa o plugin @capacitor/haptics (o WebView sozinho não vibra sem permissão).
   No navegador cai no navigator.vibrate. */
let HAPT = undefined, hapT = 0;
function hapPlugin(){
  if(HAPT !== undefined) return HAPT;
  HAPT = null;
  try{ const C = window.Capacitor; if(C && C.isNativePlatform && C.isNativePlatform()) HAPT = (C.Plugins && C.Plugins.Haptics) || (C.registerPlugin ? C.registerPlugin("Haptics") : null); }catch(e){}
  return HAPT;
}
function vibrate(ms){
  if(!SET.vib) return;
  try{ const H = hapPlugin(); if(H){ H.vibrate({ duration: Math.round(ms) }).catch(() => {}); return; } navigator.vibrate && navigator.vibrate(ms); }catch(e){}
}
/* kind: tick (acerto), light, medium, heavy, success (conquista/nível), warn (perigo) */
const HAP_WEB = { tick: 8, light: 15, medium: 30, heavy: 70, success: [40, 60, 40, 60, 90], warn: [80, 50, 80] };
function haptic(kind){
  if(!SET.vib) return;
  const now = performance.now();
  if((kind === "tick" || kind === "light") && now - hapT < 90) return; // não vira "motorzinho" em combos
  hapT = now;
  try{
    const H = hapPlugin();
    if(H){
      if(kind === "success") H.notification({ type: "SUCCESS" }).catch(() => {});
      else if(kind === "warn") H.notification({ type: "WARNING" }).catch(() => {});
      else H.impact({ style: kind === "heavy" ? "HEAVY" : kind === "medium" ? "MEDIUM" : "LIGHT" }).catch(() => {});
      return;
    }
    navigator.vibrate && navigator.vibrate(HAP_WEB[kind] || 20);
  }catch(e){}
}

/* Ambiente: chuva, vento, pássaros, grilos, coruja */
function initAmbience(){
  const a = actx;
  const mk = (type, f, q) => { const src = a.createBufferSource(); src.buffer = noiseBuf; src.loop = true; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = a.createGain(); g.gain.value = 0; src.connect(fl); fl.connect(g); g.connect(sfxBus); src.start(); return { g, fl }; };
  amb = { rain: mk("bandpass", 2200, .4), wind: mk("lowpass", 380, .7), birdT: 2, critT: 1, owlT: 8 };
}
function updateAmbience(dt){
  if(!amb || !actx) return;
  const w = G.wx, A = G.area, t = actx.currentTime, on = !G.scene && (G.mode === "play" || G.mode === "dialog" || G.mode === "panel") && A;
  amb.rain.g.gain.setTargetAtTime(on ? w.rain * .16 : 0, t, .5);
  amb.wind.g.gain.setTargetAtTime(on ? (.012 + w.wind * .06) * (A && A.dark ? 1.4 : 1) : 0, t, .8);
  amb.wind.fl.frequency.setTargetAtTime(300 + Math.sin(G.t * .4) * 120 + w.wind * 220, t, .5);
  if(!on || muted) return;
  if(!A.dark && w.rain < .3){ amb.birdT -= dt; if(amb.birdT <= 0){ amb.birdT = rand(2, 6); chirp(); } }
  if(A.dark && !A.indoor){ amb.critT -= dt; if(amb.critT <= 0){ amb.critT = rand(.6, 2); cricket(); } amb.owlT -= dt; if(amb.owlT <= 0){ amb.owlT = rand(12, 25); owl(); } }
}
function chirp(){ const n = randi(2, 5), base = rand(2400, 3800); for(let i = 0; i < n; i++) tone(base * rand(.9, 1.15), .06, "sine", .016, rand(-800, 900), i * rand(.08, .14), .3); }
function cricket(){ const f = rand(4200, 4800); for(let i = 0; i < 6; i++) tone(f, .02, "square", .005, 0, i * .04); }
function owl(){ tone(420, .35, "sine", .03, -40, 0, .6); tone(380, .5, "sine", .03, -40, .45, .6); }

/* ---------- Música: sintetizador + sequenciador ---------- */
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(n){ const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function chordNotes(name, oct = 3){ const m = /^([A-G][#b]?)(m?)$/.exec(name); const r = midi(m[1] + oct); return [r, r + (m[2] ? 3 : 4), r + 7]; }
function mel(str){ const ev = {}; let s = 0; for(const tok of str.replace(/\|/g, " ").split(/\s+/).filter(Boolean)){ const [n, l] = tok.split(":"); if(n !== "-") ev[s] = [midi(n), +l]; s += +l; } return { ev, len: s }; }

function voice(T, type, freq, t, d, v, o = {}){
  const a = actx, osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if(o.detune) osc.detune.value = o.detune;
  if(o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + (o.slideT || d));
  let node = osc;
  const att = o.att || .01, rel = o.rel || .1;
  if(o.lp){ const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(o.lp, t); if(o.lpEnv){ f.frequency.linearRampToValueAtTime(o.lpEnv, t + att + .06); f.frequency.linearRampToValueAtTime(o.lp * 1.3, t + Math.max(att + .1, d)); } f.Q.value = o.q || .7; osc.connect(f); node = f; }
  const end = o.decay ? t + att + o.decay : t + d + rel;
  if(o.vib){ const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vib; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * .012, t + .3); l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(end + .05); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att);
  if(o.decay) g.gain.exponentialRampToValueAtTime(Math.max(.00001, v * .001), end);
  else { g.gain.setValueAtTime(v, Math.max(t + att, t + d)); g.gain.linearRampToValueAtTime(0, end); }
  node.connect(g); g.connect(T.out);
  if(o.rv){ const s = a.createGain(); s.gain.value = o.rv; g.connect(s); s.connect(T.rv); }
  osc.start(t); osc.stop(end + .05);
}
function drumNoise(T, t, d, v, type, f, rv = .15){
  const a = actx, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(T.out);
  if(rv){ const sg = a.createGain(); sg.gain.value = rv; g.connect(sg); sg.connect(T.rv); }
  s.start(t, Math.random()); s.stop(t + d + .05);
}
const I = {
  pad(T, t, notes, d, v = .03){ for(const m of notes) for(const dt of [-8, 8]) voice(T, "sawtooth", mf(m), t, d, v, { detune: dt, lp: 900, att: .6, rel: .9, rv: .6 }); },
  choir(T, t, notes, d, v = .025){ for(const m of notes) voice(T, "sawtooth", mf(m), t, d, v, { lp: 1300, q: 3, att: .8, rel: 1, vib: 4.5, rv: .9 }); },
  brass(T, t, m, d, v = .08){ voice(T, "sawtooth", mf(m), t, d, v, { lp: 500, lpEnv: 2600, att: .05, rel: .15, vib: 5.5, rv: .4 }); voice(T, "square", mf(m - 12), t, d, v * .3, { lp: 700, att: .05, rel: .15 }); },
  str(T, t, m, v = .04){ voice(T, "sawtooth", mf(m), t, .1, v, { lp: 2000, att: .005, decay: .22, rv: .25 }); },
  bass(T, t, m, d, v = .11){ voice(T, "triangle", mf(m), t, d, v, { rel: .1 }); voice(T, "sawtooth", mf(m), t, d, v * .22, { lp: 300, rel: .1 }); },
  pluck(T, t, m, v = .05){ voice(T, "triangle", mf(m), t, .1, v, { att: .003, decay: .7, rv: .3 }); voice(T, "square", mf(m + 12), t, .1, v * .12, { lp: 2500, att: .003, decay: .15 }); },
  flute(T, t, m, d, v = .05){ voice(T, "sine", mf(m), t, d, v, { att: .06, rel: .12, vib: 5, rv: .45 }); voice(T, "triangle", mf(m), t, d, v * .25, { att: .06, rel: .12 }); },
  bell(T, t, m, v = .04){ voice(T, "sine", mf(m), t, .1, v, { att: .003, decay: 2.2, rv: .8 }); voice(T, "sine", mf(m) * 2.76, t, .1, v * .25, { att: .003, decay: .8, rv: .8 }); },
  kick(T, t, v = .45){ voice(T, "sine", 130, t, .1, v, { slide: 42, slideT: .12, att: .002, decay: .35 }); },
  taiko(T, t, v = .4){ voice(T, "sine", 95, t, .1, v, { slide: 48, slideT: .2, att: .003, decay: .7, rv: .5 }); drumNoise(T, t, .25, v * .3, "lowpass", 600, .4); },
  snare(T, t, v = .16){ drumNoise(T, t, .16, v, "highpass", 1400); voice(T, "triangle", 190, t, .1, v * .5, { slide: 150, att: .002, decay: .1 }); },
  hat(T, t, v = .035){ drumNoise(T, t, .04, v, "highpass", 7000, 0); },
  cym(T, t, v = .06){ drumNoise(T, t, 1.4, v, "highpass", 5000, .6); }
};

const TRACKS = {
  // Tema épico (abertura)
  title: { bpm: 84, bars: 16, chords: "Dm Bb F C Dm Bb Gm A Dm Bb F C Gm Bb A A".split(" "),
    melody: mel("-:128 D5:6 A4:2 D5:4 E5:4 | F5:8 E5:4 D5:4 | C5:6 A4:2 C5:4 F5:4 | E5:8 D5:4 C5:4 | D5:6 Bb4:2 D5:4 G5:4 | F5:8 D5:4 F5:4 | E5:6 C#5:2 E5:4 A5:4 | A5:16"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]), B = bar >= 8, r = ch[0];
      if(i === 0){ I.pad(T, t, ch.map(n => n + 12), sd * 16); if(B) I.choir(T, t, [ch[0] + 12, ch[2] + 12, ch[1] + 24], sd * 16); I.bass(T, t, r - 12, sd * 8); if(B && bar % 4 === 0) I.cym(T, t); }
      if(i === 8) I.bass(T, t, r - 12, sd * 7);
      const pat = [0, 0, 7, 0, 12, 0, 7, 0, 0, 0, 7, 0, 12, 7, ch[1] - r, 7];
      if(B || i % 2 === 0) I.str(T, t, r + 12 + pat[i], B ? .038 : .028);
      if(!B){ if(i === 0 || i === 8) I.taiko(T, t, i === 0 ? .4 : .25); if(bar % 2 === 1 && i === 14) I.taiko(T, t, .2); }
      else { if([0, 6, 8, 11].includes(i)) I.kick(T, t, .38); if(i === 4 || i === 12) I.snare(T, t); if(i % 2 === 0) I.hat(T, t); if(bar === 15 && i >= 8) I.taiko(T, t, .15 + (i - 8) * .04); }
      const m = this.melody.ev[bar * 16 + i]; if(m) I.brass(T, t, m[0], m[1] * sd * .95);
    } },
  // Vila: pastoral
  vila: { bpm: 96, bars: 8, chords: "F C Dm Bb F C Bb C".split(" "),
    melody: mel("A4:4 C5:4 F5:6 E5:2 | D5:4 C5:4 G4:8 | A4:4 D5:4 F5:4 E5:4 | D5:8 Bb4:4 C5:4 | A4:4 C5:4 F5:4 G5:4 | A5:4 G5:4 E5:8 | F5:4 D5:4 Bb4:4 D5:4 | C5:12 -:4"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i === 0){ I.bass(T, t, ch[0] - 12, sd * 6, .07); I.pad(T, t, ch.map(n => n + 12), sd * 16, .014); }
      if(i === 8) I.bass(T, t, ch[2] - 12, sd * 6, .06);
      if(i % 2 === 0){ const k = [0, 1, 2, 1, 0, 1, 2, 1][i / 2]; I.pluck(T, t, ch[k] + 12 + (i === 4 ? 12 : 0), .04); }
      if(i % 4 === 2) I.hat(T, t, .012);
      const m = this.melody.ev[bar * 16 + i]; if(m) I.flute(T, t, m[0], m[1] * sd * .9, .045);
    } },
  // Campos: aventura
  campos: { bpm: 112, bars: 8, chords: "D C G D D C G A".split(" "),
    melody: mel("F#5:2 E5:2 D5:4 A4:4 D5:4 | E5:4 G5:4 E5:4 C5:4 | D5:6 B4:2 G4:4 B4:4 | A4:12 -:4 | F#5:2 G5:2 A5:4 F#5:4 D5:4 | E5:4 G5:4 C6:4 G5:4 | B5:4 A5:4 G5:4 E5:4 | E5:4 C#5:4 A4:8"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i % 4 === 0) I.bass(T, t, (i % 8 === 0 ? ch[0] : ch[2]) - 12, sd * 3, .08);
      if(i === 0) I.pad(T, t, ch.map(n => n + 12), sd * 16, .013);
      I.pluck(T, t, ch[i % 3] + 12 + (i % 6 === 5 ? 12 : 0), i % 2 ? .02 : .035);
      if(i === 0 || i === 8) I.kick(T, t, .28); if(i === 4 || i === 12) I.snare(T, t, .08); if(i % 2 === 0) I.hat(T, t, .022);
      const m = this.melody.ev[bar * 16 + i]; if(m){ I.flute(T, t, m[0], m[1] * sd * .9, .04); I.brass(T, t, m[0] - 12, m[1] * sd * .9, .022); }
    } },
  // Floresta: misteriosa
  floresta: { bpm: 70, bars: 8, chords: "Am Am F F Dm Dm E E".split(" "), bells: { 0: "E5", 2: "C5", 4: "D5", 6: "G#4", 7: "B4" },
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i === 0){ if(bar % 2 === 0) I.pad(T, t, [ch[0], ch[1] + 12, ch[2]], sd * 32, .026); I.bass(T, t, ch[0] - 12, sd * 12, .05); }
      if(i === 0 || i === 3) I.taiko(T, t, i === 0 ? .16 : .09);
      if([0, 3, 6, 10, 13].includes(i) && Math.random() < .7) I.pluck(T, t, ch[randi(0, 2)] + 24, .022);
      if(i === 8 && this.bells[bar]) I.bell(T, t, midi(this.bells[bar]), .035);
    } },
  // Chefe: batalha
  boss: { bpm: 150, bars: 8, chords: "Em Em C D Em Em C B".split(" "),
    melody: mel("-:64 E5:4 G5:4 B5:4 A5:2 G5:2 | F#5:8 E5:4 D5:4 | E5:4 C5:4 G5:4 E5:4 | D#5:8 F#5:8"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i % 2 === 0) I.bass(T, t, ch[0] - 12 + (i % 8 === 6 ? 12 : 0), sd * 1.6, .1);
      I.str(T, t, ch[0] + 12 + [0, 7, 12, 7][i % 4], .028);
      if([0, 3, 6].includes(i)) I.brass(T, t, ch[0] + 12, sd * 1.5, .045);
      if(i === 0 && bar % 4 === 0) I.cym(T, t);
      if([0, 4, 8, 10, 12].includes(i)) I.kick(T, t, .36); if(i === 4 || i === 12) I.snare(T, t, .15); if(i % 2 === 1) I.hat(T, t, .028);
      if(bar === 7 && i >= 8) I.taiko(T, t, .2 + (i - 8) * .03);
      if(i === 0) I.pad(T, t, ch.map(n => n + 12), sd * 16, .018);
      const m = this.melody.ev[bar * 16 + i]; if(m) I.brass(T, t, m[0], m[1] * sd * .95, .075);
    } },
  // Noite: noturno calmo (vila e campos à noite)
  noite: { bpm: 64, bars: 8, chords: "Am F C G Am F Dm E".split(" "),
    melody: mel("E5:8 C5:4 D5:4 | A4:12 -:4 | G4:4 C5:4 E5:8 | D5:12 -:4 | E5:8 A5:4 G5:4 | F5:8 C5:8 | D5:6 E5:2 F5:4 A5:4 | G#5:12 -:4"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i === 0){ I.pad(T, t, ch.map(n => n + 12), sd * 16, .016); I.bass(T, t, ch[0] - 12, sd * 14, .045); }
      if(i % 4 === 0) I.pluck(T, t, ch[(i / 4) % 3] + 12, .022);
      if(i === 10 && bar % 2 === 1) I.bell(T, t, ch[2] + 24, .018);
      const m = this.melody.ev[bar * 16 + i]; if(m) I.flute(T, t, m[0], m[1] * sd * .95, .03);
    } },
  // Masmorra: tensão (Toca dos Goblins)
  masmorra: { bpm: 76, bars: 8, chords: "Dm Dm Bb A Dm Dm Gm A".split(" "),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar], 2);
      if(i === 0){ I.pad(T, t, [ch[0] + 12, ch[2] + 12], sd * 16, .022); I.bass(T, t, ch[0], sd * 15, .07); }
      if(i === 0 || i === 6 || i === 10) I.taiko(T, t, i === 0 ? .22 : .12);
      if(i % 2 === 0) I.str(T, t, ch[0] + 24 + (i % 4 === 2 ? 1 : 0), .018);
      if(i === 12 && Math.random() < .6) I.bell(T, t, ch[0] + 36 + randi(0, 2) * 3, .02);
      if(bar === 7 && i >= 12) I.snare(T, t, .05);
    } },
  // Ruínas: mística e antiga
  ruinas: { bpm: 80, bars: 8, chords: "Em F Em D Em F G F".split(" "),
    melody: mel("B4:8 C5:4 B4:4 | A4:8 G4:8 | B4:4 E5:4 D5:4 C5:4 | B4:12 -:4 | G5:8 F5:4 E5:4 | D5:8 C5:8 | B4:4 C5:4 D5:4 F5:4 | E5:12 -:4"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i === 0){ I.choir(T, t, ch.map(n => n + 12), sd * 16, .016); I.bass(T, t, ch[0] - 12, sd * 12, .06); }
      if(i % 2 === 0) I.pluck(T, t, ch[[0, 1, 2, 1, 2, 0, 1, 2][i / 2]] + 12 + (i === 6 ? 12 : 0), .024);
      if(i === 0 || i === 8) I.taiko(T, t, .1);
      if(i === 4 && bar % 4 === 0) I.bell(T, t, ch[2] + 24, .025);
      const m = this.melody.ev[bar * 16 + i]; if(m) I.flute(T, t, m[0], m[1] * sd * .9, .035);
    } },
  // Fanfarra de vitória (toca uma vez)
  vitoria: { bpm: 100, bars: 4, once: true, chords: "D G A D".split(" "),
    melody: mel("D5:2 D5:2 D5:2 D5:2 A5:8 | G5:4 F#5:4 E5:4 G5:4 | F#5:4 E5:4 C#5:4 E5:4 | D5:16"),
    step(T, t, bar, i, sd){
      const ch = chordNotes(this.chords[bar]);
      if(i === 0){ I.pad(T, t, ch.map(n => n + 12), sd * 16, .028); I.choir(T, t, ch.map(n => n + 12), sd * 16, .022); I.taiko(T, t, .35); I.bass(T, t, ch[0] - 12, sd * 14); if(bar === 0 || bar === 3) I.cym(T, t); }
      if(i === 8) I.taiko(T, t, .2);
      const m = this.melody.ev[bar * 16 + i]; if(m) I.brass(T, t, m[0], m[1] * sd * .95, .085);
    } }
};
const music = {
  name: null, cur: null, T: null, step: 0, next: 0, timer: null,
  play(name){
    if(this.name === name) return;
    this.name = name; this.since = G.t; const a = ac();
    if(this.T){ const old = this.T; old.out.gain.setTargetAtTime(0, a.currentTime, .4); old.rv.gain.setTargetAtTime(0, a.currentTime, .4); setTimeout(() => { try{ old.out.disconnect(); old.rv.disconnect(); }catch(e){} }, 4000); }
    this.T = null; this.cur = null;
    if(!name) return;
    const out = a.createGain(), rv = a.createGain();
    out.gain.value = 0; out.gain.setTargetAtTime(1, a.currentTime, .3); out.connect(musBus); rv.connect(revIn);
    this.T = { out, rv }; this.cur = TRACKS[name]; this.step = 0; this.next = a.currentTime + .1;
    if(!this.timer) this.timer = setInterval(() => this.tick(), 25);
  },
  tick(){
    if(!this.cur || !actx || actx.state !== "running") return;
    if(musicMuted || this.next < actx.currentTime - .25){ this.next = actx.currentTime + .05; if(musicMuted) return; }
    const tr = this.cur, sd = 60 / tr.bpm / 4, total = tr.bars * 16;
    while(this.next < actx.currentTime + .15){
      if(tr.once && this.step >= total){ this.cur = null; this.name = null; break; }
      const s = this.step % total;
      try{ tr.step(this.T, this.next, Math.floor(s / 16), s % 16, sd); }catch(e){ console.error(e); }
      this.step++; this.next += sd;
    }
  }
};
