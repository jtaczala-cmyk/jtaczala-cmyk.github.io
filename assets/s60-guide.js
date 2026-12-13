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

  /* Official Cat Leap icon: brown tabby, green eyes, red polka-dot bow.
     The still image stays in the panel header, and on the launcher when
     motion is reduced or a canvas 2D context is unavailable. */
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

  /* Rounded rect that does not depend on ctx.roundRect (older Safari). */
  function fillRoundRect(c, x, y, w, h, r, fill, stroke) {
    var rad = r;
    if (rad < 0) rad = 0;
    var cap = Math.min(w, h) / 2;
    if (rad > cap) rad = cap;
    c.beginPath();
    if (typeof c.roundRect === "function") {
      c.roundRect(x, y, w, h, rad);
    } else {
      c.moveTo(x + rad, y);
      c.arcTo(x + w, y, x + w, y + h, rad);
      c.arcTo(x + w, y + h, x, y + h, rad);
      c.arcTo(x, y + h, x, y, rad);
      c.arcTo(x, y, x + w, y, rad);
      c.closePath();
    }
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = 1.45; c.strokeStyle = stroke; c.stroke(); }
  }

  function bump(p, rise, hold) {
    if (p <= 0 || p >= 1) return 0;
    if (p < rise) return Math.sin((p / rise) * 1.570796);
    if (p > 1 - hold) return Math.cos(((p - (1 - hold)) / hold) * 1.570796);
    return 1;
  }

  /* Two-eye blink once per 6.2s charm cycle. */
  function blinkAt(t) {
    var u = t % 6.2;
    var start = 1.08;
    var dur = 0.16;
    if (u < start || u > start + dur) return 0;
    var p = (u - start) / dur;
    if (p < 0.4) return Math.sin((p / 0.4) * 1.570796);
    return Math.cos(((p - 0.4) / 0.6) * 1.570796);
  }

  /* One charming wink later in the same cycle. */
  function cycleWink(t) {
    var u = t % 6.2;
    var start = 3.95;
    var dur = 0.62;
    if (u < start || u > start + dur) return 0;
    return bump((u - start) / dur, 0.26, 0.3);
  }

  function earTwitch(t) {
    var n = Math.floor(t / 6.2);
    var u = t % 6.2;
    var start = 2.32;
    var dur = 0.26;
    if (u < start || u > start + dur) return { side: 0, k: 0 };
    var p = (u - start) / dur;
    var k = Math.sin(p * 3.141593);
    k *= 0.72 + 0.28 * Math.sin(p * 6.283185);
    return { side: (n % 2 === 0) ? -1 : 1, k: k < 0 ? 0 : k };
  }

  function star4(c, x, y, r, color) {
    c.save();
    c.translate(x, y);
    c.fillStyle = color;
    c.beginPath();
    var i, a, b;
    for (i = 0; i < 4; i++) {
      a = (i / 4) * 6.283185 - 1.570796;
      b = a + 0.785398;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      c.lineTo(Math.cos(b) * r * 0.34, Math.sin(b) * r * 0.34);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawEar(c, side, twitch) {
    var baseX = 64 + side * 16;
    var baseY = 44;
    c.save();
    if (twitch.side === side && twitch.k) {
      c.translate(baseX, baseY);
      c.rotate(side * twitch.k * 0.18);
      c.translate(-baseX, -baseY);
    }
    c.beginPath();
    if (side < 0) {
      c.moveTo(35, 11);
      c.lineTo(29, 44);
      c.lineTo(58, 36);
    } else {
      c.moveTo(93, 11);
      c.lineTo(99, 44);
      c.lineTo(70, 36);
    }
    c.closePath();
    c.fillStyle = "#A3713E";
    c.fill();
    c.beginPath();
    if (side < 0) {
      c.moveTo(36, 20);
      c.lineTo(33, 40);
      c.lineTo(52, 34);
    } else {
      c.moveTo(92, 20);
      c.lineTo(95, 40);
      c.lineTo(76, 34);
    }
    c.closePath();
    c.fillStyle = "#F29DA8";
    c.fill();
    c.restore();
  }

  function drawEye(c, ex, ey, blink, wink, gx, gy) {
    var shut = blink;
    if (wink > 0) shut = Math.max(shut, Math.min(1, wink / 0.32));
    var sy = 1 - shut * 0.94;
    if (wink < 0.46 && sy > 0.16) {
      c.save();
      c.translate(ex, ey);
      c.scale(8.15, 8.9 * sy);
      var iris = c.createRadialGradient(-0.28, -0.32, 0.06, 0.05, 0.08, 1);
      iris.addColorStop(0, "#5DF25D");
      iris.addColorStop(0.5, "#00C417");
      iris.addColorStop(1, "#009412");
      c.fillStyle = iris;
      c.beginPath();
      c.arc(0, 0, 1, 0, 6.283185);
      c.fill();
      c.restore();

      c.save();
      c.translate(ex + gx, ey + gy * sy + 0.15 * sy);
      c.scale(3.25, 4.85 * sy);
      c.fillStyle = "#1A120C";
      c.beginPath();
      c.arc(0, 0, 1, 0, 6.283185);
      c.fill();
      c.restore();

      c.save();
      c.translate(ex, ey);
      c.scale(1, sy);
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(-1.85 + gx * 0.22, -3.45, 1.72, 0, 6.283185);
      c.fill();
      c.beginPath();
      c.arc(1.55 + gx * 0.12, -0.85, 0.68, 0, 6.283185);
      c.fill();
      c.restore();
    } else if (wink < 0.28 && blink > 0.62) {
      c.save();
      c.strokeStyle = "#4E2C1E";
      c.lineWidth = 1.55;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(ex - 7.1, ey + 0.3);
      c.quadraticCurveTo(ex, ey + 1.15, ex + 7.1, ey + 0.3);
      c.stroke();
      c.restore();
    }
    if (wink > 0.28) drawWinkArc(c, ex, ey, wink);
  }

  function drawWinkArc(c, ex, ey, wink) {
    var k = Math.min(1, (wink - 0.28) / 0.34);
    if (k <= 0) return;
    var flick = Math.sin(Math.min(1, k) * 3.141593);
    c.save();
    c.strokeStyle = "#4E2C1E";
    c.lineCap = "round";
    c.lineJoin = "round";
    c.globalAlpha = 0.4 + 0.6 * k;
    c.lineWidth = 1.9;
    c.beginPath();
    c.moveTo(ex - 7.3, ey + 1.35);
    c.quadraticCurveTo(ex - 0.2, ey + 1.35 - 7.6 * k, ex + 6.7, ey + 1.9);
    c.stroke();
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(ex - 7.1, ey + 0.35);
    c.quadraticCurveTo(ex - 10.6, ey - 1.2 - 3.2 * flick, ex - 7.5, ey - 4.8 * k - 1.1 * flick);
    c.stroke();
    c.restore();
  }

  function drawBow(c, t) {
    var red = "#D61F3C";
    var ink = "#780F1E";
    c.save();
    c.translate(64, 105.5);
    c.scale(1.12, 1.1);
    c.rotate(Math.sin(t * 3.15) * 0.055);
    c.translate(Math.sin(t * 2.05) * 0.7, Math.sin(t * 2.6) * 0.35);
    var d, q, dots, i;
    for (d = -1; d <= 1; d += 2) {
      c.beginPath();
      c.moveTo(d * 3.4, -2.2);
      c.quadraticCurveTo(d * 16, -17.2, d * 27.2, -8.2);
      c.quadraticCurveTo(d * 31.4, 0.2, d * 27.2, 8.6);
      c.quadraticCurveTo(d * 16.4, 16.4, d * 3.4, 2.4);
      c.closePath();
      c.fillStyle = red;
      c.fill();
      c.lineWidth = 1.45;
      c.strokeStyle = ink;
      c.lineJoin = "round";
      c.stroke();
      c.save();
      c.clip();
      c.fillStyle = "rgba(255,255,255,0.16)";
      c.beginPath();
      c.save();
      c.translate(d * 15, -6.2);
      c.rotate(d * 0.35);
      c.scale(8.2, 2.5);
      c.arc(0, 0, 1, 0, 6.283185);
      c.fill();
      c.restore();
      c.fillStyle = "#FFFFFF";
      dots = [[9.2, -4.2], [17.4, -1.1], [13.2, 4.6], [22.2, 5.4], [7.4, 2.2], [21.6, -6.6]];
      for (i = 0; i < dots.length; i++) {
        q = dots[i];
        c.beginPath();
        c.arc(d * q[0], q[1], 1.85, 0, 6.283185);
        c.fill();
      }
      c.restore();
    }
    fillRoundRect(c, -4.6, -6.6, 9.2, 13.2, 2.6, red, ink);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(-1.15, -1.5, 1.25, 0, 6.283185);
    c.fill();
    c.restore();
  }

  function drawSparkles(c, t, amount) {
    if (amount < 0.04) return;
    var spots = [[24, 26, 2.15], [102, 22, 1.75], [16, 58, 1.55], [112, 52, 1.9], [34, 16, 1.35], [108, 86, 1.45]];
    var i, s, tw, a;
    for (i = 0; i < spots.length; i++) {
      s = spots[i];
      tw = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * 6.2 + i * 1.35));
      a = tw * amount;
      star4(c, s[0] + Math.sin(t * 1.35 + i) * 1.15, s[1] + Math.cos(t * 1.05 + i) * 0.9, s[2] * (0.72 + 0.32 * tw), "rgba(255,214,96," + a.toFixed(3) + ")");
    }
  }

  /* Faithful Cat Leap face, drawn in a 128-unit circle. */
  function drawMagicBadge(c, t, wink, warm) {
    var bob = Math.sin(t * 6.283185 / 2.75) * 2.45;
    var tilt = Math.sin(t * 6.283185 / 4.7) * 0.05;
    var twitch = earTwitch(t);
    var blink = blinkAt(t);
    var breath = 0.5 + 0.5 * Math.sin(t * 6.283185 / 2.75);
    var blush = 0.65 + breath * 0.16;
    if (wink > 0.05 || warm) blush = Math.min(0.9, blush + 0.14 * Math.max(wink, warm ? 0.75 : 0));
    if (blush < 0.65) blush = 0.65;
    if (blush > 0.9) blush = 0.9;
    var wide = 1 + 0.2 * Math.max(wink, warm ? 0.8 : 0);
    var flex = Math.sin(t * 2.2) * 1.35;
    var flex2 = Math.sin(t * 2.2 + 0.9) * 1.05;
    var gx = Math.sin(t * 0.86) * 1.02 + Math.sin(t * 0.31) * 0.28;
    var gy = Math.cos(t * 0.58) * 0.42;
    if (wink > 0.2) { gx -= 0.55 * wink; gy -= 0.12 * wink; }
    var rim = 0.26 + 0.1 * Math.sin(t * 2.05) + (warm ? 0.16 : 0) + wink * 0.12;

    c.save();
    c.beginPath();
    c.arc(64, 64, 64, 0, 6.283185);
    c.clip();

    var sky = c.createRadialGradient(64, 6, 4, 64, 40, 102);
    sky.addColorStop(0, "#4CB5FF");
    sky.addColorStop(0.3, "#CBE7E8");
    sky.addColorStop(0.58, "#FFE0A3");
    sky.addColorStop(1, "#F79B5C");
    c.fillStyle = sky;
    c.fillRect(0, 0, 128, 128);

    c.save();
    c.translate(64, 70 + bob);
    c.rotate(tilt);
    c.translate(-64, -70);

    drawEar(c, -1, twitch);
    drawEar(c, 1, twitch);

    c.save();
    c.translate(64, 63);
    c.scale(39, 36.5);
    c.fillStyle = "#A3713E";
    c.beginPath();
    c.arc(0, 0, 1, 0, 6.283185);
    c.fill();
    c.restore();

    c.save();
    c.strokeStyle = "#5A3214";
    c.lineCap = "round";
    c.lineWidth = 3.15;
    c.beginPath(); c.moveTo(54, 38); c.lineTo(59, 48); c.stroke();
    c.beginPath(); c.moveTo(64, 34); c.lineTo(64, 48); c.stroke();
    c.beginPath(); c.moveTo(74, 38); c.lineTo(69, 48); c.stroke();
    c.lineWidth = 2.35;
    c.beginPath(); c.moveTo(27, 62); c.lineTo(38, 60.5); c.stroke();
    c.beginPath(); c.moveTo(26, 69); c.lineTo(38, 68); c.stroke();
    c.beginPath(); c.moveTo(101, 62); c.lineTo(90, 60.5); c.stroke();
    c.beginPath(); c.moveTo(102, 69); c.lineTo(90, 68); c.stroke();
    c.restore();

    c.save();
    c.translate(64, 81.5);
    c.scale(25.5, 15);
    c.fillStyle = "#E8CFA6";
    c.beginPath();
    c.arc(0, 0, 1, 0, 6.283185);
    c.fill();
    c.restore();

    c.fillStyle = "rgba(223,118,102," + blush.toFixed(3) + ")";
    c.beginPath(); c.save(); c.translate(38, 78); c.scale(9.2, 7.4); c.arc(0, 0, 1, 0, 6.283185); c.fill(); c.restore();
    c.beginPath(); c.save(); c.translate(90, 78); c.scale(9.2, 7.4); c.arc(0, 0, 1, 0, 6.283185); c.fill(); c.restore();

    drawEye(c, 47.6, 58.2, blink, wink, gx, gy);
    drawEye(c, 80.4, 58.2, blink, 0, gx, gy);

    c.beginPath();
    c.moveTo(59.2, 74.6);
    c.lineTo(68.8, 74.6);
    c.lineTo(64, 81.4);
    c.closePath();
    c.fillStyle = "#EC7496";
    c.fill();

    c.save();
    c.strokeStyle = "#4E2C1E";
    c.lineCap = "round";
    c.lineWidth = 1.25;
    c.beginPath();
    c.moveTo(64, 81.3);
    c.lineTo(64, 85.2);
    c.stroke();
    c.lineWidth = 2.55;
    c.beginPath();
    c.moveTo(64 - 11 * wide, 85.6);
    c.quadraticCurveTo(64, 85.6 + 8 * wide, 64 + 11 * wide, 85.6);
    c.stroke();
    c.restore();

    c.save();
    c.strokeStyle = "rgba(255,255,255,0.95)";
    c.lineCap = "round";
    c.lineWidth = 1.2;
    var whisk = [
      [-12, -1.2, -38, -7.2 + flex],
      [-13, 1.8, -40, 1.1 + flex2 * 0.35],
      [-12, 4.6, -36, 7.6 - flex],
      [12, -1.2, 38, -7.2 + flex2],
      [13, 1.8, 40, 1.1 - flex * 0.35],
      [12, 4.6, 36, 7.6 + flex]
    ];
    var i, w;
    for (i = 0; i < whisk.length; i++) {
      w = whisk[i];
      c.beginPath();
      c.moveTo(64 + w[0], 81 + w[1]);
      c.quadraticCurveTo(64 + (w[0] + w[2]) * 0.5, 81 + (w[1] + w[3]) * 0.45, 64 + w[2], 81 + w[3]);
      c.stroke();
    }
    c.restore();

    drawBow(c, t);
    c.restore();

    drawSparkles(c, t, Math.max(wink, warm ? 1 : 0));

    c.save();
    c.strokeStyle = "rgba(255,214,120," + Math.min(0.55, rim).toFixed(3) + ")";
    c.lineWidth = 2.1;
    c.beginPath();
    c.arc(64, 64, 61.4, 0, 6.283185);
    c.stroke();
    c.restore();
    c.restore();
  }

  function mountLauncherFace(launch) {
    var reduceQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (prefersStill()) {
      launch.appendChild(face());
      watchMotion(reduceQ, function () {
        if (reduceQ.matches || launch.querySelector("canvas")) return;
        var img = launch.querySelector("img");
        if (img) img.parentNode.removeChild(img);
        mountLauncherFace(launch);
      });
      return;
    }

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "s60g-face";
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      launch.appendChild(face());
      return;
    }
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    launch.appendChild(canvas);

    var cssSize = 64;
    var hovered = false;
    var focused = false;
    var winkKick = 0;
    var clock = 0;
    var last = 0;
    var raf = 0;
    var alive = true;
    var fineHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function measure() {
      var w = launch.getBoundingClientRect().width;
      if (w > 8) cssSize = w;
    }
    measure();

    function paint(now) {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var px = Math.max(1, Math.round(cssSize * dpr));
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      var scale = px / 128;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 128, 128);
      if (winkKick < 0) winkKick = now;
      var clickW = 0;
      if (winkKick > 0) {
        var p = (now - winkKick) / 680;
        if (p >= 0 && p <= 1) clickW = bump(p, 0.24, 0.32);
      }
      var warm = hovered || focused;
      drawMagicBadge(ctx, clock, Math.max(cycleWink(clock), clickW), warm);
    }

    function loop(ts) {
      raf = 0;
      if (!alive || document.hidden) return;
      if (!last) last = ts;
      var dt = (ts - last) / 1000;
      last = ts;
      if (dt < 0) dt = 0;
      if (dt > 0.05) dt = 0.05;
      clock += dt;
      paint(ts);
      raf = window.requestAnimationFrame(loop);
    }
    function startLoop() {
      if (raf || !alive || document.hidden) return;
      last = 0;
      raf = window.requestAnimationFrame(loop);
    }
    function stopLoop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }

    if (fineHover) {
      launch.addEventListener("mouseenter", function () { hovered = true; });
      launch.addEventListener("mouseleave", function () { hovered = false; });
    }
    launch.addEventListener("focus", function () { focused = true; });
    launch.addEventListener("blur", function () { focused = false; });
    launch.addEventListener("click", function () { winkKick = -1; });
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop();
      else startLoop();
    });
    watchMotion(reduceQ, function () {
      if (!reduceQ.matches) return;
      alive = false;
      stopLoop();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (!launch.querySelector("img")) launch.appendChild(face());
    });
    if (document.hidden) return;
    startLoop();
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
      css.href = "/assets/s60-guide.css?v=4";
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
    mountLauncherFace(launch);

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
