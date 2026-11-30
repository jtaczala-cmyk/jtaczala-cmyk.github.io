/* Julegaveturen / Misja Mikołaja / Santa's Gift Run – Stop60.
   Santa's sleigh flies over a snowy village: tap to drop a present and hit the chimneys. */
(function(){
"use strict";
var LANG = (document.documentElement.getAttribute("data-lang") || "no");
var TX = {
  no: {name:"Julegaveturen", score:"Poeng", gifts:"Gaver", lives:"Hjerter", mult:"Serie", wind:"Vind",
    ok:"Levert!", perfect:"Perfekt! +1 🎁", miss:"Bom!", dark:"Ingen hjemme! −❤️", bonk:"Bonk!", stolen:"Stjålet!",
    gloppo:"Gloppo tok imot! +2 🎁", grand:"Takk, vennen! ×3", hefau:"Hefau-gull!", meow:"Mjau!", puff:"Puff!", bird:"Pip!", calm:"stille",
    over:"Takk for hjelpen, nisse!", overDark:"Hjertene er brukt opp", rec:"🎉 Ny rekord!", out:"Sekken er tom – godt jobbet!",
    share:"Jeg leverte {d} julegaver og fikk {n} poeng i Julegaveturen! Lek julenisse og gjør en god gjerning – lever gavene! {u}"},
  pl: {name:"Misja Mikołaja", score:"Punkty", gifts:"Prezenty", lives:"Serca", mult:"Seria", wind:"Wiatr",
    ok:"Dostarczony!", perfect:"Idealnie! +1 🎁", miss:"Pudło!", dark:"Nikogo nie ma! −❤️", bonk:"Bęc!", stolen:"Ukradziony!",
    gloppo:"Gloppo złapał! +2 🎁", grand:"Dziękujemy, kochanie! ×3", hefau:"Złoto Hefau!", meow:"Miau!", puff:"Puf!", bird:"Ćwir!", calm:"cisza",
    over:"Dzięki za pomoc, Mikołaju!", overDark:"Skończyły się serca", rec:"🎉 Nowy rekord!", out:"Worek pusty – świetna robota!",
    share:"Mam {n} punktów i {d} dostarczonych prezentów w Misji Mikołaja! Zabaw się w Świętego Mikołaja i zrób dobry uczynek – rozwieź prezenty! {u}"},
  en: {name:"Santa's Gift Run", score:"Score", gifts:"Gifts", lives:"Hearts", mult:"Streak", wind:"Wind",
    ok:"Delivered!", perfect:"Perfect! +1 🎁", miss:"Missed!", dark:"Nobody home! −❤️", bonk:"Bonk!", stolen:"Stolen!",
    gloppo:"Gloppo caught it! +2 🎁", grand:"Thank you, dear! ×3", hefau:"Hefau gold!", meow:"Meow!", puff:"Puff!", bird:"Tweet!", calm:"calm",
    over:"Thanks for your help, Santa!", overDark:"Out of hearts", rec:"🎉 New best!", out:"The sack is empty – well done!",
    share:"I delivered {d} presents and scored {n} points in Santa's Gift Run! Play Santa and do a good deed – deliver the presents! {u}"}
};
var T = TX[LANG] || TX.no;
var URL0 = "https://stop60.no/julegaver/" + (LANG === "pl" ? "pl/" : LANG === "en" ? "en/" : "");
var $ = function(id){ return document.getElementById(id); };
var cv = $("c"), ctx = cv.getContext("2d");
var W = 380, H = 700, K = 1, DPR = 1;
var RM = false; try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(e){}
function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  var cw = window.innerWidth, ch = window.innerHeight;
  cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
  K = Math.min(ch / 700, cw / 380); W = cw / K; H = ch / K;
  layout();
}
var GY, SX, SY, SS;
function layout(){ GY = H - 44; SS = Math.max(.7, Math.min(1, W / 520)); SX = Math.min(W * .3, 300); SY = Math.max(128, H * .17); }
window.addEventListener("resize", resize);

/* ---------- storage ---------- */
var BKEY = "s60_julegaver_best", MKEY = "s60_julegaver_mute";
function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
var best = +lsGet(BKEY) || 0, mute = lsGet(MKEY) === "1";

/* ---------- audio (synthesized) ---------- */
var AC = null, master = null;
function audio(){
  if (AC) { if (AC.state === "suspended") AC.resume(); return AC; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination); } catch(e){ AC = null; }
  return AC;
}
function tone(f, d, type, vol, slide, delay){
  if (mute || !AC) return;
  var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .25, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .05);
}
function noise(d, vol, fq, delay){
  if (mute || !AC) return;
  var n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0);
  for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
  var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = "bandpass"; f.frequency.value = fq || 900; g.gain.value = vol || .3;
  s.connect(f); f.connect(g); g.connect(master); s.start(AC.currentTime + (delay || 0));
}
function bells(len, vol){
  if (mute || !AC) return;
  for (var t = 0; t < len; t += .1 + Math.random() * .06){
    var base = .92 + Math.random() * .16;
    [2637, 3951, 5274].forEach(function(p, i){ tone(p * base, .16 - i * .03, "sine", (vol || .05) / (i + 1), 0, t); });
  }
}
var SFX = {
  drop: function(){ noise(.18, .16, 1800); tone(700, .18, "triangle", .08, 300); },
  ok: function(){ [1046, 1318, 1568].forEach(function(f, i){ tone(f, .3, "sine", .16, 0, i * .06); }); bells(.35, .06); },
  perfect: function(){ [1046, 1318, 1568, 2093, 2637].forEach(function(f, i){ tone(f, .3, "triangle", .13, 0, i * .055); }); bells(.5, .07); },
  miss: function(){ noise(.16, .22, 400); tone(180, .2, "sine", .12, 90); },
  bounce: function(){ tone(260, .18, "sine", .2, 620); },
  dark: function(){ tone(150, .35, "sawtooth", .07, 110); tone(110, .4, "square", .04, 80, .05); },
  bonk: function(){ tone(900, .08, "square", .08, 400); tone(520, .14, "triangle", .14, 1200, .06); },
  gloppo: function(){ tone(300, .2, "sine", .2, 900); tone(900, .25, "sine", .12, 1400, .12); },
  grand: function(){ [523, 659, 784, 1046].forEach(function(f, i){ tone(f, .4, "triangle", .14, 0, i * .09); }); bells(.8, .06); },
  hefau: function(){ [784, 988, 1175, 1568, 1976, 2349].forEach(function(f, i){ tone(f, .5, "sine", .12, 0, i * .07); }); bells(1, .07); },
  bird: function(){ tone(2600, .07, "sine", .07, 3400); tone(2900, .08, "sine", .06, 3600, .09); },
  meow: function(){ if (mute || !AC) return; var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.type = "sawtooth"; f.type = "bandpass"; f.frequency.value = 1400; f.Q.value = 2.5;
    o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1150, t + .14); o.frequency.exponentialRampToValueAtTime(700, t + .42);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .46);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + .5); },
  start: function(){ [523, 659, 784, 1046].forEach(function(f, i){ tone(f, .16, "triangle", .18, 0, i * .08); }); bells(1.2, .05); },
  over: function(){ [784, 659, 523, 392, 523].forEach(function(f, i){ tone(f, .3, "triangle", .16, 0, i * .17); }); }
};

