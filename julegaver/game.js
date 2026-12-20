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
var TX2 = {
  no: {stageW: "Etappe {n}/5", bonusW: "Bonusrunde", clear: "Etappe fullført!", out: "Alle etapper fullført – god jul!",
    st: {village: ["Bygda", "Rolig start – treff skorsteinene!"], town: ["Byen", "Skorsteiner som flytter seg og røykpuffer!"], bonus1: ["Gaveregn!", "10 sekunder med gratis gaver!"],
      fjord: ["Fjorden", "Nordlys og vindkast – se etter varselet!"], night: ["Julenatta", "Mørkt! Lyse vinduer betyr at noen er hjemme."], bonus2: ["Stjerneregn!", "10 sekunder – gratis gaver og dobbel poeng!"],
      pole: ["Nordpolen", "Finalen! Snøstorm og Sneaky Bugs-angrep!"]},
    gust: "⚠ Vindkast!", storm: "❄ Snøstorm!", raid: "🐞 Sneaky Bugs-angrep!", flyby: "Gloppo slipper overraskelser!",
    pw: {magnet: "🧲 Magnet!", slow: "⏳ Sakte tid!", heart: "❤️ Ekstra hjerte!", star: "⭐ Nordstjerna: dobbel poeng!"},
    combo: ["Fin serie! ×2", "Super! ×3", "Fantastisk! ×4", "Julemagi! ×5"],
    gnurre: "😠 Gnurre vil stjele gaver!", gnHit: "Gnurre stakk av!", gnSnatch: "Gnurre snappet den!",
    hintT: "Dra fingeren: til siden – fart, opp/ned – høyde • Trykk – gave", hintK: "← → fart · ↑ ↓ høyde · Mellomrom – gave",
    speed: "Fart", music: "Musikk", sfx: "Lyder", on: "på", off: "av"},
  pl: {stageW: "Etap {n}/5", bonusW: "Runda bonusowa", clear: "Etap zaliczony!", out: "Wszystkie etapy ukończone – wesołych świąt!",
    st: {village: ["Wioska", "Spokojny start – trafiaj w kominy!"], town: ["Miasteczko", "Ruchome kominy i kłęby dymu!"], bonus1: ["Deszcz prezentów!", "10 sekund darmowych prezentów!"],
      fjord: ["Fiord", "Zorza i porywy wiatru – uważaj na ostrzeżenie!"], night: ["Wigilijna noc", "Ciemno! Jasne okna znaczą, że ktoś jest w domu."], bonus2: ["Deszcz gwiazd!", "10 sekund – darmowe prezenty i podwójne punkty!"],
      pole: ["Biegun Północny", "Finał! Śnieżyca i nalot Sneaky Bugs!"]},
    gust: "⚠ Poryw wiatru!", storm: "❄ Śnieżyca!", raid: "🐞 Nalot Sneaky Bugs!", flyby: "Gloppo zrzuca niespodzianki!",
    pw: {magnet: "🧲 Magnes!", slow: "⏳ Zwolniony czas!", heart: "❤️ Dodatkowe serce!", star: "⭐ Gwiazda Polarna: podwójne punkty!"},
    combo: ["Niezła seria! ×2", "Super! ×3", "Fantastycznie! ×4", "Świąteczna magia! ×5"],
    gnurre: "😠 Zrzęda chce ukraść prezenty!", gnHit: "Zrzęda uciekł!", gnSnatch: "Zrzęda go złapał!",
    hintT: "Przesuwaj palcem: w bok – prędkość, w górę/dół – wysokość • Stuknij – prezent", hintK: "← → prędkość · ↑ ↓ wysokość · Spacja – prezent",
    speed: "Prędkość", music: "Muzyka", sfx: "Dźwięki", on: "wł.", off: "wył."},
  en: {stageW: "Stage {n}/5", bonusW: "Bonus round", clear: "Stage clear!", out: "All stages complete – merry Christmas!",
    st: {village: ["The Village", "Easy start – hit the chimneys!"], town: ["The Town", "Moving chimneys and smoke puffs!"], bonus1: ["Gift Rain!", "10 seconds of free presents!"],
      fjord: ["The Fjord", "Northern lights and wind gusts – watch for the warning!"], night: ["Christmas Night", "Dark! Lit windows mean someone is home."], bonus2: ["Star Shower!", "10 seconds – free presents and double points!"],
      pole: ["The North Pole", "The finale! A snowstorm and a Sneaky Bugs raid!"]},
    gust: "⚠ Wind gust!", storm: "❄ Snowstorm!", raid: "🐞 Sneaky Bugs raid!", flyby: "Gloppo drops surprises!",
    pw: {magnet: "🧲 Magnet!", slow: "⏳ Slow time!", heart: "❤️ Extra heart!", star: "⭐ North Star: double points!"},
    combo: ["Nice streak! ×2", "Super! ×3", "Fantastic! ×4", "Christmas magic! ×5"],
    gnurre: "😠 Grumpkin wants the presents!", gnHit: "Grumpkin ran off!", gnSnatch: "Grumpkin snatched it!",
    hintT: "Drag your finger: sideways – speed, up/down – height • Tap – present", hintK: "← → speed · ↑ ↓ height · Space – present",
    speed: "Speed", music: "Music", sfx: "Sounds", on: "on", off: "off"}
};
for (var lk in TX2) for (var kk in TX2[lk]) TX[lk][kk] = TX2[lk][kk];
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
var SXB = 200, SXL = 60, SXR = 40, sxOff = 0, DSC = 1, lean = 0, spShow = 0, marks = [];
var GY, SX, SY, SS, SY0 = 128, SYMAX = 128, alt = .3, altHold = 0;
/* sleigh altitude: alt 0 = highest (just below the HUD), 1 = lowest (still above the tallest roofs) */
function layout(){ GY = H - Math.max(64, 62 / Math.max(.5, K)); SS = Math.max(.68, Math.min(1, W / 560)); DSC = W < 700 ? .7 : 1;
  /* the present drops from the sack; put that drop point at the middle of the screen so the player sees it fall and land */
  SXB = W * .5 + 24 * SS; var front = (30 + DSC * 200 + 46) * SS; SXL = Math.min(W * .2, 170); SXR = Math.max(26, Math.min(W * .16, 150, W - 6 - SXB - front)); SX = SXB + sxOff;
  SY0 = Math.max(128, H * .17); SYMAX = SY0 + Math.max(90, Math.min(240, (GY - SY0) * .36)); SY = SY0 + alt * (SYMAX - SY0); }
function altSet(a){ alt = clamp(a, 0, 1); SY = SY0 + alt * (SYMAX - SY0); }
window.addEventListener("resize", resize);

/* ---------- storage ---------- */
var BKEY = "s60_julegaver_best", MKEY = "s60_julegaver_mute";
function lsGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
function vib(p){ try { if (navigator.vibrate) navigator.vibrate(p); } catch(e){} }
function gapText(now, pb){
  if (window.S60Retention && S60Retention.liveGapText) return S60Retention.liveGapText(now, pb, false);
  if (!pb) return "";
  if (now > pb) return LANG === "pl" ? "Rekord pobity!" : LANG === "en" ? "Best beaten!" : "Rekorden er slått!";
  var n = pb - now;
  return LANG === "pl" ? ("Do rekordu brakuje " + n) : LANG === "en" ? (n + " to beat your best") : (n + " igjen til rekorden");
}
var best = +lsGet(BKEY) || 0, mute = lsGet(MKEY) === "1";

/* ---------- audio: everything is synthesized in the browser (Web Audio), no files ---------- */
var MUKEY = "s60_julegaver_music", SFKEY = "s60_julegaver_sfx";
var muteMusic = lsGet(MUKEY) === "1", muteSfx = lsGet(SFKEY) != null ? lsGet(SFKEY) === "1" : lsGet(MKEY) === "1";
var mute = muteSfx;
var MUSV = .3, AC = null, master = null, sfxBus = null, musBus = null, NB = null, unlocked = false, silentEl = null;
function audio(){
  if (!AC){
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = .85;
      sfxBus = AC.createGain(); sfxBus.gain.value = muteSfx ? 0 : 1;
      musBus = AC.createGain(); musBus.gain.value = muteMusic ? 0 : MUSV;
      sfxBus.connect(master); musBus.connect(master);
      if (AC.createDynamicsCompressor){ var comp = AC.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; master.connect(comp); comp.connect(AC.destination); }
      else master.connect(AC.destination);
      var n = AC.sampleRate * 2 | 0; NB = AC.createBuffer(1, n, AC.sampleRate); var a = NB.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    } catch(e){ AC = null; }
  }
  if (AC && AC.state !== "running"){ try { var p = AC.resume(); if (p && p.catch) p.catch(function(){}); } catch(e){} }
  return AC;
}
function silentWav(){
  var n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
  function s(o, t){ for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
  s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], {type: "audio/wav"}));
}
/* first tap/click/key: start the audio context (mobile autoplay rules) and, on iPhone/iPad, play through the silent switch */
function unlock(){
  if (!audio()) return;
  if (unlocked) return; unlocked = true;
  try { var s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, 22050); s.connect(AC.destination); s.start(0); } catch(e){}
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch(e){}
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && "ontouchend" in document);
  if (ios && !navigator.audioSession){
    try { silentEl = new Audio(silentWav()); silentEl.loop = true; silentEl.setAttribute("playsinline", ""); var p = silentEl.play(); if (p && p.catch) p.catch(function(){}); } catch(e){ silentEl = null; }
  }
}
["pointerdown", "pointerup", "touchend", "mousedown", "keydown", "click"].forEach(function(ev){ window.addEventListener(ev, function(){ unlocked ? audio() : unlock(); }, true); });
function toneAt(t, f, d, type, vol, bus, slide){
  if (!AC || !f) return; bus = bus || sfxBus;
  if ((bus === sfxBus && muteSfx) || (bus === musBus && muteMusic)) return;
  var o = AC.createOscillator(), g = AC.createGain();
  o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05);
}
function tone(f, d, type, vol, slide, delay){ if (AC) toneAt(AC.currentTime + (delay || 0), f, d, type, vol, sfxBus, slide); }
function noiseAt(t, d, vol, fq, ftype, fq2, q, bus, att){
  if (!AC || !NB) return; bus = bus || sfxBus;
  if ((bus === sfxBus && muteSfx) || (bus === musBus && muteMusic)) return;
  var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; s.loop = true; f.type = ftype || "bandpass"; f.frequency.setValueAtTime(fq || 900, t); if (fq2) f.frequency.exponentialRampToValueAtTime(fq2, t + d); if (q) f.Q.value = q;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .3, t + (att || Math.min(.02, d * .2))); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 1.5); s.stop(t + d + .05);
}
function noise(d, vol, fq, delay, ftype, fq2, q, att){ if (AC) noiseAt(AC.currentTime + (delay || 0), d, vol, fq, ftype, fq2, q, sfxBus, att); }
function bells(len, vol){ if (!AC) return; for (var t = 0; t < len; t += .09 + Math.random() * .05){ noise(.06, vol * 1.6, 7500, t, "highpass"); tone(2637 * (.95 + Math.random() * .1), .12, "sine", vol, 0, t); } }
var NOTE = {}; (function(){ var nm = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]; for (var o = 1; o < 8; o++) for (var i = 0; i < 12; i++) NOTE[nm[i] + o] = 440 * Math.pow(2, (o * 12 + i - 57) / 12); })();
function arp(ns, step, type, vol, d){ ns.forEach(function(n, i){ tone(typeof n === "number" ? n : NOTE[n], d || .3, type || "triangle", vol || .14, 0, i * step); }); }
var SFX = {
  click: function(){ tone(1500, .05, "triangle", .1); tone(2200, .04, "sine", .05, 0, .02); },
  drop: function(){ noise(.26, .2, 2600, 0, "bandpass", 520, 1.4); tone(640, .2, "triangle", .05, 260); },
  hit: function(s){ var b = 523.25 * Math.pow(2, Math.min(s || 0, 14) / 12); [1, 1.26, 1.5, 2].forEach(function(r, i){ tone(b * r, .34, "sine", .15, 0, i * .05); tone(b * r * 2, .2, "triangle", .035, 0, i * .05); }); bells(.3, .04); },
  perfect: function(s){ SFX.hit(s); arp([2093, 2637, 3136], .05, "sine", .09, .3); },
  miss: function(){ noise(.24, .34, 320, 0, "lowpass"); tone(150, .22, "sine", .22, 55); },
  bounce: function(){ tone(260, .18, "sine", .18, 620); },
  dark: function(){ tone(330, .16, "square", .05); tone(247, .34, "square", .05, 0, .15); tone(98, .45, "sawtooth", .07, 65, .08); },
  heart: function(){ [659, 587, 523, 392].forEach(function(f, i){ tone(f, .24, "triangle", .13, f * .93, .32 + i * .12); }); },
  steal: function(){ for (var i = 0; i < 6; i++) tone(i % 2 ? 880 : 1240, .06, "square", .045, 0, i * .065); tone(520, .22, "triangle", .08, 280, .4); },
  bird: function(){ tone(2600, .07, "sine", .07, 3400); tone(2900, .08, "sine", .06, 3600, .09); },
  bonk: function(){ tone(900, .08, "square", .07, 400); tone(520, .14, "triangle", .13, 1200, .06); },
  gloppo: function(){ tone(300, .2, "sine", .18, 900); tone(900, .25, "sine", .11, 1400, .12); },
  ufo: function(){ if (!AC || muteSfx) return; var t = AC.currentTime, o = AC.createOscillator(), l = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain();
    o.type = "sine"; o.frequency.value = 700; l.frequency.value = 9; lg.gain.value = 160; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .2); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
    o.connect(g); g.connect(sfxBus); o.start(t); l.start(t); o.stop(t + 1.7); l.stop(t + 1.7); },
  grand: function(){ arp([523, 659, 784, 1046, 1318], .09, "triangle", .13, .4); bells(.8, .05); },
  hefau: function(){ noise(.8, .08, 5600, 0, "highpass", 0, 0, .25); [392, 494, 587, 784, 988, 1175, 1568].forEach(function(f, i){ tone(f, .7, "sine", .11, 0, .1 + i * .06); tone(f * 1.5, .5, "triangle", .025, 0, .1 + i * .06); }); bells(1.2, .05);
    [.76, 1.01, 1.66].forEach(function(t){ tone(1760, .12, "sine", .09, 2637, t); }); },
  meow: function(){ if (!AC || muteSfx) return; var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.type = "sawtooth"; f.type = "bandpass"; f.frequency.value = 1400; f.Q.value = 2.5;
    o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1150, t + .14); o.frequency.exponentialRampToValueAtTime(700, t + .42);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .46);
    o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + .5); },
  combo: function(n){ var ns = ["C5", "E5", "G5", "C6", "E6", "G6"].slice(0, 2 + n); arp(ns, .06, "square", .05, .2); arp(ns, .06, "triangle", .1, .25); },
  power: function(k){ if (k === "slow"){ tone(1200, .6, "triangle", .12, 300); tone(900, .6, "sine", .08, 220, .05); }
    else if (k === "heart"){ tone(784, .3, "triangle", .15); tone(1046, .45, "triangle", .15, 0, .14); }
    else if (k === "magnet"){ tone(300, .4, "square", .05, 1200); tone(450, .4, "sine", .1, 1600, .04); }
    else { arp(["C6", "E6", "G6", "C7"], .05, "sine", .1, .35); bells(.6, .05); } },
  stage: function(){ var n = ["G4", "C5", "E5", "G5", "E5", "G5"], d = [.12, .12, .12, .34, .12, .7], t = 0;
    n.forEach(function(x, i){ tone(NOTE[x], d[i] + .05, "sawtooth", .045, 0, t); tone(NOTE[x], d[i] + .1, "triangle", .14, 0, t); t += d[i]; }); bells(1.2, .04); },
  clear: function(){ arp(["C5", "E5", "G5"], .0, "triangle", .1, .6); arp(["C6", "G5", "E6"], .08, "sine", .08, .5); bells(.7, .05); },
  gustWarn: function(){ tone(900, .5, "sine", .06, 1500); tone(1500, .4, "sine", .05, 900, .5); noise(1, .08, 400, 0, "bandpass", 1600, 1, .5); },
  gust: function(){ noise(2.6, .14, 500, 0, "bandpass", 1400, .8, .4); },
  storm: function(){ noise(1.4, .1, 300, 0, "lowpass", 900, 0, .6); noise(6.5, .13, 380, .3, "lowpass", 700, 0, 1.5); },
  raid: function(){ for (var i = 0; i < 4; i++){ tone(1046, .08, "square", .045, 0, i * .16); tone(784, .08, "square", .045, 0, i * .16 + .08); } },
  gnurre: function(){ if (!AC || muteSfx) return; var t = AC.currentTime; [0, .22].forEach(function(d, i){ var o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(i ? 150 : 120, t + d); o.frequency.exponentialRampToValueAtTime(i ? 95 : 170, t + d + .2); f.type = "bandpass"; f.frequency.value = 700; f.Q.value = 3;
      g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.3, t + d + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d + .22);
      o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t + d); o.stop(t + d + .25); }); tone(220, .3, "square", .04, 110, .45); },
  gnurreHit: function(){ tone(700, .3, "triangle", .16, 1600); tone(1600, .35, "sine", .1, 500, .15); tone(260, .18, "sine", .18, 620, .3); bells(.4, .05); },
  gnurreSnatch: function(){ tone(400, .12, "square", .05, 260); tone(180, .3, "sawtooth", .07, 140, .1); for (var i = 0; i < 3; i++) tone(300 - i * 30, .08, "square", .04, 0, .35 + i * .09); },
  speed: function(v){ tone(380 + v * 420, .05, "sine", .06); },
  tick: function(){ tone(1800, .04, "square", .04); },
  start: function(){ arp([523, 659, 784, 1046], .08, "triangle", .16, .18); bells(1.1, .04); },
  /* end jingle: the last phrase of "We Wish You a Merry Christmas" (traditional) */
  over: function(){ var n = ["D5", "D5", "E5", "A5", "F#5", "G5"], d = [.19, .19, .38, .38, .38, .9], t = 0;
    n.forEach(function(x, i){ tone(NOTE[x], d[i] + .1, "triangle", .16, 0, t); tone(NOTE[x] * 2, d[i] * .6, "sine", .04, 0, t); t += d[i]; }); tone(NOTE.G3, 1.2, "sine", .2, 0, t - .9); bells(2.4, .04); }
};

