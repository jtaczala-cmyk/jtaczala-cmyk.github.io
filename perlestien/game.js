/* Perlestien / Pearl Path / Perłowa ścieżka */
(function () {
  "use strict";
  var L = window.PerleLogic;
  var LANG = window.PERLE_LANG === "en" || window.PERLE_LANG === "pl" ? window.PERLE_LANG : "no";
  var KEY = "perlestien.v1";
  var COPY = {
    no: {
      title: "Perlestien",
      lead: "Trekk en sti gjennom alle rutene. Perlene må komme i rekkefølge.",
      tap: "Trykk START",
      daily: "Dagens sti",
      practice: "Øving",
      time: "Tid",
      moves: "Trekk",
      reset: "Nullstill",
      hint: "Hint",
      mute: "Lyd",
      muted: "Lyd av",
      undo: "Angre",
      nextPearl: "Neste perle: {n}",
      hintOn: "Neste rute lyser. Følg den.",
      hintBack: "Stien gikk feil vei. Dra tilbake, eller nullstill.",
      solvedFast: "For en fart!",
      solvedGood: "Du er i form!",
      solved: "Bra jobba!",
      solvedSlow: "Du klarte det — raskere i morgen?",
      record: "Ny rekord på denne størrelsen!",
      beat: "Klarer du å slå tiden din?",
      again: "Spill igjen",
      newBoard: "Ny sti",
      share: "Del resultatet",
      copied: "Kopiert. Lim det inn hos en venn.",
      tomorrow: "I morgen ligger en ny sti klar, lik for alle.",
      streakOne: "Serie: 1 dag",
      streak: "Serie: {n} dager",
      love: "Spill laget av lidenskap",
      privacy: "Personvern",
      size: "{n}×{n}",
      dailyDone: "Dagens sti er løst. En ny kommer i morgen."
    },
    en: {
      title: "Pearl Path",
      lead: "Draw one path through every square. The pearls must come in order.",
      tap: "Tap START",
      daily: "Today's path",
      practice: "Practice",
      time: "Time",
      moves: "Moves",
      reset: "Reset",
      hint: "Hint",
      mute: "Sound",
      muted: "Muted",
      undo: "Undo",
      nextPearl: "Next pearl: {n}",
      hintOn: "The next square is lit. Follow it.",
      hintBack: "The path left the trail. Drag back, or reset.",
      solvedFast: "What a pace!",
      solvedGood: "You're on form!",
      solved: "Well done!",
      solvedSlow: "Solved — faster tomorrow?",
      record: "A new record for this size!",
      beat: "Can you beat your time?",
      again: "Play again",
      newBoard: "New path",
      share: "Share result",
      copied: "Copied. Paste it to a friend.",
      tomorrow: "Tomorrow a new path is ready, the same for everyone.",
      streakOne: "Streak: 1 day",
      streak: "Streak: {n} days",
      love: "Games made out of passion",
      privacy: "Privacy",
      size: "{n}×{n}",
      dailyDone: "Today's path is solved. A new one comes tomorrow."
    },
    pl: {
      title: "Perłowa ścieżka",
      lead: "Poprowadź jedną ścieżkę przez wszystkie pola. Perły muszą iść po kolei.",
      tap: "Naciśnij START",
      daily: "Ścieżka dnia",
      practice: "Ćwiczenie",
      time: "Czas",
      moves: "Ruchy",
      reset: "Od nowa",
      hint: "Podpowiedź",
      mute: "Dźwięk",
      muted: "Cisza",
      undo: "Cofnij",
      nextPearl: "Następna perła: {n}",
      hintOn: "Następne pole świeci. Idź za nim.",
      hintBack: "Ścieżka zeszła z tropu. Cofnij palcem albo zacznij od nowa.",
      solvedFast: "Ale tempo!",
      solvedGood: "Jesteś w formie!",
      solved: "Dobra robota!",
      solvedSlow: "Udało się — jutro szybciej?",
      record: "Nowy rekord na tej planszy!",
      beat: "Pobijesz ten czas?",
      again: "Jeszcze raz",
      newBoard: "Nowa ścieżka",
      share: "Udostępnij wynik",
      copied: "Skopiowane. Wklej to znajomemu.",
      tomorrow: "Jutro czeka nowa ścieżka, ta sama dla wszystkich.",
      streakOne: "Seria: 1 dzień",
      streakFew: "Seria: {n} dni",
      streak: "Seria: {n} dni",
      love: "Gry tworzone z pasji",
      privacy: "Prywatność",
      size: "{n}×{n}",
      dailyDone: "Dzisiejsza ścieżka rozwiązana. Jutro będzie nowa."
    }
  };
  var T = COPY[LANG];
  var PATH = LANG === "en" ? "/perlestien/en/" : LANG === "pl" ? "/perlestien/pl/" : "/perlestien/";
  var PRIV = LANG === "en" ? "/perlestien/en/privacy/" : LANG === "pl" ? "/perlestien/prywatnosc/" : "/perlestien/personvern/";

  var canvas = document.getElementById("board");
  var menu = document.getElementById("menu");
  var end = document.getElementById("end");
  var state = {
    mode: "daily",
    puzzle: null,
    trail: [],
    moves: 0,
    startedAt: 0,
    elapsed: 0,
    running: false,
    hintCell: -1,
    muted: true,
    haptics: true,
    won: false
  };
  var layout = { x: 0, y: 0, cell: 0, n: 5 };
  var audioCtx = null;
  var save = load();

  function $(id) { return document.getElementById(id); }
  function fmt(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(s / 60);
    s = s % 60;
    return m + ":" + String(s).padStart(2, "0");
  }
  function gc(path) {
    var tries = 0;
    (function send() {
      if (window.goatcounter && window.goatcounter.count) {
        try { window.goatcounter.count({ path: path, title: path, event: true }); } catch (e) {}
        return;
      }
      if (tries++ < 20) setTimeout(send, 250);
    })();
  }
  function load() {
    var blank = { muted: true, solved: 0, best: {}, daily: {}, streak: 0, bestStreak: 0, lastDaily: "" };
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!o || typeof o !== "object") return blank;
      o.best = o.best || {};
      o.daily = o.daily || {};
      if (typeof o.muted !== "boolean") o.muted = true;
      return o;
    } catch (e) { return blank; }
  }
  function store() {
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
  }
  function buzz(ms) {
    if (!state.haptics) return;
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }
  function tone(freq, dur, type) {
    if (state.muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.value = 0.0001;
      o.connect(g); g.connect(audioCtx.destination);
      var now = audioCtx.currentTime;
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now); o.stop(now + dur + 0.02);
    } catch (e) {}
  }
  function today() {
    if (window.S60Retention && S60Retention.playDate) return S60Retention.playDate();
    return L.osloDate();
  }
  function fitBoard() {
    var stage = document.querySelector(".stage");
    if (!stage || !canvas) return;
    var size = Math.floor(Math.min(stage.clientWidth - 4, stage.clientHeight - 4, window.innerWidth - 8));
    if (size < 180) size = 180;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
  }
  function resize() { fitBoard(); draw(); }
  function cellAt(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    var x = clientX - r.left;
    var y = clientY - r.top;
    var n = layout.n;
    var c = Math.floor((x - layout.x) / layout.cell);
    var row = Math.floor((y - layout.y) / layout.cell);
    if (c < 0 || row < 0 || c >= n || row >= n) return -1;
    return row * n + c;
  }
  function startClock() {
    if (state.running) return;
    state.running = true;
    state.startedAt = Date.now() - state.elapsed;
  }
  function tick() {
    if (state.running && !state.won) state.elapsed = Date.now() - state.startedAt;
    $("timeV").textContent = fmt(state.elapsed);
    $("movesV").textContent = String(state.moves);
    var need = state.puzzle ? L.nextNeeded(state.trail, state.puzzle.marks) : 1;
    $("needV").textContent = T.nextPearl.replace("{n}", String(Math.min(need, state.puzzle ? state.puzzle.last : 1)));
    requestAnimationFrame(tick);
  }
  function paintHud() {
    $("sizeV").textContent = state.puzzle ? T.size.split("{n}").join(String(state.puzzle.n)) : "";
    $("modeDaily").setAttribute("aria-pressed", state.mode === "daily" ? "true" : "false");
    $("modePractice").setAttribute("aria-pressed", state.mode === "practice" ? "true" : "false");
    $("muteBtn").textContent = state.muted ? T.muted : T.mute;
  }
  function newPuzzle(mode) {
    state.mode = mode || state.mode;
    state.trail = [];
    state.moves = 0;
    state.elapsed = 0;
    state.running = false;
    state.hintCell = -1;
    state.won = false;
    $("hintLine").textContent = "";
    if (state.mode === "daily") state.puzzle = L.dailyPuzzle(today());
    else state.puzzle = L.practicePuzzle(save.solved || 0, Date.now());
    paintHud();
    draw();
    if (window.__perleTest) window.__perle = state;
  }
  function tryCell(cell) {
    if (state.won || cell < 0 || !state.puzzle) return;
    var trail = state.trail;
    if (trail.length && cell === trail[trail.length - 1]) return;
    if (trail.length >= 2 && cell === trail[trail.length - 2]) {
      trail.pop();
      state.hintCell = -1;
      tone(320, 0.06, "triangle");
      draw();
      return;
    }
    if (!L.canEnter(cell, trail, state.puzzle)) {
      if (!trail.length && state.puzzle.marks[cell] !== 1) buzz(18);
      return;
    }
    trail.push(cell);
    state.moves++;
    state.hintCell = -1;
    startClock();
    if (state.puzzle.marks[cell]) { tone(520 + state.puzzle.marks[cell] * 30, 0.09); buzz(12); }
    else tone(380, 0.04, "triangle");
    draw();
    if (L.isSolved(trail, state.puzzle)) finish();
  }
  function finish() {
    state.won = true;
    state.running = false;
    state.elapsed = Date.now() - (state.startedAt || Date.now());
    var sec = Math.max(1, Math.round(state.elapsed / 1000));
    var sizeKey = String(state.puzzle.n);
    var prev = save.best[sizeKey];
    var isRecord = !prev || sec < prev;
    if (isRecord) save.best[sizeKey] = sec;
    save.solved = (save.solved || 0) + 1;
    var iso = today();
    if (state.mode === "daily") {
      save.daily[iso] = { time: sec, moves: state.moves, n: state.puzzle.n };
      if (save.lastDaily !== iso) {
        var y = new Date(iso + "T12:00:00Z");
        y.setUTCDate(y.getUTCDate() - 1);
        var yIso = y.toISOString().slice(0, 10);
        save.streak = save.lastDaily === yIso ? (save.streak || 0) + 1 : 1;
        save.bestStreak = Math.max(save.bestStreak || 0, save.streak);
        save.lastDaily = iso;
      }
    }
    store();
    tone(660, 0.12); setTimeout(function () { tone(880, 0.16); }, 120);
    buzz(30);
    gc(state.mode === "daily" ? "perlestien-daily-win" : "perlestien-practice-win");
    try { if (window.S60Retention) { S60Retention.markPlayed("perlestien"); S60Retention.noteScore("perlestien", state.mode === "daily" ? "daily" : "practice", sec, { lower: true }); S60Retention.noteRoundDone("perlestien", sec); } } catch (e) {}
    showEnd(sec, isRecord);
  }
  function verdict(sec) {
    var cells = state.puzzle.n * state.puzzle.n;
    if (sec <= cells * 1.2) return T.solvedFast;
    if (sec <= cells * 2) return T.solvedGood;
    if (sec <= cells * 3.2) return T.solved;
    return T.solvedSlow;
  }
  function streakText(n) {
    if (!n) return "";
    if (n === 1) return T.streakOne;
    return T.streak.replace("{n}", String(n));
  }
  function compactEnd() {
    var card = end.querySelector(".card");
    if (!card) return;
    var boxes = card.querySelectorAll(".s60nx");
    for (var b = 1; b < boxes.length; b++) boxes[b].remove();
    var hide = card.querySelectorAll(".row, .love, .small, #endStreak, .s60B, .s60F");
    for (var i = 0; i < hide.length; i++) {
      hide[i].hidden = true;
      hide[i].style.display = "none";
    }
  }
  function showEnd(sec, isRecord) {
    $("endTitle").textContent = verdict(sec);
    $("endTime").textContent = T.time + ": " + fmt(state.elapsed);
    $("endMoves").textContent = T.moves + ": " + state.moves;
    $("endRecord").textContent = isRecord ? T.record : T.beat;
    $("endNext").textContent = state.mode === "daily" ? T.tomorrow : T.dailyDone;
    var st = save.streak || 0;
    $("endStreak").textContent = streakText(st);
    $("endStreak").hidden = true;
    end.hidden = false;
    try {
      if (window.S60Next && S60Next.show) {
        S60Next.show({ root: end.querySelector(".card"), ownShare: true, name: T.title, score: fmt(state.elapsed) });
      }
    } catch (e) {}
    compactEnd();
    setTimeout(compactEnd, 50);
  }
  function shareText() {
    var iso = today();
    var line = T.title + " " + iso + "\n" + fmt(state.elapsed) + " · " + state.moves + "\nhttps://stop60.no" + PATH;
    try {
      if (window.S60Retention && S60Retention.decorateCard) {
        line = S60Retention.decorateCard(line, { name: T.title, url: "https://stop60.no" + PATH, slug: "perlestien", score: fmt(state.elapsed) });
      }
    } catch (e) {}
    return line;
  }
  function draw() {
    if (!state.puzzle) return;
    var css = canvas.clientWidth || 320;
    var n = state.puzzle.n;
    var pad = css * 0.045;
    var cell = (css - pad * 2) / n;
    layout = { x: pad, y: pad, cell: cell, n: n };
    if (canvas.dataset.n !== String(n)) {
      canvas.dataset.n = String(n);
      canvas.innerHTML = "";
      canvas.style.setProperty("--n", String(n));
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "trail");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("preserveAspectRatio", "none");
      var outer = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      outer.setAttribute("class", "trail-outer");
      var inner = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      inner.setAttribute("class", "trail-inner");
      svg.appendChild(outer);
      svg.appendChild(inner);
      canvas.appendChild(svg);
      for (var i = 0; i < n * n; i++) {
        var cellEl = document.createElement("div");
        cellEl.className = "cell";
        cellEl.dataset.i = String(i);
        canvas.appendChild(cellEl);
      }
    }
    var cells = canvas.querySelectorAll(".cell");
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var id = r * n + c;
        var el = cells[id];
        var mark = state.puzzle.marks[id];
        el.className = "cell" + ((r + c) % 2 ? " alt" : "") + (state.trail.indexOf(id) >= 0 ? " on" : "") + (state.hintCell === id ? " hint" : "") + (mark ? " has-pearl" : "");
        if (mark) {
          el.innerHTML = '<span class="pearl' + (state.trail.indexOf(id) >= 0 ? " lit" : "") + '">' + mark + "</span>";
        } else el.innerHTML = "";
      }
    }
    var pts = state.trail.map(function (id) {
      var col = id % n, row = (id / n) | 0;
      var x = ((pad + col * cell + cell / 2) / css) * 100;
      var y = ((pad + row * cell + cell / 2) / css) * 100;
      return x.toFixed(2) + "," + y.toFixed(2);
    }).join(" ");
    canvas.querySelector(".trail-outer").setAttribute("points", pts);
    canvas.querySelector(".trail-inner").setAttribute("points", pts);
  }

  var drawing = false;
  function onDown(ev) {
    if (menu && !menu.hidden) return;
    if (end && !end.hidden) return;
    drawing = true;
    canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
    tryCell(cellAt(ev.clientX, ev.clientY));
    ev.preventDefault();
  }
  function onMove(ev) {
    if (!drawing) return;
    tryCell(cellAt(ev.clientX, ev.clientY));
    ev.preventDefault();
  }
  function onUp() { drawing = false; }

  function bootPlay() {
    menu.hidden = true;
    state.muted = !!save.muted;
    if (!state.muted) tone(440, 0.05);
    gc("perlestien-start");
    try { if (window.S60Retention) S60Retention.markPlayed("perlestien"); } catch (e) {}
    newPuzzle(state.mode);
    resize();
  }

  $("startBtn").addEventListener("click", bootPlay);
  $("resetBtn").addEventListener("click", function () {
    state.trail = [];
    state.moves = 0;
    state.elapsed = 0;
    state.running = false;
    state.hintCell = -1;
    state.won = false;
    $("hintLine").textContent = "";
    draw();
  });
  $("undoBtn").addEventListener("click", function () {
    if (state.won || !state.trail.length) return;
    state.trail.pop();
    state.hintCell = -1;
    draw();
  });
  $("hintBtn").addEventListener("click", function () {
    if (!state.puzzle || state.won) return;
    gc("perlestien-hint");
    if (!L.solutionPrefix(state.trail, state.puzzle)) {
      $("hintLine").textContent = T.hintBack;
      state.hintCell = -1;
    } else {
      state.hintCell = state.puzzle.path[state.trail.length];
      $("hintLine").textContent = T.hintOn;
      tone(740, 0.08);
    }
    draw();
  });
  $("muteBtn").addEventListener("click", function () {
    state.muted = !state.muted;
    save.muted = state.muted;
    store();
    paintHud();
    if (!state.muted) tone(500, 0.06);
  });
  $("modeDaily").addEventListener("click", function () {
    if (menu.hidden) newPuzzle("daily");
    else state.mode = "daily";
    paintHud();
  });
  $("modePractice").addEventListener("click", function () {
    if (menu.hidden) newPuzzle("practice");
    else state.mode = "practice";
    paintHud();
  });
  $("againBtn").addEventListener("click", function () {
    end.hidden = true;
    newPuzzle(state.mode === "daily" ? "practice" : "practice");
    gc("perlestien-rematch");
  });
  $("dailyBtn").addEventListener("click", function () {
    end.hidden = true;
    newPuzzle("daily");
  });
  $("shareBtn").addEventListener("click", function () {
    var text = shareText();
    gc("perlestien-share");
    function ok() {
      $("toast").hidden = false;
      $("toast").textContent = T.copied;
      setTimeout(function () { $("toast").hidden = true; }, 1800);
    }
    if (navigator.share) {
      navigator.share({ text: text }).then(ok).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {});
    }
  });

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("touchmove", function (ev) { ev.preventDefault(); }, { passive: false });
  document.addEventListener("gesturestart", function (ev) { ev.preventDefault(); });
  window.addEventListener("resize", resize);

  document.addEventListener("keydown", function (ev) {
    if (!state.puzzle || state.won || !menu.hidden) return;
    var head = state.trail.length ? state.trail[state.trail.length - 1] : -1;
    var n = state.puzzle.n;
    var map = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n };
    if (ev.key === "Backspace") { $("undoBtn").click(); ev.preventDefault(); return; }
    if (!(ev.key in map)) return;
    ev.preventDefault();
    if (head < 0) {
      for (var i = 0; i < n * n; i++) if (state.puzzle.marks[i] === 1) { tryCell(i); return; }
      return;
    }
    var next = head + map[ev.key];
    if (ev.key === "ArrowRight" && head % n === n - 1) return;
    if (ev.key === "ArrowLeft" && head % n === 0) return;
    tryCell(next);
  });

  state.muted = save.muted !== false;
  paintHud();
  newPuzzle("daily");
  resize();
  tick();
  if (/[?&]test=1(?:&|$)/.test(location.search)) {
    window.__perle = state;
    window.__perleSolve = function () {
      if (!state.puzzle) return;
      state.trail = state.puzzle.path.slice();
      state.moves = state.puzzle.path.length - 1;
      startClock();
      draw();
      finish();
    };
  }
})();
