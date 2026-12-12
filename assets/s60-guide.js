/* Magic — Stop60's cat — a short-break guide.
   Keep the catalog in sync with supabase/functions/stop60-guide/catalog.ts.
   Kill switch — one line for every page that loads this file: */
const STOP60_GUIDE_CONFIG = { mode: "ai" /* set to "local" to disable API calls or "off" to hide widget */ };
(function () {
  "use strict";
  var cfg = (typeof STOP60_GUIDE_CONFIG === "object" && STOP60_GUIDE_CONFIG) || {};
  var mode = cfg.mode === "local" || cfg.mode === "off" ? cfg.mode : "ai";
  if (mode === "off") return;

  var ENDPOINT = "https://oqvqvpvlmmyxivqpaifl.supabase.co/functions/v1/stop60-guide";
  var KEY = "s60-guide";

  /* slug, moods, titles no|en|pl, paths no|en|pl, image, blurbs no|en|pl, extra aliases */
  var RAW = [
    ["nostekurv", "relax,funny,puzzle", "Nøstekurv|Kitty Yarn|Motki kotki", "/nostekurv/|/nostekurv/en/|/nostekurv/pl/", "/nostekurv/card.jpg", "Slipp nøster i mormors kurv – to like blir til én større.|Drop yarn into grandma's basket – two of a kind merge into one.|Wrzucaj kłębki do koszyka babci – dwa takie same łączą się w jeden.", "yarn,motki,nøster"],
    ["kakeboksen", "relax,funny,puzzle", "Kakeboksen|Cookie Tin|Babcina puszka ciastek", "/kakeboksen/|/kakeboksen/en/|/kakeboksen/pl/", "/kakeboksen/card.jpg", "Trykk på like ting som ligger inntil hverandre, helt til det blir kake.|Tap matching neighbours until sugar and eggs turn into cake.|Dotykaj sąsiadujących takich samych rzeczy, aż powstanie ciasto.", "cookie,kake,ciastek"],
    ["mormors-hage", "relax,puzzle", "Mormors hage|Grandma's Garden|Ogródek babci", "/mormors-hage/|/mormors-hage/en/|/mormors-hage/pl/", "/mormors-hage/card.jpg", "Dra en plante over en lik plante, så vokser den – rolig tempo.|Drag a plant onto its match and watch it grow. No clock.|Przeciągnij roślinę na taką samą, a urośnie. Bez pośpiechu.", "garden,hage,ogródek"],
    ["syltetoyhylla", "relax,puzzle", "Syltetøyhylla|Jam Shelf|Babcine przetwory", "/syltetoyhylla/|/syltetoyhylla/en/|/syltetoyhylla/pl/", "/syltetoyhylla/card.jpg", "Sorter syltetøyglassene slik at hvert glass bare har én frukt.|Sort the jam jars until each glass holds one kind of fruit.|Ułóż słoiki tak, by w każdym był tylko jeden rodzaj owoców.", "jam,syltetøy,przetwor"],
    ["sokkeskuffen", "funny,puzzle,quick", "Sokkeskuffen|Sock Drawer|Skarpetkowa szuflada", "/sokkeskuffen/|/sokkeskuffen/en/|/sokkeskuffen/pl/", "/sokkeskuffen/card.jpg", "Magic har spredd sokkene. Finn parene før tiden renner ut.|Magic scattered the socks. Match the pairs before time runs out.|Magic porozrzucał skarpetki. Dobierz pary, zanim minie czas.", "sock,sokker,skarpet"],
    ["pepperkaketarn", "funny,relax,quick", "Pepperkaketårn|Gingerbread Tower|Babcine pierniki", "/pepperkaketarn/|/pepperkaketarn/en/|/pepperkaketarn/pl/", "/pepperkaketarn/card.jpg", "Slipp pepperkakene og bygg et vaklende tårn. Midt i blinken gir glasur.|Drop gingerbread biscuits and stack a wobbly tower.|Upuszczaj pierniki i buduj chybotliwą wieżę.", "gingerbread,piernik,pepperkake"],
    ["aximore", "puzzle", "Aximore|Aximore|Aximore", "/aximore/|/aximore/en/|/aximore/pl/", "/aximore/card.jpg", "Axi sklir til veggen. Planlegg veien til portalen.|Axi slides until a wall stops them. Plan the path to the portal.|Axi sunie aż do ściany. Zaplanuj drogę do portalu.", "axi"],
    ["stjernestorm", "quick", "Stjernestorm|Star Storm|Gwiezdna burza", "/stjernestorm/|/stjernestorm/en/|/stjernestorm/pl/", "/stjernestorm/card.jpg", "Skipet skyter selv – du bare dukker unna. Korte, kvikke runder.|The ship fires on its own – you just dodge. Short, quick rounds.|Statek strzela sam – ty tylko unikasz. Krótkie, szybkie rundy.", "star storm,gwiezdna,stjerne"],
    ["aspheris", "quick", "Aspheris|Aspheris|Aspheris", "/aspheris/|/aspheris/en/|/aspheris/pl/", "/aspheris/card.jpg", "Styr en glødende energikule gjennom kosmos.|Steer a glowing energy orb through the cosmos.|Prowadź świecącą kulę energii przez kosmos.", "orb,kosmos,cosmos"],
    ["lavakule", "quick", "Lavakule|Lava Marble|Lawowa kulka", "/lavakule/|/lavakule/en/|/lavakule/pl/", "/lavakule/card.jpg", "Rull glasskulen over lavaen – og ikke stopp.|Roll the glass marble over the lava – and don't stop.|Tocz szklaną kulkę nad lawą – i nie stawaj.", "lava,marble,kulka"],
    ["redning", "quick", "Redning|Sky Rescue|Redning", "/redning/|/redning/en/|/redning/pl/", "/redning/og-no.jpg", "Skyt griperne, fang menneskene i lufta og sett dem trygt ned.|Shoot the grabbers, catch people mid-air and set them down.|Zestrzel chwytacze, łap ludzi w locie i odstawiaj ich bezpiecznie.", "sky rescue,rescue"],
    ["ufobang", "quick", "Ufobang|Ufobang|Ufobang", "/ufobang/|/ufobang/en/|/ufobang/pl/", "/ufobang/og-no.jpg", "Én laserkanon, mange romvesener, korte runder.|One laser cannon, a crowd of aliens, short rounds.|Jedno działo laserowe, chmara kosmitów, krótkie rundy.", "ufo"],
    ["logikk", "puzzle,relax", "Ren logikk|Pure Logic|Czysta logika", "/logikk/|/logikk/en/|/logikk/pl/", "/logikk/og-no.jpg", "Fyll inn 1–9 uten gjentak i rad, kolonne eller boks.|Fill in 1–9 with no repeat in a row, column or box.|Wpisz cyfry 1–9 bez powtórzeń w rzędzie, kolumnie i kwadracie.", "sudoku,pure logic,logikk"],
    ["hefau", "relax,puzzle", "Hefau|Hefau|Hefau", "/hefau/|/hefau/en/|/hefau/pl/", "/hefau/og-no.jpg", "Før tre løver langs den kveilede gullkobraen.|Race three lions along the coiled golden cobra.|Poprowadź trzy lwy po zwiniętej złotej kobrze.", "cobra,kobra,brettspill"],
    ["robaki", "quick", "Sneaky Bugs|Sneaky Bugs|Sneaky Bugs", "/robaki/en/|/robaki/en/|/robaki/", "/robaki/intro.jpg", "Kjør lastebilen og knus de svarte krypene. 60 sekunder.|Drive the truck and squash the black bugs. 60 seconds.|Jedź ciężarówką i rozgniataj czarne robaki. 60 sekund.", "bugs,robaki,sneaky,kryp"],
    ["kometknus", "quick,funny", "Kometknus|Comet Crusher|Kometknus", "/kometknus/|/kometknus/en/|/kometknus/pl/", "/kometknus/card.jpg", "Magic flyr juleslede og knuser snøkometer. 60 sekunder.|Magic flies the sleigh and crushes snow comets. 60 seconds.|Magic leci saniami i rozbija śnieżne komety. 60 sekund.", "comet,komet,crusher"],
    ["kattesprang", "quick,funny", "Kattesprang|Cat Leap|Koci Skok", "/kattesprang/|/kattesprang/en/|/kattesprang/pl/", "/kattesprang/card.jpg", "Hopp med Magic over tak, balkonger og klessnorer.|Leap with Magic across rooftops, balconies and clotheslines.|Skacz z Magicem po dachach, balkonach i sznurach.", "cat leap,koci skok"],
    ["midnight-whispers-ar", "", "Midnight Whispers AR|Midnight Whispers AR|Midnight Whispers AR", "/midnight-whispers-ar/|/midnight-whispers-ar/en/|/midnight-whispers-ar/pl/", "/midnight-whispers-ar/card.jpg", "Se deg rundt med kameraet og jag bort hviskerne. 13+.|Look around through the camera and chase off the whispers. 13+.|Rozejrzyj się kamerą i odgoń szepty. 13+.", "midnight,whispers,skummel,strasz"],
    ["julegaver", "funny,quick", "Julegaveturen|Santa's Gift Run|Misja Mikołaja", "/julegaver/|/julegaver/en/|/julegaver/pl/", "/julegaver/card.jpg", "Styr sleden og slipp gavene ned i pipene.|Steer the sleigh and drop the presents down the chimneys.|Prowadź sanie i wrzucaj prezenty do kominów.", "santa,mikołaj,mikolaj,nisse,julegave"],
    ["sjakk", "relax,puzzle", "Rampesjakk|Mischief Chess|Psotne Szachy", "/sjakk/|/sjakk/en/|/sjakk/pl/", "/sjakk/card.jpg", "Sjakk med figurene fra Stop60. Mot maskinen eller to på én telefon.|Chess with the Stop60 pieces. Versus the computer, or two on one phone.|Szachy figurami ze Stop60. Z komputerem albo we dwoje na jednym telefonie.", "chess,sjakk,szachy"],
    ["musepote", "quick,funny", "Musepote|Mouse Paws|Mysie Łapki", "/musepote/|/musepote/en/|/musepote/pl/", "/musepote/card.jpg", "Hjelp Magic å fange mus på 60 sekunder.|Help Magic catch the mice in 60 seconds.|Pomóż Magicowi łapać myszy w 60 sekund.", "mouse,mysie,łapki,lapki"]
  ];

  var LANGS = ["no", "en", "pl"];
  var GAMES = RAW.map(function (row) {
    var titles = row[2].split("|");
    var paths = row[3].split("|");
    var blurbs = row[5].split("|");
    var game = { slug: row[0], moods: row[1] ? row[1].split(",") : [], image: row[4], title: {}, path: {}, blurb: {}, alias: row[6] ? row[6].split(",") : [] };
    LANGS.forEach(function (lang, i) {
      game.title[lang] = titles[i];
      game.path[lang] = paths[i];
      game.blurb[lang] = blurbs[i];
    });
    return game;
  });

  var COPY = {
    no: {
      launch: "Magic, finn et spill", close: "Lukk",
      disclaimer: "Spillpause. Ikke medisinsk eller psykologisk råd.",
      placeholder: "Skriv til Magic…", send: "Send", play: "Spill",
      greeting: "Hei! Jeg er Magic. Har du et minutt, eller lyst til å slappe av?",
      thinking: "Magic tenker…",
      boundary: "Jeg er bare en kort spillpause for moro skyld. Dette er ikke medisinsk eller psykologisk hjelp.",
      chips: [["quick", "60 sek pause"], ["relax", "Slappe av"], ["funny", "Noe gøy"], ["puzzle", "Rask gåte"]],
      quick: "Ett minutt er nok. {title} er kort og kvikk. {blurb}",
      relax: "Da senker vi skuldrene. {title} er en rolig liten pause. {blurb}",
      funny: "Her er noe å smile av: {title}. {blurb}",
      puzzle: "En liten gåte passer nå. Prøv {title}. {blurb}",
      any: "Jeg ville valgt {title} akkurat nå. {blurb}"
    },
    en: {
      launch: "Magic, find a game", close: "Close",
      disclaimer: "A game break, not medical or psychological advice.",
      placeholder: "Message Magic…", send: "Send", play: "Play",
      greeting: "Hi! I'm Magic. Got a minute, or do you want to unwind?",
      thinking: "Magic is thinking…",
      boundary: "I'm only a short-break game companion, here for fun. This isn't medical or psychological advice.",
      chips: [["quick", "60s break"], ["relax", "Relax"], ["funny", "Something funny"], ["puzzle", "Quick puzzle"]],
      quick: "A minute is plenty. {title} is short and quick. {blurb}",
      relax: "Let's drop our shoulders. {title} is a calm little break. {blurb}",
      funny: "Here's something to smile at: {title}. {blurb}",
      puzzle: "A small puzzle fits right now. Try {title}. {blurb}",
      any: "I'd pick {title} right now. {blurb}"
    },
    pl: {
      launch: "Magic, znajdź grę", close: "Zamknij",
      disclaimer: "Przerwa na grę, nie porada medyczna ani psychologiczna.",
      placeholder: "Napisz do Magica…", send: "Wyślij", play: "Zagraj",
      greeting: "Cześć! Jestem Magic. Masz minutkę, czy wolisz się wyluzować?",
      thinking: "Magic myśli…",
      boundary: "Jestem tylko towarzyszem krótkiej przerwy na grę, dla zabawy. To nie jest pomoc medyczna ani psychologiczna.",
      chips: [["quick", "Przerwa 60 s"], ["relax", "Relaks"], ["funny", "Coś śmiesznego"], ["puzzle", "Szybka zagadka"]],
      quick: "Minuta wystarczy. {title} — krótko i żwawo. {blurb}",
      relax: "Opuszczamy ramiona. {title} to spokojna mała przerwa. {blurb}",
      funny: "Mam coś do uśmiechu: {title}. {blurb}",
      puzzle: "Mała zagadka pasuje teraz. Spróbuj: {title}. {blurb}",
      any: "Teraz wybrałbym: {title}. {blurb}"
    }
  };

  var CRISIS = /suicid|selvmord|selvskad|samob[oó]j|kill myself|want to die|end my life|hurt myself|self-harm|chc[eę] umrze|nie chc[eę] [zż]y[cć]|zabi[cć] si[eę]|vil d[øo]\b|orke[rt] ikke|panic attack|atak paniki|panikkanfall|depresj|depress|anxiety|\bangst\b|psycholog|psykolog|terapi|\btherapy\b|medical advice|medisinsk|lekarsk|kryzys|\bcrisis\b/i;

  function bySlug(slug) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].slug === slug) return GAMES[i];
    return null;
  }

  function detectLang() {
    var path = location.pathname;
    if (path === "/pl" || path.indexOf("/pl/") === 0) return "pl";
    if (path === "/en" || path.indexOf("/en/") === 0) return "en";
    var html = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (html.indexOf("pl") === 0) return "pl";
    if (html.indexOf("en") === 0) return "en";
    if (html.indexOf("nb") === 0 || html.indexOf("no") === 0 || html.indexOf("nn") === 0) return "no";
    return "no";
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (!o || typeof o !== "object") return {};
      return o;
    } catch (e) { return {}; }
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var s = "";
    for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }

  var saved = load();
  var lang = detectLang();
  var mem = {
    token: typeof saved.token === "string" && /^[A-Za-z0-9-]{8,80}$/.test(saved.token) ? saved.token : uuid(),
    recent: [],
    cursor: saved.cursor && typeof saved.cursor === "object" ? saved.cursor : {}
  };
  if (Array.isArray(saved.recent)) {
    saved.recent.forEach(function (slug) {
      if (bySlug(slug) && mem.recent.indexOf(slug) < 0 && mem.recent.length < 8) mem.recent.push(slug);
    });
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, token: mem.token, lang: lang, recent: mem.recent, cursor: mem.cursor }));
    } catch (e) {}
  }
  save();

  function remember(slug) {
    if (!bySlug(slug)) return;
    mem.recent = [slug].concat(mem.recent.filter(function (s) { return s !== slug; })).slice(0, 8);
    save();
  }

  function named(text) {
    var t = text.toLowerCase();
    for (var i = 0; i < GAMES.length; i++) {
      var g = GAMES[i];
      var names = [g.slug, g.title.no, g.title.en, g.title.pl].concat(g.alias);
      for (var n = 0; n < names.length; n++) {
        if (names[n].length >= 3 && t.indexOf(names[n].toLowerCase()) >= 0) return g;
      }
    }
    return null;
  }

  function pick(mood, text) {
    var hit = named(text || "");
    if (hit) return hit;
    var pool = GAMES.filter(function (g) { return g.moods.length && (!mood || g.moods.indexOf(mood) >= 0); });
    if (!pool.length) pool = GAMES.filter(function (g) { return g.moods.length; });
    if (mood) pool.sort(function (a, b) { return (a.moods[0] === mood ? 0 : 1) - (b.moods[0] === mood ? 0 : 1); });
    var last = mem.recent[0];
    var fresh = pool.filter(function (g) { return g.slug !== last; });
    var use = fresh.length ? fresh : pool;
    var key = mood || "any";
    var i = (mem.cursor[key] || 0) % use.length;
    mem.cursor[key] = i + 1;
    save();
    return use[i];
  }

  function localReply(mood, game) {
    var t = COPY[lang];
    var line = t[mood] || t.any;
    return line.replace("{title}", game.title[lang]).replace("{blurb}", game.blurb[lang]);
  }

  function replyOk(text) {
    return !/strøm|\bstrom\b|\bpower\b|prąd|\bprad\b|angielski elektryk|\bdziki\b|\bdefender\b|space invaders|\bkling\b|\bjacek\b|taczala|\bai\b|language model|chatgpt|openai/i.test(text);
  }

  function inferMood(text) {
    var t = text.toLowerCase();
    if (/60|minutt|minute|minut|szyb|quick|fort|hurtig|refleks|reflex|żwaw/.test(t)) return "quick";
    if (/relak|slapp|calm|cozy|spokoj|rolig|odpocz|unwind|wyluz/.test(t)) return "relax";
    if (/śmie|smiesz|morsom|funny|gøy|goy|żart|humor|weso|smile|uśmie/.test(t)) return "funny";
    if (/puzzle|gåte|gate|zagad|logik|łamig|lamig|sudoku/.test(t)) return "puzzle";
    return null;
  }

  function track(path) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: path, title: path, event: true });
      }
    } catch (e) {}
  }

  function gameCanvas() {
    var list = document.querySelectorAll("canvas");
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.width > 240 && r.height > 180) return true;
    }
    return false;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  var FACE = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<path d="M16 30 L20 10 L30 26 Z" fill="#9A6A3E"/><path d="M48 30 L44 10 L34 26 Z" fill="#9A6A3E"/>' +
    '<path d="M19 26 L21 14 L28 26 Z" fill="#F0B9A0"/><path d="M45 26 L43 14 L36 26 Z" fill="#F0B9A0"/>' +
    '<ellipse cx="32" cy="34" rx="20" ry="18" fill="#9A6A3E"/>' +
    '<ellipse cx="32" cy="40" rx="10" ry="8" fill="#c9a27a"/>' +
    '<ellipse cx="24" cy="32" rx="4.2" ry="5" fill="#00C417"/><ellipse cx="40" cy="32" rx="4.2" ry="5" fill="#00C417"/>' +
    '<ellipse cx="24" cy="32.4" rx="1.5" ry="3.2" fill="#1f2a10"/><ellipse cx="40" cy="32.4" rx="1.5" ry="3.2" fill="#1f2a10"/>' +
    '<circle cx="22.6" cy="30.2" r="1.2" fill="#fff"/><circle cx="38.6" cy="30.2" r="1.2" fill="#fff"/>' +
    '<path d="M29.2 39.2 H34.8 L32 42.2 Z" fill="#e88a9a"/>' +
    '<path d="M27 43.2 Q32 48 37 43.2" fill="none" stroke="#6a2430" stroke-width="1.4" stroke-linecap="round"/>' +
    '<g transform="translate(32 50)">' +
    '<path d="M0 -2 L-11 -7 L-10 3 Z" fill="#D3263A"/><path d="M0 -2 L11 -7 L10 3 Z" fill="#D3263A"/>' +
    '<circle cx="-6.5" cy="-3" r="1" fill="#fff"/><circle cx="-7" cy="0.4" r="1" fill="#fff"/><circle cx="-4.2" cy="-0.6" r=".8" fill="#fff"/>' +
    '<circle cx="6.5" cy="-3" r="1" fill="#fff"/><circle cx="7" cy="0.4" r="1" fill="#fff"/><circle cx="4.2" cy="-0.6" r=".8" fill="#fff"/>' +
    '<rect x="-2.1" y="-3.4" width="4.2" height="5.4" rx="1.1" fill="#D3263A"/>' +
    '<circle cx="0" cy="-1" r=".7" fill="#fff"/>' +
    '</g></svg>';

  function boot() {
    if (!document.body || document.getElementById("s60-guide")) return;
    if (gameCanvas()) return;
    var bodyStyle = getComputedStyle(document.body);
    if (bodyStyle.touchAction === "none") return;
    if (!document.getElementById("s60-guide-css")) {
      var css = document.createElement("link");
      css.id = "s60-guide-css";
      css.rel = "stylesheet";
      css.href = "/assets/s60-guide.css?v=2";
      document.head.appendChild(css);
    }
    document.body.classList.add("s60g-pad");
    function layout() {
      var bar = document.querySelector(".s60f");
      var barH = bar ? bar.offsetHeight : 0;
      var lift = barH > 0 ? barH + 8 : 14;
      document.documentElement.style.setProperty("--s60g-lift", lift + "px");
      document.documentElement.style.setProperty("--s60g-pad", (lift + 72) + "px");
    }
    layout();
    window.addEventListener("load", layout);
    window.addEventListener("resize", layout);
    if (window.MutationObserver) new MutationObserver(layout).observe(document.body, { childList: true });
    var t = COPY[lang] || COPY.no;
    var root = el("div", null);
    root.id = "s60-guide";
    root.lang = lang === "no" ? "nb" : lang;

    var panel = el("div", "s60g-panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "s60g-title");

    var head = el("div", "s60g-head");
    var mark = el("span");
    mark.innerHTML = FACE;
    var who = el("div");
    var title = el("p", "s60g-name", "Magic");
    title.id = "s60g-title";
    who.appendChild(title);
    var close = el("button", "s60g-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", t.close);
    head.appendChild(mark);
    head.appendChild(who);
    head.appendChild(close);

    var chips = el("div", "s60g-chips");
    t.chips.forEach(function (chip) {
      var b = el("button", "s60g-chip", chip[1]);
      b.type = "button";
      b.dataset.mood = chip[0];
      chips.appendChild(b);
    });

    var log = el("div", "s60g-log");
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");

    var foot = el("p", "s60g-foot", t.disclaimer);
    var form = el("form", "s60g-form");
    var input = el("input");
    input.type = "text";
    input.maxLength = 300;
    input.placeholder = t.placeholder;
    input.setAttribute("aria-label", t.placeholder);
    input.autocomplete = "off";
    var send = el("button", "s60g-send", t.send);
    send.type = "submit";
    form.appendChild(input);
    form.appendChild(send);

    panel.appendChild(head);
    panel.appendChild(chips);
    panel.appendChild(log);
    panel.appendChild(foot);
    panel.appendChild(form);

    var launch = el("button", "s60g-launch");
    launch.type = "button";
    launch.setAttribute("aria-label", t.launch);
    launch.setAttribute("aria-expanded", "false");
    launch.setAttribute("aria-controls", "s60g-title");
    launch.innerHTML = FACE;

    root.appendChild(panel);
    root.appendChild(launch);
    document.body.appendChild(root);

    var open = false;
    var greeted = false;
    var busy = false;
    var sessionOff = mode !== "ai";
    var history = [];

    function scroll() { log.scrollTop = log.scrollHeight; }

    function bubble(kind, text) {
      var row = el("div", "s60g-msg s60g-" + kind);
      row.appendChild(el("p", null, text));
      log.appendChild(row);
      scroll();
      return row;
    }

    function card(game) {
      var a = document.createElement("a");
      a.className = "s60g-card";
      a.href = game.path[lang];
      var img = document.createElement("img");
      img.className = "s60g-thumb";
      img.alt = "";
      img.width = 64;
      img.height = 40;
      img.src = game.image;
      img.addEventListener("error", function () { img.remove(); });
      var tx = el("span");
      tx.appendChild(el("b", null, game.title[lang]));
      tx.appendChild(el("span", "s60g-blurb", game.blurb[lang]));
      a.appendChild(img);
      a.appendChild(tx);
      a.appendChild(el("span", "s60g-play", t.play));
      a.addEventListener("click", function () {
        track("guide-play-" + game.slug);
        remember(game.slug);
      });
      log.appendChild(a);
      scroll();
    }

    function setBusy(on) {
      busy = on;
      send.disabled = on;
      input.disabled = on;
      var buttons = chips.querySelectorAll("button");
      for (var i = 0; i < buttons.length; i++) buttons[i].disabled = on;
    }

    function showLocal(mood, text) {
      var game = pick(mood, text);
      var reply = localReply(mood, game);
      bubble("bot", reply);
      card(game);
      return reply;
    }

    function ask(mood, text) {
      var clean = String(text || "").trim().slice(0, 300);
      if (!clean || busy) return;
      bubble("user", clean);
      if (CRISIS.test(clean)) {
        bubble("bot", t.boundary);
        return;
      }
      history.push({ role: "user", content: clean });
      if (history.length > 6) history = history.slice(-6);
      var moodNow = mood || inferMood(clean);
      if (sessionOff) {
        var localGame = pick(moodNow, clean);
        var localText = localReply(moodNow, localGame);
        bubble("bot", localText);
        card(localGame);
        history.push({ role: "assistant", content: localText });
        if (history.length > 6) history = history.slice(-6);
        return;
      }
      var pending = bubble("bot", t.thinking);
      setBusy(true);
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 14000);
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: lang,
          mood: moodNow,
          token: mem.token,
          recent: mem.recent.slice(0, 6),
          messages: history.slice(-6)
        }),
        signal: ctrl.signal
      }).then(function (res) {
        return res.json().catch(function () { return null; }).then(function (data) {
          return { res: res, data: data };
        });
      }).then(function (out) {
        clearTimeout(timer);
        setBusy(false);
        pending.remove();
        var data = out.data || {};
        var status = out.res.status;
        if (data.aiEnabled === false || status === 429 || status === 503) sessionOff = true;
        if (data.holdGame) {
          bubble("bot", data.reply || t.boundary);
          return;
        }
        var game = data.recommendedGame && bySlug(data.recommendedGame.slug);
        if (game && game.slug === mem.recent[0] && !named(clean)) game = null;
        if (!game) game = pick(moodNow, clean);
        var reply = typeof data.reply === "string" && data.reply.trim() ? data.reply.trim() : localReply(moodNow, game);
        if (!replyOk(reply)) reply = localReply(moodNow, game);
        bubble("bot", reply);
        card(game);
        history.push({ role: "assistant", content: reply });
        if (history.length > 6) history = history.slice(-6);
      }).catch(function () {
        clearTimeout(timer);
        setBusy(false);
        pending.remove();
        var fallback = showLocal(moodNow, clean);
        history.push({ role: "assistant", content: fallback });
        if (history.length > 6) history = history.slice(-6);
      });
    }

    function openPanel() {
      open = true;
      panel.hidden = false;
      launch.setAttribute("aria-expanded", "true");
      if (!greeted) {
        greeted = true;
        bubble("bot", t.greeting);
      }
      track("guide-open");
      if (window.matchMedia && window.matchMedia("(min-width: 800px)").matches) {
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      }
    }

    function closePanel() {
      open = false;
      panel.hidden = true;
      launch.setAttribute("aria-expanded", "false");
      launch.focus();
    }

    launch.addEventListener("click", function () {
      if (open) closePanel();
      else openPanel();
    });
    close.addEventListener("click", closePanel);
    chips.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b || busy) return;
      track("guide-chip-" + b.dataset.mood);
      ask(b.dataset.mood, b.textContent);
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value;
      input.value = "";
      ask(null, value);
    });
    document.addEventListener("keydown", function (e) {
      if (!open || e.key !== "Escape") return;
      e.preventDefault();
      closePanel();
    });
    document.addEventListener("click", function (e) {
      if (!open || root.contains(e.target)) return;
      closePanel();
    });
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      try {
        var path = new URL(a.getAttribute("href"), location.origin).pathname;
        var slug = path.split("/").filter(Boolean)[0];
        if (bySlug(slug)) remember(slug);
      } catch (err) {}
    }, true);
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
