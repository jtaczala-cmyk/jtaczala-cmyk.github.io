/* Copyright (c) 2026 Stop60. All rights reserved. Musepote / Mysie Łapki / Mouse Paws – 60-second one-finger mouse catching with Magic. */
(function () {
'use strict';
var MH = window.MH || {}, A = window.MHArt, LANG = MH.lang || 'no', BASE = MH.base || '/', PLUM = A.PLUM, TAU = Math.PI * 2;
var BKEY = 's60_musepote_best', MKEY = 's60_musepote_mute';
var T = {
  no: {gold: 'Gullmus! +50', cheese: 'Ost! +4 s', trap: 'Felle! −10', thief: 'Nøstetyv! −15', fast: 'Raskere!', share: 'Jeg fikk {n} poeng i Musepote – klarer du mer? https://stop60.no/musepote/'},
  pl: {gold: 'Złota mysz! +50', cheese: 'Ser! +4 s', trap: 'Pułapka! −10', thief: 'Złodziej włóczki! −15', fast: 'Szybciej!', share: 'Mam {n} punktów w Mysich Łapkach – pobijesz mnie? https://stop60.no/musepote/pl/'},
  en: {gold: 'Golden mouse! +50', cheese: 'Cheese! +4 s', trap: 'Trap! −10', thief: 'Yarn thief! −15', fast: 'Faster!', share: 'I scored {n} points in Mouse Paws – can you beat me? https://stop60.no/musepote/en/'}
};
var TX = T[LANG] || T.en;
function $(id) { return document.getElementById(id); }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function easeOutBack(t) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
function count(path, title) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({path: path, title: title, event: true}); } catch (e) {} }

/* ---------- sound (synthesized, no files) ---------- */
var AC = null, master = null, noiseBuf = null, mute = ls(MKEY) === '1';
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .8; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, d, type, vol, slide, when) {
  if (mute) return; var a = ac(); if (!a) return; var t0 = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
  g.gain.setValueAtTime(vol || .15, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .03);
}
function noise(d, vol, f0, f1, when) {
  if (mute) return; var a = ac(); if (!a) return; var t0 = a.currentTime + (when || 0), s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noiseBuf; fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, t0); fl.frequency.exponentialRampToValueAtTime(f1, t0 + d);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t0); s.stop(t0 + d + .03);
}
var PENT = [523, 587, 659, 784, 880, 1047, 1175, 1319];
var SFX = {
  pounce: function () { noise(.13, .22, 2200, 500); },
  catch: function (c) { var f = PENT[Math.min(PENT.length - 1, c % PENT.length)]; tone(f * .5, .18, 'sine', .22, f * 1.5); tone(f, .14, 'triangle', .13, null, .07); },
  gold: function () { [880, 1175, 1568, 2093].forEach(function (f, i) { tone(f, .22, 'triangle', .13, null, i * .07); }); },
  cheese: function () { tone(260, .09, 'square', .09, 620); tone(1000, .18, 'triangle', .12, null, .09); tone(1500, .16, 'sine', .08, null, .15); },
  trap: function () { noise(.08, .4, 3500, 700); tone(130, .3, 'sawtooth', .18, 45, .02); },
  thief: function () { tone(520, .4, 'triangle', .12, 140); tone(300, .3, 'square', .05, 90, .1); },
  miss: function () { tone(190, .09, 'sine', .1, 120); },
  tick: function () { tone(1300, .05, 'square', .04); },
  fast: function () { tone(320, .35, 'sawtooth', .05, 1000); },
  start: function () { [523, 659, 784].forEach(function (f, i) { tone(f, .14, 'triangle', .12, null, i * .08); }); },
  end: function () { [784, 659, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, .2, 'triangle', .12, null, i * .11); }); },
  rec: function () { [1047, 1319, 1568, 2093, 1568, 2093].forEach(function (f, i) { tone(f, .16, 'triangle', .12, null, i * .09); }); }
};

/* ---------- canvas + layout ---------- */
var cv = $('c'), ctx = cv.getContext('2d'), bg = document.createElement('canvas'), bgc = bg.getContext('2d');
var W = 0, H = 0, DPR = 1, cell = 100, holes = [], home = {x: 0, y: 0}, mH = 120, mW = 85, yarnPos = {x: 0, y: 0}, wallH = 90, safeB = 0;
var img = new Image(); img.src = BASE + 'art/magic.webp?v=2'; var imgOk = false; img.onload = function () { imgOk = true; };
function safeTop() { var p = $('sat'); return p ? p.getBoundingClientRect().height : 0; }
function layout() {
  W = innerWidth; H = innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  var st = safeTop(), pb = $('sab') ? $('sab').getBoundingClientRect().height : 0; safeB = pb;
  var top = st + 62, mh = clamp(H * .2, 104, 175), avail = H - top - mh - pb - 4;
  cell = Math.max(60, Math.min(W / 3.15, avail / 3.0, 175));
  var rowH = cell * .95, gridH = .85 * cell + 2 * rowH + .25 * cell, y0 = top + (avail - gridH) / 2 + .85 * cell;
  holes = [];
  for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) holes.push({x: W / 2 + (c - 1) * cell, y: y0 + r * rowH, rx: cell * .39, ry: cell * .15});
  mH = Math.min(mh * .94, cell * 1.2); mW = mH * 252 / 354;
  home.x = W / 2 - mW * .45; home.y = H - pb - 10;
  yarnPos.x = home.x + mW * .78; yarnPos.y = home.y - cell * .17;
  wallH = Math.max(st + 70, H * .13);
  bg.width = cv.width; bg.height = cv.height; bgc.setTransform(DPR, 0, 0, DPR, 0, 0);
  var rugX = W / 2 - 1.5 * cell - cell * .32, rugY = holes[0].y - cell * 1.05, rugW = 3 * cell + cell * .64, rugH = (holes[8].y - holes[0].y) + cell * 1.35;
  A.scene(bgc, W, H, {wallH: wallH, cell: cell, rug: {x: rugX, y: rugY, w: rugW, h: rugH}});
  if (!st_.running) { mg.x = home.x; mg.y = home.y; }
}

