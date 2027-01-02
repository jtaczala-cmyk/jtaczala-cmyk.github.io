/* stop60.no: next-game card, share text, daily streak, and a quiet install hint.
   Games include this file. It runs when a run ends (#over, #end, #end-overlay or #endOv becomes visible)
   and when a page calls S60Next.show(). */
(function () {
  "use strict";
  var SKIP = { strom: 1, power: 1, prad: 1, eddie: 1, "eddie-dice": 1, "eddies-dice": 1, terninger: 1 };
  /* Restore Pakkeflyet: set julegaver to false in /assets/s60-seasonal.js. */
  function hiddenGame(slug) {
    var map = window.S60_HIDDEN_GAMES;
    if (!map) return slug === "julegaver";
    return !!map[slug];
  }
  /* slug, titles no|en|pl, paths no|en|pl, image, polish-only */
  var RAW = [
    ["nostekurv", "Nøstekurv|Kitty Yarn|Motki kotki", "/nostekurv/|/nostekurv/en/|/nostekurv/pl/", "/nostekurv/card.jpg?v=6"],
    ["kakeboksen", "Kakeboksen|Cookie Tin|Babcina puszka ciastek", "/kakeboksen/|/kakeboksen/en/|/kakeboksen/pl/", "/kakeboksen/card.jpg?v=6"],
    ["mormors-hage", "Mormors hage|Grandma's Garden|Ogródek babci", "/mormors-hage/|/mormors-hage/en/|/mormors-hage/pl/", "/mormors-hage/card.jpg?v=6"],
    ["syltetoyhylla", "Syltetøyhylla|Jam Shelf|Babcine przetwory", "/syltetoyhylla/|/syltetoyhylla/en/|/syltetoyhylla/pl/", "/syltetoyhylla/card.jpg?v=6"],
    ["sokkeskuffen", "Sokkeskuffen|Sock Drawer|Skarpetkowa szuflada", "/sokkeskuffen/|/sokkeskuffen/en/|/sokkeskuffen/pl/", "/sokkeskuffen/card.jpg?v=6"],
    ["pepperkaketarn", "Pepperkaketårn|Gingerbread Tower|Babcine pierniki", "/pepperkaketarn/|/pepperkaketarn/en/|/pepperkaketarn/pl/", "/pepperkaketarn/card.jpg?v=6"],
    ["aximore", "Aximore|Aximore|Aximore", "/aximore/|/aximore/en/|/aximore/pl/", "/aximore/card.jpg?v=5"],
    ["stjernestorm", "Stjernestorm|Star Storm|Gwiezdna burza", "/stjernestorm/|/stjernestorm/en/|/stjernestorm/pl/", "/stjernestorm/card.jpg?v=5"],
    ["aspheris", "Aspheris|Aspheris|Aspheris", "/aspheris/|/aspheris/en/|/aspheris/pl/", "/aspheris/card.jpg?v=5"],
    ["lavakule", "Lavakule|Lava Marble|Lawowa kulka", "/lavakule/|/lavakule/en/|/lavakule/pl/", "/lavakule/card.jpg?v=5"],
    ["redning", "Redning|Sky Rescue|Redning", "/redning/|/redning/en/|/redning/pl/", "/assets/games/redning-card.webp?v=5"],
    ["ufobang", "Ufobang|Ufobang|Ufobang", "/ufobang/|/ufobang/en/|/ufobang/pl/", "/assets/games/ufobang-card.webp?v=5"],
    ["logikk", "Ren logikk|Pure Logic|Czysta logika", "/logikk/|/logikk/en/|/logikk/pl/", "/assets/logikk-tile-no-800.webp?v=5"],
    ["echo", "Echo|Echo|Echo", "/echo/|/echo/en/|/echo/pl/", "/echo/card.jpg?v=5"],
    ["rebus", "Gjett rebusen|Guess the Rebus|Odgadnij rebus", "/rebus/|/rebus/en/|/rebus/pl/", "/rebus/card.jpg?v=5"],
    ["tall", "Dagens tall|Number of the Day|Liczba dnia", "/tall/|/tall/en/|/tall/pl/", "/tall/card.jpg?v=5"],
    ["perlestien", "Perlestien|Pearl Path|Perłowa ścieżka", "/perlestien/|/perlestien/en/|/perlestien/pl/", "/perlestien/card.jpg?v=1"],
    ["trening", "Morgentrening for hodet|Morning Brain Warm-up|Poranny trening mózgu", "/trening/|/trening/en/|/trening/pl/", "/trening/card.jpg?v=5"],
    ["hefau", "Hefau|Hefau|Hefau", "/hefau/|/hefau/en/|/hefau/pl/", "/assets/games/hefau-card.webp?v=5"],
    ["robaki", "Sneaky Bugs|Sneaky Bugs|Sneaky Bugs", "/robaki/no/|/robaki/en/|/robaki/", "/assets/games/robaki-card.webp?v=5"],
    ["kometknus", "Kometknus|Comet Crusher|Kometknus", "/kometknus/|/kometknus/en/|/kometknus/pl/", "/kometknus/card.jpg?v=6"],
    ["kattesprang", "Kattesprang|Cat Leap|Koci Skok", "/kattesprang/|/kattesprang/en/|/kattesprang/pl/", "/kattesprang/card.jpg?v=5"],
    ["julegaver", "Pakkeflyet|Parcel Drop|Lot z paczkami", "/julegaver/|/julegaver/en/|/julegaver/pl/", "/julegaver/card.jpg?v=6"],
    ["sjakk", "Rampesjakk|Mischief Chess|Psotne Szachy", "/sjakk/|/sjakk/en/|/sjakk/pl/", "/sjakk/card.jpg?v=5"],
    ["musepote", "Musepote|Mouse Paws|Mysie Łapki", "/musepote/|/musepote/en/|/musepote/pl/", "/musepote/card.jpg?v=5"],
    ["dziki-w-warszawie", "Odyniec atakuje|Odyniec atakuje|Odyniec atakuje", "/dziki-w-warszawie/|/dziki-w-warszawie/|/dziki-w-warszawie/", "/dziki-w-warszawie/card.jpg?v=5", 1]
  ];
  var UI = {
    no: {
      title: "En til, hvis du vil",
      lead: "Disse spillene kan du også like. Ett trykk, så er du i gang.",
      today: "I dag",
      beat: "Klarer du å slå meg? Jeg heier på deg. Ny runde i morgen.",
      share: "Kopier resultatet",
      copied: "Lagt i utklippstavlen",
      challenge: "Utfordre en venn",
      passOn: "Send utfordringen videre",
      dailyHub: "Dagens utfordring",
      gapBest: "Bare {n} poeng unna rekorden din",
      gapBeat: "Mål å slå: {n}",
      gapLeft: "Det skiller {n} opp til {beat}",
      gapWon: "Målet {n} er slått",
      copyScore: "Kopier resultatet",
      againNow: "Spill igjen",
      next60: "Neste 60 s-spill",
      recNew: "NY REKORD",
      recDelta: "{n}",
      pts: "poeng",
      dayBadge: "Dag",
      sprintBadge: "60 s",
      nextDailyIn: "Neste daglige utfordring {t}",
      recGame: "Neste anbefalte spill",
      remind: "Legg til påminnelse",
      tempo: "Tempo {n}",
      paceGood: "Runde {n}/3 — fint tempo",
      freezeIco: "Beskyttelsesdag",
      add: "Legg til på hjemskjermen",
      later: "Ikke nå",
      install: "Legg til på hjemskjermen",
      ios: "Safari: Del → Legg til på Hjem-skjerm.",
      streak1: "Du spilte i dag. I morgen venter en ny utfordring.",
      streak: "{n} dager på rad. I morgen ligger et nytt brett klart.",
      magic: "Lyst til å prøve et til sammen med meg? I morgen venter et nytt brett.",
      again: "Spill igjen",
      sprint: "Spill igjen (60 s)",
      next: "Neste spill",
      nextDaily: "Neste daglige spill",
      home: "Til forsiden",
      daily: "Dagens utfordringer: {x} / {y} fullført",
      tomorrow: "I morgen kommer neste utfordring.",
      dailyShare: "Dagens sett: {x} av {y}"
    },
    en: {
      title: "One more with Magic?",
      lead: "You might enjoy these too. One tap and you're in.",
      today: "Today",
      beat: "Want to beat my score? I'll be glad if you try. A new round tomorrow.",
      share: "Copy score",
      copied: "Copied",
      challenge: "Challenge a friend",
      passOn: "Pass the challenge on",
      dailyHub: "Today's challenge",
      gapBest: "Only {n} points from your best",
      gapBeat: "Score to beat: {n}",
      gapLeft: "The gap to {beat} is {n}",
      gapWon: "The target {n} is beaten",
      copyScore: "Copy score",
      againNow: "Play again",
      next60: "Next 60s game",
      recNew: "NEW BEST",
      recDelta: "{n}",
      pts: "pts",
      dayBadge: "Day",
      sprintBadge: "60s",
      nextDailyIn: "Next daily challenge {t}",
      recGame: "Next recommended game",
      remind: "Add reminder",
      tempo: "Tempo {n}",
      paceGood: "Round {n}/3 — nice pace",
      freezeIco: "Protection day",
      add: "Add to Home Screen",
      later: "Not now",
      install: "Add to Home Screen",
      ios: "Safari: Share → Add to Home Screen.",
      streak1: "You played today. Tomorrow there's a new little round.",
      streak: "{n} days in a row. Tomorrow there's a fresh round waiting.",
      magic: "Want to try another one with me? There's a fresh one tomorrow.",
      again: "Play again",
      sprint: "Play again (60s)",
      next: "Next game",
      nextDaily: "Next daily game",
      home: "Home",
      daily: "Daily challenges: {x} / {y} done",
      tomorrow: "Tomorrow brings the next challenge.",
      dailyShare: "Today's set: {x} of {y}"
    },
    pl: {
      title: "Jeszcze jedna, jeśli masz ochotę",
      lead: "Te gry też mogą Ci się spodobać. Jedno stuknięcie i grasz.",
      today: "Dziś",
      beat: "Pobijesz mój wynik? Trzymam kciuki. Jutro nowa runda.",
      share: "Kopiuj wynik",
      copied: "Skopiowano",
      challenge: "Rzuć wyzwanie",
      passOn: "Podaj wyzwanie dalej",
      dailyHub: "Wyzwanie dnia",
      gapBest: "Brakuje {n} pkt do Twojego rekordu",
      gapBeat: "Cel do pobicia: {n}",
      gapLeft: "Do celu {beat} brakuje {n}",
      gapWon: "Cel {n} jest już pobity",
      copyScore: "Kopiuj wynik",
      againNow: "Zagraj jeszcze raz",
      next60: "Kolejna gra 60s",
      recNew: "NOWY REKORD",
      recDelta: "{n}",
      pts: "pkt",
      dayBadge: "Dzień",
      sprintBadge: "60s",
      nextDailyIn: "Następne wyzwanie dnia {t}",
      recGame: "Następna polecana gra",
      remind: "Dodaj przypomnienie",
      tempo: "Tempo {n}",
      paceGood: "Runda {n}/3 — świetne tempo",
      freezeIco: "Dzień ochrony",
      add: "Dodaj do ekranu głównego",
      later: "Nie teraz",
      install: "Dodaj do ekranu głównego",
      ios: "Safari: Udostępnij → Dodaj do ekranu głównego.",
      streak1: "Dziś już grane. Jutro nowa zagadka, bez pośpiechu.",
      streak: "{n} dni z rzędu. Jutro czeka coś nowego.",
      magic: "Chcesz spróbować jeszcze jednej, razem ze mną? Jutro będzie nowa.",
      again: "Zagraj ponownie",
      sprint: "Zagraj jeszcze raz (60s)",
      next: "Następna gra",
      nextDaily: "Następna gra dnia",
      home: "Strona główna",
      daily: "Dzisiejsze wyzwania: {x} / {y} ukończone",
      tomorrow: "Jutro czeka kolejne wyzwanie.",
      dailyShare: "Dzisiejszy zestaw: {x} z {y}"
    }
  };
  var LANGS = ["no", "en", "pl"];
  var GAMES = RAW.map(function (row) {
    var titles = row[1].split("|");
    var paths = row[2].split("|");
    var g = { slug: row[0], image: row[3], plOnly: !!row[4], title: {}, path: {} };
    LANGS.forEach(function (l, i) { g.title[l] = titles[i]; g.path[l] = paths[i]; });
    return g;
  });
  var CSS = "" +
    ".s60nx{margin:8px auto 4px;max-width:420px;width:100%;box-sizing:border-box;text-align:center;color:inherit}" +
    ".ov{flex-wrap:wrap}.ov>.s60nx{flex:1 1 100%;align-self:center}" +
    ".s60nx-head{margin:0 0 6px;font:800 .92rem/1.25 system-ui,sans-serif}" +
    ".s60nx-badge{display:inline-block;margin:0 4px;padding:2px 8px;border-radius:999px;border:1px solid rgba(242,193,78,.7);color:#f2c14e;font:800 .72rem/1.2 system-ui,sans-serif}" +
    ".s60nx-score{margin:4px 0 2px;font:800 2.1rem/1 system-ui,sans-serif;letter-spacing:-.03em;color:#f2c14e}" +
    ".s60nx-social{position:sticky;bottom:0}" +
    ".s60nx-delta{margin:0 0 4px;font:800 .95rem/1.2 system-ui,sans-serif}" +
    ".s60nx-stat{margin:0 0 8px;font:600 .82rem/1.3 system-ui,sans-serif;opacity:.92}" +
    ".s60nx-again{display:block;width:100%;min-height:52px;margin:0 0 8px;border:0;border-radius:14px;cursor:pointer;" +
    "font:800 1.05rem/1.2 system-ui,sans-serif;background:#f2c14e;color:#3a1208;touch-action:manipulation}" +
    ".s60nx-social{display:flex;gap:8px;margin:0 0 8px}" +
    ".s60nx-social button{flex:1 1 0;min-height:48px;border-radius:12px;border:1px solid rgba(242,193,78,.55);cursor:pointer;" +
    "font:800 .88rem/1.2 system-ui,sans-serif;background:#2a1620;color:#fff6ea}" +
    ".s60nx-keep{margin:0;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.22)}" +
    ".s60nx-cd{margin:0 0 6px;font:800 .82rem/1.3 system-ui,sans-serif;color:#f2c14e}" +
    ".s60nx-remind{display:inline-flex;align-items:center;justify-content:center;min-height:36px;margin:0 0 8px;padding:0 10px;border:0;background:transparent;color:#f2c14e;font:700 .78rem/1.2 system-ui,sans-serif;cursor:pointer;text-decoration:underline}" +
    ".s60nx-rec{display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 8px;border-radius:12px;background:#1c1a17;color:#fff6ea;text-decoration:none;text-align:left}" +
    ".s60nx-rec img{width:56px;height:36px;object-fit:cover;border-radius:8px;background:#2a1620}" +
    ".s60nx-rec b{display:block;font:800 .86rem/1.2 system-ui,sans-serif}" +
    ".s60nx-rec small{display:block;color:#f2c14e;font:600 .72rem/1.2 system-ui,sans-serif}" +
    ".s60nx-home{display:inline-flex;align-items:center;gap:8px;margin-top:8px;color:inherit;text-decoration:none;font:700 .82rem/1 system-ui,sans-serif}" +
    ".s60nx-home img{width:32px;height:32px;border-radius:50%}" +
    ".s60nx-pace{margin:0 0 6px;font:700 .78rem/1.3 system-ui,sans-serif;color:#f2c14e}" +
    "body.s60nx-on #over > *:not(.s60nx),body.s60nx-on #end .sheet > *:not(.s60nx):not(.logo),body.s60nx-on #sprintCard > *:not(.s60nx)," +
    "body.s60nx-on #end-overlay .card > *:not(.s60nx),body.s60nx-on #endOv .card > *:not(.s60nx)," +
    "body.s60nx-on #over .stats,body.s60nx-on #over .post-tools,body.s60nx-on #over #shop,body.s60nx-on #over #miss,body.s60nx-on #over .settings," +
    "body.s60nx-on #endGrid,body.s60nx-on #endSeq,body.s60nx-on #endStats,body.s60nx-on #endScore,body.s60nx-on #endCd," +
    "body.s60nx-on .s60rt-record,body.s60nx-on .s60rt-id,body.s60nx-on .s60rt-streak,body.s60nx-on #s60rt-dock," +
    "body.s60nx-on #againBtn,body.s60nx-on #replayBtn,body.s60nx-on #retryBtn,body.s60nx-on #echoAgain,body.s60nx-on #sprintAgain{display:none!important}" +
    "body.s60nx-on #over,body.s60nx-on #end .sheet,body.s60nx-on #end .card,body.s60nx-on #sprintCard{max-height:100dvh;overflow:auto}" +
    "body.s60nx-on #end,body.s60nx-on #over{align-items:flex-start;overflow:auto}" +
    ".s60nx-install{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:10000;" +
    "display:flex;flex-wrap:wrap;align-items:center;gap:8px;width:min(420px,calc(100% - 20px));box-sizing:border-box;" +
    "margin:0;padding:10px 12px;border-radius:14px;background:#1c1612;color:#fff8ee;border:1px solid rgba(242,193,78,.55);" +
    "box-shadow:0 8px 24px rgba(0,0,0,.35)}" +
    ".s60nx-install p{margin:0;flex:1 1 160px;font:700 .86rem/1.3 system-ui,sans-serif}" +
    ".s60nx-install button{min-height:44px;margin:0;padding:8px 12px;border-radius:10px;border:0;cursor:pointer;font:700 .9rem system-ui,sans-serif}" +
    ".s60nx-add{background:#f2c14e;color:#3a1208}.s60nx-later{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.35)!important}" +
    ".s60nx-toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10002;" +
    "background:#1c1612;color:#fff8ee;padding:10px 14px;border-radius:12px;font:600 14px/1.3 system-ui,sans-serif;max-width:88vw;text-align:center}" +
    "@media (max-height:700px){.s60nx-score{font-size:1.7rem}.s60nx-again{min-height:48px}}";

  function langOf() {
    var path = location.pathname;
    if (path === "/pl" || path.indexOf("/pl/") === 0 || /\/pl\/?$/.test(path)) return "pl";
    if (path === "/en" || path.indexOf("/en/") === 0 || /\/en\/?$/.test(path)) return "en";
    var html = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (html.indexOf("pl") === 0) return "pl";
    if (html.indexOf("en") === 0) return "en";
    return "no";
  }
  function t() { return UI[langOf()] || UI.en; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayStamp(d) {
    if (window.S60Retention && S60Retention.osloDate) return S60Retention.osloDate(d || new Date());
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function readStreak() {
    try { return JSON.parse(localStorage.getItem("s60-streak") || "null"); } catch (e) { return null; }
  }
  function writeStreak(o) {
    try { localStorage.setItem("s60-streak", JSON.stringify(o)); } catch (e) {}
  }
  function markPlayed() {
    if (window.S60Retention && S60Retention.markPlayed) {
      var r = S60Retention.markPlayed(currentSlug());
      return r && r.n ? r.n : 1;
    }
    var today = dayStamp(new Date());
    var prev = readStreak() || {};
    if (prev.last === today) return prev.n || 1;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var n = prev.last === dayStamp(y) ? (prev.n || 1) + 1 : 1;
    writeStreak({ last: today, n: n, best: Math.max(prev.best || 0, n), v: 2 });
    return n;
  }
  function streakText() {
    if (window.S60Retention && S60Retention.homeLine) return S60Retention.homeLine();
    var o = readStreak();
    if (!o || !o.n) return "";
    var ui = t();
    if (o.n < 2) return ui.streak1;
    return ui.streak.replace("{n}", String(o.n));
  }
  function currentSlug() {
    var parts = location.pathname.split("/").filter(Boolean);
    if (!parts.length || parts[0] === "en" || parts[0] === "pl") return "";
    return parts[0];
  }
  function bySlug(slug) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].slug === slug) return GAMES[i];
    return null;
  }
  var GROUP = {
    logikk: "puzzle", echo: "puzzle", rebus: "puzzle", tall: "puzzle", perlestien: "puzzle", trening: "puzzle", nostekurv: "puzzle", "mormors-hage": "puzzle", pepperkaketarn: "puzzle",
    kakeboksen: "puzzle", syltetoyhylla: "puzzle", sokkeskuffen: "puzzle", aximore: "puzzle",
    sjakk: "puzzle", hefau: "puzzle",
    kattesprang: "cat", musepote: "cat", kometknus: "cat",
    stjernestorm: "arcade", ufobang: "arcade", lavakule: "arcade", aspheris: "arcade",
    redning: "arcade", robaki: "arcade", "dziki-w-warszawie": "arcade",
    "midnight-whispers-ar": "arcade", julegaver: "arcade"
  };
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function allowed(g, lang, here) {
    if (!g || SKIP[g.slug] || hiddenGame(g.slug) || g.slug === here) return false;
    if (g.plOnly && lang !== "pl") return false;
    if (/eddie|dice|strøm|strom|\bpower\b|prąd|\bprad\b/i.test(g.title.no + " " + g.title.en + " " + g.title.pl)) return false;
    return true;
  }
  function gameHref(g, lang, daily) {
    var p = g.path[lang];
    if (daily && (g.slug === "logikk" || g.slug === "lavakule")) p += "?daily=1";
    return p;
  }
  function gameImage(g, lang) {
    if (g.slug === "logikk") return "/assets/logikk-tile-" + lang + "-800.webp?v=5";
    if (g.slug === "hefau") return "/assets/hefau-tile-" + lang + "-800.webp?v=5";
    return g.image;
  }
  function suggestions() {
    var lang = langOf();
    var here = currentSlug();
    var group = GROUP[here] || "puzzle";
    var dailySlug = group === "cat" ? "nostekurv" : group === "arcade" ? "lavakule" : "logikk";
    if (dailySlug === here) dailySlug = group === "puzzle" ? "nostekurv" : "logikk";
    var daily = bySlug(dailySlug);
    if (!allowed(daily, lang, here)) daily = bySlug(dailySlug === "logikk" ? "pepperkaketarn" : "logikk");
    var day = dayStamp(new Date());
    var mates = GAMES.filter(function (g) {
      return GROUP[g.slug] === group && allowed(g, lang, here) && (!daily || g.slug !== daily.slug);
    });
    mates.sort(function (a, b) { return hash(a.slug + day) - hash(b.slug + day); });
    var out = [];
    if (daily && allowed(daily, lang, here)) out.push({ game: daily, daily: true, href: gameHref(daily, lang, true), image: gameImage(daily, lang) });
    for (var i = 0; i < mates.length && out.length < 3; i++) {
      out.push({ game: mates[i], daily: false, href: gameHref(mates[i], lang, false), image: gameImage(mates[i], lang) });
    }
    return out;
  }
  function shareURL(score) {
    var path = (location.pathname || "/").replace(/index\.html$/, "");
    if (!/\/$/.test(path)) path += "/";
    var u = new URL("https://stop60.no" + path);
    u.hash = "";
    u.searchParams.set("ref", "share");
    var day = (window.S60Retention && S60Retention.playDate) ? S60Retention.playDate() : dayStamp(new Date());
    if (!u.searchParams.get("d")) u.searchParams.set("d", day);
    if (!u.searchParams.get("challenge") && !u.searchParams.get("seed")) {
      u.searchParams.set("challenge", day);
    }
    if (/[?&]daily=1(?:&|$)/.test(location.search) && !u.searchParams.get("daily")) u.searchParams.set("daily", "1");
    var rawScore = String(score == null ? "" : score).trim();
    var n = parseInt(rawScore.replace(/\s/g, ""), 10);
    if (/^\d+:\d{2}$/.test(rawScore)) {
      if (!u.searchParams.get("beat")) u.searchParams.set("beat", rawScore);
      if (!u.searchParams.get("score")) u.searchParams.set("score", rawScore);
    } else if (isFinite(n) && n >= 0 && rawScore !== "") {
      if (!u.searchParams.get("beat")) u.searchParams.set("beat", String(n));
      if (!u.searchParams.get("score")) u.searchParams.set("score", String(n));
    }
    return u.toString();
  }
  function beatTarget() {
    try {
      var q = new URLSearchParams(location.search);
      var raw = q.get("beat") || q.get("score") || "";
      if (/^\d+:\d{2}$/.test(raw)) return raw;
      var n = parseInt(raw, 10) || 0;
      return n > 0 ? n : 0;
    } catch (e) {}
    return 0;
  }
  function rematchLabel() {
    if (window.S60Retention && S60Retention.rematchCopy) return S60Retention.rematchCopy(currentSlug());
    var slug = currentSlug();
    var sprint = { musepote: 1, kometknus: 1, robaki: 1, lavakule: 1, kattesprang: 1, echo: 1, ufobang: 1, stjernestorm: 1, redning: 1, pepperkaketarn: 1, julegaver: 1, aspheris: 1, "dziki-w-warszawie": 1 };
    return sprint[slug] ? t().sprint : t().again;
  }
  function gapLine(score) {
    var beat = beatTarget();
    if (!beat) return "";
    var lang = langOf();
    var timed = /:/.test(String(beat)) || /:/.test(String(score || ""));
    if (timed) {
      var gotT = timeSeconds(score);
      var beatT = timeSeconds(beat);
      if (!isFinite(gotT) || !isFinite(beatT)) {
        if (lang === "pl") return "Cel do pobicia: " + beat + ".";
        if (lang === "no") return "Mål å slå: " + beat + ".";
        return "Score to beat: " + beat + ".";
      }
      var leftT = gotT - beatT;
      if (lang === "pl") return leftT > 0 ? "Czas " + score + ". Do celu brakuje " + leftT + " s." : "Czas " + score + ". Cel " + beat + " jest już pobity.";
      if (lang === "no") return leftT > 0 ? "Tid " + score + ". Det skiller " + leftT + " s opp til " + beat + "." : "Tid " + score + ". Målet " + beat + " er slått.";
      return leftT > 0 ? "Time " + score + ". The gap to " + beat + " is " + leftT + " s." : "Time " + score + ". The target " + beat + " is beaten.";
    }
    var got = parseInt(String(score == null ? "" : score).replace(/\s/g, ""), 10);
    if (!isFinite(got)) {
      if (lang === "pl") return "Cel do pobicia: " + beat + ".";
      if (lang === "no") return "Mål å slå: " + beat + ".";
      return "Score to beat: " + beat + ".";
    }
    var gap = beat - got;
    if (lang === "pl") return gap > 0 ? "Wynik " + got + ". Do celu brakuje " + gap + "." : "Wynik " + got + ". Cel " + beat + " jest już za tobą.";
    if (lang === "no") return gap > 0 ? "Resultat " + got + ". Det skiller " + gap + " opp til " + beat + "." : "Resultat " + got + ". Målet " + beat + " er passert.";
    return gap > 0 ? "Score " + got + ". The gap to " + beat + " is " + gap + "." : "Score " + got + ". The target " + beat + " is already behind you.";
  }
  function bars(score) {
    var n = Math.abs(parseInt(String(score).replace(/\s/g, ""), 10));
    if (!isFinite(n)) n = 0;
    var filled = n <= 0 ? 1 : Math.max(1, Math.min(5, String(n).length));
    var s = "";
    for (var i = 0; i < 5; i++) s += i < filled ? "🟩" : "⬜";
    return s;
  }
  function build(opts) {
    opts = opts || {};
    var lang = langOf();
    var g = bySlug(opts.game || currentSlug());
    var name = opts.name || (g ? g.title[lang] : "stop60.no");
    var score = opts.score != null ? opts.score : "";
    var grid = opts.grid || "";
    var lines = [name];
    if (score !== "" && score != null) lines.push(String(score));
    lines.push(grid || bars(score));
    lines.push(t().beat);
    var url = opts.url || shareURL(score);
    if (url.indexOf("ref=share") < 0) {
      url += (url.indexOf("?") >= 0 ? "&" : "?") + "ref=share";
    }
    var text;
    text = compactShare({ name: name, score: score, grid: grid, url: url, game: (g && g.slug) || currentSlug() });
    text = String(text).replace(/\bStop60\b/g, "stop60.no");
    return { name: name, text: text, url: url, score: score };
  }
  function css() {
    if (document.getElementById("s60nx-css")) return;
    var st = document.createElement("style");
    st.id = "s60nx-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function toast(msg) {
    var el = document.createElement("div");
    el.className = "s60nx-toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1800);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e) { return false; }
    }
  }
  function gcEvent(path) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: path, title: path, event: true });
      }
    } catch (e) {}
  }
  function fmtScore(n) {
    var raw = String(n == null ? "" : n);
    if (/:/.test(raw)) return raw;
    n = Math.round(Number(raw.replace(/\s/g, "").replace(",", ".")) || 0);
    var lang = langOf();
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : " ");
    return (n < 0 ? "-" : "") + s;
  }
  function isDailyNow() {
    if (/[?&](daily=1|d=\d{4}-\d{2}-\d{2})(?:&|$)/.test(location.search)) return true;
    var slug = currentSlug();
    return slug === "echo" || slug === "rebus" || slug === "tall" || slug === "perlestien" || slug === "trening" || slug === "logikk";
  }
  function isSprintNow() {
    var slug = currentSlug();
    return !!( { musepote: 1, kometknus: 1, robaki: 1, lavakule: 1, kattesprang: 1, echo: 1, ufobang: 1, stjernestorm: 1, redning: 1, pepperkaketarn: 1, julegaver: 1, aspheris: 1, "dziki-w-warszawie": 1 }[slug] );
  }
  function compactShare(opts) {
    opts = opts || {};
    var lang = langOf();
    var g = bySlug(opts.game || currentSlug());
    var name = opts.name || (g ? g.title[lang] : "stop60.no");
    var score = opts.score != null ? opts.score : "";
    var ui = t();
    var mode = isDailyNow() && !isSprintNow() ? ui.dayBadge : (isSprintNow() ? ui.sprintBadge : ui.dayBadge);
    if (isDailyNow() && isSprintNow() && /[?&]daily=1/.test(location.search)) mode = ui.dayBadge;
    var day = (window.S60Retention && S60Retention.playDate) ? S60Retention.playDate() : dayStamp(new Date());
    var num = (window.S60Retention && S60Retention.dayNumber) ? S60Retention.dayNumber(day) : 0;
    var streakN = 0;
    try {
      var st = window.S60Retention && S60Retention.streak ? S60Retention.streak() : null;
      streakN = st && st.n ? st.n : 0;
    } catch (e) {}
    var rec = 0;
    try {
      var book = window.S60Retention && S60Retention.records ? S60Retention.records(currentSlug()) : {};
      rec = (book.daily && book.daily.score) || (book.normal && book.normal.score) || 0;
    } catch (e2) {}
    var line1 = "stop60.no · " + name + " (" + mode + ")" + (isDailyNow() && num ? " #" + num : "");
    var scoreBit = score !== "" && score != null ? (fmtScore(score) + " " + ui.pts) : "";
    var fire = streakN ? (" 🔥 " + streakN + "d") : "";
    var extra = opts.stat || "";
    var line2 = (scoreBit + fire + (extra ? " | " + extra : "")).trim();
    var grid = opts.grid || "";
    var line3 = "";
    if (grid && /[⬜⬛🟩🟨🟥🟦]/.test(grid) && !isSprintNow()) line3 = grid.split("\n")[0];
    else if (isSprintNow() && score) {
      var tempo = (Math.round((Number(String(score).replace(/\s/g, "")) / 60) * 10) / 10).toFixed(1);
      line3 = "⚡ " + tempo + "/s";
    }
    if (rec) line3 = (line3 ? line3 + " " : "") + "(" + (lang === "pl" ? "rekord" : lang === "no" ? "rekord" : "best") + ": " + fmtScore(rec) + ")";
    var url = opts.url || shareURL(score);
    return [line1, line2, line3, url].filter(Boolean).join("\n").replace(/\bStop60\b/g, "stop60.no");
  }
  function challengeText(opts) {
    opts = opts || {};
    var lang = langOf();
    var g = bySlug(opts.game || currentSlug());
    var name = opts.name || (g ? g.title[lang] : "stop60.no");
    var score = opts.score != null ? opts.score : "";
    var n = parseInt(String(score).replace(/\s/g, ""), 10);
    var url = opts.url || shareURL(score);
    var line;
    var timed = /:/.test(String(score));
    if (String(score) !== "" && score != null && (timed || (isFinite(n) && n >= 0))) {
      var shown = timed ? String(score) : fmtScore(n);
      if (lang === "pl") line = (timed ? "Czas " : "Wynik ") + shown + (timed ? "" : " pkt") + " — " + name + " na stop60.no. Pobijesz to?";
      else if (lang === "no") line = "Jeg fikk " + shown + (timed ? "" : " poeng") + " i " + name + " på stop60.no. Klarer du å slå det?";
      else line = "I scored " + shown + (timed ? "" : "") + " in " + name + " on stop60.no. Can you beat it?";
    } else {
      if (lang === "pl") line = "Ta sama gra: " + name + " na stop60.no.";
      else if (lang === "no") line = "Prøv det samme spillet " + name + " på stop60.no.";
      else line = "Try the same game, " + name + ", on stop60.no.";
    }
    return (line + "\n" + url).replace(/\bStop60\b/g, "stop60.no");
  }
  function shareOrCopy(built, kind) {
    gcEvent((kind === "challenge" ? "challenge-" : "share-") + (currentSlug() || "site"));
    var text = kind === "challenge" ? challengeText(built) : built.text;
    var payload = { title: built.name || "stop60.no", text: text, url: built.url };
    /* Challenge copies ready text with the score-to-beat link, as PETLA asks. */
    if (kind === "challenge") {
      copy(text).then(function (ok) { if (ok) toast(t().copied); });
      return;
    }
    if (navigator.share && window.matchMedia && matchMedia("(pointer: coarse)").matches) {
      navigator.share(payload).catch(function (err) {
        if (!err || err.name !== "AbortError") copy(text).then(function (ok) { if (ok) toast(t().copied); });
      });
      return;
    }
    copy(text).then(function (ok) { if (ok) toast(t().copied); });
  }
  function downloadIcs() {
    var day = (window.S60Retention && S60Retention.osloDate) ? S60Retention.osloDate() : dayStamp(new Date());
    var next = day;
    try {
      var p = day.split("-");
      var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1));
      next = dt.getUTCFullYear() + "-" + pad(dt.getUTCMonth() + 1) + "-" + pad(dt.getUTCDate());
    } catch (e) {}
    var stamp = next.replace(/-/g, "") + "T000000";
    var lang = langOf();
    var title = lang === "pl" ? "Wyzwanie dnia na stop60.no" : lang === "no" ? "Dagens utfordring på stop60.no" : "Daily challenge on stop60.no";
    var ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//stop60.no//daily//EN\r\nBEGIN:VEVENT\r\nDTSTART;TZID=Europe/Oslo:" + stamp +
      "\r\nDTEND;TZID=Europe/Oslo:" + next.replace(/-/g, "") + "T001500\r\nSUMMARY:" + title +
      "\r\nDESCRIPTION:stop60.no\r\nURL:https://stop60.no/\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
    var blob = new Blob([ics], { type: "text/calendar" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "stop60-daily.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    gcEvent("remind-ics");
  }
  function recommendOne() {
    var lang = langOf();
    var here = currentSlug();
    var group = GROUP[here] || "puzzle";
    var want = group === "puzzle" ? "arcade" : "puzzle";
    var pool = GAMES.filter(function (g) { return allowed(g, lang, here) && GROUP[g.slug] === want; });
    if (!pool.length) pool = GAMES.filter(function (g) { return allowed(g, lang, here); });
    if (!pool.length) return null;
    var g = pool[hash((here || "home") + "@" + dayStamp(new Date())) % pool.length];
    return { slug: g.slug, href: g.path[lang], title: g.title[lang], image: gameImage(g, lang) };
  }
  function doShare(built) {
    shareOrCopy(built, "share");
  }
  function readScore(root) {
    var el = root.querySelector("#oScore, #ovScore, #finalV, #endScore, #score, [data-score]");
    if (!el) return "";
    var raw = (el.textContent || "").replace(/\s/g, "");
    var timed = raw.match(/\d+:\d{2}/);
    if (timed) return timed[0];
    var m = raw.match(/-?\d[\d.,]*/);
    return m ? m[0].replace(/[.,](?=\d{3}\b)/g, "") : "";
  }
  function timeSeconds(v) {
    var m = String(v == null ? "" : v).match(/^(\d+):(\d{2})$/);
    return m ? (+m[1] * 60 + +m[2]) : NaN;
  }
  function readGrid(root) {
    var pre = root.querySelector("#overGrid, #endGrid, pre");
    if (!pre || pre.hidden) return "";
    var s = (pre.textContent || "").trim();
    return s.length > 1 && s.length < 400 ? s : "";
  }
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
  });
  function iosHint() {
    var ua = navigator.userAgent || "";
    var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var standalone = window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    return ios && !standalone;
  }
  function completedRounds() {
    if (window.S60Retention && S60Retention.doneRounds) return S60Retention.doneRounds();
    var n = 0;
    try { n = parseInt(localStorage.getItem("s60-rounds-done") || "0", 10); } catch (e) { n = 0; }
    return n > 0 ? n : 0;
  }
  function installBar() {
    if (document.querySelector(".s60nx-install")) return;
    if (completedRounds() < 2) return;
    try { if (localStorage.getItem("s60-install-asked")) return; } catch (e) {}
    var ios = iosHint();
    if (!deferred && !ios) return;
    var standalone = window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    if (standalone) return;
    css();
    var ui = t();
    var box = document.createElement("div");
    box.className = "s60nx-install";
    box.setAttribute("role", "status");
    var p = document.createElement("p");
    p.textContent = ios && !deferred ? ui.ios : ui.install;
    box.appendChild(p);
    function done() {
      try { localStorage.setItem("s60-install-asked", "1"); } catch (e) {}
      box.remove();
    }
    if (deferred) {
      var add = document.createElement("button");
      add.type = "button";
      add.className = "s60nx-add";
      add.textContent = ui.add;
      add.addEventListener("click", function () {
        done();
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; });
      });
      box.appendChild(add);
    }
    var later = document.createElement("button");
    later.type = "button";
    later.className = "s60nx-later";
    later.textContent = ui.later;
    later.addEventListener("click", done);
    box.appendChild(later);
    document.body.appendChild(box);
  }
  function card(root, opts) {
    css();
    document.body.classList.add("s60nx-on");
    var ui = t();
    var host = root || document.body;
    var old = host.querySelector(".s60nx");
    if (old) old.remove();
    var box = document.createElement("section");
    box.className = "s60nx";
    box.setAttribute("aria-label", ui.title);
    var lang = langOf();
    var slug = currentSlug();
    var g = bySlug(slug);
    var scoreNow = opts && opts.score != null ? opts.score : (root ? readScore(root) : "");
    var gridNow = opts && opts.grid != null ? opts.grid : (root ? readGrid(root) : "");
    var name = (opts && opts.name) || (g ? g.title[lang] : "stop60.no");
    var streakN = 0;
    var freezeOn = false;
    try {
      var st = window.S60Retention && S60Retention.streak ? S60Retention.streak() : null;
      streakN = st && st.n ? st.n : 0;
      var raw = JSON.parse(localStorage.getItem("s60-streak") || "null");
      freezeOn = !!(raw && raw.freeze);
    } catch (e) {}
    var head = document.createElement("p");
    head.className = "s60nx-head";
    var mode = isDailyNow() ? ui.dayBadge : ui.sprintBadge;
    if (isSprintNow() && !/[?&]daily=1/.test(location.search) && slug !== "echo" && slug !== "logikk") mode = ui.sprintBadge;
    head.innerHTML = "";
    head.appendChild(document.createTextNode(name + " "));
    var badge = document.createElement("span");
    badge.className = "s60nx-badge";
    badge.textContent = mode;
    head.appendChild(badge);
    if (streakN) {
      var streakBit = document.createTextNode(" " + (window.S60Retention && S60Retention.t ? S60Retention.t("streak").replace("{n}", String(streakN)).replace("{d}", streakN === 1 ? (lang === "pl" ? "dzień" : lang === "no" ? "dag" : "day") : (lang === "pl" ? "dni" : lang === "no" ? "dager" : "days")) : ("Seria: " + streakN)));
      head.appendChild(streakBit);
    }
    if (freezeOn) {
      var ice = document.createElement("span");
      ice.className = "s60nx-badge";
      ice.title = ui.freezeIco;
      ice.textContent = "❄";
      ice.setAttribute("aria-label", ui.freezeIco);
      head.appendChild(ice);
    }
    box.appendChild(head);
    var scoreEl = document.createElement("p");
    scoreEl.className = "s60nx-score";
    scoreEl.textContent = scoreNow !== "" && scoreNow != null ? (/:/.test(String(scoreNow)) ? String(scoreNow) : (fmtScore(scoreNow) + " " + ui.pts)) : name;
    box.appendChild(scoreEl);
    var rec = 0;
    var prevBest = 0;
    try {
      var book = window.S60Retention && S60Retention.records ? S60Retention.records(slug) : {};
      rec = (book.daily && book.daily.score) || (book.normal && book.normal.score) || 0;
      prevBest = rec;
    } catch (e2) {}
    var got = parseInt(String(scoreNow).replace(/\s/g, ""), 10) || 0;
    var delta = document.createElement("p");
    delta.className = "s60nx-delta";
    var beatNow = beatTarget();
    var timedScore = /:/.test(String(scoreNow || ""));
    if (beatNow && (got || timedScore)) {
      if (timedScore || /:/.test(String(beatNow))) {
        var gotSec = timeSeconds(scoreNow);
        var beatSec = timeSeconds(beatNow);
        if (isFinite(gotSec) && isFinite(beatSec)) {
          var leftSec = gotSec - beatSec;
          delta.textContent = leftSec > 0
            ? ui.gapLeft.replace("{n}", String(leftSec) + " s").replace("{beat}", String(beatNow))
            : ui.gapWon.replace("{n}", String(beatNow));
        } else {
          delta.textContent = ui.gapBeat.replace("{n}", String(beatNow)) + " · " + String(scoreNow || "");
        }
      } else {
        var left = beatNow - got;
        delta.textContent = left > 0
          ? ui.gapLeft.replace("{n}", fmtScore(left)).replace("{beat}", fmtScore(beatNow))
          : ui.gapWon.replace("{n}", fmtScore(beatNow));
      }
    } else if (got && prevBest && got > prevBest) delta.textContent = ui.recNew;
    else if (got && prevBest) {
      delta.textContent = ui.gapBest.replace("{n}", fmtScore(prevBest - got));
    } else if (got && (!prevBest || got >= prevBest)) delta.textContent = ui.recNew;
    else if (beatNow) delta.textContent = ui.gapBeat.replace("{n}", fmtScore(beatNow));
    box.appendChild(delta);
    var stat = document.createElement("p");
    stat.className = "s60nx-stat";
    if (isSprintNow()) {
      var tempo = got ? (Math.round((got / 60) * 10) / 10).toFixed(1) : "0.0";
      stat.textContent = ui.tempo.replace("{n}", tempo + "/s") + " · 60.0s";
    } else if (gridNow) {
      stat.textContent = String(gridNow).split("\n")[0];
    } else if (window.S60Retention && S60Retention.compareLines) {
      stat.textContent = (S60Retention.compareLines(slug, scoreNow) || [])[0] || "";
    }
    if (stat.textContent) box.appendChild(stat);
    var rounds = 0;
    try { rounds = window.S60Retention && S60Retention.roundCount ? S60Retention.roundCount(slug) : 0; } catch (e3) {}
    if (!rounds) {
      try { rounds = window.S60Retention && S60Retention.doneRounds ? S60Retention.doneRounds() : 0; } catch (eR) {}
    }
    if (rounds >= 3) {
      var pace = document.createElement("p");
      pace.className = "s60nx-pace";
      pace.textContent = ui.paceGood.replace("{n}", "3");
      box.appendChild(pace);
    }
    var marathon = /[?&]marathon=1(?:&|$)/.test(location.search);
    var againBtn = (root && root.querySelector("#againBtn, #replayBtn, #retryBtn, #echoAgain, #sprintAgain, [data-s60-rematch]")) || document.querySelector("#againBtn, #replayBtn, #retryBtn, #echoAgain, #sprintAgain, [data-s60-rematch]");
    var primary = document.createElement("button");
    primary.type = "button";
    primary.className = "s60nx-again";
    primary.textContent = marathon && isSprintNow() ? ui.next60 : ui.againNow;
    primary.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      gcEvent("play-again-" + (slug || "site"));
      if (marathon && isSprintNow()) {
        var nxt = recommendOne();
        if (nxt && nxt.href) { location.href = nxt.href; return; }
      }
      if (againBtn) againBtn.click();
      else location.reload();
    });
    box.appendChild(primary);
    var built = build({
      score: scoreNow,
      grid: gridNow,
      name: name
    });
    var social = document.createElement("div");
    social.className = "s60nx-social";
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.textContent = ui.copyScore;
    copyBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      shareOrCopy(built, "share");
    });
    var chalBtn = document.createElement("button");
    chalBtn.type = "button";
    chalBtn.textContent = beatTarget() ? ui.passOn : ui.challenge;
    chalBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      shareOrCopy(built, "challenge");
    });
    social.appendChild(copyBtn);
    social.appendChild(chalBtn);
    box.appendChild(social);
    var keep = document.createElement("div");
    keep.className = "s60nx-keep";
    var cd = document.createElement("p");
    cd.className = "s60nx-cd";
    function paintCd() {
      var txt = window.S60Retention && S60Retention.countdownText ? S60Retention.countdownText() : "";
      cd.textContent = ui.nextDailyIn.replace("{t}", txt);
    }
    paintCd();
    if (card.timer) clearInterval(card.timer);
    card.timer = setInterval(paintCd, 30000);
    keep.appendChild(cd);
    var remind = document.createElement("button");
    remind.type = "button";
    remind.className = "s60nx-remind";
    remind.textContent = ui.remind;
    remind.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      downloadIcs();
    });
    keep.appendChild(remind);
    var dailyA = document.createElement("a");
    dailyA.className = "s60nx-rec";
    dailyA.href = lang === "pl" ? "/pl/daily/" : lang === "en" ? "/en/daily/" : "/daily/";
    var dailyTx = document.createElement("span");
    var dailyB = document.createElement("b");
    dailyB.textContent = ui.dailyHub;
    dailyTx.appendChild(dailyB);
    dailyA.appendChild(dailyTx);
    keep.appendChild(dailyA);
    var recGame = rounds >= 2 ? recommendOne() : null;
    if (recGame) {
      var recA = document.createElement("a");
      recA.className = "s60nx-rec";
      recA.href = recGame.href;
      var recImg = document.createElement("img");
      recImg.src = recGame.image;
      recImg.alt = "";
      recImg.width = 56;
      recImg.height = 36;
      var recTx = document.createElement("span");
      var recB = document.createElement("b");
      recB.textContent = recGame.title;
      var recS = document.createElement("small");
      recS.textContent = ui.recGame;
      recTx.appendChild(recB);
      recTx.appendChild(recS);
      recA.appendChild(recImg);
      recA.appendChild(recTx);
      keep.appendChild(recA);
    }
    box.appendChild(keep);
    var home = document.createElement("a");
    home.className = "s60nx-home";
    home.href = lang === "pl" ? "/pl/" : lang === "en" ? "/en/" : "/";
    home.setAttribute("data-home", "1");
    var logo = document.createElement("img");
    logo.src = "/assets/logo-round.svg";
    logo.alt = "";
    logo.width = 32;
    logo.height = 32;
    var homeTxt = document.createElement("span");
    homeTxt.textContent = "stop60.no";
    home.appendChild(logo);
    home.appendChild(homeTxt);
    box.appendChild(home);
    var panel = host;
    if (host && host !== document.body && !(host.classList && (host.classList.contains("card") || host.classList.contains("sheet")))) {
      var inner = host.querySelector(":scope > .card, :scope > .sheet") || host.querySelector(".card, .sheet");
      if (inner) panel = inner;
    }
    if (panel.firstChild) panel.insertBefore(box, panel.firstChild);
    else panel.appendChild(box);
    var dock = document.getElementById("s60rt-dock");
    if (dock) dock.hidden = true;
    var extras = (root || document).querySelectorAll("#scoreShare, #shareBtn, #endShare, #echoShare, #echoChallenge, [data-t='shareScore'], .s60sc-share, .s6s-sh");
    for (var xi = 0; xi < extras.length; xi++) extras[xi].hidden = true;
    ["pointerdown", "touchstart", "mousedown", "click"].forEach(function (ev) {
      box.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
    return built;
  }
  function upgrade(root, built) {
    if (!root) return;
    var nodes = root.querySelectorAll("#scoreShare, #shareBtn, #endShare, [data-t='shareScore'], .s60sc-share, .s6s-sh");
    for (var i = 0; i < nodes.length; i++) {
      (function (btn) {
        if (btn.dataset.s60nx) return;
        btn.dataset.s60nx = "1";
        btn.textContent = (window.S60Retention && S60Retention.t && S60Retention.t("share")) || t().share;
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var fresh = build({
            score: readScore(root),
            grid: readGrid(root)
          });
          doShare(fresh.text ? fresh : built);
        }, true);
      })(nodes[i]);
    }
  }
  var seen = [];
  function tellSet(opts) {
    try {
      if (window.parent === window) return;
      if (!/[?&]set=1(?:&|$)/.test(location.search)) return;
      window.parent.postMessage({
        source: "s60-set",
        score: (opts && opts.score) || "",
        grid: (opts && opts.grid) || ""
      }, location.origin);
    } catch (e) {}
  }
  function show(opts) {
    tellSet(opts);
    var root = (opts && opts.root) || document.getElementById("over") || document.getElementById("end") || document.getElementById("end-overlay") || document.getElementById("endOv") || document.getElementById("win");
    var scoreNow = (opts && opts.score != null) ? opts.score : (root ? readScore(root) : "");
    if ((scoreNow === "" || scoreNow == null) && show.lastScore != null && show.lastScore !== "") scoreNow = show.lastScore;
    if (scoreNow !== "" && scoreNow != null) show.lastScore = scoreNow;
    if (opts) opts.score = scoreNow;
    if (window.S60Retention && S60Retention.noteRoundDone) S60Retention.noteRoundDone(currentSlug(), scoreNow);
    else markPlayed();
    paintStreak();
    if (root && seen.indexOf(root) < 0) seen.push(root);
    var built = card(root || document.body, opts || {});
    if (!(opts && opts.ownShare)) upgrade(root, built);
    installBar();
  }
  function visible(el) {
    if (!el || el.hidden) return false;
    if (el.getAttribute("hidden") != null) return false;
    var st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  }
  function watch(el) {
    if (!el || el.dataset.s60nxWatch) return;
    el.dataset.s60nxWatch = "1";
    var last = visible(el);
    function check() {
      var on = visible(el);
      if (on && !last) show({ root: el });
      last = on;
    }
    new MutationObserver(check).observe(el, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
    check();
  }
  function trackRef() {
    var ref = "";
    try { ref = new URLSearchParams(location.search).get("ref") || ""; } catch (e) { return; }
    var dayQ = "";
    try { dayQ = new URLSearchParams(location.search).get("d") || new URLSearchParams(location.search).get("challenge") || ""; } catch (e0) {}
    if (dayQ) {
      var openPath = "challenge-open-" + (currentSlug() || "site");
      var tries0 = 0;
      (function sendOpen() {
        if (window.goatcounter && window.goatcounter.count) {
          try { window.goatcounter.count({ path: openPath, title: openPath, event: true }); } catch (err0) {}
          return;
        }
        if (tries0++ < 24) window.setTimeout(sendOpen, 250);
      })();
    }
    if (ref !== "yt" && ref !== "share") return;
    var path = location.pathname + "?ref=" + ref;
    var tries = 0;
    function send() {
      if (window.goatcounter && window.goatcounter.count) {
        try { window.goatcounter.count({ path: path, title: "ref " + ref, event: true }); } catch (err) {}
        return;
      }
      if (tries++ < 24) window.setTimeout(send, 250);
    }
    send();
  }
  function paintStreak() {
    var msg = streakText();
    var homeLineEl = document.querySelector("[data-s60-line]");
    var nodes = document.querySelectorAll("[data-s60-streak]");
    for (var i = 0; i < nodes.length; i++) {
      if (homeLineEl && nodes[i].closest && nodes[i].closest("#s60-you")) {
        nodes[i].textContent = "";
        nodes[i].hidden = true;
        continue;
      }
      nodes[i].textContent = msg;
      nodes[i].hidden = !msg;
    }
  }
  function showBeatBanner() {
    if (document.getElementById("s60-beat") || document.getElementById("beatBanner") || document.getElementById("sprintBeat")) return;
    var beat = beatTarget();
    if (!beat) return;
    var lang = langOf();
    var text = lang === "pl" ? "Cel do pobicia: " + beat + "." : lang === "no" ? "Mål å slå: " + beat + "." : "Score to beat: " + beat + ".";
    var p = document.createElement("p");
    p.id = "s60-beat";
    p.textContent = text;
    p.style.cssText = "position:sticky;top:0;z-index:40;margin:0;padding:8px 12px;text-align:center;background:#f2c14e;color:#3a1208;font:800 15px/1.3 system-ui,sans-serif";
    document.body.insertBefore(p, document.body.firstChild);
  }
  function boot() {
    showBeatBanner();
    ["over", "end", "end-overlay", "endOv", "win"].forEach(function (id) { var el = document.getElementById(id); if (el) watch(el); });
    paintStreak();
    trackRef();
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest && e.target.closest("#playBtn, #startBtn, .s60-start");
      if (b && currentSlug()) markPlayed();
      var again = e.target && e.target.closest && e.target.closest("#againBtn, #replayBtn, #retryBtn, .s60-again");
      if (again && currentSlug() && !(window.S60Retention && S60Retention.noteRoundStart)) gcEvent("replay-" + currentSlug());
    }, true);
    if ("serviceWorker" in navigator) {
      var host = location.hostname;
      var ok = location.protocol === "https:" || host === "localhost" || host === "127.0.0.1";
      if (ok) navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {});
    }
  }
  window.S60Next = { show: show, suggestions: suggestions, markPlayed: markPlayed };
  window.S60Share = { build: build, text: function (o) { return build(o).text; }, url: shareURL };
  function start() {
    if (window.S60Retention || document.querySelector('script[src*="s60-retention.js"]')) {
      boot();
      return;
    }
    var s = document.createElement("script");
    s.src = "/assets/s60-retention.js?v=14";
    s.onload = boot;
    s.onerror = boot;
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