/* ---------- drawing helpers ---------- */
function ell(c, x, y, rx, ry, col, rot){ c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot || 0, 0, 6.2832); c.fill(); }
function circ(c, x, y, r, col){ c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(.01, r), 0, 6.2832); c.fill(); }
function line(c, p, col, w){ c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
function rr(c, x, y, w, h, r, col){ c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); }
function star(c, x, y, r, col, n, inner){ n = n || 5; inner = inner || .45; c.fillStyle = col; c.beginPath(); for (var i = 0; i < n * 2; i++){ var a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
function flake(c, x, y, r, col){ c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = Math.max(1, r * .28); c.lineCap = "round"; for (var i = 0; i < 3; i++){ c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); } c.restore(); }
function rnd(a, b){ return a + Math.random() * (b - a); }
function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function smile(c, x, y, r, col, w, open){
  if (open){ c.beginPath(); c.arc(x, y, r, .1 * Math.PI, .9 * Math.PI); c.closePath(); c.fillStyle = "#5a1e1e"; c.fill(); c.save(); c.clip(); circ(c, x, y + r * .95, r * .55, "#ff8a95"); c.restore(); }
  c.beginPath(); c.arc(x, y, r, .12 * Math.PI, .88 * Math.PI); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function happyEye(c, x, y, r, col, w){ c.beginPath(); c.arc(x, y + r * .5, r, 1.15 * Math.PI, 1.85 * Math.PI); c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.stroke(); }
function eye(c, x, y, r, iris){ circ(c, x, y, r, "#fff"); circ(c, x, y + r * .1, r * .68, iris || "#2b2b2b"); circ(c, x, y + r * .1, r * .36, "#111"); circ(c, x - r * .28, y - r * .22, r * .24, "#fff"); }
/* red Santa hat (same shape as the Stop60 Christmas cast), base centre at x,y, base width w */
function hat(c, x, y, w, tilt){
  c.save(); c.translate(x, y); c.rotate(tilt || 0);
  var g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, "#b3131f"); g.addColorStop(.5, "#e8283a"); g.addColorStop(1, "#a10f1a");
  c.beginPath(); c.moveTo(-w * .48, 0); c.quadraticCurveTo(-w * .3, -w * .75, w * .1, -w * .95); c.quadraticCurveTo(w * .5, -w * 1.0, w * .62, -w * .55); c.quadraticCurveTo(w * .38, -w * .55, w * .48, 0); c.closePath(); c.fillStyle = g; c.fill();
  circ(c, w * .62, -w * .52, w * .15, "#fff");
  c.beginPath(); c.moveTo(-w * .56, 0); c.quadraticCurveTo(0, -w * .12, w * .56, 0); c.lineTo(w * .56, w * .14); c.quadraticCurveTo(0, w * .02, -w * .56, w * .14); c.closePath(); c.fillStyle = "#fff"; c.fill();
  c.restore();
}

/* ---------- images: the real game sprites (Gloppo from Ufobang, Sneaky Bugs, Hefau) ---------- */
var IMG = {};
["gloppo", "bug", "hefau"].forEach(function(n){ var im = new Image(); im.src = "/julegaver/img/" + n + ".webp?v=1"; IMG[n] = im; });
function ready(im){ return im && im.complete && im.naturalWidth > 0; }

/* ---------- Magic (Cat Leap standard): brown tabby, green eyes, soft smile, polka-dot bow tie ---------- */
function osloDay(){ try { return +new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/Oslo", day: "numeric"}).format(new Date()); } catch(e){ return new Date().getDate(); } }
var BOWQ = (function(){ try { return new URLSearchParams(location.search).get("bow"); } catch(e){ return null; } })();
var BOWK = BOWQ === "black" || BOWQ === "red" ? BOWQ : (osloDay() % 2 === 0 ? "black" : "red");
var BOWC = BOWK === "black" ? ["#1C1A22", "#3A3542", "#0A090D"] : ["#D3263A", "#F04A5C", "#7E1020"];
function drawBow(c, x, y, k){
  c.save(); c.translate(x, y); c.scale(k, k);
  var col = BOWC[0], hi = BOWC[1], ink = BOWC[2];
  [-1, 1].forEach(function(d){
    c.beginPath(); c.moveTo(d * 1.4, -1.1);
    c.quadraticCurveTo(d * 4.2, -4.4, d * 7.2, -3.4); c.quadraticCurveTo(d * 8.4, 0, d * 7.2, 3.4);
    c.quadraticCurveTo(d * 4.2, 4.4, d * 1.4, 1.1); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = .7; c.strokeStyle = ink; c.stroke();
    c.save(); c.clip();
    c.fillStyle = hi; c.beginPath(); c.ellipse(d * 4.6, -2.2, 2.6, .9, d * .25, 0, 6.2832); c.fill();
    c.fillStyle = "#FFFFFF"; [[3.2, -1.6], [5.9, -.6], [4.4, 1.7], [6.8, 2.2], [2.4, 1.0], [6.4, -2.6]].forEach(function(q){ c.beginPath(); c.arc(d * q[0], q[1], .62, 0, 6.2832); c.fill(); });
    c.restore();
  });
  rr(c, -1.9, -2, 3.8, 4, 1.3, col); c.lineWidth = .7; c.strokeStyle = ink; c.stroke();
  circ(c, -.3, -.4, .55, "#FFFFFF");
  c.restore();
}
var FUR = "#A8703C", DARK = "#5E3618", LIGHT = "#E6C394";
function drawCatHead(c, expr, look){
  look = look || 0;
  c.fillStyle = FUR;
  c.beginPath(); c.moveTo(-11, -4); c.lineTo(-9, -17); c.lineTo(-2, -9); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(11, -4); c.lineTo(9, -17); c.lineTo(2, -9); c.closePath(); c.fill();
  c.fillStyle = "#F2A0A8";
  c.beginPath(); c.moveTo(-8.5, -7); c.lineTo(-8, -13); c.lineTo(-4.5, -9); c.fill();
  c.beginPath(); c.moveTo(8.5, -7); c.lineTo(8, -13); c.lineTo(4.5, -9); c.fill();
  ell(c, 0, 0, 12.5, 10.5, FUR);
  line(c, [-3, -9, -2, -5], DARK, 1.6); line(c, [0, -10, 0, -5], DARK, 1.6); line(c, [3, -9, 2, -5], DARK, 1.6);
  line(c, [-12, -1, -8, 0], DARK, 1.4); line(c, [12, -1, 8, 0], DARK, 1.4);
  ell(c, 0, 4, 6.5, 4.5, LIGHT);
  if (expr === "laugh"){
    c.strokeStyle = "#2a1a10"; c.lineCap = "round"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-4.6, -4, -2.2, 0); c.stroke();
    c.beginPath(); c.moveTo(2.2, 0); c.quadraticCurveTo(4.6, -4, 7, 0); c.stroke();
    c.fillStyle = "#E87A8A"; c.beginPath(); c.moveTo(-1.6, 2.2); c.lineTo(1.6, 2.2); c.lineTo(0, 3.7); c.fill();
    circ(c, -7.8, 3.6, 2.8, "rgba(255,90,130,.75)"); circ(c, 7.8, 3.6, 2.8, "rgba(255,90,130,.75)");
    c.fillStyle = "#5a1a24"; c.beginPath(); c.moveTo(-4.4, 4.2); c.quadraticCurveTo(0, 4.9, 4.4, 4.2); c.quadraticCurveTo(3.6, 10.4, 0, 10.6); c.quadraticCurveTo(-3.6, 10.4, -4.4, 4.2); c.fill();
    ell(c, 0, 8.9, 2.6, 1.6, "#FF7A92");
  } else {
    if (expr === "blink"){ line(c, [-6.8, -1, -2.6, -1], "#2a1a10", 1.3); line(c, [2.6, -1, 6.8, -1], "#2a1a10", 1.3); }
    else {
      var ex = look * 1.2;
      ell(c, -4.6, -1, 2.6, 3, "#5FBF4A"); ell(c, 4.6, -1, 2.6, 3, "#5FBF4A");
      ell(c, -4.6 + ex, -1, 1, 2.4, "#1a1a1a"); ell(c, 4.6 + ex, -1, 1, 2.4, "#1a1a1a");
      circ(c, -5.2 + ex, -2.2, .7, "#fff"); circ(c, 4 + ex, -2.2, .7, "#fff");
    }
    c.fillStyle = "#E87A8A"; c.beginPath(); c.moveTo(-1.6, 2.4); c.lineTo(1.6, 2.4); c.lineTo(0, 4); c.fill();
    circ(c, -7.6, 3.4, 2.3, "rgba(255,120,140,.5)"); circ(c, 7.6, 3.4, 2.3, "rgba(255,120,140,.5)");
    c.strokeStyle = "#5a2a2a"; c.lineCap = "round"; c.lineWidth = .8; c.beginPath(); c.moveTo(0, 3.9); c.lineTo(0, 4.9); c.stroke();
    c.lineWidth = 1.05; c.beginPath(); c.moveTo(-3.8, 4.4); c.bezierCurveTo(-2.9, 7.6, 2.9, 7.6, 3.8, 4.4); c.stroke();
  }
  line(c, [-6, 3, -15, 1], "rgba(255,255,255,.75)", .7); line(c, [-6, 4.5, -15, 5], "rgba(255,255,255,.75)", .7);
  line(c, [6, 3, 15, 1], "rgba(255,255,255,.75)", .7); line(c, [6, 4.5, 15, 5], "rgba(255,255,255,.75)", .7);
  drawBow(c, 0, expr === "laugh" ? 13.6 : 11.4, 1.05);
  hat(c, -3, -9, 15, -.3); // Christmas hat together with the bow tie (allowed until 26.12)
}
/* blink driver: eyes open most of the time, a quick double blink now and then */
function blinkAt(t, seed){ var p = (t + (seed || 0)) % 3.2; return (p > 2.9 && p < 3.02) || (p > 3.08 && p < 3.18); }

/* ---------- Hefau, the golden cobra (live Hefau sprite) ---------- */
var HEF = {w: 327, h: 420, eyes: [[130, 82], [197, 82]], top: 14};
function drawHefau(c, x, y, h, closed, bigEyes, hatOn){
  if (!ready(IMG.hefau)) return; // x,y = bottom centre, h = drawn height
  var s = h / HEF.h, w = HEF.w * s;
  c.save(); c.translate(x - w / 2, y - h); c.scale(s, s);
  c.drawImage(IMG.hefau, 0, 0);
  if (bigEyes) hefauEyes(c, closed);
  else if (closed){ HEF.eyes.forEach(function(e){ ell(c, e[0], e[1], 17, 11, "#D9A93A"); line(c, [e[0] - 15, e[1] + 1, e[0], e[1] + 5, e[0] + 15, e[1] + 1], "#5A3A10", 3); }); }
  if (hatOn) hat(c, 166, HEF.top + 22, 96, .12);
  c.restore();
}
function hefauEyes(c, closed){
  HEF.eyes.forEach(function(e, i){
    var ex = e[0] + (i ? 4 : -4), ey = e[1] - 4;
    ell(c, ex, ey, 27, 30, "#7A5212"); ell(c, ex, ey, 25, 28, "#F3D27A");
    if (closed){
      ell(c, ex, ey, 24, 27, "#E2B54E");
      line(c, [ex - 20, ey + 2, ex, ey + 11, ex + 20, ey + 2], "#3A2208", 4);
      line(c, [ex - 18, ey + 6, ex - 22, ey + 12], "#3A2208", 2.5); line(c, [ex + 18, ey + 6, ex + 22, ey + 12], "#3A2208", 2.5);
    } else {
      ell(c, ex, ey, 22, 25, "#FFFFFF");
      ell(c, ex + (i ? -2 : 2), ey + 3, 15, 18, "#26D3C2"); ell(c, ex + (i ? -2 : 2), ey + 5, 11, 13, "#0E8F86");
      ell(c, ex + (i ? -2 : 2), ey + 5, 6.5, 9, "#05201E");
      circ(c, ex - 6, ey - 5, 6, "#FFFFFF"); circ(c, ex + 5, ey + 10, 2.8, "#FFFFFF");
    }
  });
  circ(c, 110, 112, 9, "rgba(255,120,120,.35)"); circ(c, 218, 112, 9, "rgba(255,120,120,.35)");
}

/* ---------- Santa, reindeer team with Rudolph, sleigh, Magic ---------- */
function deerHead(c, x, y, s, rudolph, blink){
  c.save(); c.translate(x, y); c.scale(s, s);
  [-1, 1].forEach(function(d){ line(c, [d * 10, -18, d * 18, -36, d * 28, -44], "#D8B98A", 4); line(c, [d * 16, -31, d * 26, -30], "#D8B98A", 3.4); line(c, [d * 20, -39, d * 18, -50], "#D8B98A", 3.4); });
  ell(c, -22, -10, 10, 5, "#7a4c2a", -.5); ell(c, 22, -10, 10, 5, "#7a4c2a", .5);
  ell(c, 0, 0, 20, 22, "#8B5A33");
  ell(c, 0, 12, 14, 11, "#c49a6c");
  if (blink){ happyEye(c, -8, -6, 4.5, "#3a2210", 2.2); happyEye(c, 8, -6, 4.5, "#3a2210", 2.2); }
  else { eye(c, -8, -6, 5, "#4a2a14"); eye(c, 8, -6, 5, "#4a2a14"); }
  circ(c, -14, 6, 3.4, "rgba(240,110,120,.45)"); circ(c, 14, 6, 3.4, "rgba(240,110,120,.45)");
  if (rudolph){ c.save(); c.shadowColor = "#ff3b3b"; c.shadowBlur = 16; circ(c, 0, 6, 6.5, "#FF3B3B"); c.restore(); circ(c, -1.8, 4.2, 1.8, "#ffc0c0"); }
  else ell(c, 0, 6, 5, 3.6, "#3a2210");
  smile(c, 0, 11, 6.5, "#3a2210", 2, true);
  c.restore();
}
var magicPaw = 0;
function drawTeam(c, t){
  var gal = RM ? 0 : t * 11;
  var deer = [[230, 0, true], [175, 5, false], [120, 0, false], [65, 5, false]];
  // Rudolph's red nose lights the way
  var nx = 258, ny = -18;
  var lg = c.createRadialGradient(nx, ny, 2, nx + 60, ny + 20, 130);
  lg.addColorStop(0, "rgba(255,90,90,.55)"); lg.addColorStop(1, "rgba(255,60,60,0)");
  c.fillStyle = lg; c.beginPath(); c.moveTo(nx, ny - 4); c.lineTo(nx + 170, ny - 60); c.lineTo(nx + 190, ny + 70); c.closePath(); c.fill();
  line(c, [-4, -18, 65, 2, 120, -2, 175, 2, 230, -2], "#C9A227", 2.2); // reins
  deer.forEach(function(d, i){
    var x = d[0], y = d[1] + (RM ? 0 : Math.sin(gal + i * 1.3) * 3), ph = gal + i * 1.3;
    [[-12, 0], [-6, 1], [10, 2], [16, 3]].forEach(function(L){ var sw = Math.sin(ph + L[1] * 1.6) * .6; line(c, [x + L[0], y + 6, x + L[0] + Math.sin(sw) * 12, y + 22], "#5e3a1f", 3.4); });
    ell(c, x, y, 24, 11, "#8B5A33"); ell(c, x - 20, y - 3, 4.5, 3.4, "#f3e6d2");
    c.fillStyle = "#d42232"; c.fillRect(x - 6, y - 11, 5, 22);
    circ(c, x - 3.5, y + 12, 3.2, "#F2C14E");
    line(c, [x + 15, y - 4, x + 21, y - 17], "#8B5A33", 9);
    deerHead(c, x + 23, y - 24, .66, d[2], !RM && blinkAt(t, i * .7));
  });
  // runners
  line(c, [-74, 34, 28, 34], "#F2C14E", 4); c.beginPath(); c.arc(30, 25, 9, -1.2, 1.57); c.strokeStyle = "#F2C14E"; c.lineWidth = 4; c.stroke();
  line(c, [-52, 22, -52, 34], "#F2C14E", 3); line(c, [12, 22, 12, 34], "#F2C14E", 3);
  // sack with presents
  ell(c, -50, -16, 20, 18, "#8a5a2b"); c.fillStyle = "#2e9e56"; c.fillRect(-64, -34, 13, 13); c.fillStyle = "#2f6fd1"; c.fillRect(-50, -38, 13, 15); line(c, [-43.5, -38, -43.5, -23], "#ffd84a", 2); c.fillStyle = "#E8283A"; c.fillRect(-60, -44, 11, 11);
  // Magic at the back of the sleigh, handing out the presents
  c.save(); c.translate(-64, -36); c.scale(1.3, 1.3);
  drawCatHead(c, magicPaw > 0 ? "laugh" : (blinkAt(t, 1.3) ? "blink" : "normal"), .5);
  c.restore();
  if (magicPaw > 0){ var pp = Math.sin(Math.min(1, magicPaw) * Math.PI); line(c, [-60, -18, -54 + pp * 6, -32 - pp * 8], DARK, 7.4); line(c, [-60, -18, -54 + pp * 6, -32 - pp * 8], FUR, 6); ell(c, -53 + pp * 6, -33 - pp * 8, 4.4, 3.4, LIGHT); circ(c, -53 + pp * 6, -31 - pp * 8, 1, "#E8919B"); }
  // Santa (front-facing, waving)
  var wave = RM ? 0 : Math.sin(t * 7) * .45;
  ell(c, -10, -12, 22, 19, "#d42232");
  c.save(); c.translate(4, -20); c.rotate(-.4 + wave); c.fillStyle = "#d42232"; c.fillRect(-4.5, -24, 9, 24); c.fillStyle = "#fff"; c.fillRect(-5, -25, 10, 5); circ(c, 0, -28, 6, "#f6c8a8"); c.restore();
  circ(c, -10, -38, 14, "#f6c8a8");
  [[-23, -30, 7.5], [3, -30, 7.5], [-16, -23, 8.5], [-4, -23, 8.5], [-10, -19, 9]].forEach(function(b){ circ(c, b[0], b[1], b[2], "#fff"); });
  c.beginPath(); c.arc(-10, -29, 5, .05 * Math.PI, .95 * Math.PI); c.closePath(); c.fillStyle = "#6a1f1f"; c.fill();
  ell(c, -15, -32, 5.5, 2.8, "#fff", .25); ell(c, -5, -32, 5.5, 2.8, "#fff", -.25);
  ell(c, -10, -35, 3, 2.4, "#ee9c8a");
  happyEye(c, -15, -41, 3, "#2b1a10", 1.9); happyEye(c, -5, -41, 3, "#2b1a10", 1.9);
  circ(c, -20, -35, 2.6, "rgba(240,90,100,.45)"); circ(c, 0, -35, 2.6, "rgba(240,90,100,.45)");
  hat(c, -10, -49, 30, .1);
  // sleigh body
  var g = c.createLinearGradient(0, -6, 0, 24); g.addColorStop(0, "#F0384A"); g.addColorStop(1, "#8e0f19");
  c.beginPath(); c.moveTo(-78, -8); c.lineTo(10, -8); c.quadraticCurveTo(34, -8, 32, -26); c.quadraticCurveTo(46, -6, 22, 22); c.lineTo(-70, 22); c.quadraticCurveTo(-82, 10, -78, -8); c.closePath(); c.fillStyle = g; c.fill();
  c.strokeStyle = "#F2C14E"; c.lineWidth = 2.6; c.stroke(); flake(c, -30, 7, 6, "#F2C14E"); flake(c, -56, 7, 4, "#F2C14E");
}

/* ---------- grandma (cozy-series look) in her lusekofte; grandpa is the shared Stop60 Bestefar ---------- */
var NAVY = "#24366E", WOOL = "#F6F1E6", LRED = "#C8283A";
function lusekofte(c, base, band, pat){
  c.save();
  c.beginPath(); if (c.roundRect) c.roundRect(-36, -30, 72, 76, 24); else c.rect(-36, -30, 72, 76); c.fillStyle = base; c.fill(); c.clip();
  for (var yy = 6, row = 0; yy < 46; yy += 8, row++) for (var xx = -32 + (row % 2) * 5; xx < 34; xx += 10) line(c, [xx - 1.6, yy - 1.2, xx, yy + .8, xx + 1.6, yy - 1.2], band, 1.3);
  ell(c, 0, -30, 44, 25, band);
  for (var i = -4; i <= 4; i++){ var x = i * 8.5, y = -15 + Math.abs(i) * .9; c.fillStyle = pat; c.beginPath(); c.moveTo(x, y - 4.5); c.lineTo(x + 3.6, y); c.lineTo(x, y + 4.5); c.lineTo(x - 3.6, y); c.closePath(); c.fill(); circ(c, x, y, 1.1, band); }
  for (i = -5; i <= 5; i++){ var x2 = i * 7.5, y2 = -24 + Math.abs(i) * .5; line(c, [x2 - 2, y2, x2 + 2, y2], base, 1.4); line(c, [x2, y2 - 2, x2, y2 + 2], base, 1.4); }
  c.restore();
  rr(c, -9, -33, 18, 7, 3, band);
  circ(c, -3.5, -24, 1.8, "#9AA3AE"); circ(c, 3.5, -24, 1.8, "#9AA3AE");
}
function drawGrandmaBust(c, t, cheer){
  var wave = cheer ? Math.sin(t * 14) * .5 : Math.sin(t * 4) * .3;
  c.save(); c.translate(32, -18); c.rotate(-2.5 + wave); line(c, [0, 0, 0, 22], LRED, 14); circ(c, 0, 26, 6, "#F6CDB0"); c.restore();
  lusekofte(c, LRED, WOOL, NAVY);
  var hy = -56;
  circ(c, 0, hy, 22, "#F6CDB0");
  c.fillStyle = "#E9E6F0"; c.beginPath(); c.arc(0, hy - 6, 23, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  circ(c, 0, hy - 28, 11, "#E9E6F0"); circ(c, -20, hy - 4, 7, "#E9E6F0"); circ(c, 20, hy - 4, 7, "#E9E6F0");
  c.strokeStyle = "#6A4A3A"; c.lineWidth = 1.8; c.beginPath(); c.arc(-8, hy + 2, 6, 0, 6.283); c.stroke(); c.beginPath(); c.arc(8, hy + 2, 6, 0, 6.283); c.stroke(); line(c, [-2, hy + 2, 2, hy + 2], "#6A4A3A", 1.6);
  if (blinkAt(t, .4)){ line(c, [-11, hy + 2, -5, hy + 2], "#3a2a2a", 1.6); line(c, [5, hy + 2, 11, hy + 2], "#3a2a2a", 1.6); }
  else { circ(c, -8, hy + 2, 2.2, "#2a1a1a"); circ(c, 8, hy + 2, 2.2, "#2a1a1a"); circ(c, -8.7, hy + 1.2, .7, "#fff"); circ(c, 7.3, hy + 1.2, .7, "#fff"); }
  circ(c, -14, hy + 10, 4, "rgba(255,120,140,.45)"); circ(c, 14, hy + 10, 4, "rgba(255,120,140,.45)");
  smile(c, 0, hy + 9, 5, "#7a2a2a", 1.6, !!cheer);
  hat(c, 2, hy - 20, 34, -.08);
}

/* ---------- world state ---------- */
var mode = "menu", tt = 0, play = 0, camX = 0, speed = 120, score = 0, gifts = 30, hearts = 3, streak = 0, bestStreak = 0, delivered = 0, perfects = 0;
var houses = [], trees = [], items = [], fx = [], pops = [], birds = [], puffs = [], flakes = [], bugs = [];
var gloppo = null, nextGloppo = 0, nextBird = 0, wind = 0, windT = 0, windTo = 0, cool = 0, lastHouseX = 0, houseN = 0, hefauAt = 0, endT = 0, endWhy = "";
var closeup = null, shake = 0;
function diff(){ return clamp(play / 110, 0, 1); }

function roofY(h, x){ var cx = h.x + h.w / 2, hw = h.w / 2 + 12; return h.top - h.rh * Math.max(0, 1 - Math.abs(x - cx) / hw); }
function newHouse(x){
  var d = diff(), n = ++houseN, w = rnd(118, 176), wh = rnd(110, Math.min(200, H * .3)), rh = w * rnd(.34, .48);
  var kind = "lit", prev = houses.length ? houses[houses.length - 1] : null;
  if (n >= 4 && (n - 4) % 8 === 0) kind = "grand";
  else if (mode === "play" && play > 20 && play - hefauAt > 36 && n > 6){ kind = "hefau"; hefauAt = play; }
  else if (n > 3 && Math.random() < .14 + d * .16 && prev && prev.kind !== "dark") kind = "dark";
  if (kind === "grand"){ w = Math.max(w, 168); wh = Math.max(wh, 140); }
  var h = {x: x, w: w, top: GY - wh, rh: rh, kind: kind, wall: pick(["#FF6B5B", "#FFC94A", "#4FC3F7", "#7CDB6A", "#FF8FC2", "#B78CFF", "#FFA04D"]),
    roof: pick(["#2A4A9A", "#7A2A6A", "#1F6A5A", "#8A2A2A", "#3A3A8A"]), seed: Math.random() * 100, gifted: false, glow: 0, ant: null};
  if (kind === "grand"){ h.wall = "#E8433A"; h.roof = "#24366E"; }
  if (kind === "hefau"){ h.wall = "#4FC3F7"; h.roof = "#1F3A8A"; }
  if (kind === "dark"){ h.wall = "#5B6280"; h.roof = "#2A2F48"; }
  var cw = clamp(rnd(44, 52) - d * 16, 30, 52) + (kind === "hefau" ? 6 : 0) + (kind === "grand" ? 4 : 0);
  var side = Math.random() < .5 ? -1 : 1, off = rnd(w * .1, w * .26);
  if (kind === "hefau") side = -1; // the cobra sits on the right of its chimney
  var ccx = x + w / 2 + side * off, ch = rnd(20, 44);
  var top = Math.min(roofY(h, ccx - cw / 2), roofY(h, ccx + cw / 2)) - ch;
  h.ch = {x: ccx - cw / 2, w: cw, top: top, lip: 4};
  h.smoke = kind === "lit" && Math.random() < .22 + d * .3; h.smokeT = rnd(0, 1.4);
  if (kind === "lit" && Math.random() < .2 + d * .3){ var ax = x + w / 2 - side * rnd(w * .16, w * .3); h.ant = {x: ax, top: roofY(h, ax) - rnd(46, 66)}; }
  houses.push(h);
  if (mode === "play" && kind === "lit" && play > 10 && Math.random() < .22 + d * .25) bugs.push({h: h, u: 0, st: "walk", t: 0, side: side, dead: 0, pos: null});
  if (Math.random() < .55) trees.push({x: x + w + rnd(10, 24), hgt: rnd(56, 96), seed: Math.random() * 10});
  return h;
}
function ensureHouses(){
  while (lastHouseX < camX + W + 300){ var h = newHouse(lastHouseX + rnd(34, 96) + diff() * 30); lastHouseX = h.x + h.w + 14; }
  while (houses.length && houses[0].x + houses[0].w < camX - 200) houses.shift();
  while (trees.length && trees[0].x < camX - 200) trees.shift();
}

/* ---------- start / end ---------- */
function reset(){
  camX = 0; play = 0; speed = 120; score = 0; gifts = 30; hearts = 3; streak = 0; bestStreak = 0; delivered = 0; perfects = 0;
  houses = []; trees = []; items = []; fx = []; pops = []; birds = []; puffs = []; bugs = []; gloppo = null; closeup = null;
  nextGloppo = rnd(14, 20); nextBird = rnd(7, 10); wind = 0; windTo = 0; windT = 5; cool = 0; houseN = 0; hefauAt = 0; endT = 0; endWhy = ""; magicPaw = 0;
  lastHouseX = SX + 60; ensureHouses();
}
function start(){
  audio(); mode = "play"; reset(); SFX.start();
  $("menu").hidden = true; $("over").hidden = true; $("pauseOv").hidden = true; $("hud").hidden = false; $("pauseBtn").hidden = false;
  $("scoreLinks").hidden = true; $("copied").textContent = "";
  hud();
  try { window.goatcounter && goatcounter.count && goatcounter.count({path: "julegaver-start", title: "julegaver start", event: true}); } catch(e){}
}
function finish(why){
  if (mode !== "play") return;
  mode = "over"; SFX.over(); pops = []; items = [];
  var rec = score > best && score > 0; if (rec){ best = score; lsSet(BKEY, best); }
  $("overSub").textContent = why === "hearts" ? T.overDark : T.out;
  $("finalV").firstChild.textContent = fmt(score);
  $("recB").hidden = !rec; $("bestO").textContent = fmt(best); $("delV").textContent = delivered; $("strV").textContent = bestStreak;
  $("bestM").textContent = fmt(best);
  $("hud").hidden = true; $("pauseBtn").hidden = true; $("over").hidden = false; $("over").scrollTop = 0;
  try { window.goatcounter && goatcounter.count && goatcounter.count({path: "julegaver-over", title: "julegaver over " + why, event: true}); } catch(e){}
}
function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, LANG === "en" ? "," : "\u00a0"); }
function mult(){ return Math.min(5, 1 + Math.floor(streak / 3)); }
function hud(){
  $("scoreV").textContent = fmt(score); $("giftV").textContent = gifts;
  $("heartV").textContent = hearts > 0 ? "❤️".repeat(hearts) : "–";
  $("multV").textContent = "×" + mult();
}

/* ---------- input ---------- */
function drop(){
  if (mode !== "play" || cool > 0 || gifts <= 0 || endT > 0) return false;
  cool = .32; gifts--; magicPaw = 1;
  items.push({x: camX + SX - 52 * SS, y: SY - 16 * SS, vx: speed, vy: -30, rot: 0, vr: rnd(-3, 3), col: pick(["#E8283A", "#1FBF6A", "#2F7BFF", "#B05CFF", "#FFB21E"]), rib: pick(["#FFE36B", "#FFFFFF"]), st: "fly", t: 0, bounced: 0});
  SFX.drop(); hud(); return true;
}
function onPress(e){ if (mode !== "play") return; audio(); drop(); }
cv.addEventListener("pointerdown", onPress);
window.addEventListener("keydown", function(e){
  if (e.code === "Space" || e.key === " "){
    if (mode === "play"){ e.preventDefault(); audio(); drop(); }
    else if (mode === "menu"){ e.preventDefault(); start(); }
  } else if ((e.key === "p" || e.key === "Escape") && (mode === "play" || mode === "pause")) togglePause();
});
function togglePause(){
  if (mode === "play"){ mode = "pause"; $("pauseOv").hidden = false; }
  else if (mode === "pause"){ mode = "play"; $("pauseOv").hidden = true; }
}
document.addEventListener("visibilitychange", function(){ if (document.hidden && mode === "play") togglePause(); });

/* ---------- effects ---------- */
function pop(x, y, text, col, big){ pops.push({x: x, y: y, text: text, col: col || "#FFE36B", l: 1.3, big: !!big}); }
function sparkle(x, y, n, cols){ for (var i = 0; i < n; i++){ var a = Math.random() * 6.28, v = rnd(60, 220); fx.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: rnd(.5, 1), c: pick(cols || ["#FFE36B", "#FFFFFF", "#FF6B8A", "#7CFFB2"]), r: rnd(2, 4.5)}); } }
function showClose(kind, text){ closeup = {k: kind, t: 0, d: kind === "hefau" ? 2.2 : 1.7, text: text}; }

