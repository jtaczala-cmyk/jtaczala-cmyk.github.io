/* Odyniec atakuje v2.6 — 2.5D chodnik przez Warszawę. Stop60.
   Boar voices, hooves, city bed and the polka are original Web Audio synthesis (no samples). */
(function () {
  "use strict";

  var PLACES = [
    { id: "bialoleka", name: "Białołęka", full: "Białołęka", district: "Białołęka", x: 76, y: 13, lat: 52.318, lon: 21.046, hot: true, kind: "houses", side: "left" },
    { id: "stare", name: "Stare Miasto", full: "Stare Miasto", district: "Śródmieście", x: 43, y: 27, lat: 52.2498, lon: 21.0122, hot: false, kind: "oldtown", side: "left" },
    { id: "bulwary", name: "Bulwary", full: "Bulwary Wiślane", district: "Powiśle", x: 46, y: 33, lat: 52.2415, lon: 21.032, hot: false, kind: "river", side: "left" },
    { id: "centralny", name: "Centralny", full: "Dworzec Centralny", district: "Śródmieście", x: 30, y: 45, lat: 52.2289, lon: 21.0032, hot: false, kind: "station", side: "left" },
    { id: "pkin", name: "PKiN", full: "Pałac Kultury i Nauki", district: "Śródmieście", x: 41, y: 49, lat: 52.2318, lon: 21.0064, hot: false, kind: "palace", side: "top" },
    { id: "stadion", name: "Stadion", full: "Stadion Narodowy", district: "Praga", x: 71, y: 50, lat: 52.2394, lon: 21.0458, hot: false, kind: "stadium", side: "right" },
    { id: "skaryszewski", name: "Skaryszewski", full: "Park Skaryszewski", district: "Praga", x: 83, y: 61, lat: 52.2422, lon: 21.0555, hot: false, kind: "pond", side: "left" },
    { id: "lazienki", name: "Łazienki", full: "Łazienki Królewskie", district: "Śródmieście", x: 36, y: 64, lat: 52.215, lon: 21.0355, hot: false, kind: "park", side: "left" },
    { id: "stoklosy", name: "Stokłosy", full: "Metro Stokłosy", district: "Ursynów", x: 34, y: 83, lat: 52.1654, lon: 21.0346, hot: true, kind: "metro", side: "right" },
    { id: "kabacki", name: "Las Kabacki", full: "Las Kabacki", district: "Ursynów", x: 17, y: 91, lat: 52.143, lon: 21.018, hot: true, kind: "forest", side: "right" }
  ];

  var SPEED = 205;
  var ROAD_HALF = 78;
  var CURB = 8;
  var WALK = 58;
  var HALF = ROAD_HALF + CURB + WALK;
  var CROSS_HALF = 54;
  var RONDO_W = 378;
  var RONDO_H = RONDO_W * (178 / 420);
  var SOW_H = 76;
  var HERO_H = 104;
  var RISK = ["Garstka", "Trochę", "Sporo", "Pełna trybuna"];
  var DIFF = ["Spokojna", "Żwawa", "Gęsta", "Huczna"];
  var MKEY = "s60_dziki_mute";
  var MUSIC_KEY = "s60_dziki_music";
  var PIG_IMG = ["grok_prosiak_1", "grok_prosiak_2"];
  var PIG_FALLBACK = ["boar_piglet_1", "boar_piglet_2", "boar_piglet_3"];

  var ASPECT = {
    hero_walk: 158 / 256, hero_sprint: 179 / 256, hero_throw: 139 / 256, hero_glance: 136 / 256,
    kajzerka: 58 / 50,
    boar_alpha_trot: 256 / 203, boar_alpha_charge: 256 / 185, boar_sow: 256 / 211,
    boar_piglet_1: 85 / 103, boar_piglet_2: 81 / 106, boar_piglet_3: 83 / 107, boar_herd: 256 / 183,
    warsaw_rondo: 420 / 178, warsaw_tram: 232 / 166, warsaw_bus: 341 / 231,
    warsaw_shelter: 187 / 160, warsaw_stairs_arch: 200 / 191,
    warsaw_block_1: 234 / 182, warsaw_block_2: 221 / 191, warsaw_block_3: 229 / 200,
    warsaw_oldtown_1: 183 / 220, warsaw_oldtown_2: 169 / 234, warsaw_oldtown_3: 188 / 236,
    warsaw_pkin: 181 / 261, warsaw_skyscraper: 168 / 231, warsaw_pines: 325 / 219,
    warsaw_bench: 175 / 125, warsaw_lamp: 78 / 192, warsaw_stadion: 420 / 210,
    warsaw_bulwary: 420 / 216, warsaw_lazienki: 379 / 353, warsaw_barrier: 182 / 193, warsaw_bin: 101 / 122
  };

  var SOLID_BOX = {
    warsaw_bench: { hw: 28, hh: 12 },
    warsaw_barrier: { hw: 22, hh: 12 },
    warsaw_bin: { hw: 12, hh: 10 },
    warsaw_shelter: { hw: 32, hh: 14 },
    warsaw_bus: { hw: 40, hh: 16 }
  };
  var BACKDROP = {
    warsaw_block_1: 1, warsaw_block_2: 1, warsaw_block_3: 1,
    warsaw_oldtown_1: 1, warsaw_oldtown_2: 1, warsaw_oldtown_3: 1,
    warsaw_pkin: 1, warsaw_skyscraper: 1, warsaw_pines: 1, warsaw_stairs_arch: 1,
    warsaw_stadion: 1, warsaw_bulwary: 1, warsaw_lazienki: 1
  };

  var SPRITE_FILES = [
    ["hero_walk", "hero_walk.png"], ["hero_sprint", "hero_sprint.png"], ["hero_throw", "hero_throw.png"],
    ["hero_glance", "hero_glance.png"], ["kajzerka", "kajzerka.png"],
    ["boar_alpha_trot", "boar_alpha_trot.png"], ["boar_alpha_charge", "boar_alpha_charge.png"],
    ["boar_sow", "boar_sow.png"], ["boar_piglet_1", "boar_piglet_1.png"], ["boar_piglet_2", "boar_piglet_2.png"],
    ["boar_piglet_3", "boar_piglet_3.png"], ["boar_herd", "boar_herd.png"],
    ["warsaw_rondo", "warsaw_rondo.png"], ["warsaw_tram", "warsaw_tram.png"], ["warsaw_bus", "warsaw_bus.png"],
    ["warsaw_shelter", "warsaw_shelter.png"], ["warsaw_stairs_arch", "warsaw_stairs_arch.png"],
    ["warsaw_block_1", "warsaw_block_1.png"], ["warsaw_block_2", "warsaw_block_2.png"], ["warsaw_block_3", "warsaw_block_3.png"],
    ["warsaw_oldtown_1", "warsaw_oldtown_1.png"], ["warsaw_oldtown_2", "warsaw_oldtown_2.png"], ["warsaw_oldtown_3", "warsaw_oldtown_3.png"],
    ["warsaw_pkin", "warsaw_pkin.png"], ["warsaw_skyscraper", "warsaw_skyscraper.png"], ["warsaw_pines", "warsaw_pines.png"],
    ["warsaw_bench", "warsaw_bench.png"], ["warsaw_lamp", "warsaw_lamp.png"], ["warsaw_stadion", "warsaw_stadion.png"],
    ["warsaw_bulwary", "warsaw_bulwary.png"], ["warsaw_lazienki", "warsaw_lazienki.png"],
    ["warsaw_barrier", "warsaw_barrier.png"], ["warsaw_bin", "warsaw_bin.png"],
    ["grok_dzik_bieg", "grok_sprites/grok_dzik_bieg.png"],
    ["grok_dzik_stojacy", "grok_sprites/grok_dzik_stojacy.png"],
    ["grok_prosiak_1", "grok_sprites/grok_prosiak_1.png"],
    ["grok_prosiak_2", "grok_sprites/grok_prosiak_2.png"],
    ["grok_prosiak_3", "grok_sprites/grok_prosiak_3_przod.png"],
    ["grok_dziki_grupa", "grok_sprites/grok_dziki_grupa.png"]
  ];

  var $ = function (id) { return document.getElementById(id); };
  var mapScreen = $("mapScreen");
  var mapWrap = $("mapWrap");
  var mapCv = $("map");
  var mapCtx = mapCv.getContext("2d");
  var pinsEl = $("pins");
  var cv = $("c");
  var ctx = cv.getContext("2d");
  var hud = $("hud");
  var endOv = $("endOv");
  var stick = $("stick");
  var knob = $("knob");
  var rollBtn = $("rollBtn");
  var floatHint = $("floatHint");
  var toastEl = $("toast");

  var screen = "map";
  var pickMode = "start";
  var startId = null;
  var goalId = null;
  var route = null;
  var mapW = 1, mapH = 1, dashOff = 0;
  var mute = false;
  var musicOn = true;
  // Sound stays on at every visit. A mute flag left in storage must not open the game already silent.
  try { localStorage.setItem(MKEY, "0"); } catch (e) {}
  try { if (localStorage.getItem(MUSIC_KEY) === "0") musicOn = false; } catch (e2) {}

  var view = { w: 800, h: 600, scale: 1, camX: 0, camY: 0 };
  var player, props, rolls, boars, lures, parts, vehicles, walkers, islands, segs, encounters, floaters;
  var flash, shake;
  var para = 1;
  var dustCd = 0;
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (eRm) {}
  var routeLength = 6000, totalMeters = 1000, level = 0, hotRoute = false, duration = 40;
  var lives, dodged, rollCount, rollsGot, playTime, spawnCd, hintT, ended, toastT;
  var keys = {};
  var pointerVec = { x: 0, y: 0 };
  var stickVec = { x: 0, y: 0 };
  var drag = null;
  var stickId = null;
  var lastTs = 0;
  var runToken = 0;
  var shotHold = false;
  var IMG = {};
  var FAILED = {};
  var spritePending = SPRITE_FILES.length;

  function placeById(id) {
    for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i];
    return null;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hypot(x, y) { return Math.sqrt(x * x + y * y); }
  function hash(n) {
    n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function kmBetween(a, b) {
    var R = 6371;
    var dLat = (b.lat - a.lat) * Math.PI / 180;
    var dLon = (b.lon - a.lon) * Math.PI / 180;
    var la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function toXY(p) {
    var lat0 = 52.23 * Math.PI / 180;
    return { x: (p.lon - 21.01) * 111.32 * Math.cos(lat0), y: (p.lat - 52.23) * 110.57 };
  }
  function distPointSegKm(p, a, b) {
    var P = toXY(p), A = toXY(a), B = toXY(b);
    var dx = B.x - A.x, dy = B.y - A.y;
    var l2 = dx * dx + dy * dy || 1e-6;
    var t = ((P.x - A.x) * dx + (P.y - A.y) * dy) / l2;
    t = clamp(t, 0, 1);
    return hypot(P.x - (A.x + t * dx), P.y - (A.y + t * dy));
  }
  function fmtKm(km) {
    if (km < 1) return Math.round(km * 1000) + " m";
    return km.toFixed(1).replace(".", ",") + " km";
  }
  function fmtM(m) { return Math.max(0, Math.round(m)).toLocaleString("pl-PL"); }
  function fmtTime(s) {
    s = Math.max(0, Math.round(s));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }
  function plural(n, one, few, many) {
    if (n === 1) return one;
    var n10 = n % 10, n100 = n % 100;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }
  function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var minKm = Infinity, maxKm = 0;
  (function () {
    for (var i = 0; i < PLACES.length; i++) {
      for (var j = i + 1; j < PLACES.length; j++) {
        var d = kmBetween(PLACES[i], PLACES[j]);
        if (d < minKm) minKm = d;
        if (d > maxKm) maxKm = d;
      }
    }
  })();

  /* ---------- sprites ---------- */
  function preloadSprites() {
    for (var i = 0; i < SPRITE_FILES.length; i++) {
      (function (key, file) {
        var im = new Image();
        im.onload = function () { spritePending = Math.max(0, spritePending - 1); };
        im.onerror = function () { FAILED[key] = true; spritePending = Math.max(0, spritePending - 1); };
        im.src = "assets/" + file;
        IMG[key] = im;
      })(SPRITE_FILES[i][0], SPRITE_FILES[i][1]);
    }
  }
  function spriteStatus() {
    var widths = {}, failed = [], pending = false, ready = 0;
    for (var i = 0; i < SPRITE_FILES.length; i++) {
      var k = SPRITE_FILES[i][0];
      var im = IMG[k];
      var w = im && im.complete ? im.naturalWidth || 0 : 0;
      widths[k] = w;
      if (FAILED[k]) failed.push(k);
      else if (!w) pending = true;
      else ready++;
    }
    return { pending: pending, failed: failed, widths: widths, ready: ready, total: SPRITE_FILES.length };
  }

  /* ---------- audio ---------- */
  var AudioCtor = window.AudioContext || window.webkitAudioContext;
  var AC = null, master = null, comp = null, warm = null, boarBus = null, cityBus = null;
  var unlocked = false, silentPlayed = false, voiceReady = false;
  var voices = {};
  var wavBook = {};
  var sfxLog = [];
  var playQueue = [];
  var routeLog = [];
  var lastRoute = "";
  var webPlays = 0, htmlPlays = 0;
  var htmlEvents = [];
  var audioPool = [];
  var htmlPrimed = false;
  var silentWavUrl = "";
  var HTML_POOL = 6;
  var oinkCd = 0.7, feastCd = 0, nibbleCd = 0, stepCd = 0, stepFlip = 0;
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}

  function note(name) {
    if (mute) return;
    sfxLog.push(name);
    if (sfxLog.length > 48) sfxLog.shift();
  }
  function markRoute(kind) {
    lastRoute = kind;
    routeLog.push(kind);
    if (routeLog.length > 32) routeLog.shift();
  }
  function holdChatter(sec) {
    if (oinkCd < sec) oinkCd = sec;
  }
  function resumeCtx() {
    if (!AC || AC.state === "running") return;
    try {
      var p = AC.resume();
      if (p && typeof p.catch === "function") p.catch(function () {});
      if (p && typeof p.then === "function") p.then(function () {
        if (AC && AC.state === "running") flushQueue();
      });
    } catch (e) {}
  }
  function flushQueue() {
    if (!AC || AC.state !== "running") return;
    var batch = playQueue;
    playQueue = [];
    for (var i = 0; i < batch.length; i++) {
      try { batch[i](); } catch (e) {}
    }
  }
  function playSilentUnlock() {
    if (silentPlayed || !AC) return;
    try {
      var buf = AC.createBuffer(1, 1, 22050);
      var src = AC.createBufferSource();
      src.buffer = buf;
      src.connect(AC.destination);
      src.start(0);
      silentPlayed = true;
    } catch (e) {}
  }
  function audio() {
    if (!voiceReady) buildVoices();
    if (!AudioCtor) return null;
    if (!AC) {
      try {
        AC = new AudioCtor();
        comp = AC.createDynamicsCompressor();
        comp.threshold.value = -8;
        comp.knee.value = 8;
        comp.ratio.value = 3;
        comp.attack.value = 0.003;
        comp.release.value = 0.2;
        master = AC.createGain();
        master.gain.value = mute ? 0 : 1;
        master.connect(comp);
        comp.connect(AC.destination);
        boarBus = AC.createGain();
        boarBus.gain.value = 1.32;
        try {
          warm = AC.createBiquadFilter();
          warm.type = "lowshelf";
          warm.frequency.value = 240;
          warm.gain.value = 7;
          boarBus.connect(warm);
          warm.connect(master);
        } catch (e2) {
          warm = null;
          boarBus.connect(master);
        }
        cityBus = AC.createGain();
        cityBus.gain.value = 0.62;
        cityBus.connect(master);
        if (typeof AC.addEventListener === "function") {
          AC.addEventListener("statechange", function () {
            if (AC && AC.state === "running") flushQueue();
          });
        }
      } catch (e) {
        AC = null;
        return null;
      }
    }
    resumeCtx();
    if (!silentPlayed) playSilentUnlock();
    if (!unlocked) unlocked = true;
    if (AC.state === "running") flushQueue();
    return AC;
  }
  function arm() {
    if (!AC) return false;
    if (AC.state !== "running") resumeCtx();
    return true;
  }
  function webLive() {
    return !!(AC && AC.state === "running");
  }

  function Biquad(type) {
    this.type = type;
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
    this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0;
    this.f = -1; this.q = -1;
  }
  Biquad.prototype.set = function (freq, q, sr) {
    freq = Math.max(30, Math.min(freq, sr * 0.45));
    q = Math.max(0.2, q);
    if (Math.abs(freq - this.f) < 0.5 && Math.abs(q - this.q) < 0.01) return;
    this.f = freq;
    this.q = q;
    var w0 = 2 * Math.PI * freq / sr;
    var cos = Math.cos(w0);
    var sin = Math.sin(w0);
    var alpha = sin / (2 * q);
    var b0, b1, b2, a0, a1, a2;
    if (this.type === "hp") {
      b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
    } else if (this.type === "lp") {
      b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
    } else {
      b0 = alpha; b1 = 0; b2 = -alpha;
    }
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0;
    this.a1 = a1 / a0; this.a2 = a2 / a0;
  };
  Biquad.prototype.proc = function (x) {
    var y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    if (!isFinite(y)) y = 0;
    if (y > 3) y = 3; else if (y < -3) y = -3;
    this.x2 = this.x1; this.x1 = x;
    this.y2 = this.y1; this.y1 = y;
    return y;
  };
  function fadeEnds(data, sr) {
    var inn = Math.min(data.length, Math.floor(sr * 0.008));
    var out = Math.min(data.length, Math.floor(sr * 0.018));
    var i;
    for (i = 0; i < inn; i++) data[i] *= i / inn;
    for (i = 0; i < out; i++) data[data.length - 1 - i] *= i / out;
  }
  function normalize(data, peak) {
    var max = 0, i, s;
    for (i = 0; i < data.length; i++) {
      s = data[i] < 0 ? -data[i] : data[i];
      if (s > max) max = s;
    }
    if (max < 1e-6) return;
    var g = peak / max;
    for (i = 0; i < data.length; i++) data[i] = Math.tanh(data[i] * g);
  }
  function voiceRate() {
    return (AC && AC.sampleRate) || 44100;
  }
  function makeBuf(seconds) {
    var sr = voiceRate();
    var n = Math.max(8, Math.floor(sr * seconds));
    var pcm = new Float32Array(n);
    return {
      sampleRate: sr,
      length: n,
      duration: n / sr,
      numberOfChannels: 1,
      getChannelData: function () { return pcm; },
      _pcm: pcm,
      _audio: null,
      _wav: "",
      _name: ""
    };
  }
  function mixAt(data, i, v) {
    if (i < 0 || i >= data.length || !isFinite(v)) return;
    var y = data[i] + v;
    if (y > 2.4) y = 2.4;
    else if (y < -2.4) y = -2.4;
    data[i] = y;
  }
  function adultSpec(kind, variant) {
    var alpha = kind === "alpha";
    /* Chest grunt, not a bright synth: low fundamental, breathy noise, a rising last syllable. */
    return {
      f0: (alpha ? 118 : 236) + variant * (alpha ? 6 : 8),
      f1: alpha ? 420 : 640,
      f2: alpha ? 860 : 1180,
      q1: alpha ? 2.2 : 2.6,
      q2: alpha ? 1.6 : 1.9,
      sub: alpha ? 0.28 : 0.12,
      chest: alpha ? 0.22 : 0.1,
      noise: alpha ? 0.3 : 0.16,
      nDecay: alpha ? 7 : 10,
      rise: alpha ? 0.28 : 0.36,
      lp: alpha ? 1600 : 2200,
      vib: 4.2 + variant * 0.3,
      wob: 0.02,
      phase: variant * 0.7,
      pulses: 3,
      gain: alpha ? 0.92 : 0.84,
      syl: alpha ? 0.11 : 0.09,
      gap: alpha ? 0.038 : 0.03
    };
  }
  function writeGruntBurst(data, sr, t0, dur, f0, opts) {
    var i0 = Math.floor(t0 * sr);
    var n = Math.max(8, Math.floor(dur * sr));
    var nasal = new Biquad("bp");
    var bodyF = new Biquad("bp");
    var low = new Biquad("lp");
    var subP = 0, p1 = 0, p2 = 0;
    var rise = opts.rise == null ? 0.32 : opts.rise;
    for (var i = 0; i < n; i++) {
      var u = i / Math.max(1, n - 1);
      var atk = Math.min(1, u / 0.03);
      var env = Math.sin(Math.PI * Math.pow(Math.min(1, u * 1.02), 0.72)) * Math.pow(1 - u, 0.35) * atk;
      var wobble = 1 + Math.sin(u * (10 + opts.vib) + opts.phase) * opts.wob;
      var lift = u < 0.5 ? 0.96 + 0.04 * (u / 0.5) : 1 + rise * ((u - 0.5) / 0.5);
      var freq = Math.max(120, f0 * lift * wobble);
      var pulse = 0.9 + 0.1 * Math.sin(u * Math.PI * (opts.pulses || 2));
      subP += (freq * 0.5) / sr;
      p1 += freq / sr;
      p2 += (freq * 2.01) / sr;
      var sub = Math.sin(subP * 2 * Math.PI);
      var mid = Math.sin(p1 * 2 * Math.PI);
      var det = Math.sin(p2 * 2 * Math.PI);
      var nz = Math.random() * 2 - 1;
      nasal.set(opts.f1 * (0.96 + 0.18 * u), opts.q1, sr);
      bodyF.set(opts.f2 * (0.98 + 0.16 * u), opts.q2, sr);
      var voice = mid * 0.78 + det * 0.18 + sub * (opts.sub || 0);
      var breath = nz * Math.exp(-u * (opts.nDecay || 12)) * (opts.noise || 0);
      var mixed = nasal.proc(voice) * 0.82 + bodyF.proc(voice) * 0.28 + breath + sub * (opts.chest || 0);
      low.set(opts.lp || 3600, 0.7, sr);
      mixAt(data, i0 + i, Math.tanh(low.proc(mixed) * env * pulse * (opts.gain || 1)));
    }
  }
  function synthAdultOink(kind, variant) {
    var sr = voiceRate();
    var spec = adultSpec(kind, variant);
    var syls = [spec.syl, spec.syl * (0.9 + variant * 0.03), spec.syl * 0.78];
    var gaps = [spec.gap * (0.85 + variant * 0.12), spec.gap * 1.2, spec.gap];
    var pitches = [0.92, 1.0 + variant * 0.01, 1.22];
    var total = 0.02;
    var k;
    for (k = 0; k < 3; k++) total += syls[k] + gaps[k];
    var buf = makeBuf(total);
    var data = buf.getChannelData(0);
    var t = 0.012;
    for (k = 0; k < 3; k++) {
      writeGruntBurst(data, sr, t, syls[k], spec.f0 * pitches[k], spec);
      t += syls[k] + gaps[k];
    }
    fadeEnds(data, sr);
    normalize(data, kind === "alpha" ? 0.86 : 0.82);
    return buf;
  }
  function synthPigletGrunt(variant) {
    var sr = voiceRate();
    var spec = {
      f0: 560 + variant * 40,
      f1: 1100, f2: 1680, q1: 2.8, q2: 2.2,
      sub: 0.04, chest: 0.04, noise: 0.08, nDecay: 14,
      rise: 0.4, lp: 2800, vib: 5.5, wob: 0.016, phase: variant,
      pulses: 2, gain: 0.7
    };
    var syl = 0.055, gap = 0.028 + variant * 0.004;
    var buf = makeBuf(syl * 3 + gap * 2 + 0.04);
    var data = buf.getChannelData(0);
    writeGruntBurst(data, sr, 0.006, syl, spec.f0, spec);
    writeGruntBurst(data, sr, 0.006 + syl + gap, syl * 0.85, spec.f0 * (1.08 + variant * 0.02), spec);
    writeGruntBurst(data, sr, 0.006 + (syl + gap) * 2, syl * 0.7, spec.f0 * 1.22, spec);
    fadeEnds(data, sr);
    normalize(data, 0.7);
    return buf;
  }
  function synthOink(kind, variant) {
    if (kind === "piglet") return synthPigletGrunt(variant);
    return synthAdultOink(kind, variant);
  }
  function writeChirp(data, sr, t0, dur, f0, f1, bright) {
    var i0 = Math.floor(t0 * sr);
    var n = Math.max(8, Math.floor(dur * sr));
    var bp = new Biquad("bp");
    var hp = new Biquad("hp");
    var phase = 0;
    for (var i = 0; i < n; i++) {
      var u = i / Math.max(1, n - 1);
      var freq = f0 + (f1 - f0) * Math.pow(u, 0.72);
      freq *= 1 + Math.sin(u * 26 + f0) * 0.012;
      phase += freq / sr;
      var sine = Math.sin(phase * 2 * Math.PI);
      var harm = Math.sin(phase * 4 * Math.PI) * 0.16 + Math.sin(phase * 2 * Math.PI * 2.47) * 0.05;
      var nz = Math.random() * 2 - 1;
      bp.set(Math.max(400, freq * 1.28), bright ? 3.6 : 4.4, sr);
      hp.set(bright ? 1400 : 980, 0.7, sr);
      var atk = Math.min(1, u / 0.1);
      var env = atk * Math.pow(1 - u, bright ? 0.45 : 0.7);
      var pop = nz * Math.exp(-u * (bright ? 20 : 24)) * (bright ? 0.04 : 0.05);
      var y = bp.proc(sine * 0.74 + harm) * env + hp.proc(nz) * env * 0.07 + pop * atk;
      mixAt(data, i0 + i, Math.tanh(y * 1.5));
    }
  }
  function synthSqueal(variant) {
    var sr = voiceRate();
    var shapes = [
      [620, 780, 540],
      [700, 860, 640],
      [560, 820, 680]
    ];
    var notes = shapes[variant % 3];
    var noteDur = 0.058;
    var gap = 0.026 + (variant % 3) * 0.004;
    var buf = makeBuf(0.02 + notes.length * (noteDur + gap));
    var data = buf.getChannelData(0);
    for (var k = 0; k < notes.length; k++) {
      var f0 = notes[k] * 0.86;
      var f1 = notes[k] * (k % 2 === 0 ? 1.14 : 1.05);
      writeChirp(data, sr, 0.01 + k * (noteDur + gap), noteDur, f0, f1, false);
    }
    fadeEnds(data, sr);
    normalize(data, 0.8);
    return buf;
  }
  function synthKwik() {
    var sr = voiceRate();
    var buf = makeBuf(0.24);
    var data = buf.getChannelData(0);
    writeChirp(data, sr, 0.008, 0.07, 640, 920, false);
    writeChirp(data, sr, 0.09, 0.08, 760, 1080, false);
    fadeEnds(data, sr);
    normalize(data, 0.84);
    return buf;
  }
  function synthHuff(kind) {
    return synthOink(kind === "alpha" ? "alpha" : "sow", kind === "alpha" ? 2 : 1);
  }
  function synthGrunt() {
    var sr = voiceRate();
    var spec = adultSpec("sow", 1);
    spec.syl = 0.16;
    var buf = makeBuf(0.4);
    var data = buf.getChannelData(0);
    writeGruntBurst(data, sr, 0.01, 0.17, spec.f0, spec);
    writeGruntBurst(data, sr, 0.2, 0.14, spec.f0 * 0.9, spec);
    fadeEnds(data, sr);
    normalize(data, 0.86);
    return buf;
  }
  function synthCrunch() {
    var sr = voiceRate();
    var buf = makeBuf(0.16);
    var data = buf.getChannelData(0);
    var hp = new Biquad("hp");
    var bp = new Biquad("bp");
    var n = data.length;
    for (var i = 0; i < n; i++) {
      var u = i / (n - 1);
      var cluster = Math.sin(u * 38 + 0.4) > -0.15 ? 1 : 0.12;
      if (u > 0.22 && u < 0.38) cluster *= 0.25;
      var nz = (Math.random() * 2 - 1) * cluster;
      hp.set(1400, 0.8, sr);
      bp.set(2400 + u * 800, 1.3, sr);
      var env = Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - u);
      data[i] = Math.tanh((hp.proc(nz) * 0.7 + bp.proc(nz) * 0.5) * env * 1.8);
    }
    fadeEnds(data, sr);
    normalize(data, 0.72);
    return buf;
  }
  function synthPop() {
    var sr = voiceRate();
    var buf = makeBuf(0.07);
    var data = buf.getChannelData(0);
    var n = data.length;
    for (var i = 0; i < n; i++) {
      var t = i / sr;
      var env = Math.exp(-t * 46);
      var click = (Math.random() * 2 - 1) * Math.exp(-t * 90);
      data[i] = (Math.sin(2 * Math.PI * (240 - t * 1600) * t) * 0.7 + click * 0.45) * env;
    }
    fadeEnds(data, sr);
    normalize(data, 0.7);
    return buf;
  }
  function synthBoing() {
    var sr = voiceRate();
    var buf = makeBuf(0.32);
    var data = buf.getChannelData(0);
    var phase = 0;
    for (var i = 0; i < data.length; i++) {
      var t = i / sr;
      var spring = Math.cos(t * 23) * Math.exp(-t * 5.2);
      var freq = 240 + 520 * (0.35 + 0.65 * spring);
      if (freq < 140) freq = 140;
      phase += freq / sr;
      var env = Math.exp(-t * 4.6) * (1 - Math.exp(-t * 70));
      var y = Math.sin(phase * 2 * Math.PI) * 0.86 + Math.sin(phase * 4 * Math.PI) * 0.08 * Math.exp(-t * 8);
      data[i] = Math.tanh(y * env * 1.35);
    }
    fadeEnds(data, sr);
    normalize(data, 0.78);
    return buf;
  }
  function hoofTap(data, sr, t0, freq, gain) {
    var i0 = Math.floor(t0 * sr);
    var n = Math.floor(0.045 * sr);
    for (var i = 0; i < n; i++) {
      var t = i / sr;
      var env = Math.exp(-t * 42);
      var click = (Math.random() * 2 - 1) * Math.exp(-t * 180) * 0.45;
      var body = Math.sin(2 * Math.PI * freq * t) * 0.7 + Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.35;
      mixAt(data, i0 + i, (body + click) * env * gain);
    }
  }
  function synthStep() {
    var sr = voiceRate();
    var buf = makeBuf(0.12);
    var data = buf.getChannelData(0);
    hoofTap(data, sr, 0.002, 92, 0.9);
    hoofTap(data, sr, 0.055, 78, 0.62);
    fadeEnds(data, sr);
    normalize(data, 0.5);
    return buf;
  }
  function synthTrot() {
    var sr = voiceRate();
    var buf = makeBuf(0.09);
    var data = buf.getChannelData(0);
    hoofTap(data, sr, 0.001, 110, 0.7);
    hoofTap(data, sr, 0.038, 86, 0.5);
    fadeEnds(data, sr);
    normalize(data, 0.42);
    return buf;
  }
  function writeAscii(view, offset, text) {
    for (var i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  }
  function encodeWavBytes(buf) {
    var pcm = buf.getChannelData(0);
    var sr = buf.sampleRate || 44100;
    var n = pcm.length;
    var dataBytes = n * 2;
    var ab = new ArrayBuffer(44 + dataBytes);
    var view = new DataView(ab);
    writeAscii(view, 0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeAscii(view, 8, "WAVE");
    writeAscii(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, "data");
    view.setUint32(40, dataBytes, true);
    var o = 44;
    for (var i = 0; i < n; i++) {
      var s = pcm[i];
      if (s > 1) s = 1;
      else if (s < -1) s = -1;
      var q = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
      if (q > 32767) q = 32767;
      if (q < -32768) q = -32768;
      view.setInt16(o, q, true);
      o += 2;
    }
    return ab;
  }
  function wavUrlFromBytes(ab) {
    return URL.createObjectURL(new Blob([ab], { type: "audio/wav" }));
  }
  function ensureSilentWav() {
    if (silentWavUrl) return silentWavUrl;
    var pcm = new Float32Array(32);
    silentWavUrl = wavUrlFromBytes(encodeWavBytes({
      sampleRate: 22050,
      getChannelData: function () { return pcm; }
    }));
    return silentWavUrl;
  }
  function wavOf(buf) {
    if (!buf) return "";
    if (buf._wav) return buf._wav;
    try { buf._wav = wavUrlFromBytes(encodeWavBytes(buf)); } catch (e) { buf._wav = ""; }
    return buf._wav;
  }
  function stampWav(buf, name) {
    if (!buf) return buf;
    buf._name = name || buf._name || "";
    try {
      buf._wav = wavUrlFromBytes(encodeWavBytes(buf));
      if (name) wavBook[name] = buf._wav;
    } catch (e) {
      buf._wav = "";
    }
    return buf;
  }
  function ensureAudioBuffer(buf) {
    if (!buf || !AC) return null;
    if (buf._audio) return buf._audio;
    try {
      var ab = AC.createBuffer(1, buf.length, buf.sampleRate || voiceRate());
      ab.getChannelData(0).set(buf.getChannelData(0));
      buf._audio = ab;
      return ab;
    } catch (e) {
      return null;
    }
  }
  function ensurePool() {
    while (audioPool.length < HTML_POOL) {
      var el = new Audio();
      el.preload = "auto";
      el.playsInline = true;
      try { el.setAttribute("playsinline", ""); } catch (e) {}
      audioPool.push(el);
    }
  }
  function takeEl() {
    ensurePool();
    var i, el;
    for (i = 0; i < audioPool.length; i++) {
      el = audioPool[i];
      if (el.paused || el.ended) return el;
    }
    el = audioPool[0];
    audioPool.splice(0, 1);
    audioPool.push(el);
    try { el.pause(); } catch (e) {}
    return el;
  }
  function primeHtmlPool() {
    ensurePool();
    if (htmlPrimed) return;
    htmlPrimed = true;
    var url = ensureSilentWav();
    var failed = 0;
    for (var i = 0; i < audioPool.length; i++) {
      (function (el) {
        try {
          el.src = url;
          el.volume = 0.02;
          var p = el.play();
          if (p && typeof p.then === "function") {
            p.then(function () {}, function () {
              failed++;
              if (failed >= audioPool.length) htmlPrimed = false;
            });
          }
        } catch (e) {
          failed++;
          if (failed >= audioPool.length) htmlPrimed = false;
        }
      })(audioPool[i]);
    }
  }
  function htmlVolume(vol) {
    var v = vol == null ? 0.9 : vol;
    if (!(v > 0)) v = 0.5;
    return clamp(0.62 + v * 0.42, 0.28, 1);
  }
  function playHtmlWav(buf, vol, rate, delay) {
    var url = wavOf(buf);
    if (!url) return false;
    var fire = function () {
      if (mute) return;
      var el = takeEl();
      try {
        el.loop = false;
        el.src = url;
        el.volume = htmlVolume(vol);
        var r = rate || 1;
        if (!(r > 0) || r > 4) r = 1;
        try { el.playbackRate = clamp(r, 0.5, 2); } catch (e2) {}
        try { el.currentTime = 0; } catch (e3) {}
        var p = el.play();
        htmlPlays++;
        var rec = { name: buf._name || "", ok: false, state: AC ? AC.state : "none" };
        htmlEvents.push(rec);
        if (htmlEvents.length > 32) htmlEvents.shift();
        if (p && typeof p.then === "function") {
          p.then(function () { rec.ok = true; }, function (err) {
            rec.err = true;
            rec.msg = err && err.name ? err.name : "play";
          });
        } else rec.ok = true;
      } catch (e) {}
    };
    if (delay > 0.03) setTimeout(fire, Math.round(delay * 1000));
    else fire();
    return true;
  }
  function unlockFromGesture() {
    audio();
    primeHtmlPool();
  }
  function buildVoices() {
    if (voiceReady) return;
    try {
      voices = { piglet: [], sow: [], alpha: [], squeal: [] };
      for (var i = 0; i < 3; i++) {
        voices.piglet.push(stampWav(synthOink("piglet", i), i ? "" : "piglet"));
        voices.sow.push(stampWav(synthOink("sow", i), i ? "" : "sow"));
        voices.alpha.push(stampWav(synthOink("alpha", i), i ? "" : "alpha"));
        voices.squeal.push(stampWav(synthSqueal(i), i ? "" : "squeal"));
      }
      voices.kwik = stampWav(synthKwik(), "kwik");
      voices.fuk = stampWav(synthHuff("sow"), "fuk");
      voices.fukBig = stampWav(synthHuff("alpha"), "fukBig");
      voices.grunt = stampWav(synthGrunt(), "grunt");
      voices.crunch = stampWav(synthCrunch(), "crunch");
      voices.pop = stampWav(synthPop(), "pop");
      voices.boing = stampWav(synthBoing(), "boing");
      voices.bonk = voices.boing;
      voices.thud = voices.boing;
      wavBook.bonk = voices.boing._wav;
      wavBook.thud = voices.boing._wav;
      voices.step = stampWav(synthStep(), "step");
      voices.trot = stampWav(synthTrot(), "trot");
      ensureSilentWav();
      voiceReady = true;
    } catch (e) {
      voiceReady = false;
    }
  }
  buildVoices();
  function bufStats(buf) {
    if (!buf) return null;
    var a = buf.getChannelData(0);
    var peak = 0, sum = 0, zc = 0, prev = 0, i, v, av;
    for (i = 0; i < a.length; i++) {
      v = a[i];
      av = v < 0 ? -v : v;
      if (av > peak) peak = av;
      sum += v * v;
      if ((v >= 0 && prev < 0) || (v < 0 && prev >= 0)) zc++;
      prev = v;
    }
    return { peak: peak, rms: Math.sqrt(sum / Math.max(1, a.length)), dur: buf.duration, zcr: zc / Math.max(0.001, buf.duration) };
  }

  function playBufNow(buf, vol, rate, pan, delay, bus) {
    if (!AC || mute || !buf) return;
    var audioBuf = ensureAudioBuffer(buf);
    if (!audioBuf) throw new Error("wav");
    var t = AC.currentTime + (delay > 0 ? delay : 0);
    var src = AC.createBufferSource();
    src.buffer = audioBuf;
    var r = rate || 1;
    if (!(r > 0) || r > 4) r = 1;
    src.playbackRate.setValueAtTime(r, t);
    var g = AC.createGain();
    var v = vol == null ? 0.45 : vol;
    if (!(v > 0)) return;
    g.gain.setValueAtTime(v, t);
    src.connect(g);
    var tail = g;
    var p = pan || 0;
    if (p && isFinite(p)) {
      p = clamp(p, -1, 1);
      if (typeof AC.createStereoPanner === "function") {
        var sp = AC.createStereoPanner();
        sp.pan.setValueAtTime(p, t);
        g.connect(sp);
        tail = sp;
      } else if (typeof AC.createPanner === "function") {
        var pn = AC.createPanner();
        pn.panningModel = "equalpower";
        if (pn.positionX) {
          pn.positionX.setValueAtTime(p, t);
          pn.positionY.setValueAtTime(0, t);
          pn.positionZ.setValueAtTime(1 - Math.abs(p), t);
        } else if (pn.setPosition) pn.setPosition(p, 0, 1 - Math.abs(p));
        g.connect(pn);
        tail = pn;
      }
    }
    tail.connect(bus || boarBus || master);
    src.start(t);
    webPlays++;
  }
  function playBuf(buf, vol, rate, pan, delay, bus) {
    if (mute || !buf) return;
    if (!voiceReady) buildVoices();
    if (!webLive()) {
      if (AC) resumeCtx();
      markRoute("html");
      playHtmlWav(buf, vol, rate, delay);
      return;
    }
    markRoute("web");
    try { playBufNow(buf, vol, rate, pan, delay, bus); }
    catch (e) {
      markRoute("html");
      playHtmlWav(buf, vol, rate, delay);
    }
  }
  function tone(f, d, type, vol, slide, delay) {
    if (mute || !AC || !arm()) return;
    var job = function () {
      try {
        if (mute || !AC || AC.state !== "running") return;
        var t = AC.currentTime + (delay || 0);
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = type || "sine";
        o.frequency.setValueAtTime(Math.max(40, f), t);
        if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, slide), t + d);
        var peak = Math.max(0.0002, vol || 0.08);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + Math.min(0.02, d * 0.3));
        g.gain.linearRampToValueAtTime(0.0001, t + Math.max(0.03, d));
        o.connect(g);
        g.connect(cityBus || master);
        o.start(t);
        o.stop(t + d + 0.05);
      } catch (e) {}
    };
    if (AC.state !== "running") {
      if (playQueue.length < 32) playQueue.push(job);
      return;
    }
    job();
  }
  function noise(d, vol, fq, delay) {
    if (mute || !AC || !arm()) return;
    var job = function () {
      try {
        if (mute || !AC || AC.state !== "running") return;
        var n = Math.max(1, Math.floor(AC.sampleRate * d));
        var b = AC.createBuffer(1, n, AC.sampleRate);
        var a = b.getChannelData(0);
        for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
        var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
        s.buffer = b;
        f.type = "lowpass";
        f.frequency.value = fq || 800;
        g.gain.value = vol || 0.08;
        s.connect(f); f.connect(g); g.connect(cityBus || master);
        s.start(AC.currentTime + (delay || 0));
      } catch (e) {}
    };
    if (AC.state !== "running") {
      if (playQueue.length < 32) playQueue.push(job);
      return;
    }
    job();
  }
  function voiceList(kind) {
    if (!voiceReady) return null;
    if (kind === "piglet") return voices.piglet;
    if (kind === "alpha") return voices.alpha;
    return voices.sow;
  }
  function pickVoice(kind) {
    var list = voiceList(kind);
    if (!list || !list.length) return null;
    return list[(Math.random() * list.length) | 0];
  }

  var SFX = {
    oink: function (kind, pan, vol) {
      note("oink:" + (kind || "sow"));
      if (!voiceReady) return;
      var gain = vol == null ? 0.94 : 0.62 + 0.4 * vol;
      if (kind === "piglet") gain *= 0.96;
      else if (kind === "alpha") gain *= 1.12;
      playBuf(pickVoice(kind), gain, 0.94 + Math.random() * 0.12, pan || 0, 0, boarBus);
    },
    snort: function () {
      note("chrum");
      if (!voiceReady) return;
      playBuf(pickVoice("sow"), 0.48, 1.06 + Math.random() * 0.08, 0, 0, boarBus);
    },
    snortBig: function () {
      note("chrum-big");
      if (!voiceReady) return;
      playBuf(pickVoice("alpha"), 0.52, 1.02 + Math.random() * 0.08, 0, 0, boarBus);
    },
    squeal: function (pan) {
      note("squeal");
      if (!voiceReady || !voices.squeal || !voices.squeal.length) return;
      var buf = voices.squeal[(Math.random() * voices.squeal.length) | 0];
      playBuf(buf, 0.74, 0.96 + Math.random() * 0.12, pan || 0, 0, boarBus);
    },
    kwik: function (pan) {
      note("kwik");
      holdChatter(0.5);
      playBuf(voices.kwik, 0.8, 0.96 + Math.random() * 0.1, pan || 0, 0, boarBus);
      if (voices.squeal && voices.squeal[1]) playBuf(voices.squeal[1], 0.42, 1.08, pan || 0, 0.11, boarBus);
    },
    pop: function () {
      note("pop");
      playBuf(voices.pop, 0.38, 0.94 + Math.random() * 0.12, 0, 0.015, boarBus);
    },
    fuk: function () {
      note("chrum");
      if (!voiceReady) return;
      playBuf(pickVoice("sow"), 0.46, 1.1, 0, 0.08, boarBus);
    },
    crunch: function () {
      note("crunch");
      playBuf(voices.crunch, 0.64, 0.92 + Math.random() * 0.2, 0, 0, boarBus);
    },
    nibble: function () {
      playBuf(voices.crunch, 0.2, 0.85 + Math.random() * 0.35, 0, 0, boarBus);
    },
    feast: function (kind, pan) {
      note("feast:" + (kind || "sow"));
      holdChatter(0.95);
      var list = voiceList(kind) || [];
      var rate = kind === "piglet" ? 1.2 : kind === "alpha" ? 0.84 : 1;
      var p = pan || 0;
      if (list.length) {
        playBuf(list[0], 0.78, rate, p, 0, boarBus);
        playBuf(list[Math.min(1, list.length - 1)], 0.72, rate * 1.07, p, 0.09, boarBus);
        playBuf(list[Math.min(2, list.length - 1)], 0.66, rate * (kind === "piglet" ? 1.16 : 0.95), p, 0.17, boarBus);
      }
      playBuf(voices.crunch, 0.62, 1.05, p, 0.03, boarBus);
      playBuf(voices.crunch, 0.52, 0.9, p, 0.13, boarBus);
      playBuf(voices.crunch, 0.46, 1.12, p, 0.24, boarBus);
    },
    whoosh: function () {
      note("whoosh");
      noise(0.14, 0.03, 2400);
      tone(980, 0.11, "sine", 0.028, 420);
    },
    boing: function () {
      note("boing");
      playBuf(voices.boing, 0.72, 0.96 + Math.random() * 0.1, 0, 0, cityBus);
    },
    bonk: function () {
      note("boing");
      holdChatter(0.45);
      playBuf(voices.boing, 0.7, 1.04 + Math.random() * 0.08, 0, 0, cityBus);
      playBuf(pickVoice("sow"), 0.4, 1.08, 0, 0.1, boarBus);
    },
    bump: function (kind, pan) {
      note("boing:" + (kind || "sow"));
      holdChatter(0.4);
      var rate = kind === "alpha" ? 0.9 : kind === "piglet" ? 1.18 : 1.02;
      playBuf(voices.boing, 0.74, rate, pan || 0, 0, cityBus);
      playBuf(pickVoice(kind), 0.42, 1.06, pan || 0, 0.06, boarBus);
    },
    hit: function () {
      note("boing");
      playBuf(voices.boing, 0.68, 1.02, 0, 0, cityBus);
    },
    pickup: function () { note("pickup"); tone(620, 0.08, "triangle", 0.1); tone(880, 0.1, "sine", 0.07, 0, 0.06); },
    toss: function () { note("toss"); noise(0.08, 0.06, 2000); tone(460, 0.09, "sine", 0.05, 220); },
    tram: function () {
      note("tram");
      function ding(delay) {
        tone(880, 0.22, "sine", 0.08, 740, delay);
        tone(1175, 0.16, "triangle", 0.03, 0, delay);
      }
      ding(0);
      ding(0.2);
    },
    horn: function () {
      note("horn");
      tone(196, 0.16, "triangle", 0.06, 150);
      tone(164, 0.18, "sine", 0.04, 120, 0.05);
      noise(0.1, 0.04, 380);
    },
    chime: function () {
      note("chime");
      tone(988, 0.07, "sine", 0.055);
      tone(1319, 0.11, "sine", 0.04, 0, 0.07);
    },
    fanfare: function () {
      note("fanfare");
      [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) {
        tone(f, 0.16, "triangle", 0.09, 0, i * 0.075);
        tone(f * 0.5, 0.16, "sine", 0.035, 0, i * 0.075);
      });
    },
    defeat: function () {
      note("defeat");
      tone(392, 0.22, "sine", 0.06);
      tone(349, 0.2, "triangle", 0.045, 0, 0.16);
      tone(330, 0.18, "sine", 0.04, 0, 0.3);
      tone(392, 0.26, "triangle", 0.05, 0, 0.48);
      tone(523, 0.34, "sine", 0.045, 0, 0.64);
    },
    start: function () {
      note("start");
      [392, 523, 659, 784].forEach(function (f, i) { tone(f, 0.12, "triangle", 0.1, 0, i * 0.07); });
    },
    step: function (flip) {
      playBuf(voices.step, 0.07, flip ? 0.94 : 1.06, 0, 0, cityBus);
    },
    trot: function (flip) {
      playBuf(voices.trot, 0.045, flip ? 0.92 : 1.08, 0, 0, cityBus);
    },
    cheer: function () {
      note("squeal");
      if (!voices.squeal || !voices.squeal.length) return;
      playBuf(voices.squeal[0], 0.34, 1.18, -0.2, 0, boarBus);
      playBuf(voices.squeal[Math.min(2, voices.squeal.length - 1)], 0.28, 1.32, 0.22, 0.08, boarBus);
      if (voices.piglet && voices.piglet[0]) playBuf(voices.piglet[0], 0.22, 1.24, 0.05, 0.15, boarBus);
    },
    winGrunt: function () {
      note("chrum-chrum");
      playBuf(pickVoice("sow"), 0.4, 1.08, -0.12, 0.02, boarBus);
      playBuf(pickVoice("alpha"), 0.36, 1.18, 0.14, 0.18, boarBus);
    }
  };

  function welcomeChrum() {
    note("chrum-chrum");
    if (!voiceReady) buildVoices();
    var sow = voices.sow && voices.sow[0];
    var pig = voices.piglet && voices.piglet[0];
    var pip = voices.squeal && voices.squeal[0];
    if (sow) playBuf(sow, 0.98, 1.02, -0.06, 0, boarBus);
    if (pig) playBuf(pig, 0.72, 1.08, 0.1, 0.14, boarBus);
    if (pip) playBuf(pip, 0.8, 1.04, 0.16, 0.22, boarBus);
  }

  function panForBoar(b) {
    if (!player || !b) return 0;
    return clamp((b.x - player.x) / 170, -0.9, 0.9);
  }
  function boarAudible(b) {
    if (!b || !player || screen !== "play") return false;
    var st = b.state;
    if (st !== "warn" && st !== "charge" && st !== "orbit" && st !== "forage" && st !== "lure" && st !== "eat" && st !== "leave") return false;
    var sp = viewSpan();
    if (b.y < sp.y0 + 8 || b.y > sp.y1 - 8) return false;
    var s = toScreen(b.x, b.y);
    if (s[0] < -30 || s[0] > view.w + 30 || s[1] < -40 || s[1] > view.h + 40) return false;
    if (hypot(b.x - player.x, b.y - player.y) > 540) return false;
    return true;
  }
  function ambientOinks(dt) {
    if (screen !== "play" || ended || shotHold || !boars) return;
    oinkCd -= dt;
    if (oinkCd > 0) return;
    var cands = [], sum = 0, i;
    for (i = 0; i < boars.length; i++) {
      var b = boars[i];
      if (!boarAudible(b)) continue;
      var dist = hypot(b.x - player.x, b.y - player.y);
      var w = 1.2 - clamp(dist / 540, 0, 0.85);
      if (b.state === "forage" || b.state === "eat") w *= 1.28;
      else if (b.state === "lure") w *= 1.16;
      else if (b.state === "leave") w *= 1.08;
      if (b.kind === "piglet") w *= 1.12;
      cands.push({ b: b, w: w, dist: dist });
      sum += w;
    }
    if (!sum) {
      oinkCd = 0.3;
      return;
    }
    var r = Math.random() * sum;
    var pickB = cands[0];
    for (i = 0; i < cands.length; i++) {
      r -= cands[i].w;
      if (r <= 0) { pickB = cands[i]; break; }
    }
    var near = clamp(pickB.dist / 420, 0, 1);
    var gain = clamp(1.08 - pickB.dist / 460, 0.28, 1);
    var pan = panForBoar(pickB.b);
    SFX.oink(pickB.b.kind, pan, gain);
    if (pickB.b.kind === "piglet" && Math.random() < 0.7) SFX.squeal(pan);
    oinkCd = (pickB.b.kind === "piglet" ? 0.62 : 0.9) + near * 0.7 + Math.random() * 0.24;
  }
  function updateFootsteps(dt) {
    if (screen !== "play" || ended || shotHold || !player || mute || !voiceReady) return;
    var spd = hypot(player.vx, player.vy);
    if (spd < 32) return;
    stepCd -= dt;
    if (stepCd > 0) return;
    stepCd = clamp(0.52 - spd / 900, 0.22, 0.46);
    SFX.step(stepFlip);
    stepFlip ^= 1;
  }
  var POLKA_MELODY = [
    523.25, 659.25, 783.99, 659.25, 783.99, 880, 783.99, 659.25,
    440, 523.25, 698.46, 880, 783.99, 659.25, 587.33, 523.25,
    659.25, 783.99, 1046.5, 783.99, 880, 783.99, 698.46, 587.33,
    659.25, 783.99, 587.33, 493.88, 523.25, 659.25, 783.99, 523.25
  ];
  var POLKA_BASS = [
    130.81, 196, 130.81, 196, 174.61, 261.63, 174.61, 261.63,
    130.81, 196, 130.81, 196, 196, 146.83, 196, 130.81
  ];
  var polkaStep = 0;
  var polkaNext = 0;
  var POLKA_EIGHTH = 60 / 126 / 2;
  function musicWanted() {
    return !!(musicOn && !mute && screen !== "win" && screen !== "lose");
  }
  function playPolkaStep(step, delay) {
    var i = step % POLKA_MELODY.length;
    var mel = POLKA_MELODY[i];
    if (mel) {
      tone(mel, 0.13, "triangle", 0.032, 0, delay);
      tone(mel * 0.5, 0.12, "sine", 0.012, 0, delay);
    }
    if (i % 2 === 0) {
      var beat = (i / 2) % POLKA_BASS.length;
      var bass = POLKA_BASS[beat];
      var pah = beat % 2 === 1;
      tone(bass, pah ? 0.09 : 0.12, "triangle", pah ? 0.026 : 0.038, 0, delay);
      if (pah) tone(bass * 1.5, 0.08, "sine", 0.014, 0, delay);
    }
  }
  function tickMusic() {
    if (!musicWanted() || !AC || AC.state !== "running") {
      polkaNext = 0;
      return;
    }
    var now = AC.currentTime;
    if (!polkaNext || polkaNext < now - 0.25) polkaNext = now + 0.04;
    var guard = 0;
    while (polkaNext < now + 0.14 && guard < 8) {
      playPolkaStep(polkaStep, Math.max(0, polkaNext - now));
      polkaStep = (polkaStep + 1) % POLKA_MELODY.length;
      polkaNext += POLKA_EIGHTH;
      guard++;
    }
  }
  function updateBoarTrot(dt) {
    if (reduceMotion || screen !== "play" || ended || !boars) return;
    var running = false;
    var i;
    for (i = 0; i < boars.length; i++) {
      var st = boars[i].state;
      if (st === "charge" || st === "scatter" || st === "orbit") { running = true; break; }
    }
    if (!running) return;
    dustCd -= dt;
    if (dustCd > 0) return;
    dustCd = 0.14;
    var puffs = 0;
    for (i = 0; i < boars.length && puffs < 3; i++) {
      var b = boars[i];
      if (b.state !== "charge" && b.state !== "scatter") continue;
      if (parts && parts.length < 42) {
        parts.push({
          x: b.x - (b.face || 1) * 8,
          y: b.y,
          vx: -(b.face || 1) * 18,
          vy: 6,
          life: 0.3,
          color: "rgba(214, 184, 132, 0.8)",
          r: b.kind === "piglet" ? 1.8 : 3,
          dust: 1
        });
      }
      puffs++;
    }
    if (!mute && voiceReady) SFX.trot(stepFlip);
    stepFlip ^= 1;
  }
  var citySrc = null;
  var cooCd = 2.4;
  function startCityBed() {
    if (citySrc || !AC || !cityBus || mute || screen !== "play") return;
    var sr = AC.sampleRate;
    var len = sr * 2;
    var buf = AC.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    var brown = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      brown = brown * 0.985 + white * 0.015;
      data[i] = brown;
    }
    var src = AC.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    var lp = AC.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    var g = AC.createGain();
    g.gain.value = 0.11;
    src.connect(lp);
    lp.connect(g);
    g.connect(cityBus);
    try { src.start(); citySrc = src; } catch (e) { citySrc = null; }
  }
  function tickAudio(dt) {
    if (feastCd > 0) feastCd -= dt;
    if (nibbleCd > 0) nibbleCd -= dt;
    if (screen === "play" && !mute && !ended) {
      startCityBed();
      cooCd -= dt;
      if (cooCd <= 0) {
        cooCd = 3.2 + Math.random() * 4;
        tone(520, 0.12, "sine", 0.012, 390);
        tone(610, 0.1, "sine", 0.008, 470, 0.14);
      }
    }
    updateFootsteps(dt);
    updateBoarTrot(dt);
    ambientOinks(dt);
  }

  function setMute(m) {
    mute = !!m;
    try { localStorage.setItem(MKEY, mute ? "1" : "0"); } catch (e) {}
    if (master && AC) {
      try { master.gain.setTargetAtTime(mute ? 0 : 1, AC.currentTime || 0, 0.02); }
      catch (e2) { try { master.gain.value = mute ? 0 : 1; } catch (e3) {} }
    }
    var label = mute ? "Włącz dźwięk" : "Wycisz dźwięk";
    var glyph = mute ? "🔇" : "🔊";
    [$("muteBtn"), $("muteBtnPlay")].forEach(function (b) {
      if (!b) return;
      b.textContent = glyph;
      b.title = label;
      b.classList.toggle("is-muted", mute);
      b.setAttribute("aria-label", label);
      b.setAttribute("aria-pressed", mute ? "true" : "false");
    });
  }
  function setMusic(on) {
    musicOn = !!on;
    try { localStorage.setItem(MUSIC_KEY, musicOn ? "1" : "0"); } catch (e) {}
    if (!musicOn) polkaNext = 0;
    var label = musicOn ? "Wyłącz muzykę" : "Włącz muzykę";
    [$("musicBtn"), $("musicBtnPlay")].forEach(function (b) {
      if (!b) return;
      b.textContent = "♫";
      b.title = label;
      b.classList.toggle("is-off", !musicOn);
      b.setAttribute("aria-label", label);
      b.setAttribute("aria-pressed", musicOn ? "false" : "true");
    });
  }
  function onMuteClick() {
    unlockFromGesture();
    var wasMuted = mute;
    setMute(!mute);
    if (wasMuted) welcomeChrum();
  }
  function onMusicClick() {
    unlockFromGesture();
    setMusic(!musicOn);
  }
  setMute(mute);
  setMusic(musicOn);
  $("muteBtn").onclick = onMuteClick;
  $("muteBtnPlay").onclick = onMuteClick;
  $("musicBtn").onclick = onMusicClick;
  $("musicBtnPlay").onclick = onMusicClick;
  ["touchstart", "touchend", "pointerdown", "mousedown", "click", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, function () { unlockFromGesture(); }, { capture: true, passive: true });
  });

  function toast(msg) {
    toastT = 1.5;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
  }

  /* ---------- map ---------- */
  function buildPins() {
    var html = "";
    for (var i = 0; i < PLACES.length; i++) {
      var p = PLACES[i];
      html += '<button type="button" class="pin side-' + p.side + (p.hot ? " hot" : "") + '" id="pin-' + p.id + '" data-id="' + p.id + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="' + p.full + ", " + p.district + '">' +
        '<span class="dot"><span class="mark">' + markFor(p) + '</span></span><span class="lbl">' + p.name + "</span></button>";
    }
    pinsEl.innerHTML = html;
    var buttons = pinsEl.querySelectorAll(".pin");
    for (var j = 0; j < buttons.length; j++) buttons[j].addEventListener("click", onPinClick);
  }
  function markFor(p) {
    if (p.id === startId) return "A";
    if (p.id === goalId) return "B";
    if (p.kind === "metro") return "⊓";
    if (p.kind === "forest" || p.kind === "park" || p.kind === "pond") return "🌳";
    if (p.kind === "palace") return "▣";
    if (p.kind === "stadium") return "◉";
    if (p.kind === "oldtown") return "⌂";
    if (p.kind === "station") return "C";
    if (p.kind === "river") return "≈";
    return "•";
  }
  function refreshPins() {
    for (var i = 0; i < PLACES.length; i++) {
      var p = PLACES[i];
      var el = $("pin-" + p.id);
      if (!el) continue;
      el.classList.toggle("is-a", p.id === startId);
      el.classList.toggle("is-b", p.id === goalId);
      var mark = el.querySelector(".mark");
      if (mark) mark.textContent = markFor(p);
    }
  }
  function onPinClick(e) {
    audio();
    var id = e.currentTarget.getAttribute("data-id");
    if (pickMode === "start") {
      if (id === goalId) goalId = null;
      startId = id;
      if (!goalId) pickMode = "goal";
    } else {
      if (id === startId) startId = null;
      goalId = id;
      if (!startId) pickMode = "start";
    }
    updateModes();
    refreshRoute();
  }
  function updateModes() {
    $("modeStart").classList.toggle("on", pickMode === "start");
    $("modeGoal").classList.toggle("on", pickMode === "goal");
    $("modeStart").setAttribute("aria-pressed", pickMode === "start" ? "true" : "false");
    $("modeGoal").setAttribute("aria-pressed", pickMode === "goal" ? "true" : "false");
  }
  $("modeStart").onclick = function () { pickMode = "start"; updateModes(); refreshRoute(); };
  $("modeGoal").onclick = function () { pickMode = "goal"; updateModes(); refreshRoute(); };

  function routeFacts(a, b) {
    var km = kmBetween(a, b);
    var touched = [];
    for (var i = 0; i < PLACES.length; i++) {
      var p = PLACES[i];
      if (!p.hot) continue;
      if (p.id === a.id || p.id === b.id || distPointSegKm(p, a, b) < 1.35) touched.push(p.full);
    }
    var hot = touched.length > 0;
    var lv = 0;
    if (km >= 6) lv++;
    if (km >= 12) lv++;
    if (km >= 17) lv++;
    var show = Math.min(3, lv + (hot ? 1 : 0));
    var span = Math.max(0.001, maxKm - minKm);
    var sec = 30 + (km - minKm) / span * 40;
    sec = clamp(sec, 30, 70);
    return { km: km, sec: sec, level: lv, show: show, hot: hot, touched: touched };
  }

  function refreshRoute() {
    refreshPins();
    var a = placeById(startId), b = placeById(goalId);
    var hint = $("pickHint");
    var box = $("routeBox");
    var go = $("goBtn");
    if (!a || !b || a.id === b.id) {
      route = null;
      go.disabled = true;
      if (!a && !b) hint.textContent = "Skąd ruszasz? Wskaż start na mapie.";
      else if (!b) hint.textContent = "Dokąd zmierzasz? Wskaż cel.";
      else hint.textContent = "Skąd ruszasz? Wskaż start na mapie.";
      box.innerHTML = '<p class="empty">Wybierz dwa różne miejsca. Linia pokaże trasę.</p>';
      return;
    }
    var f = routeFacts(a, b);
    route = { a: a, b: b, km: f.km, sec: f.sec, level: f.level, show: f.show, hot: f.hot, touched: f.touched };
    go.disabled = false;
    hint.textContent = "Trasa gotowa. Można ruszać.";
    var hotLine = f.hot ? '<p class="hot-note">Więcej fanów po drodze: ' + f.touched.join(", ") + ".</p>" : "";
    box.innerHTML =
      "<h3>" + a.full + " → " + b.full + "</h3>" +
      '<div class="facts">' +
      "<span>Dystans: " + fmtKm(f.km) + "</span>" +
      "<span>Około " + Math.round(f.sec) + " s</span>" +
      '<span class="risk-' + f.show + '">Trudność: ' + DIFF[f.show] + "</span>" +
      '<span class="risk-' + f.show + '">Fanów na trasie: ' + RISK[f.show] + "</span>" +
      "<span>Zakręty, pasy i rondo</span>" +
      "<span>Wataha gwiazd</span>" +
      "</div>" + hotLine;
  }

  function pickRandomPair() {
    var i = (Math.random() * PLACES.length) | 0;
    var j = (Math.random() * (PLACES.length - 1)) | 0;
    if (j >= i) j++;
    startId = PLACES[i].id;
    goalId = PLACES[j].id;
    pickMode = "goal";
    updateModes();
    refreshRoute();
  }
  function readQuery() {
    var q = {};
    try {
      var sp = new URLSearchParams(location.search);
      sp.forEach(function (v, k) { q[k] = v; });
    } catch (e) {}
    return q;
  }
  var beatMeters = 0;
  var beatTime = 0;
  var lastHit = "boar";
  var againMode = "replay";
  var TIPS = [
    "Bułka przed wąskim gardłem: rzuć ją nieco przed siebie, żeby odciągnąć watahę od przejścia.",
    "Ławka, bariera, kosz albo wiata zatrzymują szarżę, gdy stoją między tobą a dzikiem.",
    "Warchlak szybko wzywa posiłki — lepiej ominąć go z zapasem albo uciszyć bułką z dystansu.",
    "Tramwaj i autobus sygnalizują przejazd. Nie tnij zakrętu tuż przed jezdnią.",
    "Zbyt pochopne zejście z przerywanej linii kończy się ruchem albo utratą tempa.",
    "W prawdziwej Warszawie dziki też wychodzą tam, gdzie nikt ich nie wygląda.",
    "Świeża kajzerka działa szybciej niż długie negocjacje z rozpędzonym odyńcem.",
    "Dłuższe trasy przez parki to więcej watahy, krótsze odcinki to refleks na skrzyżowaniu.",
    "Inny start i inny cel zmieniają rytm przeszkód.",
    "W prawdziwym życiu dzików się nie karmi — kajzerka zostaje w grze."
  ];
  var WIN_TITLE = [
    "Doleciane! Trasa zaliczona.",
    "Chodnik zdobyty. Dziki zostają z pustą bułką.",
    "Cel osiągnięty bez twardego lądowania."
  ];
  var WIN_NOTE = [
    "Odyniec patrzy z niedowierzaniem, tramwaj jedzie dalej.",
    "Kajzerki spełniły swój obywatelski obowiązek.",
    "Nawet na rondzie nikt nie pomylił kierunku.",
    "Bilet w jedną stronę na kolejny odcinek."
  ];
  var LOSE_BOAR = [
    "Odyniec nie uznaje kompromisów.",
    "Locha przypomniała, kto tu rządzi chodnikiem.",
    "Szczegółowa negocjacja z dzikiem nie powiodła się."
  ];
  var LOSE_PIG = [
    "Warchlak zaalarmował całą rodzinę.",
    "Za mało bułek, za dużo warchlaków."
  ];
  var LOSE_TRAFFIC = [
    "Tramwaj ma tory i pierwszeństwo.",
    "Autobus zamknął temat na skrzyżowaniu.",
    "Zbyt blisko jezdni jak na warszawski szczyt."
  ];
  var LOSE_NOTE = [
    "Zabrakło dosłownie chwili – odruch „jeszcze raz” wskazany.",
    "Następnym razem rzuć bułkę odrobinę wcześniej.",
    "Chodnik bywa nieprzewidywalny nawet w środku dnia."
  ];
  function showBeat() {
    var el = $("beatBanner");
    var hudB = $("hudBeat");
    if (!(beatMeters > 0)) {
      if (el) el.hidden = true;
      if (hudB) hudB.hidden = true;
      return;
    }
    var msg = "Cel do pobicia: " + fmtM(beatMeters) + " m";
    if (beatTime > 0) msg += " · czas " + fmtTime(beatTime);
    if (el) { el.hidden = false; el.textContent = msg; }
    if (hudB) { hudB.hidden = false; hudB.textContent = msg; }
  }
  function applyOpeningRoute() {
    var q = readQuery();
    var a = q.from && placeById(q.from) ? q.from : "bulwary";
    var b = q.to && placeById(q.to) ? q.to : "pkin";
    if (a === b) b = a === "pkin" ? "bulwary" : "pkin";
    startId = a;
    goalId = b;
    pickMode = "goal";
    updateModes();
    refreshRoute();
    beatMeters = parseInt(q.beat, 10) || 0;
    beatTime = parseInt(q.bt, 10) || 0;
    showBeat();
    var tip = $("tipLine");
    if (tip) tip.textContent = pick(TIPS);
  }
  $("randomBtn").onclick = function () {
    audio();
    pickRandomPair();
  };
  if ($("changeBtn")) $("changeBtn").onclick = function () {
    startId = null;
    goalId = null;
    pickMode = "start";
    updateModes();
    refreshRoute();
    var wrap = $("mapWrap");
    if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };
  $("goBtn").onclick = function () {
    unlockFromGesture();
    welcomeChrum();
    startRun();
  };

  function sizeMap() {
    var r = mapWrap.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    if (mapCv.width === pw && mapCv.height === ph) return;
    mapCv.width = pw;
    mapCv.height = ph;
    mapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mapW = r.width;
    mapH = r.height;
  }
  function riverX(t) { return mapW * (0.575 + Math.sin(t * 2.6) * 0.028 + (t - 0.45) * 0.03); }
  function drawBlob(pts, fill) {
    mapCtx.beginPath();
    mapCtx.moveTo(pts[0][0] * mapW, pts[0][1] * mapH);
    for (var i = 1; i < pts.length; i++) mapCtx.lineTo(pts[i][0] * mapW, pts[i][1] * mapH);
    mapCtx.closePath();
    mapCtx.fillStyle = fill;
    mapCtx.fill();
  }
  function mapLabel(text, x, y, size, color, bold) {
    mapCtx.fillStyle = color || "rgba(70, 52, 32, 0.72)";
    mapCtx.font = (bold ? "700 " : "600 ") + size + 'px "IBM Plex Sans", sans-serif';
    mapCtx.textAlign = "center";
    mapCtx.textBaseline = "middle";
    mapCtx.fillText(text, x * mapW, y * mapH);
  }
  function drawMap() {
    if (screen !== "map" || mapW < 2) return;
    var w = mapW, h = mapH, g;
    g = mapCtx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#e5f0df");
    g.addColorStop(0.45, "#f7edd6");
    g.addColorStop(1, "#e3f0d8");
    mapCtx.fillStyle = g;
    mapCtx.fillRect(0, 0, w, h);
    mapCtx.fillStyle = "rgba(120, 150, 90, 0.16)";
    mapCtx.beginPath(); mapCtx.ellipse(0.22 * w, 0.16 * h, 0.16 * w, 0.08 * h, 0, 0, 6.3); mapCtx.fill();
    mapCtx.beginPath(); mapCtx.ellipse(0.78 * w, 0.12 * h, 0.16 * w, 0.09 * h, 0, 0, 6.3); mapCtx.fill();
    mapCtx.fillStyle = "rgba(176, 132, 70, 0.08)";
    mapCtx.fillRect(0.08 * w, 0.28 * h, 0.36 * w, 0.28 * h);
    mapCtx.fillRect(0.66 * w, 0.32 * h, 0.28 * w, 0.24 * h);
    drawBlob([[0.02, 0.78], [0.16, 0.74], [0.30, 0.80], [0.28, 0.96], [0.06, 0.99], [0.0, 0.90]], "#4e9a52");
    drawBlob([[0.08, 0.82], [0.18, 0.78], [0.24, 0.86], [0.16, 0.95], [0.06, 0.92]], "#3d8144");
    mapCtx.fillStyle = "#6aaa58";
    mapCtx.beginPath(); mapCtx.ellipse(0.35 * w, 0.64 * h, 0.09 * w, 0.075 * h, -0.3, 0, 6.3); mapCtx.fill();
    mapCtx.fillStyle = "#7dbe68";
    mapCtx.beginPath(); mapCtx.ellipse(0.80 * w, 0.59 * h, 0.09 * w, 0.07 * h, 0.2, 0, 6.3); mapCtx.fill();
    mapCtx.fillStyle = "rgba(70, 150, 190, 0.55)";
    mapCtx.beginPath(); mapCtx.ellipse(0.82 * w, 0.60 * h, 0.035 * w, 0.02 * h, 0.2, 0, 6.3); mapCtx.fill();
    mapCtx.fillStyle = "#78b864";
    mapCtx.beginPath(); mapCtx.ellipse(0.26 * w, 0.56 * h, 0.055 * w, 0.035 * h, 0, 0, 6.3); mapCtx.fill();
    mapCtx.beginPath();
    var steps = 46, i, t, x, half, ptsL = [], ptsR = [];
    for (i = 0; i <= steps; i++) {
      t = i / steps;
      x = riverX(t);
      half = w * (0.042 + Math.sin(t * 6.0) * 0.006);
      ptsL.push([x - half, t * h]);
      ptsR.push([x + half, t * h]);
    }
    mapCtx.moveTo(ptsL[0][0], ptsL[0][1]);
    for (i = 1; i < ptsL.length; i++) mapCtx.lineTo(ptsL[i][0], ptsL[i][1]);
    for (i = ptsR.length - 1; i >= 0; i--) mapCtx.lineTo(ptsR[i][0], ptsR[i][1]);
    mapCtx.closePath();
    g = mapCtx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#1d6f99");
    g.addColorStop(0.5, "#4aa6d4");
    g.addColorStop(1, "#1a6288");
    mapCtx.fillStyle = g;
    mapCtx.fill();
    var bridges = [
      [0.18, "Grota"], [0.30, "Gdański"], [0.37, "Śląsko-Dąbr."],
      [0.45, "Świętokrzyski"], [0.53, "Poniatowskiego"], [0.63, "Łazienkowski"], [0.76, "Siekierkowski"]
    ];
    mapCtx.lineCap = "round";
    for (i = 0; i < bridges.length; i++) {
      t = bridges[i][0];
      x = riverX(t);
      mapCtx.strokeStyle = "rgba(92, 64, 40, 0.85)";
      mapCtx.lineWidth = Math.max(3, h * 0.008);
      mapCtx.beginPath();
      mapCtx.moveTo(x - w * 0.07, t * h);
      mapCtx.lineTo(x + w * 0.07, t * h);
      mapCtx.stroke();
      mapCtx.fillStyle = "rgba(70, 48, 28, 0.78)";
      mapCtx.font = '600 ' + Math.max(8, w * 0.016) + 'px "IBM Plex Sans", sans-serif';
      mapCtx.textAlign = "left";
      mapCtx.textBaseline = "middle";
      mapCtx.fillText(bridges[i][1], x + w * 0.055, t * h);
    }
    mapCtx.save();
    mapCtx.translate(riverX(0.68), 0.70 * h);
    mapCtx.rotate(-1.15);
    mapCtx.fillStyle = "rgba(255,255,255,0.85)";
    mapCtx.font = '700 ' + Math.max(11, w * 0.028) + 'px Oswald, "IBM Plex Sans", sans-serif';
    mapCtx.textAlign = "center";
    mapCtx.fillText("WISŁA", 0, 0);
    mapCtx.restore();
    mapCtx.strokeStyle = "rgba(180, 140, 80, 0.45)";
    mapCtx.lineWidth = Math.max(2, w * 0.008);
    mapCtx.beginPath();
    mapCtx.moveTo(0.34 * w, 0.22 * h);
    mapCtx.lineTo(0.33 * w, 0.72 * h);
    mapCtx.moveTo(0.12 * w, 0.47 * h);
    mapCtx.lineTo(riverX(0.47) - w * 0.05, 0.47 * h);
    mapCtx.stroke();
    mapCtx.strokeStyle = "rgba(36, 96, 190, 0.8)";
    mapCtx.lineWidth = Math.max(2, w * 0.006);
    mapCtx.setLineDash([5, 4]);
    mapCtx.beginPath();
    mapCtx.moveTo(0.30 * w, 0.97 * h);
    mapCtx.lineTo(0.33 * w, 0.83 * h);
    mapCtx.lineTo(0.35 * w, 0.68 * h);
    mapCtx.lineTo(0.32 * w, 0.46 * h);
    mapCtx.lineTo(0.29 * w, 0.22 * h);
    mapCtx.stroke();
    mapCtx.setLineDash([]);
    mapLabel("M1", 0.26, 0.20, Math.max(10, w * 0.022), "#1d4e9a", true);
    mapLabel("BIAŁOŁĘKA", 0.62, 0.08, Math.max(9, w * 0.02), "rgba(90,60,30,0.55)", true);
    mapLabel("ŻOLIBORZ", 0.18, 0.18, Math.max(9, w * 0.02), "rgba(90,60,30,0.55)", true);
    mapLabel("WOLA", 0.14, 0.40, Math.max(9, w * 0.02), "rgba(90,60,30,0.5)", true);
    mapLabel("ŚRÓDMIEŚCIE", 0.22, 0.52, Math.max(9, w * 0.018), "rgba(90,60,30,0.5)", true);
    mapLabel("PRAGA", 0.86, 0.42, Math.max(9, w * 0.02), "rgba(90,60,30,0.55)", true);
    mapLabel("MOKOTÓW", 0.22, 0.73, Math.max(9, w * 0.018), "rgba(90,60,30,0.5)", true);
    mapLabel("URSYNÓW", 0.46, 0.86, Math.max(9, w * 0.02), "rgba(90,60,30,0.55)", true);
    mapLabel("WILANÓW", 0.48, 0.95, Math.max(8, w * 0.016), "rgba(90,60,30,0.45)", true);
    mapCtx.fillStyle = "rgba(255,255,255,0.55)";
    for (i = 0; i < 5; i++) {
      var px = (0.08 + hash(i + 3) * 0.12) * w;
      var py = (0.80 + hash(i + 9) * 0.12) * h;
      mapCtx.beginPath();
      mapCtx.ellipse(px, py, 3.2, 2.2, 0.4, 0, 6.3);
      mapCtx.fill();
      mapCtx.beginPath();
      mapCtx.arc(px - 4, py - 3, 1.3, 0, 6.3);
      mapCtx.arc(px + 4, py - 3, 1.3, 0, 6.3);
      mapCtx.fill();
    }
    mapCtx.fillStyle = "rgba(40, 40, 40, 0.55)";
    mapCtx.font = '700 ' + Math.max(11, w * 0.024) + 'px Oswald, sans-serif';
    mapCtx.textAlign = "left";
    mapCtx.fillText("N", 12, 18);
    mapCtx.strokeStyle = "rgba(40,40,40,0.55)";
    mapCtx.lineWidth = 1.5;
    mapCtx.beginPath();
    mapCtx.moveTo(16, 22); mapCtx.lineTo(16, 36);
    mapCtx.moveTo(16, 22); mapCtx.lineTo(12, 28);
    mapCtx.moveTo(16, 22); mapCtx.lineTo(20, 28);
    mapCtx.stroke();
    if (route) {
      var ax = route.a.x / 100 * w, ay = route.a.y / 100 * h;
      var bx = route.b.x / 100 * w, by = route.b.y / 100 * h;
      var dx = bx - ax, dy = by - ay, len = hypot(dx, dy) || 1;
      var ox = -dy / len * Math.min(28, len * 0.08);
      var oy = dx / len * Math.min(28, len * 0.08);
      mapCtx.save();
      mapCtx.lineCap = "round";
      mapCtx.lineJoin = "round";
      mapCtx.setLineDash([12, 9]);
      mapCtx.lineDashOffset = -dashOff;
      mapCtx.beginPath();
      mapCtx.moveTo(ax, ay);
      mapCtx.quadraticCurveTo((ax + bx) / 2 + ox, (ay + by) / 2 + oy, bx, by);
      mapCtx.strokeStyle = "rgba(255,255,255,0.95)";
      mapCtx.lineWidth = 8;
      mapCtx.stroke();
      mapCtx.strokeStyle = route.hot ? "#c2410c" : "#d23b2e";
      mapCtx.lineWidth = 4;
      mapCtx.stroke();
      mapCtx.restore();
    }
  }

  var endHideToken = 0;
  function revealEnd() {
    endHideToken++;
    endOv.hidden = false;
    endOv.scrollTop = 0;
    if (reduceMotion) { endOv.classList.add("in"); return; }
    endOv.classList.remove("in");
    requestAnimationFrame(function () { requestAnimationFrame(function () { endOv.classList.add("in"); }); });
  }
  function hideEnd() {
    endOv.classList.remove("in");
    if (reduceMotion) { endOv.hidden = true; return; }
    var token = ++endHideToken;
    setTimeout(function () { if (token === endHideToken) endOv.hidden = true; }, 280);
  }
  function enterPlay() {
    cv.hidden = false;
    if (reduceMotion) {
      mapScreen.hidden = true;
      mapScreen.classList.remove("away");
      cv.classList.add("in");
      return;
    }
    if (!mapScreen.hidden) {
      mapScreen.classList.add("away");
      setTimeout(function () { mapScreen.hidden = true; mapScreen.classList.remove("away"); }, 300);
    }
    requestAnimationFrame(function () { cv.classList.add("in"); });
  }
  function enterMap() {
    mapScreen.hidden = false;
    if (reduceMotion) {
      mapScreen.classList.remove("away");
      cv.classList.remove("in");
      cv.hidden = true;
      return;
    }
    mapScreen.classList.add("away");
    requestAnimationFrame(function () { mapScreen.classList.remove("away"); });
    cv.classList.remove("in");
    setTimeout(function () { if (screen === "map") cv.hidden = true; }, 280);
  }
  function showMap() {
    shotHold = false;
    screen = "map";
    hud.hidden = true;
    hideEnd();
    enterMap();
    stick.hidden = true;
    rollBtn.hidden = true;
    floatHint.hidden = true;
    sizeMap();
    refreshRoute();
  }
  function wantsStick() {
    var coarse = false;
    try { coarse = window.matchMedia("(pointer: coarse)").matches; } catch (e) { coarse = false; }
    return coarse || window.innerWidth < 860;
  }

  /* ---------- route geometry ---------- */
  function themeFor(p) {
    if (!p) return "ursynow";
    if (p.id === "stoklosy" || p.id === "bialoleka") return "ursynow";
    if (p.id === "kabacki") return "forest";
    if (p.id === "pkin" || p.id === "centralny") return "srodmiescie";
    if (p.id === "stare") return "oldtown";
    if (p.id === "bulwary" || p.id === "stadion") return "river";
    if (p.id === "lazienki" || p.id === "skaryszewski") return "park";
    return "ursynow";
  }
  function themeAt(y) {
    if (!route) return "ursynow";
    var A = themeFor(route.a), B = themeFor(route.b);
    if (A === B) return A;
    return (y / Math.max(1, routeLength)) < 0.5 ? A : B;
  }
  function curveOffset(seg, y) {
    if (y <= seg.y0 || y >= seg.y1) return 0;
    var t = (y - seg.y0) / (seg.y1 - seg.y0);
    var s = smoothstep(t);
    if (seg.shape === "s") return Math.sin(s * Math.PI * 2) * seg.amp;
    return Math.sin(s * Math.PI) * seg.amp;
  }
  function roadCenterX(y) {
    var x = 0;
    if (!segs) return 0;
    for (var i = 0; i < segs.length; i++) {
      if (segs[i].type === "curve") x += curveOffset(segs[i], y);
    }
    return x;
  }
  function rondoAt(y) {
    if (!segs) return null;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type === "roundabout" && Math.abs(y - s.cy) < RONDO_H * 0.5) return s;
    }
    return null;
  }
  function crossAt(y, pad) {
    if (!segs) return null;
    var p = pad == null ? CROSS_HALF : pad;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type === "intersection" && Math.abs(y - s.crossY) < p) return s;
    }
    return null;
  }
  function featureNear(y, pad) {
    return !!(rondoAt(y) || crossAt(y, pad));
  }
  function surfaceAt(y) {
    var th = themeAt(y);
    if (th === "forest") return "dirt";
    if (th === "oldtown") return "cobble";
    if (th === "park") return "gravel";
    return "asphalt";
  }
  function roadHalfAt(y) {
    var s = surfaceAt(y);
    if (s === "dirt") return ROAD_HALF * 0.62;
    if (s === "gravel") return ROAD_HALF * 0.78;
    return ROAD_HALF;
  }

  function buildSegments(rng, length) {
    segs = [];
    islands = [];
    var y = 420;
    var pattern = ["bend", "intersection", "s", "roundabout"];
    var pi = 0;
    var guard = 0;
    while (y < length - 780 && guard < 16) {
      guard++;
      var kind = pattern[pi % pattern.length];
      pi++;
      if (kind === "bend" || kind === "s") {
        var len = (kind === "s" ? 860 : 720) + rng() * 180;
        if (y + len > length - 760) len = length - 760 - y;
        if (len < 420) break;
        var amp = (96 + rng() * 38) * (rng() < 0.5 ? -1 : 1);
        segs.push({ type: "curve", shape: kind, y0: y, y1: y + len, amp: amp });
        y += len;
      } else if (kind === "intersection") {
        var ilen = 500;
        if (y + ilen > length - 740) break;
        segs.push({
          type: "intersection",
          y0: y,
          y1: y + ilen,
          crossY: y + ilen * 0.52,
          vehicle: "tram",
          dir: rng() < 0.5 ? -1 : 1
        });
        y += ilen;
      } else {
        var rlen = 560;
        if (y + rlen > length - 740) break;
        var cy = y + rlen * 0.5;
        var seg = { type: "roundabout", y0: y, y1: y + rlen, cy: cy, rx: 66, ry: 36 };
        segs.push(seg);
        y += rlen;
      }
    }
    var trams = 0, buses = 0, crosses = [];
    for (var i = 0; i < segs.length; i++) if (segs[i].type === "intersection") crosses.push(segs[i]);
    for (i = 0; i < crosses.length; i++) {
      var th = themeAt(crosses[i].crossY);
      if (th === "ursynow" || (i % 2 === 1 && th !== "srodmiescie" && th !== "oldtown")) crosses[i].vehicle = "bus";
      else crosses[i].vehicle = "tram";
      if (crosses[i].vehicle === "tram") trams++; else buses++;
    }
    if (crosses.length && !trams) crosses[0].vehicle = "tram";
    if (crosses.length > 1 && !buses) crosses[1].vehicle = "bus";
    else if (crosses.length === 1 && crosses[0].vehicle !== "bus") {
      /* keep the single crossing as a tram; a bus still appears parked in Ursynów scenery when that theme is on the route */
    }
    for (i = 0; i < segs.length; i++) {
      if (segs[i].type === "roundabout") {
        islands.push({ x: 0, y: segs[i].cy, rx: segs[i].rx, ry: segs[i].ry });
      }
    }
  }

  function halfWOf(img, h) { return h * (ASPECT[img] || 1) * 0.5; }
  function footOut(img, y, side, h) {
    // Inner edge of the sprite sits on the outer sidewalk, closer than v2's off-screen push.
    return roadCenterX(y) + side * (HALF - 46 + halfWOf(img, h));
  }
  function addDeco(img, x, y, h, solid) {
    var box = solid ? SOLID_BOX[img] : null;
    props.push({
      kind: solid ? "solid" : "deco",
      img: img,
      x: x,
      y: y,
      h: h,
      solid: !!solid,
      hw: box ? box.hw : 0,
      hh: box ? box.hh : 0
    });
  }
  function addObstacle(img, x, y) {
    var h = img === "warsaw_bench" ? 52 : img === "warsaw_barrier" ? 64 : img === "warsaw_bin" ? 44 : img === "warsaw_shelter" ? 78 : 70;
    addDeco(img, x, y, h, true);
  }

  function placeScenery(rng) {
    props = [];
    vehicles = [];
    walkers = [];
    encounters = [];
    var y = 48;
    var slot = 0;
    var signature = {};
    var forageN = 0;
    var warnN = 0;
    while (y < routeLength - 480) {
      if (!featureNear(y, 108)) {
        var th = themeAt(y);
        var imgL = pickBuilding(th, rng, slot, signature, y);
        var imgR = pickBuilding(th, rng, slot + 3, signature, y + 17);
        if (imgR === imgL && (imgL === "warsaw_pkin" || imgL === "warsaw_stadion" || imgL === "warsaw_lazienki")) {
          imgR = imgL === "warsaw_pkin" ? "warsaw_skyscraper" : imgL === "warsaw_stadion" ? "warsaw_bulwary" : "warsaw_pines";
        }
        var hL = buildingH(imgL), hR = buildingH(imgR);
        addDeco(imgL, footOut(imgL, y, -1, hL), y, hL, false);
        addDeco(imgR, footOut(imgR, y + 30, 1, hR), y + 34, hR, false);
        var lampChance = th === "forest" ? 0.4 : th === "park" ? 0.68 : 0.94;
        if (rng() < lampChance) {
          var lampSide = rng() < 0.5 ? -1 : 1;
          addDeco("warsaw_lamp", roadCenterX(y + 22) + lampSide * (ROAD_HALF + CURB + 4), y + 22, 112, false);
        }
        if ((th === "forest" || th === "park") && rng() < 0.8) {
          var treeSide = slot % 2 === 0 ? -1 : 1;
          addDeco("warsaw_pines", roadCenterX(y + 12) + treeSide * (HALF + 108), y + 10, th === "forest" ? 158 : 124, false);
        }
        if (th === "ursynow" && rng() < 0.28) {
          var busSide = slot % 2 === 0 ? -1 : 1;
          addDeco("warsaw_bus", roadCenterX(y + 20) + busSide * (ROAD_HALF - 10), y + 16, 78, true);
          addObstacle("warsaw_shelter", roadCenterX(y + 20) + busSide * (ROAD_HALF + CURB + 22), y + 26);
        }
        if (rng() < 0.7) {
          var obsSide = rng() < 0.5 ? -1 : 1;
          var obsY = y + 70;
          if (!featureNear(obsY, 72)) {
            var choices = ["warsaw_bench", "warsaw_barrier", "warsaw_bin", "warsaw_shelter"];
            if (th === "forest" || th === "park") choices = ["warsaw_bench", "warsaw_bin", "warsaw_barrier", "warsaw_bench"];
            var obs = choices[(rng() * choices.length) | 0];
            var ox = roadCenterX(obsY) + obsSide * (ROAD_HALF + CURB + 12 + rng() * 18);
            addObstacle(obs, ox, obsY);
            if (obs === "warsaw_bin" && forageN < 4 && rng() < 0.72) {
              var fk = rng() < 0.62 ? "sow" : "piglet";
              var forager = makeBoar(fk, ox + obsSide * 14, obsY - 6, ox + obsSide * 14, obsY - 6, {
                state: "forage", quiet: true, pig: forageN
              });
              forager.forageX = ox + obsSide * 16;
              forager.forageY = obsY - 2;
              forager.face = -obsSide;
              forager.noLine = true;
              boars.push(forager);
              forageN++;
            }
          }
        }
        if (warnN < 6 && rng() < 0.38 && !featureNear(y + 46, 64)) {
          var ws = rng() < 0.5 ? -1 : 1;
          var wy = y + 46;
          props.push({
            kind: "warn",
            text: "Cześć!",
            x: roadCenterX(wy) + ws * (ROAD_HALF + CURB + 18),
            y: wy,
            h: 62,
            solid: false
          });
          warnN++;
        }
      }
      y += 112 + rng() * 36;
      slot += 2;
    }
    placeZoneSigns();
    placeStreetFurniture(rng);
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type === "intersection") {
        var c = roadCenterX(s.crossY);
        var corners = [
          [c - ROAD_HALF - 6, s.crossY + CROSS_HALF + 8],
          [c + ROAD_HALF + 6, s.crossY + CROSS_HALF + 8],
          [c - ROAD_HALF - 6, s.crossY - CROSS_HALF - 8],
          [c + ROAD_HALF + 6, s.crossY - CROSS_HALF - 8]
        ];
        for (var k = 0; k < corners.length; k++) {
          props.push({ kind: "signal", x: corners[k][0], y: corners[k][1], h: 70, solid: false, crossY: s.crossY });
        }
        vehicles.push({
          kind: s.vehicle,
          img: s.vehicle === "tram" ? "warsaw_tram" : "warsaw_bus",
          y: s.crossY,
          x: c + s.dir * 560,
          dir: -s.dir,
          speed: s.vehicle === "tram" ? 168 : 132,
          h: s.vehicle === "tram" ? 82 : 96,
          wait: 0.8 + rng() * 1.4,
          phase: "wait",
          warned: false,
          hw: s.vehicle === "tram" ? 52 : 64,
          hh: 18
        });
        encounters.push({ y: s.crossY, kind: "cross", crossY: s.crossY, fired: false });
      } else if (s.type === "roundabout") {
        encounters.push({ y: s.cy, kind: "orbit", seg: s, fired: false });
      }
    }
    var packs = 2 + ((routeLength / 4000) | 0);
    for (i = 0; i < packs; i++) {
      var wy = 900 + (i + 0.35) * (routeLength - 1400) / packs;
      walkers.push({ y: wy, x: roadCenterX(wy) - HALF - 20, dir: 1, h: SOW_H * 1.2, speed: 28 + rng() * 16 });
    }
    placeDestination();
  }

  function pickBuilding(th, rng, slot, signature, y) {
    var n = Math.abs(slot);
    if (th === "srodmiescie") {
      if (!signature.pkin) { signature.pkin = true; return "warsaw_pkin"; }
      var d = ["warsaw_skyscraper", "warsaw_block_2", "warsaw_pkin", "warsaw_block_1", "warsaw_skyscraper", "warsaw_block_3"];
      return d[n % d.length];
    }
    if (th === "river") {
      if (!signature.stadion) { signature.stadion = true; return "warsaw_stadion"; }
      return n % 2 === 0 ? "warsaw_bulwary" : "warsaw_stadion";
    }
    if (th === "park") {
      if (!signature.lazienki) { signature.lazienki = true; return "warsaw_lazienki"; }
      return n % 2 === 0 ? "warsaw_lazienki" : "warsaw_pines";
    }
    if (th === "ursynow") {
      var u = ["warsaw_block_1", "warsaw_block_2", "warsaw_block_3", "warsaw_stairs_arch", "warsaw_block_2", "warsaw_block_1"];
      return u[n % u.length];
    }
    if (th === "forest") return n % 4 === 3 ? "warsaw_bench" : "warsaw_pines";
    if (th === "oldtown") {
      var o = ["warsaw_oldtown_1", "warsaw_oldtown_2", "warsaw_oldtown_3", "warsaw_oldtown_2"];
      return o[n % o.length];
    }
    return rng() < 0.5 ? "warsaw_pines" : "warsaw_lazienki";
  }
  function buildingH(img) {
    if (img === "warsaw_pkin") return 292;
    if (img === "warsaw_skyscraper") return 258;
    if (img === "warsaw_stadion") return 154;
    if (img === "warsaw_lazienki") return 210;
    if (img === "warsaw_bulwary") return 136;
    if (img === "warsaw_pines") return 164;
    if (img === "warsaw_stairs_arch") return 150;
    if (img === "warsaw_lamp") return 116;
    if (img === "warsaw_bench") return 52;
    if (img === "warsaw_block_1") return 186;
    if (img === "warsaw_block_2") return 196;
    if (img === "warsaw_block_3") return 204;
    if (img === "warsaw_oldtown_1") return 188;
    if (img === "warsaw_oldtown_2") return 198;
    if (img === "warsaw_oldtown_3") return 206;
    return 172;
  }
  function zoneLabel(y) {
    var th = themeAt(y);
    var t = y / Math.max(1, routeLength);
    var near = route ? (t < 0.5 ? route.a : route.b) : null;
    if (th === "ursynow") return "Ursynów — osiedle";
    if (th === "srodmiescie") return "Śródmieście — okolice PKiN";
    if (th === "oldtown") return "Stare Miasto";
    if (th === "forest") return "Las Kabacki";
    if (th === "park") return near && near.id === "skaryszewski" ? "Park Skaryszewski" : "Łazienki";
    if (th === "river") return near && near.id === "stadion" ? "Stadion Narodowy" : "Bulwary Wiślane";
    return "Warszawa";
  }
  function districtName(y) {
    var th = themeAt(y);
    if (th === "oldtown") return "Stare Miasto";
    if (th === "srodmiescie") return "Śródmieście";
    if (th === "river") return "Praga";
    if (th === "park") {
      var t = y / Math.max(1, routeLength);
      var end = route ? (t < 0.5 ? route.a : route.b) : null;
      return end && end.id === "skaryszewski" ? "Praga-Południe" : "Śródmieście";
    }
    if (th === "forest") return "Ursynów";
    var tU = y / Math.max(1, routeLength);
    var endU = route ? (tU < 0.5 ? route.a : route.b) : null;
    if (endU && endU.id === "bialoleka") return "Białołęka";
    return "Ursynów";
  }
  function streetName(y) {
    var th = themeAt(y);
    var n = Math.floor(hash((y / 90) | 0) * 5);
    var lists = {
      srodmiescie: ["ul. Marszałkowska", "al. Jerozolimskie", "ul. Emilii Plater", "ul. Złota", "al. Jana Pawła II"],
      oldtown: ["ul. Nowy Świat", "Rynek Starego Miasta", "ul. Krakowskie Przedmieście", "ul. Freta", "ul. Świętojańska"],
      river: ["Wybrzeże Kościuszkowskie", "ul. Solec", "ul. Zieleniecka", "ul. Sokola", "al. Poniatowskiego"],
      park: ["al. Ujazdowskie", "ul. Agrykola", "Łazienki Królewskie", "Park Skaryszewski", "ul. Myśliwiecka"],
      forest: ["Las Kabacki", "ul. Jagielska", "Trakt leśny", "ul. Leśna", "dolina Kabacka"]
    };
    if (lists[th]) return lists[th][n % 5];
    var t = y / Math.max(1, routeLength);
    var end = route ? (t < 0.5 ? route.a : route.b) : null;
    if (end && end.id === "bialoleka") {
      return ["ul. Modlińska", "ul. Światowida", "ul. Marywilska", "ul. Ceramiczna", "ul. Ostródzka"][n % 5];
    }
    return ["al. KEN", "ul. Belgradzka", "ul. Płaskowickiej", "ul. Ciszewskiego", "al. Komisji Edukacji Narodowej"][n % 5];
  }
  function placeStreetFurniture(rng) {
    var y = 200;
    var n = 0;
    while (y < routeLength - 420 && n < 10) {
      if (!featureNear(y, 86)) {
        var side = n % 2 === 0 ? -1 : 1;
        props.push({
          kind: "ulica",
          text: streetName(y),
          district: districtName(y),
          x: roadCenterX(y) + side * (ROAD_HALF + CURB + 10),
          y: y,
          h: 54,
          solid: false
        });
        n++;
      }
      y += 480 + rng() * 140;
    }
    var linesTram = ["7", "9", "22", "24"];
    var linesBus = ["180", "523", "131", "E-1"];
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type !== "intersection") continue;
      var sideZ = s.dir > 0 ? 1 : -1;
      props.push({
        kind: "ztm",
        mode: s.vehicle === "tram" ? "tram" : "bus",
        line: s.vehicle === "tram" ? linesTram[i % 4] : linesBus[i % 4],
        x: roadCenterX(s.crossY) + sideZ * (ROAD_HALF + CURB + 20),
        y: s.crossY + CROSS_HALF + 16,
        h: 72,
        solid: false
      });
    }
  }
  function placeZoneSigns() {
    var last = "";
    var y = 250;
    var n = 0;
    while (y < routeLength - 400 && n < 8) {
      var th = themeAt(y);
      if (th !== last && !featureNear(y, 64)) {
        var c = roadCenterX(y);
        props.push({
          kind: "sign",
          text: zoneLabel(y),
          x: c - (ROAD_HALF + 6),
          y: y,
          h: 56,
          solid: false,
          post: true
        });
        last = th;
        n++;
      }
      y += 110;
    }
    if (!n) {
      var c0 = roadCenterX(280);
      props.push({ kind: "sign", text: zoneLabel(280), x: c0 - (ROAD_HALF + 6), y: 280, h: 56, solid: false, post: true });
    }
  }

  function placeDestination() {
    var b = route.b;
    var y = routeLength + 10;
    var c = roadCenterX(Math.min(routeLength, y));
    var id = b.id;
    if (id === "pkin") {
      addDeco("warsaw_pkin", c + 10, y + 70, 250, false);
      addDeco("warsaw_skyscraper", c - 210, y + 20, 190, false);
      addDeco("warsaw_lamp", c + 120, y - 10, 108, false);
    } else if (id === "centralny") {
      addDeco("warsaw_skyscraper", c - 30, y + 60, 230, false);
      addDeco("warsaw_pkin", c + 180, y + 30, 210, false);
      addDeco("warsaw_tram", c - 150, y - 20, 70, false);
      addDeco("warsaw_lamp", c + 70, y - 16, 100, false);
    } else if (id === "stadion") {
      addDeco("warsaw_stadion", c, y + 90, 210, false);
      addDeco("warsaw_bulwary", c - 230, y + 8, 100, false);
    } else if (id === "bulwary") {
      addDeco("warsaw_bulwary", c - 40, y + 20, 130, false);
      addDeco("warsaw_stadion", c + 210, y + 80, 160, false);
    } else if (id === "stare") {
      addDeco("warsaw_oldtown_2", c - 120, y + 24, 170, false);
      addDeco("warsaw_oldtown_1", c + 10, y + 70, 180, false);
      addDeco("warsaw_oldtown_3", c + 140, y + 16, 168, false);
      addDeco("warsaw_lamp", c - 40, y - 8, 100, false);
    } else if (id === "lazienki" || id === "skaryszewski") {
      addDeco("warsaw_lazienki", c + 16, y + 60, 200, false);
      addDeco("warsaw_pines", c - 200, y + 10, 130, false);
      addDeco("warsaw_bench", c + 130, y - 8, 52, false);
    } else if (id === "kabacki") {
      addDeco("warsaw_pines", c - 130, y + 40, 150, false);
      addDeco("warsaw_pines", c + 40, y + 90, 170, false);
      addDeco("warsaw_pines", c + 170, y + 20, 140, false);
      addDeco("warsaw_bench", c - 20, y - 6, 52, false);
    } else if (id === "stoklosy") {
      addDeco("warsaw_stairs_arch", c, y + 50, 160, false);
      addDeco("warsaw_block_1", c - 190, y + 16, 150, false);
      addDeco("warsaw_block_3", c + 180, y + 24, 156, false);
      addDeco("warsaw_shelter", c + 70, y - 8, 84, false);
    } else {
      addDeco("warsaw_block_2", c - 80, y + 40, 160, false);
      addDeco("warsaw_block_1", c + 90, y + 16, 150, false);
    }
    props.push({ kind: "sign", text: b.full, x: c, y: routeLength - 36, h: 40, solid: false });
  }

  /* ---------- run ---------- */
  function startRun() {
    if (!route) return;
    audio();
    if (!shotHold) SFX.start();
    setupRun();
    screen = "play";
    hud.hidden = false;
    endOv.classList.remove("win");
    endOv.classList.remove("lose");
    hideEnd();
    enterPlay();
    resizeGame();
    updatePlayChrome();
    floatHint.hidden = false;
    hintT = 3.4;
    floatHint.textContent = "Chodnik jest Twój — zejdź z przerywanej linii.";
  }

  function setupRun() {
    runToken++;
    shotHold = false;
    var a = route.a, b = route.b;
    level = route.level;
    hotRoute = route.hot;
    duration = route.sec;
    routeLength = SPEED * duration;
    totalMeters = route.km * 1000;
    lives = 3;
    dodged = 0;
    rollCount = 0;
    rollsGot = 0;
    playTime = 0;
    spawnCd = 1.35;
    oinkCd = 0.45;
    feastCd = 0;
    nibbleCd = 0;
    ended = false;
    flash = 0;
    shake = 0;
    boars = [];
    lures = [];
    parts = [];
    floaters = [];
    seedLeaves();
    var rng = mulberry32(hashStr(a.id + ">" + b.id));
    buildSegments(rng, routeLength);
    placeScenery(rng);
    player = {
      x: roadCenterX(80) - 36,
      y: 64,
      r: 12,
      vx: 0,
      vy: 0,
      bob: 0,
      inv: 0,
      face: -1,
      throwT: 0,
      glanceT: 0,
      fast: false,
      slowT: 0,
      hopT: 0,
      stumbleT: 0,
      zoneSaid: {},
      zoneArm: 0.65,
      theme: null
    };
    rolls = [];
    var ry = 460;
    var guard = 0;
    while (ry < routeLength - 420 && guard < 28) {
      guard++;
      var side = rng() < 0.5 ? -1 : 1;
      var rx = roadCenterX(ry) + side * (ROAD_HALF + 18 + rng() * 24);
      if (!blocked(rx, ry, 14)) rolls.push({ x: rx, y: ry, got: false, bob: rng() * 6.28 });
      ry += 1180 + rng() * 380;
    }
    view.camX = roadCenterX(player.y);
    view.camY = player.y;
    $("hudNames").textContent = a.name + " → " + b.name;
    renderHud();
  }

  function blocked(x, y, r) {
    if (hitsIsland(x, y, r)) return true;
    if (!props) return false;
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (!p.solid) continue;
      if (Math.abs(p.y - y) > 80 || Math.abs(p.x - x) > 90) continue;
      if (overlapsBox(x, y, r, p)) return true;
    }
    return false;
  }
  function overlapsBox(x, y, r, p) {
    var nx = clamp(x, p.x - p.hw, p.x + p.hw);
    var ny = clamp(y, p.y - p.hh, p.y + p.hh);
    return hypot(x - nx, y - ny) < r;
  }
  function hitsIsland(x, y, r) {
    if (!islands) return false;
    for (var i = 0; i < islands.length; i++) {
      var isl = islands[i];
      var ex = (x - isl.x) / isl.rx;
      var ey = (y - isl.y) / isl.ry;
      var pad = r / ((isl.rx + isl.ry) * 0.5);
      if (ex * ex + ey * ey < (1 + pad) * (1 + pad)) return isl;
    }
    return null;
  }
  function pushOutIsland(ent, r) {
    var isl = hitsIsland(ent.x, ent.y, r);
    if (!isl) return;
    var ex = (ent.x - isl.x) / isl.rx;
    var ey = (ent.y - isl.y) / isl.ry;
    var d = Math.sqrt(ex * ex + ey * ey) || 0.0001;
    var need = 1 + r / ((isl.rx + isl.ry) * 0.5);
    ex = ex / d * need;
    ey = ey / d * need;
    ent.x = isl.x + ex * isl.rx;
    ent.y = isl.y + ey * isl.ry;
  }
  function containWalker(ent, r) {
    var bL = roadCenterX(ent.y) - HALF + r + 4;
    var bR = roadCenterX(ent.y) + HALF - r - 4;
    if (ent.x < bL) ent.x = bL;
    if (ent.x > bR) ent.x = bR;
    pushOutIsland(ent, r);
    ent.y = clamp(ent.y, 16, routeLength + 8);
  }

  function density() { return (1 + level * 0.28) * (hotRoute ? 1.22 : 1); }
  function maxAlive() { return 8 + level; }
  function activeBoars() {
    var n = 0;
    for (var i = 0; i < boars.length; i++) if (boars[i].state !== "forage") n++;
    return n;
  }

  function boarStats(kind, pack) {
    if (kind === "alpha") return { h: SOW_H * 1.42, r: 22, speed: pack ? 236 : 268, warn: 0.72 };
    if (kind === "sow") return { h: SOW_H * 1.05, r: 16, speed: 220, warn: 0.62 };
    return { h: SOW_H * 0.52, r: 8, speed: pack ? 250 : 460, warn: pack ? 0.5 : 0.28 };
  }
  function makeBoar(kind, x0, y0, x1, y1, opts) {
    opts = opts || {};
    var st = boarStats(kind, !!opts.pack);
    var len = hypot(x1 - x0, y1 - y0) || 1;
    return {
      kind: kind,
      img: kind === "piglet" ? PIG_IMG[(opts.pig || 0) % PIG_IMG.length] : "grok_dzik_bieg",
      h: st.h,
      r: st.r,
      speed: opts.speed || st.speed,
      warn: opts.warn != null ? opts.warn : st.warn,
      x0: x0, y0: y0, x1: x1, y1: y1,
      x: x0, y: y0,
      t: 0,
      len: len,
      state: opts.state || "warn",
      stun: 0,
      pack: !!opts.pack,
      idx: opts.pig || 0,
      face: (x1 - x0) >= 0 ? 1 : -1,
      hitPlayer: false,
      counted: false,
      snorted: !!opts.quiet,
      whooshed: false,
      mode: opts.mode || "line",
      cx: opts.cx || 0,
      cy: opts.cy || 0,
      ang: opts.ang || 0,
      radius: opts.radius || 0,
      omega: opts.omega || 0,
      flat: opts.flat || 0.62
    };
  }
  function lineAcross(y, fromLeft) {
    var c = roadCenterX(y);
    var x0 = c + (fromLeft ? -HALF - 70 : HALF + 70);
    var x1 = c + (fromLeft ? HALF + 80 : -HALF - 80);
    return { x0: x0, y0: y + 8, x1: x1, y1: y - 18 };
  }
  function spawnHerdOn(line, withAlpha, file) {
    var dx = line.x1 - line.x0, dy = line.y1 - line.y0;
    var len = hypot(dx, dy) || 1;
    var ux = dx / len, uy = dy / len;
    var px = -uy, py = ux;
    var n = file ? 4 : 3 + ((Math.random() * 3) | 0);
    var warn = 0.66;
    boars.push(makeBoar("sow", line.x0, line.y0, line.x1, line.y1, { pack: true, warn: warn }));
    for (var i = 0; i < n; i++) {
      var back = file ? 26 + i * 28 : 30 + i * 24;
      var lat = file ? 0 : (i % 2 === 0 ? -1 : 1) * (8 + (i % 3) * 5);
      var ox = -ux * back + px * lat;
      var oy = -uy * back + py * lat;
      boars.push(makeBoar("piglet", line.x0 + ox, line.y0 + oy, line.x1 + ox, line.y1 + oy, {
        pack: true, warn: warn, pig: i, quiet: true
      }));
    }
    if (withAlpha) {
      var ax = px * 36 - ux * 18;
      var ay = py * 36 - uy * 18;
      boars.push(makeBoar("alpha", line.x0 + ax, line.y0 + ay, line.x1 + ax, line.y1 + ay, {
        pack: true, warn: warn, quiet: true
      }));
    }
  }
  function spawnHerd() {
    var y = player.y + 200 + Math.random() * 120;
    if (y > routeLength - 360) return;
    var near = crossAt(y, 160);
    if (near) y = near.crossY;
    spawnHerdOn(lineAcross(y, Math.random() < 0.5), Math.random() < 0.78);
  }
  function spawnAlpha() {
    var y = player.y + 210 + Math.random() * 90;
    if (y > routeLength - 320) return;
    var line = lineAcross(y, Math.random() < 0.5);
    boars.push(makeBoar("alpha", line.x0, line.y0, line.x1, line.y1, {}));
  }
  function spawnPigletDart() {
    var y = player.y + 180 + Math.random() * 80;
    if (y > routeLength - 300) return;
    var line = lineAcross(y, Math.random() < 0.5);
    var n = 2 + ((Math.random() * 2) | 0);
    for (var i = 0; i < n; i++) {
      boars.push(makeBoar("piglet", line.x0 - i * 16, line.y0 + i * 10, line.x1 - i * 16, line.y1 + i * 10, { pig: i, quiet: i > 0 }));
    }
  }
  function spawnOrbit(seg) {
    var cx = roadCenterX(seg.cy);
    var base = Math.random() * 6.28;
    var n = 3 + ((Math.random() * 3) | 0);
    boars.push(makeBoar("sow", cx, seg.cy, cx + 10, seg.cy, {
      mode: "orbit", state: "orbit", cx: cx, cy: seg.cy, ang: base, radius: seg.rx + 48, omega: 0.85, flat: 0.62, quiet: false
    }));
    for (var i = 1; i <= n; i++) {
      boars.push(makeBoar("piglet", cx, seg.cy, cx + 10, seg.cy, {
        mode: "orbit", state: "orbit", cx: cx, cy: seg.cy,
        ang: base - i * 0.46,
        radius: seg.rx + 40 + (i % 2) * 12,
        omega: 1.15,
        flat: 0.62,
        pig: i,
        quiet: true,
        pack: true
      }));
    }
    var x0 = cx + seg.rx + 46;
    var y0 = seg.cy + 86;
    var x1 = cx + seg.rx + 46;
    var y1 = seg.cy - 120;
    boars.push(makeBoar("alpha", x0, y0, x1, y1, { warn: 0.7 }));
  }
  function spawnCrossHerd(crossY) {
    spawnHerdOn(lineAcross(crossY, Math.random() < 0.5), true, true);
    say(roadCenterX(crossY), crossY + 54, pick(["Wataha idzie na pasach — puść gwiazdy przodem!", "Zebra lubi spokojne wejście!"]), 2.1);
  }

  function countBoar(b) {
    if (b.counted) return;
    b.counted = true;
    if (!b.hitPlayer) {
      dodged++;
      popUp(b.x, b.y + 36, "+1");
    }
  }
  function toss() {
    if (screen !== "play" || ended || shotHold) return;
    if (rollCount <= 0) {
      toast("Bułki się skończyły — piekarnia i tak kibicuje");
      rollBtn.classList.remove("shake");
      void rollBtn.offsetWidth;
      rollBtn.classList.add("shake");
      return;
    }
    var iv = inputVec();
    var ix = iv.x, iy = iv.y;
    if (hypot(ix, iy) < 0.2) { ix = 0; iy = 1; }
    rollCount--;
    player.throwT = 0.42;
    if (Math.abs(ix) > 0.2) player.face = ix > 0 ? 1 : -1;
    var tx = clamp(player.x + ix * 196, roadCenterX(player.y) - HALF + 10, roadCenterX(player.y) + HALF - 10);
    var ty = clamp(player.y + iy * 176, player.y - 70, Math.min(routeLength - 20, player.y + 210));
    lures.push({ x: player.x, y: player.y + 8, sx: player.x, sy: player.y + 8, tx: tx, ty: ty, t: 0, life: 3.6, phase: "fly" });
    SFX.toss();
    renderHud();
  }
  function inputVec() {
    var ix = 0, iy = 0;
    if (keys.arrowleft || keys.a) ix -= 1;
    if (keys.arrowright || keys.d) ix += 1;
    if (keys.arrowup || keys.w) iy += 1;
    if (keys.arrowdown || keys.s) iy -= 1;
    ix += pointerVec.x + stickVec.x;
    iy += pointerVec.y + stickVec.y;
    var m = hypot(ix, iy);
    if (m > 1) { ix /= m; iy /= m; }
    return { x: ix, y: iy };
  }
  function burst(x, y, color, n) {
    if (!parts || parts.length > 48) return;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.28, sp = 30 + Math.random() * 80;
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.28, color: color, r: 2 + Math.random() * 2 });
    }
  }
  function starBurst(x, y) {
    if (!parts || parts.length > 40) return;
    for (var i = 0; i < 5; i++) {
      var a = -1.2 + i * 0.55;
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * (40 + i * 8),
        vy: Math.sin(a) * 36 + 20,
        life: 0.48,
        color: i % 2 ? "#ffe36b" : "#fff6e4",
        r: 5,
        star: 1
      });
    }
  }
  function popUp(x, y, text) {
    if (!floaters) floaters = [];
    floaters.push({ text: text, x: x, y: y, life: 0.85, max: 0.85, pop: true });
    while (floaters.length > 4) floaters.shift();
  }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function say(x, y, text, life) {
    if (!floaters) floaters = [];
    for (var i = 0; i < floaters.length; i++) {
      if (floaters[i].text === text && floaters[i].life > 0.35) return;
    }
    var lifeT = life || 1.7;
    floaters.push({ text: text, x: x, y: y, life: lifeT, max: lifeT, bubble: true });
    while (floaters.length > 3) floaters.shift();
  }
  function nearestLure(x, y) {
    var best = null, bd = 230;
    if (!lures) return null;
    for (var i = 0; i < lures.length; i++) {
      var L = lures[i];
      if (L.phase !== "sit" || L.life <= 0) continue;
      var d = hypot(L.x - x, L.y - y);
      if (d < bd) { bd = d; best = L; }
    }
    return best;
  }
  function bonkLine(prop) {
    if (prop && prop.img === "warsaw_bench") return pick(["Ławka zatrzymała szarżę. Chwila oddechu.", "Boing! Ławka jest po twojej stronie."]);
    if (prop && prop.img === "warsaw_barrier") return pick(["Bariera trzyma. Dzik odbija się z hukiem.", "Osłona działa. Można iść dalej."]);
    if (prop && prop.img === "warsaw_bin") return "Kosz przyjął szarżę. Chwila oddechu.";
    if (prop && prop.img === "warsaw_shelter") return "Wiata zatrzymała dzika. Chwila oddechu.";
    return "Osłona trzyma. Chwila oddechu.";
  }
  function bonkBoar(b, x, y, prop) {
    b.state = "stun";
    b.mode = "line";
    b.stun = 1.35;
    b.flash = 0.28;
    b.x = x;
    b.y = y;
    b.noLine = true;
    SFX.bonk();
    burst(x, y, "#ffe36b", 8);
    say(x, y + (b.h || 40) * 0.75, bonkLine(prop), 1.6);
  }
  function alertMother(pig) {
    var best = null, bd = 420;
    for (var i = 0; i < boars.length; i++) {
      var s = boars[i];
      if (s.kind !== "sow" || s === pig || s.state === "stun") continue;
      var d = hypot(s.x - pig.x, s.y - pig.y);
      if (d < bd) { bd = d; best = s; }
    }
    if (!best) {
      var c = roadCenterX(player.y);
      var x0 = player.x < c ? c + HALF + 40 : c - HALF - 40;
      best = makeBoar("sow", x0, player.y + 40, player.x, player.y, { state: "warn", warn: 0.62 });
      best.t = 0;
      best.snorted = false;
      boars.push(best);
      SFX.fuk();
      return;
    }
    best.state = "warn";
    best.warn = Math.max(best.warn || 0, 0.48);
    best.mode = "line";
    best.x0 = best.x;
    best.y0 = best.y;
    best.x1 = player.x;
    best.y1 = player.y;
    best.len = hypot(best.x1 - best.x0, best.y1 - best.y0) || 1;
    best.t = 0;
    best.speed = Math.max(best.speed, 248);
    best.noLine = false;
    best.face = best.x1 >= best.x0 ? 1 : -1;
    best.snorted = false;
    best.whooshed = false;
    SFX.fuk();
  }
  function pigletAlarm(b) {
    if (!b || b.kind !== "piglet" || b.alarmed || ended) return;
    if (b.state === "eat" || b.state === "stun" || b.state === "leave") return;
    var lure = nearestLure(b.x, b.y);
    if (lure && hypot(lure.x - b.x, lure.y - b.y) < 175) {
      b.silenced = true;
      return;
    }
    if (b.silenced) return;
    if (activeBoars() >= maxAlive()) return;
    var d = hypot(player.x - b.x, player.y - b.y);
    if (d > 168 || d < b.r + player.r) return;
    b.alarmed = true;
    SFX.kwik(panForBoar(b));
    say(b.x, b.y + Math.max(28, b.h), "Kwik! Posiłki już biegną.", 1.35);
    alertMother(b);
  }
  function pigletBump(b) {
    if (b.bumped) return;
    b.bumped = true;
    b.state = "scatter";
    b.mode = "line";
    b.noLine = true;
    b.scatterT = 0.92;
    b.scatterDir = player.x <= b.x ? 1 : -1;
    if (Math.random() < 0.22) b.scatterDir *= -1;
    b.face = b.scatterDir;
    SFX.kwik(panForBoar(b));
    SFX.pop();
    burst(b.x, b.y, "#ead8b4", 8);
    burst(player.x, player.y, "#d7c4a4", 5);
    player.slowT = 0.7;
    player.hopT = 0.42;
    player.stumbleT = 0.45;
    player.vx *= 0.12;
    player.vy *= 0.12;
    player.glanceT = Math.max(player.glanceT || 0, 0.38);
    say(b.x, b.y + Math.max(32, b.h), pick(["Kwik! Locha już biegnie z uśmiechem!", "Maleństwo prosi o uwagę!"]), 1.8);
    alertMother(b);
  }
  function touchPlayer(b) {
    if (ended || !player || player.inv > 0) return;
    var dist = hypot(b.x - player.x, b.y - player.y);
    var hitR = b.r + player.r;
    if (b.kind === "piglet") {
      if (dist < hitR + 1.5) pigletBump(b);
      return;
    }
    if (dist < hitR - 0.25) {
      b.hitPlayer = true;
      b.flash = 0.35;
      lastHit = b.kind === "piglet" ? "piglet" : b.kind === "sow" ? "sow" : "alpha";
      SFX.bump(b.kind, panForBoar(b));
      if (b.state === "charge" || b.state === "orbit") b.state = "leave";
      var sepX = b.x - player.x, sepY = b.y - player.y, sepD = hypot(sepX, sepY) || 1;
      b.x += sepX / sepD * 14;
      b.y += sepY / sepD * 8;
      hurtPlayer(b.x, b.y, true);
      return;
    }
    if (b.state === "charge" && !b.nearMiss && dist < hitR + 22) {
      b.nearMiss = true;
      SFX.whoosh();
      player.glanceT = Math.max(player.glanceT || 0, 0.46);
      say(player.x, player.y + 78, pick(["Prawie! Dziki już proszą o autograf.", "O włos — i jaka klasa!"]), 1.4);
    }
  }
  function landmarkLine(id) {
    if (id === "pkin") return "PKiN macha iglicą. Odyniec udaje, że nie patrzy.";
    if (id === "bulwary") return "Bulwary. Wisła płynie, kajzerka też.";
    if (id === "lazienki") return "Łazienki: ławka jest po stronie chodnika.";
    if (id === "stadion") return "Stadion już bije brawo, a mecz jest na chodniku.";
    if (id === "kabacki") return "Las Kabacki. Tu wataha czuje się jak w domu.";
    if (id === "bialoleka") return "Białołęka. Tu dzik zna każdy skrót.";
    if (id === "stare") return "Stare Miasto. Bruk lubi spokojny krok.";
    return "";
  }
  function quipZone(th) {
    if (!player.zoneSaid) player.zoneSaid = {};
    if (player.zoneSaid[th]) return;
    player.zoneSaid[th] = true;
    var id = "";
    if (route) {
      var startTh = themeFor(route.a);
      id = th === startTh ? route.a.id : route.b.id;
      if (themeFor(placeById(id)) !== th) id = th === themeFor(route.b) ? route.b.id : route.a.id;
    }
    var line = landmarkLine(id);
    if (!line && th === "ursynow") line = "Ursynów wita swoje gwiazdy — i Ciebie.";
    if (!line && th === "park") line = "Park szepcze: ławka jest po twojej stronie.";
    if (!line && th === "river") line = "Nad wodą tramwaj jedzie dalej, a chodnik czeka.";
    if (!line && th === "srodmiescie") line = "Śródmieście. Iglica patrzy, odyniec udaje, że nie.";
    if (line) say(player.x, player.y + 86, line, 2.15);
  }
  function hurtPlayer(fromX, fromY, quiet) {
    lives--;
    if (lastHit === "alpha" || lastHit === "sow") {
      say(player.x, player.y + 78, pick(["Odyniec nie negocjuje.", "Za blisko szarży — i klasa zostaje."]), 1.5);
    } else if (lastHit === "tram") {
      say(player.x, player.y + 78, "Tramwaj ma pierwszeństwo.", 1.5);
    } else if (lastHit === "bus") {
      say(player.x, player.y + 78, "Autobus zamknął temat na skrzyżowaniu.", 1.5);
    }
    player.inv = 1.45;
    player.glanceT = 0.55;
    flash = 0.22;
    shake = reduceMotion ? 0 : 6;
    if (!reduceMotion) starBurst(player.x, player.y + 36);
    if (!quiet) SFX.hit();
    var kx = player.x - fromX, ky = player.y - fromY, kd = hypot(kx, ky) || 1;
    var px = player.x + kx / kd * 34, py = player.y + ky / kd * 22;
    if (!blocked(px, player.y, player.r)) player.x = px;
    if (!blocked(player.x, py, player.r)) player.y = py;
    containWalker(player, player.r);
    if (lives <= 0) finish(false);
  }

  function update(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.classList.remove("show");
    }
    if (screen !== "play" || shotHold) return;
    var iv = inputVec();
    var acc = 1 - Math.exp(-14 * dt);
    if (player.slowT > 0) player.slowT -= dt;
    if (player.hopT > 0) player.hopT -= dt;
    if (player.stumbleT > 0) {
      player.stumbleT -= dt;
      if (Math.random() < dt * 18) burst(player.x + (Math.random() * 10 - 5), player.y, "#e4d2b0", 1);
    }
    var speedCap = player.slowT > 0 ? SPEED * 0.36 : SPEED;
    player.vx += (iv.x * speedCap - player.vx) * acc;
    player.vy += (iv.y * speedCap - player.vy) * acc;
    var nx = player.x + player.vx * dt;
    var ny = player.y + player.vy * dt;
    if (!blocked(nx, player.y, player.r)) player.x = nx;
    if (!blocked(player.x, ny, player.r)) player.y = ny;
    containWalker(player, player.r);
    var onRoad = Math.abs(player.x - roadCenterX(player.y)) < roadHalfAt(player.y) - 4 && !rondoAt(player.y);
    if (onRoad && surfaceAt(player.y) === "asphalt") {
      if (player.slowT < 0.18) player.slowT = 0.22;
      if (!player.roadHint) {
        player.roadHint = true;
        floatHint.textContent = "Przerywana linia: zejście na jezdnię spowalnia i wpuszcza ruch.";
        floatHint.hidden = false;
        hintT = 2.2;
      }
    } else if (!onRoad) player.roadHint = false;
    var spd = hypot(player.vx, player.vy);
    if (spd > 24) player.bob += dt * (spd > 140 ? 14 : 10);
    if (spd > 18) player.face = player.vx >= 0 ? 1 : -1;
    player.fast = spd > 120;
    if (player.inv > 0) player.inv -= dt;
    if (player.throwT > 0) player.throwT -= dt;
    if (player.glanceT > 0) player.glanceT -= dt;
    playTime += dt;
    if (hintT > 0) {
      hintT -= dt;
      if (hintT <= 0) floatHint.hidden = true;
    }
    if (flash > 0) flash -= dt;
    if (shake > 0) shake -= dt * 28;
    view.camY = player.y;
    var wantX = roadCenterX(player.y);
    view.camX += (wantX - view.camX) * Math.min(1, dt * 3.2);
    var thNow = themeAt(player.y);
    if (player.theme == null) player.theme = thNow;
    if (thNow !== player.theme) {
      player.theme = thNow;
      quipZone(thNow);
    } else if (player.zoneArm > 0) {
      player.zoneArm -= dt;
      if (player.zoneArm <= 0) quipZone(thNow);
    }
    var rd = rondoAt(player.y);
    if (rd && !rd.quip) {
      rd.quip = true;
      say(player.x, player.y + 76, "Na rondzie w prawo, z uśmiechem i klasą", 2.15);
    }

    for (var i = rolls.length - 1; i >= 0; i--) {
      var roll = rolls[i];
      if (roll.got) continue;
      roll.bob += dt * 3;
      if (hypot(roll.x - player.x, roll.y - player.y) < player.r + 16) {
        roll.got = true;
        rollCount++;
        rollsGot++;
        SFX.pickup();
        burst(roll.x, roll.y, "#f0b429", 6);
        popUp(roll.x, roll.y + 24, "+1");
      }
    }
    for (i = lures.length - 1; i >= 0; i--) {
      var L = lures[i];
      if (L.phase === "fly") {
        L.t += dt / 0.28;
        var u = clamp(L.t, 0, 1);
        L.x = lerp(L.sx, L.tx, u);
        L.y = lerp(L.sy, L.ty, u);
        if (!reduceMotion && parts && parts.length < 40 && Math.random() < dt * 20) {
          parts.push({
            x: L.x, y: L.y,
            vx: (Math.random() - 0.5) * 36,
            vy: -16 - Math.random() * 24,
            life: 0.38,
            color: Math.random() < 0.5 ? "#f0c56a" : "#e7b15a",
            r: 1.5,
            crumb: 1
          });
        }
        if (u >= 1) L.phase = "sit";
      } else {
        L.life -= dt;
        if (L.life <= 0) lures.splice(i, 1);
      }
    }
    for (i = encounters.length - 1; i >= 0; i--) {
      var enc = encounters[i];
      if (enc.fired) continue;
      if (player.y > enc.y - 280 && player.y < enc.y + 30) {
        enc.fired = true;
        if (activeBoars() <= maxAlive() - 3) {
          if (enc.kind === "orbit") spawnOrbit(enc.seg);
          else spawnCrossHerd(enc.crossY);
        }
      }
    }

    spawnCd -= dt;
    var gap = 3.6 / density();
    if (spawnCd <= 0 && player.y < routeLength - 900 && activeBoars() < maxAlive() - 2) {
      var rollK = Math.random();
      if (rollK < 0.62) spawnHerd();
      else if (rollK < 0.84) spawnAlpha();
      else spawnPigletDart();
      spawnCd = gap * (0.8 + Math.random() * 0.4);
    }

    for (i = boars.length - 1; i >= 0; i--) {
      var b = boars[i];
      if (b.flash > 0) b.flash -= dt;
      var prevX = b.x;
      if (b.state === "warn") {
        b.warn -= dt;
        if (!b.snorted) {
          b.snorted = true;
          if (b.kind === "alpha") SFX.snortBig();
          else if (b.kind === "sow") SFX.snort();
        }
        if (b.kind === "alpha" && Math.random() < dt * 8) burst(b.x - b.face * 16, b.y, "#d9c7a4", 1);
        if (b.warn <= 0) {
          b.state = "charge";
          if (!b.chargeSnd && (b.kind === "alpha" || b.kind === "sow")) {
            b.chargeSnd = true;
            if (b.kind === "alpha") SFX.snortBig(); else SFX.snort();
          }
          if (!b.whooshed && (b.kind === "alpha" || b.kind === "sow")) { b.whooshed = true; SFX.whoosh(); }
        }
      } else if (b.state === "charge") {
        var step = b.speed * dt / b.len;
        var nt = b.t + step;
        var bx = b.x0 + (b.x1 - b.x0) * nt;
        var by = b.y0 + (b.y1 - b.y0) * nt;
        if (b.kind === "piglet") bx += Math.sin(playTime * 9 + b.idx * 1.7) * (b.pack ? 7 : 12);
        var struck = hitsProp(bx, by, b.r * 0.85);
        if (struck || (b.mode === "line" && hitsIsland(bx, by, b.r * 0.7))) {
          bonkBoar(b, bx, by, struck || null);
        } else {
          b.t = nt; b.x = bx; b.y = by;
          if (b.t >= 1) b.state = "leave";
        }
      } else if (b.state === "orbit") {
        b.ang += b.omega * dt;
        b.x = b.cx + Math.cos(b.ang) * b.radius;
        b.y = b.cy + Math.sin(b.ang) * b.radius * b.flat;
        var struckO = hitsProp(b.x, b.y, b.r * 0.8);
        if (struckO) bonkBoar(b, b.x, b.y, struckO);
        else if (player.y > b.cy + 240) b.state = "leave";
      } else if (b.state === "scatter") {
        b.scatterT = (b.scatterT || 0) - dt;
        b.x += (b.scatterDir || 1) * 188 * dt;
        b.y += Math.sin(playTime * 20 + b.idx) * 40 * dt;
        if (b.scatterT <= 0 || hitsProp(b.x, b.y, b.r * 0.75)) b.state = "leave";
      } else if (b.state === "forage") {
        var fx = b.forageX != null ? b.forageX : b.x;
        var fy = b.forageY != null ? b.forageY : b.y;
        b.x = fx + Math.sin(playTime * 2.3 + b.idx) * 6;
        b.y = fy + Math.sin(playTime * 3.4 + b.idx) * 1.4;
        var pd = hypot(player.x - b.x, player.y - b.y);
        var touchR = b.r + player.r + 2;
        if (pd >= touchR && pd < 108 && !b.startled) {
          b.startled = true;
          burst(b.x, b.y + 4, "#d9c7a4", 6);
          if (b.kind === "piglet") {
            SFX.kwik(panForBoar(b));
            SFX.pop();
            b.state = "scatter";
            b.bumped = true;
            b.scatterT = 0.8;
            b.scatterDir = player.x <= b.x ? 1 : -1;
            b.face = b.scatterDir;
            b.noLine = true;
            say(b.x, b.y + 36, "Kwik! Jaka radość!", 1.05);
          } else {
            SFX.snort();
            b.state = "leave";
            b.face = b.x >= player.x ? 1 : -1;
          }
        }
      } else if (b.state === "stun") {
        b.stun -= dt;
        if (b.stun <= 0) b.state = "leave";
      } else if (b.state === "lure" || b.state === "eat") {
        var target = b.lureRef && b.lureRef.phase === "sit" && b.lureRef.life > 0 ? b.lureRef : nearestLure(b.x, b.y);
        if (!target) b.state = "leave";
        else {
          b.lureRef = target;
          var ldx = target.x - b.x, ldy = target.y - b.y, ld = hypot(ldx, ldy) || 1;
          if (ld > b.r + 8) {
            var pull = (b.kind === "piglet" ? 255 : b.kind === "alpha" ? 205 : 180) * dt;
            var nxL = b.x + ldx / ld * pull;
            var nyL = b.y + ldy / ld * pull;
            var into = hitsProp(nxL, nyL, b.r * 0.8);
            if (into) bonkBoar(b, nxL, nyL, into);
            else {
              b.x = nxL;
              b.y = nyL;
              b.state = "lure";
            }
          } else {
            b.state = "eat";
            if (!b.munchSaid) {
              b.munchSaid = true;
              if (feastCd <= 0) {
                SFX.feast(b.kind, panForBoar(b));
                feastCd = 0.62;
              } else SFX.crunch();
              burst(b.x + 4, b.y + 2, "#f0d39a", 6);
              if (!target.announced) {
                target.announced = true;
                say(b.x, b.y + b.h * 0.85, pick(["Kajzerka z piekarni — hit sezonu!", "Przerwa na drugie śniadanie, z apetytem"]), 1.9);
              }
            } else if (nibbleCd <= 0) {
              nibbleCd = 0.2 + Math.random() * 0.14;
              SFX.nibble();
            }
            if (Math.random() < dt * 9) burst(b.x + (Math.random() * 12 - 6), b.y + 2, Math.random() < 0.5 ? "#f3e2b0" : "#e0a85a", 1);
          }
        }
      } else if (b.state === "leave") {
        var side = b.x < roadCenterX(b.y) ? -1 : 1;
        b.x += side * 150 * dt;
        b.y -= 24 * dt;
        if (Math.abs(b.x - roadCenterX(b.y)) > HALF + 80 || b.y < player.y - 520) {
          countBoar(b);
          boars.splice(i, 1);
          continue;
        }
      }
      if (b.state !== "forage" && Math.abs(b.x - prevX) > 0.15) b.face = b.x >= prevX ? 1 : -1;
      var lureNear = nearestLure(b.x, b.y);
      if (lureNear && b.state !== "eat" && hypot(b.x - lureNear.x, b.y - lureNear.y) < 230) {
        b.state = "lure";
        b.mode = "line";
        b.lureRef = lureNear;
        b.noLine = true;
      }
      if (!ended) pigletAlarm(b);
      if (!ended) touchPlayer(b);
      if (ended) return;
    }

    for (i = vehicles.length - 1; i >= 0; i--) updateVehicle(vehicles[i], dt);
    for (i = walkers.length - 1; i >= 0; i--) {
      var w = walkers[i];
      w.x += w.dir * w.speed * dt;
      var c = roadCenterX(w.y);
      if (w.dir > 0 && w.x > c + HALF + 30) w.dir = -1;
      if (w.dir < 0 && w.x < c - HALF - 30) w.dir = 1;
      if (!ended && player.inv <= 0 && hypot(w.x - player.x, w.y - player.y) < 32 + player.r) {
        var wx = w.x;
        w.x += w.x >= player.x ? 20 : -20;
        lastHit = "road";
        hurtPlayer(wx, w.y);
        if (ended) return;
      }
    }
    driftLeaves(dt);
    for (i = parts.length - 1; i >= 0; i--) {
      var pt = parts[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) parts.splice(i, 1);
    }
    for (i = floaters.length - 1; i >= 0; i--) {
      floaters[i].life -= dt;
      floaters[i].y += dt * 18;
      if (floaters[i].life <= 0) floaters.splice(i, 1);
    }
    if (!ended && player.y >= routeLength - 48) finish(true);
    tickAudio(dt);
    renderHud();
  }

  function updateVehicle(v, dt) {
    var c = roadCenterX(v.y);
    if (v.phase === "wait") {
      v.wait -= dt;
      if (v.wait <= 0) { v.phase = "go"; v.warned = false; }
      return;
    }
    var prev = v.x;
    v.x += v.dir * v.speed * dt;
    var dist = (c - v.x) * v.dir;
    if (!v.warned && dist < 340 && dist > 40) {
      v.warned = true;
      if (v.kind === "tram") SFX.tram(); else SFX.horn();
      var fromLeft = v.dir > 0;
      say(c, v.y + 74, (v.kind === "tram" ? "Tramwaj" : "Autobus") + (fromLeft ? " z lewej — przepuść." : " z prawej — przepuść."), 1.7);
    }
    if ((v.dir > 0 && v.x > c + 620) || (v.dir < 0 && v.x < c - 620)) {
      v.dir *= -1;
      v.phase = "wait";
      v.wait = 2.1 + Math.random() * 1.6;
      v.warned = false;
    }
    if (!ended && player.inv <= 0 && Math.abs(player.y - v.y) < v.hh + player.r && Math.abs(player.x - v.x) < v.hw) {
      lastHit = v.kind === "tram" ? "tram" : "bus";
      hurtPlayer(prev, v.y);
    }
  }
  function hitsProp(x, y, r) {
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (!p.solid) continue;
      if (Math.abs(p.y - y) > 70 || Math.abs(p.x - x) > 80) continue;
      if (overlapsBox(x, y, r, p)) return p;
    }
    return null;
  }
  function vehicleWarning(crossY) {
    for (var i = 0; i < vehicles.length; i++) {
      var v = vehicles[i];
      if (Math.abs(v.y - crossY) > 8) continue;
      if (v.phase !== "go") continue;
      var c = roadCenterX(v.y);
      var dist = (c - v.x) * v.dir;
      if (dist < 260 && dist > -40) return v;
    }
    return null;
  }

  function renderHud() {
    if (!player) return;
    var left = totalMeters * (1 - player.y / routeLength);
    $("hudMeters").textContent = fmtM(left);
    var clock = $("hudTime");
    if (clock) clock.textContent = fmtTime(playTime);
    var hearts = "";
    for (var i = 0; i < 3; i++) hearts += i < lives ? "♥" : "♡";
    $("hearts").textContent = hearts;
    $("hearts").setAttribute("aria-label", "Życia: " + lives);
    $("hudDodged").textContent = String(dodged);
    $("hudRolls").textContent = String(rollCount);
    $("rollCount").textContent = String(rollCount);
    var pct = clamp(player.y / routeLength, 0, 1) * 100;
    $("trackFill").style.width = pct.toFixed(1) + "%";
  }
  function updatePlayChrome() {
    var show = screen === "play" && !ended;
    rollBtn.hidden = !show;
    stick.hidden = !(show && wantsStick());
  }
  function traveledM() {
    if (!player) return 0;
    return Math.max(0, Math.round(totalMeters * clamp(player.y / routeLength, 0, 1)));
  }
  function challengeText(won, pct, dist) {
    dist = dist == null ? traveledM() : dist;
    var link = challengeUrl(dist);
    var map = {
      dystans: String(dist),
      start: route.a.name,
      cel: route.b.name,
      unikniete_dziki: String(dodged),
      bulki: String(rollsGot),
      czas: fmtTime(playTime),
      link: link
    };
    var pool;
    if (won) pool = [
      "Trasa {start} → {cel} w „Dzikach w Warszawie” zaliczona ({czas}, 🍞 {bulki}). Kto zrobi to szybciej? {link}"
    ];
    else if (pct >= 0.62 && (lastHit === "alpha" || lastHit === "sow" || lastHit === "piglet")) pool = [
      "Odyniec zatrzymał mnie na {dystans} m ({start} → {cel}) w „Dzikach w Warszawie”. Zobaczysz, czy zajdziesz dalej? {link}"
    ];
    else pool = [
      "Dziki w Warszawie: {dystans} m ({start} → {cel}), 🐗 {unikniete_dziki}, 🍞 {bulki}. Przejdziesz dalej? {link}",
      "Moja trasa {start} → {cel} w „Dzikach w Warszawie”: {dystans} m (czas {czas}). Pobijesz to bez wpadki? {link}"
    ];
    var tpl = pool[(playTime * 10 | 0) % pool.length];
    return tpl.replace(/\{(\w+)\}/g, function (_, k) { return map[k] != null ? map[k] : ""; });
  }
  function challengeUrl(dist) {
    var url = "https://stop60.no/dziki-w-warszawie/?beat=" + dist + "&from=" + encodeURIComponent(route.a.id) + "&to=" + encodeURIComponent(route.b.id);
    if (screen === "win" || (player && player.y >= routeLength - 48)) url += "&bt=" + Math.max(1, Math.round(playTime));
    return url;
  }
  function situational(won, pct) {
    if (rollsGot >= 4) return "Wataha ma już pełne brzuchy – odyniec szuka nowej ofiary.";
    if (!won && pct < 0.22) return "Chodnik warszawski to nie bułka z masłem.";
    if (rollsGot === 0) return "Twardo na nogach, bez przekupstwa pieczywem.";
    return won ? pick(WIN_NOTE) : pick(LOSE_NOTE);
  }
  function finish(won) {
    if (ended) return;
    ended = true;
    screen = won ? "win" : "lose";
    hud.hidden = true;
    floatHint.hidden = true;
    stick.hidden = true;
    rollBtn.hidden = true;
    if (won) { SFX.fanfare(); SFX.winGrunt(); SFX.cheer(); }
    else SFX.defeat();
    var cap = $("endArtCap");
    var a = route.a, b = route.b;
    var pct = clamp(player.y / routeLength, 0, 1);
    var leftM = Math.max(0, Math.round(totalMeters * (1 - pct)));
    var title;
    if (won) title = pick(WIN_TITLE);
    else if (lastHit === "tram" || lastHit === "bus" || lastHit === "road") title = pick(LOSE_TRAFFIC);
    else if (lastHit === "piglet") title = pick(LOSE_PIG);
    else title = pick(LOSE_BOAR);
    if (cap) cap.textContent = a.name + " → " + b.name;
    $("endTitle").textContent = title;
    var doneM = traveledM();
    var elapsed = playTime;
    $("endScore").textContent = String(doneM);
    $("endSub").textContent = won
      ? "Przebyte " + fmtM(doneM) + " m. " + pick(WIN_NOTE)
      : "Przebyte " + fmtM(doneM) + " m. Zostało do mety " + fmtM(leftM) + " m. " + pick(LOSE_NOTE);
    $("endRank").textContent = situational(won, pct);
    var bar = Math.round(pct * 100);
    $("endStats").innerHTML =
      '<span class="stat-wide"><b>Przebyte ' + fmtM(doneM) + " m</b> · " + bar + '% trasy<i style="display:block;height:6px;margin-top:4px;border-radius:99px;background:#eadcc4;overflow:hidden"><b style="display:block;height:100%;width:' + bar + '%;background:#d23b2e"></b></i></span>' +
      "<span>Zostało " + fmtM(leftM) + " m</span>" +
      "<span>🐗 " + dodged + "</span>" +
      "<span>🍞 " + rollsGot + "</span>" +
      "<span>Czas " + fmtTime(elapsed) + "</span>";
    var close = !won && pct >= 0.62;
    againMode = won ? "random" : "replay";
    $("againBtn").textContent = won ? "Losowa trasa" : "Spróbuj jeszcze raz na tej trasie";
    $("mapBtn").textContent = "Zmień start / cel";
    var tip = $("endTip");
    if (tip) tip.textContent = pick(TIPS);
    var share = challengeText(won, pct, doneM);
    endOv.setAttribute("data-s60-share", share);
    endOv.setAttribute("data-s60-url", challengeUrl(traveledM()));
    endOv.classList.toggle("win", won);
    endOv.classList.toggle("lose", !won);
    revealEnd();
    if (window.S60Next && S60Next.show) {
      S60Next.show({ root: endOv, text: share, url: challengeUrl(traveledM()), score: traveledM(), name: "Dziki w Warszawie" });
    }
  }
  function warsawRank() {
    var goal = route.b, start = route.a;
    var via = start.name + " → " + goal.name;
    if (lives === 3 && dodged >= 6) {
      if (goal.kind === "stadium") return via + " — na czas, z klasą";
      if (goal.kind === "palace") return via + " — iglica bije brawo";
      if (goal.kind === "station") return via + " — pociąg może poczekać, jest klasa";
      if (goal.kind === "oldtown" || start.kind === "oldtown") return via + " — Stare Miasto bije brawo";
      if (goal.id === "bulwary" || start.id === "bulwary") return via + " — bulwary klaszczą";
      if (goal.id === "kabacki" || start.id === "kabacki") return via + " — Las Kabacki szumi brawo";
      if (goal.id === "stoklosy" || start.id === "stoklosy") return via + " — peron na Stokłosach wita";
      if (goal.id === "bialoleka" || start.id === "bialoleka") return via + " — Białołęka z uśmiechem";
      return via + " — cały chodnik klaszcze";
    }
    if (dodged >= 12) return via + " — wataha prosi o autograf";
    if (rollCount >= 3) return via + " — kajzerkowy urok";
    if (lives === 1) return via + " — ostatnie serce i pełna klasa";
    if (goal.kind === "palace") return via + " — iglica bije brawo";
    if (goal.kind === "stadium") return via + " — przed pierwszym gwizdkiem, z klasą";
    if (goal.kind === "station") return via + " — na pociąg, z uśmiechem";
    if (goal.kind === "park" || goal.kind === "pond") return via + " — alejki biją brawo";
    if (goal.kind === "metro") return via + " — rozkład w małym palcu";
    if (hotRoute) return via + " — tam, gdzie dziki witają gości";
    if (dodged >= 4) return via + " — slalom godny oklasków";
    return via + " — spokojny, piękny krok";
  }
  function loseQuip() {
    var via = route.a.name + " → " + route.b.name;
    var qs = [
      via + " — odyniec był szybszy, a Ty masz klasę",
      via + " — prawie! Dziki już proszą o autograf",
      via + " — wataha bije brawo z chodnika",
      via + " — kajzerka czeka na bis",
      via + " — gwiazdy miasta puszczają oczko"
    ];
    return qs[(playTime * 10 | 0) % qs.length];
  }
  $("againBtn").onclick = function () {
    unlockFromGesture();
    if (againMode === "random") pickRandomPair();
    startRun();
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: "replay-dziki", title: "Druga runda", event: true });
      }
    } catch (e) {}
  };
  if ($("chalBtn")) $("chalBtn").onclick = function () {
    var text = endOv.getAttribute("data-s60-share") || "";
    function copied(ok) { if (ok) toast("Skopiowane. Wklej to znajomemu."); }
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: "challenge-dziki", title: "Rzuc wyzwanie", event: true });
      }
    } catch (e) {}
    if (navigator.share) {
      navigator.share({ title: "Dziki w Warszawie", text: text }).catch(function (err) {
        if (!err || err.name !== "AbortError") {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { copied(true); }, function () {});
        }
      });
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { copied(true); }, function () {});
  };
  $("mapBtn").onclick = function () { showMap(); };

  /* ---------- draw ---------- */
  function resizeGame() {
    var cssW = window.innerWidth, cssH = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var maxPix = 8000000;
    if (cssW * cssH * dpr * dpr > maxPix) dpr = Math.max(1, Math.sqrt(maxPix / (cssW * cssH)));
    cv.width = Math.max(1, Math.round(cssW * dpr));
    cv.height = Math.max(1, Math.round(cssH * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
    view.w = cssW;
    view.h = cssH;
    var narrow = cssW < 760;
    view.scale = Math.min(cssW / (narrow ? 560 : 660), cssH / (narrow ? 700 : 450));
    if (view.scale < 0.52) view.scale = 0.52;
    updatePlayChrome();
  }
  function toScreen(wx, wy) {
    if (para !== 1) wy = view.camY + (wy - view.camY) * para;
    return [
      view.w * 0.5 + (wx - view.camX) * view.scale,
      view.h * 0.58 - (wy - view.camY) * view.scale
    ];
  }
  function viewSpan() {
    var ahead = (view.h * 0.62) / view.scale + 40;
    var behind = (view.h * 0.46) / view.scale + 40;
    return { y0: view.camY - behind, y1: view.camY + ahead };
  }
  function worldRect(x, y, w, h, color) {
    var p = toScreen(x, y + h);
    ctx.fillStyle = color;
    ctx.fillRect(p[0], p[1], w * view.scale, h * view.scale);
  }
  function quad(x0, y0, x1, y1, x2, y2, x3, y3, color) {
    var a = toScreen(x0, y0), b = toScreen(x1, y1), c = toScreen(x2, y2), d = toScreen(x3, y3);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.lineTo(d[0], d[1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function groundColor(th) {
    if (th === "forest") return "#3b7d45";
    if (th === "park") return "#46924e";
    if (th === "oldtown") return "#d4c4a6";
    if (th === "river") return "#d5c8aa";
    return "#d5d0c4";
  }
  function asphaltColor(y) {
    var n = hash((y * 0.37) | 0);
    var surf = surfaceAt(y);
    if (surf === "dirt") return n > 0.5 ? "#8a6a42" : "#7a5c38";
    if (surf === "gravel") return n > 0.5 ? "#b7aa96" : "#a89884";
    if (surf === "cobble") return n > 0.66 ? "#b3a794" : n > 0.33 ? "#a49886" : "#978b7a";
    return n > 0.55 ? "#3e4650" : "#353c44";
  }
  var WARM = "sepia(0.26) saturate(1.16) brightness(1.05)";
  function drawSprite(key, x, y, worldH, flip, lift, sx, sy, rot) {
    var img = IMG[key];
    var sc = toScreen(x, y);
    var up = (lift || 0) * view.scale;
    if (!img || !img.naturalWidth) {
      if (FAILED[key]) {
        var fh = worldH * view.scale, fw = fh * 0.66;
        ctx.fillStyle = "rgba(72, 62, 50, 0.45)";
        ctx.fillRect(sc[0] - fw / 2, sc[1] - fh - up, fw, fh);
      }
      return;
    }
    var dh = worldH * view.scale;
    var dw = dh * (img.naturalWidth / img.naturalHeight);
    ctx.save();
    ctx.translate(sc[0], sc[1] - up);
    if (rot) ctx.rotate(rot);
    ctx.scale((flip ? -1 : 1) * (sx || 1), sy || 1);
    if (key && key.indexOf("warsaw_") === 0) ctx.filter = WARM;
    if (key && (key.indexOf("grok_") === 0 || key.indexOf("boar_") === 0 || key.indexOf("hero_") === 0)) {
      ctx.shadowColor = "rgba(18, 12, 6, 0.55)";
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 3;
    }
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
  }
  function contactShadow(x, y, rx, ry, alpha) {
    var s = toScreen(x, y);
    ctx.save();
    ctx.fillStyle = "rgba(28, 22, 14, " + (alpha == null ? 0.28 : alpha) + ")";
    ctx.beginPath();
    ctx.ellipse(s[0], s[1] + 1, Math.max(2, rx * view.scale), Math.max(1.5, ry * view.scale), 0, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  function drawGame() {
    if (screen === "map" || !player) return;
    var won = screen === "win";
    if (!shotHold) {
      if (won) view.camY = (routeLength + 30) - (view.h * 0.42) / view.scale;
    }
    ctx.save();
    if (shake > 0 && screen === "play") ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    var sp = viewSpan();
    var sky = ctx.createLinearGradient(0, 0, 0, view.h);
    sky.addColorStop(0, "#8eb6d4");
    sky.addColorStop(0.18, "#d5e2cf");
    sky.addColorStop(1, "#c8c2b2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, view.w, view.h);
    drawGround(sp.y0, sp.y1);
    drawSideRoads(sp.y0, sp.y1);
    drawMainRoad(sp.y0, sp.y1);
    drawPavingAndMarks(sp.y0, sp.y1);
    drawGreenery(sp.y0, sp.y1);
    para = reduceMotion ? 1 : 0.84;
    drawDistantSkyline(sp.y0, sp.y1);
    para = reduceMotion ? 1 : 0.93;
    drawBackdrop(sp.y0, sp.y1);
    para = 1;
    drawRondos(sp.y0, sp.y1);
    drawChargeLines();
    drawTrafficAlerts();
    drawZebras(sp.y0, sp.y1);
    drawLeaves();
    drawSorted(sp.y0, sp.y1);
    drawFloaters();
    if (flash > 0 && screen === "play") {
      ctx.fillStyle = "rgba(255, 214, 120, " + (flash * 0.4).toFixed(3) + ")";
      ctx.fillRect(0, 0, view.w, view.h);
    }
    if (screen === "lose") {
      ctx.fillStyle = "rgba(80, 10, 16, 0.18)";
      ctx.fillRect(0, 0, view.w, view.h);
    }
    ctx.restore();
  }

  function drawGround(y0, y1) {
    var step = 18;
    var y = Math.floor(y0 / step) * step;
    for (; y < y1; y += step) {
      var th = themeAt(y + 4);
      var c0 = roadCenterX(y), c1 = roadCenterX(y + step);
      quad(c0 - 900, y, c0 + 900, y, c1 + 900, y + step, c1 - 900, y + step, groundColor(th));
      if (th === "river") {
        quad(c0 + HALF - 6, y, c0 + HALF + 460, y, c1 + HALF + 460, y + step, c1 + HALF - 6, y + step, (hash((y / 18) | 0) > 0.5 ? "#2f86b0" : "#27779e"));
        quad(c0 + HALF - 2, y, c0 + HALF + 10, y, c1 + HALF + 10, y + step, c1 + HALF - 2, y + step, "rgba(255,255,255,0.35)");
      }
    }
  }
  function drawSideRoads(y0, y1) {
    if (!segs) return;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type !== "intersection") continue;
      if (s.crossY + CROSS_HALF + 30 < y0 || s.crossY - CROSS_HALF - 30 > y1) continue;
      var c = roadCenterX(s.crossY);
      var yA = s.crossY - CROSS_HALF, yB = s.crossY + CROSS_HALF;
      worldRect(c - 520, yA, 1040, yB - yA, "#3a424b");
      worldRect(c - 520, yB, 1040, 16, "#c4beb2");
      worldRect(c - 520, yA - 16, 1040, 16, "#b7b1a4");
      stoneRun(c - 420, c + 420, yB, 16);
      stoneRun(c - 420, c + 420, yA - 16, 16);
    }
  }
  function drawMainRoad(y0, y1) {
    var step = 14;
    var y = Math.floor(y0 / step) * step;
    for (; y < y1; y += step) {
      if (rondoAt(y + step * 0.5)) continue;
      var yb = y + step;
      var c0 = roadCenterX(y), c1 = roadCenterX(yb);
      var h0 = roadHalfAt(y), h1 = roadHalfAt(yb);
      var curb0 = h0 + CURB, curb1 = h1 + CURB;
      quad(c0 - curb0, y, c0 + curb0, y, c1 + curb1, yb, c1 - curb1, yb, "#b7aa90");
      quad(c0 - h0, y, c0 + h0, y, c1 + h1, yb, c1 - h1, yb, asphaltColor(y));
      if (surfaceAt(y) === "asphalt") {
        quad(c0 - h0, y, c0 - h0 + 2.4, y, c1 - h1 + 2.4, yb, c1 - h1, yb, "rgba(255,255,255,0.78)");
        quad(c0 + h0 - 2.4, y, c0 + h0, y, c1 + h1, yb, c1 + h1 - 2.4, yb, "rgba(255,255,255,0.78)");
      }
    }
  }
  function stoneRun(x0, x1, y, h) {
    var step = 22;
    var x = Math.floor(x0 / step) * step;
    for (; x < x1; x += step) {
      var alt = ((x / step) | 0) + ((y / 18) | 0);
      var col = alt % 2 === 0 ? "#cfcabf" : "#c5c0b4";
      var w = Math.min(step - 2, x1 - x - 1);
      if (w > 2 && h > 3) worldRect(x + 1, y + 1, w, h - 2, col);
    }
  }
  function drawPavingAndMarks(y0, y1) {
    var step = 14;
    var y = Math.floor(y0 / step) * step;
    for (; y < y1; y += step) {
      if (rondoAt(y + 6) || crossAt(y + 6, CROSS_HALF + 4)) continue;
      var surf = surfaceAt(y);
      var c = roadCenterX(y + step * 0.5);
      var rh = roadHalfAt(y);
      if (surf === "cobble") {
        var sx = 15;
        var x = Math.floor((c - rh) / sx) * sx;
        for (; x < c + rh; x += sx) {
          var alt = ((x / sx) | 0) + ((y / step) | 0);
          var col = alt % 3 === 0 ? "#c3b6a2" : alt % 3 === 1 ? "#b0a390" : "#9c9080";
          worldRect(x + 1, y + 1, sx - 2, step - 2, col);
        }
      }
      if (surf === "asphalt" || surf === "cobble") {
        var inner = rh + CURB;
        stoneRun(c - HALF, c - inner, y, step);
        stoneRun(c + inner, c + HALF, y, step);
      }
      if (surf === "asphalt" && !crossAt(y, 28)) {
        var period = 36;
        var along = y % period;
        if (along < 16) {
          var dashH = Math.min(16 - along, step);
          quad(c - 2.2, y, c + 2.2, y, roadCenterX(y + dashH) + 2.2, y + dashH, roadCenterX(y + dashH) - 2.2, y + dashH, "rgba(245,244,238,0.92)");
        }
      }
    }
  }
  function drawZebras(y0, y1) {
    if (!segs) return;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type !== "intersection") continue;
      if (s.crossY < y0 - 40 || s.crossY > y1 + 40) continue;
      drawZebra(s.crossY);
    }
  }
  function drawZebra(crossY) {
    var c = roadCenterX(crossY);
    var n = 8;
    var stripeW = 9;
    var gap = (ROAD_HALF * 2 - 16 - n * stripeW) / (n - 1);
    var y0 = crossY - 20;
    for (var i = 0; i < n; i++) {
      var x = c - ROAD_HALF + 8 + i * (stripeW + gap);
      worldRect(x, y0, stripeW, 40, "#f7f4ee");
    }
    for (var k = 0; k < 6; k++) {
      var yy = crossY - CROSS_HALF + 6 + k * 16;
      worldRect(c - ROAD_HALF - 38, yy, 28, 8, "#f7f4ee");
      worldRect(c + ROAD_HALF + 10, yy, 28, 8, "#f7f4ee");
    }
  }
  function drawRondos(y0, y1) {
    if (!segs) return;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type !== "roundabout") continue;
      if (s.cy + RONDO_H < y0 || s.cy - RONDO_H > y1) continue;
      var c = roadCenterX(s.cy);
      contactShadow(c, s.cy, RONDO_W * 0.42, RONDO_H * 0.36, 0.18);
      var img = IMG.warsaw_rondo;
      if (img && img.naturalWidth) {
        var sc = toScreen(c, s.cy);
        var dw = RONDO_W * view.scale;
        var dh = dw * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, sc[0] - dw / 2, sc[1] - dh / 2, dw, dh);
      } else if (FAILED.warsaw_rondo) {
        worldRect(c - 80, s.cy - 30, 160, 60, "rgba(70,80,60,0.4)");
      }
    }
  }
  var leaves = [];
  function seedLeaves() {
    leaves = [];
    var span = routeLength || 4000;
    for (var i = 0; i < 28; i++) {
      leaves.push({
        x: (Math.random() - 0.5) * 860,
        y: Math.random() * span,
        s: 3 + Math.random() * 5,
        vy: 16 + Math.random() * 26,
        ph: Math.random() * 6.28,
        col: Math.random() < 0.4 ? "#c4a15a" : Math.random() < 0.5 ? "#6f9348" : "#efe2c4"
      });
    }
  }
  function driftLeaves(dt) {
    if (!leaves.length || reduceMotion) return;
    var span = routeLength || 4000;
    for (var i = 0; i < leaves.length; i++) {
      var L = leaves[i];
      L.y -= L.vy * dt;
      L.x += Math.sin(playTime * 1.4 + L.ph) * 8 * dt;
      if (L.y < view.camY - 500) L.y = view.camY + 640;
      if (L.y > span + 200) L.y = 40;
    }
  }
  function drawLeaves() {
    if (reduceMotion || !leaves.length) return;
    para = 0.5;
    for (var i = 0; i < leaves.length; i++) {
      var L = leaves[i];
      if (L.y < view.camY - 420 || L.y > view.camY + 720) continue;
      var s = toScreen(roadCenterX(L.y) + L.x, L.y);
      ctx.save();
      ctx.translate(s[0], s[1]);
      ctx.rotate(Math.sin(playTime * 2 + L.ph) * 0.7);
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1.5, L.s * view.scale), Math.max(1, L.s * 0.42 * view.scale), 0.5, 0, 6.28);
      ctx.fill();
      ctx.restore();
    }
    para = 1;
  }
  function drawTrafficAlerts() {
    if (!vehicles) return;
    for (var i = 0; i < vehicles.length; i++) {
      var v = vehicles[i];
      if (v.phase !== "go") continue;
      var c = roadCenterX(v.y);
      var dist = (c - v.x) * v.dir;
      if (dist > 380 || dist < -24) continue;
      var pulse = 0.32 + 0.2 * Math.abs(Math.sin(playTime * 8));
      var yA = v.y - 14, yB = v.y + 14;
      var xNear = v.dir > 0 ? v.x : c - 10;
      var xFar = v.dir > 0 ? c + 24 : v.x;
      if (xFar < xNear) { var swap = xNear; xNear = xFar; xFar = swap; }
      quad(xNear, yA, xFar, yA, xFar, yB, xNear, yB, v.kind === "tram" ? "rgba(242,193,78," + pulse.toFixed(3) + ")" : "rgba(255,138,61," + pulse.toFixed(3) + ")");
      var tip = toScreen(c - v.dir * 6, v.y);
      var nose = toScreen(c + v.dir * 34, v.y);
      ctx.save();
      ctx.fillStyle = v.kind === "tram" ? "#f2c14e" : "#ff8a3d";
      ctx.strokeStyle = "#1c140c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(nose[0], nose[1]);
      ctx.lineTo(tip[0], tip[1] - 11 * Math.min(view.scale, 1.6));
      ctx.lineTo(tip[0], tip[1] + 11 * Math.min(view.scale, 1.6));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  function drawChargeLines() {
    for (var i = 0; i < boars.length; i++) {
      var b = boars[i];
      if (b.mode === "orbit" || b.noLine) continue;
      if (b.state !== "warn" && b.state !== "charge") continue;
      var a = toScreen(b.x, b.y);
      var c = toScreen(b.x1, b.y1);
      ctx.save();
      ctx.lineCap = "round";
      ctx.setLineDash([8 * Math.min(view.scale, 1.6), 7 * Math.min(view.scale, 1.6)]);
      ctx.lineWidth = (b.kind === "alpha" ? 5 : 3) * Math.min(view.scale, 1.7);
      ctx.strokeStyle = b.state === "warn" ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.4)";
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.stroke();
      ctx.strokeStyle = b.kind === "alpha" ? "rgba(110, 28, 20, 0.95)" : b.kind === "sow" ? "rgba(150, 70, 24, 0.9)" : "rgba(190, 50, 40, 0.85)";
      ctx.lineWidth = (b.kind === "alpha" ? 3 : 2) * Math.min(view.scale, 1.7);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function isBackdrop(p) {
    return !!(p && p.kind === "deco" && BACKDROP[p.img]);
  }
  function inScenery(p) {
    if (!p) return false;
    if (p.kind === "sign" || p.kind === "warn" || p.kind === "signal" || p.kind === "ulica" || p.kind === "ztm") return false;
    return p.kind === "solid" || p.kind === "deco";
  }
  function fillUp(gx, gy, pts, color) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var s = toScreen(gx + pts[i][0], gy);
      var py = s[1] - pts[i][1] * view.scale;
      if (i) ctx.lineTo(s[0], py);
      else ctx.moveTo(s[0], py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function rectUp(gx, gy, x, y, w, h, color) {
    fillUp(gx, gy, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color);
  }
  function drawPkinSil(x, y, haze) {
    var stone = haze ? "#b7c4d0" : "#e4d2ae";
    var shade = haze ? "#93a6b6" : "#c9b48c";
    var win = haze ? "rgba(255,255,255,0.38)" : "rgba(255,236,190,0.72)";
    rectUp(x, y, -64, 0, 128, 34, stone);
    rectUp(x, y, -46, 34, 92, 26, shade);
    rectUp(x, y, -30, 60, 60, 108, stone);
    rectUp(x, y, -16, 168, 32, 26, shade);
    fillUp(x, y, [[-7, 194], [0, 246], [7, 194]], shade);
    rectUp(x, y, -9, 146, 18, 12, win);
    for (var i = 0; i < 5; i++) rectUp(x, y, -22 + i * 10, 74, 4, 78, win);
    rectUp(x, y, -58, 8, 10, 18, win);
    rectUp(x, y, 48, 8, 10, 18, win);
  }
  function drawGlassTower(x, y, kind, haze) {
    var glass = haze ? "#c5d6e4" : "#d7e7f2";
    var band = haze ? "#8ea6ba" : "#6f8da6";
    var lit = "rgba(255, 206, 110, 0.62)";
    var i;
    if (kind === "sail") {
      fillUp(x, y, [[-26, 0], [-18, 146], [0, 186], [20, 142], [28, 0]], glass);
      fillUp(x, y, [[-10, 36], [-4, 148], [4, 164], [10, 132], [12, 36]], "rgba(255,255,255,0.3)");
      return;
    }
    if (kind === "needle") {
      rectUp(x, y, -22, 0, 44, 164, glass);
      rectUp(x, y, -3, 164, 6, 48, band);
      for (i = 0; i < 8; i++) rectUp(x, y, -16, 10 + i * 18, 32, 3, i % 3 === 0 ? lit : band);
      return;
    }
    rectUp(x, y, -36, 0, 72, 128, haze ? "#c8cbcf" : "#ddd8cc");
    rectUp(x, y, -40, 128, 80, 8, "#8d9298");
    for (i = 0; i < 6; i++) rectUp(x, y, -30, 12 + i * 18, 60, 5, "rgba(70, 96, 118, 0.28)");
    for (i = 0; i < 4; i++) rectUp(x, y, -24 + (i % 2) * 16, 16 + i * 22, 8, 8, lit);
  }
  function drawCanopy(x, y, h, kind) {
    var s = toScreen(x, y);
    var sc = view.scale;
    ctx.fillStyle = kind === "pine" ? "#245c30" : "#3c8a44";
    ctx.beginPath();
    if (kind === "pine") {
      ctx.moveTo(s[0], s[1] - h * sc);
      ctx.lineTo(s[0] + 16 * sc, s[1] - h * 0.42 * sc);
      ctx.lineTo(s[0] + 11 * sc, s[1] - h * 0.4 * sc);
      ctx.lineTo(s[0] + 20 * sc, s[1] - h * 0.16 * sc);
      ctx.lineTo(s[0] - 20 * sc, s[1] - h * 0.16 * sc);
      ctx.lineTo(s[0] - 11 * sc, s[1] - h * 0.4 * sc);
      ctx.lineTo(s[0] - 16 * sc, s[1] - h * 0.42 * sc);
      ctx.closePath();
    } else {
      ctx.ellipse(s[0], s[1] - h * 0.42 * sc, 20 * sc, h * 0.42 * sc, 0, 0, 6.2832);
    }
    ctx.fill();
    ctx.fillStyle = kind === "pine" ? "#3e8f48" : "#7dbe62";
    ctx.beginPath();
    ctx.ellipse(s[0] - 4 * sc, s[1] - h * 0.62 * sc, (kind === "pine" ? 7 : 10) * sc, h * 0.16 * sc, 0, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = "#5c4634";
    ctx.fillRect(s[0] - 1.6 * sc, s[1] - h * 0.2 * sc, 3.2 * sc, h * 0.2 * sc);
  }
  function drawOldHouse(x, y, salt) {
    var wall = salt ? "#efe2c8" : "#f3d7b0";
    var roof = salt ? "#8d342c" : "#a3442e";
    rectUp(x, y, -22, 0, 44, 48, wall);
    fillUp(x, y, [[-26, 48], [0, 78], [26, 48]], roof);
    rectUp(x, y, -6, 10, 8, 16, "#6e88a4");
    rectUp(x, y, 8, 28, 7, 12, "#f4e2a8");
  }
  function drawChurchSpire(x, y) {
    rectUp(x, y, -10, 0, 20, 36, "#efe6d4");
    fillUp(x, y, [[-14, 36], [0, 58], [14, 36]], "#7d2e32");
    fillUp(x, y, [[-3, 58], [0, 96], [3, 58]], "#d9d3c6");
  }
  function drawStadiumBowl(x, y) {
    fillUp(x, y, [[-70, 0], [-78, 28], [-40, 46], [0, 52], [40, 46], [78, 28], [70, 0]], "#e8e4dc");
    fillUp(x, y, [[-52, 8], [-58, 26], [0, 40], [58, 26], [52, 8]], "#c81e1e");
    rectUp(x, y, -4, 40, 8, 36, "#f2f2f2");
    fillUp(x, y, [[-6, 76], [0, 92], [6, 76]], "#f2c14e");
  }
  function drawSkyCluster(x, y, side, th, hsh) {
    if (th === "forest") {
      drawCanopy(x, y, 78, "pine");
      drawCanopy(x + side * 26, y + 14, 104, "pine");
      drawCanopy(x - side * 22, y + 8, 62, "pine");
      if (hsh > 0.78) drawPkinSil(x + side * 36, y + 28, true);
      return;
    }
    if (th === "park") {
      drawCanopy(x, y, 70, "leaf");
      drawCanopy(x + side * 32, y + 12, 88, "leaf");
      drawCanopy(x - side * 18, y + 18, 54, "pine");
      if (hsh > 0.45) drawPkinSil(x + side * 58, y + 22, true);
      return;
    }
    if (th === "oldtown") {
      drawOldHouse(x - side * 16, y, 0);
      drawOldHouse(x + side * 28, y + 12, 1);
      if (hsh > 0.35) drawChurchSpire(x - side * 8, y + 4);
      if (hsh > 0.62) drawPkinSil(x + side * 64, y + 30, true);
      return;
    }
    if (th === "river") {
      drawStadiumBowl(x, y);
      drawGlassTower(x + side * 52, y + 16, "needle", false);
      if (hsh > 0.4) drawPkinSil(x - side * 24, y + 36, true);
      return;
    }
    if (th === "ursynow") {
      drawGlassTower(x, y, "blok", false);
      drawGlassTower(x + side * 48, y + 12, "blok", false);
      drawCanopy(x - side * 18, y + 6, 48, "leaf");
      if (hsh > 0.55) drawPkinSil(x + side * 16, y + 34, true);
      else drawGlassTower(x - side * 36, y + 26, "needle", true);
      return;
    }
    drawPkinSil(x, y, false);
    drawGlassTower(x + side * 56, y + 6, hsh > 0.5 ? "sail" : "needle", false);
    drawGlassTower(x - side * 48, y + 20, "needle", false);
  }
  function drawDistantSkyline(y0, y1) {
    var step = 220;
    var y = Math.floor((y0 - 30) / step) * step;
    for (; y < y1 + 60; y += step) {
      if (rondoAt(y) || crossAt(y, 70)) continue;
      var th = themeAt(y);
      var c = roadCenterX(y);
      drawSkyCluster(c - (HALF + 78), y, -1, th, hash((y * 0.13) | 0));
      drawSkyCluster(c + (HALF + 78), y + 96, 1, th, hash((y * 0.13 + 11) | 0));
    }
  }
  function drawHedge(x, y, w, th) {
    var s = toScreen(x, y);
    var sc = view.scale;
    var leaf = th === "forest" ? "#1b5c2e" : th === "park" ? "#2a7340" : "#3a7344";
    var tip = th === "forest" ? "#3f8f46" : "#6eae58";
    var blobs = [[0, 1, 1], [-0.62, 0.72, 0.62], [0.58, 0.64, 0.55]];
    var i;
    ctx.fillStyle = leaf;
    for (i = 0; i < blobs.length; i++) {
      ctx.beginPath();
      ctx.ellipse(
        s[0] + blobs[i][0] * w * sc,
        s[1] - (5 + blobs[i][1] * 4) * sc,
        w * blobs[i][2] * sc,
        (th === "oldtown" ? 4 : 6) * blobs[i][2] * sc,
        0, 0, 6.2832
      );
      ctx.fill();
    }
    ctx.fillStyle = tip;
    ctx.beginPath();
    ctx.ellipse(s[0] - w * 0.2 * sc, s[1] - 9 * sc, w * 0.38 * sc, 2.4 * sc, 0, 0, 6.2832);
    ctx.fill();
  }
  function drawGreenery(y0, y1) {
    var step = 18;
    var y = Math.floor(y0 / step) * step;
    for (; y < y1; y += step) {
      if (rondoAt(y + 8) || crossAt(y + 8, CROSS_HALF + 6)) continue;
      var th = themeAt(y);
      var c0 = roadCenterX(y);
      var c1 = roadCenterX(y + step);
      var lush = th === "forest" || th === "park";
      var verge = th === "forest" ? 110 : th === "park" ? 96 : th === "river" ? 120 : th === "oldtown" ? 34 : 72;
      var gA = lush ? "#3c8a44" : th === "river" ? "#6ea25a" : "#6d9a56";
      var gB = lush ? "#32783c" : "#5f8a4c";
      var col = hash(y | 0) > 0.5 ? gA : gB;
      var edge = HALF + 1;
      quad(c0 - edge - verge, y, c0 - edge, y, c1 - edge, y + step, c1 - edge - verge, y + step, col);
      quad(c0 + edge, y, c0 + edge + verge, y, c1 + edge + verge, y + step, c1 + edge, y + step, col);
      if (((y / step) | 0) % 3 === 0) {
        var hw = lush ? 12 : 9;
        drawHedge(c0 - edge - (lush ? 16 : 8), y + 4, hw, th);
        drawHedge(c0 + edge + (lush ? 16 : 8), y + 8, hw - 1, th);
      }
    }
  }
  function drawBackdrop(y0, y1) {
    var list = [];
    var i;
    for (i = 0; i < props.length; i++) {
      var p = props[i];
      if (!inScenery(p)) continue;
      if (p.y > y1 + 40 || p.y + (p.h || 0) < y0 - 30) continue;
      list.push(p);
    }
    list.sort(function (a, b) { return b.y - a.y; });
    for (i = 0; i < list.length; i++) {
      var q = list[i];
      if (q.kind === "solid" || q.img === "warsaw_lamp" || isBackdrop(q)) {
        var sw = isBackdrop(q) ? Math.min(78, halfWOf(q.img, q.h || 80) * 0.42) : Math.min(40, (q.hw || 14) + 8);
        contactShadow(q.x, q.y, sw, isBackdrop(q) ? 9 : 5, 0.18);
      }
      drawSprite(q.img, q.x, q.y, q.h || 80, false, 0);
    }
  }
  function drawSorted(y0, y1) {
    var list = [];
    var i;
    for (i = 0; i < props.length; i++) {
      var p = props[i];
      if (inScenery(p)) continue;
      var reach = p.h || 40;
      if (p.y < y1 && p.y + reach > y0) list.push({ y: p.y, type: "prop", ref: p });
    }
    for (i = 0; i < vehicles.length; i++) {
      if (vehicles[i].y < y1 && vehicles[i].y + vehicles[i].h > y0) list.push({ y: vehicles[i].y, type: "veh", ref: vehicles[i] });
    }
    for (i = 0; i < walkers.length; i++) {
      if (walkers[i].y < y1 && walkers[i].y + walkers[i].h > y0) list.push({ y: walkers[i].y, type: "walker", ref: walkers[i] });
    }
    for (i = 0; i < rolls.length; i++) if (!rolls[i].got && rolls[i].y < y1 && rolls[i].y > y0) list.push({ y: rolls[i].y, type: "roll", ref: rolls[i] });
    for (i = 0; i < lures.length; i++) list.push({ y: lures[i].y, type: "lure", ref: lures[i] });
    for (i = 0; i < boars.length; i++) {
      if (boars[i].y < y1 + 40 && boars[i].y + boars[i].h > y0 - 20) list.push({ y: boars[i].y, type: "boar", ref: boars[i] });
    }
    list.push({ y: player.y - 0.4, type: "hero" });
    list.sort(function (a, b) { return b.y - a.y; });
    for (i = 0; i < list.length; i++) {
      var it = list[i];
      if (it.type === "prop") drawProp(it.ref);
      else if (it.type === "veh") drawVehicle(it.ref);
      else if (it.type === "walker") drawWalker(it.ref);
      else if (it.type === "roll") drawRoll(it.ref);
      else if (it.type === "lure") drawLure(it.ref);
      else if (it.type === "boar") drawBoar(it.ref);
      else drawHero();
    }
    for (i = 0; i < parts.length; i++) {
      var pt = parts[i];
      var s = toScreen(pt.x, pt.y);
      ctx.globalAlpha = clamp(pt.life * 2.2, 0, 1);
      ctx.fillStyle = pt.color;
      if (pt.star) {
        ctx.save();
        ctx.translate(s[0], s[1]);
        ctx.rotate(pt.life * 5);
        var rr = pt.r * view.scale;
        ctx.fillRect(-rr, -1.3, rr * 2, 2.6);
        ctx.fillRect(-1.3, -rr, 2.6, rr * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.ellipse(s[0], s[1], pt.r * view.scale, pt.r * 0.62 * view.scale, 0, 0, 6.28);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  function drawProp(p) {
    if (p.kind === "sign") { drawSign(p); return; }
    if (p.kind === "warn") { drawWarn(p); return; }
    if (p.kind === "signal") { drawSignal(p); return; }
    if (p.kind === "ulica") { drawUlica(p); return; }
    if (p.kind === "ztm") { drawZtm(p); return; }
    var shadowW = Math.min(54, (p.hw || 16) + 10);
    if (p.kind === "solid" || p.img === "warsaw_lamp") contactShadow(p.x, p.y, p.kind === "solid" ? shadowW : 10, 6, 0.22);
    drawSprite(p.img, p.x, p.y, p.h || 80, false, 0);
  }
  function drawSign(p) {
    var s = toScreen(p.x, p.y);
    var sc = Math.min(view.scale, 1.65);
    var lines = String(p.text).split(" — ");
    if (!p.post) lines = [p.text];
    ctx.save();
    ctx.translate(s[0], s[1]);
    if (p.post) {
      ctx.fillStyle = "#6a5a48";
      ctx.fillRect(-2.4 * sc, -4 * sc, 4.8 * sc, 34 * sc);
      ctx.fillStyle = "rgba(30,24,16,0.18)";
      ctx.beginPath();
      ctx.ellipse(2 * sc, 30 * sc, 12 * sc, 4 * sc, 0, 0, 6.3);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(30, 24, 16, 0.2)";
      ctx.fillRect(-70 * sc, 4 * sc, 140 * sc, 8 * sc);
    }
    var size = (p.post ? 13 : 15) * sc;
    ctx.font = "700 " + size + 'px "IBM Plex Sans", sans-serif';
    var maxText = (p.post ? 168 : 196) * sc;
    var guard = 0;
    var widest = 0;
    for (var li = 0; li < lines.length; li++) widest = Math.max(widest, ctx.measureText(lines[li]).width);
    while (size > 10 && widest > maxText && guard < 8) {
      size -= 1;
      guard++;
      ctx.font = "700 " + size + 'px "IBM Plex Sans", sans-serif';
      widest = 0;
      for (li = 0; li < lines.length; li++) widest = Math.max(widest, ctx.measureText(lines[li]).width);
    }
    var lh = size + 3;
    var bw = Math.max(p.post ? 108 * sc : 180 * sc, widest + 18 * sc);
    var bh = lines.length * lh + 12 * sc;
    var top = p.post ? -bh - 8 * sc : -bh;
    ctx.fillStyle = p.post ? "#f4e7c4" : "#1c4a3c";
    roundRect(-bw / 2, top, bw, bh, 7 * sc);
    ctx.fill();
    ctx.strokeStyle = p.post ? "#2a2118" : "transparent";
    ctx.lineWidth = 2;
    if (p.post) ctx.stroke();
    ctx.fillStyle = p.post ? "#1c140f" : "#fff6e4";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (li = 0; li < lines.length; li++) {
      ctx.fillText(lines[li], 0, top + 6 * sc + lh * 0.5 + li * lh);
    }
    ctx.restore();
  }
  function drawUlica(p) {
    var s = toScreen(p.x, p.y);
    var sc = Math.min(view.scale, 1.6);
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.fillStyle = "#6a5a48";
    ctx.fillRect(-2 * sc, -6 * sc, 4 * sc, 28 * sc);
    ctx.font = "700 " + Math.max(10, 11 * sc) + 'px "IBM Plex Sans", sans-serif';
    var name = p.text || "";
    var dist = p.district || "Warszawa";
    var nameW = ctx.measureText(name).width;
    ctx.font = "600 " + Math.max(8, 8.5 * sc) + 'px "IBM Plex Sans", sans-serif';
    var distW = ctx.measureText(dist).width;
    var bw = Math.max(nameW, distW) + 16 * sc;
    var bh = 28 * sc;
    var top = -bh - 8 * sc;
    ctx.fillStyle = "#0b3f86";
    roundRect(-bw / 2, top, bw, bh, 3 * sc);
    ctx.fill();
    ctx.strokeStyle = "#f4f7fb";
    ctx.lineWidth = Math.max(1, 1.4 * sc);
    ctx.stroke();
    ctx.fillStyle = "#d6e4f7";
    ctx.font = "600 " + Math.max(8, 8.5 * sc) + 'px "IBM Plex Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(dist, 0, top + 8 * sc);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 " + Math.max(10, 11 * sc) + 'px "IBM Plex Sans", sans-serif';
    ctx.fillText(name, 0, top + 19 * sc);
    ctx.restore();
  }
  function drawZtm(p) {
    var s = toScreen(p.x, p.y);
    var sc = Math.min(view.scale, 1.55);
    var tram = p.mode === "tram";
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.fillStyle = "rgba(20,16,10,0.2)";
    ctx.beginPath();
    ctx.ellipse(1 * sc, 4 * sc, 8 * sc, 3 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#f2c200";
    ctx.fillRect(-2.2 * sc, -46 * sc, 4.4 * sc, 50 * sc);
    ctx.fillStyle = "#d01212";
    ctx.fillRect(-2.2 * sc, -18 * sc, 4.4 * sc, 8 * sc);
    ctx.font = "800 " + Math.max(11, 13 * sc) + "px Oswald, sans-serif";
    var line = String(p.line || "");
    var bw = Math.max(44 * sc, ctx.measureText(line).width + 16 * sc);
    var bh = 30 * sc;
    var top = -76 * sc;
    ctx.fillStyle = "#f5c400";
    roundRect(-bw / 2, top, bw, bh, 3 * sc);
    ctx.fill();
    ctx.fillStyle = "#c8102e";
    ctx.fillRect(-bw / 2, top + bh - 12 * sc, bw, 12 * sc);
    ctx.strokeStyle = "#1c140c";
    ctx.lineWidth = 1.25 * sc;
    ctx.strokeRect(-bw / 2, top, bw, bh);
    ctx.fillStyle = "#1c140c";
    ctx.font = "800 " + Math.max(8, 9 * sc) + 'px "IBM Plex Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tram ? "TRAM" : "BUS", 0, top + 8 * sc);
    ctx.font = "800 " + Math.max(11, 13 * sc) + "px Oswald, sans-serif";
    ctx.fillStyle = "#fff8e8";
    ctx.fillText(line, 0, top + bh - 6 * sc);
    ctx.restore();
  }
  function drawWarn(p) {
    var s = toScreen(p.x, p.y);
    var sc = Math.min(view.scale, 1.55);
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.fillStyle = "rgba(30,24,16,0.2)";
    ctx.beginPath();
    ctx.ellipse(1 * sc, 18 * sc, 11 * sc, 3.4 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#5c5146";
    ctx.fillRect(-2 * sc, -2 * sc, 4 * sc, 22 * sc);
    ctx.beginPath();
    ctx.moveTo(0, -48 * sc);
    ctx.lineTo(20 * sc, -12 * sc);
    ctx.lineTo(-20 * sc, -12 * sc);
    ctx.closePath();
    ctx.fillStyle = "#f5c518";
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * sc);
    ctx.strokeStyle = "#1c140c";
    ctx.stroke();
    ctx.fillStyle = "#6b442c";
    ctx.beginPath();
    ctx.ellipse(0.5 * sc, -27 * sc, 6.2 * sc, 3.4 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(5.4 * sc, -26.2 * sc, 2.3 * sc, 1.7 * sc, 0.2, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#1c140c";
    ctx.beginPath();
    ctx.arc(-1.6 * sc, -30 * sc, 1 * sc, 0, 6.3);
    ctx.arc(1.5 * sc, -30.3 * sc, 1 * sc, 0, 6.3);
    ctx.fill();
    roundRect(-24 * sc, -11 * sc, 48 * sc, 13 * sc, 3 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff6d8";
    ctx.font = "700 " + Math.max(9, 9 * sc) + 'px "IBM Plex Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Cześć!", 0, -4.5 * sc);
    ctx.restore();
  }
  function drawSignal(p) {
    var s = toScreen(p.x, p.y);
    var sc = view.scale;
    var warn = vehicleWarning(p.crossY);
    var blink = ((Date.now() / 160) | 0) % 2 === 0;
    ctx.save();
    ctx.translate(s[0], s[1]);
    contactShadow(p.x, p.y, 7, 3, 0.25);
    ctx.fillStyle = "#2a3138";
    ctx.fillRect(-2.2 * sc, -62 * sc, 4.4 * sc, 62 * sc);
    ctx.fillStyle = "#1b2026";
    roundRect(-8 * sc, -78 * sc, 16 * sc, 28 * sc, 2 * sc);
    ctx.fill();
    var lights = ["#5a201c", "#6a5420", "#1d4a28"];
    if (warn) {
      lights = blink ? ["#ff3b30", "#3a3a3a", "#1d4a28"] : ["#6a3030", "#ffd23a", "#1d4a28"];
    } else lights = ["#6a3030", "#3a3a3a", "#37d67a"];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = lights[i];
      ctx.fillRect(-4.5 * sc, (-74 + i * 8) * sc, 9 * sc, 6 * sc);
    }
    ctx.restore();
  }
  function drawVehicle(v) {
    contactShadow(v.x, v.y, v.hw, 8, 0.3);
    var flip = v.dir > 0;
    drawSprite(v.img, v.x, v.y, v.h, flip, 0);
  }
  function drawWalker(w) {
    contactShadow(w.x, w.y, 36, 8, 0.26);
    drawSprite("boar_herd", w.x, w.y, w.h, w.dir < 0, 0);
  }
  function drawRoll(roll) {
    var bob = Math.sin(roll.bob) * 2.2;
    contactShadow(roll.x, roll.y, 8, 3, 0.22);
    drawSprite("kajzerka", roll.x, roll.y, 18, false, bob);
  }
  function drawLure(L) {
    var hop = L.phase === "fly" ? Math.sin(clamp(L.t, 0, 1) * Math.PI) * 22 : 0;
    var spin = (!reduceMotion && L.phase === "fly") ? L.t * 8.5 : 0;
    contactShadow(L.x, L.y, 8, 3, 0.22);
    drawSprite("kajzerka", L.x, L.y, L.phase === "fly" ? 16 : 18, false, hop, 1, 1, spin);
  }
  function drawHero() {
    var moving = hypot(player.vx, player.vy) > 24;
    var bob = reduceMotion ? 0 : Math.sin(player.bob) * (player.fast ? 3.2 : 2.4);
    var hop = 0;
    if (player.hopT > 0) hop = Math.sin(clamp(1 - player.hopT / 0.42, 0, 1) * Math.PI) * 12;
    var sx = 1, sy = 1;
    if (!reduceMotion && moving && player.throwT <= 0) {
      var wave = Math.sin(player.bob);
      sx = 1 + wave * (player.fast ? 0.07 : 0.045);
      sy = 1 - wave * (player.fast ? 0.09 : 0.06);
    }
    var key = "hero_walk";
    if (player.throwT > 0) key = "hero_throw";
    else if (player.glanceT > 0) key = "hero_glance";
    else if (player.fast && Math.sin(player.bob) > 0) key = "hero_sprint";
    contactShadow(player.x, player.y, 16, 6, 0.3);
    ctx.save();
    if (player.inv > 0 && Math.sin(player.inv * 28) > 0) ctx.globalAlpha = 0.45;
    drawSprite(key, player.x, player.y, HERO_H, player.face > 0, bob + hop, sx, sy, 0);
    ctx.restore();
  }
  function spriteReady(key) {
    var im = IMG[key];
    return !!(im && im.complete && im.naturalWidth && !FAILED[key]);
  }
  function boarKey(b) {
    if (b.kind === "piglet") {
      var g = b.img && b.img.indexOf("grok_") === 0 ? b.img : PIG_IMG[(b.idx || 0) % PIG_IMG.length];
      if (spriteReady(g)) return g;
      return PIG_FALLBACK[(b.idx || 0) % PIG_FALLBACK.length];
    }
    if (b.state === "stun" && spriteReady("grok_dzik_stojacy")) return "grok_dzik_stojacy";
    if (spriteReady("grok_dzik_bieg")) return "grok_dzik_bieg";
    if (b.kind === "sow") return "boar_sow";
    return (b.state === "charge") ? "boar_alpha_charge" : "boar_alpha_trot";
  }
  function drawBoar(b) {
    var lift = 0;
    var sx = 1, sy = 1, rot = 0;
    var lively = b.state === "charge" || b.state === "orbit" || b.state === "lure" || b.state === "scatter";
    if (!reduceMotion) {
      var rate = b.kind === "piglet" ? 15 : 11;
      var ph = playTime * rate + b.idx * 1.7;
      var wave = Math.sin(ph);
      if (lively) {
        sx = 1 + wave * (b.kind === "piglet" ? 0.1 : 0.07);
        sy = 1 - wave * (b.kind === "piglet" ? 0.12 : 0.09);
        rot = Math.sin(ph * 0.5) * (b.kind === "piglet" ? 0.1 : 0.07);
        lift = Math.abs(Math.sin(ph)) * (b.kind === "piglet" ? 6 : 3.2);
      } else if (b.state === "forage" || b.state === "eat") {
        lift = Math.sin(playTime * 5 + b.idx) * 1.6;
        rot = Math.sin(playTime * 3 + b.idx) * 0.04;
      } else if (b.state === "stun") {
        lift = Math.sin(b.stun * 18) * 1.4;
      } else if (b.state === "warn") {
        var dip = Math.sin(playTime * 10 + b.idx);
        rot = dip * (b.kind === "piglet" ? 0.08 : 0.14);
        if (b.kind !== "piglet") {
          sy = dip > 0 ? 0.9 : 1.06;
          sx = dip > 0 ? 1.08 : 0.94;
          lift = dip > 0.65 ? 3 : 0;
        }
      }
    }
    contactShadow(b.x, b.y, b.kind === "alpha" ? 30 : b.kind === "sow" ? 22 : 11, b.kind === "piglet" ? 4 : 7, 0.38);
    if (b.flash > 0 && !reduceMotion) ctx.filter = "brightness(1.85)";
    drawSprite(boarKey(b), b.x, b.y, b.h, b.face < 0, lift, sx, sy, rot);
    if (b.flash > 0) ctx.filter = "none";
    if (b.state === "warn" && b.kind !== "piglet") drawBang(b);
  }
  function drawDust(b) {
    for (var i = 0; i < 3; i++) {
      var px = b.x - b.face * (18 + i * 14);
      var py = b.y - 2 + (i - 1) * 3;
      var s = toScreen(px, py);
      ctx.fillStyle = "rgba(176, 156, 126, " + (0.38 - i * 0.09) + ")";
      ctx.beginPath();
      ctx.ellipse(s[0], s[1], (9 - i * 1.6) * view.scale, (4.2 - i * 0.5) * view.scale, 0, 0, 6.28);
      ctx.fill();
    }
  }
  function drawBang(b) {
    var s = toScreen(b.x, b.y + b.h * 0.96);
    var rad = (b.kind === "alpha" ? 15 : 11) * Math.min(view.scale, 1.8);
    var bob = Math.sin(playTime * 8 + b.idx) * 3;
    ctx.save();
    ctx.translate(s[0], s[1] - rad - 4 + bob);
    ctx.fillStyle = b.kind === "alpha" ? "#b42318" : "#d23b2e";
    roundRect(-rad, -rad, rad * 2, rad * 2, rad * 0.45);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "800 " + Math.round(rad * 1.15) + "px Oswald, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 1);
    ctx.restore();
  }
  function wrapLines(text, maxW) {
    var words = String(text).split(" ");
    var lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + " " + words[i] : words[i];
      if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = words[i]; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [""];
  }
  function drawFloaters() {
    var placed = [];
    for (var i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      var s = toScreen(f.x, f.y);
      if (f.pop) {
        var age = f.max ? 1 - f.life / f.max : 1;
        var sca = age < 0.18 ? 0.55 + age / 0.18 * 0.7 : Math.max(0.85, 1.2 - (age - 0.18) * 0.4);
        var popA = f.life < 0.25 ? f.life / 0.25 : 1;
        ctx.save();
        ctx.globalAlpha = popA;
        ctx.translate(s[0], s[1] - age * 26);
        ctx.scale(sca, sca);
        ctx.font = "800 22px Oswald, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#3b1000";
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = "#ffc93c";
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
        continue;
      }
      var alpha = 1;
      if (f.max && f.life > f.max - 0.12) alpha = clamp((f.max - f.life) / 0.12, 0, 1);
      if (f.life < 0.35) alpha = Math.min(alpha, clamp(f.life / 0.35, 0, 1));
      ctx.save();
      ctx.globalAlpha = alpha;
      var size = Math.max(12, Math.round(13 * Math.min(view.scale, 1.4)));
      ctx.font = "700 " + size + 'px "IBM Plex Sans", sans-serif';
      var maxW = Math.min(228, Math.max(120, view.w * 0.56));
      var lines = wrapLines(f.text, maxW);
      var lh = size + 3;
      var tw = 0;
      for (var li = 0; li < lines.length; li++) tw = Math.max(tw, ctx.measureText(lines[li]).width);
      var bw = tw + 16;
      var bh = lines.length * lh + 10;
      var x = clamp(s[0] - bw / 2, 6, Math.max(6, view.w - bw - 6));
      var y = clamp(s[1] - bh - 14, 78, Math.max(78, view.h - bh - 28));
      for (var pi = 0; pi < placed.length; pi++) {
        var prev = placed[pi];
        var overlapX = x < prev.x + prev.w + 4 && x + bw > prev.x - 4;
        var overlapY = y < prev.y + prev.h + 6 && y + bh > prev.y - 6;
        if (overlapX && overlapY) y = Math.max(78, prev.y - bh - 8);
      }
      if (y + bh > view.h - 20) y = Math.max(78, view.h - bh - 24);
      placed.push({ x: x, y: y, w: bw, h: bh });
      ctx.fillStyle = "#fff8ea";
      ctx.strokeStyle = "#2a2118";
      ctx.lineWidth = 2;
      roundRect(x, y, bw, bh, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      var tip = clamp(s[0], x + 12, x + bw - 12);
      ctx.moveTo(tip - 6, y + bh - 0.5);
      ctx.lineTo(tip + 6, y + bh - 0.5);
      ctx.lineTo(tip, y + bh + 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1c140f";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (li = 0; li < lines.length; li++) ctx.fillText(lines[li], x + bw / 2, y + 6 + lh * 0.45 + li * lh);
      ctx.restore();
    }
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    var rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /* ---------- input ---------- */
  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    if (k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright" || k === "w" || k === "a" || k === "s" || k === "d" || k === " " || k === "e" || k === "m") unlockFromGesture();
    if (k === "m" && !e.repeat) {
      var wasMuted = mute;
      setMute(!mute);
      if (wasMuted) welcomeChrum();
    }
    if (screen !== "play" || ended) return;
    if (k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright" || k === " " || k === "w" || k === "a" || k === "s" || k === "d" || k === "e") e.preventDefault();
    if ((k === " " || k === "e") && !keys[k]) toss();
    keys[k] = true;
  });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });
  window.addEventListener("blur", function () { keys = {}; pointerVec.x = pointerVec.y = 0; stickVec.x = stickVec.y = 0; });

  cv.addEventListener("pointerdown", function (e) {
    audio();
    if (screen !== "play" || ended) return;
    if (e.target !== cv) return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    drag = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
    pointerVec.x = 0; pointerVec.y = 0;
  });
  cv.addEventListener("pointermove", function (e) {
    if (!drag || drag.id !== e.pointerId) return;
    var dx = e.clientX - drag.ox, dy = e.clientY - drag.oy;
    var len = hypot(dx, dy);
    if (len < 14) { pointerVec.x = 0; pointerVec.y = 0; return; }
    var k = Math.min(1, (len - 14) / 78);
    pointerVec.x = dx / len * k;
    pointerVec.y = -dy / len * k;
  });
  function endDrag(e) {
    if (drag && (!e || e.pointerId === drag.id)) {
      drag = null;
      pointerVec.x = 0; pointerVec.y = 0;
    }
  }
  cv.addEventListener("pointerup", endDrag);
  cv.addEventListener("pointercancel", endDrag);
  function moveStick(e) {
    var rect = stick.getBoundingClientRect();
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    var dx = e.clientX - cx, dy = e.clientY - cy;
    var max = rect.width * 0.34;
    var len = hypot(dx, dy) || 1;
    var k = Math.min(max, len);
    knob.style.transform = "translate(" + (dx / len * k) + "px," + (dy / len * k) + "px)";
    stickVec.x = (dx / len * k) / max;
    stickVec.y = -(dy / len * k) / max;
  }
  stick.addEventListener("pointerdown", function (e) {
    audio();
    if (screen !== "play") return;
    try { stick.setPointerCapture(e.pointerId); } catch (err) {}
    stickId = e.pointerId;
    moveStick(e);
    e.preventDefault();
  });
  stick.addEventListener("pointermove", function (e) {
    if (stickId !== e.pointerId) return;
    moveStick(e);
  });
  function endStick(e) {
    if (stickId == null || (e && e.pointerId !== stickId)) return;
    stickId = null;
    stickVec.x = 0; stickVec.y = 0;
    knob.style.transform = "translate(0px,0px)";
  }
  stick.addEventListener("pointerup", endStick);
  stick.addEventListener("pointercancel", endStick);
  rollBtn.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    audio();
    toss();
  });
  window.addEventListener("resize", function () { sizeMap(); resizeGame(); });

  function frame(ts) {
    var dt = Math.min(0.033, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    if (screen === "map") {
      sizeMap();
      dashOff = (dashOff + dt * 28) % 40;
      drawMap();
    } else {
      update(dt);
      drawGame();
    }
    tickMusic();
    requestAnimationFrame(frame);
  }

  /* ---------- staged scenes for screenshots ---------- */
  function findSeg(type, vehicle) {
    var best = null;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type !== type) continue;
      if (vehicle && s.vehicle !== vehicle) continue;
      if (!best) best = s;
      if (type === "intersection" && themeAt(s.crossY) === "srodmiescie") best = s;
      if (type === "roundabout") best = s;
    }
    return best;
  }
  function clearActors() {
    boars = [];
    lures = [];
    parts = [];
    floaters = [];
  }
  function pose(which) {
    startId = "stoklosy";
    goalId = "pkin";
    pickMode = "goal";
    updateModes();
    refreshRoute();
    startRun();
    ended = false;
    screen = "play";
    endOv.hidden = true;
    hud.hidden = false;
    mapScreen.hidden = true;
    cv.hidden = false;
    cv.classList.add("in");
    floatHint.hidden = true;
    shotHold = true;
    walkers = [];
    lives = 3;
    player.inv = 0;
    player.throwT = 0;
    player.glanceT = 0;
    player.vx = 0;
    player.vy = 0;
    player.fast = true;
    player.bob = 1.15;
    player.face = -1;
    clearActors();
    if (which === "rondo") poseRondo();
    else if (which === "tram") poseTram();
    else poseHerd();
    containWalker(player, player.r);
    view.camX = roadCenterX(player.y);
    view.camY = player.y;
    updatePlayChrome();
    renderHud();
    resizeGame();
  }
  function poseHerd() {
    var y = routeLength * 0.72;
    var guard = 0;
    while (guard < 18 && !scenicGap(y)) { y -= 160; guard++; }
    var c = roadCenterX(y);
    player.x = c - 70;
    player.y = y;
    player.face = -1;
    player.fast = true;
    player.bob = 1.2;
    var sow = makeBoar("sow", c + 18, y + 26, c - 40, y + 16, { state: "charge", pack: true, quiet: true });
    sow.noLine = true;
    boars.push(sow);
    var spots = [[-18, 62], [6, 84], [-30, 104], [14, 124], [-6, 146]];
    for (var i = 0; i < spots.length; i++) {
      var px = c + spots[i][0], py = y + spots[i][1];
      var pig = makeBoar("piglet", px, py, px - 40, py - 6, { state: "charge", pack: true, pig: i, quiet: true });
      pig.noLine = true;
      pig.face = -1;
      boars.push(pig);
    }
    var ax = c + 128, ay = y - 6;
    var alpha = makeBoar("alpha", ax, ay, c - 20, y + 4, { state: "charge", quiet: true });
    alpha.face = -1;
    boars.push(alpha);
    lures.push({ x: c + 36, y: y + 188, phase: "sit", life: 3, t: 1 });
    walkers.push({ y: y + 108, x: c - 96, dir: 1, h: SOW_H * 0.98, speed: 0 });
  }
  function scenicGap(y) {
    if (!segs) return true;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.type === "roundabout" && Math.abs(y - s.cy) < 340) return false;
      if (s.type === "intersection" && Math.abs(y - s.crossY) < 220) return false;
    }
    return y > 700 && y < routeLength - 500;
  }
  function poseRondo() {
    var seg = findSeg("roundabout");
    if (!seg) return;
    var c = roadCenterX(seg.cy);
    player.x = c - seg.rx - 46;
    player.y = seg.cy + 4;
    player.face = -1;
    player.fast = true;
    var spots = [
      ["sow", 0.15, seg.rx + 44, 0],
      ["piglet", 0.85, seg.rx + 40, 0],
      ["piglet", 1.45, seg.rx + 50, 1],
      ["piglet", 2.15, seg.rx + 42, 2],
      ["piglet", 5.3, seg.rx + 48, 0]
    ];
    for (var i = 0; i < spots.length; i++) {
      var ang = spots[i][1];
      var rad = spots[i][2];
      var x = c + Math.cos(ang) * rad;
      var y = seg.cy + Math.sin(ang) * rad * 0.58;
      var b = makeBoar(spots[i][0], x, y, x + 8, y, { state: "orbit", mode: "orbit", pig: spots[i][3], quiet: true, cx: c, cy: seg.cy });
      b.face = Math.cos(ang) >= 0 ? 1 : -1;
      b.noLine = true;
      boars.push(b);
    }
    var ax = c + 10;
    var ay = seg.cy + seg.ry + 58;
    var alpha = makeBoar("alpha", ax, ay, player.x + 16, player.y, { state: "charge", quiet: true });
    alpha.face = -1;
    boars.push(alpha);
  }
  function poseTram() {
    var seg = null;
    var i;
    for (i = 0; i < segs.length; i++) {
      if (segs[i].type === "intersection" && segs[i].vehicle === "tram" && themeAt(segs[i].crossY) === "srodmiescie") seg = segs[i];
    }
    if (!seg) seg = findSeg("intersection", "tram");
    if (!seg) return;
    var c = roadCenterX(seg.crossY);
    player.x = c - ROAD_HALF - 18;
    player.y = seg.crossY - 72;
    player.face = 1;
    player.fast = false;
    player.bob = 0.4;
    for (i = 0; i < vehicles.length; i++) {
      var v = vehicles[i];
      if (Math.abs(v.y - seg.crossY) < 6) {
        v.x = c + 36;
        v.dir = -1;
        v.phase = "go";
        v.warned = true;
        v.kind = "tram";
        v.img = "warsaw_tram";
      }
    }
    var sow = makeBoar("sow", c + ROAD_HALF + 36, seg.crossY - 6, c + 16, seg.crossY, { state: "warn", pack: true });
    sow.noLine = true;
    sow.face = -1;
    boars.push(sow);
    for (i = 0; i < 4; i++) {
      var pig = makeBoar("piglet", c + ROAD_HALF + 58 + (i % 2) * 20, seg.crossY - 28 - i * 14, c + 24, seg.crossY, { state: "warn", pig: i, quiet: true, pack: true });
      pig.noLine = true;
      pig.face = -1;
      boars.push(pig);
    }
    say(c - 40, seg.crossY + 58, "Tramwaj dzwoni, a dzik i tak macha", 3.2);
  }

  buildPins();
  updateModes();
  applyOpeningRoute();
  sizeMap();
  resizeGame();
  preloadSprites();
  requestAnimationFrame(frame);

  function rehearse(which) {
    if (!player || screen === "map") return null;
    shotHold = false;
    ended = false;
    screen = "play";
    hud.hidden = false;
    endOv.hidden = true;
    mapScreen.hidden = true;
    cv.hidden = false;
    cv.classList.add("in");
    floatHint.hidden = true;
    floaters = [];
    if (which === "skyline") {
      var y = Math.min(routeLength - 640, Math.max(480, routeLength * 0.62));
      var guard = 0;
      while (guard < 14 && featureNear(y, 150)) { y -= 160; guard++; }
      player.y = y;
      player.x = roadCenterX(y) - 28;
      player.inv = 0;
      player.vx = 0;
      player.vy = 0;
      view.camX = roadCenterX(y);
      view.camY = y;
      var th = themeAt(y);
      var line = th === "ursynow"
        ? "Ursynów wita swoje gwiazdy — i Ciebie"
        : th === "oldtown"
          ? "Zebra lubi spokojne wejście!"
          : th === "river"
            ? "Tramwaj dzwoni, a dzik i tak macha"
            : "Prawie! Dziki już proszą o autograf.";
      say(player.x, player.y + 92, line, 4.2);
      return th;
    }
    if (which === "bonk") {
      var bench = null;
      var i;
      for (i = 0; i < props.length; i++) {
        if (props[i].solid && props[i].img === "warsaw_bench") { bench = props[i]; break; }
      }
      if (!bench) return null;
      clearActors();
      player.x = bench.x - 54;
      player.y = bench.y - 8;
      player.inv = 0;
      player.glanceT = 0.7;
      player.vx = 0;
      player.vy = 0;
      view.camX = roadCenterX(player.y);
      view.camY = player.y;
      var sow = makeBoar("sow", bench.x, bench.y, bench.x, bench.y, { state: "stun", quiet: true });
      sow.stun = 1.15;
      sow.x = bench.x;
      sow.y = bench.y;
      sow.noLine = true;
      boars.push(sow);
      var pig = makeBoar("piglet", bench.x - 34, bench.y + 30, bench.x - 80, bench.y + 18, { state: "scatter", pig: 1, quiet: true });
      pig.scatterT = 0.85;
      pig.scatterDir = -1;
      pig.bumped = true;
      pig.noLine = true;
      pig.face = -1;
      boars.push(pig);
      say(bench.x, bench.y + 58, "Ławka też chce autograf!", 4.2);
      say(pig.x, pig.y + 42, "Kwik! Locha już biegnie z uśmiechem!", 4.2);
      return "bonk";
    }
    return null;
  }

  window.__dziki = {
    screen: function () { return screen; },
    select: function (a, b) {
      startId = a; goalId = b; pickMode = "goal"; updateModes(); refreshRoute();
    },
    pose: pose,
    rehearse: rehearse,
    plant: function (kind, dx, dy, state) {
      var x = player.x + (dx || 0);
      var y = player.y + (dy || 0);
      var b = makeBoar(kind, x, y, x + 36, y - 8, { state: state || "warn", quiet: true, pig: 1 });
      b.noLine = true;
      boars.push(b);
      return { kind: b.kind, state: b.state };
    },
    giveRoll: function () { rollCount += 1; renderHud(); },
    end: function (won) { finish(!!won); },
    version: "2.6",
    music: function () { return musicOn; },
    audio: function () {
      var stats = null;
      if (voiceReady) {
        stats = {
          piglet: bufStats(voices.piglet[0]),
          sow: bufStats(voices.sow[0]),
          alpha: bufStats(voices.alpha[0]),
          squeal: bufStats(voices.squeal && voices.squeal[0]),
          kwik: bufStats(voices.kwik),
          fuk: bufStats(voices.fuk),
          crunch: bufStats(voices.crunch),
          bonk: bufStats(voices.bonk),
          thud: bufStats(voices.thud)
        };
      }
      var ctor = "missing";
      if (AudioCtor && AudioCtor === window.AudioContext) ctor = "standard";
      else if (AudioCtor) ctor = "webkit";
      var session = "";
      try { session = (navigator.audioSession && navigator.audioSession.type) || ""; } catch (e) {}
      return {
        state: AC ? AC.state : "none",
        unlocked: unlocked,
        silentPlayed: silentPlayed,
        mute: mute,
        voices: voiceReady,
        panner: !!(AC && AC.createStereoPanner),
        comp: !!comp,
        warm: !!warm,
        ctor: ctor,
        session: session,
        stats: stats,
        log: sfxLog.slice(),
        route: lastRoute,
        routes: routeLog.slice(),
        webPlays: webPlays,
        htmlPlays: htmlPlays,
        htmlPrimed: htmlPrimed,
        pool: audioPool.length,
        html: htmlEvents.slice(),
        wav: {
          piglet: wavBook.piglet || "",
          sow: wavBook.sow || "",
          alpha: wavBook.alpha || "",
          kwik: wavBook.kwik || "",
          fuk: wavBook.fuk || "",
          bonk: wavBook.bonk || "",
          crunch: wavBook.crunch || "",
          thud: wavBook.thud || "",
          silent: silentWavUrl || ""
        }
      };
    },
    welcome: function () { welcomeChrum(); },
    suspend: function () {
      if (AC && AC.suspend) return AC.suspend();
      return Promise.resolve();
    },
    withoutContext: function (fn) {
      var saved = AC;
      AC = null;
      try { fn(); } finally { AC = saved; }
    },
    sfx: function (name, a, b) {
      var fn = SFX[name];
      if (typeof fn === "function") fn(a, b);
    },
    dropBoars: function () { boars = []; },
    pumpAudio: function (dt) { ambientOinks(dt || 0); },
    clearLog: function () { sfxLog.length = 0; },
    toss: function () { toss(); },
    ram: function () {
      var bench = null, bd = 1e9;
      for (var i = 0; i < props.length; i++) {
        var p = props[i];
        if (!p.solid || (p.img !== "warsaw_bench" && p.img !== "warsaw_barrier")) continue;
        var d = Math.abs(p.y - (player ? player.y : 0)) + Math.abs(p.x - (player ? player.x : 0));
        if (d < bd) { bd = d; bench = p; }
      }
      if (!bench || !player) return null;
      player.x = bench.x - 72;
      player.y = bench.y - 14;
      player.inv = 0;
      player.vx = 0;
      player.vy = 0;
      view.camY = player.y;
      view.camX = roadCenterX(player.y);
      var b = makeBoar("sow", bench.x, bench.y - 40, bench.x, bench.y + 6, { state: "charge", quiet: true });
      b.x = bench.x;
      b.y = bench.y - 30;
      b.t = 0.15;
      b.noLine = true;
      boars.push(b);
      return bench.img;
    },
    sprites: spriteStatus,
    info: function () {
      return {
        screen: screen,
        startId: startId,
        goalId: goalId,
        km: route ? route.km : 0,
        sec: route ? route.sec : 0,
        show: route ? route.show : 0,
        hot: route ? route.hot : false,
        lives: lives,
        dodged: dodged,
        rolls: rollCount,
        progress: player ? player.y / routeLength : 0,
        player: player ? { x: player.x, y: player.y, r: player.r, inv: player.inv, glance: player.glanceT, slow: player.slowT, hop: player.hopT } : null,
        boars: (boars || []).length,
        herd: (boars || []).map(function (b) { return { kind: b.kind, state: b.state, x: b.x, y: b.y }; }),
        bubbles: (floaters || []).map(function (f) { return f.text; }),
        theme: player ? themeAt(player.y) : "",
        signs: (props || []).filter(function (p) { return p.kind === "sign" && p.post; }).map(function (p) { return p.text; }),
        warns: (props || []).filter(function (p) { return p.kind === "warn"; }).length,
        scale: view.scale,
        segments: (segs || []).map(function (s) { return s.type; })
      };
    }
  };
})();
