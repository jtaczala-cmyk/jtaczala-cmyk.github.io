/* stop60.no shared player state (week 1, 2027-01-02).
   Schema v:1 from the retention plan, reconciled with the implementation
   package. Migrates older per-game keys. Monthly streak freeze is applied
   here. Transfer code stays stored and unused. Challenge URLs keep the
   existing game paths. */
(function () {
  "use strict";
  if (window.S60State) return;

  var KEY = "stop60_state_v1";
  var LEGACY_KEY = "s60-state";
  var HUB = ["logic", "rebus", "lavakule"];
  var SKIP = { strom: 1, power: 1, prad: 1, eddie: 1, "eddie-dice": 1, "eddies-dice": 1, terninger: 1 };
  var PATHS = {
    logikk: { no: "/logikk/", en: "/logikk/en/", pl: "/logikk/pl/" },
    logic: { no: "/logikk/", en: "/logikk/en/", pl: "/logikk/pl/" },
    rebus: { no: "/rebus/", en: "/rebus/en/", pl: "/rebus/pl/" },
    lavakule: { no: "/lavakule/", en: "/lavakule/en/", pl: "/lavakule/pl/" }
  };

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function utcDate(d) {
    d = d || new Date();
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function localDate(d) {
    try {
      d = d || new Date();
      var y = d.getFullYear();
      var m = d.getMonth() + 1;
      var day = d.getDate();
      if (!y || !m || !day) return utcDate(d);
      return y + "-" + pad(m) + "-" + pad(day);
    } catch (e) {
      return utcDate(d);
    }
  }
  function osloDate(d) {
    try {
      var fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit"
      });
      var p = {};
      fmt.formatToParts(d || new Date()).forEach(function (x) {
        if (x.type !== "literal") p[x.type] = x.value;
      });
      if (p.year && p.month && p.day) return p.year + "-" + p.month + "-" + p.day;
    } catch (e) {}
    return localDate(d);
  }
  function asIso(v) {
    var s = String(v == null ? "" : v);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (/^\d{8}$/.test(s)) return s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8);
    return "";
  }
  function daysBetween(a, b) {
    var pa = String(a).split("-"), pb = String(b).split("-");
    var ua = Date.UTC(+pa[0], +pa[1] - 1, +pa[2]);
    var ub = Date.UTC(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((ub - ua) / 86400000);
  }
  function monthStamp(iso) {
    return String(asIso(iso) || localDate()).slice(0, 7);
  }
  function langOf() {
    var path = location.pathname || "/";
    if (path === "/pl" || path.indexOf("/pl/") === 0 || /\/pl\/?$/.test(path)) return "pl";
    if (path === "/en" || path.indexOf("/en/") === 0 || /\/en\/?$/.test(path)) return "en";
    var html = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (html.indexOf("pl") === 0) return "pl";
    if (html.indexOf("en") === 0) return "en";
    return "no";
  }
  function blank() {
    var today = localDate();
    return {
      v: 1,
      lang: langOf(),
      streak: {
        current: 0,
        best: 0,
        lastCompletedDate: "",
        lastDate: "",
        freezeAvailableMonth: monthStamp(today),
        freezeMonth: monthStamp(today),
        freezeUsed: false
      },
      daily: { date: today, completedIds: [], completed: [], scores: {} },
      records: {},
      transferCode: ""
    };
  }
  function hubId(slug) {
    if (slug === "logikk" || slug === "logic") return "logic";
    if (slug === "rebus" || slug === "tall") return "rebus";
    if (slug === "lavakule") return "lavakule";
    return "";
  }
  function numOf(v) {
    var n = parseInt(String(v == null ? "" : v).replace(/[^\d-]/g, ""), 10);
    return isFinite(n) ? n : 0;
  }
  function adoptRecord(state, slug, score, at) {
    slug = String(slug || "");
    score = score | 0;
    if (!slug || SKIP[slug] || score <= 0) return;
    var prev = state.records[slug];
    if (!prev || score > (prev.bestScore | 0)) {
      state.records[slug] = { bestScore: score, updatedAt: asIso(at) || localDate() };
    }
  }
  function dateMatchesToday(iso) {
    iso = asIso(iso);
    if (!iso) return false;
    return iso === localDate() || iso === osloDate() || iso === utcDate();
  }
  function doneFromLegacy(id) {
    var isoLocal = localDate();
    var isoOslo = osloDate();
    if (id === "logic") {
      var stats = readJSON("logikk_stats_v1");
      if (!stats || !stats.daily) return false;
      return !!(stats.daily[isoLocal] || stats.daily[isoOslo] || stats.daily[utcDate()]);
    }
    if (id === "rebus") {
      var rebus = readJSON("rebus.v1");
      var lang = langOf();
      var bag = rebus && rebus.byLang && (rebus.byLang[lang] || rebus.byLang.nb || rebus.byLang.no);
      var rp = bag && bag.progress;
      if (rp && rp.over && dateMatchesToday(rp.date)) return true;
      var tall = readJSON("tall.v1");
      var tp = tall && tall.progress;
      return !!(tp && tp.phase === "done" && dateMatchesToday(tp.date));
    }
    if (id === "lavakule") {
      var keys = [
        "lavakule_daily_" + isoLocal.replace(/-/g, ""),
        "lavakule_daily_" + isoOslo.replace(/-/g, "")
      ];
      for (var i = 0; i < keys.length; i++) {
        var n = 0;
        try { n = parseInt(localStorage.getItem(keys[i]) || "0", 10); } catch (e) { n = 0; }
        if (n > 0) return true;
      }
      return false;
    }
    return false;
  }
  function migrate(state) {
    var streak = readJSON("s60-streak");
    if (streak && typeof streak === "object") {
      if ((streak.n | 0) > (state.streak.current | 0)) state.streak.current = streak.n | 0;
      if ((streak.best | 0) > (state.streak.best | 0)) state.streak.best = streak.best | 0;
      var last = asIso(streak.last);
      if (last && (!state.streak.lastCompletedDate || last > state.streak.lastCompletedDate)) {
        state.streak.lastCompletedDate = last;
      }
    }
    var rec = readJSON("s60-records");
    if (rec && rec.games) {
      Object.keys(rec.games).forEach(function (slug) {
        var g = rec.games[slug] || {};
        var score = (g.normal && g.normal.score) || (g.daily && g.daily.score) || 0;
        var at = (g.normal && g.normal.at) || (g.daily && g.daily.at) || "";
        adoptRecord(state, slug, score, at);
      });
    }
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        var named = /^s60_(.+)_best$/.exec(k);
        if (named) adoptRecord(state, named[1], numOf(localStorage.getItem(k)));
        if (k === "lavakule_best_v1") adoptRecord(state, "lavakule", numOf(localStorage.getItem(k)));
      }
    } catch (e) {}
    [
      ["nostekurv.v1", "nostekurv"],
      ["pepperkaketarn.v1", "pepperkaketarn"],
      ["kakeboksen.v1", "kakeboksen"],
      ["mormors-hage.v1", "mormors-hage"],
      ["syltetoy.v1", "syltetoyhylla"],
      ["sokkeskuffen.v1", "sokkeskuffen"]
    ].forEach(function (row) {
      var saved = readJSON(row[0]);
      if (!saved) return;
      adoptRecord(state, row[1], saved.best | 0);
      if (saved.daily && saved.daily.score) adoptRecord(state, row[1], saved.daily.score | 0);
    });
    var lang = "";
    try { lang = localStorage.getItem("s60-lang") || ""; } catch (e2) { lang = ""; }
    if (lang === "no" || lang === "en" || lang === "pl") state.lang = lang;
    else state.lang = langOf();
    return state;
  }
  function rollDaily(state) {
    var today = localDate();
    if (!state.daily || state.daily.date !== today) {
      state.daily = { date: today, completedIds: [], completed: [], scores: {} };
    }
    if (!Array.isArray(state.daily.completedIds)) state.daily.completedIds = [];
    if (!state.daily.scores || typeof state.daily.scores !== "object") state.daily.scores = {};
    var extra = Array.isArray(state.daily.completed) ? state.daily.completed : [];
    extra.forEach(function (id) {
      id = hubId(id) || id;
      if (HUB.indexOf(id) >= 0 && state.daily.completedIds.indexOf(id) < 0) state.daily.completedIds.push(id);
    });
    HUB.forEach(function (id) {
      if (doneFromLegacy(id) && state.daily.completedIds.indexOf(id) < 0) {
        state.daily.completedIds.push(id);
        if (state.daily.scores[id] == null) state.daily.scores[id] = 1;
      }
    });
    state.daily.completed = state.daily.completedIds.slice();
    return state;
  }
  function rollFreezeMonth(state) {
    var month = monthStamp(localDate());
    if (state.streak.freezeAvailableMonth !== month) {
      state.streak.freezeAvailableMonth = month;
      state.streak.freezeUsed = false;
    }
    state.streak.freezeMonth = state.streak.freezeAvailableMonth;
    return state;
  }
  function alias(state) {
    state.streak.lastDate = state.streak.lastCompletedDate || "";
    state.streak.freezeMonth = state.streak.freezeAvailableMonth;
    state.daily.completed = (state.daily.completedIds || []).slice();
    return state;
  }
  function readRaw() {
    return readJSON(KEY) || readJSON(LEGACY_KEY);
  }
  function normalize(raw) {
    var state = blank();
    if (raw && typeof raw === "object" && (raw.v === 1 || raw.v == null)) {
      state.lang = raw.lang === "en" || raw.lang === "pl" ? raw.lang : (raw.lang === "no" ? "no" : state.lang);
      if (raw.streak && typeof raw.streak === "object") {
        state.streak.current = raw.streak.current | 0;
        state.streak.best = raw.streak.best | 0;
        state.streak.lastCompletedDate = asIso(raw.streak.lastCompletedDate || raw.streak.lastDate);
        state.streak.freezeAvailableMonth = String(raw.streak.freezeAvailableMonth || raw.streak.freezeMonth || state.streak.freezeAvailableMonth).slice(0, 7);
        state.streak.freezeUsed = !!raw.streak.freezeUsed;
      }
      if (raw.daily && typeof raw.daily === "object") {
        state.daily.date = asIso(raw.daily.date) || state.daily.date;
        var ids = Array.isArray(raw.daily.completedIds) ? raw.daily.completedIds : (Array.isArray(raw.daily.completed) ? raw.daily.completed : []);
        state.daily.completedIds = ids.map(function (id) { return hubId(id) || id; }).filter(function (id) {
          return HUB.indexOf(id) >= 0;
        });
        state.daily.scores = raw.daily.scores && typeof raw.daily.scores === "object" ? raw.daily.scores : {};
      }
      if (raw.records && typeof raw.records === "object") {
        Object.keys(raw.records).forEach(function (slug) {
          var row = raw.records[slug] || {};
          adoptRecord(state, slug, row.bestScore | 0, row.updatedAt);
        });
      }
      state.transferCode = typeof raw.transferCode === "string" ? raw.transferCode : "";
    }
    migrate(state);
    rollDaily(state);
    rollFreezeMonth(state);
    return alias(state);
  }
  function load() {
    return normalize(readRaw());
  }
  function save(state) {
    state = alias(normalize(state));
    writeJSON(KEY, state);
    writeJSON(LEGACY_KEY, state);
    return state;
  }
  function snapshot() {
    return save(load());
  }
  function applyStreak(state) {
    var today = localDate();
    var last = state.streak.lastCompletedDate;
    var notice = "";
    if (last === today) return notice;
    if (!last) {
      state.streak.current = 1;
    } else {
      var gap = daysBetween(last, today);
      if (gap === 1) state.streak.current = (state.streak.current | 0) + 1;
      else if (gap === 2 && !state.streak.freezeUsed) {
        state.streak.freezeUsed = true;
        state.streak.current = (state.streak.current | 0) + 1;
        notice = "freeze";
      } else {
        state.streak.current = 1;
      }
    }
    state.streak.lastCompletedDate = today;
    if (state.streak.current > state.streak.best) state.streak.best = state.streak.current;
    return notice;
  }
  function completeDaily(slug, score) {
    var id = hubId(slug);
    if (!id) return snapshot();
    var state = load();
    if (state.daily.completedIds.indexOf(id) < 0) state.daily.completedIds.push(id);
    if (score != null && score !== "") state.daily.scores[id] = Number(score) || state.daily.scores[id] || 1;
    else if (state.daily.scores[id] == null) state.daily.scores[id] = 1;
    var notice = "";
    if (HUB.every(function (hub) { return state.daily.completedIds.indexOf(hub) >= 0; })) {
      notice = applyStreak(state);
    }
    state = save(state);
    state.freezeNotice = notice;
    return state;
  }
  function recordGameResult(opts) {
    opts = opts || {};
    var slug = opts.slug || "";
    var score = Math.max(0, Math.min(9999999, Math.round(Number(opts.score) || 0)));
    var state = load();
    var prevBest = (state.records[slug] && state.records[slug].bestScore) || 0;
    adoptRecord(state, slug, score, localDate());
    save(state);
    if (opts.isDaily) completeDaily(slug, score);
    state = snapshot();
    return { state: state, prevBest: prevBest, isNewRecord: score > prevBest, freezeNotice: state.freezeNotice || "" };
  }
  function noteRecord(slug, score) {
    var state = load();
    adoptRecord(state, slug, score, localDate());
    return save(state);
  }
  function noteStreak(n, best, last) {
    var state = load();
    if ((n | 0) > 0) state.streak.current = n | 0;
    if ((best | 0) > (state.streak.best | 0)) state.streak.best = best | 0;
    if (asIso(last)) state.streak.lastCompletedDate = asIso(last);
    return save(state);
  }
  function hubProgress() {
    var state = snapshot();
    var done = 0;
    HUB.forEach(function (id) {
      if (state.daily.completedIds.indexOf(id) >= 0) done++;
    });
    return { done: done, total: 3, ids: state.daily.completedIds.slice(), date: state.daily.date };
  }
  function streakView() {
    var state = snapshot();
    var today = localDate();
    var last = state.streak.lastCompletedDate;
    var current = state.streak.current | 0;
    var freezeReady = false;
    if (last && last !== today) {
      var gap = daysBetween(last, today);
      if (gap === 2 && !state.streak.freezeUsed && current) freezeReady = true;
      else if (gap > 1) current = 0;
    }
    return {
      current: current,
      best: state.streak.best | 0,
      lastCompletedDate: last,
      freezeAvailableMonth: state.streak.freezeAvailableMonth,
      freezeUsed: !!state.streak.freezeUsed,
      freezeReady: freezeReady,
      today: today
    };
  }
  function gamePath(slug, lang) {
    lang = lang || langOf();
    var row = PATHS[slug] || PATHS[hubId(slug)];
    if (row) return row[lang] || row.no;
    if (lang === "pl") return "/" + slug + "/pl/";
    if (lang === "en") return "/" + slug + "/en/";
    return "/" + slug + "/";
  }
  function buildChallengeUrl(opts) {
    opts = opts || {};
    var slug = String(opts.slug || "").replace(/[^a-z0-9-]/gi, "");
    var score = Math.max(0, Math.min(9999999, Math.round(Number(opts.score) || 0)));
    var seed = String(opts.seed || localDate()).replace(/-/g, "").slice(0, 8);
    if (!/^\d{8}$/.test(seed)) seed = localDate().replace(/-/g, "");
    var origin = opts.origin || "https://stop60.no";
    return origin + gamePath(slug, opts.lang) + "?seed=" + seed + "&target=" + score + "&ref=challenge";
  }
  function protectChallengeIndex() {
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var flagged = q.get("ref") === "challenge" || q.get("seed") || q.get("target") || q.get("challenge") || q.get("beat") || q.get("score");
    if (!flagged) return;
    var canon = document.querySelector('link[rel="canonical"]');
    var base = "https://stop60.no" + location.pathname.replace(/index\.html$/, "");
    if (canon) canon.setAttribute("href", canon.getAttribute("href").split("?")[0]);
    else {
      canon = document.createElement("link");
      canon.rel = "canonical";
      canon.href = base;
      document.head.appendChild(canon);
    }
    var robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex,follow");
  }

  window.S60State = {
    KEY: KEY,
    HUB: HUB.slice(),
    localDate: localDate,
    utcDate: utcDate,
    osloDate: osloDate,
    lang: langOf,
    load: snapshot,
    save: save,
    completeDaily: completeDaily,
    recordGameResult: recordGameResult,
    noteRecord: noteRecord,
    noteStreak: noteStreak,
    hubProgress: hubProgress,
    streak: streakView,
    hubId: hubId,
    doneFromLegacy: doneFromLegacy,
    buildChallengeUrl: buildChallengeUrl,
    gamePath: gamePath,
    freezeHook: function () {
      var s = snapshot();
      return { month: s.streak.freezeAvailableMonth, used: !!s.streak.freezeUsed, ready: streakView().freezeReady };
    },
    transferHook: function () {
      return snapshot().transferCode || "";
    }
  };

  protectChallengeIndex();
  snapshot();
})();