/* ---------- gift resolution ---------- */
function deliver(g, h){
  g.st = "in"; g.t = 0; h.glow = 1;
  var c = h.ch, cx = c.x + c.w / 2, half = c.w / 2 - c.lip, perfect = Math.abs(g.x - cx) < half * .38;
  if (h.kind === "dark"){
    hearts--; streak = 0; SFX.dark(); shake = .3; pop(cx, c.top - 20, T.dark, "#FF8A8A", true);
    if (hearts <= 0){ endWhy = "hearts"; endT = .9; }
    hud(); return;
  }
  h.gifted = true;
  streak++; bestStreak = Math.max(bestStreak, streak); delivered++;
  var m = mult(), base = 100, label = T.ok, col = "#FFE36B";
  if (h.kind === "grand"){ base = 300; gifts += 2; label = T.grand; col = "#FFD0E0"; SFX.grand(); sparkle(cx, c.top, 26, ["#FF6B8A", "#FFFFFF", "#FFE36B"]); h.cheer = 2.5; }
  else if (h.kind === "hefau"){ base = 500; gifts += 3; label = T.hefau + " +3 🎁"; col = "#FFD34D"; SFX.hefau(); sparkle(cx, c.top, 40, ["#FFD34D", "#FFF3B0", "#26D3C2"]); showClose("hefau", T.hefau); }
  else SFX.ok();
  var pts = base * m;
  if (perfect){ pts += 50; perfects++; gifts++; if (h.kind === "lit"){ label = T.perfect; SFX.perfect(); } sparkle(cx, c.top, 16); }
  score += pts;
  pop(cx, c.top - 16, label, col, h.kind !== "lit");
  pop(cx, c.top - 42, "+" + fmt(pts) + (m > 1 ? "  ×" + m : ""), "#FFFFFF");
  if (h.kind === "lit" && streak % 5 === 0 && !closeup){ showClose("magic", T.meow); SFX.meow(); }
  hud();
}
function missed(g, text){
  if (g.bounced < 0) return;
  streak = 0; pop(g.x, g.y - 14, text || T.miss, "#BFD4FF"); SFX.miss(); hud(); g.bounced = -1;
}
function bounce(g, dir, txt){ g.vx = dir * rnd(60, 140); g.vy = -Math.abs(g.vy) * .35 - 60; g.vr = rnd(-9, 9); if (g.bounced >= 0) g.bounced++; SFX.bounce(); if (txt) pop(g.x, g.y - 10, txt, "#E6F0FF"); }

