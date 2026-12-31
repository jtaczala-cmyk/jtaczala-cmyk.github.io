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
    ["nostekurv", "relax,funny,puzzle", "Nøstekurv|Kitty Yarn|Motki kotki", "/nostekurv/|/nostekurv/en/|/nostekurv/pl/", "/nostekurv/card.jpg?v=6", "Slipp nøster i mormors kurv – to like blir til én større.|Drop yarn into grandma's basket – two of a kind merge into one.|Wrzucaj kłębki do koszyka babci – dwa takie same łączą się w jeden.", "yarn,motki,nøster"],
    ["kakeboksen", "relax,funny,puzzle", "Kakeboksen|Cookie Tin|Babcina puszka ciastek", "/kakeboksen/|/kakeboksen/en/|/kakeboksen/pl/", "/kakeboksen/card.jpg?v=6", "Trykk på like ting som ligger inntil hverandre, helt til det blir kake.|Tap matching neighbours until sugar and eggs turn into cake.|Dotykaj sąsiadujących takich samych rzeczy, aż powstanie ciasto.", "cookie,kake,ciastek"],
    ["mormors-hage", "relax,puzzle", "Mormors hage|Grandma's Garden|Ogródek babci", "/mormors-hage/|/mormors-hage/en/|/mormors-hage/pl/", "/mormors-hage/card.jpg?v=6", "Dra en plante over en lik plante, så vokser den – rolig tempo.|Drag a plant onto its match and watch it grow. No clock.|Przeciągnij roślinę na taką samą, a urośnie. Bez pośpiechu.", "garden,hage,ogródek"],
    ["syltetoyhylla", "relax,puzzle", "Syltetøyhylla|Jam Shelf|Babcine przetwory", "/syltetoyhylla/|/syltetoyhylla/en/|/syltetoyhylla/pl/", "/syltetoyhylla/card.jpg?v=6", "Sorter syltetøyglassene slik at hvert glass bare har én frukt.|Sort the jam jars until each glass holds one kind of fruit.|Ułóż słoiki tak, by w każdym był tylko jeden rodzaj owoców.", "jam,syltetøy,przetwor"],
    ["sokkeskuffen", "funny,puzzle,quick", "Sokkeskuffen|Sock Drawer|Skarpetkowa szuflada", "/sokkeskuffen/|/sokkeskuffen/en/|/sokkeskuffen/pl/", "/sokkeskuffen/card.jpg?v=6", "Magic har spredd sokkene. Finn parene før tiden renner ut.|Magic scattered the socks. Match the pairs before time runs out.|Magic porozrzucał skarpetki. Dobierz pary, zanim minie czas.", "sock,sokker,skarpet"],
    ["pepperkaketarn", "funny,relax,quick", "Pepperkaketårn|Gingerbread Tower|Babcine pierniki", "/pepperkaketarn/|/pepperkaketarn/en/|/pepperkaketarn/pl/", "/pepperkaketarn/card.jpg?v=6", "Slipp pepperkakene og bygg et vaklende tårn. Midt i blinken gir glasur.|Drop gingerbread biscuits and stack a wobbly tower.|Upuszczaj pierniki i buduj chybotliwą wieżę.", "gingerbread,piernik,pepperkake"],
    ["aximore", "puzzle", "Aximore|Aximore|Aximore", "/aximore/|/aximore/en/|/aximore/pl/", "/aximore/card.jpg?v=5", "Axi sklir til veggen. Planlegg veien til portalen.|Axi slides until a wall stops them. Plan the path to the portal.|Axi sunie aż do ściany. Zaplanuj drogę do portalu.", "axi"],
    ["stjernestorm", "quick", "Stjernestorm|Star Storm|Gwiezdna burza", "/stjernestorm/|/stjernestorm/en/|/stjernestorm/pl/", "/stjernestorm/card.jpg?v=5", "Skipet skyter selv – du bare dukker unna. Korte, kvikke runder.|The ship fires on its own – you just dodge. Short, quick rounds.|Statek strzela sam – ty tylko unikasz. Krótkie, szybkie rundy.", "star storm,gwiezdna,stjerne"],
    ["aspheris", "quick", "Aspheris|Aspheris|Aspheris", "/aspheris/|/aspheris/en/|/aspheris/pl/", "/aspheris/card.jpg?v=5", "Styr en glødende energikule gjennom kosmos.|Steer a glowing energy orb through the cosmos.|Prowadź świecącą kulę energii przez kosmos.", "orb,kosmos,cosmos"],
    ["lavakule", "quick", "Lavakule|Lava Marble|Lawowa kulka", "/lavakule/|/lavakule/en/|/lavakule/pl/", "/lavakule/card.jpg?v=5", "Rull glasskulen over lavaen – og ikke stopp.|Roll the glass marble over the lava – and don't stop.|Tocz szklaną kulkę nad lawą – i nie stawaj.", "lava,marble,kulka"],
    ["redning", "quick", "Redning|Sky Rescue|Redning", "/redning/|/redning/en/|/redning/pl/", "/assets/games/redning-card.webp?v=5", "Skyt griperne, fang menneskene i lufta og sett dem trygt ned.|Shoot the grabbers, catch people mid-air and set them down.|Zestrzel chwytacze, łap ludzi w locie i odstawiaj ich bezpiecznie.", "sky rescue,rescue"],
    ["ufobang", "quick", "Ufobang|Ufobang|Ufobang", "/ufobang/|/ufobang/en/|/ufobang/pl/", "/assets/games/ufobang-card.webp?v=5", "Én laserkanon, mange romvesener, korte runder.|One laser cannon, a crowd of aliens, short rounds.|Jedno działo laserowe, chmara kosmitów, krótkie rundy.", "ufo"],
    ["logikk", "puzzle,relax", "Ren logikk|Pure Logic|Czysta logika", "/logikk/|/logikk/en/|/logikk/pl/", "/assets/games/logikk-card.webp?v=5", "Fyll inn 1–9 uten gjentak i rad, kolonne eller boks.|Fill in 1–9 with no repeat in a row, column or box.|Wpisz cyfry 1–9 bez powtórzeń w rzędzie, kolumnie i kwadracie.", "sudoku,pure logic,logikk"],
    ["echo", "puzzle,quick", "Echo|Echo|Echo", "/echo/|/echo/en/|/echo/pl/", "/echo/card.jpg?v=5", "Gjett dagens rekke av fem farger på seks forsøk.|Guess today's row of five colours in six tries.|Odgadnij dzisiejszy rząd pięciu kolorów w sześciu próbach.", "echo,farger,colours,kolory,sekvens"],
    ["rebus", "puzzle,quick", "Gjett rebusen|Guess the Rebus|Odgadnij rebus", "/rebus/|/rebus/en/|/rebus/pl/", "/rebus/card.jpg?v=5", "Et bilde og noen bokstaver blir til et ord.|A picture and a few letters turn into a word.|Obrazek i kilka liter składają się w słowo.", "rebus,rebusen"],
    ["tall", "puzzle,quick", "Dagens tall|Number of the Day|Liczba dnia", "/tall/|/tall/en/|/tall/pl/", "/tall/card.jpg?v=5", "Finn tallet som mangler, og lag et sant regnestykke.|Find the missing number, then make a true equation.|Znajdź brakującą liczbę, a potem ułóż prawdziwe równanie.", "tall,liczba,number"],
    ["perlestien", "puzzle,relax", "Perlestien|Pearl Path|Perłowa ścieżka", "/perlestien/|/perlestien/en/|/perlestien/pl/", "/perlestien/card.jpg?v=1", "Trekk én sti gjennom alle rutene, med perlene i rekkefølge.|Draw one path through every square, pearls in order.|Poprowadź jedną ścieżkę przez wszystkie pola, z perłami po kolei.", "perle,pearl,ścieżka,sti"],
    ["trening", "puzzle,quick", "Morgentrening for hodet|Morning Brain Warm-up|Poranny trening mózgu", "/trening/|/trening/en/|/trening/pl/", "/trening/card.jpg?v=5", "Fire små oppgaver på rad, til en god start på dagen.|Four small puzzles in a row, a gentle start to the day.|Cztery małe zadania z rzędu, na dobry początek dnia.", "trening,morning,poranny,sett"],
    ["hefau", "relax,puzzle", "Hefau|Hefau|Hefau", "/hefau/|/hefau/en/|/hefau/pl/", "/assets/games/hefau-card.webp?v=5", "Før tre løver langs den kveilede gullkobraen.|Race three lions along the coiled golden cobra.|Poprowadź trzy lwy po zwiniętej złotej kobrze.", "cobra,kobra,brettspill"],
    ["robaki", "quick", "Sneaky Bugs|Sneaky Bugs|Sneaky Bugs", "/robaki/no/|/robaki/en/|/robaki/", "/assets/games/robaki-card.webp?v=5", "Kjør lastebilen og knus de svarte krypene. 60 sekunder.|Drive the truck and squash the black bugs. 60 seconds.|Jedź ciężarówką i rozgniataj czarne robaki. 60 sekund.", "bugs,robaki,sneaky,kryp"],
    ["kometknus", "quick,funny", "Kometknus|Comet Crusher|Kometknus", "/kometknus/|/kometknus/en/|/kometknus/pl/", "/kometknus/card.jpg?v=6", "Magic flyr stjerneskip og knuser kometer. 60 sekunder.|Magic flies a starship and crushes comets. 60 seconds.|Magic leci statkiem i rozbija komety. 60 sekund.", "comet,komet,crusher"],
    ["kattesprang", "quick,funny", "Kattesprang|Cat Leap|Koci Skok", "/kattesprang/|/kattesprang/en/|/kattesprang/pl/", "/kattesprang/card.jpg?v=5", "Hopp med Magic over tak, balkonger og klessnorer.|Leap with Magic across rooftops, balconies and clotheslines.|Skacz z Magicem po dachach, balkonach i sznurach.", "cat leap,koci skok"],
    ["midnight-whispers-ar", "", "Midnight Whispers AR|Midnight Whispers AR|Midnight Whispers AR", "/midnight-whispers-ar/|/midnight-whispers-ar/en/|/midnight-whispers-ar/pl/", "/midnight-whispers-ar/card.jpg?v=5", "Se deg rundt med kameraet og jag bort hviskerne. 13+.|Look around through the camera and chase off the whispers. 13+.|Rozejrzyj się kamerą i odgoń szepty. 13+.", "midnight,whispers,skummel,strasz"],
    ["julegaver", "funny,quick", "Pakkeflyet|Parcel Drop|Lot z paczkami", "/julegaver/|/julegaver/en/|/julegaver/pl/", "/julegaver/card.jpg?v=6", "Fly med Magic og slipp pakkene ned i pipene.|Fly with Magic and drop the parcels down the chimneys.|Leć z Magikiem i wrzucaj paczki do kominów.", "pakke,parcel,paczka,magic,luftskip"],
    ["sjakk", "relax,puzzle", "Rampesjakk|Mischief Chess|Psotne Szachy", "/sjakk/|/sjakk/en/|/sjakk/pl/", "/sjakk/card.jpg?v=5", "Sjakk med figurene fra stop60.no. Mot maskinen eller to på én telefon.|Chess with the stop60.no pieces. Versus the computer, or two on one phone.|Szachy figurami ze stop60.no. Z komputerem albo we dwoje na jednym telefonie.", "chess,sjakk,szachy"],
    ["musepote", "quick,funny", "Musepote|Mouse Paws|Mysie Łapki", "/musepote/|/musepote/en/|/musepote/pl/", "/musepote/card.jpg?v=5", "Hjelp Magic å fange mus på 60 sekunder.|Help Magic catch the mice in 60 seconds.|Pomóż Magicowi łapać myszy w 60 sekund.", "mouse,mysie,łapki,lapki"],
    ["dziki-w-warszawie", "quick", "Odyniec atakuje|Odyniec atakuje|Odyniec atakuje", "/dziki-w-warszawie/|/dziki-w-warszawie/|/dziki-w-warszawie/", "/dziki-w-warszawie/card.jpg?v=5", "Odyniec atakuje er bare på polsk.|Odyniec atakuje is in Polish only.|Uciekaj przed szarżującym odyńcem i watahą dzików w Warszawie. Za darmo, bez rejestracji, w przeglądarce.", "odyniec,odyńc,dziki,dzików,dzikow,dzikami,dzik"]
  ];
  /* Polish-only games are offered only on Polish pages. */
  var PL_ONLY = { "dziki-w-warszawie": true };
  /* Restore Pakkeflyet: set julegaver to false in /assets/s60-seasonal.js. */
  function hiddenGame(slug) {
    var map = window.S60_HIDDEN_GAMES;
    if (!map) return slug === "julegaver";
    return !!map[slug];
  }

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
      placeholder: "Skriv til Magic…", send: "Send", play: "Start",
      greeting: "Hei, jeg er Magic! Mjau!",
      next: "Lyst til å prøve et til sammen med meg? I morgen venter et nytt brett.",
      install: "Hvis du vil, kan jeg bo på hjemskjermen din. Helt valgfritt.",
      tuck: "Gjør Magic mindre", roam: "La Magic gå",
      hint: "Dra Magic ut av skjermen for å skjule ham",
      thinking: "Magic tenker…",
      boundary: "Jeg er bare en kort spillpause for moro skyld. Dette er ikke medisinsk eller psykologisk hjelp.",
      chips: [["quick", "60 sek pause"], ["relax", "Slappe av"], ["funny", "Noe gøy"], ["puzzle", "Rask gåte"]],
      quick: "Ett minutt er nok. {title} er kort og kvikk. {blurb}",
      relax: "Da senker vi skuldrene. {title} er en rolig liten pause. {blurb}",
      funny: "Her er noe å smile av: {title}. {blurb}",
      puzzle: "En liten gåte passer nå. Prøv {title}. {blurb}",
      any: "Denne føles fin akkurat nå: {title}. {blurb}"
    },
    en: {
      launch: "Magic, find a game", close: "Close",
      disclaimer: "A game break, not medical or psychological advice.",
      placeholder: "Message Magic…", send: "Send", play: "Start",
      greeting: "Hi, I'm Magic! Meow!",
      next: "Want to try another one with me? There's a fresh one tomorrow.",
      install: "If you'd like, I can sit on your home screen. Only if you want.",
      tuck: "Tuck Magic aside", roam: "Let Magic roam",
      hint: "Drag Magic off the screen to hide him",
      thinking: "Magic is thinking…",
      boundary: "I'm only a short-break game companion, here for fun. This isn't medical or psychological advice.",
      chips: [["quick", "60s break"], ["relax", "Relax"], ["funny", "Something funny"], ["puzzle", "Quick puzzle"]],
      quick: "A minute is plenty. {title} is short and quick. {blurb}",
      relax: "Let's drop our shoulders. {title} is a calm little break. {blurb}",
      funny: "Here's something to smile at: {title}. {blurb}",
      puzzle: "A small puzzle fits right now. Try {title}. {blurb}",
      any: "This one feels nice right now: {title}. {blurb}"
    },
    pl: {
      launch: "Magic, znajdź grę", close: "Zamknij",
      disclaimer: "Przerwa na grę, nie porada medyczna ani psychologiczna.",
      placeholder: "Napisz do Magica…", send: "Wyślij", play: "Start",
      greeting: "Cześć, jestem Magic! Miau!",
      next: "Chcesz spróbować jeszcze jednej, razem ze mną? Jutro będzie nowa.",
      install: "Jeśli chcesz, mogę zamieszkać na ekranie głównym. Tylko gdy masz ochotę.",
      tuck: "Schowaj Magica", roam: "Niech Magic spaceruje",
      hint: "Przeciągnij Magica poza ekran, aby go ukryć",
      thinking: "Magic myśli…",
      boundary: "Jestem tylko towarzyszem krótkiej przerwy na grę, dla zabawy. To nie jest pomoc medyczna ani psychologiczna.",
      chips: [["quick", "Przerwa 60 s"], ["relax", "Relaks"], ["funny", "Coś śmiesznego"], ["puzzle", "Szybka zagadka"]],
      quick: "Minuta wystarczy. {title} — krótko i żwawo. {blurb}",
      relax: "Opuszczamy ramiona. {title} to spokojna mała przerwa. {blurb}",
      funny: "Mam coś do uśmiechu: {title}. {blurb}",
      puzzle: "Mała zagadka pasuje teraz. Spróbuj: {title}. {blurb}",
      any: "Ta pasuje teraz: {title}. {blurb}"
    }
  };

  var CRISIS = /suicid|selvmord|selvskad|samob[oó]j|kill myself|want to die|end my life|hurt myself|self-harm|chc[eę] umrze|nie chc[eę] [zż]y[cć]|zabi[cć] si[eę]|vil d[øo]\b|orke[rt] ikke|panic attack|atak paniki|panikkanfall|depresj|depress|anxiety|\bangst\b|psycholog|psykolog|terapi|\btherapy\b|medical advice|medisinsk|lekarsk|kryzys|\bcrisis\b/i;

  function availableHere(g) {
    if (hiddenGame(g.slug)) return false;
    return !PL_ONLY[g.slug] || lang === "pl";
  }

  /* One public game per Europe/Oslo day. Same date, same game, for every visitor.
     The next slug is used when today's game is not available here, or the visitor is already on it. */
  var FEATURED_SLUGS = [
    "nostekurv", "echo", "pepperkaketarn", "kakeboksen", "mormors-hage",
    "syltetoyhylla", "sokkeskuffen", "lavakule", "musepote", "kometknus",
    "stjernestorm", "kattesprang", "julegaver", "rebus", "tall", "perlestien", "sjakk",
    "dziki-w-warszawie", "aspheris", "aximore"
  ];

  function bannedName(g) {
    var blob = (g.slug + " " + g.title.no + " " + g.title.en + " " + g.title.pl).toLowerCase();
    return /strøm|\bstrom\b|prąd|\bprad\b|\bpower\b|eddie|angielski elektryk/.test(blob);
  }

  function allFeatured() {
    var list = [];
    for (var i = 0; i < FEATURED_SLUGS.length; i++) {
      var g = null;
      for (var j = 0; j < GAMES.length; j++) {
        if (GAMES[j].slug === FEATURED_SLUGS[i]) g = GAMES[j];
      }
      if (g && !bannedName(g)) list.push(g);
    }
    return list;
  }

  function pagePath(path) {
    var p = path == null ? location.pathname : String(path);
    p = p.replace(/\/index\.html$/, "");
    if (!p || p.charAt(0) !== "/") p = "/" + (p || "");
    if (p.charAt(p.length - 1) !== "/") p += "/";
    return p;
  }

  function onThisGame(g, path) {
    var here = pagePath(path);
    var keys = ["no", "en", "pl"];
    for (var i = 0; i < keys.length; i++) {
      var gp = g.path[keys[i]];
      if (!gp) continue;
      if (gp.charAt(gp.length - 1) !== "/") gp += "/";
      if (here === gp || here.indexOf(gp) === 0) return true;
    }
    return false;
  }

  function dayIndex(iso, n) {
    var h = 2166136261;
    var s = String(iso || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % n;
  }

  function osloDay(now) {
    if (!now) {
      try {
        var q = /(?:\?|&)magicdate=(\d{4}-\d{2}-\d{2})(?:&|$)/.exec(location.search || "");
        if (q) return q[1];
      } catch (e) {}
    }
    var d = now || new Date();
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Europe/Oslo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).formatToParts(d);
      var y = "", m = "", day = "";
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === "year") y = parts[i].value;
        if (parts[i].type === "month") m = parts[i].value;
        if (parts[i].type === "day") day = parts[i].value;
      }
      if (y && m && day) return y + "-" + m + "-" + day;
    } catch (e2) {}
    return d.toISOString().slice(0, 10);
  }

  function featuredGame(iso, path) {
    var list = allFeatured();
    if (!list.length) return null;
    var start = dayIndex(iso, list.length);
    var n, g;
    for (n = 0; n < list.length; n++) {
      g = list[(start + n) % list.length];
      if (!availableHere(g)) continue;
      if (onThisGame(g, path)) continue;
      return g;
    }
    for (n = 0; n < list.length; n++) {
      g = list[(start + n) % list.length];
      if (availableHere(g)) return g;
    }
    return null;
  }

  function inviteLine(game) {
    var name = game.title[lang];
    if (lang === "pl") return "Moja rekomendacja na dziś to " + name + ". Miau!";
    if (lang === "en") return "My pick for today is " + name + ". Meow!";
    return "Min anbefaling i dag er " + name + ". Mjau!";
  }

  function bySlug(slug) {
    for (var i = 0; i < GAMES.length; i++) if (GAMES[i].slug === slug && availableHere(GAMES[i])) return GAMES[i];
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
    tucked: false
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
      if (!availableHere(g)) continue;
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
    var pool = GAMES.filter(function (g) { return availableHere(g) && g.moods.length && (!mood || g.moods.indexOf(mood) >= 0); });
    if (!pool.length) pool = GAMES.filter(function (g) { return availableHere(g) && g.moods.length; });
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
    if (/strøm|\bstrom\b|\bpower\b|prąd|\bprad\b|angielski elektryk|\bdefender\b|space invaders|\bkling\b|\bjacek\b|taczala|\bai\b|language model|chatgpt|openai/i.test(text)) return false;
    /* Odyniec atakuje is Polish-only: allowed on Polish pages, hidden elsewhere. */
    if (lang !== "pl" && /dzik|odyniec|odyńc/i.test(text)) return false;
    return true;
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

  /* Approved frames in assets/magic/. Same 512 box and foot line (y = 476) in every file. */
  var WALK_COUNT = 17;
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  var MAGIC_NAMES = [];
  for (var wi = 1; wi <= WALK_COUNT; wi++) MAGIC_NAMES.push("walk_" + pad2(wi));
  for (var bi = 1; bi <= WALK_COUNT; bi++) MAGIC_NAMES.push("blink_" + pad2(bi));
  MAGIC_NAMES.push("leap_01", "leap_02", "greet_01", "greet_02", "yarn_01");

  /* Walk drawings are a little smaller than greet, leap and yarn, and the body
     sits slightly right of centre. Scale about the shared foot line and nudge
     left so he stays the same size and baseline when the pose changes.
     Ear-to-paw is about 348px here versus 373px on the other poses; body centre 288 → 262. */
  var WALK_FIT = 1.072;
  var WALK_ORIGIN = "56.25% 92.97%";
  /* Body centre of each walk frame, so a small nudge can hold him on one anchor. */
  var WALK_BODY = [300, 289, 287, 289, 288, 286, 285, 289, 289, 280, 281, 286, 288, 288, 286, 286, 291];
  function walkNudge(name) {
    var key = name.indexOf("blink_") === 0 ? ("walk_" + name.slice(6)) : name;
    var n = parseInt(key.slice(5), 10) - 1;
    var body = WALK_BODY[n];
    if (!body) body = 288;
    return -5.08 + (288 - body) / 512 * 100;
  }

  var MAGIC_ASSET_V = "3";
  function magicFrame(name, ext) {
    return "/assets/magic/magic_" + name + "." + ext + "?v=" + MAGIC_ASSET_V;
  }

  function spriteSrcOk(src) {
    src = String(src || "");
    return src.indexOf("/assets/magic/magic_") >= 0 && src.indexOf("magic-avatar") < 0;
  }

  var magicImgs = {};
  var walkReady = false;
  var onMagicFrame = null;

  function anyWalkFrame() {
    var n, name;
    for (n = 1; n <= WALK_COUNT; n++) {
      name = "walk_" + pad2(n);
      if (magicImgs[name] && spriteSrcOk(magicImgs[name].src)) return name;
    }
    return "";
  }

  function noteMagic(name, im) {
    if (!im || !spriteSrcOk(im.src) || !(im.naturalWidth > 0)) return;
    if (magicImgs[name] && spriteSrcOk(magicImgs[name].src)) return;
    magicImgs[name] = im;
    /* One decoded walk pose is enough to show and move him; later frames fill in. */
    if (anyWalkFrame()) walkReady = true;
    if (onMagicFrame) onMagicFrame();
  }

  function preloadMagic() {
    var queue = MAGIC_NAMES.slice();
    queue.sort(function (a, b) {
      var aw = a.indexOf("walk_") === 0 ? 0 : 1;
      var bw = b.indexOf("walk_") === 0 ? 0 : 1;
      if (aw !== bw) return aw - bw;
      return 0;
    });
    var active = 0;
    var LIMIT = 4;
    function pump() {
      while (active < LIMIT && queue.length) arm(queue.shift());
    }
    function arm(name) {
      active++;
      var im = new Image();
      var step = "webp";
      var tries = 0;
      var settled = false;
      im.className = "s60g-fr";
      im.alt = "";
      im.width = 512;
      im.height = 512;
      im.decoding = "async";
      im.draggable = false;
      im.setAttribute("draggable", "false");
      function finish() {
        if (settled) return;
        settled = true;
        active--;
        pump();
      }
      function ready() {
        if (im.naturalWidth > 0 && spriteSrcOk(im.src)) noteMagic(name, im);
        finish();
      }
      im.onload = function () {
        if (im.decode) im.decode().then(ready, ready);
        else ready();
      };
      im.onerror = function () {
        tries++;
        if (step === "webp") {
          step = "png";
          im.src = magicFrame(name, "png");
          return;
        }
        if (tries < 4) {
          window.setTimeout(function () {
            im.src = magicFrame(name, "png") + "&r=" + tries;
          }, 160 * tries);
          return;
        }
        /* Keep the square avatar out of the roaming sprite, even if a file fails. */
        finish();
      };
      im.src = magicFrame(name, "webp");
    }
    pump();
    /* A stuck file must not freeze him on the first frame forever. */
    window.setTimeout(function () {
      if (anyWalkFrame()) walkReady = true;
      if (onMagicFrame) onMagicFrame();
    }, 2500);
  }
  preloadMagic();

  function magicSize(tucked) {
    var narrow = (window.innerWidth || 800) < 700;
    var tiny = (window.innerWidth || 800) < 380;
    var short = (window.innerHeight || 800) < 540;
    var h;
    if (tucked) h = narrow ? 76 : 88;
    else if (tiny || short) h = 92;
    else if (narrow) h = 100;
    else h = 168;
    return { h: h, w: h, narrow: !!narrow };
  }

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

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
      alive: true,
      walkI: 0,
      walkAcc: 0,
      walkDist: 0,
      vx: 0,
      nextIdle: 6,
      blinkT: 4,
      blink: 0,
      bob: 0,
      clear: 0,
      dragX: 0,
      dragY: 0,
      dragging: false,
      gone: false,
      bubbleOff: false,
      hoverOpen: false,
      tapOpen: false,
      focusOpen: false,
      escHold: false
    };
    var P = { on: false, phase: "idle", pt: 0, x: 0, vx: 0, rot: 0, dir: 1, alpha: 0, bats: 0, next: 5.5, lift: 0, thread: 0, left: 0, runMul: 2.5, willCatch: false, drag: false, hit: 0, hold: 0 };
    var Y = { x: 80, lift: 0, vx: 0, vy: 0, rot: 0.4, front: 0.2 };
    var metrics = magicSize(S.tucked);
    var poseLock = "";
    try {
      var poseMatch = /[?&]magicpose=(walk|leap|greet|yarn)/.exec(location.search || "");
      if (poseMatch) poseLock = poseMatch[1];
      if (/[?&]magicplay=1/.test(location.search || "")) {
        S.plan = "free";
        S.teaseIn = 40;
        P.next = 0.6;
      }
    } catch (eLock) {}
    var scrollDY = 0;
    var lastSY = window.scrollY || document.documentElement.scrollTop || 0;
    var raf = 0;
    var last = 0;
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var sprite = document.createElement("span");
    sprite.className = "s60g-sprite";
    sprite.setAttribute("aria-hidden", "true");
    launch.style.visibility = "hidden";
    launch.appendChild(sprite);
    var joy = document.createElement("span");
    joy.className = "s60g-joy";
    joy.setAttribute("aria-hidden", "true");
    joy.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="#e23b4a" d="M8 13.2S3.2 10.2 2.1 7.6C1.2 5.6 2.1 3.4 4.2 3.4c1.2 0 2 .6 2.5 1.4.5-.8 1.3-1.4 2.5-1.4 2.1 0 3 .2 2.1 4.2C12.8 10.2 8 13.2 8 13.2z"/></svg>';
    stage.appendChild(joy);
    var joyTimer = 0;
    function popJoy() {
      if (reduce) return;
      joy.classList.remove("s60g-on");
      void joy.offsetWidth;
      joy.classList.add("s60g-on");
      if (joyTimer) window.clearTimeout(joyTimer);
      joyTimer = window.setTimeout(function () { joy.classList.remove("s60g-on"); }, 920);
    }
    var catImg = document.createElement("img");
    catImg.alt = "";
    catImg.width = 512;
    catImg.height = 512;
    catImg.draggable = false;
    catImg.setAttribute("draggable", "false");
    catImg.addEventListener("error", function () {
      var src = catImg.getAttribute("src") || "";
      if (src.indexOf("magic-avatar") >= 0) {
        catImg.removeAttribute("src");
        return;
      }
      if (src.indexOf(".webp") >= 0) {
        catImg.setAttribute("src", src.replace(".webp", ".png"));
        return;
      }
      var fallback = anyWalkFrame();
      if (fallback && magicImgs[fallback] && magicImgs[fallback].src && magicImgs[fallback].src !== src) {
        catImg.setAttribute("src", magicImgs[fallback].src);
      }
    });
    sprite.appendChild(catImg);
    var shown = "";
    function resolveFrame(name) {
      if (name && magicImgs[name] && spriteSrcOk(magicImgs[name].src)) return name;
      if (name && name.indexOf("blink_") === 0) {
        var walk = "walk_" + name.slice(6);
        if (magicImgs[walk] && spriteSrcOk(magicImgs[walk].src)) return walk;
      }
      var any = anyWalkFrame();
      if (any) return any;
      if (magicImgs.greet_01 && spriteSrcOk(magicImgs.greet_01.src)) return "greet_01";
      return "";
    }
    function showFrame(name) {
      name = resolveFrame(name);
      if (!name) return;
      if (name === shown && catImg.getAttribute("src") && spriteSrcOk(catImg.getAttribute("src"))) return;
      var src = magicImgs[name].src;
      if (!spriteSrcOk(src)) src = magicFrame(name, "png");
      if (catImg.getAttribute("src") !== src) catImg.setAttribute("src", src);
      var posed = name.indexOf("walk_") === 0 || name.indexOf("blink_") === 0;
      if (posed) {
        catImg.style.transform = "translateX(" + walkNudge(name).toFixed(2) + "%) scale(" + WALK_FIT + ")";
        catImg.style.transformOrigin = WALK_ORIGIN;
      } else {
        catImg.style.transform = "none";
        catImg.style.transformOrigin = "50% 92.97%";
      }
      shown = name;
      if (launch.style.visibility === "hidden") launch.style.visibility = "";
    }
    onMagicFrame = function () { paint(); };
    showFrame("walk_01");

    function setTuckIcon() {
      while (tuck.firstChild) tuck.removeChild(tuck.firstChild);
      tuck.hidden = true;
      tuck.style.display = "none";
      tuck.setAttribute("aria-hidden", "true");
      tuck.tabIndex = -1;
    }
    setTuckIcon();

    function lane() {
      var w = stage.clientWidth || window.innerWidth || 320;
      var maxX = w - metrics.w - 2;
      if (maxX < 2) maxX = 2;
      return maxX;
    }
    function homePage() {
      return !!document.getElementById("s60-you");
    }
    function laneMin() {
      return 2;
    }

    /* Buttons, links and tiles in the walking band. Refreshed on scroll, not every frame. */
    function obstacleRects() {
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      if (S._obs && now - S._obsT < 160) return S._obs;
      var nodes = document.querySelectorAll("a[href], button, input, select, textarea, [role='button']");
      var guide = document.getElementById("s60-guide");
      var out = [];
      var vh = window.innerHeight || 800;
      var i, n, r, st;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        if (guide && guide.contains(n)) continue;
        if (n.closest && (n.closest("#s60-guide") || n.closest(".s60f"))) continue;
        r = n.getBoundingClientRect();
        if (r.width < 28 || r.height < 18) continue;
        if (r.bottom < vh * 0.4 || r.top > vh - 4) continue;
        if (r.height > 240) continue;
        st = window.getComputedStyle(n);
        if (st.visibility === "hidden" || st.display === "none" || st.pointerEvents === "none") continue;
        out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
      }
      S._obs = out;
      S._obsT = now;
      return out;
    }

    /* Visible text lines (tile titles, descriptions, paragraphs) in the lower part of the screen. */
    function textRects() {
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      if (S._txt && now - S._txtT < 220) return S._txt;
      var out = [];
      var vh = window.innerHeight || 800;
      try {
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var n, p, rg, rects, i, r, st;
        while ((n = walker.nextNode())) {
          if (!n.nodeValue || !n.nodeValue.trim()) continue;
          p = n.parentElement;
          if (!p || (p.closest && (p.closest("#s60-guide") || p.closest(".s60f")))) continue;
          if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(p.tagName)) continue;
          rg = document.createRange();
          rg.selectNodeContents(n);
          rects = rg.getClientRects();
          if (!rects.length) continue;
          st = null;
          for (i = 0; i < rects.length; i++) {
            r = rects[i];
            if (r.width < 4 || r.height < 4) continue;
            if (r.bottom < vh * 0.35 || r.top > vh) continue;
            if (st === null) {
              var cs = window.getComputedStyle(p);
              st = (cs.visibility === "hidden" || cs.display === "none") ? 0 : 1;
            }
            if (!st) break;
            out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
          }
        }
      } catch (e) {}
      S._txt = out;
      S._txtT = now;
      return out;
    }

    function overlapsText(l, t, r, b) {
      var txt = textRects();
      for (var i = 0; i < txt.length; i++) {
        var o = txt[i];
        if (o.r < l + 4 || o.l > r - 4) continue;
        if (o.b < t + 3 || o.t > b - 3) continue;
        return true;
      }
      return false;
    }

    function textBlocked(x) {
      var feet0 = stage.getBoundingClientRect().bottom;
      var lift = catLift(x);
      return overlapsText(x, feet0 - metrics.h - lift, x + metrics.w, feet0 - lift);
    }

    /* Lift for Magic at x: avoid controls, but never climb onto text; if the floor itself is under text, pick the lift that covers the least text. */
    function catLift(x) {
      /* Homepage cards fill the lower viewport; stay on the strip above the ticker. */
      if (homePage()) return 0;
      var want = clearanceAt(x);
      var feet0 = stage.getBoundingClientRect().bottom;
      var w = metrics.w;
      function bad(lift) { return overlapsText(x, feet0 - w - lift, x + w, feet0 - lift); }
      if (!bad(want)) return want;
      var l;
      for (l = want - 4; l >= 0; l -= 4) if (!bad(l)) return l;
      return 0;
    }

    /* Ball lift: stay on the floor when possible; otherwise the smallest lift that clears text. */
    function ballLift(cx, R) {
      var feet0 = stage.getBoundingClientRect().bottom;
      function bad(lift) { return overlapsText(cx - R, feet0 - 2 * R - lift, cx + R, feet0 - lift); }
      if (!bad(0)) return 0;
      for (var l = 4; l <= 200; l += 4) if (!bad(l)) return l;
      return 0;
    }

    /* How far above the fact bar Magic must sit so his box misses those controls. */
    function clearanceAt(x) {
      var obs = obstacleRects();
      var feet0 = stage.getBoundingClientRect().bottom;
      var lift = 0;
      var guard, top, bot, i, o, hit, need;
      for (guard = 0; guard < 6; guard++) {
        top = feet0 - metrics.h - lift;
        bot = feet0 - lift;
        hit = null;
        for (i = 0; i < obs.length; i++) {
          o = obs[i];
          if (o.r < x + 6 || o.l > x + metrics.w - 6) continue;
          if (o.b < top + 4 || o.t > bot - 2) continue;
          if (!hit || o.t < hit.t) hit = o;
        }
        if (!hit) return lift;
        need = bot - (hit.t - 10);
        if (need < 2) return lift;
        lift += need;
        if (lift > 48) return 0;
      }
      return lift > 48 ? 0 : lift;
    }

    function applySize() {
      metrics = magicSize(!!S.tucked);
      var maxX = lane();
      var minX = laneMin();
      if (S.tucked || (reduce && !P.on && !S.yarnSat)) {
        S.x = maxX;
        if (reduce && !P.on) S.face = 1;
        if (S.tucked) S.dir = 1;
      } else {
        if (S.x < minX) S.x = minX;
        if (S.x > maxX) S.x = maxX;
      }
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

    function ballR() { return metrics.narrow ? 11 : 16; }

    function clampBall(x) {
      var R = ballR();
      var sw = stage.clientWidth || window.innerWidth || 320;
      if (x < R + 4) return R + 4;
      if (x > sw - R - 4) return sw - R - 4;
      return x;
    }

    function arriveDist() { return Math.max(22, metrics.w * 0.3); }

    function beginPlay() {
      var sw = stage.clientWidth || window.innerWidth || 320;
      var R = ballR();
      var cx = S.x + metrics.w * 0.5;
      var roomR = sw - R - 8 - cx;
      var roomL = cx - (R + 8);
      var dir = roomR >= roomL ? 1 : -1;
      var room = dir > 0 ? roomR : roomL;
      var toss = Math.min(room, metrics.w * (1.05 + Math.random() * 0.85));
      if (toss < metrics.w * 0.55) {
        dir = -dir;
        room = dir > 0 ? roomR : roomL;
        toss = Math.min(room, metrics.w * 0.9);
      }
      if (toss < 36) toss = Math.min(room, 36);
      S.mode = "yarn";
      S.mt = 0;
      S.hop = 0;
      S.showSay = false;
      S.yarnOn = true;
      S.dir = dir;
      P.on = true;
      P.pt = 0;
      P.bats = 0;
      P.hit = 0;
      P.hold = 0;
      P.left = 2;
      P.willCatch = true;
      P.runMul = 1.7;
      P.hesitate = Math.random() < 0.4;
      P.phase = P.hesitate ? "hesitate" : "run";
      P.drag = false;
      P.alpha = 0;
      P.dir = dir;
      P.x = clampBall(cx + dir * toss);
      P.vx = dir * Math.min(metrics.narrow ? 200 : 280, toss * 1.35);
      P.next = 18;
      if (reduce) startLoop();
    }

    function endPlay(quick) {
      P.on = false;
      P.phase = "idle";
      P.alpha = 0;
      P.drag = false;
      P.vx = 0;
      S.hop = 0;
      S.yarnOn = false;
      if (yarnWrap) yarnWrap.classList.remove("s60g-grabbing");
      if (S.mode === "yarn") {
        S.mode = (!reduce && S.scroll > 0.18) ? "trot" : "walk";
        S.mt = 0;
        if (reduce) S.yarnSat = 1;
      }
      S.nextAct = 5 + Math.random() * 2;
      if (P.next < 4) P.next = 4;
    }

    function beginTrick() {
      P.pt = 0;
      P.hold = 0;
      P.hit = 0;
      S.hop = 0;
      if (reduce) {
        P.phase = "catch";
        return;
      }
      P.phase = "crouch";
      S.walkI = 7;
    }

    function knockBall() {
      var sw = stage.clientWidth || window.innerWidth || 320;
      var R = ballR();
      var dir = S.dir || 1;
      var room = dir > 0 ? (sw - R - 8 - P.x) : (P.x - R - 8);
      if (room < metrics.w * 0.55) dir = -dir;
      room = dir > 0 ? (sw - R - 8 - P.x) : (P.x - R - 8);
      var travel = (metrics.narrow ? 96 : 150) + Math.random() * (metrics.narrow ? 36 : 48);
      if (!(room > 28)) {
        P.left = 0;
        P.willCatch = true;
        return;
      }
      if (travel > room * 0.92) travel = room * 0.92;
      if (travel < 24) travel = 24;
      /* Gentle roll: friction 1.25, so distance is about the travel we picked. */
      P.vx = dir * travel * 1.25;
      P.dir = dir;
    }

    function stepPlay(dt) {
      if (!P.on) return;
      if (P.drag) {
        P.phase = "drag";
        P.alpha = 1;
        P.pt += dt;
        return;
      }
      P.pt += dt;
      if (P.phase !== "end") P.alpha = Math.min(1, P.alpha + dt * 4);
      if (P.phase === "hesitate") {
        S.walkI = 7;
        if (P.pt >= 0.32) { P.phase = "run"; P.pt = 0; }
      } else if (P.phase === "run") {
        var cx = S.x + metrics.w * 0.5;
        var dist = Math.abs(P.x - cx);
        var maxX = lane();
        var atEdge = (S.x <= 4 && P.x < cx + metrics.w * 0.35) || (S.x >= maxX - 4 && P.x > cx - metrics.w * 0.35);
        var ballSlow = Math.abs(P.vx) < 34;
        if (ballSlow && (dist < Math.max(28, metrics.w * 0.5) || atEdge)) {
          P.hold += dt;
          if (P.hold > 0.16 || Math.abs(S.vx) < (metrics.narrow ? 36 : 52)) beginTrick();
        } else P.hold = 0;
        if (P.phase === "run" && P.pt > 7.5) { P.phase = "end"; P.pt = 0; }
      } else if (P.phase === "crouch") {
        S.hop = 0;
        S.walkI = 7;
        if (P.pt >= 0.4) { P.phase = "pounce"; P.pt = 0; S.hop = 0; }
      } else if (P.phase === "pounce") {
        var u = P.pt / 0.3;
        if (u < 0) u = 0;
        if (u > 1) u = 1;
        S.hop = Math.sin(Math.PI * u) * 0.7;
        var maxHop = lane();
        var hopStep = S.dir * (metrics.narrow ? 16 : 22) * (dt / 0.3);
        var landed = S.x + hopStep;
        if (landed < 2) landed = 2;
        if (landed > maxHop) landed = maxHop;
        S.x = landed;
        S.walkI = 7;
        if (P.pt >= 0.3) {
          S.hop = 0;
          P.phase = "land";
          P.pt = 0;
        }
      } else if (P.phase === "land") {
        S.hop = 0;
        S.walkI = 7;
        if (P.pt >= 0.08) { P.phase = "tap"; P.pt = 0; P.hit = 0; }
      } else if (P.phase === "tap") {
        S.walkI = 7;
        if (P.pt >= 0.06 && !P.hit) {
          P.hit = 1;
          knockBall();
        }
        if (P.pt >= 0.16) { P.hit = 0; P.phase = "look"; P.pt = 0; }
      }
      if (P.phase === "look") {
        S.walkI = 7;
        if (P.pt >= 0.28) {
          P.pt = 0;
          P.left -= 1;
          if (P.left <= 0) {
            P.phase = "catch";
            S.walkI = 7;
            popJoy();
          } else P.phase = "run";
        }
      } else if (P.phase === "catch") {
        var paw = S.x + metrics.w * 0.5 + S.face * metrics.w * 0.1;
        if (Math.abs(P.x - paw) < metrics.w * 0.45) P.x += (clampBall(paw) - P.x) * Math.min(1, dt * 2);
        P.vx = 0;
        if (P.pt >= 0.7) { P.phase = "end"; P.pt = 0; }
      } else if (P.phase === "end") {
        P.alpha = Math.max(0, P.alpha - dt * 2.4);
        if (P.pt >= 0.4) endPlay();
      }
      if (P.phase === "crouch" || P.phase === "pounce" || P.phase === "land" || P.phase === "look" || P.phase === "catch") S.walkI = 7;
    }

    function stepBall(dt) {
      if (!P.on) return;
      var R = ballR();
      if (P.drag) {
        P.vx = 0;
        P.rot += dt * 5;
        return;
      }
      var stick = P.phase === "catch";
      if (stick) {
        P.vx = 0;
      } else {
        P.x += P.vx * dt;
        P.vx *= Math.exp(-dt * 1.25);
        if (Math.abs(P.vx) < 8) P.vx = 0;
        var sw = stage.clientWidth || window.innerWidth || 320;
        if (P.x < R + 4) { P.x = R + 4; P.vx = 0; }
        if (P.x > sw - R - 4) { P.x = sw - R - 4; P.vx = 0; }
      }
      P.rot += (P.vx * dt) / R;
      var wantLift = 0;
      P.lift += (wantLift - P.lift) * Math.min(1, dt * 8);
    }

    var yarnDrawn = "";
    function drawBall() {
      var R = ballR();
      var size = Math.ceil(R * 2 + 6);
      if (yarnCanvas.width !== size * 2) {
        yarnCanvas.width = size * 2;
        yarnCanvas.height = size * 2;
        yarnWrap.style.width = size + "px";
        yarnWrap.style.height = size + "px";
      }
      var key = P.rot.toFixed(3) + "|" + size;
      if (key === yarnDrawn) return;
      yarnDrawn = key;
      var c = yarnCanvas.getContext && yarnCanvas.getContext("2d");
      if (!c) return;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, size, size);
      var cx = size / 2, cy = size / 2;
      c.save();
      c.beginPath();
      c.arc(cx, cy, R, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = "#d3263a";
      c.fillRect(0, 0, size, size);
      c.translate(cx, cy);
      c.rotate(P.rot);
      c.strokeStyle = "rgba(255,214,214,.85)";
      c.lineWidth = Math.max(1, R * 0.11);
      var i, o;
      for (i = -2; i <= 2; i++) {
        o = i * R * 0.42;
        c.beginPath();
        c.ellipse(0, o, R * 1.05, R * 0.42, 0.35, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.ellipse(o, 0, R * 0.42, R * 1.05, -0.3, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
      c.beginPath();
      c.arc(cx, cy, R - 0.8, 0, Math.PI * 2);
      c.strokeStyle = "#1e0a00";
      c.lineWidth = 1.6;
      c.stroke();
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
      Y.x = S.x + metrics.w * 0.84;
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
      Y.x = S.x + metrics.w * 0.78;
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
      var sit = 0;
      var plant = 0;
      if (S.held || S.tucked || reduce || S.mode === "sit") sit = 1;
      else if (S.mode === "tease" && facing) sit = clamp01(S.mt / 0.42);
      else if (S.mode === "yarn" && facing) sit = 0.82;
      else if (S.mode === "look" && facing) plant = look;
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
        warm: S.warm ? 1 : 0,
        sit: sit,
        plant: plant,
        stride: (S.mode === "trot" || S.mode === "hop") ? 1.16 : 1
      };
    }

    function placeActors(hopY) {
      var wig = 0;
      if (!reduce && S.mode === "yarn" && P.phase === "crouch") wig = Math.sin(P.pt / 0.4 * Math.PI * 4) * 1.6;
      launch.style.transform = "translate3d(" + (S.x + S.dragX + wig).toFixed(2) + "px," + (hopY + S.dragY).toFixed(2) + "px,0)";
      if (joy) {
        var jx = S.x + metrics.w * (S.face < 0 ? 0.22 : 0.62);
        joy.style.left = Math.round(jx) + "px";
        joy.style.bottom = Math.round(metrics.h * 0.96 - hopY) + "px";
      }
      var stageH = stage.clientHeight || (metrics.h + 96);
      var stageW = stage.clientWidth || window.innerWidth || 320;
      var catTop = stageH - metrics.h + hopY;
      var tuckW = 36;
      /* Sit on the cat, not at the far edge of the screen where the
         keyboard and end-screen buttons live. */
      var left = S.x + metrics.w - Math.round(tuckW * 0.55);
      var top = catTop + 6;
      if (top < 4) top = 4;
      if (left + tuckW > stageW - 4) left = stageW - tuckW - 4;
      if (left < 4) left = 4;
      tuck.style.left = Math.round(left) + "px";
      tuck.style.top = Math.round(top) + "px";
      tuck.style.right = "auto";
      tuck.style.bottom = "auto";
      S.showSay = bubbleWanted();
      launch.setAttribute("aria-expanded", S.showSay ? "true" : "false");
      if (S.showSay) {
        if (say.hidden) say.hidden = false;
        var bw = say.offsetWidth || 220;
        var bx = 12;
        if (bx + bw > stageW - 8) bx = Math.max(8, stageW - bw - 8);
        say.style.left = Math.round(bx) + "px";
        var catH = launch.getBoundingClientRect().height || metrics.h;
        say.style.bottom = Math.round(catH + 8) + "px";
        say.style.setProperty("--s60g-tail", "22%");
      } else if (!say.hidden) say.hidden = true;
      var showBall = P.on && P.alpha > 0.01 && !S.gone && !S.tucked;
      if (showBall) {
        if (yarnWrap.hidden) yarnWrap.hidden = false;
        drawBall();
        var bw2 = yarnWrap.offsetWidth || 38;
        var bh2 = yarnWrap.offsetHeight || 38;
        yarnWrap.style.transform = "translate3d(" + (P.x - bw2 / 2 + S.dragX).toFixed(2) + "px," + (-(P.lift || 0) + S.dragY).toFixed(2) + "px,0)";
        yarnWrap.style.opacity = P.alpha.toFixed(3);
        yarnWrap.dataset.phase = P.phase || "";
        placeThread(bw2, bh2, hopY);
      } else {
        if (!yarnWrap.hidden) yarnWrap.hidden = true;
        if (thread && !thread.hidden) thread.hidden = true;
      }
      if (hint && !hint.hidden) placeHint(hopY);
    }

    function applyLockedPose() {
      var maxX = lane();
      S.x = Math.max(8, Math.round(maxX * 0.28));
      S.dir = 1;
      S.face = 1;
      S.squash = 0;
      if (poseLock === "leap") {
        S.mode = "hop";
        S.hop = 1;
        S.phase = 1.2;
        S.mt = 0.3;
        S.showSay = false;
        S.yarnOn = false;
      } else if (poseLock === "greet") {
        S.mode = "tease";
        S.hop = 0;
        S.mt = 0.5;
        S.showSay = true;
        S.yarnOn = false;
      } else if (poseLock === "yarn") {
        S.mode = "yarn";
        S.hop = 0;
        S.mt = 0.4;
        S.showSay = false;
        S.yarnOn = false;
      } else {
        S.mode = "walk";
        S.hop = 0;
        S.mt = 0;
        S.walkI = 2;
        S.showSay = false;
        S.yarnOn = false;
      }
    }

    function walkName() {
      var n = S.walkI % WALK_COUNT;
      if (n < 0) n += WALK_COUNT;
      var base = "walk_" + pad2(n + 1);
      if (!reduce && S.blink > 0 && (S.mode === "walk" || S.mode === "trot" || S.mode === "idle" || (S.mode === "yarn" && (P.phase === "run" || P.phase === "look" || P.phase === "hesitate")))) {
        return "blink_" + pad2(n + 1);
      }
      return base;
    }

    function frameName() {
      if (reduce && !poseLock) {
        if (P.on && (P.phase === "run" || P.phase === "drag") && Math.abs(S.vx) > 6) return walkName();
        return "greet_01";
      }
      if ((S.tucked || S.held) && !poseLock) return "greet_01";
      if (poseLock === "leap") return S.mt < 0.26 ? "leap_01" : "leap_02";
      if (S.mode === "hop") return walkName();
      if (S.mode === "yarn" && poseLock !== "yarn") {
        if (P.phase === "catch") return walkName();
        return walkName();
      }
      if (poseLock === "yarn") return "yarn_01";
      if (S.mode === "tease" || S.mode === "look" || S.mode === "sit" || poseLock === "greet") {
        return (Math.floor((S.mt || 0) / 0.45) % 2 === 0) ? "greet_01" : "greet_02";
      }
      return walkName();
    }

    function paint() {
      if (poseLock) applyLockedPose();
      applySize();
      if (poseLock || reduce || S.tucked || !S._cleared) {
        S.clear = catLift(S.x);
        S._cleared = 1;
      }
      var hopY = -S.hop * (metrics.narrow ? 28 : 40) - (S.clear || 0);
      placeActors(hopY);
      var sy = 1;
      if (S.mode === "yarn" && P.phase === "crouch" && !reduce) {
        var a = P.pt / 0.08;
        if (a > 1) a = 1;
        var ee = a * a * (3 - 2 * a);
        if (P.pt > 0.28) {
          var b = (P.pt - 0.28) / 0.12;
          if (b < 0) b = 0;
          if (b > 1) b = 1;
          ee = 1 - b;
        }
        sy = 1 - 0.035 * ee;
      }
      var faceDir = S.face < 0 ? -1 : 1;
      sprite.style.transform = "scaleX(" + faceDir + ") scaleY(" + sy.toFixed(3) + ")";
      sprite.style.transformOrigin = "center bottom";
      showFrame(frameName());
    }

    function stepReducedYarn(dt) {
      if (!walkReady) return;
      S.mode = "yarn";
      S.yarnOn = true;
      S.mt += dt;
      P.alpha = Math.min(1, P.alpha + dt * 3);
      var cx = S.x + metrics.w * 0.5;
      var aim = P.x - cx;
      if (P.phase === "run" || P.phase === "drag") {
        if (Math.abs(aim) > 12) S.dir = aim > 0 ? 1 : -1;
        S.face += (S.dir - S.face) * Math.min(1, dt * 6);
        var strideLen = metrics.w * 0.486 * WALK_FIT;
        if (strideLen < 8) strideLen = 8;
        var sp = strideLen * 13.2 / WALK_COUNT;
        var dist = Math.abs(aim);
        if (dist < metrics.w * 0.85) sp *= Math.max(0.3, dist / (metrics.w * 0.85));
        var prev = S.x;
        var maxX = lane();
        var next = S.x + S.dir * sp * dt;
        if (next < laneMin()) next = laneMin();
        if (next > maxX) next = maxX;
        S.x = next;
        S.vx = (S.x - prev) / (dt || 0.016);
        S.walkDist += Math.abs(S.x - prev);
        S.walkI = Math.floor(S.walkDist / strideLen * WALK_COUNT) % WALK_COUNT;
        if (S.walkI < 0) S.walkI += WALK_COUNT;
        if (!P.drag) {
          P.x += P.vx * dt;
          P.vx *= Math.exp(-dt * 2.4);
          if (Math.abs(P.vx) < 8) P.vx = 0;
          P.x = clampBall(P.x);
        }
        if (!P.drag && Math.abs(P.x - (S.x + metrics.w * 0.5)) < arriveDist() && Math.abs(P.vx) < 40) {
          P.phase = "catch";
          P.pt = 0;
          S.vx = 0;
        }
      } else if (P.phase === "catch") {
        P.pt += dt;
        S.vx = 0;
        S.face += (1 - S.face) * Math.min(1, dt * 6);
        var paw = clampBall(S.x + metrics.w * 0.5);
        P.x += (paw - P.x) * Math.min(1, dt * 8);
        P.vx = 0;
        if (P.pt > 1.15) { P.phase = "end"; P.pt = 0; }
      } else if (P.phase === "end") {
        P.pt += dt;
        P.alpha = Math.max(0, 1 - P.pt / 0.4);
        if (P.pt >= 0.4) endPlay();
      } else {
        P.phase = "run";
      }
      P.rot += dt * (2 + Math.abs(P.vx) * 0.02);
    }

    function tick(dt) {
      S.clock += dt;
      S.squash *= Math.exp(-dt / 0.12);
      if (poseLock) return;
      if (reduce) {
        S.showSay = bubbleWanted();
        if (!P.on || S.tucked || S.held) {
          if (P.on && (S.tucked || S.held)) endPlay(true);
          S.face += (1 - S.face) * Math.min(1, dt * 8);
          S.mode = "sit";
          S.yarnOn = false;
          S.hop = 0;
          return;
        }
        stepReducedYarn(dt);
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
        if (P.on) endPlay(true);
        S.face += (1 - S.face) * Math.min(1, dt * 7);
        return;
      }
      /* Stay on the first decoded pose until every walk frame is ready, so nothing flashes blank. */
      if (!walkReady) return;
      S.mt += dt;
      if (!reduce) {
        S.blinkT -= dt;
        if (S.blink > 0) S.blink -= dt;
        else if (S.blinkT <= 0) {
          S.blink = 0.12;
          S.blinkT = 3 + Math.random() * 3;
        }
      }
      var yarnChase = S.mode === "yarn" && (P.phase === "run" || P.phase === "drag");
      if (yarnChase) {
        var aim = P.x - (S.x + metrics.w * 0.5);
        if (Math.abs(aim) > metrics.w * 0.2) {
          S.dir = aim > 0 ? 1 : -1;
          P.dir = S.dir;
        }
      }
      var faceTarget = S.dir >= 0 ? 1 : -1;
      if (S.mode === "tease" || S.mode === "look" || S.mode === "sit") faceTarget = 1;
      if (S.mode === "idle") faceTarget = (S.mt > 0.1 && S.mt < 0.26) ? -faceTarget : faceTarget;
      if (S.mode === "yarn" && P.phase === "hesitate") faceTarget = (P.pt > 0.08 && P.pt < 0.2) ? -faceTarget : faceTarget;
      var strideLen = metrics.w * 0.486 * WALK_FIT;
      if (strideLen < 8) strideLen = 8;
      /* A domestic cat walks about 1.5–2 strides a second: 17 frames in ~0.65 s. */
      var WALK_FPS = 17 / 0.65;
      var TROT_FPS = 17 / 0.40;
      var fps = WALK_FPS;
      if (S.mode === "trot" || (S.mode === "walk" && S.scroll > 0.2)) fps = WALK_FPS * 1.12;
      if (yarnChase && !reduce) {
        var dist = Math.abs(P.x - (S.x + metrics.w * 0.5));
        var stopD = arriveDist();
        var near = stopD + metrics.w * 0.28;
        fps = TROT_FPS;
        if (P.phase === "run" && dist < near) {
          var blend = (dist - stopD) / (near - stopD);
          if (blend < 0) blend = 0;
          if (blend > 1) blend = 1;
          fps = TROT_FPS * (dist < stopD ? 0 : blend);
        }
      }
      var sp = strideLen * fps / WALK_COUNT;
      if (S.mode === "hop") sp *= 0.75;
      var braking = S.face !== faceTarget;
      if (braking && Math.abs(S.vx) < 22) S.face = faceTarget;
      var moving = (S.mode === "walk" || S.mode === "trot" || S.mode === "hop" || yarnChase) && !braking;
      /* 150–250 ms to get going or to stop. */
      var ease = moving ? 12 : 11;
      if (yarnChase && P.phase === "run" && Math.abs(P.x - (S.x + metrics.w * 0.5)) < arriveDist() + metrics.w * 0.28) ease = 14;
      /* Ease in and out: speed builds and settles instead of starting or stopping cold. */
      var targetV = moving ? S.dir * sp : 0;
      S.vx += (targetV - S.vx) * (1 - Math.exp(-dt * ease));
      if (!moving && Math.abs(S.vx) < 0.35) S.vx = 0;
      var prevX = S.x;
      if (S.vx !== 0 && !S.dragging && !S.gone) {
        var maxX = lane();
        var nextX = S.x + S.vx * dt;
        var minX = laneMin();
        if (nextX <= minX) {
          nextX = minX;
          if (S.mode === "yarn") S.vx *= 0.45;
          else if (S.vx < 0) S.dir = 1;
        } else if (nextX >= maxX) {
          nextX = maxX;
          if (S.mode === "yarn") S.vx *= 0.45;
          else if (S.vx > 0) S.dir = -1;
        }
        var ahead = clearanceAt(nextX);
        var here = clearanceAt(S.x);
        /* Homepage cards and titles sit in the walking band; bouncing off them
           would pin Magic in a tiny clear pocket. Walk the full bottom strip. */
        if (!homePage() && S.mode !== "yarn" && textBlocked(nextX) && !textBlocked(S.x)) {
          if (S.vx * S.dir > 0) S.dir = -S.dir;
          nextX = S.x;
        }
        if (!homePage() && ahead >= 190 && here < 190) {
          var backX = S.x - S.dir * sp * dt;
          if (backX < laneMin()) backX = laneMin();
          if (backX > maxX) backX = maxX;
          if (clearanceAt(backX) < ahead && S.mode !== "yarn" && S.vx * S.dir > 0) S.dir = -S.dir;
          nextX = S.x;
        }
        S.x = nextX;
      }
      /* Frame index follows ground travelled, so the paws match the floor and never skate. */
      var stepped = S.x - prevX;
      if (stepped < 0) stepped = -stepped;
      if (stepped > 0) S.walkDist += stepped;
      S.walkI = Math.floor(S.walkDist / strideLen * WALK_COUNT) % WALK_COUNT;
      if (S.walkI < 0) S.walkI += WALK_COUNT;
      var wantClear = catLift(S.x);
      S.clear += (wantClear - (S.clear || 0)) * Math.min(1, dt * 8);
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
        stepYarn(dt, S.x + metrics.w * 0.84);
        if (S.mt > 4.65) finishTease();
      } else if (S.mode === "yarn") {
        stepPlay(dt);
      } else if (S.mode === "look") {
        if (S.mt > 1.9) finishLook();
      } else if (S.mode === "idle") {
        S.walkI = 7;
        if (S.mt > 0.42) { S.mode = "walk"; S.mt = 0; }
      }

      if (S.mode === "walk" || S.mode === "trot") {
        S.teaseIn -= dt;
        var maxX2 = lane();
        var u = maxX2 > 8 ? S.x / maxX2 : 0.5;
        var spotOk = metrics.narrow ? (u > 0.06 && u < 0.94) : (u > 0.22 && u < 0.8);
        if (S.teaseIn <= 0 && S.scroll < 0.4 && spotOk && (S.plan === "tease" || S.plan === "free")) {
          beginTease();
        } else if (S.teaseIn <= 0) S.teaseIn = 0.3;
        else if (S.plan !== "tease" && S.teaseIn > 1.5 && S.scroll < 0.12) {
          S.nextIdle -= dt;
          if (S.nextIdle <= 0) {
            S.mode = "idle";
            S.mt = 0;
            S.walkI = 7;
            S.nextIdle = 8 + Math.random() * 6;
          }
        }
      }
      if (S.mode === "walk" || S.mode === "trot") {
        S.nextAct -= dt;
        P.next -= dt;
        if (P.next <= 0 && S.scroll < 0.35 && !S.held && !S.dragging && S.plan !== "tease") {
          beginPlay();
        } else if (S.nextAct <= 0 && S.scroll < 0.35) {
          S.nextAct = 6 + Math.random() * 3;
          if (Math.random() < 0.5) beginLook();
          else { S.mode = "hop"; S.mt = 0; }
        }
      }
      if (P.on && S.mode !== "yarn") endPlay(true);
      stepBall(dt);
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
      if (!S.alive || S.tucked) return;
      if (reduce && !P.on) return;
      raf = window.requestAnimationFrame(loop);
    }
    function startLoop() {
      if (raf || !S.alive || document.hidden) return;
      if (S.tucked) return;
      if (reduce && !P.on) return;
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
      if (dy) {
        scrollDY += dy;
        S._obsT = 0;
      }
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop();
      else if (!S.tucked && (!reduce || P.on)) startLoop();
      else paint();
    });
    var hideSayTimer = 0;
    function hoverFine() {
      return !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    }
    function bubbleWanted() {
      if (S.bubbleOff || S.held || S.gone || S.tucked) return false;
      if (poseLock === "greet") return true;
      if (S.escHold) return false;
      return !!(S.hoverOpen || S.tapOpen || S.focusOpen);
    }
    function cancelHideSay() {
      if (hideSayTimer) {
        window.clearTimeout(hideSayTimer);
        hideSayTimer = 0;
      }
    }
    function openHoverSay() {
      if (!hoverFine()) return;
      cancelHideSay();
      S.escHold = false;
      S.hoverOpen = true;
      S.warm = 1;
      paint();
    }
    function scheduleHideSay(delay) {
      if (!hoverFine()) return;
      cancelHideSay();
      hideSayTimer = window.setTimeout(function () {
        hideSayTimer = 0;
        S.hoverOpen = false;
        S.warm = 0;
        paint();
      }, delay);
    }
    function syncFocusSay() {
      var root = document.getElementById("s60-guide");
      var active = document.activeElement;
      var on = !!(root && active && root.contains(active));
      var keyboard = false;
      try { keyboard = !!(active && active.matches && active.matches(":focus-visible")); } catch (eFocus) {}
      if (!on) S.escHold = false;
      /* Pointer taps also focus the button; only keyboard focus should pin the bubble open. */
      S.focusOpen = on && keyboard && !S.escHold;
      paint();
    }
    if (fine) {
      launch.addEventListener("mouseenter", openHoverSay);
      launch.addEventListener("mouseleave", function () { scheduleHideSay(1200); });
      say.addEventListener("mouseenter", openHoverSay);
      say.addEventListener("mouseleave", function () { scheduleHideSay(220); });
    }
    document.addEventListener("focusin", syncFocusSay);
    document.addEventListener("focusout", function () { window.setTimeout(syncFocusSay, 0); });
    watchMotion(reduceQ, function () {
      reduce = prefersStill();
      if (reduce) {
        stopLoop();
        S.dismissed = false;
        if (P.on) {
          P.phase = "run";
          P.drag = false;
          P.pt = 0;
          startLoop();
        } else armReducedPlay();
        applySize();
        paint();
      } else if (!S.tucked) startLoop();
    });

    /* Drag Magic off the screen to hide him for this page view only (no stored flag). */
    var hint = opts.hint || null;
    var thread = opts.thread || null;
    var rootEl = document.getElementById("s60-guide");
    var D = { id: null, sx: 0, sy: 0, lx: 0, ly: 0, lt: 0, vx: 0, vy: 0, active: false, suppress: false, anim: 0 };

    function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

    /* Drag the yarn ball and Magic runs after the cursor. */
    var BD = { id: null, sx: 0, sy: 0, lx: 0, lt: 0, vx: 0, moved: false };
    yarnWrap.style.touchAction = "none";
    yarnWrap.addEventListener("pointerdown", function (e) {
      if (!P.on || S.gone || S.tucked) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      BD.id = e.pointerId;
      BD.sx = BD.lx = e.clientX;
      BD.sy = e.clientY;
      BD.lt = now();
      BD.vx = 0;
      BD.moved = false;
      try { yarnWrap.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
      e.stopPropagation();
    });
    function onBallMove(e) {
      if (BD.id !== e.pointerId) return;
      if (!BD.moved) {
        if (Math.abs(e.clientX - BD.sx) + Math.abs(e.clientY - BD.sy) < 8) return;
        BD.moved = true;
        P.drag = true;
        P.phase = "drag";
        P.hit = 0;
        P.alpha = 1;
        yarnWrap.classList.add("s60g-grabbing");
      }
      var t = now();
      var ddt = Math.max(1, t - BD.lt);
      BD.vx = BD.vx * 0.35 + ((e.clientX - BD.lx) / ddt) * 0.65;
      BD.lx = e.clientX;
      BD.lt = t;
      var rect = stage.getBoundingClientRect();
      P.x = clampBall(e.clientX - rect.left);
      P.vx = 0;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      paint();
    }
    function endBallDrag(e) {
      if (BD.id !== e.pointerId) return;
      BD.id = null;
      try { yarnWrap.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!BD.moved) return;
      BD.moved = false;
      P.drag = false;
      yarnWrap.classList.remove("s60g-grabbing");
      var flick = BD.vx * 1000;
      if (now() - BD.lt > 140) flick = 0;
      if (flick > 480) flick = 480;
      if (flick < -480) flick = -480;
      if (Math.abs(flick) < 50) flick = 0;
      P.vx = flick;
      P.phase = "run";
      P.pt = 0;
      P.hold = 0;
      if (flick) P.dir = flick > 0 ? 1 : -1;
      e.stopPropagation();
      if (!reduce && !S.tucked) startLoop();
    }
    yarnWrap.addEventListener("pointermove", onBallMove);
    yarnWrap.addEventListener("pointerup", endBallDrag);
    yarnWrap.addEventListener("pointercancel", endBallDrag);

    function placeHint(hopY) {
      var stageW = stage.clientWidth || window.innerWidth || 320;
      var hw = hint.offsetWidth || 180;
      var cx = S.x + metrics.w * 0.5;
      var hx = cx - hw / 2;
      if (hx < 6) hx = 6;
      if (hx + hw > stageW - 6) hx = stageW - 6 - hw;
      hint.style.left = Math.round(hx) + "px";
      hint.style.bottom = Math.round(metrics.h + (S.clear || 0) + 10) + "px";
    }

    function hideHint() {
      if (hint && !hint.hidden) hint.hidden = true;
    }

    function placeThread(bw, bh, hopY) {
      if (!thread) return;
      var R = ballR();
      var stageH = stage.clientHeight || (metrics.h + 96);
      var catCx = S.x + metrics.w * 0.5 + S.dragX;
      var ballCx = P.x + S.dragX;
      var away = ballCx >= catCx ? -1 : 1;
      var len = R * 2.6;
      var x0 = ballCx + away * R * 0.8;
      var x1 = x0 + away * len;
      var yBase = stageH - R + (P.lift || 0) - S.dragY;
      var left = Math.min(x0, x1) - 4;
      var w = Math.abs(x1 - x0) + 8;
      var h = R * 1.6;
      thread.hidden = false;
      thread.style.width = Math.round(w) + "px";
      thread.style.height = Math.round(h) + "px";
      thread.style.transform = "translate3d(" + left.toFixed(1) + "px," + (-(P.lift || 0) + S.dragY - R * 0.2).toFixed(1) + "px,0)";
      thread.style.opacity = P.alpha.toFixed(3);
      var svg = thread.firstChild;
      if (svg) {
        svg.setAttribute("viewBox", "0 0 " + w.toFixed(1) + " " + h.toFixed(1));
        var sx = x0 - left, ex = x1 - left;
        var wob = Math.sin(P.rot * 1.3) * R * 0.25;
        var path = svg.firstChild;
        path.setAttribute("d", "M" + sx.toFixed(1) + " " + (h * 0.35).toFixed(1) + " C" + (sx + (ex - sx) * 0.35).toFixed(1) + " " + (h * 0.35 + R * 0.5 + wob).toFixed(1) + " " + (sx + (ex - sx) * 0.7).toFixed(1) + " " + (h * 0.9 - wob).toFixed(1) + " " + ex.toFixed(1) + " " + (h * 0.55).toFixed(1));
      }
    }

    function animateDrag(tx, ty, dur, done) {
      var x0 = S.dragX, y0 = S.dragY, t0 = now();
      if (D.anim) cancelAnimationFrame(D.anim);
      if (reduce || dur <= 0) { S.dragX = tx; S.dragY = ty; paint(); done && done(); return; }
      function step() {
        var u = Math.min(1, (now() - t0) / dur);
        var e = 1 - Math.pow(1 - u, 3);
        S.dragX = x0 + (tx - x0) * e;
        S.dragY = y0 + (ty - y0) * e;
        paint();
        if (u < 1) D.anim = requestAnimationFrame(step);
        else { D.anim = 0; done && done(); }
      }
      D.anim = requestAnimationFrame(step);
    }

    function snapBack() {
      S.dragging = true;
      animateDrag(0, 0, 260, function () {
        S.dragging = false;
        S.held = false;
        if (!reduce && !S.tucked) startLoop();
        paint();
      });
    }

    function flingOut(dx, dy) {
      S.dragging = true;
      S.gone = true;
      hideHint();
      var vw = window.innerWidth || 800, vh = window.innerHeight || 600;
      var r = launch.getBoundingClientRect();
      var tx = S.dragX, ty = S.dragY;
      if (dx < 0) tx += -(r.right + 20);
      else if (dx > 0) tx += vw - r.left + 20;
      if (dy < 0) ty += -(r.bottom + 20);
      else if (dy > 0) ty += vh - r.top + 20;
      animateDrag(tx, ty, 320, function () {
        if (rootEl) rootEl.style.display = "none";
        document.body.classList.remove("s60g-pad");
        stopLoop();
        S.alive = false;
      });
    }

    function decideRelease() {
      var vw = window.innerWidth || 800, vh = window.innerHeight || 600;
      var r = launch.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = 0, dy = 0;
      if (r.right < r.width * 0.72) dx = -1;
      else if (r.left > vw - r.width * 0.72) dx = 1;
      if (r.bottom < r.height * 0.7) dy = -1;
      else if (r.top > vh - r.height * 0.7) dy = 1;
      if (!dx && !dy) {
        var sp = Math.sqrt(D.vx * D.vx + D.vy * D.vy);
        var moved = Math.abs(S.dragX) + Math.abs(S.dragY);
        if (sp > 0.8 && moved > 40) {
          if (Math.abs(D.vx) >= Math.abs(D.vy)) dx = D.vx < 0 ? -1 : 1;
          else if ((D.vy < 0 && S.dragY < -40) || (D.vy > 0 && S.dragY > 40)) dy = D.vy < 0 ? -1 : 1;
        }
      }
      if (dx || dy) flingOut(dx, dy);
      else snapBack();
    }

    launch.addEventListener("pointerdown", function (e) {
      if (S.gone || D.id !== null) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      D.id = e.pointerId;
      D.sx = D.lx = e.clientX;
      D.sy = D.ly = e.clientY;
      D.lt = now();
      D.vx = D.vy = 0;
      D.active = false;
      /* Capture right away so fast moves that leave the cat still reach it. */
      try { launch.setPointerCapture(e.pointerId); } catch (err) {}
      e.stopPropagation();
    });
    function onDragMove(e) {
      if (D.id !== e.pointerId) return;
      var mx = e.clientX - D.sx, my = e.clientY - D.sy;
      if (!D.active) {
        if (Math.sqrt(mx * mx + my * my) < 9) return;
        D.active = true;
        S.dragging = true;
        S.held = true;
        S.showSay = false;
        hideHint();
        if (D.anim) { cancelAnimationFrame(D.anim); D.anim = 0; }
        try { launch.setPointerCapture(e.pointerId); } catch (err) {}
        launch.classList.add("s60g-grabbing");
      }
      var t = now();
      var ddt = Math.max(1, t - D.lt);
      D.vx = D.vx * 0.3 + ((e.clientX - D.lx) / ddt) * 0.7;
      D.vy = D.vy * 0.3 + ((e.clientY - D.ly) / ddt) * 0.7;
      D.lx = e.clientX; D.ly = e.clientY; D.lt = t;
      S.dragX = mx;
      S.dragY = my;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      paint();
    }
    function endDrag(e, cancelled) {
      if (D.id !== e.pointerId) return;
      D.id = null;
      if (!D.active) return;
      D.active = false;
      D.suppress = true;
      launch.classList.remove("s60g-grabbing");
      try { launch.releasePointerCapture(e.pointerId); } catch (err) {}
      e.stopPropagation();
      if (now() - D.lt > 160) { D.vx = 0; D.vy = 0; }
      if (cancelled) snapBack();
      else decideRelease();
    }
    launch.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointermove", onDragMove);
    launch.addEventListener("pointerup", function (e) { endDrag(e, false); });
    window.addEventListener("pointerup", function (e) { endDrag(e, false); });
    launch.addEventListener("pointercancel", function (e) { endDrag(e, true); });
    window.addEventListener("pointercancel", function (e) { endDrag(e, true); });
    /* Losing capture right after a normal release is expected; only a real interruption cancels. */
    launch.addEventListener("lostpointercapture", function (e) { if (D.id === e.pointerId && D.active) endDrag(e, true); });
    launch.addEventListener("dragstart", function (e) { e.preventDefault(); });
    ["pointerdown", "pointermove", "pointerup", "touchstart", "touchmove", "touchend", "mousedown", "mousemove", "mouseup"].forEach(function (n) {
      launch.addEventListener(n, function (e) { e.stopPropagation(); }, false);
    });
    launch.addEventListener("click", function (e) {
      if (D.suppress) {
        D.suppress = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted || !S.gone) return;
      S.gone = false;
      S.alive = true;
      S.dragging = false;
      S.held = false;
      S.dragX = 0;
      S.dragY = 0;
      if (rootEl) rootEl.style.display = "";
      document.body.classList.add("s60g-pad");
      if (!reduce && !S.tucked) startLoop();
      paint();
    });
    applySize();
    if (!poseLock && !reduce && !S.tucked) {
      var startMax = lane();
      S.x = Math.max(8, Math.round(startMax * 0.28));
      if (S.x > startMax) S.x = startMax;
    }
    S.showSay = false;
    say.hidden = true;
    window.S60GuideSay = function () {};
    paint();
    startLoop();
    function armReducedPlay() {
      if (!reduce || P.on || S.tucked) return;
      window.setTimeout(function () {
        if (!S.alive || S.gone || S.tucked || !reduce || P.on) return;
        beginPlay();
      }, 6500);
    }
    armReducedPlay();

    return {
      layout: function () { applySize(); paint(); },
      tap: function () {
        if (S.tucked || reduce || S.held) return false;
        if (S.showSay && (S.mode === "tease" || S.mode === "look")) return false;
        beginTease();
        paint();
        return true;
      },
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
      hideSay: function (fromEscape) {
        S.tapOpen = false;
        S.hoverOpen = false;
        S.focusOpen = false;
        S.dismissed = true;
        S.showSay = false;
        if (fromEscape) S.escHold = true;
        say.hidden = true;
        launch.setAttribute("aria-expanded", "false");
        paint();
      },
      toggleSay: function () {
        if (S.held || S.gone || S.tucked) return false;
        S.escHold = false;
        S.tapOpen = !S.tapOpen;
        S.dismissed = !S.tapOpen;
        paint();
        return S.tapOpen;
      },
      sayOpen: function () { return bubbleWanted(); },
      hoverCapable: hoverFine,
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
      css.href = "/assets/s60-guide.css?v=23";
      document.head.appendChild(css);
    }
    if (!document.getElementById("s60-start-css")) {
      var startCss = document.createElement("link");
      startCss.id = "s60-start-css";
      startCss.rel = "stylesheet";
      startCss.href = "/assets/s60-start.css?v=4";
      document.head.appendChild(startCss);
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
      document.documentElement.style.setProperty("--s60g-catw", sz.w + "px");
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
    launch.setAttribute("aria-controls", "s60g-say");
    launch.setAttribute("aria-haspopup", "true");

    var today = featuredGame(osloDay(), location.pathname);
    var say = el("div", "s60g-say");
    say.id = "s60g-say";
    say.hidden = true;
    say.setAttribute("role", "note");
    var inviteEl = el("p", "s60g-invite", today ? inviteLine(today) : t.greeting);
    var go = document.createElement("a");
    go.className = "s60g-go s60-start s60-start-xs";
    go.textContent = t.play;
    if (today) {
      go.href = today.path[lang];
      go.setAttribute("aria-label", "Start: " + today.title[lang]);
      go.addEventListener("click", function () {
        track("guide-play-" + today.slug);
        remember(today.slug);
      });
    } else {
      go.hidden = true;
    }
    var dismiss = el("button", "s60g-x", "×");
    dismiss.type = "button";
    dismiss.setAttribute("aria-label", t.close);
    say.appendChild(dismiss);
    say.appendChild(inviteEl);
    say.appendChild(go);
    window.S60Magic = { say: function () {} };

    var tuck = el("button", "s60g-tuck");
    tuck.type = "button";
    tuck.hidden = true;
    tuck.style.display = "none";
    tuck.setAttribute("aria-hidden", "true");
    tuck.tabIndex = -1;
    tuck.setAttribute("aria-label", t.tuck);

    var yarnCanvas = document.createElement("canvas");
    yarnCanvas.setAttribute("aria-hidden", "true");
    var yarnWrap = el("div", "s60g-yarn");
    yarnWrap.hidden = true;
    yarnWrap.appendChild(yarnCanvas);
    yarnWrap.setAttribute("aria-hidden", "true");

    var threadEl = el("div", "s60g-thread");
    threadEl.hidden = true;
    threadEl.setAttribute("aria-hidden", "true");
    var tsvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    tsvg.setAttribute("preserveAspectRatio", "none");
    var tpath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    tpath.setAttribute("fill", "none");
    tpath.setAttribute("stroke", "#e8485a");
    tpath.setAttribute("stroke-width", "1.8");
    tpath.setAttribute("stroke-linecap", "round");
    tsvg.appendChild(tpath);
    threadEl.appendChild(tsvg);

    var hintEl = el("div", "s60g-hint", t.hint);
    hintEl.hidden = true;
    hintEl.setAttribute("aria-hidden", "true");

    var stage = el("div", "s60g-stage");
    stage.appendChild(threadEl);
    stage.appendChild(launch);
    stage.appendChild(yarnWrap);
    stage.appendChild(hintEl);
    stage.appendChild(say);
    stage.appendChild(tuck);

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
      var play = el("span", "s60g-play s60-start s60-start-xs", t.play);
      play.setAttribute("aria-hidden", "true");
      a.setAttribute("aria-label", "Start: " + game.title[lang]);
      a.appendChild(play);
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

    function openPanel() {}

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
      hint: hintEl,
      thread: threadEl,
      onTuck: function (v) {
        mem.tucked = v;
        if (v) root.classList.add("s60g-tucked");
        else root.classList.remove("s60g-tucked");
        save();
        layout();
      }
    });

    launch.addEventListener("click", function () {
      if (actor && actor.hoverCapable && !actor.hoverCapable()) actor.toggleSay();
      if (actor && actor.tap()) return;
    });
    dismiss.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (actor) actor.hideSay();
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
      if (e.key === "Escape") {
        if (open) {
          e.preventDefault();
          closePanel();
          return;
        }
        if (actor && actor.sayOpen && actor.sayOpen()) {
          e.preventDefault();
          actor.hideSay(true);
          launch.focus();
        }
      }
    });
    document.addEventListener("click", function (e) {
      if (!open || root.contains(e.target)) return;
      closePanel();
    });
    document.addEventListener("pointerdown", function (e) {
      if (!actor || !actor.sayOpen || !actor.sayOpen()) return;
      if (actor.hoverCapable && actor.hoverCapable()) return;
      if (root.contains(e.target)) return;
      actor.hideSay();
    }, true);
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

  window.S60MagicDay = {
    oslo: osloDay,
    index: dayIndex,
    slugs: function () { return allFeatured().map(function (g) { return g.slug; }); },
    pick: function (iso, path, langName) {
      var prev = lang;
      if (langName) lang = langName;
      var game = featuredGame(iso, path);
      var out = game ? { slug: game.slug, title: game.title[lang], path: game.path[lang] } : null;
      lang = prev;
      return out;
    }
  };

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