/* ---------- background music: public-domain carols, arranged and synthesized here ---------- */
var TUNES = {
  jingle: {m: 4, mel: "E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 | E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1 E5:.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:4", ch: "C C C C F C G G C C C C F C G C"},
  deck: {m: 4, mel: "G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 | G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 | D5:1.5 E5:.5 F5:1 D5:1 | E5:1.5 F5:.5 G5:1 D5:1 | E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 | B5:1 A5:1 G5:2 | G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5:1 D5:1 C5:2", ch: "C C G C C C G C G C D G C C F C"},
  wish: {m: 3, mel: "-:2 D5:1 | G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 | E5:1 E5:1 E5:1 | A5:1 A5:.5 B5:.5 A5:.5 G5:.5 | F#5:1 D5:1 D5:1 | B5:1 B5:.5 C6:.5 B5:.5 A5:.5 | G5:1 E5:1 D5:.5 D5:.5 | E5:1 A5:1 F#5:1 | G5:3", ch: "G G C A D Em C D G"}
};
function prepTune(k){
  var tn = TUNES[k]; if (tn.at) return tn;
  var b = 0; tn.at = {};
  tn.mel.split("|").forEach(function(bar){ bar.trim().split(/\s+/).forEach(function(tok){ var p = tok.split(":"), d = +p[1]; if (p[0] !== "-") tn.at[Math.round(b * 2)] = {f: NOTE[p[0]], d: d}; b += d; }); });
  tn.len = b; tn.chs = tn.ch.split(" "); return tn;
}
function chord(name){
  var s = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[name.charAt(0)], minor = name.indexOf("m") > 0, r = NOTE.C4 * Math.pow(2, s / 12);
  return [r, r * Math.pow(2, (minor ? 3 : 4) / 12), r * Math.pow(2, 7 / 12)];
}
var MUS = {on: false};
function musicStage(k, bpm){
  if (!AC) return; var tn = prepTune(k);
  if (MUS.on){ MUS.next = {tn: tn, k: k, beat: 60 / bpm}; return; }
  MUS = {on: true, tn: tn, k: k, beat: 60 / bpm, hb: 0, nt: AC.currentTime + .12, next: null};
}
function musicStop(){ MUS.on = false; MUS.next = null; }
function musicResume(){ if (!AC || !MUS.tn) return; MUS.on = true; MUS.nt = AC.currentTime + .12; }
function musTick(){
  if (!AC || !MUS.on) return;
  var now = AC.currentTime, ahead = now + .3;
  if (MUS.nt < now - .5) MUS.nt = now + .05; // the tab was asleep: do not burst
  while (MUS.nt < ahead){
    var tn = MUS.tn, hb = MUS.hb % Math.round(tn.len * 2), t = MUS.nt, bt = MUS.beat;
    if (!muteMusic){
      var e = tn.at[hb]; if (e){ var dd = Math.min(e.d * bt * .95, 1.1); toneAt(t, e.f, dd, "triangle", .2, musBus); toneAt(t, e.f * 2, dd * .55, "sine", .05, musBus); }
      if (hb % 2 === 0){
        var beatN = (hb / 2) % tn.m, bar = Math.floor(hb / 2 / tn.m), ch = chord(tn.chs[bar % tn.chs.length]);
        if (beatN === 0) toneAt(t, ch[0] / 2, bt * .9, "sine", .3, musBus);
        else if (tn.m === 4 && beatN === 2) toneAt(t, ch[2] / 2, bt * .9, "sine", .22, musBus);
        else { toneAt(t, ch[1], bt * .45, "triangle", .04, musBus); toneAt(t, ch[2], bt * .45, "triangle", .035, musBus); }
      }
      noiseAt(t, .05, hb % 2 === 0 ? .09 : .05, 7800, "highpass", 0, 0, musBus); // sleigh bells
      if (hb % 4 === 2) noiseAt(t + bt * .25, .04, .04, 9000, "highpass", 0, 0, musBus);
    }
    MUS.hb++; MUS.nt += bt / 2;
    if (MUS.next && MUS.hb % (tn.m * 2) === 0){ MUS.tn = MUS.next.tn; MUS.k = MUS.next.k; MUS.beat = MUS.next.beat; MUS.hb = 0; MUS.next = null; }
  }
}
setInterval(musTick, 60);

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

/* ---------- Magic (Cat Leap standard 29.11): orange tabby, white muzzle and chest, fully green eyes,
   red bow tie with white polka dots (always red since 04.12.2026), soft smile; Santa hat until 26.12 ---------- */