function stepGift(g, dt){
  var py = g.y;
  g.vx += (-g.vx * .85 + wind * 150) * dt; g.vy += 900 * dt;
  g.x += g.vx * dt; g.y += g.vy * dt; g.rot += g.vr * dt;
  if (gloppo && !gloppo.got && Math.hypot(g.x - gloppo.x, g.y - gloppo.y) < 34){
    g.st = "gone"; gloppo.got = 1; gloppo.t = 0; gifts += 2; var gp = 50 * mult(); score += gp; SFX.gloppo(); sparkle(gloppo.x, gloppo.y, 22, ["#DFE538", "#77A304", "#FFFFFF"]);
    pop(gloppo.x, gloppo.y - 40, T.gloppo, "#DFE538", true); pop(gloppo.x, gloppo.y - 64, "+" + gp, "#FFFFFF"); hud(); return;
  }
  for (var i = 0; i < birds.length; i++){ var b = birds[i]; if (!b.scared && Math.hypot(g.x - b.x, g.y - b.y) < 19){ b.scared = 1; bounce(g, g.x < b.x ? -1 : 1, T.bird); SFX.bird(); } }
  for (i = 0; i < puffs.length; i++){ var p = puffs[i]; if (!p.hit && p.r > 9 && Math.hypot(g.x - p.x, g.y - p.y) < p.r + 7){ p.hit = 1; g.vy = Math.min(g.vy * .3, -40) - 80; g.vx += rnd(-120, 120); if (g.bounced >= 0) g.bounced++; pop(g.x, g.y - 10, T.puff, "#E6F0FF"); SFX.bounce(); } }
  for (i = 0; i < bugs.length; i++){
    var bg = bugs[i]; if (bg.dead || !bg.pos) continue;
    if (Math.hypot(g.x - bg.pos.x, g.y - (bg.pos.y - 10)) < 18){
      bg.dead = 1; bg.vy = -280; bg.vx = rnd(-60, 60); bg.rot = 0; var bp = 30 * mult(); score += bp; SFX.bonk(); sparkle(bg.pos.x, bg.pos.y, 10, ["#FFFFFF", "#FF5B5B"]);
      pop(bg.pos.x, bg.pos.y - 30, T.bonk + " +" + bp, "#FFB0B0"); g.vy = -180; g.vx = rnd(-80, 80); g.bounced = -1; hud(); return;
    }
  }
  for (i = 0; i < houses.length; i++){
    var h = houses[i];
    if (g.x < h.x - 40 || g.x > h.x + h.w + 40) continue;
    var c = h.ch, ol = c.x + c.lip, orr = c.x + c.w - c.lip;
    if (py < c.top && g.y >= c.top && g.x > ol + 2 && g.x < orr - 2){
      var sit = null; for (var k = 0; k < bugs.length; k++) if (bugs[k].h === h && bugs[k].st === "sit" && !bugs[k].dead) sit = bugs[k];
      if (sit){ g.st = "gone"; sit.loot = (sit.loot || 0) + 1; missed(g, T.stolen); return; }
      g.y = c.top; deliver(g, h); return;
    }
    if (g.y + 8 > c.top && g.x + 8 > c.x - 4 && g.x - 8 < c.x + c.w + 4 && g.y - 8 < roofY(h, g.x) + 6 && (g.x <= ol + 2 || g.x >= orr - 2 || g.y > c.top + 2)){
      var dir = g.x < c.x + c.w / 2 ? -1 : 1; g.x = dir < 0 ? c.x - 13 : c.x + c.w + 13; bounce(g, dir); continue;
    }
    if (h.ant){ var a = h.ant; if ((Math.abs(g.x - a.x) < 7 && g.y > a.top && g.y < roofY(h, a.x)) || (Math.abs(g.x - a.x) < 17 && Math.abs(g.y - (a.top + 8)) < 8)){ bounce(g, g.x < a.x ? -1 : 1); continue; } }
    if (g.x > h.x - 12 && g.x < h.x + h.w + 12 && g.y + 7 > roofY(h, g.x)){ g.st = "land"; g.t = 0; g.y = roofY(h, g.x) - 7; g.h = h; missed(g); return; }
  }
  if (g.y > GY - 6){ g.st = "land"; g.t = 0; g.y = GY - 6; missed(g); return; }
  if (g.x < camX - 60 || g.y < -300){ g.st = "gone"; missed(g); }
}

