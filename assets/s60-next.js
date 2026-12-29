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
      share: "Del resultatet",
      copied: "Kopiert. Lim inn hos en venn.",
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
      share: "Share result",
      copied: "Copied. Paste it to a friend.",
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
      share: "Udostępnij wynik",
      copied: "Skopiowane. Wklej to znajomemu.",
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
    ".s60nx{margin:14px auto 4px;max-width:420px;width:100%;box-sizing:border-box;text-align:left;color:inherit}" +
    ".ov{flex-wrap:wrap}.ov>.s60nx{flex:1 1 100%;align-self:center}" +
    ".s60nx h2{margin:0 0 2px;font:800 1.15rem/1.2 system-ui,sans-serif}" +
    ".s60nx p{margin:0 0 8px;font:600 .9rem/1.35 system-ui,sans-serif}" +
    ".s60nx-gap{font-weight:800}" +
    ".s60nx-row{display:flex;gap:8px;margin:0;padding:0;list-style:none}" +
    ".s60nx-row li{flex:1 1 0;min-width:0}" +
    ".s60nx-row a{display:flex;flex-direction:column;gap:4px;min-height:44px;color:inherit;text-decoration:none;font:700 .78rem/1.2 system-ui,sans-serif}" +
    ".s60nx-row img{width:100%;height:64px;object-fit:cover;border-radius:10px;background:rgba(0,0,0,.2)}" +
    ".s60nx-preview{margin:8px 0 0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.22);font:600 .78rem/1.35 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text}" +
    ".s60nx-share{display:block;width:100%;margin-top:10px;min-height:44px;border-radius:12px;border:0;cursor:pointer;" +
    "font:800 .95rem/1.2 system-ui,sans-serif;background:#f2c14e;color:#3a1208}" +
    ".s60nx-install{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:10000;" +
    "display:flex;flex-wrap:wrap;align-items:center;gap:8px;width:min(420px,calc(100% - 20px));box-sizing:border-box;" +
    "margin:0;padding:10px 12px;border-radius:14px;background:#1c1612;color:#fff8ee;border:1px solid rgba(242,193,78,.55);" +
    "box-shadow:0 8px 24px rgba(0,0,0,.35)}" +
    ".s60nx-install p{margin:0;flex:1 1 160px;font:700 .86rem/1.3 system-ui,sans-serif}" +
    ".s60nx-install button{min-height:44px;margin:0;padding:8px 12px;border-radius:10px;border:0;cursor:pointer;font:700 .9rem system-ui,sans-serif}" +
    ".s60nx-add{background:#f2c14e;color:#3a1208}.s60nx-later{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.35)!important}" +
    ".s60nx-feedback{margin:0 0 8px;font:700 .9rem/1.35 system-ui,sans-serif}" +
    ".s60nx-actions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}" +
    ".s60nx-actions .s60nx-share,.s60nx-actions .s60nx-next,.s60nx-actions .s60nx-again{flex:1 1 140px;width:auto;margin:0}" +
    ".s60nx-toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10002;" +
    "background:#1c1612;color:#fff8ee;padding:10px 14px;border-radius:12px;font:600 14px/1.3 system-ui,sans-serif;max-width:88vw;text-align:center}" +
    ".s60nx-end{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:10px auto 4px;max-width:420px}" +
    ".s60nx-end a,.s60nx-end button,.s60nx-actions a,.s60nx-actions button{min-height:44px;padding:10px 14px;border-radius:12px;border:0;cursor:pointer;font:800 .92rem/1.2 system-ui,sans-serif;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}" +
    ".s60nx-again{background:#f2c14e;color:#3a1208}" +
    ".s60nx-next{background:#2a1620;color:#fff6ea;border:1px solid rgba(242,193,78,.55)!important}" +
    ".s60nx-home{display:inline-flex;align-items:center;gap:8px;background:transparent;color:inherit}" +
    ".s60nx-home img{width:36px;height:36px;border-radius:50%}" +
    ".s60nx-daily{flex:1 1 100%;margin:2px 0 0;text-align:center;font:800 .82rem/1.3 system-ui,sans-serif;color:#f2c14e}";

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
    logikk: "puzzle", echo: "puzzle", rebus: "puzzle", tall: "puzzle", trening: "puzzle", nostekurv: "puzzle", "mormors-hage": "puzzle", pepperkaketarn: "puzzle",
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
    var u = new URL(location.href);
    u.hash = "";
    var path = (u.pathname || "/").replace(/index\.html$/, "");
    if (!/\/$/.test(path)) path += "/";
    u.pathname = path;
    u.searchParams.set("ref", "share");
    if (!u.searchParams.get("challenge") && !u.searchParams.get("seed")) {
      u.searchParams.set("challenge", dayStamp(new Date()));
    }
    var n = parseInt(String(score == null ? "" : score).replace(/\s/g, ""), 10);
    if (isFinite(n) && n >= 0) {
      if (!u.searchParams.get("beat")) u.searchParams.set("beat", String(n));
      if (!u.searchParams.get("score")) u.searchParams.set("score", String(n));
    }
    return u.toString();
  }
  function beatTarget() {
    var n = 0;
    try {
      var q = new URLSearchParams(location.search);
      n = parseInt(q.get("beat"), 10) || parseInt(q.get("score"), 10) || 0;
    } catch (e) {}
    return n > 0 ? n : 0;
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
    var got = parseInt(String(score == null ? "" : score).replace(/\s/g, ""), 10);
    var lang = langOf();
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
    if (opts.text) {
      text = String(opts.text);
      if (text.indexOf(url) < 0) text = text.replace(/\s+$/, "") + "\n" + url;
    } else {
      lines.push(url);
      text = lines.join("\n");
    }
    if (window.S60Retention && S60Retention.decorateCard) {
      text = S60Retention.decorateCard(text, { name: name, url: url, score: score, slug: (g && g.slug) || currentSlug() });
    } else {
      var prog = { done: 0, total: 6 };
      text = text.replace(/\s+$/, "") + "\n" + t().dailyShare.replace("{x}", String(prog.done)).replace("{y}", String(prog.total)) +
        "\n" + t().tomorrow + "\nstop60.no";
    }
    text = String(text).replace(/\bStop60\b/g, "stop60.no");
    return { name: name, text: text, url: url };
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
  function doShare(built) {
    gcEvent("challenge-" + (currentSlug() || "site"));
    copy(built.text).then(function (ok) { if (ok) toast(t().copied); });
  }
  function readScore(root) {
    var el = root.querySelector("#oScore, #finalV, #endScore, #score, [data-score]");
    if (!el) return "";
    var m = (el.textContent || "").replace(/\s/g, "").match(/-?\d[\d.,]*/);
    return m ? m[0].replace(/[.,](?=\d{3}\b)/g, "") : "";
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
    var ui = t();
    var host = root || document.body;
    var old = host.querySelector(".s60nx");
    if (old) old.remove();
    var box = document.createElement("section");
    box.className = "s60nx";
    box.setAttribute("aria-label", ui.title);
    var lang = langOf();
    var scoreNow = opts && opts.score != null ? opts.score : (root ? readScore(root) : "");
    var feedback = [];
    if (window.S60Retention && S60Retention.compareLines) {
      feedback = S60Retention.compareLines(currentSlug(), scoreNow) || [];
    }
    var gap = gapLine(scoreNow);
    if (gap && feedback.length < 2) feedback.push(gap);
    feedback.slice(0, 2).forEach(function (line) {
      var p = document.createElement("p");
      p.className = "s60nx-feedback";
      p.textContent = line;
      box.appendChild(p);
    });
    var dailyLine = document.createElement("p");
    dailyLine.className = "s60nx-daily";
    dailyLine.setAttribute("data-s60-daily-progress", "1");
    if (window.S60Retention && S60Retention.dailyProgress) {
      var prog = S60Retention.dailyProgress();
      dailyLine.textContent = ui.daily.replace("{x}", String(prog.done)).replace("{y}", String(prog.total));
    } else if (window.S60Retention && S60Retention.dailyProgressLine) {
      dailyLine.textContent = S60Retention.dailyProgressLine();
    } else {
      dailyLine.hidden = true;
    }
    box.appendChild(dailyLine);
    var built = build({
      text: (opts && opts.text) || (root && root.getAttribute && root.getAttribute("data-s60-share")) || "",
      url: (opts && opts.url) || (root && root.getAttribute && root.getAttribute("data-s60-url")) || "",
      score: scoreNow,
      grid: opts && opts.grid != null ? opts.grid : (root ? readGrid(root) : ""),
      name: opts && opts.name
    });
    var actions = document.createElement("div");
    actions.className = "s60nx-actions";
    var shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.className = "s60nx-share";
    shareBtn.textContent = ui.share;
    shareBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      doShare(built);
    });
    actions.appendChild(shareBtn);
    var nextDaily = window.S60Retention && S60Retention.nextDaily ? S60Retention.nextDaily(currentSlug()) : null;
    var againBtn = (root && root.querySelector("#againBtn, #replayBtn, #retryBtn, #echoAgain, [data-s60-rematch]")) || document.querySelector("#againBtn, #replayBtn, #retryBtn, #echoAgain, [data-s60-rematch]");
    if (nextDaily) {
      var nextA = document.createElement("a");
      nextA.className = "s60nx-next";
      nextA.href = nextDaily.href;
      nextA.textContent = ui.nextDaily;
      actions.appendChild(nextA);
    } else {
      var madeAgain = document.createElement("button");
      madeAgain.type = "button";
      madeAgain.className = "s60nx-again";
      madeAgain.textContent = rematchLabel();
      madeAgain.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (againBtn) againBtn.click();
        else location.reload();
      });
      actions.appendChild(madeAgain);
    }
    box.appendChild(actions);
    var homeWrap = document.createElement("div");
    homeWrap.className = "s60nx-end";
    var home = document.createElement("a");
    home.className = "s60nx-home";
    home.href = lang === "pl" ? "/pl/" : lang === "en" ? "/en/" : "/";
    home.setAttribute("data-home", "1");
    var logo = document.createElement("img");
    logo.src = "/assets/logo-round.svg";
    logo.alt = "";
    logo.width = 36;
    logo.height = 36;
    var homeTxt = document.createElement("span");
    homeTxt.textContent = "stop60.no";
    home.appendChild(logo);
    home.appendChild(homeTxt);
    homeWrap.appendChild(home);
    box.appendChild(homeWrap);
    /* End overlays are often a flex row (.ov) with one .card. The next-game
       block belongs inside that card, otherwise it sits beside the card and
       spills off the screen. */
    var panel = host;
    if (host && host !== document.body && !(host.classList && (host.classList.contains("card") || host.classList.contains("sheet")))) {
      var inner = host.querySelector(":scope > .card, :scope > .sheet") || host.querySelector(".card, .sheet");
      if (inner) panel = inner;
    }
    var love = panel.querySelector("#overLove, .love");
    if (love && love.parentNode === panel) panel.insertBefore(box, love);
    else panel.appendChild(box);
    var dock = document.getElementById("s60rt-dock");
    if (dock) dock.hidden = true;
    var extras = (root || document).querySelectorAll("#scoreShare, #shareBtn, #endShare, #echoShare, [data-t='shareScore'], .s60sc-share, .s6s-sh");
    for (var xi = 0; xi < extras.length; xi++) extras[xi].hidden = true;
    if (window.S60Magic && S60Magic.say) S60Magic.say(ui.magic);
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
    s.src = "/assets/s60-retention.js?v=11";
    s.onload = boot;
    s.onerror = boot;
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