var BOWC = ["#D3263A", "#F04A5C", "#7E1020"];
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
var FUR = "#F28C28", DARK = "#B4520E", LIGHT = "#FFFFFF";
function drawCatHead(c, expr, look){
  look = look || 0;
  ell(c, 0, 12, 8.5, 6, FUR); ell(c, 0, 12.6, 6, 5, "#FFFFFF");
  c.fillStyle = FUR;
  c.beginPath(); c.moveTo(-11, -4); c.lineTo(-9, -17); c.lineTo(-2, -9); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(11, -4); c.lineTo(9, -17); c.lineTo(2, -9); c.closePath(); c.fill();
  c.fillStyle = "#F2A0A8";
  c.beginPath(); c.moveTo(-8.5, -7); c.lineTo(-8, -13); c.lineTo(-4.5, -9); c.fill();
  c.beginPath(); c.moveTo(8.5, -7); c.lineTo(8, -13); c.lineTo(4.5, -9); c.fill();
  ell(c, 0, 0, 12.5, 10.5, FUR);
  line(c, [-3, -9, -2, -5], DARK, 1.6); line(c, [0, -10, 0, -5], DARK, 1.6); line(c, [3, -9, 2, -5], DARK, 1.6);
  line(c, [-12, -1, -8, 0], DARK, 1.4); line(c, [12, -1, 8, 0], DARK, 1.4);
  ell(c, 0, 4.2, 7, 4.9, LIGHT);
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
      ell(c, -4.6, -1, 3.1, 3.3, "#146E2D"); ell(c, 4.6, -1, 3.1, 3.3, "#146E2D"); ell(c, -4.6, -1, 2.75, 3, "#00C417"); ell(c, 4.6, -1, 2.75, 3, "#00C417");
      ell(c, -4.6 + ex, -1, .75, 2, "#16300F"); ell(c, 4.6 + ex, -1, .75, 2, "#16300F");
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
  var deer = [[230, 0, true], [175, 5, false], [120, 0, false], [65, 5, false]].map(function(d){ return [Math.round(30 + (d[0] - 30) * DSC), d[1], d[2]]; });
  // Rudolph's red nose lights the way
  var nx = deer[0][0] + 28, ny = -18;
  var lg = c.createRadialGradient(nx, ny, 2, nx + 60, ny + 20, 130);
  lg.addColorStop(0, "rgba(255,90,90,.55)"); lg.addColorStop(1, "rgba(255,60,60,0)");
  c.fillStyle = lg; c.beginPath(); c.moveTo(nx, ny - 4); c.lineTo(nx + 170, ny - 60); c.lineTo(nx + 190, ny + 70); c.closePath(); c.fill();
  line(c, [-4, -18, deer[3][0], 2, deer[2][0], -2, deer[1][0], 2, deer[0][0], -2], "#C9A227", 2.2); // reins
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

/* ---------- stages: village -> town -> bonus -> fjord -> Christmas night -> bonus -> North Pole ---------- */
var STG = [
  {k: "village", sty: "village", dur: 32, gifts: 12, base: 112, ramp: 22, tune: "jingle", bpm: 150, dark: .1, bugs: .12, smoke: .12, ant: .1, ev: [[19, "flyby"], [26, "gnurre"]]},
  {k: "town", sty: "town", dur: 34, gifts: 14, base: 132, ramp: 26, tune: "deck", bpm: 138, dark: .16, mv: .42, smoke: .45, ant: .3, bugs: .26, ev: [[13, "raid"], [23, "gnurre"]]},
  {k: "bonus1", sty: "bonus", bonus: 1, dur: 10, base: 150, ramp: 0, tune: "jingle", bpm: 208},
  {k: "fjord", sty: "fjord", dur: 34, gifts: 14, base: 148, ramp: 26, tune: "wish", bpm: 150, dark: .2, gusts: 1, smoke: .2, ant: .12, bugs: .2, ev: [[9, "gnurre"], [16, "flyby"], [26, "gnurre"]]},
  {k: "night", sty: "night", dur: 32, gifts: 12, base: 138, ramp: 24, tune: "deck", bpm: 116, dark: .3, night: 1, mv: .2, smoke: .15, ant: .1, bugs: .22, ev: [[11, "flyby"], [20, "gnurre"]]},
  {k: "bonus2", sty: "bonus", bonus: 2, dur: 10, base: 160, ramp: 0, tune: "jingle", bpm: 216},
  {k: "pole", sty: "pole", dur: 40, gifts: 16, base: 166, ramp: 34, tune: "jingle", bpm: 178, dark: .22, mv: .35, gusts: 1, smoke: .3, ant: .22, bugs: .28, ev: [[5, "storm"], [11, "gnurre"], [15, "raid"], [22, "flyby"], [29, "storm"], [34, "gnurre"]]}
];
var PAL = {
  village: {wall: ["#FF6B5B", "#FFC94A", "#4FC3F7", "#7CDB6A", "#FF8FC2", "#B78CFF", "#FFA04D"], roof: ["#2A4A9A", "#7A2A6A", "#1F6A5A", "#8A2A2A", "#3A3A8A"]},
  town: {wall: ["#E8433A", "#F2A33A", "#2FA8E8", "#21C28F", "#C86BE0", "#FF6F91", "#FFD23F"], roof: ["#232A66", "#3A1F4A", "#14405A", "#5A1F2A"]},
  fjord: {wall: ["#D7342C", "#C42A26", "#E89A2E", "#F6F1E4", "#D7342C"], roof: ["#2B2B3A", "#33402F", "#3A2A2A"]},
  night: {wall: ["#3F5BD0", "#7A44D0", "#D0447A", "#2AA08A", "#E0A030"], roof: ["#141A40", "#2A1440", "#0F2A30"]},
  pole: {wall: ["#FFFFFF", "#DFF6FF", "#BDEBFF", "#FFFFFF"], roof: ["#E8283A", "#1FBF6A", "#E8283A", "#2F7BFF"]},
  bonus: {wall: ["#FFC94A", "#FF8FC2", "#7CDB6A", "#4FC3F7", "#FFA04D"], roof: ["#8A2A2A", "#2A4A9A", "#7A2A6A"]}
};
var SPMIN = .5, SPMAX = 2;

/* ---------- world state ---------- */
var mode = "menu", tt = 0, wt = 0, play = 0, camX = 0, speed = 120, score = 0, gifts = 12, hearts = 3, streak = 0, bestStreak = 0, delivered = 0, perfects = 0;
var houses = [], trees = [], items = [], fx = [], pops = [], birds = [], puffs = [], flakes = [], bugs = [], pw = [], calls = [];
var gloppo = null, nextGloppo = 0, nextBird = 0, wind = 0, windT = 0, windTo = 0, cool = 0, lastHouseX = 0, houseN = 0, hefauAt = 0, endT = 0, endWhy = "";
var closeup = null, shake = 0, magicPaw = 0;
var si = 0, prevSi = 0, sT = 0, stTrans = 0, evI = 0, banner = null, skyFade = 0, nightK = 0, stormK = 0, raidN = 0, flyby = null, nextPw = 0;
var pwT = {magnet: 0, slow: 0, star: 0}, gust = {warn: 0, on: 0, dir: 1, next: 8}, storm = {warn: 0, on: 0, t: 0};
var sp = 1, spHold = 0, spDelay = 0, stageReached = 0;
var DBG = (function(){ var m = /[?&]stage=(\d)/.exec(location.search); return m ? clamp(+m[1] - 1, 0, STG.length - 1) : -1; })();
function ST(){ return STG[si]; }
function stageNum(i){ var n = 0; for (var k = 0; k <= i; k++) if (!STG[k].bonus) n++; return n; }
function diff(){ var s = ST(); return clamp((stageNum(si) - 1 + Math.min(1, sT / s.dur)) / 5, 0, 1); }

function roofY(h, x){ var cx = h.x + h.w / 2, hw = h.w / 2 + 12; return h.top - h.rh * Math.max(0, 1 - Math.abs(x - cx) / hw); }
function newHouse(x){
  var s = ST(), sty = s.sty, P = PAL[sty], d = diff(), n = ++houseN, bonus = !!s.bonus;
  var w = rnd(118, 176), wh = rnd(110, Math.min(200, H * .3)), rh = w * rnd(.34, .48);
  if (sty === "town"){ w = rnd(98, 138); wh = rnd(150, Math.min(250, H * .36)); rh = w * rnd(.5, .64); }
  else if (sty === "fjord"){ w = rnd(112, 150); wh = rnd(92, Math.min(150, H * .24)); rh = w * rnd(.4, .5); }
  else if (sty === "pole"){ w = rnd(120, 170); wh = rnd(110, Math.min(210, H * .3)); rh = w * rnd(.36, .5); }
  var kind = "lit", prev = houses.length ? houses[houses.length - 1] : null, live = mode === "play";
  if (!bonus && n >= 4 && (n - 4) % 8 === 0) kind = "grand";
  else if (!bonus && live && play > 20 && play - hefauAt > 34 && n > 6){ kind = "hefau"; hefauAt = play; }
  else if (!bonus && n > 3 && (!live || sT > 2.5) && Math.random() < (s.dark || .12) + d * .08 && prev && prev.kind !== "dark") kind = "dark";
  if (kind === "grand"){ w = Math.max(w, 168); wh = clamp(Math.max(wh, 140), 140, 200); rh = Math.min(rh, w * .48); }
  if (kind === "hefau") wh = Math.min(wh, 200);
  wh = Math.max(kind === "grand" ? 120 : 80, Math.min(wh, GY - SYMAX - 96 - rh)); // always leave room under the lowest sleigh
  var h = {x: x, w: w, top: GY - wh, rh: rh, kind: kind, sty: sty, wall: pick(P.wall), roof: pick(P.roof), seed: Math.random() * 100, gifted: false, glow: 0, ant: null, mv: null,
    stripes: sty === "pole" && Math.random() < .6};
  if (kind === "grand"){ h.wall = "#E8433A"; h.roof = "#24366E"; h.stripes = false; }
  if (kind === "hefau"){ h.wall = "#4FC3F7"; h.roof = "#1F3A8A"; h.stripes = false; }
  if (kind === "dark"){ h.wall = sty === "pole" ? "#8C98B8" : "#5B6280"; h.roof = "#2A2F48"; h.stripes = false; }
  var cw = clamp(rnd(44, 52) - d * 16, 30, 52) + (kind === "hefau" ? 6 : 0) + (kind === "grand" ? 4 : 0) + (bonus ? 18 : 0);
  var side = Math.random() < .5 ? -1 : 1, off = rnd(w * .1, w * .26);
  if (kind === "hefau") side = -1; // the cobra sits on the right of its chimney
  var moving = kind === "lit" && !bonus && n > 3 && s.mv && Math.random() < s.mv;
  if (moving) off = 0;
  var ccx = x + w / 2 + side * off, chh = rnd(20, 44);
  var top = Math.min(roofY(h, ccx - cw / 2), roofY(h, ccx + cw / 2)) - chh;
  h.ch = {x: ccx - cw / 2, w: cw, top: top, lip: 4}; h.chh = chh;
  if (moving) h.mv = {base: ccx, amp: w * .2, sp: rnd(1.3, 2.1) * (Math.random() < .5 ? -1 : 1), ph: rnd(0, 6)};
  h.smoke = !bonus && kind === "lit" && !moving && Math.random() < (s.smoke || .1) + d * .15; h.smokeT = rnd(.4, 2);
  if (!bonus && !moving && kind === "lit" && Math.random() < (s.ant || .1) + d * .15){ var ax = x + w / 2 - side * rnd(w * .16, w * .3); h.ant = {x: ax, top: roofY(h, ax) - rnd(46, 66)}; }
  houses.push(h);
  if (live && kind === "lit" && !bonus && ((raidN > 0 && raidN--) || (sT > 4 && Math.random() < (s.bugs || .12) + d * .15))) addBug(h);
  if (Math.random() < (sty === "town" ? .3 : .55)) trees.push({x: x + w + rnd(10, 24), hgt: rnd(56, 96), seed: Math.random() * 10, sty: sty});
  return h;
}
function addBug(h){ if (bugs.some(function(b){ return b.h === h; })) return; bugs.push({h: h, u: 0, st: "walk", t: 0, side: h.ch.x + h.ch.w / 2 < h.x + h.w / 2 ? -1 : 1, dead: 0, pos: null}); }
function ensureHouses(){
  var s = ST();
  while (lastHouseX < camX + W + 300){ var h = newHouse(lastHouseX + (s.bonus ? rnd(24, 60) : rnd(34, 96) + diff() * 30)); lastHouseX = h.x + h.w + 14; }
  while (houses.length && houses[0].x + houses[0].w < camX - 200) houses.shift();
  while (trees.length && trees[0].x < camX - 200) trees.shift();
}

/* ---------- start / stages / end ---------- */
function reset(){
  camX = 0; play = 0; speed = STG[0].base; score = 0; hearts = 3; streak = 0; bestStreak = 0; delivered = 0; perfects = 0;
  houses = []; trees = []; items = []; fx = []; pops = []; birds = []; puffs = []; bugs = []; pw = []; calls = []; gloppo = null; closeup = null; flyby = null; banner = null; gn = null; gnWant = 0;
  nextGloppo = rnd(14, 20); nextBird = rnd(7, 10); wind = 0; windTo = 0; windT = 5; cool = 0; houseN = 0; hefauAt = 0; endT = 0; endWhy = ""; magicPaw = 0;
  CNT = {gnHit: 0, gnSnatch: 0, pw: 0, gust: 0, storm: 0, raid: 0, flyby: 0, gnurre: 0}; si = 0; prevSi = 0; sT = 0; stTrans = 0; evI = 0; skyFade = 0; nightK = 0; stormK = 0; raidN = 0; nextPw = 6; stageReached = 0;
  pwT = {magnet: 0, slow: 0, star: 0}; gust = {warn: 0, on: 0, dir: 1, next: 8}; storm = {warn: 0, on: 0, t: 0}; sp = 1; sxOff = 0; lean = 0; marks = []; SX = SXB; spHold = 0; altHold = 0; altSet(.3); ptrs = {}; drag = null; dragged = false; hintT = 0;
  gifts = STG[0].gifts;
  lastHouseX = SX + 60; ensureHouses();
}
function beginStage(i){
  prevSi = si; si = i; sT = 0; evI = 0; stageReached = i; var s = STG[i];
  skyFade = i === prevSi ? 0 : 1.6;
  gifts = s.bonus ? 0 : s.gifts; nextPw = s.bonus ? 999 : rnd(4, 7);
  gust.next = rnd(5, 8); gust.warn = 0; gust.on = 0; storm.warn = 0; storm.on = 0; raidN = 0;
  var nm = T.st[s.k];
  banner = {t: 0, d: 1.8, top: s.bonus ? T.bonusW : T.stageW.replace("{n}", stageNum(i)), title: nm[0], sub: nm[1], bonus: !!s.bonus};
  if (mode === "play" && i > 0) SFX.stage();
  musicStage(s.tune, s.bpm); hud();
}
function endStage(){
  var s = ST(), left = s.bonus ? 0 : gifts, bp = left * 50;
  score += bp; stTrans = 1.5; gifts = 0;
  if (bp) pop(camX + SX, SY + 40, "+" + fmt(bp), "#7CFFB2"); SFX.clear(); hud();
}
function start(){
  unlock(); mode = "play"; reset(); SFX.start();
  beginStage(DBG >= 0 ? DBG : 0);
  if (DBG >= 0){ houses = []; trees = []; lastHouseX = camX + SX + 60; houseN = 3; ensureHouses(); }
  $("menu").hidden = true; $("over").hidden = true; $("pauseOv").hidden = true; $("hud").hidden = false; $("pauseBtn").hidden = false; $("ctl").hidden = false;
  $("scoreLinks").hidden = true; $("copied").textContent = "";
  hud(); spUI(true);
  try { window.goatcounter && goatcounter.count && goatcounter.count({path: "julegaver-start", title: "julegaver start", event: true}); } catch(e){}
}
function finish(why){
  if (mode !== "play") return;
  mode = "over"; musicStop(); SFX.over(); pops = []; items = []; calls = []; banner = null; spHold = 0;
  var prevBest = best;
  var rec = score > best && score > 0; if (rec){ best = score; lsSet(BKEY, best); }
  if (rec) vib([30, 50, 30]);
  var s = STG[stageReached], where = (s.bonus ? T.bonusW : T.stageW.replace("{n}", stageNum(stageReached))) + ": " + T.st[s.k][0];
  $("overSub").textContent = why === "hearts" ? T.overDark + " – " + where : T.out;
  $("finalV").firstChild.textContent = fmt(score);
  $("recB").hidden = !rec; $("bestO").textContent = fmt(best); $("delV").textContent = delivered; $("strV").textContent = bestStreak;
  $("bestM").textContent = fmt(best);
  var gapEl = $("gapHook");
  if (gapEl){
    var gapMsg = rec ? "" : (prevBest > 0 && score < prevBest ? (LANG === "pl" ? ("Brakuje " + (prevBest - score) + " do rekordu") : LANG === "en" ? ("Only " + (prevBest - score) + " from your best") : ("Bare " + (prevBest - score) + " unna rekorden")) : "");
    gapEl.hidden = !gapMsg; gapEl.textContent = gapMsg;
  }
  $("hud").hidden = true; $("pauseBtn").hidden = true; $("ctl").hidden = true; $("over").hidden = false; $("over").scrollTop = 0;
  if ($("liveGap")) $("liveGap").hidden = true;
  try { window.goatcounter && goatcounter.count && goatcounter.count({path: "julegaver-over", title: "julegaver over " + why, event: true}); } catch(e){}
}
function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, LANG === "en" ? "," : "\u00a0"); }
function mult(){ return Math.min(5, 1 + Math.floor(streak / 3)); }
function hud(){
  $("scoreV").textContent = fmt(score); $("giftV").textContent = ST().bonus && mode === "play" && stTrans <= 0 ? "∞" : gifts;
  $("heartV").textContent = hearts > 0 ? "❤️".repeat(hearts) : "–";
  $("multV").textContent = "×" + mult();
  var live = $("liveGap");
  if (live){
    var txt = mode === "play" ? gapText(score, best) : "";
    live.hidden = !txt; live.textContent = txt;
  }
}

var hintT = 0, COARSE = false; try { COARSE = matchMedia("(pointer: coarse)").matches; } catch(e){}
/* ---------- input: tap = drop a present, ◀ ▶ / arrow keys = sleigh speed ---------- */
function drop(){
  var bonus = !!ST().bonus;
  if (mode !== "play" || cool > 0 || endT > 0 || stTrans > 0 || (!bonus && gifts <= 0)) return false;
  cool = bonus ? .16 : .32; if (!bonus) gifts--; magicPaw = 1;
  items.push({x: camX + SX - 52 * SS, y: SY - 16 * SS, vx: speed, vy: -30, rot: 0, vr: rnd(-3, 3), col: pick(["#E8283A", "#1FBF6A", "#2F7BFF", "#B05CFF", "#FFB21E"]), rib: pick(["#FFE36B", "#FFFFFF"]), st: "fly", t: 0, bounced: 0});
  SFX.drop(); hud(); return true;
}
function spStep(dv){ var o = sp; sp = clamp(Math.round((sp + dv) * 20) / 20, SPMIN, SPMAX); if (sp !== o) SFX.speed(sp); spUI(); }
var lastSpV = -1;
function spUI(force){
  var v = Math.round(sp * 100); if (v === lastSpV && !force) return; lastSpV = v;
  $("spdV").textContent = v + (LANG === "no" ? "\u00a0%" : "%");
  $("spdBar").style.width = Math.round((sp - SPMIN) / (SPMAX - SPMIN) * 100) + "%";
  $("spd").className = "spv" + (sp > 1.04 ? " fast" : sp < .96 ? " slow" : "");
}
/* Touch / mouse: drag anywhere = steer the sleigh continuously (sideways = speed, up/down = altitude, it follows the finger);
   a tap without movement drops a present when the finger lifts; a drag never drops. A second finger can tap while the first steers. */