/* ---------- update ---------- */
function update(dt){
  tt += dt;
  if (closeup){ closeup.t += dt; if (closeup.t > closeup.d) closeup = null; }
  updSnow(dt);
  if (mode !== "play") return;
  play += dt; var d = diff();
  speed = 120 + 125 * d + Math.min(30, delivered * .6);
  camX += speed * dt; cool -= dt; if (magicPaw > 0) magicPaw -= dt * 2.4;
  windT -= dt; if (windT <= 0){ windT = rnd(6, 10); var mx = .3 + .7 * d; windTo = Math.random() < .2 ? 0 : rnd(-mx, mx); if (Math.abs(windTo) < .12) windTo = 0; }
  wind += (windTo - wind) * Math.min(1, dt * .9);
  ensureHouses();
  houses.forEach(function(h){
    if (h.cheer > 0) h.cheer -= dt;
    if (!h.smoke) return; h.smokeT -= dt;
    if (h.smokeT <= 0){ h.smokeT = rnd(1.1, 1.8); puffs.push({x: h.ch.x + h.ch.w / 2, y: h.ch.top - 6, r: 6, vy: -34, l: 3}); }
  });
  for (var i = puffs.length - 1; i >= 0; i--){ var p = puffs[i]; p.l -= dt; p.y += p.vy * dt; p.x += wind * 40 * dt; p.r = Math.min(20, p.r + 9 * dt); if (p.l <= 0) puffs.splice(i, 1); }
  nextBird -= dt;
  if (nextBird <= 0 && play > 6){ nextBird = rnd(4.5, 7.5) - d * 2.2; birds.push({x: camX + W + 30, y: rnd(SY + 70, Math.max(SY + 80, Math.min(GY - 250, H * .5))), vx: -rnd(40, 90), ph: Math.random() * 6, scared: 0}); }
  for (i = birds.length - 1; i >= 0; i--){ var b = birds[i]; b.x += b.vx * dt; b.y += (b.scared ? -160 : Math.sin(tt * 2 + b.ph) * 14) * dt; if (b.scared) b.x -= 80 * dt; if (b.x < camX - 60 || b.y < -40) birds.splice(i, 1); }
  nextGloppo -= dt;
  if (!gloppo && nextGloppo <= 0){ gloppo = {x: camX + W + 50, y0: Math.max(SY + 110, H * .34), y: 0, t: 0, got: 0}; nextGloppo = rnd(18, 26); }
  if (gloppo){ gloppo.t += dt; gloppo.x += speed * .5 * dt; if (gloppo.got){ gloppo.y0 -= 150 * dt; gloppo.x += speed * .5 * dt; } gloppo.y = gloppo.y0 + Math.sin(tt * 2.2) * 22; if (gloppo.x < camX - 80 || gloppo.y < -80) gloppo = null; }
  for (i = bugs.length - 1; i >= 0; i--){
    var bg = bugs[i], h = bg.h;
    if (h.x + h.w < camX - 100){ bugs.splice(i, 1); continue; }
    if (bg.dead){ bg.pos.x += bg.vx * dt; bg.pos.y += bg.vy * dt; bg.vy += 900 * dt; bg.rot += 10 * dt; if (bg.pos.y > H + 60) bugs.splice(i, 1); continue; }
    if (h.x - camX > W + 20){ bg.pos = null; continue; }
    var c = h.ch, ccx = c.x + c.w / 2, ex = bg.side < 0 ? h.x - 6 : h.x + h.w + 6;
    bg.t += dt;
    if (bg.st === "walk"){ bg.u = Math.min(1, bg.u + dt * .42); if (bg.u >= 1){ bg.st = "sit"; bg.t = 0; } }
    else if (bg.st === "sit"){ if (bg.t > 1.7) bg.st = "back"; }
    else bg.u = Math.max(0, bg.u - dt * .42);
    var edge = bg.side < 0 ? c.x - 10 : c.x + c.w + 10, x, y;
    if (bg.u <= .8){ x = ex + (edge - ex) * (bg.u / .8); y = roofY(h, x); }
    else { var q = (bg.u - .8) / .2; x = edge + (ccx - edge) * q; y = roofY(h, edge) + (c.top + 2 - roofY(h, edge)) * q; }
    bg.pos = {x: x, y: y};
  }
  for (i = items.length - 1; i >= 0; i--){
    var g = items[i];
    if (g.st === "fly"){ for (var s = 0; s < 3 && g.st === "fly"; s++) stepGift(g, dt / 3); }
    else { g.t += dt; if (g.st === "land" && g.h){ g.x += (g.x < g.h.x + g.h.w / 2 ? -1 : 1) * 40 * dt; g.y = roofY(g.h, g.x) - 7; } }
    if (g.st === "gone" || (g.st !== "fly" && g.t > (g.st === "in" ? .35 : 1.2))) items.splice(i, 1);
  }
  for (i = fx.length - 1; i >= 0; i--){ var f = fx[i]; f.l -= dt; f.vy += 300 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.l <= 0) fx.splice(i, 1); }
  for (i = pops.length - 1; i >= 0; i--){ pops[i].l -= dt; pops[i].y -= 34 * dt; if (pops[i].l <= 0) pops.splice(i, 1); }
  houses.forEach(function(h){ if (h.glow > 0) h.glow -= dt; });
  if (shake > 0) shake -= dt;
  if (endT > 0){ endT -= dt; if (endT <= 0) finish(endWhy || "gifts"); }
  else if (gifts <= 0 && !items.some(function(g){ return g.st === "fly"; })){ endWhy = "gifts"; endT = 1; }
  if (Math.random() < dt / 7) bells(.9, .025);
}
function updSnow(dt){
  var n = Math.round(Math.min(140, W * H / 2600));
  while (flakes.length < n) flakes.push({x: Math.random() * W, y: Math.random() * H, r: rnd(1, 3.2), v: rnd(24, 60), ph: Math.random() * 6});
  var drift = wind * 70 - (mode === "play" ? speed * .25 : 20);
  for (var i = 0; i < flakes.length; i++){ var f = flakes[i]; f.y += f.v * dt; f.x += (drift * (f.r / 3) + Math.sin(tt + f.ph) * 10) * dt; if (f.y > H + 5){ f.y = -5; f.x = Math.random() * W; } if (f.x < -5) f.x += W + 10; if (f.x > W + 5) f.x -= W + 10; }
}