/* ---------- state ---------- */
var st_ = {state: 'menu', running: false, paused: false};
var G = {t: 0, left: 60, score: 0, combo: 0, maxCombo: 0, lastCatch: -9, caught: 0, lastMult: 1, spawn: 0.6, sinceGold: 0, sinceCheese: 0, speedMark: 0, tickAt: 99, yarnGone: 0, yarnHop: 0, shake: 0, flash: 0, flashCol: '255,255,255', comboPop: 0, lastVar: -1, over: false};
var items = [], fx = [], ps = [], fl = [], pw = [], pend = null, best = +ls(BKEY) || 0;
var mg = {x: 0, y: 0, state: 'home', t: 0, dur: .2, fx: 0, fy: 0, tx: 0, ty: 0, arc: 0, hold: 0, shake: 0, sq: 0, dir: 1};

function diff() { return clamp(G.t / 60, 0, 1.15); }
function life() { return lerp(1.55, .62, clamp(diff(), 0, 1)); }
function interval() { return lerp(.82, .27, clamp(diff(), 0, 1)); }
function maxActive() { return 1 + Math.floor(clamp(diff(), 0, 1) * 3.6); }
function cnt(k) { var n = 0; for (var i = 0; i < items.length; i++) if (items[i].kind === k) n++; return n; }
function lift(it) { var a = it.age, d = .2; if (a < d) return clamp(easeOutBack(a / d), 0, 1.08); if (a < it.life - .18) return 1; return clamp(1 - (a - (it.life - .18)) / .18, 0, 1); }

function spawn(forceKind, forceHole) {
  var free = []; for (var i = 0; i < 9; i++) { var used = false; for (var j = 0; j < items.length; j++) if (items[j].h === i) used = true; if (pend && pend.h === i) used = true; if (!used) free.push(i); }
  if (!free.length) return null;
  var kind = forceKind || 'mouse';
  if (!forceKind && G.t > .9) {
    var opts = [['mouse', 72]];
    if (G.t > 5 && cnt('trap') < 2) opts.push(['trap', 11 + diff() * 6]);
    if (G.t > 8 && !cnt('golden') && G.sinceGold > 9) opts.push(['golden', 7]);
    if (!cnt('cheese') && G.sinceCheese > 11 && G.left < 52) opts.push(['cheese', 8]);
    if (G.t > 11 && !cnt('sneaky')) opts.push(['sneaky', 9 + diff() * 5]);
    var tot = 0; opts.forEach(function (o) { tot += o[1]; }); var r = Math.random() * tot; for (var k = 0; k < opts.length; k++) { r -= opts[k][1]; if (r <= 0) { kind = opts[k][0]; break; } }
  }
  var h = forceHole != null ? forceHole : free[Math.floor(Math.random() * free.length)], L = life();
  var mul = {mouse: 1, golden: .74, cheese: 1.15, trap: 1.25, sneaky: .95}[kind];
  var it = {h: h, kind: kind, pal: A.PAL[Math.floor(Math.random() * A.PAL.length)], age: 0, life: Math.max(.5, L * mul), locked: false, ph: Math.random() * 6};
  items.push(it); if (kind === 'golden') G.sinceGold = 0; if (kind === 'cheese') G.sinceCheese = 0; return it;
}

/* ---------- effects ---------- */
function addP(o) { ps.push(o); }
function burst(x, y, n, o) {
  for (var i = 0; i < n; i++) { var a = rnd(0, TAU), s = rnd(o.s0 || 80, o.s1 || 240);
    addP({x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0), g: o.g == null ? 520 : o.g, life: rnd(.45, .9), max: .9, type: o.type || 'star', col: (o.cols ? o.cols[i % o.cols.length] : '#FFE03A'), r: rnd(o.r0 || 5, o.r1 || 10), rot: rnd(0, TAU), vr: rnd(-8, 8)}); }
}
function floatText(x, y, txt, col, size) { fl.push({x: x, y: y, txt: txt, col: col || '#fff', t: 0, dur: .75, size: size || 18}); }
var barT = 0;
function bar(txt, kind) { var b = $('bar'); b.textContent = txt; b.className = 'on' + (kind ? ' ' + kind : ''); clearTimeout(barT); barT = setTimeout(function () { b.className = ''; }, 1800); }
function holeTop(h) { return {x: holes[h].x, y: holes[h].y - cell * .25}; }