var ptrs = {}, drag = null, DRAGTH = 8, dragged = false;
function onPress(e){
  if (mode !== "play") return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  if (e.cancelable) e.preventDefault();
  ptrs[e.pointerId] = {x0: e.clientX, y0: e.clientY, moved: false, ignore: false, sp0: sp, sy0: SY};
  try { cv.setPointerCapture(e.pointerId); } catch(x){}
}
function onMove(e){
  var p = ptrs[e.pointerId]; if (!p || mode !== "play") return;
  if (e.cancelable) e.preventDefault();
  var dx = e.clientX - p.x0, dy = e.clientY - p.y0;
  if (!p.moved && !p.ignore && Math.abs(dx) + Math.abs(dy) > DRAGTH){
    if (drag && drag !== p) p.ignore = true;
    else { p.moved = true; drag = p; dragged = true; p.x0 = e.clientX; p.y0 = e.clientY; p.sp0 = sp; p.sy0 = SY; dx = 0; dy = 0; }
  }
  if (p.moved && drag === p){
    var span = clamp(window.innerWidth * .42, 140, 320), o = sp;
    sp = clamp(p.sp0 + dx / span * (SPMAX - SPMIN), SPMIN, SPMAX);
    altSet((p.sy0 + dy / K - SY0) / Math.max(1, SYMAX - SY0));
    if (Math.round(sp * 20) !== Math.round(o * 20)) SFX.speed(sp);
    spUI(); spShow = 1.2;
  }
}
function onUp(e){
  var p = ptrs[e.pointerId]; if (!p) return; delete ptrs[e.pointerId];
  if (drag === p) drag = null;
  if (e.type === "pointerup" && !p.moved && !p.ignore && mode === "play") drop();
}
cv.addEventListener("pointerdown", onPress, {passive: false});
cv.addEventListener("pointermove", onMove, {passive: false});
cv.addEventListener("pointerup", onUp); cv.addEventListener("pointercancel", onUp); cv.addEventListener("lostpointercapture", function(e){ var p = ptrs[e.pointerId]; if (p){ delete ptrs[e.pointerId]; if (drag === p) drag = null; } });
if (!window.PointerEvent){
  var tw = function(fn){ return function(e){ for (var i = 0; i < e.changedTouches.length; i++){ var t = e.changedTouches[i]; fn({pointerId: "t" + t.identifier, clientX: t.clientX, clientY: t.clientY, pointerType: "touch", button: 0, type: e.type === "touchend" ? "pointerup" : e.type, cancelable: e.cancelable, preventDefault: function(){ if (e.cancelable) e.preventDefault(); }}); } }; };
  cv.addEventListener("touchstart", tw(onPress), {passive: false}); cv.addEventListener("touchmove", tw(onMove), {passive: false});
  cv.addEventListener("touchend", tw(onUp), {passive: false}); cv.addEventListener("touchcancel", tw(onUp), {passive: false});
  cv.addEventListener("mousedown", function(e){ onPress({pointerId: "m", clientX: e.clientX, clientY: e.clientY, pointerType: "mouse", button: e.button, cancelable: false}); });
  window.addEventListener("mousemove", function(e){ onMove({pointerId: "m", clientX: e.clientX, clientY: e.clientY, cancelable: false}); });
  window.addEventListener("mouseup", function(e){ onUp({pointerId: "m", type: "pointerup"}); });
}
/* stop the page from scrolling, zooming or pull-to-refresh while playing (iOS Safari and Android Chrome) */
["touchstart", "touchmove"].forEach(function(ev){ cv.addEventListener(ev, function(e){ if (e.cancelable) e.preventDefault(); }, {passive: false}); });
document.addEventListener("touchmove", function(e){ if (mode === "play" && e.cancelable) e.preventDefault(); }, {passive: false});
["gesturestart", "gesturechange", "dblclick"].forEach(function(ev){ document.addEventListener(ev, function(e){ if (e.cancelable) e.preventDefault(); }, {passive: false}); });
cv.addEventListener("contextmenu", function(e){ e.preventDefault(); });
window.addEventListener("keydown", function(e){
  var k = e.key, c = e.code;
  if (c === "Space" || k === " "){
    if (mode === "play"){ e.preventDefault(); drop(); }
    else if (mode === "menu"){ e.preventDefault(); start(); }
  } else if ((k === "ArrowUp" || k === "ArrowDown" || c === "KeyW" || c === "KeyS") && mode === "play"){
    e.preventDefault(); altHold = (k === "ArrowUp" || c === "KeyW") ? -1 : 1;
  } else if ((k === "ArrowLeft" || k === "ArrowRight" || c === "KeyA" || c === "KeyD" || k === "a" || k === "d") && mode === "play"){
    e.preventDefault(); var dir = (k === "ArrowLeft" || c === "KeyA" || k === "a") ? -1 : 1;
    if (!e.repeat){ spStep(dir * .1); spDelay = .35; } spHold = dir;
  } else if ((k === "p" || k === "Escape") && (mode === "play" || mode === "pause")) togglePause();
});
window.addEventListener("keyup", function(e){ var k = e.key, c = e.code; if (k === "ArrowLeft" || k === "ArrowRight" || c === "KeyA" || c === "KeyD" || k === "a" || k === "d") spHold = 0; if (k === "ArrowUp" || k === "ArrowDown" || c === "KeyW" || c === "KeyS") altHold = 0; });
window.addEventListener("blur", function(){ spHold = 0; altHold = 0; ptrs = {}; drag = null; });
function togglePause(){
  if (mode === "play"){ mode = "pause"; spHold = 0; musicStop(); $("pauseOv").hidden = false; }
  else if (mode === "pause"){ mode = "play"; $("pauseOv").hidden = true; musicResume(); }
}
document.addEventListener("visibilitychange", function(){
  if (document.hidden && mode === "play") togglePause();
  if (silentEl){ try { if (document.hidden) silentEl.pause(); else { var p = silentEl.play(); if (p && p.catch) p.catch(function(){}); } } catch(e){} }
});

/* ---------- Gnurre / Zrzęda / Grumpkin: an original grumpy Christmas thief (Stop60 character) ----------
   Teal-green skin, blue knitted beanie with a snowflake, purple-and-white striped scarf, bushy brows, amber eyes, patched sack. */
var gn = null, gnWant = 0, CNT = {gnHit: 0, gnSnatch: 0, pw: 0, gust: 0, storm: 0, raid: 0, flyby: 0, gnurre: 0};
function startGnurre(){
  var best = null;
  houses.forEach(function(h){ var sx = h.ch.x - camX; if (!best && h.kind === "lit" && !h.gifted && !h.mv && sx > W * .5 && sx < W + 120 && !bugs.some(function(b){ return b.h === h && !b.dead; })) best = h; });
  if (!best){ gnWant = 1; return; }
  gnWant = 0; gn = {h: best, u: 0, st: "up", t: 0, x: 0, y: 0, loot: 0, vy: 0};
  SFX.gnurre();
}
function updGnurre(dt){
  if (gnWant && !gn) startGnurre();
  if (!gn) return;
  var h = gn.h, c = h.ch; gn.t += dt;
  if (gn.st === "flee"){ gn.vy += 900 * dt; gn.y += gn.vy * dt; gn.x += 90 * dt; gn.rot = (gn.rot || 0) + 8 * dt; if (gn.y > H + 80) gn = null; return; }
  if (gn.st === "up"){ gn.u = Math.min(1, gn.u + dt * 2.2); if (gn.u >= 1) gn.st = "sit"; }
  gn.x = c.x + c.w / 2; gn.y = c.top - 4 - 26 * gn.u + (gn.st === "sit" ? Math.sin(tt * 6) * 2 : 0);
  if (h.x + h.w < camX - 40) gn = null;
}
/* returns true when the present was used up by Gnurre */
function gnurreGift(g){
  if (!gn || gn.st === "flee" || gn.u < .4) return false;
  var d = Math.hypot(g.x - gn.x, g.y - (gn.y - 4));
  if (d < 24){ // direct hit: he runs away, bonus
    gn.st = "flee"; gn.vy = -320; var bp = Math.round(150 * mult() * spF() / 10) * 10; score += bp; streak++; bestStreak = Math.max(bestStreak, streak);
    CNT.gnHit++; SFX.gnurreHit(); sparkle(gn.x, gn.y, 22, ["#5CE0C0", "#FFFFFF", "#B78CFF", "#FFE36B"]); shake = .12;
    pop(gn.x, gn.y - 40, "+" + fmt(bp), "#7CFFD8"); g.vy = -160; g.vx = rnd(-80, 80); g.bounced = -1; hud(); return true;
  }
  if (d < 44 && g.vy > 0 && gn.st === "sit" && g.y > gn.y - 6 && Math.abs(g.x - gn.x) > 12){ // a near miss: he snatches it
    CNT.gnSnatch++; g.st = "gone"; gn.loot++; gn.grin = 1.2; SFX.gnurreSnatch(); missed(g, T.gnSnatch); return true;
  }
  return false;
}
function drawGnurre(c, mood, t){
  // body + sack (drawn around 0,0 = face centre, about 44 px tall at scale 1)
  var scared = mood === "scared", grin = mood === "grin";
  ell(c, 0, 22, 20, 14, "#1E8C78");
  ell(c, 16, 18, 10, 11, "#B07A3A"); ell(c, 16, 9, 5, 3, "#8A5A24"); c.fillStyle = "#D9A25A"; c.fillRect(13, 18, 6, 5);
  // arms
  var wav = scared ? Math.sin(t * 30) * .6 : grin ? -.6 : Math.sin(t * 3) * .2;
  line(c, [-14, 16, -24, 4 + wav * 10], "#2BB39A", 6); circ(c, -24, 4 + wav * 10, 4, "#2BB39A");
  // head
  ell(c, 0, 0, 17, 15, "#2BB39A");
  ell(c, -16, -1, 4, 6, "#2BB39A"); ell(c, 16, -1, 4, 6, "#2BB39A"); // ears
  ell(c, -16, -1, 2, 3.4, "#1E8C78"); ell(c, 16, -1, 2, 3.4, "#1E8C78");
  // eyes (amber) and bushy brows
  var bl = !scared && blinkAt(t, 2.2);
  if (bl){ line(c, [-9, -2, -3, -2], "#0E3A30", 2); line(c, [3, -2, 9, -2], "#0E3A30", 2); }
  else { var er = scared ? 4.6 : 3.6; circ(c, -6, -2, er, "#FFF6D8"); circ(c, 6, -2, er, "#FFF6D8"); circ(c, -6 + (scared ? 0 : 1), -1.5, er * .55, "#E89A1E"); circ(c, 6 + (scared ? 0 : 1), -1.5, er * .55, "#E89A1E"); circ(c, -6 + (scared ? 0 : 1), -1.5, er * .25, "#1A1A1A"); circ(c, 6 + (scared ? 0 : 1), -1.5, er * .25, "#1A1A1A"); }
  var by = scared ? -10 : -6;
  line(c, [-11, by - (scared ? 2 : -1), -2, by + (scared ? 0 : 2)], "#0E3A30", 3.2); line(c, [11, by - (scared ? 2 : -1), 2, by + (scared ? 0 : 2)], "#0E3A30", 3.2);
  ell(c, 0, 3, 3.6, 2.8, "#1E8C78"); // nose
  if (scared){ ell(c, 0, 9, 4, 4.5, "#0E3A30"); }
  else if (grin){ c.beginPath(); c.arc(0, 6, 7, .15 * Math.PI, .85 * Math.PI); c.strokeStyle = "#0E3A30"; c.lineWidth = 2.2; c.stroke(); c.fillStyle = "#FFFFFF"; c.fillRect(-3, 9.5, 2.5, 2.5); c.fillRect(1, 9.5, 2.5, 2.5); }
  else { c.beginPath(); c.arc(0, 13, 6, 1.15 * Math.PI, 1.85 * Math.PI); c.strokeStyle = "#0E3A30"; c.lineWidth = 2.2; c.stroke(); }
  // purple-and-white striped scarf
  rr(c, -15, 11, 30, 6, 3, "#8A3AD0"); for (var k = -12; k < 14; k += 7) c.fillStyle = "#FFFFFF", c.fillRect(k, 11, 2.5, 6);
  rr(c, 7, 13, 6, 14, 2, "#8A3AD0"); c.fillStyle = "#FFFFFF"; c.fillRect(7, 19, 6, 2.5);
  // blue knitted beanie with a snowflake and pompom
  c.fillStyle = "#2F6FE0"; c.beginPath(); c.moveTo(-17, -7); c.quadraticCurveTo(-16, -26, 0, -27); c.quadraticCurveTo(16, -26, 17, -7); c.closePath(); c.fill();
  rr(c, -18, -10, 36, 6, 3, "#1E4AAA"); flake(c, 0, -18, 4, "#FFFFFF"); circ(c, 0, -28, 5, "#FFFFFF");
}
function drawGn(){
  if (!gn) return;
  var x = gn.x - camX, y = gn.y, h = gn.h, c = h.ch;
  if (x < -60 || x > W + 60) return;
  ctx.save();
  if (gn.st !== "flee"){ ctx.beginPath(); ctx.rect(c.x - camX - 60, -100, c.w + 120, c.top + 104); ctx.clip(); } // rises out of the chimney
  ctx.translate(x, y); if (gn.rot) ctx.rotate(gn.rot); ctx.scale(1.35, 1.35);
  if (gn.grin > 0) gn.grin -= 1 / 60;
  drawGnurre(ctx, gn.st === "flee" ? "scared" : gn.grin > 0 ? "grin" : "grump", tt);
  ctx.restore();
  if (gn.loot){ for (var i = 0; i < Math.min(3, gn.loot); i++){ rr(ctx, x + 22 + i * 4, y + 4 - i * 9, 10, 9, 2, "#E8283A"); ctx.fillStyle = "#FFE36B"; ctx.fillRect(x + 26 + i * 4, y + 4 - i * 9, 2, 9); } }
}

/* ---------- effects ---------- */
function pop(x, y, text, col, big){ pops.push({x: x, y: y, text: text, col: col || "#FFE36B", l: 1.3, big: !!big}); }
function bumpScore(){ var h = $("hud"); if (!h) return; h.classList.remove("bump"); void h.offsetWidth; h.classList.add("bump"); }
function sparkle(x, y, n, cols){ for (var i = 0; i < n; i++){ var a = Math.random() * 6.28, v = rnd(60, 220); fx.push({x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: rnd(.5, 1), c: pick(cols || ["#FFE36B", "#FFFFFF", "#FF6B8A", "#7CFFB2"]), r: rnd(2, 4.5)}); } }
function showClose(kind, text){ closeup = {k: kind, t: 0, d: kind === "hefau" ? 2.2 : 1.7, text: text}; }
function callout(text, col){ calls.push({text: text, col: col || "#FFE36B", t: 0, d: 1.5}); while (calls.length > 2) calls.splice(1, 1); } // shown one at a time in the small top pill
function spF(){ return (.5 + .5 * sp) * (1 + .2 * (1 - alt)); } // faster and higher = more points (lower = easier aim)

/* ---------- gift resolution ---------- */
function deliver(g, h){
  g.st = "in"; g.t = 0; h.glow = 1;
  var c = h.ch, cx = c.x + c.w / 2, half = c.w / 2 - c.lip, perfect = Math.abs(g.x - cx) < half * .38;
  if (h.kind === "dark"){
    hearts--; streak = 0; marks.push({x: cx, y: c.top, ok: 0, t: 0}); SFX.dark(); SFX.heart(); shake = .3; pop(cx, c.top - 20, "−❤️", "#FF8A8A", true); vib([40, 30, 40]);
    if (hearts <= 0){ endWhy = "hearts"; endT = .9; }
    hud(); return;
  }
  h.gifted = true;
  streak++; bestStreak = Math.max(bestStreak, streak); delivered++;
  var m = mult(), base = 100, label = T.ok, col = "#FFE36B", bonus = !!ST().bonus;
  if (h.kind === "grand"){ base = 300; if (!bonus) gifts += 2; label = T.grand; col = "#FFD0E0"; SFX.grand(); sparkle(cx, c.top, 26, ["#FF6B8A", "#FFFFFF", "#FFE36B"]); h.cheer = 2.5; }
  else if (h.kind === "hefau"){ base = 500; if (!bonus) gifts += 3; label = T.hefau + " +3 🎁"; col = "#FFD34D"; SFX.hefau(); sparkle(cx, c.top, 40, ["#FFD34D", "#FFF3B0", "#26D3C2"]); showClose("hefau", T.hefau); }
  else if (!perfect) SFX.hit(streak);
  var pts = base * m;
  if (perfect){ pts += 50; perfects++; if (!bonus) gifts++; if (h.kind === "lit"){ label = bonus ? T.perfect.replace(/ \+1.*$/, "") : T.perfect; SFX.perfect(streak); } sparkle(cx, c.top, 16); }
  var dbl = pwT.star > 0 || ST().bonus === 2;
  pts = Math.round(pts * spF() * (dbl ? 2 : 1) / 10) * 10;
  score += pts; bumpScore();
  var extra = h.kind === "hefau" ? 3 : h.kind === "grand" ? 2 : 0; if (perfect && !bonus) extra++;
  marks.push({x: cx, y: c.top, ok: 1, t: 0});
  sparkle(cx, c.top, perfect ? 22 : 12, ["#FFE36B", "#FFFFFF", "#FF6B8A", "#7CFFB2"]);
  pop(cx, c.top - 20, "+" + fmt(pts) + (m > 1 ? " ×" + m : "") + (!bonus && extra ? "  +" + extra + "🎁" : ""), h.kind !== "lit" ? col : dbl ? "#FFE36B" : "#FFFFFF", h.kind !== "lit" || perfect);
  if (streak % 3 === 0 && streak <= 12) SFX.combo(streak / 3);
  if (h.kind === "lit" && streak % 5 === 0 && !closeup){ showClose("magic", T.meow); SFX.meow(); }
  hud();
}
function missed(g, text, stolen){
  if (g.bounced < 0) return;
  streak = 0; marks.push({x: g.x, y: g.y, ok: 0, t: 0});  if (stolen) SFX.steal(); else SFX.miss(); vib([40, 30, 40]);
  pop(g.x, g.y - 18, text || (stolen ? T.stolen : T.miss), stolen ? "#FFB0B0" : "#FF8A8A", true);
  sparkle(g.x, g.y, 8, ["#FF8A8A", "#FFFFFF"]); hud(); g.bounced = -1;
}
function bounce(g, dir, txt){ g.vx = dir * rnd(60, 140); g.vy = -Math.abs(g.vy) * .35 - 60; g.vr = rnd(-9, 9); if (g.bounced >= 0) g.bounced++; SFX.bounce();  }

