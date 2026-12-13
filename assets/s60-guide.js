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
      greeting: "Hei! Jeg er Magic. Har du et minutt?",
      tuck: "Gjør Magic mindre", roam: "La Magic gå",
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
      greeting: "Hi! I'm Magic. Got a minute?",
      tuck: "Tuck Magic aside", roam: "Let Magic roam",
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
      greeting: "Cześć! Jestem Magic. Masz minutkę?",
      tuck: "Schowaj Magica", roam: "Niech Magic spaceruje",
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
    cursor: saved.cursor && typeof saved.cursor === "object" ? saved.cursor : {},
    tucked: saved.tucked === true
  };
  if (Array.isArray(saved.recent)) {
    saved.recent.forEach(function (slug) {
      if (bySlug(slug) && mem.recent.indexOf(slug) < 0 && mem.recent.length < 8) mem.recent.push(slug);
    });
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, token: mem.token, lang: lang, recent: mem.recent, cursor: mem.cursor, tucked: !!mem.tucked }));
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
    return !/strøm|\bstrom\b|\bpower\b|prąd|\bprad\b|angielski elektryk|\bdziki\b|odyniec|\bdefender\b|space invaders|\bkling\b|\bjacek\b|taczala|\bai\b|language model|chatgpt|openai/i.test(text);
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

  /* Panel header still. The roaming cat is drawn full-body; this picture is the fallback if canvas is missing. */
  function face() {
    var img = document.createElement("img");
    img.src = "/assets/magic-avatar.png";
    img.width = 256;
    img.height = 256;
    img.alt = "Magic";
    img.decoding = "async";
    return img;
  }

  function prefersStill() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function watchMotion(query, fn) {
    if (!query) return;
    if (query.addEventListener) query.addEventListener("change", fn);
    else if (query.addListener) query.addListener(fn);
  }

  /* Full-body Magic, drawn in a 240×270 box. Feet sit on the bottom edge. */
  var VW = 240, VH = 270;
  var FUR = "#F08200", FURD = "#E07000", INK = "#1E0A00", STR = "#2A1004";
  var CREAM = "#FAD282", EARIN = "#FAA06E", EYE = "#00C417";
  var BOWRED = "#E01012", BOWINK = "#7A0810";

  function magicSize(tucked) {
    var narrow = (window.innerWidth || 800) < 700;
    var tiny = (window.innerWidth || 800) < 380;
    var short = (window.innerHeight || 800) < 540;
    var h;
    if (tucked) h = narrow ? 96 : 108;
    else if (tiny || short) h = 122;
    else if (narrow) h = 140;
    else h = 176;
    return { h: h, w: Math.round(h * VW / VH), narrow: !!narrow };
  }

  function chevron(down) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", down ? "M3 6l5 5 5-5" : "M3 10l5-5 5 5");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    return svg;
  }

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  function ell(c, x, y, rx, ry, fill, sw) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.2, rx), Math.max(0.2, ry), 0, 0, 6.283185);
    c.fillStyle = fill;
    c.fill();
    if (sw) {
      c.lineWidth = sw;
      c.strokeStyle = INK;
      c.stroke();
    }
  }

  function strokeCurve(c, pts, width, color) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    var i;
    for (i = 2; i < pts.length; i += 6) {
      c.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]);
    }
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = INK;
    c.lineWidth = width + 6;
    c.stroke();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function drawBowAt(c, x, y, sc, wobble) {
    c.save();
    c.translate(x, y);
    c.scale(sc, sc * 0.96);
    c.rotate(wobble || 0);
    var d, i, dots, q;
    for (d = -1; d <= 1; d += 2) {
      c.beginPath();
      c.moveTo(d * 3.2, -2);
      c.quadraticCurveTo(d * 16, -16.5, d * 26, -7.4);
      c.quadraticCurveTo(d * 30, 0.4, d * 26, 8);
      c.quadraticCurveTo(d * 15, 15.5, d * 3.2, 2.2);
      c.closePath();
      c.fillStyle = BOWRED;
      c.fill();
      c.lineWidth = 1.7;
      c.strokeStyle = BOWINK;
      c.lineJoin = "round";
      c.stroke();
      c.save();
      c.clip();
      c.fillStyle = "#FFFFFF";
      dots = [[8.4, -3.6], [16.2, -0.6], [12.2, 4.4], [21.2, 4.8], [7.2, 2.4], [20.4, -6.2]];
      for (i = 0; i < dots.length; i++) {
        q = dots[i];
        c.beginPath();
        c.arc(d * q[0], q[1], 1.85, 0, 6.283185);
        c.fill();
      }
      c.restore();
    }
    ell(c, 0, 0, 4.6, 6.4, BOWRED, 1.7);
    c.lineWidth = 1.7;
    c.strokeStyle = BOWINK;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(-1.1, -1.2, 1.3, 0, 6.283185);
    c.fill();
    c.restore();
  }

  function drawEye(c, x, y, shut, gx, gy, winkStyle) {
    var s = shut;
    if (s < 0) s = 0;
    if (s > 1) s = 1;
    if (winkStyle && s > 0.62) {
      var k = (s - 0.62) / 0.38;
      c.beginPath();
      c.moveTo(x - 15, y + 1);
      c.quadraticCurveTo(x - 2, y - 10 * k, x + 14, y + 3);
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.lineCap = "round";
      c.stroke();
      return;
    }
    var sy = 1 - s * 0.9;
    if (sy < 0.08) sy = 0.08;
    c.save();
    c.translate(x, y);
    c.scale(1, sy);
    c.beginPath();
    c.ellipse(0, 0, 15, 17, 0, 0, 6.283185);
    c.fillStyle = EYE;
    c.fill();
    c.lineWidth = 3.4;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    c.ellipse(gx, 1.5 + gy, 5.6, 8.2, 0, 0, 6.283185);
    c.fillStyle = "#120C08";
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(-4.2 + gx * 0.15, -6.2, 3.3, 0, 6.283185);
    c.fill();
    c.beginPath();
    c.arc(3.1, 2.4, 1.45, 0, 6.283185);
    c.fill();
    c.restore();
  }

  function drawEar(c, side, perk, twitch) {
    var ax = 120 + side * 34;
    var ay = 78;
    c.save();
    c.translate(ax, ay);
    c.rotate(side * (0.08 + perk * 0.42) + side * twitch);
    c.translate(-ax, -ay);
    c.beginPath();
    if (side < 0) {
      c.moveTo(78, 102);
      c.lineTo(54, 22);
      c.lineTo(114, 74);
    } else {
      c.moveTo(162, 102);
      c.lineTo(186, 22);
      c.lineTo(126, 74);
    }
    c.closePath();
    c.fillStyle = FUR;
    c.fill();
    c.lineWidth = 4;
    c.lineJoin = "round";
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    if (side < 0) {
      c.moveTo(84, 94);
      c.lineTo(68, 40);
      c.lineTo(106, 76);
    } else {
      c.moveTo(156, 94);
      c.lineTo(172, 40);
      c.lineTo(134, 76);
    }
    c.closePath();
    c.fillStyle = EARIN;
    c.fill();
    c.restore();
  }

  function drawReach(c, x0, y0, x1, y1) {
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) * 0.5, y0 - 6, x1, y1);
    c.lineCap = "round";
    c.strokeStyle = INK;
    c.lineWidth = 18;
    c.stroke();
    c.strokeStyle = FUR;
    c.lineWidth = 12;
    c.stroke();
    c.save();
    c.translate(x1, y1);
    c.rotate(-0.7);
    c.beginPath();
    c.ellipse(0, 0, 13, 9, 0, 0, 6.283185);
    c.fillStyle = FUR;
    c.fill();
    c.lineWidth = 3.4;
    c.strokeStyle = INK;
    c.stroke();
    c.strokeStyle = STR;
    c.lineWidth = 2.2;
    var i;
    for (i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(i * 4.5, -1);
      c.lineTo(i * 5 - 4, 7);
      c.stroke();
    }
    c.restore();
  }

  function drawLeg(c, hipX, hipY, footX, footY) {
    c.beginPath();
    c.moveTo(hipX, hipY);
    c.quadraticCurveTo((hipX + footX) * 0.5, (hipY + footY) * 0.5 + 6, footX, footY - 8);
    c.lineCap = "round";
    c.strokeStyle = INK;
    c.lineWidth = 20;
    c.stroke();
    c.strokeStyle = FUR;
    c.lineWidth = 14;
    c.stroke();
    c.strokeStyle = STR;
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(footX - 7, footY - 22);
    c.lineTo(footX + 8, footY - 20);
    c.stroke();
    c.beginPath();
    c.ellipse(footX, footY, 15, 9, 0, 0, 6.283185);
    c.fillStyle = FUR;
    c.fill();
    c.lineWidth = 3.4;
    c.strokeStyle = INK;
    c.stroke();
    c.strokeStyle = STR;
    c.lineWidth = 2;
    var i;
    for (i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(footX + i * 5.5, footY - 1);
      c.lineTo(footX + i * 6.5, footY + 6);
      c.stroke();
    }
  }

  function drawMagic(c, p) {
    var t = p.t || 0;
    var visitor = p.visitor || 0;
    var phase = p.phase || 0;
    var hop = p.hop || 0;
    var smirk = p.smirk || 0;
    var perk = (p.perk || 0) + (p.warm || 0) * 0.25;
    var twitch = 0;
    var tu = t % 5.4;
    if (tu > 4.15 && tu < 4.5) twitch = Math.sin((tu - 4.15) / 0.35 * 3.141593);
    var sideTw = (Math.floor(t / 5.4) % 2 === 0) ? -1 : 1;
    var bob = visitor > 0.6 ? Math.sin(t * 3.2) * (p.tease ? 1.6 : 0.8) : -Math.abs(Math.sin(phase)) * 6.5;
    var lean = (1 - visitor) * 0.06;
    var tilt = -smirk * 0.16 - (p.look || 0) * 0.1;
    var squash = p.squash || 0;
    var gaze = (1 - visitor) * 7;
    var blink = p.blink || 0;
    var wink = p.wink || 0;
    var liftL = Math.max(0, Math.sin(phase)) * 46 * (1 - visitor) + hop * 34;
    var liftR = Math.max(0, Math.sin(phase + 3.141593)) * 46 * (1 - visitor) + hop * 30;
    var beckon = p.beckon || 0;
    var bat = p.bat || 0;
    var wag = Math.sin(t * (p.tease ? 8.5 : 5.2)) * (p.tease ? 16 : 11);
    wag += Math.sin(t * 23) * (p.flick || 0) * 30;

    c.save();
    c.translate(120, 264);
    c.scale(1 + squash * 0.07, 1 - squash * 0.09);
    c.translate(-120, -264);
    c.translate(120, 258);
    c.rotate(lean);
    c.translate(-120, -258);
    c.translate(0, bob + smirk * 7);

    c.save();
    c.translate(120, 260);
    c.scale(1 - hop * 0.22, 1);
    c.fillStyle = "rgba(0,0,0," + (0.2 * (1 - hop * 0.6)).toFixed(3) + ")";
    c.beginPath();
    c.ellipse(0, 0, 54, 7.5, 0, 0, 6.283185);
    c.fill();
    c.restore();

    strokeCurve(c, [
      96, 196,
      58, 168 - wag * 0.25, 34, 214, 52 + wag * 0.35, 236 + (p.flick || 0) * 8,
      74, 256 + wag * 0.15, 98, 236, 86, 214
    ], 13, FUR);
    c.strokeStyle = STR;
    c.lineWidth = 5;
    c.lineCap = "round";
    c.beginPath(); c.moveTo(48, 214); c.lineTo(62, 224); c.stroke();
    c.beginPath(); c.moveTo(58, 232); c.lineTo(74, 236); c.stroke();
    c.beginPath(); c.moveTo(78, 228); c.lineTo(90, 220); c.stroke();

    ell(c, 124, 178, 48, 34, FUR, 4);
    c.strokeStyle = STR;
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath(); c.moveTo(86, 176); c.quadraticCurveTo(100, 206, 90, 230); c.stroke();
    c.beginPath(); c.moveTo(118, 168); c.quadraticCurveTo(128, 208, 122, 234); c.stroke();
    c.beginPath(); c.moveTo(150, 174); c.quadraticCurveTo(158, 206, 154, 228); c.stroke();

    if (visitor > 0.45) ell(c, 124, 236, 40, 14, FURD, 3.5);

    ell(c, 124, 192, 32, 24, CREAM, 3.2);

    c.save();
    c.translate(124, 128);
    c.rotate(tilt);
    c.translate(-124, -128);

    drawEar(c, -1, perk, sideTw < 0 ? twitch : 0);
    drawEar(c, 1, perk + (p.brow || 0) * 0.35, sideTw > 0 ? twitch : 0);

    ell(c, 124 + gaze * 0.15, 112, 60, 52, FUR, 4);
    c.strokeStyle = STR;
    c.lineWidth = 5;
    c.lineCap = "round";
    c.beginPath(); c.moveTo(108, 72); c.lineTo(114, 96); c.stroke();
    c.beginPath(); c.moveTo(124, 66); c.lineTo(124, 98); c.stroke();
    c.beginPath(); c.moveTo(140, 72); c.lineTo(134, 96); c.stroke();
    c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(78, 108); c.lineTo(96, 112); c.stroke();
    c.beginPath(); c.moveTo(170, 108); c.lineTo(152, 112); c.stroke();

    ell(c, 124 + gaze * 0.25, 132, 26, 18, CREAM, 3);

    var blush = 0.28 + smirk * 0.4 + (p.warm || 0) * 0.1;
    c.fillStyle = "rgba(255,122,138," + blush.toFixed(3) + ")";
    c.beginPath(); c.ellipse(86, 128, 11, 7.5, 0, 0, 6.283185); c.fill();
    c.beginPath(); c.ellipse(162, 128, 11, 7.5, 0, 0, 6.283185); c.fill();

    var gy = -(p.look || 0) * 6.5;
    var gx = 1.4 + gaze * 0.12;
    drawEye(c, 98 + gaze * 0.2, 108, Math.max(blink, wink), gx, gy, wink > blink);
    drawEye(c, 150 + gaze * 0.2, 108, blink, gx, gy, false);

    if ((p.brow || 0) > 0.04) {
      var br = p.brow;
      c.beginPath();
      c.moveTo(136, 84 - br * 7);
      c.quadraticCurveTo(152, 76 - br * 12, 168, 86 - br * 3);
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.lineCap = "round";
      c.stroke();
    }

    c.beginPath();
    c.moveTo(116, 124);
    c.lineTo(132, 124);
    c.lineTo(124, 134);
    c.closePath();
    c.fillStyle = "#F09890";
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = INK;
    c.stroke();

    c.beginPath();
    c.moveTo(106, 140 - smirk * 10);
    c.quadraticCurveTo(124, 156 + smirk * 2, 144, 140 - smirk * 2);
    c.strokeStyle = INK;
    c.lineWidth = 3.3;
    c.lineCap = "round";
    c.stroke();

    c.strokeStyle = INK;
    c.lineWidth = 1.7;
    var flex = Math.sin(t * 2.4) * 2;
    var whisk = [
      [108, 136, 62, 124 + flex],
      [108, 142, 58, 142 + flex * 0.4],
      [108, 148, 64, 158 - flex],
      [140, 136, 186, 124 - flex],
      [140, 142, 190, 142],
      [140, 148, 184, 158 + flex]
    ];
    var i, w;
    for (i = 0; i < whisk.length; i++) {
      w = whisk[i];
      c.beginPath();
      c.moveTo(w[0], w[1]);
      c.quadraticCurveTo((w[0] + w[2]) * 0.5, (w[1] + w[3]) * 0.5, w[2], w[3]);
      c.stroke();
    }

    drawBowAt(c, 124, 168, 1.42, Math.sin(t * 3.1) * 0.05 + smirk * 0.08);
    c.restore();

    var stride = 1 - visitor;
    var batSwing = Math.sin(Math.min(1, bat) * 3.141593);
    var leftX = 70 - liftL * 0.28 * stride - batSwing * 26;
    var leftY = 258 - liftL - batSwing * 4;
    var rightX = 180 + liftR * 0.28 * stride;
    var rightY = 258 - liftR;
    if (beckon < 0.12) {
      if (liftL <= liftR) {
        drawLeg(c, 98, 170, leftX, leftY);
        drawLeg(c, 152, 170, rightX, rightY);
      } else {
        drawLeg(c, 152, 170, rightX, rightY);
        drawLeg(c, 98, 170, leftX, leftY);
      }
    } else {
      drawLeg(c, 98, 170, leftX, leftY);
      var wave = Math.sin(t * 7.6);
      drawReach(c, 148, 178, 216 + wave * -7, 202 + Math.cos(t * 7.6) * 9);
    }
    c.restore();
  }

  function drawYarnBall(c, rot) {
    var unit = 64;
    var s = c.canvas.width / unit;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(s, 0, 0, s, 0, 0);
    c.save();
    c.translate(32, 34);
    c.rotate(rot);
    c.fillStyle = "rgba(0,0,0,.2)";
    c.beginPath();
    c.ellipse(0, 18, 15, 4.5, 0, 0, 6.283185);
    c.fill();
    var g = c.createRadialGradient(-6, -7, 2, 0, 0, 20);
    g.addColorStop(0, "#FF7078");
    g.addColorStop(0.5, "#E3182C");
    g.addColorStop(1, "#9E1020");
    c.beginPath();
    c.arc(0, 0, 17, 0, 6.283185);
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = INK;
    c.stroke();
    c.lineCap = "round";
    c.save();
    c.clip();
    c.strokeStyle = "#FFF1D4";
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-16, -8); c.bezierCurveTo(-4, -16, 8, 2, 16, -4); c.stroke();
    c.beginPath();
    c.moveTo(-14, 2); c.bezierCurveTo(-2, -6, 10, 10, 16, 4); c.stroke();
    c.beginPath();
    c.moveTo(-12, 10); c.bezierCurveTo(0, 2, 8, 14, 14, 10); c.stroke();
    c.strokeStyle = "rgba(120,16,28,.65)";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-16, 0); c.bezierCurveTo(-6, 8, 6, -8, 16, 2); c.stroke();
    c.restore();
    c.strokeStyle = "#F3D7A4";
    c.lineWidth = 2.8;
    c.beginPath();
    c.moveTo(8, 10);
    c.quadraticCurveTo(24, 16, 18, 26);
    c.stroke();
    c.restore();
  }

  function holdWave(t, start, dur) {
    if (t < start || t > start + dur) return 0;
    var p = (t - start) / dur;
    if (p < 0.16) return p / 0.16;
    if (p > 0.8) return (1 - p) / 0.2;
    return 1;
  }

  function sinePulse(t, start, dur) {
    if (t < start || t > start + dur) return 0;
    return Math.sin(((t - start) / dur) * 3.141593);
  }

  function mountMagic(stage, launch, tuck, say, yarnWrap, yarnCanvas, opts) {
    var reduceQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reduce = prefersStill();
    var S = {
      x: 8,
      dir: 1,
      face: 1,
      mode: reduce || opts.tucked ? "sit" : "walk",
      mt: 0,
      phase: 0.6,
      hop: 0,
      clock: 0,
      teaseIn: 2.15,
      nextAct: 80,
      plan: "tease",
      scroll: 0,
      squash: 0,
      tucked: !!opts.tucked,
      held: false,
      warm: 0,
      showSay: false,
      yarnOn: false,
      dismissed: false,
      tapLatch: 0,
      batLatch: 0,
      batSide: 1,
      alive: true
    };
    var Y = { x: 80, lift: 0, vx: 0, vy: 0, rot: 0.4, front: 0.2 };
    var metrics = magicSize(S.tucked);
    var scrollDY = 0;
    var lastSY = window.scrollY || document.documentElement.scrollTop || 0;
    var raf = 0;
    var last = 0;
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var canvas = document.createElement("canvas");
    canvas.className = "s60g-body";
    canvas.setAttribute("aria-hidden", "true");
    var ctx = canvas.getContext("2d");
    var yctx = yarnCanvas.getContext("2d");
    if (ctx) launch.appendChild(canvas);
    else launch.appendChild(face());

    function setTuckIcon() {
      while (tuck.firstChild) tuck.removeChild(tuck.firstChild);
      tuck.appendChild(chevron(!S.tucked));
      tuck.setAttribute("aria-label", S.tucked ? opts.roamLabel : opts.tuckLabel);
    }
    setTuckIcon();

    function lane() {
      var w = stage.clientWidth || window.innerWidth || 320;
      var maxX = w - metrics.w - 2;
      if (maxX < 2) maxX = 2;
      return maxX;
    }

    function applySize() {
      metrics = magicSize(!!S.tucked);
      var maxX = lane();
      if (S.tucked || reduce) {
        S.x = maxX;
        if (reduce) S.face = 1;
        if (S.tucked) S.dir = 1;
      } else if (S.x > maxX) S.x = maxX;
    }

    function stepYarn(dt, home) {
      Y.vy -= 1700 * dt;
      Y.lift += Y.vy * dt;
      if (Y.lift < 0) {
        Y.lift = 0;
        Y.vy *= -0.48;
        if (Y.vy < 60) Y.vy = 0;
      }
      if (Y.lift > 78) { Y.lift = 78; if (Y.vy > 0) Y.vy = 0; }
      Y.x += Y.vx * dt;
      Y.vx += (home - Y.x) * dt * 3.2;
      Y.vx *= Math.exp(-dt * 1.5);
      var sw = stage.clientWidth || 300;
      if (Y.x < 18) { Y.x = 18; Y.vx = Math.abs(Y.vx) * 0.5; }
      if (Y.x > sw - 18) { Y.x = sw - 18; Y.vx = -Math.abs(Y.vx) * 0.5; }
      Y.rot += dt * (2.2 + Math.abs(Y.vx) * 0.03);
      if (Y.front < 0) Y.front = 0;
      if (Y.front > 1) Y.front = 1;
    }

    function finishTease() {
      S.mode = "walk";
      S.mt = 0;
      S.showSay = false;
      S.yarnOn = false;
      S.hop = 0;
      if (S.plan === "tease") {
        S.plan = "yarn";
        S.nextAct = 1.2;
      }
      S.teaseIn = 13 + Math.random() * 6;
    }

    function finishYarn() {
      S.mode = "walk";
      S.mt = 0;
      S.yarnOn = false;
      if (S.plan === "yarn") {
        S.plan = "look";
        S.nextAct = 1.25;
      }
    }

    function finishLook() {
      S.mode = "walk";
      S.mt = 0;
      if (S.plan === "look") {
        S.plan = "free";
        S.nextAct = 5 + Math.random() * 3;
        S.teaseIn = 10 + Math.random() * 5;
      }
    }

    function beginTease() {
      S.mode = "tease";
      S.mt = 0;
      S.hop = 0;
      S.showSay = true;
      S.yarnOn = true;
      S.tapLatch = 0;
      Y.x = S.x + metrics.w * 0.18;
      Y.lift = 0;
      Y.vx = 0;
      Y.vy = 0;
      Y.front = 0.22;
    }

    function beginYarn() {
      S.mode = "yarn";
      S.mt = 0;
      S.hop = 0;
      S.yarnOn = true;
      S.showSay = false;
      S.batLatch = 0;
      Y.x = S.x + metrics.w * 0.62;
      Y.lift = 4;
      Y.vx = 40;
      Y.vy = 160;
      Y.front = 0.16;
    }

    function beginLook() {
      S.mode = "look";
      S.mt = 0;
      S.hop = 0;
      S.showSay = false;
      S.yarnOn = false;
    }

    function pose() {
      var tease = S.mode === "tease" ? 1 : 0;
      var tw = tease ? clamp01(S.mt / 0.28) : 0;
      var facing = S.face > 0.62;
      var visitor = 0;
      if (S.held || S.tucked || reduce) visitor = 1;
      else if (S.mode === "tease" || S.mode === "look") visitor = facing ? 1 : 0;
      else if (S.mode === "yarn") visitor = facing ? 0.82 : 0;
      var blinkU = S.clock % 3.7;
      var blink = 0;
      if (blinkU > 2.55 && blinkU < 2.74) {
        var bp = (blinkU - 2.55) / 0.19;
        blink = Math.sin(bp * 3.141593);
      }
      var wink = tease && facing ? Math.max(holdWave(S.mt, 0.48, 1.35), holdWave(S.mt, 2.2, 1.05)) : 0;
      var bat = 0;
      if (tease && facing) bat = Math.max(sinePulse(S.mt, 0.95, 0.42), sinePulse(S.mt, 2.35, 0.42));
      if (S.mode === "yarn") {
        var cyc = S.mt % 0.92;
        bat = Math.sin(Math.min(1, cyc / 0.38) * 3.141593);
      }
      var look = 0;
      if (S.mode === "look") {
        var lin = clamp01(S.mt / 0.28);
        var lout = S.mt < 1.35 ? 1 : clamp01((1.85 - S.mt) / 0.4);
        look = lin * lout;
      }
      return {
        t: S.clock,
        phase: S.phase,
        visitor: visitor,
        blink: blink,
        wink: wink,
        brow: tease && facing ? tw : 0,
        smirk: tease && facing ? tw : (S.held ? 0.12 : 0),
        perk: (tease ? tw : 0) + look * 0.85 + (S.mode === "yarn" ? 0.25 : 0),
        look: look,
        beckon: tease && facing && S.mt > 0.32 ? clamp01((S.mt - 0.32) / 0.22) : 0,
        bat: bat,
        flick: tease ? Math.max(sinePulse(S.mt, 0.95, 0.34), sinePulse(S.mt, 2.35, 0.34)) : 0,
        hop: S.hop,
        squash: S.squash,
        tease: tease && facing ? 1 : 0,
        warm: S.warm ? 1 : 0
      };
    }

    function placeActors(hopY) {
      launch.style.transform = "translate3d(" + S.x.toFixed(2) + "px," + hopY.toFixed(2) + "px,0) scaleX(" + S.face.toFixed(3) + ")";
      var stageH = stage.clientHeight || (metrics.h + 96);
      var stageW = stage.clientWidth || window.innerWidth || 320;
      var top = stageH - metrics.h + hopY + 2;
      if (top < 2) top = 2;
      var left = S.x + metrics.w - 20;
      if (left > stageW - 40) left = stageW - 40;
      if (left < 4) left = 4;
      tuck.style.left = Math.round(left) + "px";
      tuck.style.top = Math.round(top) + "px";
      tuck.style.right = "auto";
      tuck.style.bottom = "auto";
      if (S.showSay && !S.held) {
        if (say.hidden) say.hidden = false;
        var bw = say.offsetWidth || 180;
        var cx = S.x + metrics.w * 0.5;
        var bx = cx - bw * 0.42;
        if (bx < 6) bx = 6;
        if (bx + bw > stageW - 6) bx = stageW - 6 - bw;
        if (bx < 6) bx = 6;
        say.style.left = Math.round(bx) + "px";
        say.style.bottom = Math.round(metrics.h + 4 - hopY) + "px";
        var tail = bw > 0 ? ((cx - bx) / bw) * 100 : 46;
        if (tail < 16) tail = 16;
        if (tail > 84) tail = 84;
        say.style.setProperty("--s60g-tail", tail.toFixed(1) + "%");
      } else if (!say.hidden) say.hidden = true;
      if (S.yarnOn) {
        if (yarnWrap.hidden) yarnWrap.hidden = false;
        var sc = 0.84 + Y.front * 0.62;
        yarnWrap.style.transform = "translate3d(" + (Y.x - 36).toFixed(1) + "px," + (-Y.lift).toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ")";
      } else if (!yarnWrap.hidden) yarnWrap.hidden = true;
    }

    function paint() {
      applySize();
      var hopY = -S.hop * (metrics.narrow ? 34 : 46);
      placeActors(hopY);
      if (!ctx) return;
      var dpr = Math.min(3, window.devicePixelRatio || 1);
      var pw = Math.max(1, Math.round(metrics.w * dpr));
      var ph = Math.max(1, Math.round(metrics.h * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(canvas.width / VW, 0, 0, canvas.height / VH, 0, 0);
      drawMagic(ctx, pose());
      if (S.yarnOn && yctx) {
        var yw = Math.max(1, Math.round(72 * dpr));
        if (yarnCanvas.width !== yw || yarnCanvas.height !== yw) {
          yarnCanvas.width = yw;
          yarnCanvas.height = yw;
        }
        drawYarnBall(yctx, Y.rot);
      }
    }

    function tick(dt) {
      S.clock += dt;
      S.squash *= Math.exp(-dt / 0.12);
      if (reduce) {
        S.showSay = !S.tucked && !S.held && !S.dismissed;
        S.face = 1;
        S.mode = "sit";
        S.yarnOn = false;
        return;
      }
      if (S.tucked) {
        S.showSay = false;
        S.yarnOn = false;
        S.face += (1 - S.face) * Math.min(1, dt * 8);
        S.mode = "sit";
        return;
      }
      if (scrollDY) {
        var dy = scrollDY;
        scrollDY = 0;
        if (!S.held) {
          S.scroll = Math.min(1.5, S.scroll + Math.min(0.75, Math.abs(dy) / 70));
          var want = dy > 0 ? 1 : -1;
          if (Math.abs(dy) > 22 && (S.mode === "walk" || S.mode === "trot") ) {
            S.mode = "hop";
            S.mt = 0;
            if (S.scroll > 0.35) S.dir = want;
          } else if (Math.abs(dy) > 48 && S.mode === "tease" && S.mt > 0.7) {
            finishTease();
            S.mode = "hop";
            S.mt = 0;
            S.dir = want;
          } else if (S.scroll > 0.4 && (S.mode === "walk" || S.mode === "trot" || S.mode === "hop")) {
            S.dir = want;
          }
        }
      }
      S.scroll *= Math.exp(-dt / 0.42);
      if (S.held) {
        S.showSay = false;
        S.yarnOn = false;
        S.hop = 0;
        S.face += (1 - S.face) * Math.min(1, dt * 7);
        return;
      }
      S.mt += dt;
      var faceTarget = S.dir;
      if (S.mode === "tease" || S.mode === "look" || S.mode === "yarn" || S.mode === "sit") faceTarget = 1;
      S.face += (faceTarget - S.face) * Math.min(1, dt * 7);
      var turning = Math.abs(S.face - S.dir) > 0.5 && (S.mode === "walk" || S.mode === "trot" || S.mode === "hop");
      var moving = (S.mode === "walk" || S.mode === "trot" || S.mode === "hop") && !turning;
      if (moving) {
        var sp = metrics.narrow ? 74 : 98;
        if (S.mode === "trot" || (S.mode === "walk" && S.scroll > 0.2)) sp = (metrics.narrow ? 150 : 188) + S.scroll * 90;
        if (S.mode === "hop") sp *= 0.8;
        S.x += S.dir * sp * dt;
        var maxX = lane();
        if (S.x <= 2) { S.x = 2; S.dir = 1; }
        else if (S.x >= maxX) { S.x = maxX; S.dir = -1; }
      }
      if (S.mode === "walk" || S.mode === "trot" || S.mode === "hop") {
        var rate = (S.mode === "trot" || S.mode === "hop" || S.scroll > 0.25) ? 12.2 : 7.5;
        S.phase += dt * rate;
      }
      if (S.mode === "walk" && S.scroll > 0.22) S.mode = "trot";
      if (S.mode === "trot" && S.scroll < 0.08) S.mode = "walk";

      if (S.mode === "hop") {
        var hp = S.mt / 0.6;
        S.hop = Math.sin(Math.min(1, Math.max(0, hp)) * 3.141593);
        if (hp >= 1) {
          S.hop = 0;
          S.squash = 1;
          S.mode = S.scroll > 0.18 ? "trot" : "walk";
          S.mt = 0;
        }
      } else if (S.mode === "tease") {
        var tapping = (S.mt > 1.0 && S.mt < 1.2) || (S.mt > 2.4 && S.mt < 2.6);
        if (tapping && !S.tapLatch) {
          S.tapLatch = 1;
          Y.vy = 150;
          Y.front = 0.55;
          Y.vx += (S.x + metrics.w * 0.5 - Y.x) * 2.4;
        }
        if (!tapping) S.tapLatch = 0;
        if (!tapping) Y.front += (0.26 - Y.front) * Math.min(1, dt * 2.4);
        stepYarn(dt, S.x + metrics.w * 0.18);
        if (S.mt > 4.65) finishTease();
      } else if (S.mode === "yarn") {
        var cyc = S.mt % 0.92;
        if (cyc < 0.07 && !S.batLatch) {
          S.batLatch = 1;
          Y.vx = S.batSide * (150 + Math.random() * 50);
          S.batSide = -S.batSide;
          Y.vy = 210;
          Y.front = 0.45;
        }
        if (cyc > 0.2) S.batLatch = 0;
        Y.front += (0.14 - Y.front) * Math.min(1, dt * 2);
        stepYarn(dt, S.x + metrics.w * 0.58);
        if (S.mt > 3.25) finishYarn();
      } else if (S.mode === "look") {
        if (S.mt > 1.9) finishLook();
      }

      if (S.mode === "walk" || S.mode === "trot") {
        S.teaseIn -= dt;
        var maxX2 = lane();
        var u = maxX2 > 8 ? S.x / maxX2 : 0.5;
        var spotOk = u > 0.22 && u < 0.8;
        if (S.teaseIn <= 0 && S.scroll < 0.4 && spotOk && (S.plan === "tease" || S.plan === "free")) {
          beginTease();
        } else if (S.teaseIn <= 0) S.teaseIn = 0.3;
      }
      if (S.mode === "walk" || S.mode === "trot") {
        S.nextAct -= dt;
        if (S.nextAct <= 0 && S.scroll < 0.35) {
          if (S.plan === "yarn") beginYarn();
          else if (S.plan === "look") beginLook();
          else {
            S.nextAct = 5.5 + Math.random() * 3.5;
            var roll = Math.random();
            if (roll < 0.38) beginYarn();
            else if (roll < 0.62) beginLook();
            else { S.mode = "hop"; S.mt = 0; }
          }
        }
      }
    }

    function loop(ts) {
      raf = 0;
      if (!S.alive || document.hidden) return;
      if (!last) last = ts;
      var dt = (ts - last) / 1000;
      last = ts;
      if (dt < 0) dt = 0;
      if (dt > 0.05) dt = 0.05;
      tick(dt);
      paint();
      raf = window.requestAnimationFrame(loop);
    }
    function startLoop() {
      if (raf || !S.alive || document.hidden) return;
      if (reduce || S.tucked) return;
      last = 0;
      raf = window.requestAnimationFrame(loop);
    }
    function stopLoop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }

    window.addEventListener("scroll", function () {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var dy = y - lastSY;
      lastSY = y;
      if (dy) scrollDY += dy;
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop();
      else if (!reduce && !S.tucked) startLoop();
      else paint();
    });
    if (fine) {
      launch.addEventListener("mouseenter", function () { S.warm = 1; });
      launch.addEventListener("mouseleave", function () { S.warm = 0; });
    }
    watchMotion(reduceQ, function () {
      reduce = prefersStill();
      if (reduce) {
        stopLoop();
        S.dismissed = false;
        applySize();
        paint();
      } else if (!S.tucked) startLoop();
    });

    applySize();
    if (reduce && !S.tucked) S.showSay = true;
    paint();
    startLoop();

    return {
      layout: function () { applySize(); paint(); },
      hold: function () {
        S.held = true;
        S.dismissed = true;
        S.showSay = false;
        S.yarnOn = false;
        if (S.mode === "tease" || S.mode === "hop") {
          S.mode = "walk";
          S.mt = 0;
          S.hop = 0;
          S.teaseIn = 8;
        }
        paint();
      },
      release: function () {
        S.held = false;
        if (!reduce && !S.tucked) {
          if (S.mode !== "yarn" && S.mode !== "look") S.mode = "walk";
          S.teaseIn = Math.max(S.teaseIn, 3.5);
          startLoop();
        } else paint();
      },
      toggleTuck: function () {
        S.tucked = !S.tucked;
        S.showSay = false;
        S.yarnOn = false;
        S.hop = 0;
        if (S.tucked) {
          stopLoop();
          S.mode = "sit";
          S.face = 1;
        } else {
          S.dir = -1;
          S.face = 1;
          S.mode = "walk";
          S.teaseIn = 2.4;
          S.plan = S.plan === "tease" ? "tease" : "free";
          if (!reduce) startLoop();
        }
        if (opts.onTuck) opts.onTuck(S.tucked);
        setTuckIcon();
        applySize();
        paint();
      }
    };
  }
  function boot() {
    if (!document.body || document.getElementById("s60-guide")) return;
    if (gameCanvas()) return;
    var bodyStyle = getComputedStyle(document.body);
    if (bodyStyle.touchAction === "none") return;
    if (!document.getElementById("s60-guide-css")) {
      var css = document.createElement("link");
      css.id = "s60-guide-css";
      css.rel = "stylesheet";
      css.href = "/assets/s60-guide.css?v=5";
      document.head.appendChild(css);
    }
    document.body.classList.add("s60g-pad");
    var actor = null;
    var root = null;
    function layout() {
      var bar = document.querySelector(".s60f");
      var barH = bar ? bar.offsetHeight : 0;
      var lift = barH > 0 ? barH + 8 : 14;
      var tucked = mem.tucked || !!(root && root.classList.contains("s60g-tucked"));
      var sz = magicSize(tucked);
      document.documentElement.style.setProperty("--s60g-lift", lift + "px");
      document.documentElement.style.setProperty("--s60g-cat", sz.h + "px");
      document.documentElement.style.setProperty("--s60g-pad", (lift + sz.h + 10) + "px");
      if (actor) actor.layout();
    }
    layout();
    window.addEventListener("load", layout);
    window.addEventListener("resize", layout);
    if (window.MutationObserver) new MutationObserver(layout).observe(document.body, { childList: true });
    var t = COPY[lang] || COPY.no;
    root = el("div", null);
    root.id = "s60-guide";
    root.lang = lang === "no" ? "nb" : lang;

    var panel = el("div", "s60g-panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "s60g-title");

    var head = el("div", "s60g-head");
    var mark = el("span", "s60g-mark");
    mark.appendChild(face());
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

    var say = el("button", "s60g-say", t.greeting);
    say.type = "button";
    say.hidden = true;

    var tuck = el("button", "s60g-tuck");
    tuck.type = "button";
    tuck.setAttribute("aria-label", mem.tucked ? t.roam : t.tuck);

    var yarnCanvas = document.createElement("canvas");
    yarnCanvas.setAttribute("aria-hidden", "true");
    var yarnWrap = el("div", "s60g-yarn");
    yarnWrap.hidden = true;
    yarnWrap.appendChild(yarnCanvas);

    var stage = el("div", "s60g-stage");
    stage.appendChild(launch);
    stage.appendChild(yarnWrap);
    stage.appendChild(say);
    stage.appendChild(tuck);

    if (mem.tucked) root.classList.add("s60g-tucked");
    root.appendChild(panel);
    root.appendChild(stage);
    document.body.appendChild(root);
    layout();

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
      if (actor) actor.hold();
      if (window.matchMedia && window.matchMedia("(min-width: 800px)").matches) {
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      }
    }

    function closePanel() {
      open = false;
      panel.hidden = true;
      launch.setAttribute("aria-expanded", "false");
      if (actor) actor.release();
      launch.focus();
    }

    actor = mountMagic(stage, launch, tuck, say, yarnWrap, yarnCanvas, {
      tucked: mem.tucked,
      tuckLabel: t.tuck,
      roamLabel: t.roam,
      onTuck: function (v) {
        mem.tucked = v;
        if (v) root.classList.add("s60g-tucked");
        else root.classList.remove("s60g-tucked");
        save();
        layout();
      }
    });

    launch.addEventListener("click", function () {
      if (open) closePanel();
      else openPanel();
    });
    say.addEventListener("click", function (e) {
      e.stopPropagation();
      openPanel();
    });
    tuck.addEventListener("click", function (e) {
      e.stopPropagation();
      if (actor) actor.toggleTuck();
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