/* ---------- render ---------- */
var skyStars = []; for (var si = 0; si < 90; si++) skyStars.push({x: Math.random(), y: Math.random() * .55, r: rnd(.5, 1.8), ph: Math.random() * 6});
function drawSky(){
  var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#081032"); g.addColorStop(.55, "#1B2A78"); g.addColorStop(1, "#4A3C9A");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // northern lights
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  [["rgba(60,255,170,", 0, .22], ["rgba(120,140,255,", 2, .14], ["rgba(210,90,255,", 4, .1]].forEach(function(a){
    var base = H * (.15 + a[1] * .02), x, y;
    ctx.beginPath();
    for (x = 0; x <= W + 16; x += 16){ y = base + Math.sin(x / 140 + tt * .35 + a[1]) * 26 + Math.sin(x / 57 + tt * .6) * 8; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    for (x = W + 16; x >= 0; x -= 16){ y = base + 70 + Math.sin(x / 120 + tt * .3 + a[1]) * 30; ctx.lineTo(x, y); }
    ctx.closePath(); var lg = ctx.createLinearGradient(0, base - 30, 0, base + 100); lg.addColorStop(0, a[0] + "0)"); lg.addColorStop(.45, a[0] + a[2] + ")"); lg.addColorStop(1, a[0] + "0)"); ctx.fillStyle = lg; ctx.fill();
  });
  ctx.restore();
  for (var i = 0; i < skyStars.length; i++){ var s = skyStars[i], tw = .5 + .5 * Math.sin(tt * 2 + s.ph); ctx.globalAlpha = .4 + .6 * tw; circ(ctx, s.x * W, s.y * H, s.r, "#FFFFFF"); }
  ctx.globalAlpha = 1;
  // the North Star
  var nx = W * .84, ny = Math.max(104, H * .12), pul = 1 + Math.sin(tt * 2.4) * .08;
  var rg = ctx.createRadialGradient(nx, ny, 2, nx, ny, 70 * pul); rg.addColorStop(0, "rgba(255,250,210,.95)"); rg.addColorStop(.25, "rgba(255,230,150,.35)"); rg.addColorStop(1, "rgba(255,230,150,0)");
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(nx, ny, 70 * pul, 0, 6.28); ctx.fill();
  line(ctx, [nx, ny - 54 * pul, nx, ny + 80 * pul], "rgba(255,245,200,.35)", 1.6); line(ctx, [nx - 44 * pul, ny, nx + 44 * pul, ny], "rgba(255,245,200,.35)", 1.6);
  star(ctx, nx, ny, 22 * pul, "#FFF6C8", 4, .22); star(ctx, nx, ny, 11 * pul, "#FFFFFF", 4, .3);
  // far hills with pines (parallax)
  var o1 = camX * .12;
  ctx.fillStyle = "#33449A"; ctx.beginPath(); ctx.moveTo(0, H);
  for (var x = 0; x <= W + 20; x += 20) ctx.lineTo(x, GY - 120 - Math.sin((x + o1) / 160) * 26 - Math.sin((x + o1) / 61) * 8);
  ctx.lineTo(W + 20, H); ctx.closePath(); ctx.fill();
  var o2 = camX * .25, k0 = Math.floor(o2 / 90);
  for (var k = k0; k < k0 + Math.ceil(W / 90) + 2; k++){ var px = k * 90 - o2 + (Math.abs(k * 29) % 40), hh = 34 + (Math.abs(k * 37) % 5) * 7, yy = GY - 74 - (Math.abs(k * 53) % 3) * 8; pine(ctx, px, yy, hh, "#25356F", false); }
  var sg = ctx.createLinearGradient(0, GY - 64, 0, GY); sg.addColorStop(0, "#AFC2F0"); sg.addColorStop(1, "#EAF2FF"); ctx.fillStyle = sg; ctx.fillRect(0, GY - 64, W, 64);
}
function pine(c, x, y, h, col, lights, sd){
  c.fillStyle = col;
  for (var i = 0; i < 3; i++){ var w = h * (.5 - i * .11), yy = y - i * h * .26; c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x, yy - h * .42); c.lineTo(x + w, yy); c.closePath(); c.fill(); }
  if (lights){
    c.fillStyle = "#5A3418"; c.fillRect(x - 4, y, 8, 8);
    c.fillStyle = "rgba(255,255,255,.9)"; for (i = 0; i < 3; i++){ var yy2 = y - i * h * .26, w2 = h * (.5 - i * .11); c.beginPath(); c.moveTo(x - w2 + 2, yy2); c.lineTo(x + w2 - 2, yy2); c.lineTo(x + w2 * .6, yy2 - 4); c.lineTo(x - w2 * .6, yy2 - 4); c.closePath(); c.fill(); }
    for (i = 0; i < 9; i++){ var on = ((tt * 3 + i + (sd || 0)) | 0) % 3 !== 0; var lx = x + Math.sin(i * 2.3 + (sd || 0)) * h * .3 * (1 - i / 11), ly = y - 6 - i * h * .075; circ(c, lx, ly, 2.6, on ? ["#FF4B5C", "#FFE14B", "#4BD3FF", "#7CFF7A"][i % 4] : "#444C6A"); }
    star(c, x, y - h * .9, 7, "#FFE14B", 5, .45);
  }
}
function drawHouse(h){
  var x = h.x - camX, w = h.w, top = h.top, c = h.ch, cx = c.x - camX, dark = h.kind === "dark", k;
  rr(ctx, x, top, w, GY - top, 4, h.wall);
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(x + w - 14, top, 14, GY - top);
  var wins = h.kind === "grand" ? [] : [[x + w * .16, top + 24], [x + w * .64, top + 24]];
  wins.forEach(function(q){
    var ww = w * .2, wh = 30;
    rr(ctx, q[0] - 3, q[1] - 3, ww + 6, wh + 6, 4, "#FFFFFF");
    if (dark) rr(ctx, q[0], q[1], ww, wh, 3, "#1A2040");
    else {
      var gl = ctx.createRadialGradient(q[0] + ww / 2, q[1] + wh / 2, 2, q[0] + ww / 2, q[1] + wh / 2, ww); gl.addColorStop(0, "#FFF6B0"); gl.addColorStop(1, "#FFB23A");
      rr(ctx, q[0], q[1], ww, wh, 3, gl);
      // advent candle bridge in the window
      var bx = q[0] + ww / 2, by = q[1] + wh - 3;
      ctx.fillStyle = "#7A3A10"; ctx.beginPath(); ctx.arc(bx, by, ww * .42, Math.PI, 0); ctx.lineTo(bx + ww * .42, by + 2); ctx.lineTo(bx - ww * .42, by + 2); ctx.closePath(); ctx.fill();
      for (var j = -2; j <= 2; j++){ var cx2 = bx + j * ww * .15, cy2 = by - Math.cos(j / 2.6) * ww * .33; ctx.fillStyle = "#FFFFFF"; ctx.fillRect(cx2 - 1.2, cy2 - 4, 2.4, 4); circ(ctx, cx2, cy2 - 6 + Math.sin(tt * 9 + j) * .5, 1.8, "#FFE14B"); }
    }
    line(ctx, [q[0] + ww / 2, q[1], q[0] + ww / 2, q[1] + wh * .45], "#FFFFFF", 1.6);
  });
  // door with wreath
  var dw = Math.min(30, w * .2), dx = x + w * .5 - dw / 2, dh = Math.min(48, (GY - top) * .42);
  rr(ctx, dx, GY - dh, dw, dh, 6, dark ? "#3A3048" : "#7A3A1A"); circ(ctx, dx + dw - 6, GY - dh / 2, 2, "#F2C14E");
  if (!dark){
    var wx = dx + dw / 2, wy = GY - dh + 14;
    ctx.strokeStyle = "#1F8F4A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(wx, wy, 8, 0, 6.28); ctx.stroke();
    for (k = 0; k < 6; k++) circ(ctx, wx + Math.cos(k) * 8, wy + Math.sin(k) * 8, 1.6, "#FF3B4B");
    ctx.fillStyle = "#E8283A"; ctx.beginPath(); ctx.moveTo(wx - 4, wy + 6); ctx.lineTo(wx + 4, wy + 6); ctx.lineTo(wx + 6, wy + 14); ctx.lineTo(wx, wy + 9); ctx.lineTo(wx - 6, wy + 14); ctx.closePath(); ctx.fill();
    var sy = top + 64;
    if (sy < GY - dh - 20 && h.kind !== "grand"){ // stockings on a little line
      line(ctx, [x + 8, sy, x + w - 8, sy], "rgba(255,255,255,.7)", 1.2);
      for (k = 0; k < 3; k++){ var sx = x + w * (.25 + k * .25), col = ["#E8283A", "#1FBF6A", "#2F7BFF"][k];
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx + 4, sy + 11); ctx.quadraticCurveTo(sx + 11, sy + 12, sx + 10, sy + 16); ctx.lineTo(sx - 1, sy + 16); ctx.quadraticCurveTo(sx - 5, sy + 15, sx - 4, sy + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#FFFFFF"; ctx.fillRect(sx - 5, sy - 1, 10, 4); }
    }
  } else {
    ctx.fillStyle = "rgba(200,210,255,.6)"; ctx.font = "700 13px Oswald, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Zz", dx + dw / 2, GY - dh - 6);
  }
  if (h.kind === "grand") drawGrandWindow(h, x, top, w);
  // chimney body (the roof covers its base)
  var base = Math.max(roofY(h, c.x), roofY(h, c.x + c.w)) + 6;
  rr(ctx, cx, c.top + 6, c.w, base - c.top - 6, 0, "#C2503A");
  ctx.fillStyle = "rgba(0,0,0,.18)"; for (var by2 = c.top + 12; by2 < base; by2 += 8) for (var bx2 = cx + ((by2 / 8 | 0) % 2) * 6; bx2 < cx + c.w - 4; bx2 += 12) ctx.fillRect(bx2, by2, 10, 1.5);
  // roof + snow cap
  ctx.fillStyle = h.roof; ctx.beginPath(); ctx.moveTo(x - 12, top + 2); ctx.lineTo(x + w / 2, top - h.rh); ctx.lineTo(x + w + 12, top + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#F4F9FF"; ctx.beginPath(); ctx.moveTo(x - 14, top + 3); ctx.lineTo(x + w / 2, top - h.rh - 5); ctx.lineTo(x + w + 14, top + 3); ctx.lineTo(x + w + 4, top + 3); ctx.lineTo(x + w / 2, top - h.rh + 7); ctx.lineTo(x - 4, top + 3); ctx.closePath(); ctx.fill();
  // chimney rim and the dark opening
  rr(ctx, cx - 4, c.top, c.w + 8, 9, 3, h.kind === "hefau" ? "#E0B040" : "#9A3A2A");
  ctx.fillStyle = "#F4F9FF"; ctx.fillRect(cx - 4, c.top - 3, c.w + 8, 4);
  rr(ctx, cx + c.lip, c.top - 1, c.w - c.lip * 2, 5, 2, "#1A0A08");
  if (!dark && h.glow > 0){ ctx.globalAlpha = Math.min(1, h.glow); ell(ctx, cx + c.w / 2, c.top, c.w * .8, 14, "rgba(255,230,120,.6)"); ctx.globalAlpha = 1; }
  if (!dark){ // Christmas lights along the eaves
    var n = Math.floor(w / 14) + 2;
    for (k = 0; k <= n; k++){ var u = k / n, lx = x - 10 + u * (w + 20), ly = roofY(h, h.x - 10 + u * (w + 20)) + 7; var on = ((tt * 2.5 + k + h.seed) | 0) % 2; circ(ctx, lx, ly, 3, on ? ["#FF3B4B", "#FFE14B", "#3BD3FF", "#5CFF7A", "#FF8AE0"][k % 5] : "rgba(255,255,255,.25)"); }
  }
  if (h.ant){ var ax = h.ant.x - camX, at = h.ant.top; line(ctx, [ax, roofY(h, h.ant.x), ax, at], "#8A94B8", 3); line(ctx, [ax - 14, at + 8, ax + 14, at + 8], "#8A94B8", 2.6); line(ctx, [ax - 9, at + 16, ax + 9, at + 16], "#8A94B8", 2.2); circ(ctx, ax, at, 2.6, Math.floor(tt * 2) % 2 ? "#FF3B4B" : "#6A2030"); }
  if (h.kind === "hefau") drawHefauChimney(h, cx, c, base);
}
function drawGrandWindow(h, x, top, w){
  var ww = Math.min(w * .74, 136), wh = 70, wx = x + (w - ww) / 2, wy = top + 14;
  rr(ctx, wx - 4, wy - 4, ww + 8, wh + 8, 6, "#FFFFFF");
  var gl = ctx.createLinearGradient(0, wy, 0, wy + wh); gl.addColorStop(0, "#FFE9A0"); gl.addColorStop(1, "#FFB040");
  rr(ctx, wx, wy, ww, wh, 4, gl);
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  if (window.S60Bestefar){ try { S60Bestefar.draw(ctx, wx + ww * .3, wy + 74, .5); } catch(e){} }
  ctx.save(); ctx.translate(wx + ww * .72, wy + wh + 4); ctx.scale(.52, .52); drawGrandmaBust(ctx, tt, h.cheer > 0); ctx.restore();
  ctx.restore();
  for (var k = 0; k <= 8; k++){ var gx = wx + k * ww / 8, gy = wy - 4 + Math.sin(k / 8 * Math.PI) * 7; circ(ctx, gx, gy, 5, "#1F8F4A"); if (k % 2) circ(ctx, gx, gy + 3, 2, "#FF3B4B"); }
  ctx.save(); ctx.translate(x + w * .5, top - h.rh * .35); ctx.fillStyle = "#FF5B7A"; ctx.beginPath(); ctx.moveTo(0, 7); ctx.bezierCurveTo(-13, -3, -7, -13, 0, -5); ctx.bezierCurveTo(7, -13, 13, -3, 0, 7); ctx.fill(); ctx.restore();
}
function drawHefauChimney(h, cx, c, base){
  // the golden cobra wrapped around its chimney, in a Santa hat
  var mid = c.top + (base - c.top) * .5, hx = cx + c.w + 30, closed = blinkAt(tt, .9);
  ctx.save(); ctx.shadowColor = "rgba(255,210,80,.9)"; ctx.shadowBlur = 16 + Math.sin(tt * 4) * 6;
  drawHefau(ctx, hx, Math.min(base, mid + 30), 112, closed, false, true);
  ctx.restore();
  // the tail coiled around the chimney (in front)
  [mid - 2, mid + 14].forEach(function(yy){
    var g = ctx.createLinearGradient(0, yy - 7, 0, yy + 7); g.addColorStop(0, "#FFF0A0"); g.addColorStop(.5, "#E3B23C"); g.addColorStop(1, "#9A6A12");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx + c.w / 2, yy, c.w / 2 + 9, 7, -.08, 0, 6.28); ctx.fill();
    ctx.fillStyle = "#26D3C2"; for (var k = -2; k <= 2; k++) ctx.fillRect(cx + c.w / 2 + k * c.w * .2 - 2, yy - 2, 4, 4);
  });
  line(ctx, [cx + c.w + 8, mid + 14, hx - 18, Math.min(base, mid + 30) - 6], "#E3B23C", 9);
  var p = .5 + .5 * Math.sin(tt * 5); ctx.globalAlpha = .45 + p * .4; star(ctx, cx + c.w / 2, c.top - 24, 10 + p * 3, "#FFE36B", 4, .3); ctx.globalAlpha = 1;
}
function drawTree(t){ var x = t.x - camX; if (x < -60 || x > W + 60) return; pine(ctx, x, GY - 8, t.hgt, "#178A4A", true, t.seed); }
function drawGift(g){
  var x = g.x - camX, y = g.y;
  ctx.save();
  if (g.st === "in"){ var k = Math.max(.01, 1 - g.t / .35); ctx.translate(x, y + (1 - k) * 12); ctx.scale(k, k); } else ctx.translate(x, y);
  ctx.rotate(g.rot); if (g.st === "land") ctx.globalAlpha = Math.max(0, 1 - g.t / 1.2);
  rr(ctx, -9, -8, 18, 16, 3, g.col); ctx.fillStyle = g.rib; ctx.fillRect(-2, -8, 4, 16); ctx.fillRect(-9, -2, 18, 4);
  ell(ctx, -4, -10, 4.5, 3, g.rib, -.5); ell(ctx, 4, -10, 4.5, 3, g.rib, .5);
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawBird(b){ // red bullfinch
  var x = b.x - camX, y = b.y, f = Math.sin(tt * 18 + b.ph);
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
  ell(ctx, 0, 0, 11, 9, "#6A7490"); ell(ctx, 2, 3, 8, 6.5, "#FF4B3A"); ell(ctx, 7, -5, 6.5, 6, "#1A1A24");
  ctx.fillStyle = "#3A3A44"; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.quadraticCurveTo(-6, -14 - f * 8, -15, -6 - f * 10); ctx.quadraticCurveTo(-8, 0, -2, 2); ctx.fill();
  ctx.fillStyle = "#2A2A30"; ctx.beginPath(); ctx.moveTo(12, -5); ctx.lineTo(16, -3.5); ctx.lineTo(12, -2); ctx.fill();
  circ(ctx, 8.5, -6, 1.5, "#FFFFFF"); ctx.fillStyle = "#1A1A24"; ctx.fillRect(-14, -1, 6, 3);
  ctx.restore();
}
function drawBug(bg){
  if (!bg.pos || !ready(IMG.bug)) return;
  var x = bg.pos.x - camX, y = bg.pos.y, s = 46;
  ctx.save(); ctx.translate(x, y - 10);
  var dir = bg.st === "back" ? bg.side : -bg.side;
  if (bg.dead) ctx.rotate(bg.rot);
  else ctx.rotate(-dir * Math.PI / 2 * .85 + Math.sin(tt * 18) * .06);
  ctx.drawImage(IMG.bug, -s / 2, -s * .466, s, s * .932);
  ctx.restore();
  if (bg.loot){ rr(ctx, x - 6, y - 34, 12, 10, 2, "#E8283A"); ctx.fillStyle = "#FFE36B"; ctx.fillRect(x - 1, y - 34, 2, 10); }
}
function drawGloppo(){
  if (!gloppo || !ready(IMG.gloppo)) return;
  var x = gloppo.x - camX, y = gloppo.y, s = 62;
  ctx.save(); ctx.translate(x, y);
  var gg = ctx.createRadialGradient(0, 0, 4, 0, 0, 54); gg.addColorStop(0, "rgba(223,229,56,.45)"); gg.addColorStop(1, "rgba(223,229,56,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 6.28); ctx.fill();
  if (gloppo.got) ctx.rotate(Math.sin(gloppo.t * 12) * .25);
  ctx.drawImage(IMG.gloppo, -s / 2, -s * .52, s, s * 1.036);
  if (gloppo.got){ rr(ctx, -8, -2, 16, 14, 3, "#E8283A"); ctx.fillStyle = "#FFE36B"; ctx.fillRect(-1.5, -2, 3, 14); }
  ctx.restore();
  for (var i = 0; i < 5; i++){ ctx.globalAlpha = .6 - i * .1; flake(ctx, x + 32 + i * 12, y + Math.sin(tt * 4 + i) * 8, 3, "#F2FF9A"); } ctx.globalAlpha = 1;
}
function drawWind(){
  var x = W / 2, y = Math.max(70, SY - 62), a = Math.abs(wind), dir = wind >= 0 ? 1 : -1;
  ctx.font = "700 12px 'IBM Plex Sans', sans-serif"; ctx.textBaseline = "middle";
  var lw = ctx.measureText(T.wind).width, bw = lw + 84;
  rr(ctx, x - bw / 2, y - 15, bw, 30, 15, "rgba(8,16,50,.6)");
  ctx.textAlign = "left"; ctx.fillStyle = "#DDEBFF"; ctx.fillText(T.wind, x - bw / 2 + 12, y);
  var ax = x - bw / 2 + lw + 48;
  // little weather vane: arrow length and colour show the strength
  if (a < .06){ ctx.textAlign = "center"; ctx.fillStyle = "#9FB4E8"; ctx.font = "700 11px 'IBM Plex Sans', sans-serif"; ctx.fillText(T.calm, ax, y); }
  else {
    var len = 8 + a * 24, col = a > .65 ? "#FF6B5B" : a > .35 ? "#FFD34D" : "#7CFFB2";
    line(ctx, [ax - dir * len / 2, y, ax + dir * len / 2, y], col, 4);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + dir * (len / 2 + 8), y); ctx.lineTo(ax + dir * len / 2 - dir * 2, y - 7); ctx.lineTo(ax + dir * len / 2 - dir * 2, y + 7); ctx.closePath(); ctx.fill();
    line(ctx, [ax - dir * len / 2, y, ax - dir * (len / 2 + 6), y - 6], col, 2.5); line(ctx, [ax - dir * len / 2, y, ax - dir * (len / 2 + 6), y + 6], col, 2.5);
  }
  ctx.textBaseline = "alphabetic";
}
function drawPops(){
  ctx.textAlign = "center";
  pops.forEach(function(p){
    var a = Math.min(1, p.l * 1.6), fs = p.big ? 21 : 17;
    ctx.globalAlpha = a; ctx.font = "700 " + fs + "px Oswald, sans-serif";
    var tw = ctx.measureText(p.text).width;
    if (tw > W - 16){ fs = Math.floor(fs * (W - 16) / tw); ctx.font = "700 " + fs + "px Oswald, sans-serif"; tw = ctx.measureText(p.text).width; }
    var x = clamp(p.x - camX, tw / 2 + 8, W - tw / 2 - 8);
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(10,10,40,.8)"; ctx.strokeText(p.text, x, p.y); ctx.fillStyle = p.col; ctx.fillText(p.text, x, p.y);
  });
  ctx.globalAlpha = 1;
}
function drawCloseup(){
  if (!closeup) return;
  var t = closeup.t, d = closeup.d, k = t < .25 ? t / .25 : t > d - .25 ? (d - t) / .25 : 1, s = .6 + .4 * (1 - Math.pow(1 - k, 3));
  var R = Math.min(92, W * .23), x = W / 2, y = Math.max(SY + R + 40, H * .38);
  var closed = (t > .7 && t < .82) || (t > .95 && t < 1.07) || (t > 1.6 && t < 1.72);
  ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.translate(x, y); ctx.scale(s, s);
  var hf = closeup.k === "hefau", gg = ctx.createRadialGradient(0, 0, R * .2, 0, 0, R); gg.addColorStop(0, hf ? "#2A5AB8" : "#FFB45C"); gg.addColorStop(1, hf ? "#0B1A55" : "#C2502A");
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.28); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#FFD34D"; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 3, 0, 6.28); ctx.clip();
  if (hf){ if (ready(IMG.hefau)){ var sc = R * 2.2 / 200; ctx.scale(sc, sc); ctx.translate(-166, -92); ctx.drawImage(IMG.hefau, 0, 0); hefauEyes(ctx, closed); hat(ctx, 166, HEF.top + 22, 96, .12); } }
  else { ctx.translate(0, 10); ctx.scale(R / 17, R / 17); drawCatHead(ctx, closed ? "blink" : t > 1.25 ? "laugh" : "normal", 0); }
  ctx.restore(); ctx.restore();
  ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.font = "700 24px Oswald, sans-serif"; ctx.textAlign = "center";
  var ly = y + R * s + 30; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(10,10,40,.85)"; ctx.strokeText(closeup.text, x, ly); ctx.fillStyle = "#FFE36B"; ctx.fillText(closeup.text, x, ly);
  ctx.restore();
}
function render(){
  ctx.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
  if (shake > 0) ctx.translate(Math.sin(tt * 80) * 4 * shake / .3, 0);
  drawSky();
  trees.forEach(drawTree);
  houses.forEach(function(h){ if (h.x - camX < W + 60 && h.x + h.w - camX > -80) drawHouse(h); });
  puffs.forEach(function(p){ ctx.globalAlpha = Math.min(.85, p.l / 1.5); circ(ctx, p.x - camX, p.y, p.r, p.r > 9 ? "#C8D0E8" : "#E8EEFF"); circ(ctx, p.x - camX - p.r * .3, p.y - p.r * .3, p.r * .5, "rgba(255,255,255,.6)"); }); ctx.globalAlpha = 1;
  bugs.forEach(drawBug);
  ctx.fillStyle = "#F4F9FF"; ctx.fillRect(-10, GY, W + 20, H - GY + 10);
  for (var x = -(camX % 60); x < W + 60; x += 60) ell(ctx, x, GY + 3, 34, 6, "#DCE8FF");
  birds.forEach(drawBird);
  drawGloppo();
  items.forEach(drawGift);
  ctx.save(); var bob = RM ? 0 : Math.sin(tt * 2.2) * 6; ctx.translate(SX, SY + bob); ctx.scale(SS, SS);
  for (var s = 0; s < 10; s++){ ctx.globalAlpha = (1 - s / 10) * .7; flake(ctx, -90 - s * 18, 20 + Math.sin(tt * 5 + s) * 8, 3 + (1 - s / 10) * 2, "#FFF7C2"); } ctx.globalAlpha = 1;
  drawTeam(ctx, tt); ctx.restore();
  fx.forEach(function(f){ ctx.globalAlpha = Math.max(0, Math.min(1, f.l)); circ(ctx, f.x - camX, f.y, f.r, f.c); }); ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,.85)"; flakes.forEach(function(f){ ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill(); });
  drawPops();
  if (mode === "play" || mode === "pause") drawWind();
  drawCloseup();
}