/* ---------- power-ups: hit them with a present ---------- */
var PWK = ["magnet", "slow", "star", "heart"];
function spawnPw(k, x, y){ pw.push({k: k, x: x, y0: y, y: y, t: Math.random() * 6, got: 0, gt: 0}); }
function randPw(){ var r = Math.random(); return r < .3 ? "magnet" : r < .55 ? "slow" : r < .8 || hearts >= 4 ? "star" : "heart"; }
function getPw(p){
  if (p.got) return; CNT.pw++; p.got = 1; p.gt = 0; SFX.power(p.k); sparkle(p.x, p.y, 18, ["#FFFFFF", "#FFE36B", "#7CFFB2", "#FF8FC2"]);
  if (p.k === "heart"){ hearts = Math.min(4, hearts + 1); }
  else pwT[p.k] = p.k === "magnet" ? 12 : p.k === "slow" ? 7 : 10;
  pop(p.x, p.y - 26, {magnet: "🧲", slow: "⏳", heart: "+❤️", star: "⭐ ×2"}[p.k], p.k === "heart" ? "#FF8FA8" : "#FFE36B"); hud();
}
function startEvent(e){
  if (CNT[e] != null) CNT[e]++;
  if (e === "raid"){
    raidN = 4; SFX.raid(); var n = 0;
    houses.forEach(function(h){ var sx = h.x - camX; if (n < 3 && h.kind === "lit" && !h.gifted && sx > SX + 120 && sx < W + 60){ addBug(h); n++; } });
  } else if (e === "storm"){ storm.warn = 1.6; SFX.gustWarn(); }
  else if (e === "gnurre") startGnurre();
  else if (e === "flyby"){ flyby = {x: camX + W + 60, y: Math.max(SY + 60, H * .26), t: 0, drops: [.72, .42]}; SFX.ufo(); }
}