function ghost(it, variant) {
  var h = holes[it.h], u = cell * .34;
  fx.push({k: 'ghost', kind: it.kind, pal: it.pal, x: h.x, y: h.y - cell * .3, u: u, v: variant, t: 0, dur: [.95, 1.1, .8, 1.5][variant], vx: rnd(-1, 1) > 0 ? 1 : -1, bubble: false, popped: false});
}

/* ---------- resolve a pounce ---------- */
function resolve(p) {
  if (!p) return; var it = p.item, c = holeTop(p.h);
  if (!it) { if (p.tap) { G.combo = 0; G.shake = Math.max(G.shake, .16); G.flash = Math.max(G.flash, .12); G.flashCol = '255,90,110'; burst(c.x, c.y + cell * .15, 6, {type: 'puff', s0: 40, s1: 120, g: 0, r0: 8, r1: 14, cols: ['rgba(255,255,255,.8)']}); SFX.miss(); } return; }
  var idx = items.indexOf(it); if (idx >= 0) items.splice(idx, 1);
  if (it.kind === 'trap') {
    G.score = Math.max(0, G.score - 10); G.combo = 0; G.shake = .42; G.flash = .28; G.flashCol = '255,50,70'; mg.shake = .55; SFX.trap();
    fx.push({k: 'trap', x: holes[it.h].x, y: holes[it.h].y - cell * .2, u: cell * .34, t: 0, dur: .6});
    burst(c.x, c.y, 16, {type: 'star', cols: ['#FF3B3B', '#FFD23F', '#fff'], s0: 120, s1: 300, up: 90}); floatText(c.x, c.y - cell * .25, '−10', '#FF4D5E', 22); bar(TX.trap, 'bad'); popHud(); updHud(); return;
  }
  if (it.kind === 'cheese') {
    G.left = Math.min(90, G.left + 4); G.score += 10; SFX.cheese();
    burst(c.x, c.y, 14, {type: 'dot', cols: ['#FFD21F', '#FFE86B', '#F59B00'], s0: 80, s1: 220, up: 120, r0: 4, r1: 8});
    floatText(c.x, c.y - cell * .2, '+4 s', '#FFF37A', 19); bar(TX.cheese, 'good'); popHud(); updHud(); return;
  }
  var now = G.t; if (now - G.lastCatch > 1.6) G.combo = 0; G.combo++; G.lastCatch = now; G.maxCombo = Math.max(G.maxCombo, G.combo); G.caught++;
  var mult = 1 + Math.min(4, Math.floor((G.combo - 1) / 4)), base = it.kind === 'golden' ? 50 : it.kind === 'sneaky' ? 30 : 10, pts = base * mult;
  G.score += pts; G.comboPop = .45;
  var v = Math.floor(Math.random() * 4); if (v === G.lastVar) v = (v + 1) % 4; G.lastVar = v;
  if (it.kind === 'golden') { SFX.gold(); burst(c.x, c.y, 22, {type: 'star', cols: ['#FFE03A', '#fff', '#FFB300'], s0: 120, s1: 340, up: 130, r0: 6, r1: 13}); bar(TX.gold, 'gold'); v = 2; }
  else { SFX.catch(G.combo - 1); burst(c.x, c.y, 8 + Math.min(8, G.combo), {type: 'star', cols: ['#FFE03A', '#fff', '#FF9CC2'], s0: 70, s1: 200, up: 80, r0: 4, r1: 9}); }
  if (it.kind === 'sneaky') { G.yarnHop = .6; burst(c.x, c.y, 12, {type: 'star', cols: ['#7A5CFF', '#fff', '#FF7FB0'], up: 100}); }
  fx.push({k: 'pop', x: c.x, y: c.y, t: 0, dur: .32, r: cell * .28});
  ghost(it, v);
  var txt = '+' + pts + (mult > 1 ? ' ×' + mult : ''), col = mult >= 4 ? '#FF7AD9' : mult >= 2 ? '#FFE03A' : '#fff';
  floatText(c.x, c.y - cell * .35, txt, col, 18 + Math.min(5, mult));
  if (G.combo >= 2) floatText(c.x, c.y - cell * .62, '×' + G.combo, mult >= 2 ? '#FFE03A' : '#fff', 16 + Math.min(6, G.combo));
  if (mult > G.lastMult) burst(c.x, c.y, 12, {type: 'heart', cols: ['#FF5C93', '#FF9CC2'], s0: 60, s1: 180, up: 160, g: 200, r0: 6, r1: 10});
  G.lastMult = mult; popHud(); updHud();
}

