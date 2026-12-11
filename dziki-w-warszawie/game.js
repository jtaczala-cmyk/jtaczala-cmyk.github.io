/* Dziki w Warszawie — Stop60 preview. Warsaw sidewalk dodge. */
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

  var GW = 430, MID = 215, LEFT = 66, RIGHT = 364;
  var VIEW_W = 430, VIEW_H = 580;
  var SPEED = 205;
  var RISK = ["Niskie", "Średnie", "Wysokie", "Bardzo wysokie"];
  var DIFF = ["Spokojna", "Żwawa", "Gęsta", "Dzika"];
  var MKEY = "s60_dziki_mute";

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
  try { mute = localStorage.getItem(MKEY) === "1"; } catch (e) { mute = false; }

  var view = { w: 800, h: 600, scale: 1, camY: 0 };
  var player, props, rolls, boars, lures, parts, flash, shake;
  var routeLength = 6000, totalMeters = 1000, level = 0, hotRoute = false, duration = 40;
  var lives, dodged, rollCount, rollsGot, playTime, spawnCd, hintT, ended, toastT;
  var keys = {};
  var pointerVec = { x: 0, y: 0 };
  var stickVec = { x: 0, y: 0 };
  var drag = null;
  var stickId = null;
  var lastTs = 0;
  var runToken = 0;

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
    return {
      x: (p.lon - 21.01) * 111.32 * Math.cos(lat0),
      y: (p.lat - 52.23) * 110.57
    };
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
  function fmtM(m) {
    return Math.max(0, Math.round(m)).toLocaleString("pl-PL");
  }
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

  /* ---------- audio ---------- */
  var AC = null, master = null;
  function audio() {
    if (AC) {
      if (AC.state === "suspended") {
        var resumed = AC.resume();
        if (resumed && resumed.catch) resumed.catch(function () {});
      }
      return AC;
    }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain();
      master.gain.value = 0.45;
      master.connect(AC.destination);
    } catch (e) { AC = null; }
    return AC;
  }
  function tone(f, d, type, vol, slide, delay) {
    if (mute || !AC) return;
    var t = AC.currentTime + (delay || 0);
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(Math.max(40, f), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.04);
  }
  function noise(d, vol, fq) {
    if (mute || !AC) return;
    var n = Math.max(1, Math.floor(AC.sampleRate * d));
    var b = AC.createBuffer(1, n, AC.sampleRate);
    var a = b.getChannelData(0);
    for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = b;
    f.type = "lowpass";
    f.frequency.value = fq || 800;
    g.gain.value = vol || 0.2;
    s.connect(f); f.connect(g); g.connect(master);
    s.start();
  }
  var SFX = {
    snort: function () { noise(0.16, 0.18, 380); tone(96, 0.18, "sawtooth", 0.07, 58); tone(150, 0.1, "square", 0.035, 90, 0.04); },
    whoosh: function () { noise(0.2, 0.16, 1600); tone(240, 0.16, "sine", 0.05, 80); },
    bonk: function () { tone(168, 0.12, "square", 0.14, 64); noise(0.08, 0.22, 640); tone(740, 0.09, "triangle", 0.08, 1280, 0.03); },
    pickup: function () { tone(620, 0.08, "triangle", 0.16); tone(880, 0.12, "sine", 0.11, 0, 0.06); },
    toss: function () { noise(0.09, 0.1, 2200); tone(520, 0.1, "sine", 0.07, 280); },
    hit: function () { noise(0.22, 0.32, 520); tone(150, 0.28, "sawtooth", 0.12, 48); },
    fanfare: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.22, "triangle", 0.16, 0, i * 0.09); });
      tone(784, 0.35, "sine", 0.08, 0, 0.4);
      tone(1046, 0.4, "sine", 0.07, 0, 0.48);
    },
    defeat: function () { [392, 349, 311, 262].forEach(function (f, i) { tone(f, 0.24, "triangle", 0.16, f * 0.85, i * 0.12); }); },
    start: function () { [392, 523, 659, 784].forEach(function (f, i) { tone(f, 0.14, "triangle", 0.14, 0, i * 0.07); }); }
  };

  function setMute(m) {
    mute = m;
    try { localStorage.setItem(MKEY, m ? "1" : "0"); } catch (e) {}
    var label = m ? "Włącz dźwięk" : "Wycisz dźwięk";
    var glyph = m ? "🔇" : "🔊";
    [$("muteBtn"), $("muteBtnPlay")].forEach(function (b) {
      if (!b) return;
      b.textContent = glyph;
      b.setAttribute("aria-label", label);
    });
  }
  setMute(mute);
  $("muteBtn").onclick = function () { audio(); setMute(!mute); };
  $("muteBtnPlay").onclick = function () { audio(); setMute(!mute); };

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
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].addEventListener("click", onPinClick);
    }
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
    var hotLine = f.hot ? '<p class="hot-note">Więcej dzików po drodze: ' + f.touched.join(", ") + ".</p>" : "";
    box.innerHTML =
      "<h3>" + a.full + " → " + b.full + "</h3>" +
      '<div class="facts">' +
      "<span>Dystans: " + fmtKm(f.km) + "</span>" +
      "<span>Około " + Math.round(f.sec) + " s</span>" +
      '<span class="risk-' + f.show + '">Trudność: ' + DIFF[f.show] + "</span>" +
      '<span class="risk-' + f.show + '">Ryzyko dzików: ' + RISK[f.show] + "</span>" +
      "</div>" + hotLine;
  }

  $("randomBtn").onclick = function () {
    audio();
    var i = (Math.random() * PLACES.length) | 0;
    var j = (Math.random() * (PLACES.length - 1)) | 0;
    if (j >= i) j++;
    startId = PLACES[i].id;
    goalId = PLACES[j].id;
    pickMode = "goal";
    updateModes();
    refreshRoute();
  };
  $("goBtn").onclick = function () { startRun(); };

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

  function riverX(t) {
    return mapW * (0.575 + Math.sin(t * 2.6) * 0.028 + (t - 0.45) * 0.03);
  }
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
    mapCtx.moveTo(16, 22);
    mapCtx.lineTo(16, 36);
    mapCtx.moveTo(16, 22);
    mapCtx.lineTo(12, 28);
    mapCtx.moveTo(16, 22);
    mapCtx.lineTo(20, 28);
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

  /* ---------- run ---------- */
  function showMap() {
    screen = "map";
    mapScreen.hidden = false;
    cv.hidden = true;
    hud.hidden = true;
    endOv.hidden = true;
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

  function startRun() {
    if (!route) return;
    audio();
    SFX.start();
    setupRun();
    screen = "play";
    mapScreen.hidden = true;
    cv.hidden = false;
    hud.hidden = false;
    endOv.hidden = true;
    resizeGame();
    updatePlayChrome();
    floatHint.hidden = false;
    hintT = 3.2;
  }

  function setupRun() {
    runToken++;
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
    spawnCd = 2.15;
    ended = false;
    flash = 0;
    shake = 0;
    boars = [];
    lures = [];
    parts = [];
    player = { x: MID, y: 48, r: 13, vx: 0, vy: 0, bob: 0, inv: 0 };
    var rng = mulberry32(hashStr(a.id + ">" + b.id));
    props = [];
    var y = 260;
    while (y < routeLength - 520) {
      var leftish = rng() < 0.5;
      var kindRoll = rng();
      var kind = kindRoll < 0.28 ? "bench" : kindRoll < 0.52 ? "tree" : kindRoll < 0.74 ? "bollard" : "stop";
      var span = RIGHT - LEFT;
      var x = leftish ? LEFT + 28 + rng() * span * 0.28 : RIGHT - 28 - rng() * span * 0.28;
      pushProp(kind, x, y + rng() * 30, rng);
      if (rng() < 0.5) {
        var kind2 = rng() < 0.5 ? "tree" : "bench";
        var x2 = leftish ? RIGHT - 36 - rng() * 40 : LEFT + 36 + rng() * 40;
        if (Math.abs(x2 - x) > 96) pushProp(kind2, x2, y + 24 + rng() * 36, rng);
      }
      props.push({ kind: "bush", x: LEFT + 6, y: y + 50, r: 16, solid: false });
      props.push({ kind: "bush", x: RIGHT - 6, y: y + 18, r: 16, solid: false });
      if (rng() < 0.45) props.push({ kind: "metro", x: leftish ? LEFT + 18 : RIGHT - 18, y: y + 80, solid: false });
      y += 230 + rng() * 150;
    }
    rolls = [];
    var ry = 380;
    var guard = 0;
    while (ry < routeLength - 360 && guard < 24) {
      guard++;
      var rx = LEFT + 24 + rng() * (RIGHT - LEFT - 48);
      if (!blocked(rx, ry, 16)) rolls.push({ x: rx, y: ry, got: false, bob: rng() * 6.28 });
      ry += 1280 + rng() * 420;
    }
    $("hudNames").textContent = a.name + " → " + b.name;
    renderHud();
  }

  function pushProp(kind, x, y, rng) {
    if (kind === "bench") props.push({ kind: "bench", x: x, y: y, hw: 26, hh: 10, solid: true });
    else if (kind === "tree") props.push({ kind: "tree", x: x, y: y, r: 12, canopy: 22 + rng() * 6, solid: true });
    else if (kind === "stop") props.push({ kind: "stop", x: x, y: y, hw: 24, hh: 14, solid: true });
    else {
      props.push({ kind: "bollard", x: x, y: y, r: 7, solid: true });
      props.push({ kind: "bollard", x: x + 16, y: y + 8, r: 7, solid: true });
      props.push({ kind: "bollard", x: x - 14, y: y + 6, r: 7, solid: true });
    }
  }

  function blocked(x, y, r) {
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (!p.solid) continue;
      if (Math.abs(p.y - y) > 70 || Math.abs(p.x - x) > 70) continue;
      if (overlaps(x, y, r, p)) return true;
    }
    return false;
  }
  function overlaps(x, y, r, p) {
    if (p.r) return hypot(x - p.x, y - p.y) < r + p.r;
    var nx = clamp(x, p.x - p.hw, p.x + p.hw);
    var ny = clamp(y, p.y - p.hh, p.y + p.hh);
    return hypot(x - nx, y - ny) < r;
  }

  function density() {
    return (1 + level * 0.28) * (hotRoute ? 1.2 : 1);
  }
  function maxAlive() {
    var n = [2, 2, 3, 4][level];
    if (hotRoute && level >= 2) n++;
    return n;
  }

  function nearestBush(side, y) {
    var best = null, bd = 70;
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (p.kind !== "bush") continue;
      if (side === "left" && p.x > MID) continue;
      if (side === "right" && p.x < MID) continue;
      var d = Math.abs(p.y - y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  function makeLine(rng) {
    var fromLeft = rng() < 0.5;
    var y0 = player.y + 220 + rng() * 80;
    if (y0 > routeLength - 240) return null;
    var bush = nearestBush(fromLeft ? "left" : "right", y0);
    var x0 = fromLeft ? LEFT + 10 : RIGHT - 10;
    if (bush) { x0 = bush.x; y0 = Math.max(bush.y, player.y + 150); }
    var aimX = clamp(player.x + (rng() * 30 - 15), LEFT + 24, RIGHT - 24);
    var aimY = player.y + (rng() * 16 - 8);
    var dx = aimX - x0, dy = aimY - y0;
    var len = hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    var x1 = x0, y1 = y0, s;
    for (s = 0; s < 980; s += 6) {
      x1 = x0 + dx * s;
      y1 = y0 + dy * s;
      var crossed = fromLeft ? x1 >= RIGHT + 18 : x1 <= LEFT - 18;
      if (crossed && s > 90) break;
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1, dx: dx, dy: dy };
  }

  function spawnWave() {
    if (player.y > routeLength - 700) return;
    if (boars.length >= maxAlive()) return;
    var rng = Math.random;
    var line = makeLine(rng);
    if (!line) return;
    var type = "warchlak";
    var long = duration >= 48;
    if (long && level >= 1 && rng() < 0.16 && boars.length + 3 <= maxAlive() + 1) type = "wataha";
    else if (rng() < 0.18 + level * 0.08) type = "odyniec";
    if (type === "wataha") {
      var plen = hypot(line.dx, line.dy) || 1;
      var px = -line.dy / plen, py = line.dx / plen;
      for (var k = -1; k <= 1; k++) spawnOne("wataha", line, px * k * 24, py * k * 24, k);
    } else spawnOne(type, line, 0, 0, 0);
  }

  function spawnOne(type, line, ox, oy, pack) {
    var speed = type === "odyniec" ? 250 + level * 18 : type === "wataha" ? 300 + level * 16 : 390 + level * 28;
    var warn = type === "odyniec" ? 0.7 : type === "wataha" ? 0.62 : 0.52;
    var r = type === "odyniec" ? 22 : 16;
    var seg = hypot(line.x1 - line.x0, line.y1 - line.y0) || 1;
    boars.push({
      type: type, r: r, speed: speed, warn: warn, warn0: warn,
      x0: line.x0 + ox, y0: line.y0 + oy, x1: line.x1 + ox, y1: line.y1 + oy,
      x: line.x0 + ox, y: line.y0 + oy, t: 0, len: seg,
      state: "warn", stun: 0, paw: pack, pack: pack,
      hitPlayer: false, counted: false, snorted: false, whooshed: false
    });
  }

  function countBoar(b) {
    if (b.counted) return;
    b.counted = true;
    if (!b.hitPlayer) dodged++;
  }

  function toss() {
    if (screen !== "play" || ended) return;
    if (rollCount <= 0) {
      toast("Brak bułek");
      rollBtn.classList.remove("shake");
      void rollBtn.offsetWidth;
      rollBtn.classList.add("shake");
      return;
    }
    var ix = inputVec().x, iy = inputVec().y;
    if (hypot(ix, iy) < 0.2) { ix = 0; iy = 1; }
    rollCount--;
    var tx = clamp(player.x + ix * 130, LEFT + 16, RIGHT - 16);
    var ty = clamp(player.y + iy * 130, player.y + 36, routeLength - 20);
    lures.push({ x: player.x, y: player.y, sx: player.x, sy: player.y, tx: tx, ty: ty, t: 0, life: 3.3, phase: "fly" });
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

  function update(dt) {
    if (toastT > 0) {
      toastT -= dt;
      if (toastT <= 0) toastEl.classList.remove("show");
    }
    if (screen !== "play") return;
    var iv = inputVec();
    var acc = 1 - Math.exp(-14 * dt);
    player.vx += (iv.x * SPEED - player.vx) * acc;
    player.vy += (iv.y * SPEED - player.vy) * acc;
    var nx = player.x + player.vx * dt;
    var ny = player.y + player.vy * dt;
    if (!blocked(nx, player.y, player.r)) player.x = nx;
    if (!blocked(player.x, ny, player.r)) player.y = ny;
    player.x = clamp(player.x, LEFT + player.r, RIGHT - player.r);
    player.y = clamp(player.y, 20, routeLength);
    if (hypot(player.vx, player.vy) > 24) player.bob += dt * 12;
    if (player.inv > 0) player.inv -= dt;
    playTime += dt;
    if (hintT > 0) {
      hintT -= dt;
      if (hintT <= 0) floatHint.hidden = true;
    }
    if (flash > 0) flash -= dt;
    if (shake > 0) shake -= dt * 18;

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
      }
    }

    for (i = lures.length - 1; i >= 0; i--) {
      var L = lures[i];
      if (L.phase === "fly") {
        L.t += dt / 0.28;
        var u = clamp(L.t, 0, 1);
        L.x = lerp(L.sx, L.tx, u);
        L.y = lerp(L.sy, L.ty, u);
        if (u >= 1) L.phase = "sit";
      } else {
        L.life -= dt;
        if (L.life <= 0) lures.splice(i, 1);
      }
    }
    var lure = null;
    for (i = 0; i < lures.length; i++) if (lures[i].phase === "sit") lure = lures[i];

    spawnCd -= dt;
    var gap = 4.35 / density();
    if (spawnCd <= 0) {
      spawnWave();
      spawnCd = gap * (0.82 + Math.random() * 0.36);
    }

    for (i = boars.length - 1; i >= 0; i--) {
      var b = boars[i];
      if (b.state === "warn") {
        b.warn -= dt;
        b.paw += dt * 10;
        if (!b.snorted) { b.snorted = true; SFX.snort(); }
        if (Math.random() < dt * 10) burst(b.x, b.y, "#d9c7a4", 1);
        if (b.warn <= 0) {
          b.state = "charge";
          if (!b.whooshed) { b.whooshed = true; SFX.whoosh(); }
        }
      } else if (b.state === "charge") {
        var step = b.speed * dt / b.len;
        var nt = b.t + step;
        var bx = b.x0 + (b.x1 - b.x0) * nt;
        var by = b.y0 + (b.y1 - b.y0) * nt;
        if (hitProp(bx, by, b.r * 0.82)) {
          b.state = "stun";
          b.stun = 1.15;
          b.x = bx; b.y = by;
          SFX.bonk();
          burst(bx, by, "#ffe36b", 8);
        } else {
          b.t = nt; b.x = bx; b.y = by;
          if (b.t >= 1) b.state = "leave";
        }
        if (b.state === "charge" && player.inv <= 0 && hypot(b.x - player.x, b.y - player.y) < b.r + player.r - 1) {
          b.hitPlayer = true;
          b.state = "leave";
          lives--;
          player.inv = 1.45;
          flash = 0.28;
          shake = 7;
          SFX.hit();
          var kx = player.x - b.x, ky = player.y - b.y, kd = hypot(kx, ky) || 1;
          var px = player.x + kx / kd * 28, py = player.y + ky / kd * 22;
          if (!blocked(px, player.y, player.r)) player.x = px;
          if (!blocked(player.x, py, player.r)) player.y = py;
          player.x = clamp(player.x, LEFT + player.r, RIGHT - player.r);
          if (lives <= 0) { finish(false); return; }
        }
      } else if (b.state === "stun") {
        b.stun -= dt;
        b.paw += dt * 8;
        if (b.stun <= 0) b.state = "leave";
      } else if (b.state === "lure" || b.state === "eat") {
        if (!lure) b.state = "leave";
        else {
          var ldx = lure.x - b.x, ldy = lure.y - b.y, ld = hypot(ldx, ldy) || 1;
          if (ld > b.r + 8) {
            b.x += ldx / ld * 150 * dt;
            b.y += ldy / ld * 150 * dt;
            b.state = "lure";
          } else {
            b.state = "eat";
            b.paw += dt * 8;
          }
        }
      } else if (b.state === "leave") {
        var side = b.x < MID ? -1 : 1;
        b.x += side * 130 * dt;
        b.y -= 20 * dt;
        if (b.x < LEFT - 40 || b.x > RIGHT + 40 || b.y < player.y - 640) {
          countBoar(b);
          boars.splice(i, 1);
          continue;
        }
      }
      if (lure && (b.state === "warn" || b.state === "charge" || b.state === "leave" || b.state === "stun") && hypot(b.x - lure.x, b.y - lure.y) < 168) {
        b.state = "lure";
      }
    }

    for (i = parts.length - 1; i >= 0; i--) {
      var pt = parts[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 20 * dt;
      if (pt.life <= 0) parts.splice(i, 1);
    }

    if (player.y >= routeLength - 36) finish(true);
    renderHud();
  }

  function hitProp(x, y, r) {
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (!p.solid) continue;
      if (Math.abs(p.y - y) > 60) continue;
      if (overlaps(x, y, r, p)) return true;
    }
    return false;
  }
  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.28, s = 30 + Math.random() * 80;
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45 + Math.random() * 0.3, color: color, r: 2 + Math.random() * 2 });
    }
  }

  function renderHud() {
    var left = totalMeters * (1 - player.y / routeLength);
    $("hudMeters").textContent = fmtM(left);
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
    var show = screen === "play";
    rollBtn.hidden = !show;
    stick.hidden = !(show && wantsStick());
  }

  function finish(won) {
    if (ended) return;
    ended = true;
    screen = won ? "win" : "lose";
    hud.hidden = true;
    floatHint.hidden = true;
    stick.hidden = true;
    rollBtn.hidden = true;
    if (won) SFX.fanfare(); else SFX.defeat();
    var a = route.a, b = route.b;
    var pct = clamp(player.y / routeLength, 0, 1);
    var leftM = Math.max(0, Math.round(totalMeters * (1 - pct)));
    $("endTitle").textContent = won ? "Jesteś na miejscu!" : "Dziki przejęły chodnik!";
    $("endSub").textContent = won
      ? b.full + " wita."
      : "Zostało " + fmtM(leftM) + " m — " + Math.round(pct * 100) + "% trasy za tobą.";
    $("endRank").textContent = won ? warsawRank() : loseQuip();
    var bits = [
      "<span>Trasa: " + a.name + " → " + b.name + "</span>",
      "<span>Czas: " + fmtTime(playTime) + "</span>",
      "<span>Uniknięte: " + dodged + " " + plural(dodged, "dzik", "dziki", "dzików") + "</span>",
      "<span>" + rollsGot + " " + plural(rollsGot, "bułka", "bułki", "bułek") + "</span>"
    ];
    if (!won) bits.push("<span>Do celu: " + fmtM(leftM) + " m</span>");
    else bits.push("<span>Życia: " + lives + "/3</span>");
    $("endStats").innerHTML = bits.join("");
    $("mapBtn").textContent = won ? "Nowa trasa na mapie" : "Wróć na mapę";
    endOv.classList.toggle("win", won);
    endOv.classList.toggle("lose", !won);
    endOv.hidden = false;
  }

  function warsawRank() {
    var goal = route.b, start = route.a;
    if (lives === 3 && dodged >= 6) {
      if (goal.kind === "stadium") return "Zdążył przed pierwszym gwizdkiem";
      if (goal.kind === "palace") return "Iglica widziała ten slalom";
      if (goal.kind === "station") return "Zdążył na swój pociąg";
      if (goal.kind === "oldtown" || start.kind === "oldtown") return "Syrenka kiwa z uznaniem";
      if (goal.id === "bulwary" || start.id === "bulwary") return "Legenda bulwarów";
      if (goal.id === "kabacki" || start.id === "kabacki") return "Leśnik honorowy Lasu Kabackiego";
      if (goal.id === "stoklosy" || start.id === "stoklosy") return "Znajomy z peronu na Stokłosach";
      if (goal.id === "bialoleka" || start.id === "bialoleka") return "Białołęka bez zadyszki";
      return "Cały chodnik jeszcze twój";
    }
    if (dodged >= 12) return "Pogromca watahy";
    if (rollCount >= 3) return "Taktyczna bułka z piekarni";
    if (lives === 1) return "Ostatnie serce, całe miasto";
    if (goal.kind === "palace") return "Iglica widziała ten slalom";
    if (goal.kind === "stadium") return "Zdążył przed pierwszym gwizdkiem";
    if (goal.kind === "station") return "Zdążył na swój pociąg";
    if (goal.kind === "park" || goal.kind === "pond") return "Spokój wart alejek";
    if (goal.kind === "metro") return "Znasz rozkład lepiej niż dzik";
    if (hotRoute) return "Przeszedł tam, gdzie dziki mają meldunek";
    if (dodged >= 4) return "Mistrz slalomu między ławkami";
    return "Spokojny przechodzień z fasonem";
  }
  function loseQuip() {
    var qs = [
      "Następnym razem rzuć bułkę, zanim odyniec ruszy.",
      "Odyniec nie czyta regulaminu parku.",
      "Chodnik był za wąski. Albo dzik za szeroki.",
      "Wataha uznała, że pasy są jej.",
      "Bułka została w plecaku. Szkoda."
    ];
    return qs[(playTime * 10 | 0) % qs.length];
  }

  $("againBtn").onclick = function () { startRun(); };
  $("mapBtn").onclick = function () { showMap(); };

  /* ---------- draw game ---------- */
  function resizeGame() {
    var cssW = window.innerWidth, cssH = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    view.w = cssW;
    view.h = cssH;
    view.scale = Math.min(cssW / VIEW_W, cssH / VIEW_H);
    if (view.scale < 0.2) view.scale = 0.2;
    updatePlayChrome();
  }

  function toScreen(wx, wy) {
    return [
      view.w / 2 + (wx - MID) * view.scale,
      view.h * 0.70 - (wy - view.camY) * view.scale
    ];
  }
  function band(x, y0, y1, w, color) {
    var top = toScreen(x, y1);
    var bot = toScreen(x, y0);
    ctx.fillStyle = color;
    ctx.fillRect(top[0], top[1], w * view.scale, bot[1] - top[1]);
  }

  function drawGame() {
    if (screen === "map") return;
    var won = screen === "win";
    if (won) {
      var bannerY = routeLength - 8;
      view.camY = bannerY - (view.h * 0.34) / view.scale;
    } else view.camY = player.y;

    ctx.save();
    if (shake > 0 && screen === "play") {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    var bg = ctx.createLinearGradient(0, 0, 0, view.h);
    bg.addColorStop(0, "#16382c");
    bg.addColorStop(1, "#0e241c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, view.w, view.h);

    var yAhead = view.camY + (view.h * 0.78) / view.scale + 80;
    var yBehind = view.camY - (view.h * 0.4) / view.scale - 80;
    yAhead = Math.min(routeLength + 180, yAhead);

    band(0, yBehind, yAhead, 48, "#d9c09a");
    band(GW - 48, yBehind, yAhead, 48, "#d9c09a");
    band(48, yBehind, yAhead, 18, "#5ea84e");
    band(GW - 66, yBehind, yAhead, 18, "#5ea84e");
    band(LEFT, yBehind, yAhead, RIGHT - LEFT, "#e7d3a4");
    band(118, yBehind, yAhead, 194, "#4d5964");
    band(112, yBehind, yAhead, 8, "#cbb892");
    band(310, yBehind, yAhead, 8, "#cbb892");

    var plaza0 = routeLength - 430;
    if (yAhead > plaza0) {
      var pTop = Math.max(plaza0, yBehind);
      band(LEFT, pTop, Math.min(yAhead, routeLength + 40), RIGHT - LEFT, "#eadcc0");
    }

    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 14]);
    var a = toScreen(215, yBehind), b = toScreen(215, yAhead);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.setLineDash([]);
    var rail1 = toScreen(186, yBehind), rail2 = toScreen(186, yAhead);
    var rail3 = toScreen(244, yBehind), rail4 = toScreen(244, yAhead);
    ctx.strokeStyle = "rgba(230, 200, 120, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rail1[0], rail1[1]); ctx.lineTo(rail2[0], rail2[1]);
    ctx.moveTo(rail3[0], rail3[1]); ctx.lineTo(rail4[0], rail4[1]);
    ctx.stroke();

    var cw = 560;
    var i0 = Math.floor(yBehind / cw), i1 = Math.floor(yAhead / cw);
    for (var i = i0; i <= i1; i++) {
      var cy = i * cw + 80;
      if (cy > routeLength - 480) continue;
      for (var s = 0; s < 6; s++) {
        var stripe = toScreen(122 + s * 30, cy + 16);
        var stripeB = toScreen(122 + s * 30, cy);
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.fillRect(stripe[0], stripe[1], 16 * view.scale, stripeB[1] - stripe[1]);
      }
    }

    drawBuildings(yBehind, yAhead);

    if (route) drawDestination();

    var list = [];
    for (i = 0; i < props.length; i++) {
      if (props[i].y < yBehind - 40 || props[i].y > yAhead + 40) continue;
      list.push(props[i]);
    }
    list.sort(function (p, q) { return q.y - p.y; });
    for (i = 0; i < list.length; i++) drawProp(list[i]);

    for (i = 0; i < rolls.length; i++) if (!rolls[i].got) drawRoll(rolls[i]);
    for (i = 0; i < lures.length; i++) drawLure(lures[i]);

    for (i = 0; i < boars.length; i++) if (boars[i].state === "warn" || boars[i].state === "charge") drawChargeLine(boars[i]);

    var actors = boars.slice();
    actors.push({ kind: "player", y: player.y });
    actors.sort(function (p, q) { return q.y - p.y; });
    for (i = 0; i < actors.length; i++) {
      if (actors[i].kind === "player") drawPlayer();
      else drawBoar(actors[i]);
    }
    for (i = 0; i < boars.length; i++) {
      if (boars[i].state === "warn") drawBang(boars[i]);
      if (boars[i].state === "stun") drawStars(boars[i]);
    }
    for (i = 0; i < parts.length; i++) {
      var pt = parts[i];
      var sp = toScreen(pt.x, pt.y);
      ctx.globalAlpha = clamp(pt.life * 2, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(sp[0], sp[1], pt.r * view.scale, 0, 6.3);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (flash > 0) {
      ctx.fillStyle = "rgba(210, 40, 40, " + (flash * 0.9).toFixed(3) + ")";
      ctx.fillRect(0, 0, view.w, view.h);
    }
    if (screen === "lose") {
      ctx.fillStyle = "rgba(80, 10, 16, 0.18)";
      ctx.fillRect(0, 0, view.w, view.h);
    }
    ctx.restore();
  }

  function drawBuildings(y0, y1) {
    var tile = 118;
    var a = Math.floor(y0 / tile) - 1;
    var b = Math.floor(y1 / tile) + 1;
    var cols = ["#f2d29a", "#e7b39a", "#f6e7c4", "#e7c8b0", "#d5e0c8", "#f0c47a", "#e8d0be"];
    for (var i = a; i <= b; i++) {
      var by = i * tile;
      if (by > routeLength - 140) continue;
      var sideStreet = ((i % 7) + 7) % 7 === 4;
      drawHouse(6, by + 6, 40, 100, cols[Math.abs(i) % cols.length], hash(i * 3 + 1), true, sideStreet);
      drawHouse(GW - 46, by + 10, 40, 96, cols[Math.abs(i + 2) % cols.length], hash(i * 5 + 4), false, sideStreet && hash(i) > 0.4);
    }
  }
  function drawHouse(x, y, w, h, col, hv, left, gap) {
    var top = toScreen(x, y + h);
    var bw = w * view.scale, bh = h * view.scale;
    if (gap) {
      ctx.fillStyle = "#3e4a54";
      ctx.fillRect(top[0], top[1], bw, bh);
      return;
    }
    var fh = (18 + hv * 26) * view.scale;
    ctx.fillStyle = "rgba(40, 30, 20, 0.18)";
    ctx.fillRect(top[0] + 4, top[1] + 6, bw, bh);
    ctx.fillStyle = shade(col, -18);
    ctx.fillRect(top[0], top[1] - fh, bw, bh + fh);
    ctx.fillStyle = col;
    ctx.fillRect(top[0], top[1] - fh, bw, bh * 0.72);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    var winW = Math.max(3, bw * 0.16), winH = Math.max(4, bh * 0.1);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 2; c++) {
        ctx.fillRect(top[0] + bw * 0.18 + c * bw * 0.38, top[1] - fh + 8 + r * winH * 1.7, winW, winH);
      }
    }
    if (hv > 0.93) {
      ctx.fillStyle = "#b42318";
      ctx.fillRect(top[0], top[1] + bh * 0.45, bw, bh * 0.18);
      ctx.fillStyle = "#fff8ea";
      ctx.font = "700 " + Math.max(8, 9 * view.scale) + 'px "IBM Plex Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PIEKARNIA", top[0] + bw / 2, top[1] + bh * 0.54);
    }
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = clamp((n >> 16) + amt, 0, 255);
    var g = clamp(((n >> 8) & 255) + amt, 0, 255);
    var b = clamp((n & 255) + amt, 0, 255);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function drawProp(p) {
    var s = toScreen(p.x, p.y);
    var sc = view.scale;
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.fillStyle = "rgba(40,30,20,0.2)";
    ctx.beginPath();
    ctx.ellipse(3, 6, (p.r || p.hw || 12) * sc * 0.8, 5 * sc, 0, 0, 6.3);
    ctx.fill();
    if (p.kind === "tree") {
      ctx.fillStyle = "#6b4a2a";
      ctx.fillRect(-3 * sc, -2 * sc, 6 * sc, 14 * sc);
      ctx.fillStyle = "#2f8a3e";
      ctx.beginPath();
      ctx.arc(0, -8 * sc, p.canopy * sc * 0.72, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = "#46a356";
      ctx.beginPath();
      ctx.arc(-6 * sc, -4 * sc, p.canopy * sc * 0.45, 0, 6.3);
      ctx.fill();
    } else if (p.kind === "bench") {
      ctx.fillStyle = "#8a5a32";
      roundRect(-p.hw * sc, -p.hh * sc, p.hw * 2 * sc, p.hh * 2 * sc, 4);
      ctx.fill();
      ctx.fillStyle = "#6b4224";
      ctx.fillRect(-p.hw * sc, -p.hh * sc - 5 * sc, p.hw * 2 * sc, 5 * sc);
    } else if (p.kind === "bollard") {
      ctx.fillStyle = "#2c3038";
      ctx.beginPath();
      ctx.ellipse(0, 0, 7 * sc, 7 * sc, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(-7 * sc, -1.5 * sc, 14 * sc, 3 * sc);
    } else if (p.kind === "stop") {
      ctx.fillStyle = "#d9e4ea";
      roundRect(-p.hw * sc, -p.hh * sc, p.hw * 2 * sc, p.hh * 2 * sc, 3);
      ctx.fill();
      ctx.strokeStyle = "#31414c";
      ctx.lineWidth = 2;
      ctx.strokeRect(-p.hw * sc, -p.hh * sc, p.hw * 2 * sc, p.hh * 2 * sc);
      ctx.fillStyle = "#d23b2e";
      ctx.fillRect(-4 * sc, -p.hh * sc - 16 * sc, 8 * sc, 16 * sc);
      ctx.fillStyle = "#fff";
      ctx.font = "700 " + (8 * sc) + "px Oswald, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("A", 0, -p.hh * sc - 5 * sc);
    } else if (p.kind === "bush") {
      ctx.fillStyle = "#2f7a38";
      ctx.beginPath();
      ctx.arc(-6 * sc, 2 * sc, 12 * sc, 0, 6.3);
      ctx.arc(7 * sc, 1 * sc, 11 * sc, 0, 6.3);
      ctx.arc(0, -4 * sc, 10 * sc, 0, 6.3);
      ctx.fill();
    } else if (p.kind === "metro") {
      drawSubwayArch(sc);
    }
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawRoll(roll) {
    var s = toScreen(roll.x, roll.y + Math.sin(roll.bob) * 2);
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.rotate(Math.sin(roll.bob) * 0.2);
    ctx.fillStyle = "rgba(40,30,20,0.2)";
    ctx.beginPath();
    ctx.ellipse(2, 6 * view.scale, 10 * view.scale, 4 * view.scale, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#e0a04a";
    roundRect(-9 * view.scale, -7 * view.scale, 18 * view.scale, 12 * view.scale, 6 * view.scale);
    ctx.fill();
    ctx.strokeStyle = "#f6e2b0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4 * view.scale, -1 * view.scale);
    ctx.lineTo(5 * view.scale, -1 * view.scale);
    ctx.stroke();
    ctx.restore();
  }
  function drawLure(L) {
    var s = toScreen(L.x, L.y);
    var hop = L.phase === "fly" ? Math.sin(clamp(L.t, 0, 1) * Math.PI) * 18 * view.scale : 0;
    ctx.save();
    ctx.translate(s[0], s[1] - hop);
    ctx.fillStyle = "#e0a04a";
    roundRect(-8 * view.scale, -6 * view.scale, 16 * view.scale, 11 * view.scale, 5);
    ctx.fill();
    ctx.restore();
  }

  function drawChargeLine(b) {
    var a = toScreen(b.x, b.y);
    var c = toScreen(b.x1, b.y1);
    ctx.save();
    ctx.lineCap = "round";
    ctx.setLineDash([7 * view.scale, 6 * view.scale]);
    ctx.lineWidth = (b.type === "odyniec" ? 4 : 3) * view.scale;
    ctx.strokeStyle = b.state === "warn" ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.stroke();
    ctx.strokeStyle = b.type === "odyniec" ? "rgba(120, 32, 24, 0.95)" : b.type === "wataha" ? "rgba(194, 90, 20, 0.95)" : "rgba(210, 59, 46, 0.95)";
    ctx.lineWidth = (b.type === "odyniec" ? 2.6 : 2) * view.scale;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBang(b) {
    var s = toScreen(b.x, b.y + 16);
    var bob = Math.sin(b.paw) * 3;
    var rad = 13 * view.scale;
    ctx.save();
    ctx.translate(s[0], s[1] - 42 * view.scale + bob);
    ctx.fillStyle = "#d23b2e";
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "800 " + (16 * view.scale) + 'px Oswald, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 1);
    ctx.restore();
  }
  function drawStars(b) {
    var s = toScreen(b.x, b.y);
    ctx.save();
    ctx.translate(s[0], s[1] - 20 * view.scale);
    ctx.fillStyle = "#ffe36b";
    for (var i = 0; i < 3; i++) {
      var a = b.paw + i * 2.1;
      drawStar(Math.cos(a) * 14 * view.scale, Math.sin(a) * 8 * view.scale, 6 * view.scale, a);
    }
    ctx.restore();
  }
  function drawStar(x, y, r, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = rot + i * Math.PI / 5;
      var rr = i % 2 === 0 ? r : r * 0.42;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawPlayer() {
    var s = toScreen(player.x, player.y);
    var sc = view.scale * 1.18;
    var lean = clamp(player.vx / SPEED, -1, 1) * 0.35;
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.rotate(lean);
    if (player.inv > 0 && Math.sin(player.inv * 28) > 0) ctx.globalAlpha = 0.4;
    ctx.fillStyle = "rgba(40,30,20,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, 12 * sc, 6 * sc, 0, 0, 6.3);
    ctx.fill();
    var swing = Math.sin(player.bob) * 3 * sc;
    ctx.fillStyle = "#243044";
    ctx.fillRect(-7 * sc, 1 * sc, 4.5 * sc, 9 * sc + swing);
    ctx.fillRect(2.5 * sc, 1 * sc, 4.5 * sc, 9 * sc - swing);
    ctx.fillStyle = "#c23b32";
    roundRect(-11 * sc, -14 * sc, 22 * sc, 18 * sc, 7 * sc);
    ctx.fill();
    ctx.fillStyle = "#f4e4c4";
    ctx.fillRect(-5 * sc, -6 * sc, 10 * sc, 3.5 * sc);
    ctx.fillStyle = "#f1c7a4";
    ctx.beginPath();
    ctx.arc(0, -18 * sc, 8 * sc, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#3a2a22";
    ctx.beginPath();
    ctx.arc(0, -20 * sc, 8 * sc, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#24584a";
    roundRect(-6 * sc, -10 * sc, 12 * sc, 9 * sc, 3 * sc);
    ctx.fill();
    ctx.restore();
  }

  function drawBoar(b) {
    var s = toScreen(b.x, b.y);
    var ang = Math.atan2(-(b.y1 - b.y0), b.x1 - b.x0);
    if (b.state === "warn") ang += Math.sin(b.paw) * 0.08;
    var sc = view.scale * (b.type === "odyniec" ? 1.55 : b.type === "warchlak" ? 1.2 : 1.32);
    var body = b.type === "odyniec" ? "#5c3a2e" : b.type === "wataha" ? "#8a5436" : "#c4885a";
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.rotate(ang);
    ctx.fillStyle = "rgba(40,30,20,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 4 * sc, 16 * sc, 6 * sc, 0, 0, 6.3);
    ctx.fill();
    var step = Math.sin((b.state === "charge" ? b.t * 18 : b.paw) ) * 3 * sc;
    ctx.fillStyle = "#3a2a22";
    ctx.fillRect(-10 * sc, 2 * sc, 4 * sc, 7 * sc + step);
    ctx.fillRect(6 * sc, 2 * sc, 4 * sc, 7 * sc - step);
    ctx.fillRect(-4 * sc, 3 * sc, 3 * sc, 6 * sc - step);
    ctx.fillRect(2 * sc, 3 * sc, 3 * sc, 6 * sc + step);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16 * sc, 10 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 2 * view.scale);
    ctx.strokeStyle = "rgba(40, 22, 12, 0.55)";
    ctx.stroke();
    ctx.fillStyle = b.type === "warchlak" ? "#e7b08a" : "#d9a090";
    ctx.beginPath();
    ctx.ellipse(14 * sc, 1 * sc, 6 * sc, 4.5 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#3a2a22";
    ctx.beginPath();
    ctx.arc(16 * sc, 0, 1.1 * sc, 0, 6.3);
    ctx.arc(16 * sc, 2.4 * sc, 1.1 * sc, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(-4 * sc, -8 * sc, 3.2 * sc, 4 * sc, -0.4, 0, 6.3);
    ctx.ellipse(3 * sc, -8 * sc, 3.2 * sc, 4 * sc, 0.4, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(6 * sc, -2 * sc, 2.1 * sc, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#1c140f";
    ctx.beginPath();
    ctx.arc(6.7 * sc, -2 * sc, 1 * sc, 0, 6.3);
    ctx.fill();
    if (b.type === "odyniec") {
      ctx.strokeStyle = "#f3e6c4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12 * sc, 3 * sc);
      ctx.quadraticCurveTo(18 * sc, 8 * sc, 14 * sc, 1 * sc);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDestination() {
    var s = toScreen(MID, routeLength - 6);
    var sc = view.scale;
    var kind = route.b.kind;
    var title = route.b.full;
    ctx.save();
    ctx.translate(s[0], s[1]);
    ctx.fillStyle = "rgba(40,30,20,0.15)";
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, 90 * sc, 16 * sc, 0, 0, 6.3);
    ctx.fill();
    if (kind === "metro") drawMetroSign(sc, title);
    else if (kind === "palace") drawPalace(sc);
    else if (kind === "stadium") drawStadium(sc);
    else if (kind === "oldtown") drawOldTown(sc);
    else if (kind === "park") drawParkGate(sc, "ŁAZIENKI");
    else if (kind === "pond") drawPondSign(sc);
    else if (kind === "river") drawRiverGate(sc);
    else if (kind === "station") drawStation(sc);
    else if (kind === "houses") drawBlocks(sc);
    else if (kind === "forest") drawForestSign(sc);
    else drawBoard(sc, title);
    ctx.restore();
  }

  function drawBoard(sc, text) {
    ctx.fillStyle = "#1c4a3c";
    roundRect(-110 * sc, -78 * sc, 220 * sc, 54 * sc, 10 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff6e4";
    fitCenter(text, 200 * sc, 16 * sc);
    ctx.fillText(text, 0, -50 * sc);
  }
  function fitCenter(text, maxW, px) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var size = px;
    ctx.font = "700 " + size + 'px "IBM Plex Sans", sans-serif';
    while (size > 9 && ctx.measureText(text).width > maxW) {
      size -= 1;
      ctx.font = "700 " + size + 'px "IBM Plex Sans", sans-serif';
    }
  }
  function drawSubwayArch(sc) {
    ctx.fillStyle = "#5c656e";
    ctx.fillRect(-1.5 * sc, -2 * sc, 3 * sc, 16 * sc);
    ctx.fillStyle = "#1c4a3c";
    ctx.beginPath();
    ctx.moveTo(-10 * sc, -6 * sc);
    ctx.lineTo(-10 * sc, -16 * sc);
    ctx.arc(0, -16 * sc, 10 * sc, Math.PI, 0);
    ctx.lineTo(10 * sc, -6 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f6edd8";
    ctx.beginPath();
    ctx.moveTo(-6 * sc, -8 * sc);
    ctx.lineTo(-6 * sc, -16 * sc);
    ctx.arc(0, -16 * sc, 6 * sc, Math.PI, 0);
    ctx.lineTo(6 * sc, -8 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#243044";
    ctx.fillRect(-5 * sc, -12 * sc, 10 * sc, 1.5 * sc);
    ctx.fillRect(-3.5 * sc, -9.2 * sc, 7 * sc, 1.5 * sc);
  }
  function drawMetroSign(sc, title) {
    ctx.fillStyle = "#cbb892";
    roundRect(-78 * sc, -16 * sc, 156 * sc, 34 * sc, 6 * sc);
    ctx.fill();
    ctx.fillStyle = "#1c4a3c";
    ctx.beginPath();
    ctx.moveTo(-48 * sc, -4 * sc);
    ctx.lineTo(-48 * sc, -46 * sc);
    ctx.arc(0, -46 * sc, 48 * sc, Math.PI, 0);
    ctx.lineTo(48 * sc, -4 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4efe4";
    ctx.beginPath();
    ctx.moveTo(-34 * sc, -4 * sc);
    ctx.lineTo(-34 * sc, -44 * sc);
    ctx.arc(0, -44 * sc, 34 * sc, Math.PI, 0);
    ctx.lineTo(34 * sc, -4 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#31414c";
    for (var step = 0; step < 4; step++) {
      var sw = (20 + step * 10) * sc;
      ctx.fillRect(-sw / 2, (-6 - step * 9) * sc, sw, 3.4 * sc);
    }
    ctx.fillStyle = "#1c4a3c";
    roundRect(-116 * sc, -118 * sc, 232 * sc, 32 * sc, 8 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff6e4";
    fitCenter(title, 210 * sc, 15 * sc);
    ctx.fillText(title, 0, -102 * sc);
  }
  function drawPalace(sc) {
    ctx.fillStyle = "#e6d3a4";
    ctx.fillRect(-54 * sc, -70 * sc, 108 * sc, 70 * sc);
    ctx.fillRect(-36 * sc, -110 * sc, 72 * sc, 44 * sc);
    ctx.fillRect(-20 * sc, -150 * sc, 40 * sc, 44 * sc);
    ctx.fillRect(-8 * sc, -196 * sc, 16 * sc, 50 * sc);
    ctx.beginPath();
    ctx.moveTo(0, -214 * sc);
    ctx.lineTo(-6 * sc, -196 * sc);
    ctx.lineTo(6 * sc, -196 * sc);
    ctx.fill();
    ctx.fillStyle = "#2c3e50";
    ctx.fillRect(-6 * sc, -48 * sc, 12 * sc, 16 * sc);
    for (var i = -2; i <= 2; i++) {
      ctx.fillStyle = "rgba(80,110,140,0.45)";
      ctx.fillRect(-40 * sc + (i + 2) * 18 * sc, -58 * sc, 8 * sc, 14 * sc);
    }
    ctx.fillStyle = "#1c2430";
    roundRect(-78 * sc, -18 * sc, 156 * sc, 24 * sc, 6 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff6e4";
    fitCenter("PAŁAC KULTURY", 140 * sc, 12 * sc);
    ctx.fillText("PAŁAC KULTURY", 0, -6 * sc);
  }
  function drawStadium(sc) {
    ctx.fillStyle = "#c4552a";
    ctx.beginPath();
    ctx.ellipse(0, -40 * sc, 78 * sc, 36 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 220, 180, 0.75)";
    ctx.lineWidth = 2;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -40 * sc, Math.abs(i) * 16 * sc + 10 * sc, 28 * sc, 0, 0, 6.3);
      ctx.stroke();
    }
    ctx.fillStyle = "#f4e4c8";
    ctx.beginPath();
    ctx.ellipse(0, -40 * sc, 28 * sc, 12 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#1c2430";
    roundRect(-108 * sc, -112 * sc, 216 * sc, 28 * sc, 6 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fitCenter("STADION NARODOWY", 200 * sc, 13 * sc);
    ctx.fillText("STADION NARODOWY", 0, -98 * sc);
  }
  function drawOldTown(sc) {
    ctx.fillStyle = "#a3543c";
    ctx.fillRect(-70 * sc, -78 * sc, 22 * sc, 78 * sc);
    ctx.fillRect(48 * sc, -78 * sc, 22 * sc, 78 * sc);
    ctx.fillStyle = "#8d4634";
    ctx.beginPath();
    ctx.moveTo(-78 * sc, -78 * sc);
    ctx.lineTo(-48 * sc, -96 * sc);
    ctx.lineTo(-40 * sc, -78 * sc);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(40 * sc, -78 * sc);
    ctx.lineTo(70 * sc, -96 * sc);
    ctx.lineTo(78 * sc, -78 * sc);
    ctx.fill();
    ctx.fillStyle = "#c4785a";
    ctx.beginPath();
    ctx.arc(0, -20 * sc, 28 * sc, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#6a9cc4";
    ctx.beginPath();
    ctx.arc(0, -24 * sc, 16 * sc, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#1c2430";
    roundRect(-72 * sc, -8 * sc, 144 * sc, 22 * sc, 5 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff6e4";
    fitCenter("STARE MIASTO", 130 * sc, 12 * sc);
    ctx.fillText("STARE MIASTO", 0, 3 * sc);
  }
  function drawParkGate(sc, label) {
    ctx.fillStyle = "#2f7a38";
    ctx.beginPath();
    ctx.arc(-40 * sc, -20 * sc, 22 * sc, 0, 6.3);
    ctx.arc(40 * sc, -24 * sc, 26 * sc, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = "#f4efe4";
    ctx.fillRect(-28 * sc, -52 * sc, 56 * sc, 34 * sc);
    ctx.fillStyle = "#d7c49a";
    ctx.fillRect(-34 * sc, -58 * sc, 68 * sc, 8 * sc);
    for (var i = -1; i <= 1; i++) {
      ctx.fillStyle = "#efe6d2";
      ctx.fillRect(i * 14 * sc - 3 * sc, -48 * sc, 6 * sc, 30 * sc);
    }
    ctx.fillStyle = "#1c4a3c";
    roundRect(-70 * sc, 2 * sc, 140 * sc, 22 * sc, 5 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fitCenter(label, 120 * sc, 12 * sc);
    ctx.fillText(label, 0, 13 * sc);
  }
  function drawPondSign(sc) {
    ctx.fillStyle = "#3d8eb8";
    ctx.beginPath();
    ctx.ellipse(-20 * sc, -16 * sc, 36 * sc, 16 * sc, 0, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = "#2f6a38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24 * sc, -10 * sc);
    ctx.quadraticCurveTo(40 * sc, -40 * sc, 18 * sc, -8 * sc);
    ctx.stroke();
    drawBoard(sc, "PARK SKARYSZEWSKI");
  }
  function drawRiverGate(sc) {
    ctx.fillStyle = "#2e86b5";
    ctx.fillRect(-90 * sc, -28 * sc, 180 * sc, 22 * sc);
    ctx.strokeStyle = "#f4efe4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-90 * sc, -30 * sc);
    ctx.lineTo(90 * sc, -30 * sc);
    ctx.stroke();
    for (var i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 18 * sc, -30 * sc);
      ctx.lineTo(i * 18 * sc, -42 * sc);
      ctx.stroke();
    }
    ctx.fillStyle = "#1c4a3c";
    roundRect(-88 * sc, -78 * sc, 176 * sc, 28 * sc, 6 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff6e4";
    fitCenter("BULWARY WIŚLANE", 160 * sc, 13 * sc);
    ctx.fillText("BULWARY WIŚLANE", 0, -64 * sc);
  }
  function drawStation(sc) {
    ctx.fillStyle = "#d7dee6";
    ctx.fillRect(-70 * sc, -48 * sc, 140 * sc, 48 * sc);
    ctx.fillStyle = "#214e78";
    ctx.fillRect(-78 * sc, -58 * sc, 156 * sc, 12 * sc);
    ctx.beginPath();
    ctx.fillStyle = "#f4efe4";
    ctx.arc(0, -28 * sc, 12 * sc, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = "#1c2430";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -28 * sc);
    ctx.lineTo(0, -36 * sc);
    ctx.moveTo(0, -28 * sc);
    ctx.lineTo(5 * sc, -24 * sc);
    ctx.stroke();
    ctx.fillStyle = "#1c2430";
    roundRect(-80 * sc, 4 * sc, 160 * sc, 22 * sc, 5 * sc);
    ctx.fill();
    ctx.fillStyle = "#ffe36b";
    fitCenter("DWORZEC CENTRALNY", 148 * sc, 11 * sc);
    ctx.fillText("DWORZEC CENTRALNY", 0, 15 * sc);
  }
  function drawBlocks(sc) {
    var cols = ["#f2c14e", "#e07a5f", "#81b29a"];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = cols[i];
      ctx.fillRect((-70 + i * 48) * sc, (-40 - (i === 1 ? 28 : 8)) * sc, 40 * sc, (50 + (i === 1 ? 20 : 0)) * sc);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      for (var r = 0; r < 3; r++) ctx.fillRect((-60 + i * 48) * sc, (-30 - (i === 1 ? 28 : 8) + r * 14) * sc, 8 * sc, 8 * sc);
    }
    ctx.fillStyle = "#1c2430";
    roundRect(-70 * sc, 16 * sc, 140 * sc, 22 * sc, 5 * sc);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fitCenter("BIAŁOŁĘKA", 120 * sc, 13 * sc);
    ctx.fillText("BIAŁOŁĘKA", 0, 27 * sc);
  }
  function drawForestSign(sc) {
    ctx.fillStyle = "#1f5c32";
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 28 * sc, -10 * sc);
      ctx.lineTo(i * 28 * sc - 16 * sc, 8 * sc);
      ctx.lineTo(i * 28 * sc + 16 * sc, 8 * sc);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(i * 28 * sc, -36 * sc);
      ctx.lineTo(i * 28 * sc - 12 * sc, -8 * sc);
      ctx.lineTo(i * 28 * sc + 12 * sc, -8 * sc);
      ctx.fill();
    }
    ctx.fillStyle = "#6b4224";
    ctx.fillRect(-4 * sc, 0, 8 * sc, 22 * sc);
    ctx.fillStyle = "#f4e4c4";
    roundRect(-78 * sc, -70 * sc, 156 * sc, 32 * sc, 6 * sc);
    ctx.fill();
    ctx.fillStyle = "#3b2414";
    fitCenter("LAS KABACKI", 140 * sc, 14 * sc);
    ctx.fillText("LAS KABACKI", 0, -54 * sc);
  }

  /* ---------- input ---------- */
  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    if (k === "m" && !e.repeat) { audio(); setMute(!mute); }
    if (screen !== "play") return;
    if (k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright" || k === " " || k === "w" || k === "a" || k === "s" || k === "d") e.preventDefault();
    if (k === " " && !keys[" "]) toss();
    keys[k] = true;
  });
  window.addEventListener("keyup", function (e) {
    keys[e.key.toLowerCase()] = false;
  });
  window.addEventListener("blur", function () { keys = {}; pointerVec.x = pointerVec.y = 0; stickVec.x = stickVec.y = 0; });

  cv.addEventListener("pointerdown", function (e) {
    if (screen !== "play") return;
    if (e.target !== cv) return;
    cv.setPointerCapture(e.pointerId);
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
    if (screen !== "play") return;
    stick.setPointerCapture(e.pointerId);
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

  window.addEventListener("resize", function () {
    sizeMap();
    resizeGame();
  });
  document.addEventListener("pointerdown", function () { audio(); }, { once: false });

  /* ---------- loop ---------- */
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
    requestAnimationFrame(frame);
  }

  buildPins();
  updateModes();
  refreshRoute();
  sizeMap();
  resizeGame();
  requestAnimationFrame(frame);

  window.__dziki = {
    screen: function () { return screen; },
    select: function (a, b) {
      startId = a; goalId = b; pickMode = "goal"; updateModes(); refreshRoute();
    },
    info: function () {
      var list = [];
      if (boars) {
        for (var i = 0; i < boars.length; i++) {
          var b = boars[i];
          list.push({ type: b.type, state: b.state, x: b.x, y: b.y, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1, r: b.r });
        }
      }
      var obs = [];
      if (props) {
        for (var j = 0; j < props.length; j++) if (props[j].solid) obs.push({ x: props[j].x, y: props[j].y, r: props[j].r || 0, hw: props[j].hw || 0, hh: props[j].hh || 0 });
      }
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
        rollSpots: (rolls || []).filter(function (r) { return !r.got; }).map(function (r) { return { x: r.x, y: r.y }; }),
        progress: player ? player.y / routeLength : 0,
        metersLeft: player ? totalMeters * (1 - player.y / routeLength) : 0,
        player: player ? { x: player.x, y: player.y, r: player.r, inv: player.inv } : null,
        boars: list,
        obstacles: obs,
        left: LEFT,
        right: RIGHT
      };
    }
  };
})();
