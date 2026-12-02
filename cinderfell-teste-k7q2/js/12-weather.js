"use strict";
/* =========================================================
   CLIMA E VIDA AMBIENTE
   ========================================================= */
const WX_NAMES = { sol: "☀️ O sol apareceu", nublado: "☁️ O céu fechou", chuva: "🌧️ Começou a chover", vento: "🍃 O vento ficou forte", neblina: "🌫️ Uma névoa cobre a floresta", tempestade: "⛈️ Uma tempestade se aproxima!" };
function pickWeather(A, announce){
  const opts = A.dark ? ["neblina", "neblina", "chuva", "tempestade"] : ["sol", "sol", "nublado", "chuva", "vento"];
  let n = pick(opts); if(n === G.wx.type) n = pick(opts);
  G.wx.type = n; G.wx.timer = rand(70, 120); G.wx.group = A.dark ? "f" : "o";
  if(announce) toast(WX_NAMES[n]);
}
function updateWeather(dt){
  const w = G.wx, A = G.area; if(!A) return;
  if(w.group !== (A.dark ? "f" : "o")) pickWeather(A, false);
  if(G.mode === "play" && !A.indoor){ w.timer -= dt; if(w.timer <= 0) pickWeather(A, true); }
  const T = A.indoor ? [0, 0, 0, 0, 0] : { sol: [0, .05, .2, 0, 1], nublado: [0, .7, .45, 0, 0], chuva: [.75, .8, .55, .1, 0], vento: [0, .35, 1, 0, .6], neblina: [0, .3, .15, .9, 0], tempestade: [1, 1, .9, .3, 0] }[w.type];
  const k = Math.min(1, dt * .35);
  w.rain += (T[0] - w.rain) * k; w.cloud += (T[1] - w.cloud) * k; w.wind += (T[2] - w.wind) * k;
  w.fog += (T[3] + (A.dark && !A.indoor ? .35 : 0) + (A.webs && isNight() ? .55 : 0) - w.fog) * k; w.sun += (T[4] - w.sun) * k;
  w.flash = Math.max(0, w.flash - dt * 3);
  if(w.rain > .6 && G.mode === "play"){ w.thunderT -= dt; if(w.thunderT <= 0){ w.thunderT = w.type === "tempestade" ? rand(6, 14) : rand(16, 32); w.flash = 1; setTimeout(() => SFX.thunder(), rand(250, 1100)); } }
  const want = Math.floor(w.rain * (SET.eco ? 70 : 200) * clamp(W * H / 350000, .5, 1.3));
  while(w.drops.length < want) w.drops.push({ x: rand(-80, W), y: rand(-H, 0), s: rand(520, 760), l: rand(8, 15) });
  if(w.drops.length > want) w.drops.length = want;
  const wv = 50 + w.wind * 140;
  for(const d of w.drops){ d.y += d.s * dt; d.x += wv * dt; if(d.y > H){ if(Math.random() < .35) w.spl.push({ x: d.x, y: rand(H * .15, H), t: .22 }); d.y = rand(-60, 0); d.x = rand(-100, W); } }
  for(const sp of w.spl) sp.t -= dt; w.spl = w.spl.filter(sp => sp.t > 0);
  const mw = A.w * TS, mh = A.h * TS;
  if(w.cloudsFor !== A.id){
    w.cloudsFor = A.id;
    w.clouds = Array.from({ length: 7 }, () => ({ x: rand(0, mw), y: rand(0, mh), r: rand(50, 110) }));
    w.fogs = Array.from({ length: 16 }, () => ({ x: rand(0, mw), y: rand(0, mh), r: rand(40, 90), s: rand(.5, 1.5) }));
  }
  for(const c of w.clouds){ c.x += (8 + w.wind * 25) * dt; c.y += 3 * dt; if(c.x - c.r > mw){ c.x = -c.r; c.y = rand(0, mh); } }
  for(const f of w.fogs){ f.x += (4 + w.wind * 10) * f.s * dt; if(f.x - f.r > mw){ f.x = -f.r * 2; f.y = rand(0, mh); } }
}
function spawnLife(){
  const A = G.area, n = A.indoor ? 8 : A.dark ? 30 : (A.id === "vila" ? 7 : 12);
  G.life = []; G.leaves = [];
  for(let i = 0; i < n; i++) G.life.push({ k: A.dark ? "fly" : "bfly", x: rand(0, A.w * TS), y: rand(0, A.h * TS), vx: 0, vy: 0, t: rand(0, 10), c: pick(["#ffffff", "#ffe066", "#ff9ec7", "#9ad0ff", "#ffb347"]) });
}
function updateLife(dt){
  const w = G.wx, A = G.area, mw = A.w * TS, mh = A.h * TS;
  for(const c of G.life){
    c.t += dt;
    if(c.k === "bfly"){ c.vx = clamp(c.vx + rand(-50, 50) * dt + w.wind * 8 * dt, -18, 18); c.vy = clamp(c.vy + rand(-50, 50) * dt, -14, 14); }
    else { c.vx = Math.sin(c.t * .7 + c.y * .01) * 7; c.vy = Math.cos(c.t * .5 + c.x * .01) * 6; }
    c.x = (c.x + c.vx * dt + mw) % mw; c.y = clamp(c.y + c.vy * dt, 0, mh);
  }
  const cam = G.cam, rate = A.dark ? 2.5 : 7 * Math.max(0, w.wind - .4);
  if(G.leaves.length < 30 && Math.random() < dt * rate) G.leaves.push({ x: cam.x + rand(-40, cam.vw), y: cam.y + rand(-10, cam.vh * .6), vx: 15 + w.wind * 45, vy: rand(10, 22), t: rand(0, 6), life: 6, c: pick(A.dark ? ["#2b6a2e", "#8a5a2b", "#a5703a"] : ["#4c9a40", "#e0a030", "#c0602a"]) });
  for(const l of G.leaves){ l.t += dt; l.life -= dt; l.x += (l.vx + Math.sin(l.t * 3) * 15) * dt; l.y += l.vy * dt; }
  G.leaves = G.leaves.filter(l => l.life > 0);
  for(const ch of A.chimneys){ ch.t = (ch.t || 0) - dt; if(ch.t <= 0){ ch.t = .4; G.smoke.push({ x: ch.x + rand(-1, 1), y: ch.y, r: 1.5, vy: -9, life: 2.4 }); } }
  for(const s of G.smoke){ s.life -= dt; s.y += s.vy * dt; s.x += (3 + w.wind * 12) * dt + Math.sin(s.life * 3) * .1; s.r += 2.6 * dt; }
  G.smoke = G.smoke.filter(s => s.life > 0);
}
