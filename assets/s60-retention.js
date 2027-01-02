/* stop60.no player retention (23.12.2026).
   One Oslo-day streak, per-game daily seed, recent games, per-mode records,
   a thumb-level rematch, and a spoiler-free result card. localStorage only.
   Also tracks same-session replay, 10-second survival, and next-day return.
   Games in other repositories pick this up when they load /assets/s60-next.js. */
(function () {
  "use strict";
  if (window.S60Retention) return;
  if (!window.S60State) {
    try {
      var st = document.createElement("script");
      st.src = "/assets/s60-state.js?v=2";
      st.async = false;
      document.head.appendChild(st);
    } catch (e0) {}
  }

  var SKIP = { strom: 1, power: 1, prad: 1, eddie: 1, "eddie-dice": 1, "eddies-dice": 1, terninger: 1 };
  var STREAK_KEY = "s60-streak";
  var RECENT_KEY = "s60-recent";
  var RECORD_KEY = "s60-records";
  var GUIDE_KEY = "s60-guide";
  var RETURN_KEY = "s60-return-fired";
  var ROUND_KEY = "s60-session-rounds";
  var PLAYS_KEY = "s60-plays";
  var START_KEY = "s60-session-starts";
  var GC_KEY = "s60-gc-once";
  var DAY_GAMES_KEY = "s60-day-games";
  var LAST_RUN_KEY = "s60-last-run";
  var DONE_KEY = "s60-rounds-done";
  var ENTRY_KEY = "s60-entry";
  var LOWER_BETTER = { echo: 1, rebus: 1, tall: 1, perlestien: 1 };
  var SPRINT = {
    musepote: 1, kometknus: 1, robaki: 1, lavakule: 1, kattesprang: 1, echo: 1,
    ufobang: 1, stjernestorm: 1, redning: 1, pepperkaketarn: 1, julegaver: 1,
    aspheris: 1, "dziki-w-warszawie": 1
  };
  var RANDOM_SKIP = { "midnight-whispers-ar": 1 };
  var SEASONAL = {};
  /* Hidden games stay in RAW so a bookmarked /julegaver/ URL still resolves.
     Restore Pakkeflyet: set julegaver to false in /assets/s60-seasonal.js. */
  function hiddenGame(slug) {
    var map = window.S60_HIDDEN_GAMES;
    if (!map) return slug === "julegaver";
    return !!map[slug];
  }

  /* slug, titles no|en|pl, paths no|en|pl, image, polish-only, lively */
  var RAW = [
    ["nostekurv", "Nøstekurv|Kitty Yarn|Motki kotki", "/nostekurv/|/nostekurv/en/|/nostekurv/pl/", "/nostekurv/card.jpg?v=6", 0, 0],
    ["kakeboksen", "Kakeboksen|Cookie Tin|Babcina puszka ciastek", "/kakeboksen/|/kakeboksen/en/|/kakeboksen/pl/", "/kakeboksen/card.jpg?v=6", 0, 0],
    ["mormors-hage", "Mormors hage|Grandma's Garden|Ogródek babci", "/mormors-hage/|/mormors-hage/en/|/mormors-hage/pl/", "/mormors-hage/card.jpg?v=6", 0, 0],
    ["syltetoyhylla", "Syltetøyhylla|Jam Shelf|Babcine przetwory", "/syltetoyhylla/|/syltetoyhylla/en/|/syltetoyhylla/pl/", "/syltetoyhylla/card.jpg?v=6", 0, 0],
    ["sokkeskuffen", "Sokkeskuffen|Sock Drawer|Skarpetkowa szuflada", "/sokkeskuffen/|/sokkeskuffen/en/|/sokkeskuffen/pl/", "/sokkeskuffen/card.jpg?v=6", 0, 0],
    ["pepperkaketarn", "Pepperkaketårn|Gingerbread Tower|Babcine pierniki", "/pepperkaketarn/|/pepperkaketarn/en/|/pepperkaketarn/pl/", "/pepperkaketarn/card.jpg?v=6", 0, 0],
    ["aximore", "Aximore|Aximore|Aximore", "/aximore/|/aximore/en/|/aximore/pl/", "/aximore/card.jpg?v=5", 0, 0],
    ["stjernestorm", "Stjernestorm|Star Storm|Gwiezdna burza", "/stjernestorm/|/stjernestorm/en/|/stjernestorm/pl/", "/stjernestorm/card.jpg?v=5", 0, 1],
    ["aspheris", "Aspheris|Aspheris|Aspheris", "/aspheris/|/aspheris/en/|/aspheris/pl/", "/aspheris/card.jpg?v=5", 0, 1],
    ["lavakule", "Lavakule|Lava Marble|Lawowa kulka", "/lavakule/|/lavakule/en/|/lavakule/pl/", "/lavakule/card.jpg?v=5", 0, 1],
    ["redning", "Redning|Sky Rescue|Redning", "/redning/|/redning/en/|/redning/pl/", "/assets/games/redning-card.webp?v=5", 0, 1],
    ["ufobang", "Ufobang|Ufobang|Ufobang", "/ufobang/|/ufobang/en/|/ufobang/pl/", "/assets/games/ufobang-card.webp?v=5", 0, 1],
    ["logikk", "Ren logikk|Pure Logic|Czysta logika", "/logikk/|/logikk/en/|/logikk/pl/", "/assets/logikk-tile-no-800.webp?v=5", 0, 0],
    ["echo", "Echo|Echo|Echo", "/echo/|/echo/en/|/echo/pl/", "/echo/card.jpg?v=5", 0, 1],
    ["rebus", "Gjett rebusen|Guess the Rebus|Odgadnij rebus", "/rebus/|/rebus/en/|/rebus/pl/", "/rebus/card.jpg?v=5", 0, 0],
    ["tall", "Dagens tall|Number of the Day|Liczba dnia", "/tall/|/tall/en/|/tall/pl/", "/tall/card.jpg?v=5", 0, 0],
    ["perlestien", "Perlestien|Pearl Path|Perłowa ścieżka", "/perlestien/|/perlestien/en/|/perlestien/pl/", "/perlestien/card.jpg?v=1", 0, 0],
    ["trening", "Morgentrening for hodet|Morning Brain Warm-up|Poranny trening mózgu", "/trening/|/trening/en/|/trening/pl/", "/trening/card.jpg?v=5", 0, 0],
    ["hefau", "Hefau|Hefau|Hefau", "/hefau/|/hefau/en/|/hefau/pl/", "/assets/games/hefau-card.webp?v=5", 0, 0],
    ["robaki", "Sneaky Bugs|Sneaky Bugs|Sneaky Bugs", "/robaki/no/|/robaki/en/|/robaki/", "/assets/games/robaki-card.webp?v=5", 0, 1],
    ["kometknus", "Kometknus|Comet Crusher|Kometknus", "/kometknus/|/kometknus/en/|/kometknus/pl/", "/kometknus/card.jpg?v=6", 0, 1],
    ["kattesprang", "Kattesprang|Cat Leap|Koci Skok", "/kattesprang/|/kattesprang/en/|/kattesprang/pl/", "/kattesprang/card.jpg?v=5", 0, 1],
    ["julegaver", "Pakkeflyet|Parcel Drop|Lot z paczkami", "/julegaver/|/julegaver/en/|/julegaver/pl/", "/julegaver/card.jpg?v=6", 0, 1],
    ["sjakk", "Rampesjakk|Mischief Chess|Psotne Szachy", "/sjakk/|/sjakk/en/|/sjakk/pl/", "/sjakk/card.jpg?v=5", 0, 0],
    ["musepote", "Musepote|Mouse Paws|Mysie Łapki", "/musepote/|/musepote/en/|/musepote/pl/", "/musepote/card.jpg?v=5", 0, 1],
    ["dziki-w-warszawie", "Odyniec atakuje|Odyniec atakuje|Odyniec atakuje", "/dziki-w-warszawie/|/dziki-w-warszawie/|/dziki-w-warszawie/", "/dziki-w-warszawie/card.jpg?v=5", 1, 1],
    ["midnight-whispers-ar", "Midnight Whispers AR|Midnight Whispers AR|Midnight Whispers AR", "/midnight-whispers-ar/|/midnight-whispers-ar/en/|/midnight-whispers-ar/pl/", "/midnight-whispers-ar/card.jpg?v=5", 0, 1]
  ];
  var LANGS = ["no", "en", "pl"];
  var GAMES = RAW.map(function (row) {
    var titles = row[1].split("|");
    var paths = row[2].split("|");
    var g = { slug: row[0], image: row[3], plOnly: !!row[4], lively: !!row[5], title: {}, path: {} };
    LANGS.forEach(function (l, i) { g.title[l] = titles[i]; g.path[l] = paths[i]; });
    return g;
  });
  var COPY = {
    no: {
      recent: "Nylig spilt",
      again: "Spill igjen",
      sprint: "Spill igjen (60 s)",
      calm: "En rolig runde: {name}",
      lively: "En rask runde: {name}",
      record: "Ny rekord!",
      recordDaily: "I dag er det din rekord!",
      close: "Du er i slag!",
      broke: "En ny serie starter i dag. Magic heier på deg!",
      backAfter: "Du kom tilbake etter {n} {d} — start en ny serie.",
      day1: "dag", dayN: "dager",
      streak: "Serie: {n} {d} på rad",
      best: "Beste serie: {n} {d}",
      recShort: "Rekord {n}",
      dayShort: "Dagens {n}",
      gap: "Bare {n} poeng unna rekorden din",
      gapLive: "{n} igjen til rekorden",
      gapBeat: "Rekorden er slått!",
      scoreNow: "Resultat {n}",
      bestOn: "Rekorden din: {n} ({d})",
      rounds: "{n} runder spilt",
      rounds1: "1 runde spilt",
      share: "Del resultatet",
      copied: "Kopiert. Lim inn hos en venn.",
      random: "Tilfeldig spill 60s",
      nextDaily: "Neste daglige spill",
      freezeOn: "Beskyttelsesdag klar denne uken.",
      freezeReady: "Beskyttelsesdagen dekker én hoppet dag.",
      freezeUsed: "Beskyttelsesdagen holdt serien i live.",
      vsPrev: "{n} mer enn forrige runde.",
      vsPrevLess: "{n} mindre enn forrige runde.",
      vsYday: "{n} mer enn i går.",
      vsYdayLess: "{n} mindre enn i går.",
      vsSame: "Samme som forrige runde.",
      vsBest: "Bare {n} unna rekorden din.",
      vsBestBeat: "Ny rekord!",
      tomorrow: "I morgen kommer neste utfordring.",
      dailyShare: "Dagens sett: {x} av {y}"
    },
    en: {
      recent: "Recently played",
      again: "Play again",
      sprint: "Play again (60s)",
      calm: "A calmer round: {name}",
      lively: "A quicker round: {name}",
      record: "New personal best!",
      recordDaily: "That's your best on today's challenge!",
      close: "You're in fine form!",
      broke: "A new streak starts today. Magic is cheering you on!",
      backAfter: "You came back after {n} {d} — start a new streak.",
      day1: "day", dayN: "days",
      streak: "Streak: {n} {d} in a row",
      best: "Best streak: {n} {d}",
      recShort: "Best {n}",
      dayShort: "Daily {n}",
      gap: "Only {n} points from your best",
      gapLive: "{n} to beat your best",
      gapBeat: "Best beaten!",
      scoreNow: "Score {n}",
      bestOn: "Your best: {n} ({d})",
      rounds: "{n} rounds played",
      rounds1: "1 round played",
      share: "Share result",
      copied: "Copied. Paste it to a friend.",
      random: "Random 60s game",
      nextDaily: "Next daily game",
      freezeOn: "A protection day is ready this week.",
      freezeReady: "Your protection day covers one missed day.",
      freezeUsed: "Your protection day kept the streak alive.",
      vsPrev: "{n} more than last round.",
      vsPrevLess: "{n} fewer than last round.",
      vsYday: "{n} more than yesterday.",
      vsYdayLess: "{n} fewer than yesterday.",
      vsSame: "Same as last round.",
      vsBest: "Only {n} short of your best.",
      vsBestBeat: "New personal best!",
      tomorrow: "Tomorrow brings the next challenge.",
      dailyShare: "Today's set: {x} of {y}"
    },
    pl: {
      recent: "Ostatnio grane",
      again: "Zagraj ponownie",
      sprint: "Zagraj jeszcze raz (60s)",
      calm: "Na spokojnie: {name}",
      lively: "Na rozruszanie: {name}",
      record: "Nowy rekord!",
      recordDaily: "Dziś pada Twój rekord!",
      close: "Jesteś w formie!",
      broke: "Nowa seria zaczyna się dziś. Magic trzyma kciuki!",
      backAfter: "Powrót po {n} {d} — nowa seria może się zacząć.",
      day1: "dzień", dayN: "dni",
      streak: "Seria: {n} {d} z rzędu",
      best: "Najlepsza seria: {n} {d}",
      recShort: "Rekord {n}",
      dayShort: "Dzień {n}",
      gap: "Brakuje {n} pkt do Twojego rekordu",
      gapLive: "Do rekordu brakuje {n} pkt",
      gapBeat: "Rekord pobity!",
      scoreNow: "Wynik {n}",
      bestOn: "Twój rekord: {n} ({d})",
      rounds: "Rozegrane rundy: {n}",
      rounds1: "Rozegrana runda: 1",
      share: "Udostępnij wynik",
      copied: "Skopiowane. Wklej to znajomemu.",
      random: "Losuj grę 60s",
      nextDaily: "Następna gra dnia",
      freezeOn: "Dzień ochrony jest gotowy w tym tygodniu.",
      freezeReady: "Dzień ochrony pokryje jeden opuszczony dzień.",
      freezeUsed: "Dzień ochrony uratował Twoją serię.",
      vsPrev: "O {n} więcej niż w poprzedniej rundzie.",
      vsPrevLess: "O {n} mniej niż w poprzedniej rundzie.",
      vsYday: "O {n} więcej niż wczoraj.",
      vsYdayLess: "O {n} mniej niż wczoraj.",
      vsSame: "Tyle samo co w poprzedniej rundzie.",
      vsBest: "Brakuje {n} do Twojego rekordu.",
      vsBestBeat: "Nowy rekord!",
      tomorrow: "Jutro czeka kolejne wyzwanie.",
      dailyShare: "Dzisiejszy zestaw: {x} z {y}"
    }
  };
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var NO_AUTO = { echo: 1, rebus: 1, tall: 1, perlestien: 1, trening: 1, sjakk: 1, aximore: 1 };
  var GRANDMA = [
    ["nostekurv.v1", "nostekurv", "2026-10-31"],
    ["kakeboksen.v1", "kakeboksen", "2026-11-23"],
    ["mormors-hage.v1", "mormors-hage", "2026-11-23"],
    ["syltetoy.v1", "syltetoyhylla", "2026-11-23"],
    ["sokkeskuffen.v1", "sokkeskuffen", "2026-11-23"],
    ["pepperkaketarn.v1", "pepperkaketarn", "2026-10-31"]
  ];
  var CSS = "" +
    "#s60-recent{margin:0 auto 4px;max-width:760px;padding:12px 16px 0;box-sizing:border-box}" +
    "#s60-recent h2{margin:0 0 8px;text-align:center;color:#f2c14e;font:800 .95rem/1.2 system-ui,sans-serif}" +
    "#s60-recent ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}" +
    "#s60-recent a{display:flex;flex-direction:column;gap:4px;min-height:44px;color:#fff6ea;text-decoration:none;font:700 .82rem/1.2 system-ui,sans-serif}" +
    "#s60-recent img{width:100%;height:72px;object-fit:cover;border-radius:12px;background:#2a1620}" +
    "#s60-recent small{font:600 .72rem/1.2 system-ui,sans-serif;color:#f2c14e}" +
    "#s60rt-dock{position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:40;width:min(440px,100%);box-sizing:border-box;" +
    "padding:8px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(18,12,10,.94);box-shadow:0 -8px 24px rgba(0,0,0,.35)}" +
    "#s60rt-dock[hidden]{display:none}" +
    "#s60rt-dock.s60rt-in{position:relative;left:auto;bottom:auto;transform:none;width:100%;max-width:100%;min-width:0;flex:1 1 100%;margin:10px 0 0;background:transparent;box-shadow:none;padding:8px 0 0;z-index:2}" +
    "body:has(#s60rt-dock:not([hidden]):not(.s60rt-in)) .ov{padding-bottom:calc(96px + env(safe-area-inset-bottom))}" +
    "body:has(#s60rt-dock:not([hidden]):not(.s60rt-in)) .card{max-height:calc(100dvh - 112px)}" +
    "#s60rt-dock .s60rt-again{display:block;width:100%;min-height:52px;margin:0;border:0;border-radius:14px;cursor:pointer;" +
    "background:#f2c14e;color:#3a1208;font:800 1.05rem/1.2 system-ui,sans-serif;text-transform:none;letter-spacing:0;touch-action:manipulation}" +
    ".s60rt-alt{display:flex;align-items:center;gap:8px;min-height:44px;margin-top:8px;color:#fff6ea;text-decoration:none;font:700 .92rem/1.2 system-ui,sans-serif}" +
    ".s60rt-alt img{width:56px;height:36px;object-fit:cover;border-radius:8px;background:#2a1620}" +
    ".s60rt-record{margin:8px 0;text-align:center;font:800 .95rem/1.3 system-ui,sans-serif;color:#f2c14e}" +
    ".s60rt-id{margin:4px 0 8px;text-align:center;font:700 .82rem/1.35 system-ui,sans-serif;opacity:.92}" +
    ".s60rt-streak{margin:6px 0;text-align:center;font:700 .9rem/1.35 system-ui,sans-serif}" +
    ".s60nx-daily{flex:1 1 100%;margin:0;text-align:center;font:800 .82rem/1.3 system-ui,sans-serif;color:#f2c14e}";

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function langOf() {
    var path = location.pathname;
    if (path === "/pl" || path.indexOf("/pl/") === 0 || /\/pl\/?$/.test(path)) return "pl";
    if (path === "/en" || path.indexOf("/en/") === 0 || /\/en\/?$/.test(path)) return "en";
    var html = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (html.indexOf("pl") === 0) return "pl";
    if (html.indexOf("en") === 0) return "en";
    return "no";
  }
  function t() { return COPY[langOf()] || COPY.en; }
  function ui(key) { return t()[key] || COPY.en[key] || ""; }
  function currentSlug() {
    var parts = location.pathname.split("/").filter(Boolean);
    if (!parts.length || parts[0] === "en" || parts[0] === "pl") return "";
    return parts[0];
  }
  function bySlug(slug) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].slug === slug) return GAMES[i];
    return null;
  }
  function allowed(g, lang) {
    if (!g || SKIP[g.slug] || hiddenGame(g.slug)) return false;
    if (g.plOnly && lang !== "pl") return false;
    return true;
  }
  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function osloParts(d) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Oslo",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hourCycle: "h23"
    });
    var p = { year: "1970", month: "01", day: "01", hour: "00", minute: "00", second: "00" };
    fmt.formatToParts(d || new Date()).forEach(function (x) {
      if (x.type !== "literal") p[x.type] = x.value;
    });
    if (p.hour === "24") p.hour = "00";
    return p;
  }
  function osloDate(d) {
    var p = osloParts(d || new Date());
    return p.year + "-" + p.month + "-" + p.day;
  }
  function playDate() {
    try {
      var q = new URLSearchParams(location.search);
      var d = asIso(q.get("d") || "");
      if (d) return d;
    } catch (e) {}
    return osloDate();
  }
  function dayNumber(iso) {
    iso = asIso(iso) || playDate();
    return daysBetween("2026-01-01", iso) + 1;
  }
  function msUntilOsloMidnight(now) {
    now = now || new Date();
    var p = osloParts(now);
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    var offset = asUtc - now.getTime();
    var next = Date.UTC(+p.year, +p.month - 1, +p.day + 1, 0, 0, 0) - offset;
    return Math.max(0, next - now.getTime());
  }
  function countdownText(ms) {
    ms = ms == null ? msUntilOsloMidnight() : ms;
    var total = Math.max(0, Math.floor(ms / 60000));
    var h = Math.floor(total / 60);
    var m = total % 60;
    var lang = langOf();
    if (lang === "pl") return "za " + h + "h " + pad(m) + "m";
    if (lang === "no") return "om " + h + "t " + pad(m) + "m";
    return "in " + h + "h " + pad(m) + "m";
  }
  function osloKey(d) {
    var p = osloParts(d || new Date());
    return (+p.year) * 10000 + (+p.month) * 100 + (+p.day);
  }
  function shiftIso(iso, days) {
    var p = String(iso || "").split("-");
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + days));
    return dt.getUTCFullYear() + "-" + pad(dt.getUTCMonth() + 1) + "-" + pad(dt.getUTCDate());
  }
  function daysBetween(a, b) {
    var pa = String(a).split("-"), pb = String(b).split("-");
    var ua = Date.UTC(+pa[0], +pa[1] - 1, +pa[2]);
    var ub = Date.UTC(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((ub - ua) / 86400000);
  }
  function asIso(v) {
    var s = String(v == null ? "" : v);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (/^\d{8}$/.test(s)) return s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6, 8);
    return "";
  }
  function hash(s) {
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  /* Same number for every language, unless opts.lang is set (word games such as the rebus). */
  function seed(slug, opts) {
    var key = String(slug || currentSlug() || "stop60") + "@" + playDate();
    if (opts && opts.lang) key += "@" + opts.lang;
    return hash(key);
  }
  function dayWord(n) {
    n = n | 0;
    var c = t();
    if (langOf() === "pl") return n === 1 ? c.day1 : c.dayN;
    return n === 1 ? c.day1 : c.dayN;
  }
  function fill(s, n) {
    return s.replace("{n}", String(n)).replace("{d}", dayWord(n));
  }

  function monthStamp(iso) {
    iso = asIso(iso) || osloDate();
    return String(iso).slice(0, 7);
  }
  function weekStamp(iso) {
    iso = asIso(iso) || osloDate();
    var p = iso.split("-");
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    var day = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - day);
    var yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    var week = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return dt.getUTCFullYear() + "-W" + pad(week);
  }
  function blankStreak() {
    return { v: 4, last: "", n: 0, best: 0, broke: false, away: 0, freeze: 0, freezeWeek: "", freezeMonth: "", freezeUsed: "" };
  }
  function packStreak(o) {
    o = o || {};
    return {
      v: 4,
      last: asIso(o.last),
      n: o.n | 0,
      best: o.best | 0,
      broke: !!o.broke,
      away: o.away | 0,
      freeze: o.freeze ? 1 : 0,
      freezeWeek: String(o.freezeWeek || ""),
      freezeMonth: String(o.freezeMonth || ""),
      freezeUsed: asIso(o.freezeUsed) || ""
    };
  }
  function syncLoopStore(s) {
    s = s || readStreak();
    writeJSON("s60-loop", {
      streakCount: s.n | 0,
      lastPlayedDate: s.last || "",
      freezeAvailable: s.freeze ? 1 : 0,
      bestScore: (function () {
        var rec = loadRec();
        var out = {};
        Object.keys((rec && rec.games) || {}).forEach(function (slug) {
          var g = rec.games[slug] || {};
          var n = (g.normal && g.normal.score) || (g.daily && g.daily.score) || 0;
          if (n) out[slug] = n;
        });
        return out;
      })()
    });
  }
  function consider(box, last, n, best) {
    last = asIso(last);
    n = n | 0;
    best = best | 0;
    if (best > box.best) box.best = best;
    if (n > box.best) box.best = n;
    if (!last || n < 1) return;
    var today = osloDate();
    var yday = shiftIso(today, -1);
    if (last !== today && last !== yday) return;
    if (!box._alive || n > box.n || (n === box.n && last > box.last)) {
      box._alive = true;
      box.last = last;
      box.n = n;
    }
  }
  function considerStats(box, stats) {
    if (!stats || typeof stats !== "object") return;
    consider(box, stats.lastWin || stats.lastDone || stats.last, stats.streak || stats.cur || stats.n, stats.maxStreak || stats.best);
  }
  function migrateStreak() {
    var box = blankStreak();
    var cur = readJSON(STREAK_KEY);
    if (cur && typeof cur === "object") consider(box, cur.last, cur.n, cur.best || cur.n);
    var lava = readJSON("lavakule_daily_streak_v1");
    if (lava && typeof lava === "object") consider(box, lava.last, lava.cur, lava.best);
    GRANDMA.forEach(function (row) {
      var saved = readJSON(row[0]);
      if (!saved || !saved.streak) return;
      var last = saved.lastDay ? shiftIso(row[2], saved.lastDay | 0) : "";
      consider(box, last, saved.streak, saved.streak);
    });
    considerStats(box, (readJSON("echo.v1") || {}).stats);
    considerStats(box, (readJSON("tall.v1") || {}).stats);
    considerStats(box, (readJSON("trening.v1") || {}).stats);
    var rebus = readJSON("rebus.v1");
    if (rebus && rebus.byLang) {
      Object.keys(rebus.byLang).forEach(function (k) {
        considerStats(box, rebus.byLang[k] && rebus.byLang[k].stats);
      });
    }
    delete box._alive;
    if (!box.n && box.best) box.last = "";
    var packed = packStreak(cur && typeof cur === "object" ? cur : box);
    packed.last = box.last;
    packed.n = box.n;
    packed.best = box.best;
    packed.broke = !!box.broke;
    writeJSON(STREAK_KEY, packed);
    return packed;
  }
  function readStreak() {
    var o = readJSON(STREAK_KEY);
    if (!o || (o.v !== 2 && o.v !== 3 && o.v !== 4)) return migrateStreak();
    var packed = packStreak(o);
    packed = grantWeeklyFreeze(packed);
    return packed;
  }
  function grantWeeklyFreeze(s) {
    s = packStreak(s);
    var week = weekStamp();
    if (s.freezeWeek !== week) {
      s.freeze = 1;
      s.freezeWeek = week;
      writeJSON(STREAK_KEY, s);
    }
    return s;
  }
  function markPlayed(slug) {
    slug = slug || currentSlug();
    if (SKIP[slug]) return readStreak();
    var today = osloDate();
    var prev = readStreak();
    var state = packStreak(prev);
    state.last = today;
    state.broke = false;
    if (prev.last === today) {
      state.n = prev.n || 1;
      state.broke = !!prev.broke;
    } else if (prev.last === shiftIso(today, -1)) {
      state.n = (prev.n || 0) + 1;
    } else if (prev.freeze && prev.last === shiftIso(today, -2) && (prev.n || 0) > 0) {
      state.n = (prev.n || 0) + 1;
      state.freeze = 0;
      state.freezeUsed = today;
      state.away = 0;
      gcOnce("streak-freeze-used", "streak-freeze-used-" + today);
    } else {
      state.n = 1;
      state.broke = !!prev.last;
      state.away = prev.last ? daysBetween(prev.last, today) : 0;
    }
    if (state.n > state.best) state.best = state.n;
    writeJSON(STREAK_KEY, state);
    syncLoopStore(state);
    if (window.S60State && S60State.noteStreak) S60State.noteStreak(state.n, state.best, state.last);
    if (slug) remember(slug);
    return state;
  }
  function streak() {
    var s = readStreak();
    var today = osloDate();
    if (s.last && s.last !== today && s.last !== shiftIso(today, -1)) {
      if (s.freeze && s.last === shiftIso(today, -2) && s.n) {
        s.freezeReady = true;
        return s;
      }
      return packStreak({ last: s.last, n: 0, best: s.best || 0, freeze: s.freeze, freezeWeek: s.freezeWeek, freezeMonth: s.freezeMonth, freezeUsed: s.freezeUsed, away: daysBetween(s.last, today), paused: true });
    }
    return s;
  }
  function freezeLine() {
    var s = readStreak();
    var c = t();
    var today = osloDate();
    if (s.freezeUsed === today) return c.freezeUsed;
    if (s.freeze) {
      var live = streak();
      if (live.freezeReady) return c.freezeReady;
      return c.freezeOn;
    }
    return "";
  }
  function streakParts() {
    var s = streak();
    var c = t();
    var lines = [];
    if (s.broke && s.n) {
      var away = s.away | 0;
      if (!away && s.last) away = daysBetween(s.last, osloDate());
      if (away >= 2) lines.push(c.backAfter.replace("{n}", String(away)).replace("{d}", dayWord(away)));
      else lines.push(c.broke);
    }
    if (s.n) lines.push(fill(c.streak, s.n));
    /* Best only when it adds information: a paused streak, or a best above today. */
    if (s.best && (!s.n || s.best > s.n)) lines.push(fill(c.best, s.best));
    var freeze = freezeLine();
    if (freeze) lines.push(freeze);
    return lines;
  }
  function streakLine() { return streakParts().join(" · "); }
  function plays() {
    var o = readJSON(PLAYS_KEY);
    if (!o || typeof o !== "object") o = { v: 1, total: 0, games: {} };
    if (!o.games || typeof o.games !== "object") o.games = {};
    o.total = o.total | 0;
    return o;
  }
  function bumpPlays(slug) {
    var o = plays();
    o.total = (o.total | 0) + 1;
    if (slug) o.games[slug] = (o.games[slug] | 0) + 1;
    writeJSON(PLAYS_KEY, o);
    return o;
  }
  function identityParts(slug) {
    slug = slug || currentSlug();
    var bits = [];
    var rec = slug ? records(slug) : {};
    var best = rec.normal || rec.daily;
    if (best && best.score) {
      bits.push(ui("bestOn").replace("{n}", String(best.score)).replace("{d}", formatIso(best.at)));
    }
    var n = plays().total | 0;
    if (n === 1) bits.push(ui("rounds1"));
    else if (n) bits.push(ui("rounds").replace("{n}", String(n)));
    return bits;
  }
  function homeLine() {
    var bits = streakParts();
    var n = plays().total | 0;
    if (n === 1) bits.push(ui("rounds1"));
    else if (n) bits.push(ui("rounds").replace("{n}", String(n)));
    return bits.join(" · ");
  }
  function formatIso(iso) {
    iso = asIso(iso) || osloDate();
    var p = iso.split("-");
    if (langOf() === "en") return (+p[2]) + " " + MONTHS[(+p[1]) - 1] + " " + p[0];
    return (+p[2]) + "." + p[1] + "." + p[0];
  }
  function rematchCopy(slug) {
    slug = slug || currentSlug();
    return SPRINT[slug] ? ui("sprint") : ui("again");
  }
  function dayGames() {
    var o = readJSON(DAY_GAMES_KEY);
    var today = osloDate();
    if (!o || o.date !== today || !Array.isArray(o.slugs)) return { date: today, slugs: [] };
    return { date: today, slugs: o.slugs.filter(Boolean) };
  }
  function noteDayGame(slug) {
    if (!slug || SKIP[slug]) return dayGames();
    var o = dayGames();
    if (o.slugs.indexOf(slug) < 0) o.slugs.push(slug);
    writeJSON(DAY_GAMES_KEY, o);
    maybeEarnFreeze(o);
    return o;
  }
  function maybeEarnFreeze(day) {
    return grantWeeklyFreeze(readStreak());
  }
  function doneRounds() {
    var n = 0;
    try { n = parseInt(localStorage.getItem(DONE_KEY) || "0", 10); } catch (e) { n = 0; }
    if (!n) n = plays().total | 0;
    return n > 0 ? n : 0;
  }
  function bumpDoneRounds() {
    var n = doneRounds() + 1;
    try { localStorage.setItem(DONE_KEY, String(n)); } catch (e) {}
    return n;
  }
  function lastRuns() {
    var o = readJSON(LAST_RUN_KEY);
    if (!o || typeof o !== "object") o = { v: 1, games: {} };
    if (!o.games || typeof o.games !== "object") o.games = {};
    return o;
  }
  function firstNum(v) {
    var m = String(v == null ? "" : v).match(/-?\d+/);
    return m ? parseInt(m[0], 10) : 0;
  }
  function noteLastRun(slug, score) {
    slug = slug || currentSlug();
    score = firstNum(score);
    if (!slug || SKIP[slug] || score <= 0) return null;
    var book = lastRuns();
    var prev = book.games[slug] || null;
    book.games[slug] = {
      score: score,
      at: osloDate(),
      prev: prev ? prev.score : null,
      prevAt: prev ? prev.at : ""
    };
    writeJSON(LAST_RUN_KEY, book);
    return { prev: prev, now: book.games[slug] };
  }
  function compareLines(slug, score) {
    slug = slug || currentSlug();
    score = firstNum(score);
    var c = t();
    var lines = [];
    var lower = !!LOWER_BETTER[slug];
    var book = lastRuns();
    var saved = slug && book.games[slug];
    if (saved && saved.prev != null && score > 0) {
      var delta = lower ? (saved.prev - score) : (score - saved.prev);
      var yday = saved.prevAt === shiftIso(osloDate(), -1);
      if (delta === 0) lines.push(c.vsSame);
      else if (delta > 0) lines.push((yday ? c.vsYday : c.vsPrev).replace("{n}", String(delta)));
      else lines.push((yday ? c.vsYdayLess : c.vsPrevLess).replace("{n}", String(Math.abs(delta))));
    }
    if (!lines.length) {
      var rec = slug ? records(slug) : {};
      var best = (rec.daily && rec.daily.score) || (rec.normal && rec.normal.score) || 0;
      if (score > 0 && best) {
        if ((!lower && score > best) || (lower && score < best)) lines.push(c.vsBestBeat);
        else {
          var gap = lower ? (score - best) : (best - score);
          if (gap > 0) lines.push(c.vsBest.replace("{n}", String(gap)));
        }
      }
    }
    return lines.slice(0, 2);
  }
  function nextDaily(here) {
    here = here || currentSlug();
    var lang = langOf();
    for (var i = 0; i < DAILY_HOME.length; i++) {
      var slug = DAILY_HOME[i];
      if (slug === here || doneToday(slug)) continue;
      var g = bySlug(slug);
      if (!g || !allowed(g, lang)) continue;
      var href = g.path[lang];
      if (slug === "logikk" || slug === "lavakule") href += "?daily=1";
      return { slug: slug, href: href, title: g.title[lang] };
    }
    return null;
  }
  function detectEntry() {
    try {
      var saved = sessionStorage.getItem(ENTRY_KEY);
      if (saved === "daily" || saved === "catalog") return saved;
    } catch (e) {}
    var path = location.pathname || "";
    var search = location.search || "";
    if (/\/daily\/?$/.test(path) || /[?&]daily=1(?:&|$)/.test(search)) return "daily";
    try {
      var ref = document.referrer || "";
      if (/stop60\.no\/(?:en\/|pl\/)?daily\/?/.test(ref) || /[?&]daily=1(?:&|$)/.test(ref)) return "daily";
    } catch (e2) {}
    return "catalog";
  }
  function setEntry(src) {
    src = src === "daily" ? "daily" : "catalog";
    try { sessionStorage.setItem(ENTRY_KEY, src); } catch (e) {}
    writeJSON(ENTRY_KEY, { src: src, day: osloDate() });
    return src;
  }
  function entrySrc() {
    var src = detectEntry();
    try {
      if (!sessionStorage.getItem(ENTRY_KEY)) setEntry(src);
      else src = sessionStorage.getItem(ENTRY_KEY) || src;
    } catch (e) { setEntry(src); }
    return src === "daily" ? "daily" : "catalog";
  }
  function lastEntrySrc() {
    var o = readJSON(ENTRY_KEY);
    if (o && (o.src === "daily" || o.src === "catalog")) return o.src;
    return entrySrc();
  }
  function bindEntryClicks() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (a.hasAttribute("data-daily") || /[?&]daily=1(?:&|$)/.test(href) || /\/daily\/?$/.test(href.split("?")[0])) {
        setEntry("daily");
        return;
      }
      if (a.closest && (a.closest(".card") || a.closest("#spill") || a.closest(".s60-cont"))) setEntry("catalog");
    }, true);
  }

  function loadRec() {
    var o = readJSON(RECORD_KEY);
    if (!o || typeof o !== "object" || !o.games) o = { v: 1, games: {} };
    if (!o.games || typeof o.games !== "object") o.games = {};
    return o;
  }
  function numOf(v) {
    var n = parseInt(String(v == null ? "" : v).replace(/[^\d-]/g, ""), 10);
    return isFinite(n) ? n : 0;
  }
  function adopt(rec, slug, mode, score) {
    score = score | 0;
    if (!slug || SKIP[slug] || score <= 0) return;
    var g = rec.games[slug] || (rec.games[slug] = {});
    var prev = g[mode] && g[mode].score | 0;
    if (!prev || score > prev) g[mode] = { score: score, at: osloDate() };
  }
  function migrateRecords(rec) {
    if (rec.migrated) return rec;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        var named = /^s60_(.+)_best$/.exec(k);
        if (named) adopt(rec, named[1], "normal", numOf(localStorage.getItem(k)));
        if (k === "lavakule_best_v1") adopt(rec, "lavakule", "normal", numOf(localStorage.getItem(k)));
        if (/^lavakule_daily_\d{8}$/.test(k)) adopt(rec, "lavakule", "daily", numOf(localStorage.getItem(k)));
      }
    } catch (e) {}
    GRANDMA.forEach(function (row) {
      var saved = readJSON(row[0]);
      if (!saved) return;
      adopt(rec, row[1], "normal", saved.best | 0);
      if (saved.daily && saved.daily.score) adopt(rec, row[1], "daily", saved.daily.score | 0);
    });
    rec.migrated = 1;
    rec.v = 1;
    writeJSON(RECORD_KEY, rec);
    return rec;
  }
  function noteScore(slug, mode, score, opts) {
    opts = opts || {};
    slug = slug || currentSlug();
    mode = mode || "normal";
    if (!slug || SKIP[slug]) return null;
    score = Math.round(Number(score));
    if (!isFinite(score) || score <= 0) return null;
    var rec = migrateRecords(loadRec());
    var g = rec.games[slug] || (rec.games[slug] = {});
    var prev = g[mode] && isFinite(g[mode].score) ? g[mode].score : null;
    var lower = !!opts.lower;
    var better = prev == null || (lower ? score < prev : score > prev);
    if (better) {
      g[mode] = { score: score, at: osloDate() };
      writeJSON(RECORD_KEY, rec);
      if (window.S60State && S60State.noteRecord) S60State.noteRecord(slug, score);
    }
    var best = g[mode] ? g[mode].score : score;
    var close = !better && prev != null && !lower && score >= prev * 0.8;
    var result = { slug: slug, mode: mode, score: score, best: best, isBest: !!better, prev: prev, close: !!close, lower: lower };
    if (!opts.silent) showRecord(opts.root, result);
    return result;
  }
  function records(slug) {
    var rec = migrateRecords(loadRec());
    return (slug && rec.games[slug]) || {};
  }
  function recordLine(slug) {
    var g = records(slug);
    var c = t();
    var bits = [];
    if (g.normal && g.normal.score) bits.push(c.recShort.replace("{n}", String(g.normal.score)));
    if (g.daily && g.daily.score) bits.push(c.dayShort.replace("{n}", String(g.daily.score)));
    return bits.join(" · ");
  }

  function readRecent() {
    var own = readJSON(RECENT_KEY);
    var items = own && Array.isArray(own.items) ? own.items : [];
    var guide = readJSON(GUIDE_KEY);
    var fromGuide = guide && Array.isArray(guide.recent) ? guide.recent : [];
    var out = [];
    items.forEach(function (it) {
      var slug = it && it.slug;
      if (slug && !SKIP[slug] && !hiddenGame(slug) && bySlug(slug) && out.indexOf(slug) < 0) out.push(slug);
    });
    fromGuide.forEach(function (slug) {
      if (slug && !SKIP[slug] && !hiddenGame(slug) && bySlug(slug) && out.indexOf(slug) < 0) out.push(slug);
    });
    return out;
  }
  function remember(slug) {
    if (!slug || SKIP[slug] || !bySlug(slug)) return;
    var own = readJSON(RECENT_KEY);
    var items = own && Array.isArray(own.items) ? own.items.slice() : [];
    items = [{ slug: slug, at: osloDate() }].concat(items.filter(function (it) { return it && it.slug !== slug; })).slice(0, 8);
    writeJSON(RECENT_KEY, { v: 1, items: items });
    var guide = readJSON(GUIDE_KEY);
    if (guide && typeof guide === "object") {
      var recent = Array.isArray(guide.recent) ? guide.recent : [];
      guide.recent = [slug].concat(recent.filter(function (s) { return s !== slug; })).slice(0, 8);
      writeJSON(GUIDE_KEY, guide);
    }
  }

  function dateLabel(lang) {
    lang = lang || langOf();
    var iso = osloDate();
    var p = iso.split("-");
    if (lang === "en") return (+p[2]) + " " + MONTHS[(+p[1]) - 1] + " " + p[0];
    return (+p[2]) + "." + p[1] + "." + p[0];
  }
  function isDateLine(ln) {
    return /^\d{1,2}\.\d{2}\.\d{4}$/.test(ln) || /^\d{1,2} [A-Z][a-z]{2} \d{4}$/.test(ln);
  }
  function gameUrl(slug, lang) {
    slug = slug || currentSlug();
    lang = lang || langOf();
    var g = bySlug(slug);
    var path = g ? g.path[lang] : (slug ? "/" + slug + "/" : "/");
    if (path.charAt(0) !== "/") path = "/" + path;
    return "https://stop60.no" + path;
  }
  function specificLink(ln) {
    return /stop60\.no\/[a-z0-9]/.test(ln);
  }
  function decorateCard(text, opts) {
    opts = opts || {};
    var lines = String(text || "").split("\n").map(function (ln) {
      return ln.replace(/\s+$/, "").replace(/https?:\/\/[^/\s]+(?=\/)/g, "https://stop60.no");
    });
    lines = lines.filter(function (ln) {
      var s = ln.trim();
      return s && s !== "stop60.no" && s !== "https://stop60.no" && s !== "https://stop60.no/";
    });
    var name = opts.name || "";
    if (!lines.length && name) lines.push(name);
    var date = dateLabel();
    if (!lines.some(isDateLine)) {
      if (lines.length) lines.splice(1, 0, date);
      else lines.push(date);
    }
    var haveStreak = lines.some(function (ln) { return /Seria:|Serie:|Streak:/.test(ln); });
    if (!haveStreak) streakParts().forEach(function (ln) { if (lines.indexOf(ln) < 0) lines.push(ln); });
    var daily = ui("dailyShare").replace("{x}", String(dailyProgress().done)).replace("{y}", String(dailyProgress().total));
    if (lines.indexOf(daily) < 0) lines.push(daily);
    var hook = ui("tomorrow");
    if (lines.indexOf(hook) < 0) lines.push(hook);
    if (!lines.some(function (ln) { return /stop60\.no/.test(ln); })) lines.push("stop60.no");
    var url = "";
    for (var i = 0; i < lines.length; i++) if (specificLink(lines[i])) url = lines[i].trim();
    if (!url) {
      url = opts.url && specificLink(opts.url) ? String(opts.url).trim() : gameUrl(opts.slug);
      lines.push(url);
    }
    return lines.join("\n").replace(/\bStop60\b/g, "stop60.no");
  }
  function cardFoot(slug) {
    var lines = [dateLabel()];
    streakParts().forEach(function (ln) { lines.push(ln); });
    lines.push(gameUrl(slug));
    return lines.join("\n");
  }

  function gc(path) {
    var tries = 0;
    function send() {
      try {
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count({ path: path, title: path, event: true });
          return;
        }
      } catch (e) {}
      if (tries++ < 24) window.setTimeout(send, 250);
    }
    send();
  }
  function gcOnce(path, key) {
    key = key || path;
    var bag = {};
    try { bag = JSON.parse(sessionStorage.getItem(GC_KEY) || "{}") || {}; } catch (e) { bag = {}; }
    if (bag[key]) return;
    bag[key] = 1;
    try { sessionStorage.setItem(GC_KEY, JSON.stringify(bag)); } catch (e2) {}
    gc(path);
  }
  function checkReturn() {
    var s = readStreak();
    var today = osloDate();
    if (!s.last || s.last === today) return;
    var gap = daysBetween(s.last, today);
    var key = gap === 1 ? "d1" : gap === 7 ? "d7" : gap === 30 ? "d30" : "";
    if (!key) return;
    var fired = readJSON(RETURN_KEY) || {};
    if (fired[key] === today) return;
    gc("return-" + key);
    var src = lastEntrySrc();
    if (key === "d1" || key === "d7") gc("return-" + key + "-" + src);
    fired[key] = today;
    writeJSON(RETURN_KEY, fired);
  }
  function lastPlayed(slug) {
    var own = readJSON(RECENT_KEY);
    var items = own && Array.isArray(own.items) ? own.items : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i] && items[i].slug === slug) return asIso(items[i].at);
    }
    return "";
  }
  function checkGameReturn(slug) {
    if (!slug || SKIP[slug]) return;
    var last = lastPlayed(slug);
    var today = osloDate();
    if (!last || last === today) return;
    if (daysBetween(last, today) !== 1) return;
    var fired = readJSON(RETURN_KEY) || {};
    var key = "d1-" + slug;
    if (fired[key] === today) return;
    gc("return-d1-" + slug);
    fired[key] = today;
    writeJSON(RETURN_KEY, fired);
  }
  function sessionStarts() {
    try { return JSON.parse(sessionStorage.getItem(START_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function noteRoundStart(slug) {
    slug = slug || currentSlug();
    if (!slug || SKIP[slug]) return 0;
    var now = Date.now();
    if (noteRoundStart.lock && now - noteRoundStart.lock < 700) return sessionStarts()[slug] | 0;
    noteRoundStart.lock = now;
    var bag = sessionStarts();
    var n = (bag[slug] | 0) + 1;
    bag[slug] = n;
    bag._all = (bag._all | 0) + 1;
    try { sessionStorage.setItem(START_KEY, JSON.stringify(bag)); } catch (e) {}
    bumpPlays(slug);
    markPlayed(slug);
    var src = entrySrc();
    var mode = "arcade";
    try {
      var q = new URLSearchParams(location.search);
      if (q.get("daily") === "1" || /[?&]d=/.test(location.search) || src === "daily") mode = "daily";
      if (q.get("vs") === "1" || /duo|hotseat|2p/.test(String(q.get("mode") || ""))) mode = "vs";
    } catch (eq) {}
    var fromCh = "0";
    try {
      var qq = new URLSearchParams(location.search);
      if (qq.get("ref") === "challenge" || qq.get("challenge") || qq.get("beat") || qq.get("target")) fromCh = "1";
    } catch (ec) {}
    gc("game_start/" + slug + "/" + mode + "/" + fromCh);
    if (n === 1) {
      gcOnce("start-" + slug, "start-" + slug);
      if (bag._all === 1) {
        gcOnce("round-first", "round-first");
        gcOnce("round-first-" + src, "round-first-" + src);
      }
    } else {
      gcOnce("replay-" + slug, "replay-" + slug + "-" + n);
      gcOnce("round-replay", "round-replay-" + bag._all);
      gcOnce("round-replay-" + src, "round-replay-" + src + "-" + bag._all);
    }
    armTen(slug, n);
    return n;
  }
  var ten = { slug: "", n: 0, t0: 0, timer: 0, done: false };
  function clearTen() {
    if (ten.timer) window.clearTimeout(ten.timer);
    ten.timer = 0;
  }
  function armTen(slug, n) {
    if (ten.slug && !ten.done && Date.now() - ten.t0 < 10000) finishTen("drop");
    clearTen();
    ten = { slug: slug, n: n || 1, t0: Date.now(), timer: 0, done: false };
    ten.timer = window.setTimeout(function () { finishTen("survive"); }, 10000);
  }
  function finishTen(kind) {
    if (!ten.slug || ten.done) return;
    var elapsed = Date.now() - ten.t0;
    if (kind === "survive" && elapsed < 9500) return;
    ten.done = true;
    clearTen();
    var slug = ten.slug;
    var tag = ten.n + "-" + ten.t0;
    if (kind === "survive") {
      gcOnce("survive-10s", "agg-survive-10s-" + tag);
      gcOnce("survive-10s-" + slug, "survive-10s-" + slug + "-" + tag);
    } else {
      gcOnce("drop-10s", "agg-drop-10s-" + tag);
      gcOnce("drop-10s-" + slug, "drop-10s-" + slug + "-" + tag);
    }
  }
  function inSeasonNow() {
    var p = osloParts(new Date());
    return +p.month === 12 && +p.day <= 26;
  }
  function randomGame() {
    var lang = langOf();
    var season = inSeasonNow();
    var pool = GAMES.filter(function (g) {
      if (!allowed(g, lang) || RANDOM_SKIP[g.slug]) return false;
      if (SEASONAL[g.slug] && !season) return false;
      return !!SPRINT[g.slug] || g.lively;
    });
    if (!pool.length) {
      pool = GAMES.filter(function (g) { return allowed(g, lang) && !RANDOM_SKIP[g.slug]; });
    }
    if (!pool.length) return null;
    var i = Math.floor(Math.random() * pool.length);
    var g = pool[i];
    return { slug: g.slug, href: g.path[lang], title: g.title[lang] };
  }

  function imageOf(g, lang) {
    if (g.slug === "logikk") return "/assets/logikk-tile-" + lang + "-800.webp?v=5";
    if (g.slug === "hefau") return "/assets/hefau-tile-" + lang + "-800.webp?v=5";
    return g.image;
  }
  /* Recent tiles on the homes moved into /assets/s60-quick.js so they are not drawn twice. */
  function mountHome() {}

  function suggest(slug) {
    slug = slug || currentSlug();
    var here = bySlug(slug);
    var lang = langOf();
    var wantLively = !(here && here.lively);
    var pool = GAMES.filter(function (g) {
      return allowed(g, lang) && g.slug !== slug && g.lively === wantLively;
    });
    if (!pool.length) pool = GAMES.filter(function (g) { return allowed(g, lang) && g.slug !== slug; });
    if (!pool.length) return null;
    var i = hash((slug || "home") + "@" + osloDate()) % pool.length;
    return pool[i];
  }
  function rounds() {
    try { return JSON.parse(sessionStorage.getItem(ROUND_KEY) || "{}"); } catch (e) { return {}; }
  }
  function bumpRounds(slug) {
    var o = rounds();
    o[slug] = (o[slug] | 0) + 1;
    try { sessionStorage.setItem(ROUND_KEY, JSON.stringify(o)); } catch (e) {}
    return o[slug];
  }
  function roundCount(slug) {
    return rounds()[slug] | 0;
  }

  var rematchFn = null;
  var rematchLabel = "";
  var dock;
  function css() {
    if (document.getElementById("s60rt-css")) return;
    var st = document.createElement("style");
    st.id = "s60rt-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function ensureDock() {
    css();
    if (dock && dock.isConnected) return dock;
    dock = document.createElement("div");
    dock.id = "s60rt-dock";
    dock.hidden = true;
    ["pointerdown", "touchstart", "mousedown", "click"].forEach(function (ev) {
      dock.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
    document.body.appendChild(dock);
    return dock;
  }
  function onRematch(fn, label) {
    rematchFn = typeof fn === "function" ? fn : null;
    rematchLabel = label || "";
  }
  function findRematch(root) {
    if (!root) return null;
    return root.querySelector("#againBtn, #replayBtn, #retryBtn, #echoAgain, #sprintAgain, [data-s60-rematch]");
  }
  function detectMode(root) {
    var over = document.getElementById("over");
    if (over && over.dataset && over.dataset.s60Mode) return over.dataset.s60Mode;
    if (root && root.dataset && root.dataset.s60Mode) return root.dataset.s60Mode;
    if (/[?&]daily=1(?:&|$)/.test(location.search)) return "daily";
    var cd = document.getElementById("oCd");
    if (cd && !cd.hidden) return "daily";
    return "normal";
  }
  function readScore(root) {
    var el = (root && root.querySelector("#oScore, #finalV, #endScore, #ovScore, #score, [data-score]")) || document.getElementById("oScore") || document.getElementById("ovScore");
    if (!el) return "";
    var m = (el.textContent || "").replace(/\s/g, "").match(/-?\d[\d.,]*/);
    return m ? m[0] : "";
  }
  function gapAmount(result) {
    if (!result || result.prev == null) return 0;
    var gap = result.lower ? (result.score - result.prev) : (result.prev - result.score);
    return gap > 0 ? gap : 0;
  }
  function liveGapText(score, best, lower) {
    score = Math.round(Number(score) || 0);
    best = Math.round(Number(best) || 0);
    if (best <= 0) return "";
    if (lower) {
      if (score > 0 && score < best) return ui("gapBeat");
      if (score > 0 && score === best) return ui("gap").replace("{n}", "0");
      return "";
    }
    if (score > best) return ui("gapBeat");
    var left = best - score;
    if (left <= 0) return ui("gapBeat");
    return ui("gapLive").replace("{n}", String(left));
  }
  function paintIdentity(root, slug) {
    if (!root) return;
    var host = endHost(root);
    var bits = identityParts(slug);
    if (!bits.length) return;
    var p = host.querySelector(".s60rt-id");
    if (!p) {
      p = document.createElement("p");
      p.className = "s60rt-id";
      var rec = host.querySelector(".s60rt-record");
      if (rec && rec.parentNode) rec.parentNode.insertBefore(p, rec.nextSibling);
      else if (host.firstChild) host.insertBefore(p, host.firstChild);
      else host.appendChild(p);
    }
    p.textContent = bits.join(" · ");
  }
  function showRecord(root, result) {
    if (!result) return;
    var msg = "";
    var scoreBit = result.score ? ui("scoreNow").replace("{n}", String(result.score)) : "";
    if (result.isBest) msg = result.mode === "daily" ? ui("recordDaily") : ui("record");
    else {
      var gap = gapAmount(result);
      if (gap) msg = ui("gap").replace("{n}", String(gap));
      else if (result.close) msg = ui("close");
    }
    if (scoreBit && msg) msg = scoreBit + ". " + msg;
    else if (scoreBit && !msg) msg = scoreBit;
    if (!msg) return;
    var host = endHost(root || document.getElementById("over") || document.body);
    var p = host.querySelector(".s60rt-record");
    if (!p) {
      p = document.createElement("p");
      p.className = "s60rt-record";
      if (host.firstChild) host.insertBefore(p, host.firstChild);
      else host.appendChild(p);
    }
    p.textContent = msg;
    paintIdentity(host, result.slug);
  }
  function paintStreakNode(root) {
    var lines = streakParts();
    if (!lines.length || !root) return;
    var host = endHost(root);
    var nodes = host.querySelectorAll("#oStreak, #mStreak, [data-s60-streak-line]");
    if (!nodes.length) {
      var p = host.querySelector(".s60rt-streak");
      if (!p) {
        p = document.createElement("p");
        p.className = "s60rt-streak";
        var title = host.querySelector("h2, h1");
        if (title && title.parentNode) title.parentNode.insertBefore(p, title.nextSibling);
        else host.appendChild(p);
      }
      p.textContent = lines.join(" · ");
      return;
    }
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].hidden = false;
      nodes[i].textContent = lines.join(" · ");
    }
  }
  function endHost(root) {
    if (!root) return document.body;
    if (root.tagName === "DIALOG") return root.querySelector(".sheet") || root;
    if (root.closest && root.closest("dialog")) {
      var d = root.closest("dialog");
      return d.querySelector(".sheet") || d;
    }
    if (root.classList && (root.classList.contains("card") || root.classList.contains("sheet"))) return root;
    var card = root.querySelector(":scope > .card, :scope > .sheet") || root.querySelector(".card, .sheet");
    return card || root;
  }
  function attach(root, opts) {
    opts = opts || {};
    var slug = opts.slug || currentSlug();
    if (!root || !slug || SKIP[slug]) return;
    ensureDock();
    if (root.dataset.s60rtRound !== "1") {
      root.dataset.s60rtRound = "1";
      bumpRounds(slug);
      noteRoundDone(slug, readScore(root));
    }
    /* Keep the rematch row inside the result card. A viewport-fixed bar
       covered the board, the result buttons and the next-game links. */
    var host = endHost(root);
    dock.classList.add("s60rt-in");
    dock.hidden = false;
    var btn = findRematch(root) || findRematch(dock);
    if (!host.contains(dock)) {
      var dialog = root.tagName === "DIALOG" || (root.closest && root.closest("dialog"));
      var title = host.querySelector && host.querySelector("h2, h1");
      if (dialog && title && title.parentNode === host) host.insertBefore(dock, title.nextSibling);
      else if (btn && btn.parentNode && !dock.contains(btn)) btn.parentNode.insertBefore(dock, btn);
      else {
        var love = host.querySelector("#overLove, .love");
        if (love && love.parentNode) love.parentNode.insertBefore(dock, love);
        else host.appendChild(dock);
      }
    }
    var extras = dock.querySelectorAll(".s60rt-alt, .s60rt-made");
    for (var ei = 0; ei < extras.length; ei++) extras[ei].remove();
    var label = rematchLabel || rematchCopy(slug);
    if (btn && !dock.contains(btn)) {
      btn.classList.add("s60rt-again");
      btn.textContent = label;
      dock.appendChild(btn);
    } else if (btn && dock.contains(btn)) {
      btn.classList.add("s60rt-again");
      btn.textContent = label;
    } else if (!btn && rematchFn) {
      var made = document.createElement("button");
      made.type = "button";
      made.className = "s60rt-again s60rt-made";
      made.textContent = label;
      made.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        noteRoundStart(slug);
        if (rematchFn) rematchFn();
        else if (btn) btn.click();
      });
      dock.appendChild(made);
    }
    paintStreakNode(root);
    paintIdentity(root, slug);
    if (document.querySelector(".s60nx")) dock.hidden = true;
    if (ten.slug && !ten.done) finishTen(Date.now() - ten.t0 >= 10000 ? "survive" : "drop");
    if (!NO_AUTO[slug] && !opts.skipScore) {
      var raw = readScore(root);
      var score = numOf(raw);
      if (score > 0) noteScore(slug, detectMode(root), score, { root: root });
    } else {
      var raw2 = readScore(root);
      var score2 = numOf(raw2);
      if (score2 > 0) {
        var prevBest = records(slug);
        var mode = detectMode(root);
        var prev = prevBest[mode] && prevBest[mode].score;
        showRecord(root, {
          slug: slug, mode: mode, score: score2, best: prev || score2,
          isBest: prev == null || score2 > prev, prev: prev == null ? null : prev,
          close: prev != null && score2 >= prev * 0.8 && score2 <= prev, lower: false
        });
      }
    }
  }
  function hideDock() {
    if (!dock) return;
    dock.hidden = true;
  }
  function visible(el) {
    if (!el) return false;
    if (el.tagName === "DIALOG") return !!el.open;
    if (el.hidden || el.getAttribute("hidden") != null) return false;
    var st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  }
  function endRoot() {
    var end = document.getElementById("end");
    if (visible(end)) return end;
    var ids = ["sprintCard", "over", "end-overlay", "endOv"];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (visible(el)) return el;
    }
    return null;
  }
  function syncEnd() {
    var el = endRoot();
    if (el) attach(el);
    else {
      ["over", "end", "end-overlay", "endOv", "sprintCard"].forEach(function (id) {
        var node = document.getElementById(id);
        if (node) delete node.dataset.s60rtRound;
      });
      hideDock();
    }
  }
  function watch(el) {
    if (!el || el.dataset.s60rtWatch) return;
    el.dataset.s60rtWatch = "1";
    new MutationObserver(syncEnd).observe(el, { attributes: true, attributeFilter: ["hidden", "open", "class", "style"] });
  }
  function paintHomeStreak() {
    var msg = homeLine();
    var homeLineEl = document.querySelector("[data-s60-line]");
    var nodes = document.querySelectorAll("[data-s60-streak]");
    for (var i = 0; i < nodes.length; i++) {
      /* Homepage already paints the streak into [data-s60-line]. Showing the
         same homeLine again in [data-s60-streak] duplicated the line. */
      if (homeLineEl && nodes[i].closest && nodes[i].closest("#s60-you")) {
        nodes[i].textContent = "";
        nodes[i].hidden = true;
        continue;
      }
      nodes[i].textContent = msg;
      nodes[i].hidden = !msg;
    }
  }
  function boot() {
    if (boot.done) return;
    boot.done = true;
    var slug = currentSlug();
    if (SKIP[slug]) return;
    migrateStreak();
    migrateRecords(loadRec());
    if (window.S60State && S60State.load) S60State.load();
    entrySrc();
    gcOnce("src-" + entrySrc(), "src-" + entrySrc());
    bindEntryClicks();
    checkReturn();
    if (slug) checkGameReturn(slug);
    mountHome();
    paintHomeStreak();
    ["over", "end", "end-overlay", "endOv", "sprintCard"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) watch(el);
    });
    syncEnd();
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest && e.target.closest("#playBtn, #startBtn, #goBtn, #againBtn, #replayBtn, #retryBtn, #echoAgain, #sprintStart, #sprintAgain, [data-s60-rematch], button.s60-start, a.s60-start, .s60rt-again, .s60nx-again");
      if (b && slug) noteRoundStart(slug);
    }, true);
    function leaveEarly() {
      if (ten.slug && !ten.done && Date.now() - ten.t0 < 10000) finishTen("drop");
    }
    window.addEventListener("pagehide", leaveEarly);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") leaveEarly();
    });
  }

  window.S60Retention = {
    osloDate: osloDate,
    playDate: playDate,
    dayNumber: dayNumber,
    msUntilOsloMidnight: msUntilOsloMidnight,
    countdownText: countdownText,
    osloKey: osloKey,
    shiftIso: shiftIso,
    seed: seed,
    markPlayed: markPlayed,
    streak: streak,
    streakLine: streakLine,
    homeLine: homeLine,
    remember: remember,
    recent: readRecent,
    noteScore: noteScore,
    records: records,
    dateLabel: dateLabel,
    gameUrl: gameUrl,
    decorateCard: decorateCard,
    cardFoot: cardFoot,
    suggest: suggest,
    onRematch: onRematch,
    attach: attach,
    t: ui,
    roundCount: roundCount,
    ready: boot,
    game: bySlug,
    lang: langOf,
    cardImage: imageOf,
    ok: allowed,
    recordBook: function () { return migrateRecords(loadRec()).games; },
    recordLine: recordLine,
    liveGapText: liveGapText,
    randomGame: randomGame,
    rematchCopy: rematchCopy,
    identityLine: function (slug) { return identityParts(slug).join(" · "); },
    noteRoundStart: noteRoundStart,
    plays: plays,
    dailyProgress: dailyProgress,
    dailyProgressLine: dailyProgressLine,
    compareLines: compareLines,
    nextDaily: nextDaily,
    noteRoundDone: noteRoundDone,
    doneRounds: doneRounds,
    freezeLine: freezeLine,
    entrySrc: entrySrc,
    weekStamp: weekStamp,
    syncLoopStore: syncLoopStore
  };

  var doneLock = { slug: "", t: 0 };
  function noteRoundDone(slug, score) {
    slug = slug || currentSlug();
    var now = Date.now();
    if (doneLock.slug === slug && now - doneLock.t < 900) return doneRounds();
    doneLock = { slug: slug, t: now };
    var n = bumpDoneRounds();
    if (slug) noteDayGame(slug);
    if (score != null && score !== "") noteLastRun(slug, score);
    markPlayed(slug);
    if (window.S60State && S60State.completeDaily) S60State.completeDaily(slug, score);
    var recNew = "0";
    try {
      var book = records(slug);
      var best = (book.daily && book.daily.score) || (book.normal && book.normal.score) || 0;
      if (score != null && score !== "" && Number(score) >= best) recNew = "1";
    } catch (er) {}
    var dur = 0;
    try { if (ten.t0) dur = Math.max(0, Math.round((Date.now() - ten.t0) / 1000)); } catch (ed) {}
    gc("game_end/" + slug + "/" + String(score == null ? "" : score) + "/" + recNew + "/" + dur);
    /* If the start click was missed, a finished first round still counts. */
    if (slug && !(sessionStarts()[slug] | 0)) noteRoundStart(slug);
    return n;
  }

  var DAILY_HOME = ["logikk", "rebus", "lavakule"];
  var DAILY_EPOCH = {
    nostekurv: "2026-10-31",
    pepperkaketarn: "2026-10-31",
    kakeboksen: "2026-11-23",
    "mormors-hage": "2026-11-23",
    syltetoyhylla: "2026-11-23",
    sokkeskuffen: "2026-11-23"
  };
  var DAILY_KEY = {
    nostekurv: "nostekurv.v1",
    pepperkaketarn: "pepperkaketarn.v1",
    kakeboksen: "kakeboksen.v1",
    "mormors-hage": "mormors-hage.v1",
    syltetoyhylla: "syltetoy.v1",
    sokkeskuffen: "sokkeskuffen.v1"
  };
  function localIsoDay() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function grandmaDone(slug) {
    var key = DAILY_KEY[slug];
    var epoch = DAILY_EPOCH[slug];
    if (!key || !epoch) return false;
    var saved = readJSON(key);
    if (!saved || !saved.daily) return false;
    return saved.daily.day === daysBetween(epoch, osloDate());
  }
  function doneToday(slug) {
    var iso = osloDate();
    if (DAILY_KEY[slug]) return grandmaDone(slug);
    if (slug === "lavakule") {
      var n = 0;
      try { n = parseInt(localStorage.getItem("lavakule_daily_" + osloKey()) || "0", 10); } catch (e) { n = 0; }
      return n > 0;
    }
    if (slug === "echo") {
      var echo = readJSON("echo.v1");
      var ep = echo && echo.progress;
      return !!(ep && ep.date === iso && ep.over);
    }
    if (slug === "rebus") {
      if (window.S60State && S60State.doneFromLegacy) return !!S60State.doneFromLegacy("rebus");
      var rebus = readJSON("rebus.v1");
      var bag = rebus && rebus.byLang && (rebus.byLang[langOf()] || rebus.byLang.nb);
      var rp = bag && bag.progress;
      return !!(rp && rp.date === iso && rp.over);
    }
    if (slug === "logikk") {
      var stats = readJSON("logikk_stats_v1");
      if (!stats || !stats.daily) return false;
      var local = localIsoDay();
      return !!(stats.daily[iso] || (local !== iso && stats.daily[local]));
    }
    return false;
  }
  function dailyProgress() {
    if (window.S60State && S60State.hubProgress) return S60State.hubProgress();
    var done = 0;
    for (var i = 0; i < DAILY_HOME.length; i++) if (doneToday(DAILY_HOME[i])) done++;
    return { done: done, total: DAILY_HOME.length };
  }
  function dailyProgressLine() {
    var p = dailyProgress();
    var lang = langOf();
    if (lang === "pl") return "Dzisiejsze wyzwania: " + p.done + " / " + p.total + " ukończone";
    if (lang === "en") return "Daily challenges: " + p.done + " / " + p.total + " done";
    return "Dagens utfordringer: " + p.done + " / " + p.total + " fullført";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