/* ---------- Magic ---------- */
function landPoint(h) { var p = holes[h]; return {x: p.x, y: Math.min(H - safeB - 8, p.y + cell * .34)}; }
function pounce(h) {
  var p = landPoint(h); mg.fx = mg.x; mg.fy = mg.y; mg.tx = p.x; mg.ty = p.y; mg.state = 'air'; mg.t = 0;
  var d = Math.hypot(mg.tx - mg.fx, mg.ty - mg.fy); mg.dur = clamp(.08 + d / (W * 4.2), .1, .2); mg.arc = clamp(d * .22, 10, cell * .9); mg.dir = mg.tx >= mg.fx ? 1 : -1; mg.hold = 0;
}
function returnHome() { mg.fx = mg.x; mg.fy = mg.y; mg.tx = home.x; mg.ty = home.y; mg.state = 'back'; mg.t = 0; mg.dur = .38; mg.arc = cell * .5; mg.dir = home.x >= mg.x ? 1 : -1; }
function stampPaw(h) { var c = holeTop(h); pw.push({x: c.x, y: c.y + cell * .06, t: 0, rot: rnd(-.3, .3)}); }
function updMagic(dt) {
  mg.shake = Math.max(0, mg.shake - dt);
  if (mg.state === 'air' || mg.state === 'back') {
    mg.t += dt; var u = Math.min(1, mg.t / mg.dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    mg.x = lerp(mg.fx, mg.tx, e); mg.y = lerp(mg.fy, mg.ty, e) - Math.sin(Math.PI * u) * mg.arc;
    if (u >= 1) { mg.x = mg.tx; mg.y = mg.ty; mg.t = 0; if (mg.state === 'air') { mg.state = 'land'; if (pend) { stampPaw(pend.h); resolve(pend); pend = null; } } else mg.state = 'home'; }
  } else if (mg.state === 'land') {
    mg.t += dt; if (mg.t > .42 && !G.over) returnHome(); if (G.over && mg.t > .3) returnHome();
  }
}
function drawMagic(time) {
  var u = mg.state === 'air' || mg.state === 'back' ? Math.min(1, mg.t / mg.dur) : 0, sx = 1, sy = 1, rot = 0, oy = 0;
  if (mg.state === 'air' || mg.state === 'back') { var s = Math.sin(Math.PI * u); sy = 1 + .2 * s; sx = 1 - .1 * s; rot = mg.dir * .28 * s * (mg.state === 'air' ? 1 : .6); }
  else if (mg.state === 'land') { var q = Math.max(0, 1 - mg.t / .24); sy = 1 - .24 * q * Math.cos(mg.t * 30); sx = 1 + .16 * q * Math.cos(mg.t * 30); }
  else { sy = 1 + .018 * Math.sin(time * 2.6); sx = 1 - .01 * Math.sin(time * 2.6); if (G.over) oy = -Math.abs(Math.sin(time * 7)) * mH * .22; }
  if (mg.shake > 0) rot += Math.sin(time * 70) * .12 * (mg.shake / .5);
  var gy = mg.state === 'home' ? mg.y : Math.max(mg.y, mg.fy + (mg.ty - mg.fy) * (mg.state === 'air' ? Math.min(1, mg.t / mg.dur) : 1));
  ctx.save(); ctx.fillStyle = 'rgba(58,23,71,.3)'; ctx.beginPath(); ctx.ellipse(mg.x, (mg.state === 'air' || mg.state === 'back' ? lerp(mg.fy, mg.ty, u) : mg.y) - 2, mW * .46 * (1 - .25 * Math.sin(Math.PI * u)), mH * .05, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(mg.x, mg.y + oy); ctx.rotate(rot); ctx.scale(sx, sy);
  if (imgOk) {
    ctx.save(); ctx.shadowColor = 'rgba(255,196,80,.55)'; ctx.shadowBlur = Math.max(8, mW * .12);
    ctx.drawImage(img, -mW / 2, -mH, mW, mH); ctx.restore();
  }
  ctx.restore();
}

/* ---------- update ---------- */
function popHud() { var el = $('scoreV'); if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function updHud() { $('scoreV').textContent = G.score; var tl = Math.max(0, Math.ceil(G.left)); $('timeV').textContent = tl; $('tfill').style.width = clamp(G.left / 60, 0, 1) * 100 + '%'; $('hud').classList.toggle('low', G.left <= 10); var ch = $('comboHud'); if (ch) { if (G.combo >= 2 && st_.state === 'play') { ch.hidden = false; ch.textContent = '×' + G.combo; ch.classList.toggle('hot', G.combo >= 8); } else ch.hidden = true; } }
function update(dt) {
  if (st_.state === 'play') {
    G.t += dt; G.left -= dt; G.sinceGold += dt; G.sinceCheese += dt; G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt); G.comboPop = Math.max(0, G.comboPop - dt);
    if (G.t - G.lastCatch > 1.6 && G.combo) { G.combo = 0; G.lastMult = 1; }
    if (G.left <= 5 && Math.ceil(G.left) < G.tickAt) { G.tickAt = Math.ceil(G.left); if (G.tickAt > 0) SFX.tick(); }
    var mark = Math.floor(G.t / 15); if (mark > G.speedMark && G.left > 6) { G.speedMark = mark; bar(TX.fast, 'fast'); SFX.fast(); }
    G.spawn -= dt; if (G.spawn <= 0 && items.length < maxActive()) { spawn(); G.spawn = interval() * rnd(.7, 1.3); } else if (G.spawn <= 0) G.spawn = .12;
    if (G.left <= 0) { G.left = 0; endRound(); }
    updHud();
  }
  for (var i = items.length - 1; i >= 0; i--) { var it = items[i]; if (!it.locked) it.age += dt; if (it.age >= it.life) { items.splice(i, 1); if (it.kind === 'sneaky' && st_.state === 'play') startThief(it); } }
  updMagic(dt);
  for (i = fx.length - 1; i >= 0; i--) { var f = fx[i]; f.t += dt; if (f.k === 'ghost') updGhost(f, dt); if (f.k === 'thief') updThief(f, dt); if (f.t >= f.dur) fx.splice(i, 1); }
  for (i = ps.length - 1; i >= 0; i--) { var p = ps[i]; p.life -= dt; if (p.life <= 0) { ps.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.type === 'puff') { p.vx *= .93; p.r += 18 * dt; } }
  for (i = fl.length - 1; i >= 0; i--) { fl[i].t += dt; if (fl[i].t >= fl[i].dur) fl.splice(i, 1); }
  for (i = pw.length - 1; i >= 0; i--) { pw[i].t += dt; if (pw[i].t > .38) pw.splice(i, 1); }
  G.yarnHop = Math.max(0, G.yarnHop - dt); G.yarnGone = Math.max(0, G.yarnGone - dt);
}
function updGhost(f, dt) {
  var u = f.t / f.dur;
  if (f.v === 0) { if (f.t > .12) { f.vy = f.vy == null ? -520 : f.vy + 1500 * dt; f.y += f.vy * dt; f.x += f.vx * 70 * dt; } }
  else if (f.v === 2) { if (f.t > .08) { f.vy = f.vy == null ? -420 : f.vy; f.y += f.vy * dt; f.x += f.vx * 560 * dt; if (Math.random() < .5) addP({x: f.x, y: f.y, vx: 0, vy: 0, g: 0, life: .35, max: .35, type: 'dot', col: '#FFE03A', r: rnd(3, 6), rot: 0, vr: 0}); } }
  else if (f.v === 3) { f.y -= 90 * dt * (1 + u); f.x += Math.sin(f.t * 5) * 40 * dt; if (f.t > .9 && !f.popped) { f.popped = true; burst(f.x, f.y, 10, {type: 'heart', cols: ['#FF5C93', '#FFB0D0', '#fff'], s0: 60, s1: 200, up: 80, g: 120}); f.dur = f.t + .02; } }
  else if (f.v === 1) { if (f.t > .34) { f.y -= 70 * dt; f.x += Math.sin(f.t * 6) * 70 * dt * f.vx; } }
}
function updThief(f, dt) {
  var ph = f.t;
  if (ph < .55) { var u = ph / .55; f.x = lerp(f.x0, yarnPos.x, u); f.y = lerp(f.y0, yarnPos.y - cell * .1, u) - Math.abs(Math.sin(u * 9)) * cell * .09; }
  else { if (!f.grabbed) { f.grabbed = true; G.yarnGone = 4.2; G.score = Math.max(0, G.score - 15); G.combo = 0; G.lastMult = 1; G.shake = .32; G.flash = .22; G.flashCol = '255,70,90'; SFX.thief(); bar(TX.thief, 'bad'); floatText(yarnPos.x, yarnPos.y - cell * .4, '−15', '#FF4D5E', 19); burst(yarnPos.x, yarnPos.y, 6, {type: 'puff', s0: 30, s1: 100, g: 0, r0: 8, r1: 12, cols: ['rgba(255,255,255,.8)']}); popHud(); updHud(); }
    var u2 = clamp((ph - .62) / (f.dur - .62), 0, 1); f.x = lerp(yarnPos.x, W + cell, u2 * u2); f.y = yarnPos.y - cell * .1 - Math.abs(Math.sin(u2 * 10)) * cell * .08; }
}
function startThief(it) {
  var h = holes[it.h]; fx.push({k: 'thief', x0: h.x, y0: h.y - cell * .1, x: h.x, y: h.y - cell * .1, t: 0, dur: 1.5, u: cell * .3, grabbed: false});
}

/* ---------- draw ---------- */
function starP(p, a) { ctx.globalAlpha = a; A.star(ctx, p.x, p.y, p.r, p.rot, p.col, 1.6); }
function draw(time) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  var shx = 0, shy = 0; if (G.shake > 0 && !window.__noShake) { shx = Math.sin(time * 90) * 5 * G.shake / .35; shy = Math.cos(time * 77) * 4 * G.shake / .35; }
  ctx.save(); ctx.translate(shx, shy); ctx.drawImage(bg, 0, 0, W, H);
  var u = cell * .34;
  for (var i = 0; i < 9; i++) {
    var h = holes[i];
    /* hole back */
    var gr = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, h.rx); gr.addColorStop(0, '#120520'); gr.addColorStop(1, '#4A1D6E'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.rx, h.ry, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#B2601F'; ctx.stroke();
    var it = null; for (var j = 0; j < items.length; j++) if (items[j].h === i) it = items[j];
    if (it) {
      var lf = lift(it); ctx.save(); ctx.beginPath(); ctx.rect(h.x - cell, h.y - cell * 1.7, cell * 2, cell * 1.7 + h.ry * .1); ctx.clip();
      var cy = h.y + u * 1.35 - lf * (u * 1.7), wob = Math.sin(time * 7 + it.ph) * .035, mood = (it.age > it.life * .62 && it.kind !== 'trap' && it.kind !== 'cheese') ? 'wide' : 'happy';
      if (it.kind === 'mouse' || it.kind === 'golden' || it.kind === 'sneaky') A.mouse(ctx, h.x, cy, u, {kind: it.kind, pal: it.pal, mood: mood, t: time + it.ph, rot: wob});
      else if (it.kind === 'cheese') A.cheese(ctx, h.x, cy + u * .1, u * 1.05, {rot: wob * 2});
      else { ctx.globalAlpha = .5 + .28 * Math.sin(time * 9); ctx.strokeStyle = '#FF2D3A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, cy, u * 1.28, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; A.trap(ctx, h.x, cy + u * .05, u * 1.02, {}); }
      ctx.restore();
      if (it.kind === 'golden' && lf > .6 && Math.sin(time * 14 + it.ph) > .5) A.star(ctx, h.x + Math.cos(time * 5) * u, h.y - u * 1.6, u * .22, time, '#fff', 0);
    }
    /* front lip */
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = PLUM; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.rx, h.ry, 0, .06 * Math.PI, .94 * Math.PI); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#E9953E'; ctx.stroke();
  }
  /* yarn by Magic */
  if (G.yarnGone <= 0 || G.yarnGone < .5) { var yh = G.yarnHop > 0 ? Math.abs(Math.sin(G.yarnHop * 12)) * cell * .25 : 0, ys = G.yarnGone > 0 ? 1 - G.yarnGone * 2 : 1; ctx.save(); ctx.globalAlpha = clamp(ys, 0, 1); A.yarn(ctx, yarnPos.x, yarnPos.y - yh, cell * .17 * clamp(.4 + ys * .6, .4, 1), time * (G.yarnHop > 0 ? 6 : 0)); ctx.restore(); }
  /* paw stamps */
  pw.forEach(function (s) { var k = s.t / .38, sc = k < .3 ? easeOutBack(k / .3) : 1 - (k - .3) / .7 * .25; ctx.save(); ctx.globalAlpha = k < .6 ? 1 : 1 - (k - .6) / .4; A.paw(ctx, s.x, s.y, cell * .3 * Math.max(0.1, sc), s.rot); ctx.restore(); });
  drawMagic(time);
  /* ghosts & thief */
  fx.forEach(function (f) {
    var k = f.t / f.dur;
    if (f.k === 'ghost') {
      ctx.save(); var sx = 1, sy = 1, rot = 0, al = 1, uu = f.u;
      if (f.v === 0) { if (f.t < .12) { sx = 1.6; sy = .3; } else { rot = (f.t - .12) * 9 * f.vx; al = clamp(1 - (f.t - .5) / .45, 0, 1); sx = sy = clamp(1 - (f.t - .12) * .5, .55, 1); } }
      else if (f.v === 1) { if (f.t < .34) { sx = 1.7; sy = .22; if (f.t > .1 && f.t < .16) burst(f.x, f.y + uu, 1, {type: 'puff', s0: 60, s1: 120, g: 0, r0: 10, r1: 14, cols: ['rgba(255,255,255,.85)']}); } else { sx = 1 + Math.sin(f.t * 8) * .4; sy = .22 + Math.abs(Math.sin(f.t * 6)) * .1; rot = Math.sin(f.t * 6) * .4; al = clamp(1 - (f.t - .7) / .4, 0, 1); } }
      else if (f.v === 2) { rot = f.t * 22 * f.vx; al = clamp(1 - (f.t - .5) / .3, 0, 1); sx = sy = .85; }
      else { var bob = Math.sin(f.t * 8) * .06; sx = .72 + bob; sy = .72 - bob; }
      ctx.globalAlpha = al; ctx.translate(f.x, f.y); ctx.scale(sx, sy); ctx.translate(-f.x, -f.y);
      if (f.kind === 'golden' || f.kind === 'sneaky' || f.kind === 'mouse') A.mouse(ctx, f.x, f.y + (f.v < 2 && f.t < .12 ? uu * .9 : 0), uu, {kind: f.kind, pal: f.pal, mood: 'dizzy', rot: rot, t: f.t, noPaws: true, tail: f.t > .12});
      ctx.restore();
      if (f.v === 3) { ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = '#9BEBFF'; ctx.beginPath(); ctx.arc(f.x, f.y, f.u * 1.55, 0, TAU); ctx.fill(); ctx.globalAlpha = .9; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
      if (f.v === 0 && f.t > .12 && f.t < .9) for (var s = 0; s < 3; s++) { var a = f.t * 8 + s * TAU / 3; A.star(ctx, f.x + Math.cos(a) * uu * 1.3, f.y - uu * 1.4 + Math.sin(a) * uu * .3, uu * .22, a, '#FFE03A', 1.4); }
    } else if (f.k === 'thief') {
      ctx.save(); var run = Math.sin(f.t * 22) * .12; A.mouse(ctx, f.x, f.y, f.u, {kind: 'sneaky', mood: 'happy', rot: run + (f.t > .55 ? 0.1 : 0), t: f.t, tail: true});
      if (f.t > .55) A.yarn(ctx, f.x - f.u * 1.2, f.y + f.u * .35, cell * .15, f.t * 9);
      ctx.restore();
    } else if (f.k === 'trap') { A.trap(ctx, f.x, f.y, f.u * 1.02, {snap: 1}); }
    else if (f.k === 'pop') { var pk = f.t / f.dur; ctx.save(); ctx.globalAlpha = 1 - pk; ctx.strokeStyle = '#FFE9A8'; ctx.lineWidth = 5 * (1 - pk); ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + pk * 1.6), 0, TAU); ctx.stroke(); ctx.globalAlpha = (1 - pk) * .35; ctx.fillStyle = '#FFF6C8'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.2 + pk * .8), 0, TAU); ctx.fill(); ctx.restore(); }
  });
  /* particles */
  ps.forEach(function (p) {
    var a = clamp(p.life / .35, 0, 1); ctx.save();
    if (p.type === 'star') starP(p, a); else if (p.type === 'heart') { ctx.globalAlpha = a; A.heart(ctx, p.x, p.y, p.r, p.col); }
    else if (p.type === 'puff') { ctx.globalAlpha = a * .8; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    else { ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    ctx.restore();
  });
  /* floating callouts */
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  fl.forEach(function (f) { var k = f.t / f.dur, y = f.y - k * cell * .5, al = k < .6 ? 1 : 1 - (k - .6) / .4, sc = k < .15 ? .6 + k / .15 * .5 : 1.1 - Math.min(.1, (k - .15) * .3);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(f.x, y); ctx.scale(sc, sc); ctx.font = '700 ' + f.size + 'px Oswald,system-ui,sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = PLUM; ctx.strokeText(f.txt, 0, 0); ctx.fillStyle = f.col; ctx.fillText(f.txt, 0, 0); ctx.restore(); });
  ctx.restore();
  if (G.flash > 0) { ctx.fillStyle = 'rgba(' + (G.flashCol || '255,255,255') + ',' + Math.min(.38, G.flash * 1.1) + ')'; ctx.fillRect(0, 0, W, H); }
}

/* ---------- input ---------- */
var down = false, lastH = -1, lastAct = 0;
function holeAt(px, py) {
  var best = -1, bd = 1e9; for (var i = 0; i < 9; i++) { var hp = holes[i], d = Math.hypot(px - hp.x, (py - (hp.y - cell * .22)) * 1.05); if (d < cell * .62 && d < bd) { bd = d; best = i; } } return best;
}
function act(h, tap) {
  if (st_.state !== 'play' || st_.paused) return; var now = performance.now(); if (!tap && now - lastAct < 70) return; lastAct = now;
  if (pend) { stampPaw(pend.h); resolve(pend); pend = null; }
  var it = null; for (var j = 0; j < items.length; j++) if (items[j].h === h && !items[j].locked && lift(items[j]) > .12) it = items[j];
  if (it) it.locked = true; pend = {h: h, item: it, tap: tap}; pounce(h); SFX.pounce();
}
function ptr(e) { var r = cv.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
cv.addEventListener('pointerdown', function (e) { e.preventDefault(); ac(); down = true; var p = ptr(e), h = holeAt(p.x, p.y); lastH = h; if (h >= 0) act(h, true); }, {passive: false});
cv.addEventListener('pointermove', function (e) { if (!down) return; var p = ptr(e), h = holeAt(p.x, p.y); if (h >= 0 && h !== lastH) { lastH = h; act(h, false); } });
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { down = false; lastH = -1; }); });
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
document.addEventListener('pointerdown', function () { if (!mute) ac(); }, {passive: true});
addEventListener('keydown', function (e) {
  if (e.code === 'Space' || e.code === 'Enter') { if (st_.state !== 'play' && !$('menu').hidden) { e.preventDefault(); startRound(); } }
  var map = {Digit7: 0, Digit8: 1, Digit9: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit1: 6, Digit2: 7, Digit3: 8, Numpad7: 0, Numpad8: 1, Numpad9: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad1: 6, Numpad2: 7, Numpad3: 8};
  if (map[e.code] != null && st_.state === 'play') act(map[e.code], true);
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
});

/* ---------- flow ---------- */
function show(id, on) { $(id).hidden = !on; }
function startRound() {
  ac(); items = []; fx = []; ps = []; fl = []; pw = []; pend = null;
  G = {t: 0, left: 60, score: 0, combo: 0, maxCombo: 0, lastCatch: -9, caught: 0, lastMult: 1, spawn: .5, sinceGold: 0, sinceCheese: 0, speedMark: 0, tickAt: 99, yarnGone: 0, yarnHop: 0, shake: 0, flash: 0, flashCol: '255,255,255', comboPop: 0, lastVar: -1, over: false};
  mg.state = 'home'; mg.x = home.x; mg.y = home.y; st_.state = 'play'; st_.running = true; st_.paused = false;
  show('menu', false); show('over', false); show('pauseOv', false); show('hud', true); $('pauseBtn').hidden = false; updHud(); SFX.start(); count('musepote-start-' + LANG, 'musepote start');
}
function endRound() {
  st_.state = 'over'; G.over = true; SFX.end(); items.forEach(function (it) { it.locked = false; it.life = Math.min(it.life, it.age + .2); });
  var rec = G.score > best && G.score > 0; if (rec) { best = G.score; ls(BKEY, String(best)); }
  count('musepote-over-' + LANG, 'musepote over');
  setTimeout(function () {
    if (st_.state !== 'over') return; $('finalV').textContent = G.score; $('bestO').textContent = best; $('caughtV').textContent = G.caught; $('comboV').textContent = G.maxCombo; show('recB', rec); if (rec) SFX.rec();
    show('hud', false); $('pauseBtn').hidden = true; show('over', true); $('bestM').textContent = best;
  }, 1000);
}
function toMenu() { st_.state = 'menu'; st_.running = false; show('over', false); show('pauseOv', false); show('hud', false); $('pauseBtn').hidden = true; show('menu', true); $('bestM').textContent = best; mg.state = 'home'; mg.x = home.x; mg.y = home.y; items = []; fx = []; ps = []; fl = []; pw = []; pend = null; $('bar').className = ''; }
function togglePause(force) {
  if (st_.state !== 'play') return; var p = force === undefined ? !st_.paused : force; st_.paused = p; show('pauseOv', p); $('pauseBtn').textContent = p ? '▶' : '⏸';
}
function muteUI() { $('muteBtn').textContent = mute ? '🔇' : '🔊'; }
$('playBtn').addEventListener('click', startRound); $('againBtn').addEventListener('click', startRound);
$('pauseBtn').addEventListener('click', function () { togglePause(); }); $('resumeBtn').addEventListener('click', function () { togglePause(false); });
$('muteBtn').addEventListener('click', function () { mute = !mute; ls(MKEY, mute ? '1' : '0'); muteUI(); if (!mute) { ac(); SFX.start(); } });
document.addEventListener('visibilitychange', function () { if (document.hidden && st_.state === 'play') togglePause(true); });
addEventListener('resize', layout); addEventListener('orientationchange', function () { setTimeout(layout, 200); });

/* ---------- menu art ---------- */
var hero = $('hero'), hctx = hero.getContext('2d'), leg = $('legend'), lctx = leg.getContext('2d');
function drawHero(time) {
  var w = hero.width, h = hero.height, k = w / 210; hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, w, h);
  var hx = w * .73, hy = h * .86, rx = 30 * k, ry = 11 * k; hctx.fillStyle = '#2B0F40'; hctx.beginPath(); hctx.ellipse(hx, hy, rx, ry, 0, 0, TAU); hctx.fill(); hctx.lineWidth = 4 * k; hctx.strokeStyle = '#B2601F'; hctx.stroke();
  var lf = clamp(.5 + .5 * Math.sin(time * 2.2), 0, 1); hctx.save(); hctx.beginPath(); hctx.rect(0, 0, w, hy + 2 * k); hctx.clip(); A.mouse(hctx, hx, hy + 22 * k - lf * 34 * k, 22 * k, {pal: A.PAL[0], mood: lf > .8 ? 'wide' : 'happy', t: time}); hctx.restore();
  hctx.lineWidth = 6 * k; hctx.strokeStyle = PLUM; hctx.beginPath(); hctx.ellipse(hx, hy, rx, ry, 0, .06 * Math.PI, .94 * Math.PI); hctx.stroke(); hctx.lineWidth = 3 * k; hctx.strokeStyle = '#E9953E'; hctx.stroke();
  if (imgOk) { var mh = h * .96, mw = mh * 252 / 354, sway = Math.sin(time * 2.6) * .02; hctx.save(); hctx.translate(w * .27, h - 2); hctx.scale(1 - sway, 1 + sway); hctx.shadowColor = 'rgba(255,196,80,.5)'; hctx.shadowBlur = 10; hctx.drawImage(img, -mw / 2, -mh, mw, mh); hctx.restore(); }
}
function drawLegend() {
  var w = leg.width, h = leg.height, k = w / 280, n = 5, sp = w / n; lctx.clearRect(0, 0, w, h); var ic = ['mouse', 'golden', 'cheese', 'sneaky', 'trap'];
  ic.forEach(function (kind, i) { var x = sp * (i + .5), y = h * .42, u = 14 * k;
    if (kind === 'cheese') A.cheese(lctx, x, y + 4 * k, u * 1.05, {}); else if (kind === 'trap') A.trap(lctx, x, y - 2 * k, u * 1.05, {}); else A.mouse(lctx, x, y + 3 * k, u, {kind: kind, pal: A.PAL[i % 3], noPaws: true});
    var good = kind !== 'trap'; lctx.lineWidth = 4 * k; lctx.lineCap = 'round'; lctx.lineJoin = 'round'; lctx.strokeStyle = good ? '#3DFF8F' : '#FF4D5E'; lctx.beginPath();
    if (good) { lctx.moveTo(x - 7 * k, h - 12 * k); lctx.lineTo(x - 2 * k, h - 6 * k); lctx.lineTo(x + 8 * k, h - 18 * k); } else { lctx.moveTo(x - 6 * k, h - 18 * k); lctx.lineTo(x + 6 * k, h - 7 * k); lctx.moveTo(x + 6 * k, h - 18 * k); lctx.lineTo(x - 6 * k, h - 7 * k); } lctx.stroke(); });
}

/* ---------- main loop ---------- */
var last = performance.now(), t0 = last;
function loop(now) {
  var dt = Math.min(.05, (now - last) / 1000); last = now; var time = (now - t0) / 1000;
  if (!st_.paused) update(dt);
  draw(time); if (!$('menu').hidden) drawHero(time);
  requestAnimationFrame(loop);
}
layout(); muteUI(); $('bestM').textContent = best; drawLegend(); mg.x = home.x; mg.y = home.y; requestAnimationFrame(loop);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawLegend(); });
addEventListener('load', function () { setTimeout(layout, 50); drawLegend(); });
if (window.S60ScoreShare) {} 
window.__mh = {G: function () { return G; }, items: function () { return items; }, spawn: spawn, act: act, holes: function () { return holes; }, state: st_, mg: mg, bestKey: BKEY, cell: function () { return cell; }, setLeft: function (v) { G.left = v; }, shareText: function () { return TX.share.replace('{n}', G.score); }};
window.__msScore = function () { return G.score; };
window.__msSound = function () { return !mute; };
})();