/* ---------- menu / end-screen hero: Magic and Hefau blinking ---------- */
var heroes = [$("hero"), $("hero2")].filter(Boolean);
function drawHero(){
  heroes.forEach(function(hero, n){
    if (hero.offsetParent === null) return;
    var c = hero.getContext("2d"), w = hero.width, h = hero.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.save(); c.translate(w * .28, h * .62); c.scale(h / 40, h / 40); drawCatHead(c, blinkAt(tt, n) ? "blink" : (mode === "over" ? "laugh" : "normal"), 0); c.restore();
    if (ready(IMG.hefau)){ var hs = h * .96 / HEF.h, ww = HEF.w * hs; c.save(); c.translate(w * .72 - ww / 2, h * .04); c.scale(hs, hs); c.drawImage(IMG.hefau, 0, 0); hefauEyes(c, blinkAt(tt, 1.6 + n)); hat(c, 166, HEF.top + 22, 96, .12); c.restore(); }
  });
}

/* ---------- loop ---------- */
var last = 0;
function loop(ts){
  var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
  if (mode !== "pause") update(dt);
  if (mode === "menu" || mode === "over"){ camX += 40 * dt; ensureHouses(); }
  render(); drawHero();
  requestAnimationFrame(loop);
}

/* ---------- UI wiring ---------- */
function setMute(m){ mute = m; lsSet(MKEY, m ? "1" : "0"); $("muteBtn").textContent = m ? "🔇" : "🔊"; }
$("muteBtn").onclick = function(e){ e.stopPropagation(); audio(); setMute(!mute); };
$("pauseBtn").onclick = function(e){ e.stopPropagation(); togglePause(); };
$("resumeBtn").onclick = function(){ togglePause(); };
$("playBtn").onclick = function(){ start(); };
$("againBtn").onclick = function(){ start(); };
$("bestM").textContent = fmt(best);
setMute(mute);
if (window.S60Bestefar) try { S60Bestefar.init({xmas: true, game: "julegaver", mode: function(){ return "menu"; }}); } catch(e){}
var qrEl = $("qr"); if (qrEl && window.S60Social && window.qrcode) try { qrEl.innerHTML = S60Social.qrSVG(URL0); } catch(e){}
function shareText(){ return T.share.replace("{d}", delivered).replace("{n}", fmt(score)).replace("{u}", URL0); }
if (window.S60ScoreShare) S60ScoreShare.bind($("scoreShare"), {game: "julegaver", links: $("scoreLinks"), lang: LANG, gameName: T.name, url: URL0, score: function(){ return score; }, text: shareText});
$("shareBtn").onclick = function(){
  var d = {title: T.name, text: T.share.replace("{d}", delivered).replace("{n}", fmt(score)).replace(" {u}", ""), url: URL0};
  if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share(d).catch(function(){});
  else if (navigator.clipboard) navigator.clipboard.writeText(URL0).then(function(){ $("copied").textContent = $("copied").getAttribute("data-ok"); }, function(){});
  try { window.goatcounter && goatcounter.count && goatcounter.count({path: "julegaver-share", title: "julegaver share", event: true}); } catch(e){}
};
if (document.fonts && document.fonts.load) try { document.fonts.load("700 20px Oswald"); document.fonts.load("700 12px 'IBM Plex Sans'"); } catch(e){}
resize(); reset();
requestAnimationFrame(loop);

