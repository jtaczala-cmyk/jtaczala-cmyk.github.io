/* Echo 60 s — original pentatonic Web Audio (no samples). © 2026 Stop60. */
(function () {
  "use strict";
  var L = window.EchoLogic;
  if (!L) return;
  var LANG = window.ECHO_LANG === "en" || window.ECHO_LANG === "pl" ? window.ECHO_LANG : "no";
  var COPY = {
    no: {
      how: "Hør rekkefølgen og gjenta den. 60 sekunder. Første signal kommer med en gang.",
      hint: "Gjenta fargerekkefølgen – ett trykk og du er i gang!",
      start: "START",
      tap: "Trykk START",
      hard: "Vanskelig Echo",
      beat: "Mål å slå: {n} poeng",
      level: "Nivå {n}",
      score: "{n} poeng",
      again: "En gang til",
      mute: "Lyd av",
      unmute: "Lyd på",
      hapticsOn: "Vibrasjon på",
      hapticsOff: "Vibrasjon av",
      challenge: "Utfordre",
      home: "stop60.no",
      sharePreview: "Tekst du kan dele",
      share: "Echo: {score} poeng på 60 s (nivå {level}). Klarer du å slå det? {url}",
      shareZero: "Echo: 0 poeng. Klarer du bedre? {url}",
      time: "Tiden rant ut. Rekken satt nesten.",
      ended: "slutt",
      pbNew: "Ny rekord: {n} poeng!",
      pbGap: "Bare {n} poeng unna rekorden din.",
      pbTie: "Samme som rekorden din.",
      pbFirst: "Første runde er i boks. Rekorden din er {n} poeng.",
      tiers: {
        zero: [
          "Fin start. Neste runde går lettere.",
          "Null nå. Det kommer seg.",
          "Bare en start. Kjør en gang til!"
        ],
        low: [
          "God oppvarming!",
          "Nå er du i gang.",
          "Fin flyt så langt."
        ],
        medium: [
          "Fin serie!",
          "Du er i siget.",
          "Dette sitter bra."
        ],
        high: [
          "Sterkt resultat!",
          "Du er i slag!",
          "Sånn skal det låte."
        ],
        top: [
          "For en serie!",
          "Kjempesterk runde!",
          "Få kommer så langt."
        ]
      }
    },
    en: {
      how: "Hear the row and repeat it. 60 seconds. The first signal starts at once.",
      hint: "Repeat the colour sequence — one tap to play!",
      start: "START",
      tap: "Tap START",
      hard: "Hard Echo",
      beat: "Score to beat: {n}",
      level: "Level {n}",
      score: "{n} points",
      again: "Once more",
      mute: "Mute",
      unmute: "Unmute",
      hapticsOn: "Haptics on",
      hapticsOff: "Haptics off",
      challenge: "Challenge",
      home: "stop60.no",
      sharePreview: "Text to share",
      share: "Echo: {score} points in 60 s (level {level}). Can you beat it? {url}",
      shareZero: "Echo: 0 points. Can you do better? {url}",
      time: "Time ran out. The row was so close.",
      ended: "ended",
      pbNew: "New best: {n} points!",
      pbGap: "Only {n} points off your best.",
      pbTie: "That's the same as your best.",
      pbFirst: "First round done. Your best is {n} points.",
      tiers: {
        zero: [
          "Nice start. The next round will feel easier.",
          "Zero for now. You're just getting going.",
          "That's the warm-up. Have another go."
        ],
        low: [
          "Nice warm-up!",
          "You're finding the tune.",
          "Good start. Keep it rolling."
        ],
        medium: [
          "Lovely run!",
          "You're on a roll.",
          "That one really flowed."
        ],
        high: [
          "Strong score!",
          "You're in great form!",
          "That's a seriously good run."
        ],
        top: [
          "What a run!",
          "A brilliant series!",
          "Not many get that far."
        ]
      }
    },
    pl: {
      how: "Posłuchaj rzędu i powtórz go. 60 sekund. Pierwszy sygnał od razu.",
      hint: "Powtórz kolejność kolorów — jedno kliknięcie i grasz!",
      start: "START",
      tap: "Dotknij START",
      hard: "Trudne Echo",
      beat: "Cel do pobicia: {n} pkt",
      level: "Poziom {n}",
      score: "{n} pkt",
      again: "Zagraj ponownie",
      mute: "Wycisz",
      unmute: "Włącz dźwięk",
      hapticsOn: "Wibracje włączone",
      hapticsOff: "Wibracje wyłączone",
      challenge: "Rzuć wyzwanie",
      home: "stop60.no",
      sharePreview: "Tekst do wysłania",
      share: "Echo: {score} pkt w 60 s (poziom {level}). Pobijesz to? {url}",
      shareZero: "Echo: 0 pkt. Dasz radę lepiej? {url}",
      time: "Czas minął. Rząd był tuż-tuż.",
      ended: "koniec",
      pbNew: "Nowy rekord: {n} pkt!",
      pbGap: "Jeszcze {n} pkt i pobijesz swój rekord.",
      pbTie: "Tyle samo, co Twój rekord.",
      pbFirst: "Pierwsza runda za Tobą. Twój rekord to {n} pkt.",
      tiers: {
        zero: [
          "Dobry start! Następna runda pójdzie gładko.",
          "Spokojnie. Od tego się zaczyna.",
          "Zero na liczniku. Następna będzie Twoja."
        ],
        low: [
          "Niezła rozgrzewka!",
          "Dobra passa!",
          "Coraz lepiej Ci idzie."
        ],
        medium: [
          "Ładna seria!",
          "Forma dopisuje!",
          "Tak trzymać!"
        ],
        high: [
          "Jesteś w formie!",
          "Mocny wynik!",
          "Idzie Ci świetnie!"
        ],
        top: [
          "Ale seria!",
          "Mistrzowska seria!",
          "Mało kto tyle powtórzy."
        ]
      }
    }
  };
  var T = COPY[LANG];
  var HEX = ["#E23B3B", "#2F6BFF", "#1FA971", "#F5C518", "#9B4DCA", "#F0741A"];
  var INK = ["#fff", "#fff", "#fff", "#2A1606", "#fff", "#2A1606"];
  var HOME = LANG === "en" ? "/en/" : LANG === "pl" ? "/pl/" : "/";
  var muted = false, hapticsOn = true;
  try { muted = localStorage.getItem("echo-mute") === "1"; } catch (eMute) {}
  if (window.EchoAudio) muted = EchoAudio.isMuted();
  try {
    var hapStored = localStorage.getItem("echo-haptics");
    if (hapStored === "0") hapticsOn = false;
    else if (hapStored === "1") hapticsOn = true;
    else hapticsOn = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
  } catch (eHap) { hapticsOn = true; }
  var SNAP = "echo-sprint-snap";
  var BEST_KEY = "echo-best";
  var cueTimer = 0;
  var cueAt = 0;
  var foldGuardUntil = 0;
  var startedOnce = false;
  var landingSent = false;
  var roundLive = false;
  var paused = false, pauseAt = 0, pending = [], clockOn = false;
  var phase = "wait", level = 1, seq = [], cursor = 0, score = 0, left = 60;
  var squares = [], inputAt = 0, timer = 0, tickAt = 0, mirror = false, beat = 0, overReason = "";
  var reduce = false;
  try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fill(s, map) {
    return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k] != null ? map[k] : ""; });
  }
  /* Cleared row L scores 2*L, or 2*L+3 when it was fast.
     Running total with no bonus is N*(N+1): one row 2–5, four rows 20,
     six rows from 42, nine rows from 90. */
  function tierOf(points) {
    var n = points | 0;
    if (n <= 0) return "zero";
    if (n < 12) return "low";
    if (n < 42) return "medium";
    if (n < 90) return "high";
    return "top";
  }
  function verdictLine(points, variant) {
    var list = T.tiers[tierOf(points)];
    var i = variant == null
      ? ((Math.random() * list.length) | 0)
      : ((variant % list.length) + list.length) % list.length;
    return list[i];
  }
  function longSeq(iso) {
    var out = [];
    for (var i = 0; i < 16; i++) out = out.concat(L.sequenceFor(L.shiftDate(iso, i * 3)));
    return out;
  }
  function audio() {
    try {
      if (window.EchoAudio) return EchoAudio.unlock();
    } catch (eAudio) {}
    return null;
  }
  function tone(freq, dur, type, vol, slide) {
    if (window.EchoAudio) EchoAudio.tone(freq, dur, type, vol, slide);
  }
  function playNote(id, step) {
    if (window.EchoAudio) EchoAudio.playNote(id, step);
  }
  function playMiss() { if (window.EchoAudio) EchoAudio.playMiss(); }
  function playTap() { if (window.EchoAudio) EchoAudio.playTap(); }
  function buzz(pattern) {
    if (!hapticsOn) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (err) {}
  }
  function bestNow() {
    var stored = 0;
    try { stored = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; } catch (e0) {}
    try {
      if (window.S60Retention && S60Retention.records) {
        var rec = S60Retention.records("echo");
        var n = rec && rec.normal && rec.normal.score ? rec.normal.score : 0;
        if (n > stored) stored = n;
      }
    } catch (e) {}
    return stored;
  }
  function saveBest(points) {
    var best = bestNow();
    if (points > best) {
      try { localStorage.setItem(BEST_KEY, String(points)); } catch (e) {}
      return { best: points, prev: best, isBest: true };
    }
    return { best: best, prev: best, isBest: false };
  }
  function pbLine(points, info) {
    if (!info) return "";
    if (info.isBest && info.prev > 0) return fill(T.pbNew, { n: points });
    if (info.isBest) return fill(T.pbFirst, { n: points });
    if (info.prev > 0 && points === info.prev) return T.pbTie;
    if (info.prev > 0 && points < info.prev) return fill(T.pbGap, { n: info.prev - points });
    return "";
  }
  function paintGap() {
    var el = $("sprintGap");
    if (!el) return;
    var best = bestNow();
    var text = "";
    if (window.S60Retention && S60Retention.liveGapText) text = S60Retention.liveGapText(score, best, false);
    else if (best > 0) text = score > best ? "" : String(best - score);
    el.hidden = !text || phase === "over" || phase === "wait";
    el.textContent = text;
  }
  function setLive(on) {
    document.body.classList.toggle("echo-sprint-live", !!on);
  }
  function saveSnap() {
    if (phase === "wait") return;
    try {
      sessionStorage.setItem(SNAP, JSON.stringify({
        t: Date.now(), phase: phase, level: level, seq: seq, cursor: cursor,
        score: score, left: left, squares: squares, mirror: mirror, overReason: overReason
      }));
    } catch (e) {}
  }
  function readSnap() {
    try {
      var o = JSON.parse(sessionStorage.getItem(SNAP) || "null");
      sessionStorage.removeItem(SNAP);
      if (!o || !o.t || Date.now() - o.t > 120000) return null;
      return o;
    } catch (e) { return null; }
  }
  function paintMute() {
    var b = $("sprintMute");
    if (!b) return;
    b.textContent = muted ? "🔇" : "🔊";
    b.setAttribute("aria-pressed", muted ? "true" : "false");
    b.setAttribute("aria-label", muted ? T.unmute : T.mute);
  }
  function paintHaptics() {
    var b = $("sprintHaptics");
    if (!b) return;
    b.textContent = hapticsOn ? "📳" : "📴";
    b.setAttribute("aria-pressed", hapticsOn ? "true" : "false");
    b.setAttribute("aria-label", hapticsOn ? T.hapticsOff : T.hapticsOn);
  }
  function later(fn, ms) {
    var item = { fn: fn, due: Date.now() + ms, remain: ms, id: 0 };
    pending.push(item);
    if (paused) return item;
    item.id = setTimeout(function () {
      pending = pending.filter(function (x) { return x !== item; });
      if (paused) {
        item.remain = 0;
        pending.push(item);
        return;
      }
      fn();
    }, ms);
    return item;
  }
  function clearPending() {
    pending.forEach(function (item) { clearTimeout(item.id); });
    pending = [];
  }
  function pauseGame() {
    if (paused) return;
    if (phase !== "play" && phase !== "input") return;
    paused = true;
    pauseAt = Date.now();
    clearInterval(timer);
    timer = 0;
    var now = Date.now();
    pending.forEach(function (item) {
      clearTimeout(item.id);
      item.remain = Math.max(0, item.due - now);
    });
    saveSnap();
  }
  function resumeGame() {
    if (!paused) return;
    var now = Date.now();
    if (pauseAt) tickAt += (now - pauseAt);
    paused = false;
    pauseAt = 0;
    var items = pending.slice();
    items.forEach(function (item) {
      var wait = item.remain || 0;
      item.due = now + wait;
      item.id = setTimeout(function () {
        pending = pending.filter(function (x) { return x !== item; });
        if (!paused) item.fn();
      }, wait);
    });
    if (clockOn && (phase === "play" || phase === "input") && !timer) {
      timer = setInterval(clock, 200);
    }
  }
  function onVisibility() {
    if (document.hidden) pauseGame();
    else {
      audio();
      resumeGame();
    }
  }
  function paintUrgency() {
    var clockEl = $("sprintClock");
    var urgent = left <= 5 && left > 0 && phase !== "over" && phase !== "wait";
    document.body.classList.toggle("sprint-final5", urgent);
    if (clockEl) clockEl.classList.toggle("urgent", urgent);
  }
  function gap() { return level >= 8 ? 280 : level >= 4 ? 380 : 500; }
  function $(id) { return document.getElementById(id); }
  function gc(path, title) {
    title = title || path;
    if (window.s60GcCount) {
      try { window.s60GcCount(path, title); } catch (eQ) {}
      return;
    }
    var tries = 0;
    function pixel() {
      try {
        var img = new Image();
        img.src = "https://jtaczala-games.goatcounter.com/count?p=" + encodeURIComponent(path) +
          "&t=" + encodeURIComponent(title) + "&e=true&rnd=" + Math.random().toString(36).slice(2, 7);
      } catch (e2) {}
    }
    function send() {
      if (window.goatcounter && window.goatcounter.count) {
        try { window.goatcounter.count({ path: path, title: title, event: true }); } catch (e) { pixel(); }
        return;
      }
      if (tries++ < 25) {
        setTimeout(send, 120);
        return;
      }
      pixel();
    }
    send();
  }
  function campaignName() {
    try { return String(new URLSearchParams(location.search).get("utm_campaign") || "").replace(/[^\w.\-]+/g, "-").slice(0, 48); } catch (e) { return ""; }
  }
  function sendLanding() {
    if (landingSent) return;
    landingSent = true;
    var camp = campaignName();
    var title = "echo-landing-view · " + LANG + (camp ? " · " + camp : "");
    gc("echo-landing-view", title);
  }
  function sendRoundEnd() {
    var prev = bestNow();
    var delta = score - prev;
    var deltaText = (delta > 0 ? "+" : "") + String(delta);
    var reason = overReason || "end";
    gc("echo-round-end", "echo-round-end · score " + score + " · delta " + deltaText + " · " + reason);
  }
  function markStart() {
    if (startedOnce || window.__echoStarted) return;
    startedOnce = true;
    window.__echoStarted = true;
    gc("echo-start");
  }
  function pageUrl(points) {
    var u = new URL(location.href);
    u.hash = "";
    u.search = "";
    u.searchParams.set("beat", String(points));
    u.searchParams.set("challenge", String(points));
    u.searchParams.set("ref", "share");
    return u.toString().replace(location.origin, "https://stop60.no");
  }
  function expectedIndex() {
    return mirror ? (level - 1 - cursor) : cursor;
  }

  function mount() {
    var h1 = document.querySelector("main h1");
    if (!h1) return;
    var box = $("sprint");
    if (!box) {
      box = document.createElement("section");
      box.id = "sprint";
      box.className = "sprint";
      box.innerHTML =
        '<p class="sprint-clock" id="sprintClock">60</p>' +
        '<p class="sprint-gap" id="sprintGap" hidden></p>' +
        '<div class="sprint-tools"><button type="button" class="sprint-mute" id="sprintMute"></button><button type="button" class="sprint-mute sprint-haptics" id="sprintHaptics"></button></div>' +
        '<p class="sprint-beat" id="sprintBeat" hidden></p>' +
        '<p class="sprint-how"></p>' +
        '<p class="sprint-hint" id="sprintHint"></p>' +
        '<div class="sprint-start-wrap" id="sprintStartWrap">' +
        '<button type="button" class="s60-start" id="sprintStart">START</button>' +
        '<p class="sprint-tap" id="sprintTap"></p>' +
        '</div>' +
        '<div class="sprint-pads" id="sprintPads"></div>' +
        '<label class="sprint-hard"><input type="checkbox" id="sprintHard"> <span></span></label>' +
        '<div class="sprint-card" id="sprintCard" hidden></div>';
      h1.insertAdjacentElement("afterend", box);
    }
    if (box.dataset.bound === "1") return;
    box.dataset.bound = "1";
    box.querySelector(".sprint-how").textContent = T.how;
    $("sprintHint").textContent = T.hint;
    box.querySelector(".sprint-hard span").textContent = T.hard;
    $("sprintStart").textContent = T.start;
    $("sprintTap").textContent = T.tap;
    $("sprintStart").setAttribute("aria-label", T.start);
    var pads = $("sprintPads");
    if (!pads.querySelector("button")) {
      for (var i = 0; i < 6; i++) {
        var b = document.createElement("button");
        b.type = "button";
        b.dataset.id = String(i + 1);
        b.style.background = HEX[i];
        b.style.color = INK[i];
        b.textContent = String(i + 1);
        b.setAttribute("aria-label", String(i + 1));
        var wave = document.createElement("i");
        wave.className = "wave";
        b.appendChild(wave);
        pads.appendChild(b);
      }
    }
    Array.prototype.forEach.call(pads.querySelectorAll("button"), function (pad) {
      pad.addEventListener("pointerdown", onPad);
    });
    function beginFromStart(e) {
      if (e && e.button && e.button !== 0) return;
      if (e && e.cancelable) e.preventDefault();
      if (phase !== "wait") return;
      window.__echoWantStart = 0;
      audio();
      gc("echo-cta-play-click", "echo-cta-play-click · start");
      startRound();
    }
    $("sprintStart").addEventListener("pointerdown", beginFromStart);
    $("sprintStart").addEventListener("pointerup", function (e) {
      if (e && e.cancelable) e.preventDefault();
    });
    $("sprintStart").addEventListener("click", beginFromStart);
    $("sprintStart").addEventListener("touchend", beginFromStart, { passive: false });
    var fold = document.querySelector(".echo-daily-fold");
    if (fold) {
      fold.addEventListener("toggle", function () {
        if (!fold.open) return;
        if (Date.now() > foldGuardUntil) return;
        if (window.matchMedia && window.matchMedia("(min-width: 768px)").matches) return;
        fold.open = false;
      });
    }
    try { mirror = localStorage.getItem("echo-hard") === "1"; } catch (e) {}
    $("sprintHard").checked = mirror;
    $("sprintHard").addEventListener("change", function () {
      mirror = $("sprintHard").checked;
      try { localStorage.setItem("echo-hard", mirror ? "1" : "0"); } catch (e) {}
    });
    var q = 0;
    try { q = parseInt(new URLSearchParams(location.search).get("beat"), 10) || 0; } catch (e2) {}
    beat = q;
    if (beat > 0) {
      var banner = $("sprintBeat");
      banner.hidden = false;
      banner.textContent = fill(T.beat, { n: beat });
    }
    paintMute();
    paintHaptics();
    $("sprintMute").addEventListener("click", function () {
      muted = !muted;
      if (window.EchoAudio) EchoAudio.setMuted(muted);
      else try { localStorage.setItem("echo-mute", muted ? "1" : "0"); } catch (e) {}
      paintMute();
      audio();
      if (!muted && window.EchoAudio) EchoAudio.playUnmute();
    });
    $("sprintHaptics").addEventListener("click", function () {
      hapticsOn = !hapticsOn;
      try { localStorage.setItem("echo-haptics", hapticsOn ? "1" : "0"); } catch (e) {}
      paintHaptics();
      if (hapticsOn) buzz(12);
    });
    document.addEventListener("visibilitychange", onVisibility);
    document.querySelectorAll(".langs a").forEach(function (a) {
      a.addEventListener("click", function () { saveSnap(); });
    });
    ["gesturestart", "gesturechange"].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (document.body.classList.contains("echo-sprint-live") && e.cancelable) e.preventDefault();
      }, { passive: false });
    });
  }

  function stopCue() {
    if (cueTimer) {
      clearInterval(cueTimer);
      cueTimer = 0;
    }
    var pads = document.querySelectorAll("#sprintPads button");
    for (var i = 0; i < pads.length; i++) pads[i].classList.remove("cue");
  }
  function startCue() {
    stopCue();
    var pads = document.querySelectorAll("#sprintPads button");
    if (!pads.length) return;
    function paint() {
      for (var i = 0; i < pads.length; i++) pads[i].classList.toggle("cue", i === cueAt);
      cueAt = (cueAt + 1) % pads.length;
    }
    paint();
    if (reduce) return;
    cueTimer = setInterval(paint, 700);
  }
  function padEl(id) { return document.querySelector('#sprintPads button[data-id="' + id + '"]'); }
  function light(id, dim) {
    var el = padEl(id);
    if (!el) return;
    el.classList.add("on");
    if (dim) el.classList.add("dim");
    later(function () { el.classList.remove("on", "dim"); }, Math.max(180, gap() - 80));
  }
  function wave(id) {
    var el = padEl(id);
    if (!el || reduce) return;
    var w = el.querySelector(".wave");
    w.classList.remove("go");
    void w.offsetWidth;
    w.classList.add("go");
  }

  function keepFocus() {
    document.body.classList.add("echo-focus");
  }
  function revealAfterRound() {
    document.body.classList.remove("echo-focus");
  }
  function showReady() {
    phase = "wait";
    document.body.classList.add("echo-sprint-ready");
    document.body.classList.remove("echo-sprint-over", "echo-sprint-live", "sprint-panic", "sprint-final5");
    var wrap = $("sprintStartWrap");
    if (wrap) wrap.hidden = false;
    $("sprintCard").hidden = true;
    $("sprintPads").hidden = false;
    startCue();
    var clockEl = $("sprintClock");
    clockEl.textContent = "60";
    clockEl.classList.remove("final", "urgent");
    clockEl.removeAttribute("data-end");
    clockEl.removeAttribute("aria-label");
    paintGap();
  }
  function hideReady() {
    document.body.classList.remove("echo-sprint-ready");
    var wrap = $("sprintStartWrap");
    if (wrap) wrap.hidden = true;
    stopCue();
  }

  function startRound() {
    if (phase === "play" || phase === "input") return;
    foldGuardUntil = Date.now() + 500;
    markStart();
    gc("echo-game-start", "echo-game-start · " + LANG);
    hideReady();
    roundLive = true;
    paused = false;
    pauseAt = 0;
    clockOn = false;
    clearPending();
    try { if (window.S60Retention) S60Retention.markPlayed("echo"); } catch (ePlayed) {}
    phase = "play";
    level = 1;
    score = 0;
    left = 60;
    squares = [];
    cursor = 0;
    overReason = "";
    seq = longSeq(L.osloDate(new Date()));
    $("sprintCard").hidden = true;
    $("sprintPads").hidden = false;
    var how = document.querySelector(".sprint-how");
    if (how) how.hidden = false;
    var hard = document.querySelector(".sprint-hard");
    if (hard) hard.hidden = false;
    var clockEl = $("sprintClock");
    clockEl.textContent = "60";
    clockEl.classList.remove("final", "urgent");
    clockEl.removeAttribute("data-end");
    clockEl.removeAttribute("aria-label");
    document.body.classList.remove("sprint-panic", "sprint-final5");
    document.body.classList.remove("echo-sprint-over");
    setLive(true);
    paintGap();
    clearInterval(timer);
    later(function () {
      if (phase === "over") return;
      left = 60;
      tickAt = Date.now();
      clockOn = true;
      timer = setInterval(clock, 200);
      playback();
    }, 500);
  }

  function clock() {
    if (phase === "over" || paused) return;
    var now = Date.now();
    if (now - tickAt >= 1000) {
      tickAt += 1000;
      left -= 1;
      if (left < 0) left = 0;
      $("sprintClock").textContent = String(left);
      paintGap();
      document.body.classList.toggle("sprint-panic", left <= 10 && left > 0 && !reduce);
      paintUrgency();
      if (left <= 5 && left > 0) {
        tone(920, 0.07, "square", 0.16);
        buzz(18);
      } else if (left <= 10 && left > 0) {
        tone(180, 0.04, "square", 0.06);
      }
      if (left <= 0) {
        overReason = "time";
        finish();
      }
    }
  }

  function playback() {
    if (phase === "over") return;
    phase = "play";
    cursor = 0;
    var i = 0;
    var dim = level >= 9;
    function step() {
      if (phase === "over") return;
      if (paused) { later(step, 80); return; }
      if (i >= level) {
        phase = "input";
        cursor = 0;
        inputAt = performance.now();
        return;
      }
      var id = seq[i];
      light(id, dim);
      playNote(id, level);
      i++;
      later(step, gap());
    }
    step();
  }

  function onPad(e) {
    if (e.cancelable) e.preventDefault();
    audio();
    var id = e.currentTarget.dataset.id;
    if (phase === "wait") {
      window.__echoWantStart = 0;
      gc("echo-cta-play-click", "echo-cta-play-click · pad");
      startRound();
      return;
    }
    if (phase !== "input") return;
    playTap();
    wave(id);
    var want = seq[expectedIndex()];
    if (id === want) {
      playNote(id, level);
      buzz(15);
      cursor++;
      if (cursor >= level) {
        var fast = (performance.now() - inputAt) < level * 420;
        score += level * 2 + (fast ? 3 : 0);
        if (fast && left < 60) left += 1;
        squares.push("ok");
        level++;
        $("sprintClock").textContent = String(left);
        paintGap();
        later(playback, 320);
      }
      return;
    }
    playMiss();
    buzz([40, 30, 40]);
    var correct = padEl(want);
    if (correct) {
      correct.classList.add("bad");
      later(function () { correct.classList.remove("bad"); }, 420);
    }
    squares.push("bad");
    overReason = "miss";
    finish();
  }

  function bar() {
    return squares.map(function (s) { return s === "ok" ? "🟩" : "🟥"; }).join("");
  }
  function cleared() {
    return squares.filter(function (s) { return s === "ok"; }).length;
  }
  function tuckShare(card) {
    var pre = card && card.querySelector(".s60nx-preview");
    if (!pre || pre.closest("details")) return;
    var details = document.createElement("details");
    details.className = "sprint-share";
    var summary = document.createElement("summary");
    summary.textContent = T.sharePreview;
    pre.parentNode.insertBefore(details, pre);
    details.appendChild(summary);
    details.appendChild(pre);
  }
  function tuckDock(card) {
    var dock = document.getElementById("s60rt-dock");
    if (!dock || !card) return;
    dock.classList.add("s60rt-in");
    if (dock.parentNode !== card) card.appendChild(dock);
  }
  function shareText() {
    var url = pageUrl(score);
    var text = !score ? fill(T.shareZero, { url: url }) : fill(T.share, { score: score, level: cleared(), url: url });
    if (window.S60Retention) text = S60Retention.decorateCard(text, { name: "Echo", url: url, slug: "echo", score: score });
    return text;
  }
  function finish(variant) {
    if (phase === "over") return;
    phase = "over";
    paused = false;
    pauseAt = 0;
    clockOn = false;
    clearPending();
    clearInterval(timer);
    left = Math.max(0, left | 0);
    score = Math.max(0, score | 0);
    document.body.classList.remove("sprint-panic", "sprint-final5");
    document.body.classList.add("echo-sprint-over");
    revealAfterRound();
    setLive(false);
    paintGap();
    var clockEl = $("sprintClock");
    clockEl.textContent = String(score);
    clockEl.classList.remove("urgent");
    clockEl.classList.add("final");
    clockEl.setAttribute("data-end", T.ended);
    clockEl.setAttribute("aria-label", fill(T.score, { n: score }));
    hideReady();
    $("sprintPads").hidden = true;
    var how = document.querySelector(".sprint-how");
    if (how) how.hidden = true;
    var hard = document.querySelector(".sprint-hard");
    if (hard) hard.hidden = true;
    var card = $("sprintCard");
    var url = pageUrl(score);
    card.hidden = false;
    card.innerHTML = "";
    var h = document.createElement("h2");
    h.id = "sprintVerdict";
    h.dataset.tier = tierOf(score);
    h.textContent = verdictLine(score, variant);
    var scoreLine = document.createElement("p");
    scoreLine.className = "sprint-note";
    scoreLine.textContent = fill(T.score, { n: score });
    var squaresEl = document.createElement("p");
    squaresEl.className = "sprint-bar";
    squaresEl.textContent = bar() || "🟩";
    var note = document.createElement("p");
    note.className = "sprint-note";
    note.textContent = overReason === "time" ? T.time : "";
    var row = document.createElement("div");
    row.className = "row";
    var again = document.createElement("button");
    again.type = "button";
    again.id = "sprintAgain";
    again.textContent = T.again;
    again.addEventListener("click", function () {
      gc("echo-replay-click", "echo-replay-click · " + LANG);
      gc("replay-echo");
      startRound();
    });
    var chal = document.createElement("button");
    chal.type = "button";
    chal.id = "chalBtn";
    chal.textContent = T.challenge;
    chal.addEventListener("click", function () {
      gc("challenge-echo");
      var text = shareText();
      if (navigator.share) {
        navigator.share({ title: "Echo", text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
    });
    var home = document.createElement("a");
    home.className = "home";
    home.href = HOME;
    var mark = document.createElement("img");
    mark.src = "/assets/logo-round.svg";
    mark.width = 18;
    mark.height = 18;
    mark.alt = "";
    var homeLabel = document.createElement("span");
    homeLabel.textContent = T.home;
    home.appendChild(mark);
    home.appendChild(homeLabel);
    row.appendChild(again);
    row.appendChild(chal);
    row.appendChild(home);
    card.appendChild(h);
    card.appendChild(scoreLine);
    if (roundLive) {
      sendRoundEnd();
      roundLive = false;
    }
    var pb = saveBest(score);
    var pbText = pbLine(score, pb);
    if (pbText) {
      var pbEl = document.createElement("p");
      pbEl.className = "sprint-pb";
      pbEl.id = "sprintPb";
      pbEl.textContent = pbText;
      card.appendChild(pbEl);
    }
    card.appendChild(squaresEl);
    if (note.textContent) card.appendChild(note);
    card.appendChild(row);
    if (window.S60Retention) {
      S60Retention.onRematch(null, "");
      var noted = S60Retention.noteScore("echo", "normal", score, { root: card, silent: true });
      if (noted && noted.isBest) buzz([30, 50, 30]);
      S60Retention.attach(card, { skipScore: true });
    }
    if (window.S60Next && S60Next.show) {
      card.setAttribute("data-s60-share", shareText());
      card.setAttribute("data-s60-url", url);
      S60Next.show({ root: card, text: shareText(), url: url, score: score, name: "Echo" });
    }
    tuckShare(card);
    setTimeout(function () { tuckDock(card); tuckShare(card); }, 0);
    var sprint = $("sprint");
    if (sprint && window.matchMedia && window.matchMedia("(max-width: 767px)").matches) {
      var header = document.querySelector("header.top");
      var y = sprint.getBoundingClientRect().top + window.scrollY - ((header && header.offsetHeight) || 0) - 4;
      window.scrollTo(0, Math.max(0, y));
    }
    try { again.focus({ preventScroll: true }); } catch (eFocus) { try { again.focus(); } catch (eFocus2) {} }
  }

  function forceScore(points, variant) {
    var n = parseInt(points, 10);
    if (!isFinite(n) || n < 0) n = 0;
    score = n;
    squares = [];
    var remain = n;
    var step = 1;
    while (remain >= step * 2 && step < 30) {
      remain -= step * 2;
      squares.push("ok");
      step++;
    }
    overReason = "";
    phase = "input";
    finish(variant == null ? undefined : variant);
  }
  window.EchoSprint = {
    tierOf: tierOf,
    forceScore: forceScore,
    tiers: function () { return T.tiers; },
    start: function () {
      var dlg = document.getElementById("end");
      if (dlg && dlg.open && dlg.close) dlg.close();
      var sprint = document.getElementById("sprint");
      if (sprint) sprint.scrollIntoView({ block: "center" });
      startRound();
    }
  };

  function restoreSnap(snap) {
    if (!snap || !snap.seq || !snap.seq.length) return false;
    seq = snap.seq;
    level = snap.level || 1;
    score = snap.score || 0;
    left = snap.left == null ? 60 : snap.left;
    squares = Array.isArray(snap.squares) ? snap.squares : [];
    cursor = snap.cursor || 0;
    mirror = !!snap.mirror;
    overReason = snap.overReason || "";
    if ($("sprintHard")) $("sprintHard").checked = mirror;
    if (snap.phase === "over") {
      phase = "input";
      finish();
      return true;
    }
    hideReady();
    roundLive = true;
    paused = false;
    phase = "play";
    $("sprintCard").hidden = true;
    $("sprintPads").hidden = false;
    var how = document.querySelector(".sprint-how");
    if (how) how.hidden = false;
    var hard = document.querySelector(".sprint-hard");
    if (hard) hard.hidden = false;
    $("sprintClock").textContent = String(left);
    $("sprintClock").classList.remove("final", "urgent");
    document.body.classList.remove("echo-sprint-over");
    setLive(true);
    paintGap();
    clearInterval(timer);
    tickAt = Date.now();
    clockOn = true;
    timer = setInterval(clock, 200);
    paintUrgency();
    if (snap.phase === "input") {
      phase = "input";
      inputAt = performance.now();
    } else {
      playback();
    }
    return true;
  }

  function boot() {
    mount();
    if (!$("sprint")) return;
    keepFocus();
    sendLanding();
    if (restoreSnap(readSnap())) return;
    showReady();
    if (window.__echoWantStart) {
      window.__echoWantStart = 0;
      gc("echo-cta-play-click", "echo-cta-play-click · start");
      startRound();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