function stepGift(g, dt){
  var py = g.y;
  g.vx += (-g.vx * .85 + wind * 150) * dt; g.vy += 900 * dt;
  if (pwT.magnet > 0 && g.vy > 0){ // the magnet pulls falling presents towards the nearest lit chimney below
    var bestH = null, bd = 110;
    for (var j = 0; j < houses.length; j++){ var hh = houses[j]; if (hh.kind === "dark" || hh.gifted || hh.ch.top < g.y + 10) continue; var dx = hh.ch.x + hh.ch.w / 2 - g.x; if (Math.abs(dx) < bd){ bd = Math.abs(dx); bestH = hh; } }
    if (bestH){ var tx = bestH.ch.x + bestH.ch.w / 2 - g.x; g.vx += clamp(tx * 9, -500, 500) * dt; g.vx *= 1 - Math.min(.5, 3 * dt); }
  }
  g.x += g.vx * dt; g.y += g.vy * dt; g.rot += g.vr * dt;
  if (gnurreGift(g)) return;
  for (var q = 0; q < pw.length; q++){ var p = pw[q]; if (!p.got && Math.hypot(g.x - p.x, g.y - p.y) < 26) getPw(p); }
  if (gloppo && !gloppo.got && Math.hypot(g.x - gloppo.x, g.y - gloppo.y) < 34){
    g.st = "gone"; gloppo.got = 1; gloppo.t = 0; if (!ST().bonus) gifts += 2; var gp = 50 * mult(); score += gp; SFX.gloppo(); sparkle(gloppo.x, gloppo.y, 22, ["#DFE538", "#77A304", "#FFFFFF"]);
    pop(gloppo.x, gloppo.y - 40, "+" + gp + (!ST().bonus ? "  +2🎁" : ""), "#DFE538"); hud(); return;
  }
  for (var i = 0; i < birds.length; i++){ var b = birds[i]; if (!b.scared && Math.hypot(g.x - b.x, g.y - b.y) < 19){ b.scared = 1; bounce(g, g.x < b.x ? -1 : 1, T.bird); SFX.bird(); } }
  for (i = 0; i < puffs.length; i++){ var pf = puffs[i]; if (!pf.hit && pf.r > 9 && Math.hypot(g.x - pf.x, g.y - pf.y) < pf.r + 7){ pf.hit = 1; g.vy = Math.min(g.vy * .3, -40) - 80; g.vx += rnd(-120, 120); if (g.bounced >= 0) g.bounced++;  SFX.bounce(); } }
  for (i = 0; i < bugs.length; i++){
    var bg = bugs[i]; if (bg.dead || !bg.pos) continue;
    if (Math.hypot(g.x - bg.pos.x, g.y - (bg.pos.y - 10)) < 18){
      bg.dead = 1; bg.vy = -280; bg.vx = rnd(-60, 60); bg.rot = 0; var bp = 30 * mult(); score += bp; SFX.bonk(); sparkle(bg.pos.x, bg.pos.y, 10, ["#FFFFFF", "#FF5B5B"]);
      pop(bg.pos.x, bg.pos.y - 30, "+" + bp, "#FFB0B0"); g.vy = -180; g.vx = rnd(-80, 80); g.bounced = -1; hud(); return;
    }
  }
  for (i = 0; i < houses.length; i++){
    var h = houses[i];
    if (g.x < h.x - 40 || g.x > h.x + h.w + 40) continue;
    var c = h.ch, ol = c.x + c.lip, orr = c.x + c.w - c.lip;
    if (py < c.top && g.y >= c.top && g.x > ol + 2 && g.x < orr - 2){
      var sit = null; for (var k = 0; k < bugs.length; k++) if (bugs[k].h === h && bugs[k].st === "sit" && !bugs[k].dead) sit = bugs[k];
      if (sit){ g.st = "gone"; sit.loot = (sit.loot || 0) + 1; missed(g, T.stolen, true); return; }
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
function flying(){ for (var i = 0; i < items.length; i++) if (items[i].st === "fly") return true; return false; }

/* ---------- update ---------- */
function update(dt){
  tt += dt;
  if (closeup){ closeup.t += dt; if (closeup.t > closeup.d) closeup = null; }
  var i;

  if (banner){ banner.t += dt; if (banner.t > banner.d) banner = null; }
  else if (calls.length){ calls[0].t += dt; if (calls[0].t > calls[0].d) calls.shift(); }
  if (skyFade > 0) skyFade = Math.max(0, skyFade - dt);
  var s = ST();
  nightK += ((s.night && mode !== "menu" ? 1 : 0) - nightK) * Math.min(1, dt * 1.6);
  stormK += ((storm.on > 0 ? 1 : 0) - stormK) * Math.min(1, dt * 1.2);
  updSnow(dt);
  if (mode !== "play") return;
  /* real-time things: speed control, power-up timers */
  if (altHold) altSet(alt + altHold * 1.2 * dt);
  if (spHold){ spDelay -= dt; if (spDelay <= 0){ var o = sp; sp = clamp(sp + spHold * .8 * dt, SPMIN, SPMAX); if (sp !== o) spUI(); } }
  for (var pk in pwT) if (pwT[pk] > 0) pwT[pk] = Math.max(0, pwT[pk] - dt);
  if (pwT.slow > 0) dt *= .55;
  play += dt; wt += dt; var d = diff();
  /* stage flow */
  if (stTrans > 0){ stTrans -= dt; if (stTrans <= 0){ if (si >= STG.length - 1){ if (!endT){ endWhy = "done"; endT = .3; } } else beginStage(si + 1); } }
  else if (endT <= 0){
    sT += dt;
    while (s.ev && evI < s.ev.length && sT >= s.ev[evI][0]){ startEvent(s.ev[evI][1]); evI++; }
    if (s.bonus && sT > s.dur - 3 && Math.floor(sT - dt) !== Math.floor(sT)) SFX.tick();
    var fl = flying();
    if ((sT >= s.dur || (!s.bonus && gifts <= 0)) && !fl) endStage();
  }
  var tgt = (s.base + s.ramp * Math.min(1, sT / s.dur) + Math.min(20, delivered * .4)) * sp;
  speed += (clamp(tgt, 50, 440) - speed) * Math.min(1, dt * 4.5);
  /* the sleigh slides right of centre when fast, left when slow, and leans into it, so speed is easy to see */
  var offT = sp >= 1 ? (sp - 1) / (SPMAX - 1) * SXR : -(1 - sp) / (1 - SPMIN) * SXL;
  sxOff += (offT - sxOff) * Math.min(1, dt * 6); SX = SXB + sxOff;
  lean += (clamp((sp - 1) * .16, -.07, .14) - lean) * Math.min(1, dt * 5);
  if (spShow > 0) spShow -= dt;
  for (i = marks.length - 1; i >= 0; i--){ marks[i].t += dt; if (marks[i].t > .9) marks.splice(i, 1); }
  camX += speed * dt; cool -= dt; if (magicPaw > 0) magicPaw -= dt * 2.4;
  /* wind, gusts with a warning, snowstorm */
  windT -= dt; if (windT <= 0){ windT = rnd(6, 10); var mx = .25 + .6 * d; windTo = Math.random() < .25 ? 0 : rnd(-mx, mx); if (Math.abs(windTo) < .12) windTo = 0; }
  var wTo = windTo, wRate = .9;
  if (s.gusts && !s.bonus && stTrans <= 0){
    if (gust.on > 0){ gust.on -= dt; wTo = gust.dir * 1.25; wRate = 3; if (gust.on <= 0) gust.next = rnd(6, 10); }
    else if (gust.warn > 0){ gust.warn -= dt; if (gust.warn <= 0){ gust.on = 2.6; SFX.gust(); shake = .15; } }
    else { gust.next -= dt; if (gust.next <= 0 && sT > 3){ CNT.gust++; gust.warn = 1.7; gust.dir = Math.random() < .5 ? -1 : 1; SFX.gustWarn(); } }
  }
  if (storm.warn > 0){ storm.warn -= dt; if (storm.warn <= 0){ storm.on = 6.5; storm.t = 0; SFX.storm(); } }
  else if (storm.on > 0){ storm.on -= dt; storm.t -= dt; if (storm.t <= 0){ storm.t = 1.4; windTo = rnd(-.8, .8); } }
  wind += (wTo - wind) * Math.min(1, dt * wRate);
  ensureHouses();
  houses.forEach(function(h){
    if (h.cheer > 0) h.cheer -= dt;
    if (h.mv){ var c = h.ch, ccx = h.mv.base + Math.sin(wt * h.mv.sp + h.mv.ph) * h.mv.amp; c.x = ccx - c.w / 2; c.top = Math.min(roofY(h, c.x), roofY(h, c.x + c.w)) - h.chh; }
    if (!h.smoke) return; h.smokeT -= dt;
    if (h.smokeT <= 0){ h.smokeT = 2; puffs.push({x: h.ch.x + h.ch.w / 2, y: h.ch.top - 6, r: 6, vy: -34, l: 3}); } // a steady rhythm you can learn
  });
  for (i = puffs.length - 1; i >= 0; i--){ var p = puffs[i]; p.l -= dt; p.y += p.vy * dt; p.x += wind * 40 * dt; p.r = Math.min(20, p.r + 9 * dt); if (p.l <= 0) puffs.splice(i, 1); }
  nextBird -= dt;
  if (nextBird <= 0 && play > 6 && !s.bonus){ nextBird = rnd(4.5, 7.5) - d * 2.2; birds.push({x: camX + W + 30, y: rnd(SY + 70, Math.max(SY + 80, Math.min(GY - 250, H * .5))), vx: -rnd(40, 90), ph: Math.random() * 6, scared: 0}); }
  for (i = birds.length - 1; i >= 0; i--){ var b = birds[i]; if (!b.scared && Math.abs(b.y - SY) < 20 && b.x - camX > SX - 80 * SS && b.x - camX < SX + 250 * SS){ b.scared = 1; streak = 0; shake = .2; cool = .5;  SFX.bonk(); hud(); }
    b.x += b.vx * dt; b.y += (b.scared ? -160 : Math.sin(tt * 2 + b.ph) * 14) * dt; if (b.scared) b.x -= 80 * dt; if (b.x < camX - 60 || b.y < -40) birds.splice(i, 1); }
  nextGloppo -= dt;
  if (!gloppo && nextGloppo <= 0 && !s.bonus && !flyby){ gloppo = {x: camX + W + 50, y0: Math.max(SY + 110, H * .34), y: 0, t: 0, got: 0}; nextGloppo = rnd(18, 26); }
  if (gloppo){ gloppo.t += dt; gloppo.x += speed * .5 * dt; if (gloppo.got){ gloppo.y0 -= 150 * dt; gloppo.x += speed * .5 * dt; } gloppo.y = gloppo.y0 + Math.sin(tt * 2.2) * 22; if (gloppo.x < camX - 80 || gloppo.y < -80) gloppo = null; }
  if (flyby){ flyby.t += dt; flyby.x += (speed - 230) * dt; var fsx = flyby.x - camX;
    if (flyby.drops.length && fsx < W * flyby.drops[0]){ flyby.drops.shift(); spawnPw(randPw(), flyby.x, flyby.y + 70); sparkle(flyby.x, flyby.y + 20, 12, ["#DFE538", "#77A304", "#FFFFFF"]); }
    if (fsx < -90) flyby = null; }
  updGnurre(dt);
  nextPw -= dt;
  if (nextPw <= 0 && !s.bonus && stTrans <= 0){ nextPw = rnd(8, 12); spawnPw(randPw(), camX + W + 40, rnd(SY + 80, Math.max(SY + 90, Math.min(GY - 230, SY + 220)))); }
  for (i = pw.length - 1; i >= 0; i--){ var q = pw[i]; q.t += dt; if (q.got){ q.gt += dt; q.y -= 60 * dt; if (q.gt > .5) pw.splice(i, 1); continue; } q.y = q.y0 + Math.sin(q.t * 2.4) * 12; q.x -= 18 * dt; if (Math.abs(q.x - camX - (SX + 90 * SS)) < 150 * SS && Math.abs(q.y - SY) < 30) getPw(q); if (q.x < camX - 40) pw.splice(i, 1); }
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
    else { var qq = (bg.u - .8) / .2; x = edge + (ccx - edge) * qq; y = roofY(h, edge) + (c.top + 2 - roofY(h, edge)) * qq; }
    bg.pos = {x: x, y: y};
  }
  for (i = items.length - 1; i >= 0; i--){
    var g = items[i];
    if (g.st === "fly"){ for (var st = 0; st < 3 && g.st === "fly"; st++) stepGift(g, dt / 3); }
    else { g.t += dt; if (g.st === "land" && g.h){ g.x += (g.x < g.h.x + g.h.w / 2 ? -1 : 1) * 40 * dt; g.y = roofY(g.h, g.x) - 7; } }
    if (g.st === "gone" || (g.st !== "fly" && g.t > (g.st === "in" ? .35 : 1.2))) items.splice(i, 1);
  }
  for (i = fx.length - 1; i >= 0; i--){ var f = fx[i]; f.l -= dt; f.vy += 300 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.l <= 0) fx.splice(i, 1); }
  for (i = pops.length - 1; i >= 0; i--){ pops[i].l -= dt; pops[i].y -= 34 * dt; if (pops[i].l <= 0) pops.splice(i, 1); }
  houses.forEach(function(h){ if (h.glow > 0) h.glow -= dt; });
  if (shake > 0) shake -= dt;
  if (endT > 0){ endT -= dt; if (endT <= 0) finish(endWhy || "done"); }
}
function updSnow(dt){
  var n = Math.round(Math.min(140, W * H / 2600) * (1 + 2 * stormK));
  while (flakes.length < n) flakes.push({x: Math.random() * W, y: Math.random() * H, r: rnd(1, 3.2), v: rnd(24, 60), ph: Math.random() * 6});
  if (flakes.length > n + 5) flakes.length = n;
  var drift = wind * 70 * (1 + stormK * 2) - (mode === "play" ? speed * .25 : 20);
  for (var i = 0; i < flakes.length; i++){ var f = flakes[i]; f.y += f.v * (1 + stormK) * dt; f.x += (drift * (f.r / 3) + Math.sin(tt + f.ph) * 10) * dt; if (f.y > H + 5){ f.y = -5; f.x = Math.random() * W; } if (f.x < -5) f.x += W + 10; if (f.x > W + 5) f.x -= W + 10; }
}

/* ---------- render ---------- */
var skyStars = []; for (var si0 = 0; si0 < 90; si0++) skyStars.push({x: Math.random(), y: Math.random() * .55, r: rnd(.5, 1.8), ph: Math.random() * 6});
var SKY = {
  village: {g: ["#1A1050", "#5A2A8A", "#E0609A"], au: .55, hill: "#4A3AA0", pine: "#30287A", band: ["#C9C4F4", "#F4F2FF"], bg: "hills"},
  town: {g: ["#061238", "#173A9A", "#3A6AD0"], au: .25, hill: "#22307A", pine: "#1A2462", band: ["#AFC2F0", "#EAF2FF"], bg: "city"},
  fjord: {g: ["#021A2E", "#0A4A6A", "#1A8A8A"], au: 1.6, hill: "#1E4A6A", pine: "#14384F", band: ["#A8D8E8", "#EAF7FF"], bg: "mount"},
  night: {g: ["#01020C", "#060C2A", "#141A48"], au: .5, hill: "#0F1640", pine: "#0A1030", band: ["#8A98D0", "#D0D8F4"], bg: "hills"},
  pole: {g: ["#14063A", "#4A1A8A", "#C03AA0"], au: 1.3, hill: "#6A5AC0", pine: "#3A2A8A", band: ["#CDEBFF", "#F2FBFF"], bg: "ice"},
  bonus: {g: ["#2A0A50", "#A03A8A", "#FF9A3C"], au: .8, hill: "#8A3A9A", pine: "#5A2A7A", band: ["#FFE0B0", "#FFF6E6"], bg: "hills"}
};
function hsh(k){ var v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
function drawSky(){
  if (skyFade > 0 && prevSi !== si){ drawSkyFor(STG[prevSi].sty, 1); drawSkyFor(ST().sty, 1 - skyFade / 1.6); }
  else drawSkyFor(ST().sty, 1);
}
function drawSkyFor(sty, al){
  var S = SKY[sty]; ctx.globalAlpha = al;
  var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.g[0]); g.addColorStop(.55, S.g[1]); g.addColorStop(1, S.g[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // northern lights (strength depends on the stage)
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  var cols = sty === "pole" ? [["rgba(255,90,220,", 0, .22], ["rgba(90,200,255,", 2, .16], ["rgba(120,255,170,", 4, .12]] : [["rgba(60,255,170,", 0, .22], ["rgba(120,140,255,", 2, .14], ["rgba(210,90,255,", 4, .1]];
  cols.forEach(function(a){
    var base = H * (.15 + a[1] * .02), x, y, amp = sty === "fjord" ? 1.5 : 1;
    ctx.beginPath();
    for (x = 0; x <= W + 16; x += 16){ y = base + Math.sin(x / 140 + tt * .35 + a[1]) * 26 * amp + Math.sin(x / 57 + tt * .6) * 8; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    for (x = W + 16; x >= 0; x -= 16){ y = base + 70 * amp + Math.sin(x / 120 + tt * .3 + a[1]) * 30; ctx.lineTo(x, y); }
    ctx.closePath(); var lg = ctx.createLinearGradient(0, base - 30, 0, base + 100 * amp); lg.addColorStop(0, a[0] + "0)"); lg.addColorStop(.45, a[0] + Math.min(.6, a[2] * S.au) + ")"); lg.addColorStop(1, a[0] + "0)"); ctx.fillStyle = lg; ctx.fill();
  });
  ctx.restore(); ctx.globalAlpha = al;
  for (var i = 0; i < skyStars.length; i++){ var s = skyStars[i], tw = .5 + .5 * Math.sin(tt * 2 + s.ph); ctx.globalAlpha = al * (.4 + .6 * tw); circ(ctx, s.x * W, s.y * H, s.r, "#FFFFFF"); }
  ctx.globalAlpha = al;
  // the North Star (bigger while the North Star power-up is on)
  var nx = W * .84, ny = Math.max(104, H * .12), pul = (1 + Math.sin(tt * 2.4) * .08) * (pwT.star > 0 ? 1.35 : 1);
  var rg = ctx.createRadialGradient(nx, ny, 2, nx, ny, 70 * pul); rg.addColorStop(0, "rgba(255,250,210,.95)"); rg.addColorStop(.25, "rgba(255,230,150,.35)"); rg.addColorStop(1, "rgba(255,230,150,0)");
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(nx, ny, 70 * pul, 0, 6.28); ctx.fill();
  line(ctx, [nx, ny - 54 * pul, nx, ny + 80 * pul], "rgba(255,245,200,.35)", 1.6); line(ctx, [nx - 44 * pul, ny, nx + 44 * pul, ny], "rgba(255,245,200,.35)", 1.6);
  star(ctx, nx, ny, 22 * pul, "#FFF6C8", 4, .22); star(ctx, nx, ny, 11 * pul, "#FFFFFF", 4, .3);
  if (S.bg === "mount") drawMountains(S); else if (S.bg === "city") drawCity(S); else if (S.bg === "ice") drawIce(S); else drawHills(S);
  var sg = ctx.createLinearGradient(0, GY - 64, 0, GY); sg.addColorStop(0, S.band[0]); sg.addColorStop(1, S.band[1]); ctx.fillStyle = sg; ctx.fillRect(0, GY - 64, W, 64);
  if (S.bg === "mount"){ // the fjord: dark water with aurora reflections
    var wy = GY - 100; ctx.fillStyle = "#0B3550"; ctx.fillRect(0, wy, W, 38);
    for (var r = 0; r < 6; r++){ var ry = wy + 6 + r * 6, off = (camX * .3 + r * 40) % 90; for (var rx = -off; rx < W; rx += 90) line(ctx, [rx, ry, rx + 30 + r * 4, ry], r % 2 ? "rgba(120,255,200,.35)" : "rgba(160,200,255,.3)", 1.6); }
    ctx.fillStyle = S.band[0]; ctx.beginPath(); ctx.moveTo(0, GY - 62); for (var bx = 0; bx <= W + 20; bx += 20) ctx.lineTo(bx, GY - 66 - Math.sin((bx + camX * .35) / 50) * 4); ctx.lineTo(W + 20, GY - 60); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawHills(S){
  var o1 = camX * .12;
  ctx.fillStyle = S.hill; ctx.beginPath(); ctx.moveTo(0, H);
  for (var x = 0; x <= W + 20; x += 20) ctx.lineTo(x, GY - 120 - Math.sin((x + o1) / 160) * 26 - Math.sin((x + o1) / 61) * 8);
  ctx.lineTo(W + 20, H); ctx.closePath(); ctx.fill();
  var o2 = camX * .25, k0 = Math.floor(o2 / 90);
  for (var k = k0; k < k0 + Math.ceil(W / 90) + 2; k++){ var px = k * 90 - o2 + (Math.abs(k * 29) % 40), hh = 34 + (Math.abs(k * 37) % 5) * 7, yy = GY - 74 - (Math.abs(k * 53) % 3) * 8; pine(ctx, px, yy, hh, S.pine, false); }
}
function drawMountains(S){
  var o1 = camX * .08, k0 = Math.floor(o1 / 170);
  for (var k = k0 - 1; k < k0 + Math.ceil(W / 170) + 2; k++){
    var px = k * 170 - o1, ph = 150 + hsh(k) * 130, by = GY - 96, pw2 = 130 + hsh(k + 9) * 70;
    ctx.fillStyle = "#2A5A84"; ctx.beginPath(); ctx.moveTo(px - pw2, by); ctx.lineTo(px, by - ph); ctx.lineTo(px + pw2, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,30,.18)"; ctx.beginPath(); ctx.moveTo(px, by - ph); ctx.lineTo(px + pw2, by); ctx.lineTo(px + pw2 * .3, by); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#F2FAFF"; ctx.beginPath(); ctx.moveTo(px - pw2 * .32, by - ph * .68); ctx.lineTo(px, by - ph); ctx.lineTo(px + pw2 * .32, by - ph * .68); ctx.lineTo(px + pw2 * .14, by - ph * .74); ctx.lineTo(px, by - ph * .66); ctx.lineTo(px - pw2 * .14, by - ph * .74); ctx.closePath(); ctx.fill();
  }
  var o2 = camX * .2, k1 = Math.floor(o2 / 70);
  for (k = k1; k < k1 + Math.ceil(W / 70) + 2; k++){ var qx = k * 70 - o2 + hsh(k * 3) * 30; pine(ctx, qx, GY - 100, 30 + hsh(k) * 20, S.pine, false); }
}
function drawCity(S){
  var o1 = camX * .18, k0 = Math.floor(o1 / 54);
  for (var k = k0; k < k0 + Math.ceil(W / 54) + 2; k++){
    var bw = 40 + hsh(k) * 22, bh = 70 + hsh(k + 3) * 110, bx = k * 54 - o1, by = GY - 64 - bh;
    ctx.fillStyle = k % 9 === 0 ? "#2A3A8A" : (k % 2 ? "#1E2C72" : "#243482"); ctx.fillRect(bx, by, bw, bh + 2);
    if (k % 9 === 0){ ctx.beginPath(); ctx.moveTo(bx - 2, by); ctx.lineTo(bx + bw / 2, by - 70); ctx.lineTo(bx + bw + 2, by); ctx.closePath(); ctx.fill(); star(ctx, bx + bw / 2, by - 76, 6, "#FFE14B", 5, .45); }
    else { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw / 2, by - 16); ctx.lineTo(bx + bw, by); ctx.closePath(); ctx.fill(); }
    for (var wy = by + 10; wy < GY - 74; wy += 16) for (var wx = bx + 6; wx < bx + bw - 8; wx += 12){ var on = hsh(k * 31 + wy * .37 + wx * .11) > .45; ctx.fillStyle = on ? "rgba(255,214,110,.9)" : "rgba(10,16,50,.6)"; ctx.fillRect(wx, wy, 6, 8); }
  }
}
function drawIce(S){
  var o1 = camX * .1, k0 = Math.floor(o1 / 120);
  for (var k = k0 - 1; k < k0 + Math.ceil(W / 120) + 2; k++){
    var px = k * 120 - o1, ph = 90 + hsh(k) * 120, by = GY - 64;
    if (k % 5 === 0){ // an ice palace
      ctx.fillStyle = "#9FD8FF"; ctx.fillRect(px - 50, by - 90, 100, 90); ctx.fillRect(px - 64, by - 130, 22, 130); ctx.fillRect(px + 42, by - 130, 22, 130); ctx.fillRect(px - 12, by - 160, 24, 160);
      ctx.fillStyle = "#E8283A"; [[-53, -130, 22], [53, -130, 22], [0, -160, 24]].forEach(function(t){ ctx.beginPath(); ctx.moveTo(px + t[0] - t[2] / 2 - 3, by + t[1]); ctx.lineTo(px + t[0], by + t[1] - 30); ctx.lineTo(px + t[0] + t[2] / 2 + 3, by + t[1]); ctx.closePath(); ctx.fill(); });
      ctx.fillStyle = "#FFE36B"; for (var w = -30; w <= 30; w += 20) ctx.fillRect(px + w - 4, by - 66, 8, 12);
      rr(ctx, px - 12, by - 34, 24, 34, 10, "#3A6AD0");
    } else {
      ctx.fillStyle = k % 2 ? "#B8E6FF" : "#9ED4F6"; ctx.beginPath(); ctx.moveTo(px - 40, by); ctx.lineTo(px - 6, by - ph); ctx.lineTo(px + 10, by - ph * .7); ctx.lineTo(px + 44, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(px - 6, by - ph); ctx.lineTo(px - 2, by); ctx.lineTo(px - 18, by); ctx.closePath(); ctx.fill();
    }
  }
  var o2 = camX * .3, k1 = Math.floor(o2 / 110);
  for (k = k1; k < k1 + Math.ceil(W / 110) + 2; k++){ // candy canes
    var cx = k * 110 - o2 + hsh(k) * 40, cy = GY - 64, hh = 48 + hsh(k + 1) * 20;
    line(ctx, [cx, cy, cx, cy - hh], "#FFFFFF", 7); for (var j = 0; j < hh; j += 10) line(ctx, [cx - 3.5, cy - j, cx + 3.5, cy - j - 5], "#E8283A", 3);
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx + 9, cy - hh, 9, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = "#E8283A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + 9, cy - hh, 9, Math.PI, Math.PI * 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 9, cy - hh, 9, Math.PI * 1.65, Math.PI * 1.95); ctx.stroke();
  }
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
  if (h.stripes){ ctx.fillStyle = "rgba(232,40,58,.85)"; for (var sx0 = x + 8; sx0 < x + w - 4; sx0 += 18) ctx.fillRect(sx0, top, 7, GY - top); }
  if (h.sty === "fjord" && !dark){ ctx.fillStyle = "rgba(0,0,0,.1)"; for (var py0 = top + 9; py0 < GY; py0 += 9) ctx.fillRect(x, py0, w, 1.5); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x, top, 5, GY - top); ctx.fillRect(x + w - 5, top, 5, GY - top); }
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(x + w - 14, top, 14, GY - top);
  var wins = h.kind === "grand" ? [] : [[x + w * .16, top + 24], [x + w * .64, top + 24]];
  if (h.sty === "town" && h.kind !== "grand" && top + 112 < GY - 60) wins.push([x + w * .16, top + 72], [x + w * .64, top + 72]);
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
    if (sy < GY - dh - 20 && h.kind !== "grand" && h.sty !== "town"){ // stockings on a little line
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
  // chimney rim and the dark opening, outlined so the drop target stays readable
  rr(ctx, cx - 4, c.top, c.w + 8, 9, 3, h.kind === "hefau" ? "#E0B040" : "#9A3A2A");
  ctx.strokeStyle = h.kind === "hefau" ? "#FFF3B0" : "#3A120C"; ctx.lineWidth = 2; ctx.strokeRect(cx - 4, c.top, c.w + 8, 9);
  ctx.fillStyle = "#F4F9FF"; ctx.fillRect(cx - 4, c.top - 3, c.w + 8, 4);
  rr(ctx, cx + c.lip, c.top - 1, c.w - c.lip * 2, 6, 2, "#120806");
  ctx.strokeStyle = "rgba(255,230,160,.55)"; ctx.lineWidth = 1.4; ctx.strokeRect(cx + c.lip, c.top - 1, c.w - c.lip * 2, 6);
  if (h.mv){ var ry1 = roofY(h, h.mv.base - h.mv.amp - c.w / 2), ry2 = roofY(h, h.mv.base + h.mv.amp + c.w / 2); line(ctx, [h.mv.base - h.mv.amp - c.w / 2 - camX, ry1 - 3, h.x + h.w / 2 - camX, h.top - h.rh - 3, h.mv.base + h.mv.amp + c.w / 2 - camX, ry2 - 3], "rgba(255,211,77,.7)", 2.5); }
  if (h.sty === "bonus"){ ctx.globalAlpha = .45 + .3 * Math.sin(tt * 6 + h.seed); ell(ctx, cx + c.w / 2, c.top - 2, c.w * .7, 10, "#FFE36B"); ctx.globalAlpha = 1; }
  if (h.sty === "pole"){ ctx.fillStyle = "#E6F7FF"; for (var ic = 0; ic < 7; ic++){ var ix = x - 8 + ic * (w + 16) / 6; ctx.beginPath(); ctx.moveTo(ix - 4, top + 3); ctx.lineTo(ix + 4, top + 3); ctx.lineTo(ix, top + 12 + (ic % 3) * 4); ctx.closePath(); ctx.fill(); } }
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
  ctx.shadowColor = "rgba(0,0,20,.45)"; ctx.shadowBlur = 6;
  rr(ctx, -11, -10, 22, 20, 4, g.col);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(20,8,16,.7)"; ctx.lineWidth = 1.8; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-11, -10, 22, 20, 4); else ctx.rect(-11, -10, 22, 20); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(-9, -8, 8, 16);
  ctx.fillStyle = g.rib; ctx.fillRect(-2.4, -10, 4.8, 20); ctx.fillRect(-11, -2.4, 22, 4.8);
  ell(ctx, -5, -12, 5.2, 3.4, g.rib, -.5); ell(ctx, 5, -12, 5.2, 3.4, g.rib, .5);
  circ(ctx, 0, -11, 2.1, "#FFF6C8");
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
function fitFont(text, weight, size, family, maxW){ ctx.font = weight + " " + size + "px " + family; var w = ctx.measureText(text).width; if (w > maxW){ size = Math.max(9, Math.floor(size * maxW / w)); ctx.font = weight + " " + size + "px " + family; } return size; }
function wrap(text, maxW){ var words = text.split(" "), out = [], cur = ""; words.forEach(function(w){ var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur){ out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out; }
function drawTicker(x, y){
  var b = banner, c = calls[0], it = b || c; if (!it) return false;
  var k = Math.max(0, Math.min(1, it.t / .2, (it.d - it.t) / .3)), maxW = Math.min(W - 24, 420);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * -8); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (b){
    var head = b.top.toUpperCase() + "  ·  " + b.title; // one line only, no sub-text (texts in play kept to a minimum)
    fitFont(head, "700", 15, "Oswald, sans-serif", maxW - 28); var bw = Math.min(maxW, ctx.measureText(head).width + 28);
    rr(ctx, x - bw / 2, y - 15, bw, 30, 15, b.bonus ? "rgba(120,40,10,.62)" : "rgba(10,20,64,.62)");
    ctx.fillStyle = "#FFE36B"; ctx.fillText(head, x, y + 1);
  } else {
    fitFont(c.text, "700", 15, "Oswald, sans-serif", maxW - 28); var cw = Math.min(maxW, ctx.measureText(c.text).width + 28);
    rr(ctx, x - cw / 2, y - 15, cw, 30, 15, "rgba(8,16,50,.72)");
    ctx.fillStyle = c.col; ctx.fillText(c.text, x, y + 1);
  }
  ctx.restore(); ctx.textBaseline = "alphabetic"; return true;
}
function drawWind(){
  var s = ST(), x = W / 2, y = Math.max(70, SY0 - 62), a = Math.abs(wind), dir = wind >= 0 ? 1 : -1;
  if (drawTicker(x, y)) return;
  var name = T.st[s.k][0];
  ctx.font = "700 12px 'IBM Plex Sans', sans-serif"; ctx.textBaseline = "middle";
  var lw = ctx.measureText(T.wind).width, nw = ctx.measureText(name).width, showName = lw + nw + 120 < W - 130, bw = lw + 84 + (showName ? nw + 22 : 0);
  var warn = gust.warn > 0 || storm.warn > 0, fl = warn && Math.floor(tt * 6) % 2;
  rr(ctx, x - bw / 2, y - 15, bw, 30, 15, fl ? "rgba(160,30,40,.8)" : "rgba(8,16,50,.6)");
  var lx = x - bw / 2 + 12;
  if (showName){ ctx.textAlign = "left"; ctx.fillStyle = "#FFE36B"; ctx.fillText(name, lx, y); lx += nw + 10; line(ctx, [lx, y - 8, lx, y + 8], "rgba(255,255,255,.3)", 1.4); lx += 12; }
  ctx.textAlign = "left"; ctx.fillStyle = "#DDEBFF"; ctx.fillText(T.wind, lx, y);
  var ax = lx + lw + 36;
  if (a < .06){ ctx.textAlign = "center"; ctx.fillStyle = "#9FB4E8"; ctx.font = "700 11px 'IBM Plex Sans', sans-serif"; ctx.fillText(T.calm, ax, y); }
  else {
    var len = 8 + Math.min(1.25, a) * 22, col = a > .65 ? "#FF6B5B" : a > .35 ? "#FFD34D" : "#7CFFB2";
    line(ctx, [ax - dir * len / 2, y, ax + dir * len / 2, y], col, 4);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + dir * (len / 2 + 8), y); ctx.lineTo(ax + dir * len / 2 - dir * 2, y - 7); ctx.lineTo(ax + dir * len / 2 - dir * 2, y + 7); ctx.closePath(); ctx.fill();
    line(ctx, [ax - dir * len / 2, y, ax - dir * (len / 2 + 6), y - 6], col, 2.5); line(ctx, [ax - dir * len / 2, y, ax - dir * (len / 2 + 6), y + 6], col, 2.5);
  }
  // stage progress
  var pr = stTrans > 0 ? 1 : clamp(sT / s.dur, 0, 1); rr(ctx, x - bw / 2 + 14, y + 17, bw - 28, 4, 2, "rgba(255,255,255,.2)"); rr(ctx, x - bw / 2 + 14, y + 17, (bw - 28) * pr, 4, 2, s.bonus ? "#FFD34D" : "#7CFFB2");
  // active power-ups
  var act = []; ["magnet", "slow", "star"].forEach(function(k){ if (pwT[k] > 0) act.push(k); });
  act.forEach(function(k, i){ var px = x - (act.length - 1) * 17 + i * 34, py = y + 40, full = k === "magnet" ? 12 : k === "slow" ? 7 : 10;
    circ(ctx, px, py, 14, "rgba(8,16,50,.7)"); ctx.strokeStyle = "#FFE36B"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, 14, -Math.PI / 2, -Math.PI / 2 + 6.283 * pwT[k] / full); ctx.stroke();
    pwIcon(ctx, k, px, py, 8); });
  ctx.textBaseline = "alphabetic";
}
function pwIcon(c, k, x, y, r){
  if (k === "magnet"){ c.strokeStyle = "#E8283A"; c.lineWidth = r * .55; c.lineCap = "butt"; c.beginPath(); c.arc(x, y - r * .1, r * .62, Math.PI, 0, true); c.stroke(); c.fillStyle = "#E8EEF8"; c.fillRect(x - r * .9, y - r * .35, r * .55, r * .45); c.fillRect(x + r * .35, y - r * .35, r * .55, r * .45); }
  else if (k === "slow"){ c.fillStyle = "#9FE0FF"; c.beginPath(); c.moveTo(x - r * .6, y - r); c.lineTo(x + r * .6, y - r); c.lineTo(x, y); c.lineTo(x + r * .6, y + r); c.lineTo(x - r * .6, y + r); c.lineTo(x, y); c.closePath(); c.fill(); c.fillStyle = "#FFE36B"; c.beginPath(); c.moveTo(x - r * .35, y + r * .85); c.lineTo(x + r * .35, y + r * .85); c.lineTo(x, y + r * .3); c.closePath(); c.fill(); }
  else if (k === "heart"){ c.fillStyle = "#FF4B6A"; c.beginPath(); c.moveTo(x, y + r * .8); c.bezierCurveTo(x - r * 1.4, y - r * .2, x - r * .6, y - r * 1.2, x, y - r * .4); c.bezierCurveTo(x + r * .6, y - r * 1.2, x + r * 1.4, y - r * .2, x, y + r * .8); c.fill(); }
  else { star(c, x, y, r * 1.1, "#FFE36B", 4, .32); star(c, x, y, r * .5, "#FFFFFF", 4, .35); }
}
function drawPw(p){
  var x = p.x - camX, y = p.y; if (x < -40 || x > W + 40) return;
  var a = p.got ? Math.max(0, 1 - p.gt / .5) : 1, s = p.got ? 1 + p.gt * 1.5 : 1 + Math.sin(tt * 5 + p.t) * .05;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  var gg = ctx.createRadialGradient(0, 0, 4, 0, 0, 30); gg.addColorStop(0, "rgba(255,255,255,.5)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.28); ctx.fill();
  circ(ctx, 0, 0, 17, p.k === "heart" ? "#7A1E4A" : p.k === "slow" ? "#1E4A8A" : p.k === "magnet" ? "#4A1E6A" : "#6A4A0A");
  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.28); ctx.stroke();
  pwIcon(ctx, p.k, 0, 0, 9); circ(ctx, -6, -8, 3, "rgba(255,255,255,.7)");
  ctx.restore();
}
function drawFlyby(){
  if (!flyby || !ready(IMG.gloppo)) return;
  var x = flyby.x - camX, y = flyby.y + Math.sin(flyby.t * 3) * 10, s = 58;
  ctx.save(); ctx.translate(x, y);
  var bg = ctx.createLinearGradient(0, 10, 0, 90); bg.addColorStop(0, "rgba(223,229,56,.5)"); bg.addColorStop(1, "rgba(223,229,56,0)");
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-12, 14); ctx.lineTo(12, 14); ctx.lineTo(34, 90); ctx.lineTo(-34, 90); ctx.closePath(); ctx.fill();
  ctx.rotate(Math.sin(flyby.t * 4) * .12); ctx.drawImage(IMG.gloppo, -s / 2, -s * .52, s, s * 1.036);
  ctx.restore();
  for (var i = 0; i < 6; i++){ ctx.globalAlpha = .7 - i * .1; star(ctx, x + 34 + i * 13, y + Math.sin(tt * 5 + i) * 6, 4, "#F2FF9A", 4, .35); } ctx.globalAlpha = 1;
}
var NC = null, nctx = null;
function drawNight(){
  if (nightK < .02) return;
  if (!NC){ NC = document.createElement("canvas"); nctx = NC.getContext("2d"); }
  if (NC.width !== cv.width || NC.height !== cv.height){ NC.width = cv.width; NC.height = cv.height; }
  var c = nctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, NC.width, NC.height);
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
  c.fillStyle = "rgba(2,4,22," + (.74 * nightK) + ")"; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "destination-out";
  function hole(x, y, r, a){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(0,0,0," + a + ")"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // Rudolph's nose lights the way ahead
  var bob = RM ? 0 : Math.sin(tt * 2.2) * 6, nx = SX + (DSC * 230 + 28) * SS, ny = SY - 18 * SS + bob;
  hole(SX, SY + bob, 150 * SS + 40, .95); hole(nx + 120, ny + 150, 190, .9); hole(nx + 40, ny + 40, 90, 1);
  houses.forEach(function(h){ var x = h.x - camX; if (x > W + 60 || x + h.w < -60 || h.kind === "dark") return;
    hole(x + h.w * .26, h.top + 39, 56, .9); hole(x + h.w * .74, h.top + 39, 56, .9); hole(h.ch.x - camX + h.ch.w / 2, h.ch.top, 50, .8); });
  items.forEach(function(g){ hole(g.x - camX, g.y, 26, .9); });
  pw.forEach(function(p){ hole(p.x - camX, p.y, 40, .9); });
  if (gloppo) hole(gloppo.x - camX, gloppo.y, 60, .9);
  if (flyby) hole(flyby.x - camX, flyby.y, 70, .9);
  hole(W * .84, Math.max(104, H * .12), 90, .9);
  ctx.drawImage(NC, 0, 0, NC.width, NC.height, 0, 0, W, H);
}
function drawCalls(){
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  calls.forEach(function(cl, i){
    var t = cl.t, k = t < .18 ? t / .18 : t > cl.d - .3 ? (cl.d - t) / .3 : 1, sc = t < .18 ? .6 + .5 * (t / .18) : t < .3 ? 1.1 - (t - .18) / .12 * .1 : 1;
    var y = Math.min(GY - 120, H * .6) - (calls.length - 1 - i) * 40 - (1 - k) * 10;
    ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.translate(W / 2, y); ctx.scale(sc, sc);
    fitFont(cl.text, "700", 30, "Oswald, sans-serif", W - 36);
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(10,10,40,.85)"; ctx.strokeText(cl.text, 0, 0); ctx.fillStyle = cl.col; ctx.fillText(cl.text, 0, 0);
    ctx.restore();
  });
  ctx.textBaseline = "alphabetic";
}
function drawHint(){
  if (mode !== "play" || si !== 0 || sT > 6.5 || (dragged && sT > 3)) return;
  var k = Math.min(1, sT / .4, (6.5 - sT) / .5), txt = COARSE ? T.hintT : T.hintK;
  ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.font = "600 12px 'IBM Plex Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  var lines = wrap(txt, Math.min(W - 40, 460)).slice(0, 3), lh = 15, bw = 0; lines.forEach(function(l){ bw = Math.max(bw, ctx.measureText(l).width); });
  bw = Math.min(W - 20, bw + 28); var bh = lines.length * lh + 10, y = GY + 2 - bh;
  rr(ctx, W / 2 - bw / 2, y, bw, bh, 12, "rgba(10,18,54,.62)"); ctx.strokeStyle = "rgba(255,211,77,.8)"; ctx.lineWidth = 2; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(W / 2 - bw / 2, y, bw, bh, 14); else ctx.rect(W / 2 - bw / 2, y, bw, bh); ctx.stroke();
  ctx.fillStyle = "#FFF3C4"; lines.forEach(function(l, i){ ctx.fillText(l, W / 2, y + 5 + lh / 2 + i * lh); });
  ctx.restore(); ctx.textBaseline = "alphabetic";
}
function drawBanner(){
  if (!banner) return;
  var b = banner, t = b.t, k = t < .35 ? t / .35 : t > b.d - .4 ? (b.d - t) / .4 : 1, bw = Math.min(W - 24, 440), x = W / 2, y = Math.max(SY0 + 92, H * .34);
  ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.translate(0, (1 - k) * -24);
  ctx.font = "600 15px 'IBM Plex Sans', sans-serif"; var lines = wrap(b.sub, bw - 32).slice(0, 3);
  var ph = 96 + lines.length * 20, py = y - 50;
  rr(ctx, x - bw / 2, py, bw, ph, 20, b.bonus ? "rgba(120,40,10,.86)" : "rgba(10,20,64,.86)");
  ctx.strokeStyle = b.bonus ? "#FFE36B" : "#FFD34D"; ctx.lineWidth = 3; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - bw / 2, py, bw, ph, 20); else ctx.rect(x - bw / 2, py, bw, ph); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  fitFont(b.top.toUpperCase(), "700", 14, "'IBM Plex Sans', sans-serif", bw - 32); ctx.fillStyle = "#FF8FA8"; ctx.fillText(b.top.toUpperCase(), x, py + 20);
  fitFont(b.title, "700", 36, "Oswald, sans-serif", bw - 32); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(120,10,20,.9)"; ctx.strokeText(b.title, x, py + 52); ctx.fillStyle = "#FFE36B"; ctx.fillText(b.title, x, py + 52);
  ctx.font = "600 15px 'IBM Plex Sans', sans-serif"; ctx.fillStyle = "#EAF2FF"; lines.forEach(function(l, i){ ctx.fillText(l, x, py + 86 + i * 20); });
  ctx.restore(); ctx.textBaseline = "alphabetic";
}
function drawPops(){
  ctx.textAlign = "center";
  pops.forEach(function(p){
    var a = Math.min(1, p.l * 1.6), fs = p.big ? 22 : 18, popk = 1 + Math.max(0, p.l - 1) * .55;
    ctx.globalAlpha = a; ctx.font = "700 " + fs + "px Oswald, sans-serif";
    var tw = ctx.measureText(p.text).width;
    if (tw > W - 16){ fs = Math.floor(fs * (W - 16) / tw); ctx.font = "700 " + fs + "px Oswald, sans-serif"; tw = ctx.measureText(p.text).width; }
    var x = clamp(p.x - camX, tw / 2 + 8, W - tw / 2 - 8);
    ctx.save(); ctx.translate(x, p.y); ctx.scale(popk, popk);
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(10,10,40,.8)"; ctx.strokeText(p.text, 0, 0); ctx.fillStyle = p.col; ctx.fillText(p.text, 0, 0); ctx.restore();
  });
  ctx.globalAlpha = 1;
}
function drawCloseup(){
  if (!closeup) return;
  var t = closeup.t, d = closeup.d, k = t < .25 ? t / .25 : t > d - .25 ? (d - t) / .25 : 1, s = .6 + .4 * (1 - Math.pow(1 - k, 3));
  var R = Math.min(92, W * .23), x = W / 2, y = Math.max(SY0 + R + 40, H * .38);
  var closed = (t > .7 && t < .82) || (t > .95 && t < 1.07) || (t > 1.6 && t < 1.72);
  ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.translate(x, y); ctx.scale(s, s);
  var hf = closeup.k === "hefau", gg = ctx.createRadialGradient(0, 0, R * .2, 0, 0, R); gg.addColorStop(0, hf ? "#2A5AB8" : "#FFB45C"); gg.addColorStop(1, hf ? "#0B1A55" : "#C2502A");
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.28); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#FFD34D"; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 3, 0, 6.28); ctx.clip();
  if (hf){ if (ready(IMG.hefau)){ var sc = R * 2.2 / 200; ctx.scale(sc, sc); ctx.translate(-166, -92); ctx.drawImage(IMG.hefau, 0, 0); hefauEyes(ctx, closed); hat(ctx, 166, HEF.top + 22, 96, .12); } }
  else { ctx.translate(0, 10); ctx.scale(R / 17, R / 17); drawCatHead(ctx, closed ? "blink" : t > 1.25 ? "laugh" : "normal", 0); }
  ctx.restore(); ctx.restore();
  ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.font = "700 24px Oswald, sans-serif"; ctx.textAlign = "center";
  var ly = y + R * s + 30; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(10,10,40,.85)"; 
  ctx.restore();
}
function render(){
  ctx.setTransform(DPR * K, 0, 0, DPR * K, 0, 0);
  if (shake > 0) ctx.translate(Math.sin(tt * 80) * 4 * shake / .3, 0);
  var sty = ST().sty;
  drawSky();
  trees.forEach(drawTree);
  houses.forEach(function(h){ if (h.x - camX < W + 60 && h.x + h.w - camX > -80) drawHouse(h); });
  drawGn();
  puffs.forEach(function(p){ ctx.globalAlpha = Math.min(.85, p.l / 1.5); circ(ctx, p.x - camX, p.y, p.r, p.r > 9 ? "#C8D0E8" : "#E8EEFF"); circ(ctx, p.x - camX - p.r * .3, p.y - p.r * .3, p.r * .5, "rgba(255,255,255,.6)"); }); ctx.globalAlpha = 1;
  bugs.forEach(drawBug);
  ctx.fillStyle = sty === "pole" ? "#EEF8FF" : sty === "bonus" ? "#FFF6E8" : "#F4F9FF"; ctx.fillRect(-10, GY, W + 20, H - GY + 10);
  for (var x = -(camX % 60); x < W + 60; x += 60) ell(ctx, x, GY + 3, 34, 6, sty === "pole" ? "#D2ECFF" : "#DCE8FF");
  birds.forEach(drawBird);
  drawGloppo(); drawFlyby();
  pw.forEach(drawPw);
  items.forEach(drawGift);
  drawNight();
  ctx.save(); var bob = RM ? 0 : Math.sin(tt * 2.2) * 6; ctx.translate(SX, SY + bob); ctx.rotate(lean); ctx.scale(SS, SS);
  if (sp > 1.08){ var sk = Math.min(1, (sp - 1) / (SPMAX - 1)); ctx.strokeStyle = "rgba(255,255,255," + (.25 + .45 * sk) + ")"; ctx.lineWidth = 2.4; for (var q = 0; q < 5; q++){ var ly = -46 + q * 18, lx = -96 - ((tt * 900 + q * 53) % 70); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 30 - 60 * sk, ly); ctx.stroke(); } }
  for (var s = 0; s < 10; s++){ ctx.globalAlpha = (1 - s / 10) * .7; flake(ctx, -90 - s * 18, 20 + Math.sin(tt * 5 + s) * 8, 3 + (1 - s / 10) * 2, "#FFF7C2"); } ctx.globalAlpha = 1;
  drawTeam(ctx, tt); ctx.restore();
  marks.forEach(function(m){ var x = m.x - camX, k = m.t / .9, a = 1 - k; ctx.save(); ctx.globalAlpha = a;
    if (m.ok){ ctx.strokeStyle = "#7CFFB2"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, m.y, 14 + k * 30, 0, 6.28); ctx.stroke(); }
    else { ctx.strokeStyle = "#FF5A6A"; ctx.lineWidth = 5; ctx.lineCap = "round"; var r = 11; ctx.beginPath(); ctx.moveTo(x - r, m.y - r - 8); ctx.lineTo(x + r, m.y + r - 8); ctx.moveTo(x + r, m.y - r - 8); ctx.lineTo(x - r, m.y + r - 8); ctx.stroke(); }
    ctx.restore(); });
  if (spShow > 0 && mode === "play"){ var st = (sp > 1.02 ? "» " : sp < .98 ? "« " : "") + Math.round(sp * 100) + (LANG === "no" ? " %" : "%");
    ctx.save(); ctx.globalAlpha = Math.min(1, spShow * 3); ctx.font = "700 15px Oswald, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; var sw = ctx.measureText(st).width + 18, sxx = clamp(SX - 10 * SS, sw / 2 + 6, W - sw / 2 - 6), syy = SY - 78 * SS;
    rr(ctx, sxx - sw / 2, syy - 12, sw, 24, 12, "rgba(8,16,50,.7)"); ctx.fillStyle = sp > 1.02 ? "#FFD34D" : sp < .98 ? "#9FD4FF" : "#FFFFFF"; ctx.fillText(st, sxx, syy + 1); ctx.restore(); ctx.textBaseline = "alphabetic"; }
  fx.forEach(function(f){ ctx.globalAlpha = Math.max(0, Math.min(1, f.l)); circ(ctx, f.x - camX, f.y, f.r, f.c); }); ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,.85)"; flakes.forEach(function(f){ ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + stormK * .4), 0, 6.28); ctx.fill(); });
  if (stormK > .02){ ctx.fillStyle = "rgba(225,238,255," + (.26 * stormK) + ")"; ctx.fillRect(0, 0, W, H); }
  drawPops();
  if (mode === "play" || mode === "pause") drawWind();
  drawHint();
  drawCloseup();
}