/* hooks for the shared Stop60 scripts and for automated play-tests */
window.__jgPlay = function(){ return mode === "play"; };
window.__jgMute = function(){ return mute; };
window.__jg = {
  state: function(){ return {mode: mode, score: score, gifts: gifts, hearts: hearts, streak: streak, bestStreak: bestStreak, delivered: delivered, perfects: perfects, play: play, speed: speed, wind: wind, items: items.length, W: W, H: H, closeup: closeup && closeup.k}; },
  drop: drop, start: start, finish: finish, closeup: showClose,
  houses: function(){ return houses.map(function(h){ return {x: h.x - camX, w: h.w, kind: h.kind, gifted: h.gifted, ch: {x: h.ch.x - camX, w: h.ch.w, top: h.ch.top}}; }); },
  predict: function(){ // simulate a present dropped right now (same physics, no obstacles) and report where it lands
    var g = {x: camX + SX - 52 * SS, y: SY - 16 * SS, vx: speed, vy: -30}, dt = 1 / 180;
    for (var n = 0; n < 900; n++){
      var py = g.y; g.vx += (-g.vx * .85 + wind * 150) * dt; g.vy += 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      for (var i = 0; i < houses.length; i++){ var h = houses[i], c = h.ch;
        if (py < c.top && g.y >= c.top && g.x > c.x + c.lip + 2 && g.x < c.x + c.w - c.lip - 2) return {kind: h.kind, gifted: h.gifted, off: g.x - (c.x + c.w / 2), half: c.w / 2 - c.lip};
        if (g.y + 8 > c.top && g.x + 8 > c.x - 4 && g.x - 8 < c.x + c.w + 4 && g.y - 8 < roofY(h, g.x) + 6 && (g.x <= c.x + c.lip + 2 || g.x >= c.x + c.w - c.lip - 2 || g.y > c.top + 2)) return {kind: "wall"};
        if (g.x > h.x - 12 && g.x < h.x + h.w + 12 && g.y + 7 > roofY(h, g.x)) return {kind: "roof"}; }
      if (g.y > GY) return {kind: "ground"};
    }
    return null;
  }
};
})();
