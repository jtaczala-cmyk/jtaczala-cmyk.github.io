(function () {
  "use strict";
  var L = window.TreningLogic;
  var LANG = window.TRENING_LANG || "no";
  var KEY = "trening.v1";
  var SB = "https://oqvqvpvlmmyxivqpaifl.supabase.co";
  var SB_KEY = "sb_publishable_qnC7OiwBa1HV7H9oBk4I9A_KUUHTOFG";
  var COPY = {
    no: {
      title: "Morgentrening for hodet", names: { logikk: "Ren logikk", echo: "Echo", rebus: "Gjett rebusen", tall: "Dagens tall" },
      start: "Start dagens sett", next: "Neste", back: "Tilbake til settet",
      boss: "Utfordre sjefen", bossSub: "Samme sett, samme dag", share: "Del resultatet",
      mine: "Mine utfordringer", bossName: "Sjefen", you: "Du",
      already: "Allerede gjort i dag", of: "{n} av 4",
      playing: "{name} · {n} av 4",
      between: "{name} er med i settet.", tomorrow: "I morgen venter et nytt sett",
      doneTitle: "Det var dagens sett.", time: "Tid {t}", streak1: "🔥 1 dag", streakN: "🔥 {n} dager på rad",
      banner: "Sjefen sendte deg dagens sett.", bannerScore: "Sjefen: {s}",
      none: "Ingen svar ennå. Det kommer hit når noen har spilt.",
      nick: "Et kort navn, hvis du vil", close: "Lukk",
      copied: "Kopiert.", bossFail: "Lenken er kopiert. Svaret vises her når det lar seg lagre.",
      score: "{n}/4", wait: "ikke ferdig"
    },
    en: {
      title: "Morning Brain Warm-up", names: { logikk: "Pure Logic", echo: "Echo", rebus: "Guess the Rebus", tall: "Number of the Day" },
      start: "Start today's set", next: "Next", back: "Back to the set",
      boss: "Challenge your boss", bossSub: "The same set, the same day", share: "Share your result",
      mine: "My challenges", bossName: "The boss", you: "You",
      already: "Already done today", of: "{n} of 4",
      playing: "{name} · {n} of 4",
      between: "{name} is in the set.", tomorrow: "A fresh set tomorrow",
      doneTitle: "That was today's set.", time: "Time {t}", streak1: "🔥 1 day", streakN: "🔥 {n} days in a row",
      banner: "Your boss sent you today's set.", bannerScore: "Boss: {s}",
      none: "No reply yet. It shows up here after someone plays.",
      nick: "A short name, if you want", close: "Close",
      copied: "Copied.", bossFail: "The link is copied. The reply shows up here when it can be saved.",
      score: "{n}/4", wait: "not finished"
    },
    pl: {
      title: "Poranny trening mózgu", names: { logikk: "Czysta logika", echo: "Echo", rebus: "Odgadnij rebus", tall: "Liczba dnia" },
      start: "Zacznij dzisiejszy zestaw", next: "Dalej", back: "Wróć do zestawu",
      boss: "Rzuć wyzwanie szefowi", bossSub: "Ten sam zestaw, tego samego dnia", share: "Udostępnij wynik",
      mine: "Moje wyzwania", bossName: "Szef", you: "Ty",
      already: "Już zrobione dziś", of: "{n} z 4",
      playing: "{name} · {n} z 4",
      between: "{name} jest w zestawie.", tomorrow: "Jutro nowy zestaw",
      doneTitle: "To był dzisiejszy zestaw.", time: "Czas {t}", streak1: "🔥 1 dzień", streakN: "🔥 {n} dni z rzędu",
      banner: "Szef wysłał ci dzisiejszy zestaw.", bannerScore: "Szef: {s}",
      none: "Jeszcze bez odpowiedzi. Pojawi się tutaj, gdy ktoś zagra.",
      nick: "Krótkie imię, jeśli chcesz", close: "Zamknij",
      copied: "Skopiowane.", bossFail: "Link jest skopiowany. Odpowiedź pojawi się tutaj, gdy da się ją zapisać.",
      score: "{n}/4", wait: "jeszcze nie"
    }
  };
  var HREF = {
    logikk: { no: "/logikk/?daily=1&set=1", en: "/logikk/en/?daily=1&set=1", pl: "/logikk/pl/?daily=1&set=1" },
    echo: { no: "/echo/?set=1", en: "/echo/en/?set=1", pl: "/echo/pl/?set=1" },
    rebus: { no: "/rebus/?set=1", en: "/rebus/en/?set=1", pl: "/rebus/pl/?set=1" },
    tall: { no: "/tall/?set=1", en: "/tall/en/?set=1", pl: "/tall/pl/?set=1" }
  };
  var T = COPY[LANG] || COPY.no;
  var PATH = LANG === "en" ? "/trening/en/" : LANG === "pl" ? "/trening/pl/" : "/trening/";

  function $(id) { return document.getElementById(id); }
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
  function cleanNick(s) { return String(s || "").replace(/[\u0000-\u001f\u007f<>&"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 16); }
  function parse(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; } }
  function stores() {
    return { logikk: parse("logikk_stats_v1"), echo: parse("echo.v1"), rebus: parse("rebus.v1"), tall: parse("tall.v1"), localDate: L.localDate(new Date()) };
  }
  function load() {
    var blank = { nick: "", byDate: {}, stats: { streak: 0, maxStreak: 0, lastDone: "", played: 0 }, challenges: [], submitted: {}, pending: null, seen: {} };
    var o = parse(KEY);
    if (!o || typeof o !== "object") return blank;
    o.byDate = o.byDate && typeof o.byDate === "object" ? o.byDate : {};
    o.stats = o.stats || blank.stats;
    o.challenges = Array.isArray(o.challenges) ? o.challenges : [];
    o.submitted = o.submitted && typeof o.submitted === "object" ? o.submitted : {};
    o.seen = o.seen && typeof o.seen === "object" ? o.seen : {};
    o.nick = cleanNick(o.nick);
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2800);
  }
  function newId() {
    var alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    var bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    var s = "", i;
    for (i = 0; i < 12; i++) s += alphabet[bytes[i] % 62];
    return s;
  }
  function sb(path, body, prefer) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 7000);
    return fetch(SB + path, {
      method: "POST",
      headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json", Accept: "application/json", Prefer: prefer || "return=minimal" },
      body: JSON.stringify(body),
      signal: ctrl.signal
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error("sb");
      return res;
    }, function (err) { clearTimeout(timer); throw err; });
  }

  var state = load();
  var today = L.osloDate(new Date());
  if (!state.byDate[today]) state.byDate[today] = { steps: {}, seconds: 0, finished: false };
  var run = state.byDate[today];
  run.steps = run.steps || {};
  L.ORDER.forEach(function (id) {
    if (run.steps[id]) return;
    var found = L.readSaved(id, LANG, today, stores());
    if (found) run.steps[id] = { solved: found.solved, emoji: found.emoji, outside: true };
  });
  save();

  var playing = null, pollTimer = 0, openedAt = 0, knownBefore = null;

  function scoreLine(steps, seconds) {
    var n = L.countSolved(steps);
    var s = T.score.replace("{n}", n);
    if (seconds > 0) s += " · " + L.formatTime(seconds);
    return s;
  }
  function streakLine() {
    var n = state.stats.streak || 0;
    if (n <= 1) return T.streak1;
    return T.streakN.replace("{n}", n);
  }
  function rows() {
    return L.ORDER.map(function (id) {
      var step = run.steps[id];
      return { name: T.names[id], emoji: step && step.emoji ? step.emoji : "⬜" };
    });
  }
  function pageUrl(id) {
    var u = "https://stop60.no" + PATH;
    if (id) u += "?c=" + id + "&ref=share";
    return u;
  }
  function resultText(id) {
    return L.shareText({
      title: T.title, number: Math.max(1, L.puzzleNumber(today)), seconds: run.seconds || 0,
      streakLine: streakLine(), tomorrow: T.tomorrow, url: pageUrl(id), rows: rows()
    });
  }
  function paintSteps() {
    var ul = $("steps");
    ul.innerHTML = "";
    var next = L.nextOpen(run.steps);
    L.ORDER.forEach(function (id, i) {
      var li = document.createElement("li");
      var step = run.steps[id];
      if (step) li.className = step.solved ? "ok" : "on";
      else if (id === next) li.className = "on";
      var n = document.createElement("span");
      n.className = "n";
      n.textContent = String(i + 1);
      li.appendChild(n);
      li.appendChild(document.createTextNode(T.names[id]));
      ul.appendChild(li);
    });
  }
  function showIntro() {
    $("intro").hidden = false;
    $("between").hidden = true;
    $("endCard").hidden = true;
    $("play").hidden = true;
    document.body.classList.remove("playing");
    var known = L.ORDER.filter(function (id) { return run.steps[id]; }).length;
    $("status").textContent = known ? T.of.replace("{n}", known) : "";
    paintSteps();
  }
  function showBetween(id) {
    $("intro").hidden = true;
    $("endCard").hidden = true;
    $("between").hidden = false;
    $("play").hidden = true;
    document.body.classList.remove("playing");
    $("betweenText").textContent = T.between.replace("{name}", T.names[id]);
    paintSteps();
    var nxt = L.nextOpen(run.steps);
    $("nextBtn").hidden = !nxt;
    if (!nxt) showEnd();
  }
  function showEnd() {
    if (!run.finished) {
      var bumped = L.bumpStreak(state.stats, today);
      state.stats = { streak: bumped.streak, maxStreak: bumped.maxStreak, lastDone: bumped.lastDone, played: bumped.played };
      run.finished = true;
      save();
      gc("trening-finish");
    }
    $("intro").hidden = true;
    $("between").hidden = true;
    $("play").hidden = true;
    document.body.classList.remove("playing");
    $("endCard").hidden = false;
    $("endTitle").textContent = T.doneTitle;
    var list = $("endGames");
    list.innerHTML = "";
    rows().forEach(function (row) {
      var li = document.createElement("li");
      var b = document.createElement("b");
      b.textContent = row.name;
      var em = document.createElement("span");
      em.className = "emoji";
      em.textContent = row.emoji;
      li.appendChild(b);
      li.appendChild(em);
      list.appendChild(li);
    });
    $("endTime").textContent = run.seconds > 0 ? T.time.replace("{t}", L.formatTime(run.seconds)) : "";
    $("endStreak").textContent = streakLine();
    $("endTomorrow").textContent = T.tomorrow;
    $("endScore").textContent = scoreLine(run.steps, run.seconds);
    paintSteps();
    if (window.S60Next && S60Next.show && !$("endCard").querySelector(".s60nx")) {
      S60Next.show({ root: $("endCard"), ownShare: true, name: T.title, score: $("endScore").textContent, grid: rows().map(function (r) { return r.emoji; }).join("\n") });
    }
    sendResult();
  }
  function openStep(id) {
    playing = id;
    knownBefore = L.readSaved(id, LANG, today, stores());
    openedAt = Date.now();
    $("intro").hidden = true;
    $("between").hidden = true;
    $("endCard").hidden = true;
    $("play").hidden = false;
    document.body.classList.add("playing");
    var index = L.ORDER.indexOf(id) + 1;
    $("playLabel").textContent = T.playing.replace("{name}", T.names[id]).replace("{n}", index);
    $("frame").src = HREF[id][LANG];
    gc(run.started ? "trening-step-" + id : "trening-start");
    if (!run.started) { run.started = true; save(); }
    clearInterval(pollTimer);
    pollTimer = setInterval(pollStep, 700);
  }
  function closePlay() {
    clearInterval(pollTimer);
    var extra = openedAt ? Math.round((Date.now() - openedAt) / 1000) : 0;
    openedAt = 0;
    run.seconds = Math.min(86400, (run.seconds || 0) + extra);
    try { $("frame").src = "about:blank"; } catch (e) {}
    playing = null;
    save();
  }
  function finishStep(result) {
    if (!playing) return;
    var id = playing;
    run.steps[id] = { solved: !!result.solved, emoji: result.emoji || "⬜" };
    closePlay();
    if (L.allKnown(run.steps)) showEnd();
    else showBetween(id);
  }
  function pollStep() {
    if (!playing) return;
    var found = L.readSaved(playing, LANG, today, stores());
    if (!found) return;
    if (knownBefore && knownBefore.emoji === found.emoji && knownBefore.solved === found.solved) return;
    finishStep(found);
  }
  function leaveStep() {
    if (!playing) return;
    var id = playing;
    var found = L.readSaved(id, LANG, today, stores());
    if (found) finishStep(found);
    else finishStep({ solved: false, emoji: "⬜" });
  }

  function share(text) {
    gc("trening-share");
    var data = { title: T.title, text: text, url: text.split("\n").pop() };
    if (navigator.share) {
      navigator.share(data).catch(function () { copy(text); });
    } else copy(text);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(T.copied); }, function () { toast(T.copied); });
    } else toast(T.copied);
  }
  function challenge() {
    var id = newId();
    var finished = L.allKnown(run.steps);
    var body = { id: id, puzzle_date: today, lang: LANG, sharer_steps: finished ? L.countSolved(run.steps) : null, sharer_seconds: finished ? (run.seconds || 0) : null };
    var text = resultText(id);
    sb("/rest/v1/trening_challenges", body).then(function () {
      state.challenges.unshift({ id: id, date: today });
      state.challenges = state.challenges.slice(0, 30);
      save();
      gc("trening-challenge-create");
      share(text);
    }, function () {
      toast(T.bossFail);
      share(resultText(""));
    });
  }
  function sendResult() {
    var pending = state.pending;
    if (!pending || state.submitted[pending] || !run.finished) return;
    var body = { challenge_id: pending, nickname: cleanNick(state.nick), steps: L.countSolved(run.steps), seconds: run.seconds || 0 };
    sb("/rest/v1/trening_challenge_results", body).then(function () {
      state.submitted[pending] = true;
      state.pending = null;
      save();
      gc("trening-challenge-result");
    }, function () {});
  }
  function paintMine(list) {
    var ul = $("mineList");
    ul.innerHTML = "";
    if (!list.length) {
      var empty = document.createElement("li");
      empty.textContent = T.none;
      ul.appendChild(empty);
      return;
    }
    list.forEach(function (ch) {
      var li = document.createElement("li");
      var head = document.createElement("div");
      var you = ch.puzzle_date === today && run.finished ? scoreLine(run.steps, run.seconds) : T.wait;
      head.textContent = ch.puzzle_date + " · " + T.you + " " + you;
      li.appendChild(head);
      var results = ch.results || [];
      if (!results.length) {
        var none = document.createElement("div");
        none.className = "note";
        none.textContent = T.none;
        li.appendChild(none);
      }
      results.forEach(function (r) {
        var line = document.createElement("div");
        var name = cleanNick(r.nickname) || T.bossName;
        line.textContent = name + " · " + T.score.replace("{n}", r.steps) + " · " + L.formatTime(r.seconds || 0);
        li.appendChild(line);
      });
      ul.appendChild(li);
    });
  }
  function openMine() {
    $("mine").showModal();
    var ids = state.challenges.map(function (c) { return c.id; });
    if (!ids.length) { paintMine([]); return; }
    sb("/rest/v1/rpc/get_trening_challenge", { ids: ids }, "return=representation").then(function (res) { return res.json(); }).then(function (data) {
      var list = Array.isArray(data) ? data : [];
      var fresh = false;
      list.forEach(function (ch) {
        var n = (ch.results || []).length;
        if ((state.seen[ch.id] || 0) < n) fresh = true;
        state.seen[ch.id] = n;
      });
      save();
      $("dot").hidden = true;
      paintMine(list);
      if (fresh) gc("trening-challenge-open");
    }, function () { paintMine([]); });
  }
  function peekMine() {
    var ids = state.challenges.map(function (c) { return c.id; });
    if (!ids.length) return;
    sb("/rest/v1/rpc/get_trening_challenge", { ids: ids }, "return=representation").then(function (res) { return res.json(); }).then(function (data) {
      var list = Array.isArray(data) ? data : [];
      var fresh = list.some(function (ch) { return (ch.results || []).length > (state.seen[ch.id] || 0); });
      $("dot").hidden = !fresh;
    }, function () {});
  }

  $("startBtn").textContent = T.start;
  $("bossBtn").textContent = T.boss;
  $("bossSub").textContent = T.bossSub;
  $("backBtn").textContent = T.back;
  $("nextBtn").textContent = T.next;
  $("endBoss").textContent = T.boss;
  $("endShare").textContent = T.share;
  $("mineLabel").textContent = T.mine;
  $("mineTitle").textContent = T.mine;
  $("mineClose").textContent = T.close;
  $("endClose").textContent = T.close;
  $("nick").placeholder = T.nick;
  $("nick").value = state.nick || "";

  $("startBtn").addEventListener("click", function () {
    if (L.allKnown(run.steps)) { showEnd(); return; }
    openStep(L.nextOpen(run.steps));
  });
  $("nextBtn").addEventListener("click", function () {
    var id = L.nextOpen(run.steps);
    if (id) openStep(id);
    else showEnd();
  });
  $("backBtn").addEventListener("click", leaveStep);
  $("bossBtn").addEventListener("click", challenge);
  $("endBoss").addEventListener("click", challenge);
  $("endShare").addEventListener("click", function () { share(resultText("")); });
  $("mineBtn").addEventListener("click", openMine);
  $("mineClose").addEventListener("click", function () { $("mine").close(); });
  $("endClose").addEventListener("click", showIntro);
  $("nick").addEventListener("change", function () { state.nick = cleanNick($("nick").value); save(); });
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin) return;
    if (!e.data || e.data.source !== "s60-set") return;
    pollStep();
  });

  var params = new URLSearchParams(location.search);
  var cid = params.get("c") || "";
  if (/^[0-9A-Za-z]{10,12}$/.test(cid)) {
    state.pending = cid;
    save();
    gc("trening-challenge-open");
    $("banner").hidden = false;
    $("banner").textContent = T.banner;
    sb("/rest/v1/rpc/get_trening_challenge", { ids: [cid] }, "return=representation").then(function (res) { return res.json(); }).then(function (data) {
      var ch = data && data[0];
      if (!ch || ch.sharer_steps == null) return;
      $("banner").textContent = T.banner + " " + T.bannerScore.replace("{s}", T.score.replace("{n}", ch.sharer_steps) + (ch.sharer_seconds ? " · " + L.formatTime(ch.sharer_seconds) : ""));
    }, function () {});
  }
  if (L.allKnown(run.steps)) showEnd();
  else showIntro();
  peekMine();
})();