/* ---------- menu / end-screen hero: Magic and Hefau blinking ---------- */
var heroes = [$("hero"), $("hero2")].filter(Boolean);
function drawHero(){
  heroes.forEach(function(hero, n){
    if (hero.offsetParent === null) return;
    var c = hero.getContext("2d"), w = hero.width, h = hero.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    var sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#14205a"); sky.addColorStop(.55, "#4a2a78"); sky.addColorStop(.56, "#F4F9FF"); sky.addColorStop(1, "#d7e6ff");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = "#1A2462"; c.beginPath(); c.moveTo(0, h * .62); c.lineTo(w * .18, h * .42); c.lineTo(w * .34, h * .62); c.closePath(); c.fill();
    c.fillStyle = "#C2503A"; c.fillRect(w * .72, h * .58, w * .22, h * .42);
    c.fillStyle = "#7A2030"; c.beginPath(); c.moveTo(w * .68, h * .6); c.lineTo(w * .83, h * .4); c.lineTo(w * .98, h * .6); c.closePath(); c.fill();
    c.fillStyle = "#F4F9FF"; c.beginPath(); c.moveTo(w * .67, h * .61); c.lineTo(w * .83, h * .38); c.lineTo(w * .99, h * .61); c.closePath(); c.fill();
    c.fillStyle = "#9A3A2A"; c.fillRect(w * .8, h * .34, w * .07, h * .16);
    c.fillStyle = "#120806"; c.fillRect(w * .81, h * .34, w * .05, h * .035);
    var bob = RM ? 0 : Math.sin(tt * 2.2 + n) * 4;
    c.save(); c.translate(w * .30, h * .46 + bob); c.scale(h / 230, h / 230); drawTeam(c, tt + n); c.restore();
    var gy = h * .70 + Math.sin(tt * 3 + n) * 3;
    c.save(); c.translate(w * .58, gy); c.rotate(-.25);
    rr(c, -13, -11, 26, 22, 4, "#E8283A"); c.strokeStyle = "rgba(20,8,16,.7)"; c.lineWidth = 2; c.strokeRect(-13, -11, 26, 22);
    c.fillStyle = "#FFE36B"; c.fillRect(-2.4, -11, 4.8, 22); c.fillRect(-13, -2, 26, 4.5);
    c.restore();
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
function sndUI(){
  var mOn = !muteMusic, sOn = !muteSfx, ml = T.music + ": " + (mOn ? T.on : T.off), sl = T.sfx + ": " + (sOn ? T.on : T.off);
  var mb = $("musicBtn"), sb = $("sfxBtn");
  mb.classList.toggle("off", !mOn); mb.setAttribute("aria-pressed", mOn); mb.setAttribute("aria-label", ml); mb.title = ml;
  sb.textContent = sOn ? "🔊" : "🔇"; sb.classList.toggle("off", !sOn); sb.setAttribute("aria-pressed", sOn); sb.setAttribute("aria-label", sl); sb.title = sl;
  document.querySelectorAll(".tgMusic").forEach(function(b){ b.textContent = "♫ " + ml; b.setAttribute("aria-pressed", mOn); });
  document.querySelectorAll(".tgSfx").forEach(function(b){ b.textContent = (sOn ? "🔊 " : "🔇 ") + sl; b.setAttribute("aria-pressed", sOn); });
}
function setMusic(m){ muteMusic = m; lsSet(MUKEY, m ? "1" : "0"); if (musBus) musBus.gain.setTargetAtTime(m ? 0 : MUSV, AC.currentTime, .05); sndUI(); }
function setSfx(m){ muteSfx = mute = m; lsSet(SFKEY, m ? "1" : "0"); lsSet(MKEY, m ? "1" : "0"); if (sfxBus) sfxBus.gain.setTargetAtTime(m ? 0 : 1, AC.currentTime, .03); sndUI(); }
function onMusic(e){ e.stopPropagation(); unlock(); setMusic(!muteMusic); SFX.click(); }
function onSfx(e){ e.stopPropagation(); unlock(); setSfx(!muteSfx); SFX.click(); }
$("musicBtn").addEventListener("click", onMusic); $("sfxBtn").addEventListener("click", onSfx);
["musicBtn", "sfxBtn"].forEach(function(id){ $(id).addEventListener("pointerdown", function(e){ e.stopPropagation(); }); });
document.querySelectorAll(".tgMusic").forEach(function(b){ b.addEventListener("click", onMusic); });
document.querySelectorAll(".tgSfx").forEach(function(b){ b.addEventListener("click", onSfx); });
$("spdL").textContent = T.speed;
sndUI(); spUI(true);
$("pauseBtn").onclick = function(e){ e.stopPropagation(); togglePause(); };
$("resumeBtn").onclick = function(){ SFX.click(); togglePause(); };
$("playBtn").onclick = function(){ unlock(); start(); };
$("againBtn").onclick = function(){ unlock(); start(); };
$("bestM").textContent = fmt(best);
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
window.__jgMute = function(){ return muteSfx; };
window.__jg = {
  state: function(){ return {mode: mode, score: score, gifts: gifts, hearts: hearts, streak: streak, bestStreak: bestStreak, delivered: delivered, perfects: perfects, play: play, speed: speed, sp: sp, stage: si, wind: wind, items: items.length, W: W, H: H, SX: SX, cam: camX, closeup: closeup && closeup.k}; },
  drop: drop, start: start, finish: finish, closeup: showClose,
  stage: function(){ return {i: si, k: ST().k, sT: sT, dur: ST().dur, trans: stTrans, night: nightK, storm: stormK, gust: gust.on > 0 ? gust.dir : 0, sp: sp, speed: speed, pw: pwT, powerups: pw.length, gn: gn ? gn.st : null, banner: banner && banner.title}; },
  counts: function(){ return CNT; },
  goStage: function(i){ beginStage(i); }, event: startEvent, spawnPw: function(k){ spawnPw(k, camX + SX + 160, SY + 120); }, gnurre: function(){ return gn && {x: gn.x - camX, y: gn.y, st: gn.st}; },
  audio: function(){ return {ctx: AC ? AC.state : "none", music: MUS.on ? MUS.k : null, muteMusic: muteMusic, muteSfx: muteSfx, musGain: musBus ? musBus.gain.value : null, sfxGain: sfxBus ? sfxBus.gain.value : null}; },
  alt: function(){ return {alt: alt, SY: SY, SY0: SY0, SYMAX: SYMAX}; },
  setSpeed: function(v){ sp = clamp(v, SPMIN, SPMAX); spUI(); },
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
