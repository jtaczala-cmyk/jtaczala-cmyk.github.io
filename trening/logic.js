/* Morning set: Oslo day, saved-game readers, streak and share text.
   The puzzles themselves stay in Logikk, Echo, Rebus and Liczba. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.TreningLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var LAUNCH = "2026-12-15";
  var ORDER = ["logikk", "echo", "rebus", "tall"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function osloDate(d) {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d || new Date());
    var y, m, day;
    parts.forEach(function (p) {
      if (p.type === "year") y = p.value;
      if (p.type === "month") m = p.value;
      if (p.type === "day") day = p.value;
    });
    return y + "-" + m + "-" + day;
  }
  function localDate(d) {
    var x = d || new Date();
    return x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate());
  }
  function shiftDate(iso, days) {
    var p = iso.split("-");
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    dt.setUTCDate(dt.getUTCDate() + days);
    return dt.toISOString().slice(0, 10);
  }
  function puzzleNumber(iso) {
    var a = LAUNCH.split("-"), b = iso.split("-");
    var da = Date.UTC(+a[0], +a[1] - 1, +a[2]);
    var db = Date.UTC(+b[0], +b[1] - 1, +b[2]);
    return Math.floor((db - da) / 86400000) + 1;
  }
  function marks(n, solved) {
    if (!n) return solved ? "🟩" : "⬜";
    var s = "", i;
    for (i = 0; i < n; i++) s += (solved && i === n - 1) ? "🟩" : "⬛";
    return s;
  }
  function readLogikk(stats, date, local) {
    var daily = stats && stats.daily;
    if (!daily) return null;
    var rec = daily[date] || (local && local !== date ? daily[local] : null);
    if (!rec) return null;
    var hints = +rec.h || 0;
    return { solved: true, emoji: hints > 0 ? "🟨🟨🟨" : "🟩🟩🟩" };
  }
  function readEcho(store, date) {
    var p = store && store.progress;
    if (!p || p.date !== date || !p.over) return null;
    return { solved: !!p.won, emoji: marks((p.rows || []).length, !!p.won) };
  }
  function readRebus(store, lang, date) {
    var bag = store && store.byLang && store.byLang[lang];
    var p = bag && bag.progress;
    if (!p || p.date !== date || !p.over) return null;
    return { solved: !!p.won, emoji: marks((p.rows || []).length, !!p.won) };
  }
  function readTall(store, date) {
    var p = store && store.progress;
    if (!p || p.date !== date || p.phase !== "done") return null;
    var seq = marks((p.seqGuesses || []).length, !!p.seqSolved);
    var eq = marks((p.eqRows || []).length, !!p.eqSolved);
    return { solved: !!p.eqSolved, emoji: seq + " · " + eq };
  }
  function readSaved(game, lang, date, stores) {
    stores = stores || {};
    if (game === "logikk") return readLogikk(stores.logikk, date, stores.localDate);
    if (game === "echo") return readEcho(stores.echo, date);
    if (game === "rebus") return readRebus(stores.rebus, lang, date);
    if (game === "tall") return readTall(stores.tall, date);
    return null;
  }
  function countSolved(steps) {
    var n = 0;
    ORDER.forEach(function (id) { if (steps && steps[id] && steps[id].solved) n++; });
    return n;
  }
  function allKnown(steps) {
    return ORDER.every(function (id) { return steps && steps[id]; });
  }
  function nextOpen(steps) {
    var i;
    for (i = 0; i < ORDER.length; i++) if (!steps || !steps[ORDER[i]]) return ORDER[i];
    return null;
  }
  function bumpStreak(stats, date) {
    stats = stats || {};
    if (stats.lastDone === date) return { streak: stats.streak || 1, maxStreak: stats.maxStreak || stats.streak || 1, lastDone: date, played: stats.played || 1, counted: false };
    var n = stats.lastDone === shiftDate(date, -1) ? (stats.streak || 0) + 1 : 1;
    return { streak: n, maxStreak: Math.max(stats.maxStreak || 0, n), lastDone: date, played: (stats.played || 0) + 1, counted: true };
  }
  function formatTime(seconds) {
    seconds = Math.max(0, seconds | 0);
    var m = Math.floor(seconds / 60), s = seconds % 60;
    return m + ":" + pad(s);
  }
  function shareText(opts) {
    var lines = [];
    if (opts.label) lines.push(opts.label);
    lines.push(opts.title + " #" + opts.number);
    if (opts.cheer) lines.push(opts.cheer);
    (opts.rows || []).forEach(function (row) { lines.push(row.name + " " + (row.emoji || "⬜")); });
    var meta = [];
    if (opts.seconds > 0) meta.push(formatTime(opts.seconds));
    meta.push(opts.streakLine);
    lines.push(meta.join(" · "));
    lines.push(opts.tomorrow);
    if (opts.chainLine) lines.push(opts.chainLine);
    if (opts.badges) lines.push(opts.badges);
    if (opts.passLine) lines.push(opts.passLine);
    lines.push(opts.url);
    return lines.join("\n");
  }
  function points(steps, seconds) {
    if (steps == null || steps !== (steps | 0) || steps < 0) return null;
    var bonus = 0;
    if (steps > 0 && seconds > 0) bonus = Math.max(0, 20 - Math.floor(seconds / 60));
    return steps * 25 + bonus;
  }
  function peopleWord(lang, n) {
    if (lang === "pl") {
      if (n === 1) return "osoba";
      var n10 = n % 10, n100 = n % 100;
      if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "osoby";
      return "osób";
    }
    if (lang === "no") return n === 1 ? "person" : "personer";
    return n === 1 ? "person" : "people";
  }
  function chainLine(lang, people, total) {
    people = people | 0;
    total = total | 0;
    var word = peopleWord(lang, people);
    if (lang === "pl") return "Wasz łańcuch: " + people + " " + word + ", " + total + " pkt";
    if (lang === "no") return "Lenken deres: " + people + " " + word + ", " + total + " poeng";
    return "Your chain: " + people + " " + word + ", " + total + " " + (total === 1 ? "pt" : "pts");
  }
  function passLine(lang) {
    if (lang === "pl") return "Przekaż dalej — im dłuższy łańcuch, tym lepszy zespół";
    if (lang === "no") return "Send den videre – jo lengre lenke, jo bedre lag";
    return "Pass it on — the longer the chain, the better the team";
  }
  function chainUrl(path, mine, chain, parent) {
    var u = path + "?c=" + mine + "&chain=" + chain;
    if (parent) u += "&p=" + parent;
    return u + "&ref=share";
  }
  function daysWord(lang, n) {
    if (lang === "pl") {
      if (n === 1) return "dzień";
      return "dni";
    }
    if (lang === "no") return n === 1 ? "dag" : "dager";
    return n === 1 ? "day" : "days";
  }
  function teamQualifies(played, members) {
    played = played | 0;
    members = members | 0;
    return members > 0 && played * 2 >= members;
  }
  function teamStreak(dates, today) {
    var set = {}, i, cursor, n = 0;
    for (i = 0; i < (dates || []).length; i++) set[dates[i]] = 1;
    cursor = set[today] ? today : shiftDate(today, -1);
    if (!set[cursor]) return 0;
    while (set[cursor] && n < 400) {
      n++;
      cursor = shiftDate(cursor, -1);
    }
    return n;
  }
  var SLOGANS = {
    pl: [
      "Kto rano wstaje, ten łańcuch trzyma",
      "Szef jeszcze śpi, a zespół już grzeje",
      "Razem nawet poniedziałek jest do ogarnięcia",
      "Cztery zagadki, jedna kawa, zero pośpiechu",
      "Dziś liczy się, że w ogóle wstaliście",
      "Łańcuch trzyma, nawet gdy budzik marudzi",
      "Mały zestaw, duże „udało się”",
      "Ktoś już grzeje czajnik za cały zespół",
      "Poranek lubi towarzystwo",
      "Nie musicie być orłami. Wystarczy, że jesteście",
      "Dziś zespół ma miękkie lądowanie",
      "Jedna zagadka dla ciebie, trzy dla reszty stołu",
      "Łańcuch nie gryzie. On tylko czeka",
      "Śniadanie może poczekać, zespół już kiwa",
      "Razem te cztery kroki są krótsze",
      "Kto przyniósł dobry humor, ten już ogarnął poranek",
      "Dziś bez pośpiechu. Dziś z uśmiechem",
      "Zespół zbiera się szybciej niż skarpetki do pary",
      "Poranna zmiana: cztery łamigłówki i jedno „cześć”",
      "Nawet zaspany liczy się w składzie",
      "Łańcuch lubi, gdy ktoś mówi dzień dobry",
      "Dziś gramy na luzie, jak w kapciach",
      "Cztery zadania, jeden zespół, żadnego pośpiechu",
      "Kto dołączy, ten dostaje miejsce przy stole",
      "Poranek jest milszy, gdy ktoś już zaczął",
      "Zespół trzyma tempo kawy, nie budzika",
      "Dziś wystarczy przyjść. Reszta się ułoży",
      "Razem nawet ciąg liczb ma lepszy humor",
      "Łańcuch się nie urwie od jednej drzemki",
      "Dzień dobry. Zespół już zostawił miejsce"
    ],
    no: [
      "Den som står opp, holder lenken varm",
      "Sjefen sover ennå, og laget er alt i gang",
      "Sammen er selv mandag til å leve med",
      "Fire små nøtter og én rolig kopp",
      "I dag teller det at dere møtte opp",
      "Lenken holder, selv når vekkerklokka mukker",
      "Lite sett, stort «vi fikk det til»",
      "Noen har alt satt på kaffen for hele laget",
      "Morgenen liker selskap",
      "Dere trenger ikke være skarpe. Det holder at dere er her",
      "I dag lander laget mykt",
      "Én nøtt til deg, tre til resten av bordet",
      "Lenken biter ikke. Den bare venter",
      "Frokosten kan vente. Laget nikker alt",
      "Sammen blir de fire stegene kortere",
      "Den som tar med godt humør, har alt reddet morgenen",
      "Ingen hast i dag. Bare et smil",
      "Laget samles raskere enn sokkene finner hverandre",
      "Morgenskift: fire nøtter og ett «hei»",
      "En trøtt en teller også med",
      "Lenken liker en god morgen",
      "I dag spiller vi i tøfler",
      "Fire oppgaver, ett lag, ingen hast",
      "Den som blir med, får plass ved bordet",
      "Morgenen er snillere når noen alt har begynt",
      "Laget holder kaffetempo, ikke vekkerklokketempo",
      "I dag holder det å dukke opp",
      "Sammen får selv en tallrekke bedre humør",
      "En liten blund knekker ikke lenken",
      "God morgen. Laget har satt av en stol"
    ],
    en: [
      "Up with the lark, holding the chain",
      "The boss is still asleep, and the team is already warm",
      "Together, even Monday is manageable",
      "Four small puzzles and one quiet cup",
      "Today it counts that you showed up",
      "The chain holds, even when the alarm grumbles",
      "A small set, and a big we-did-it",
      "Someone already put the kettle on for the whole team",
      "Morning likes company",
      "You do not have to be sharp. Being here is enough",
      "Soft landing for the team today",
      "One puzzle for you, three for the rest of the table",
      "The chain does not bite. It just waits",
      "Breakfast can wait. The team is already nodding hello",
      "Together those four steps feel shorter",
      "Bring a good mood and the morning is already kinder",
      "No rush today. Just a smile",
      "The team gathers faster than a pair of socks",
      "Morning shift: four puzzles and one hello",
      "A sleepy one still counts",
      "The chain likes a good morning",
      "Today we play in slippers",
      "Four tasks, one team, no hurry",
      "Join in and there is a seat at the table",
      "Morning is kinder once someone has started",
      "The team keeps coffee time, not alarm time",
      "Today it is enough to turn up",
      "Even a number row is cheerier together",
      "A little doze will not snap the chain",
      "Good morning. The team saved you a chair"
    ]
  };
  var BADGES = {
    pl: { 3: "Trzy poranki", 7: "Tydzień razem", 30: "Miesiąc na fali" },
    no: { 3: "Tre morgener", 7: "En uke i lag", 30: "En måned i lag" },
    en: { 3: "Three mornings", 7: "A week together", 30: "A month of mornings" }
  };
  var TITLES = {
    pl: {
      logikk: ["Mistrz porannej kawy", "Strażnik ciszy", "Poranny łamigłówek"],
      rebus: ["Rebusowy ninja", "Łowca obrazków", "Mistrz plusa i minusa"],
      tall: ["Król ciągów", "Strażnik równań", "Mistrz brakującej liczby"],
      echo: ["Strażnik kolorów", "Mistrz pięciu barw", "Poranny malarz"],
      none: ["Poranny ogarniacz"]
    },
    no: {
      logikk: ["Morgenkaffets mester", "Stillhetens vakt", "Morgennøtt"],
      rebus: ["Rebusninja", "Bildejeger", "Pluss-og-minus-mester"],
      tall: ["Konge av tallrekkene", "Vokter av regnestykkene", "Mesteren av det manglende tallet"],
      echo: ["Fargevokter", "Mesteren av fem farger", "Morgenmaleren"],
      none: ["Morgenklar"]
    },
    en: {
      logikk: ["Master of the morning cup", "Keeper of the quiet", "Morning puzzler"],
      rebus: ["Rebus ninja", "Picture hunter", "Plus-and-minus whiz"],
      tall: ["Ruler of the rows", "Keeper of the equations", "Master of the missing number"],
      echo: ["Keeper of the colours", "Master of five colours", "The morning painter"],
      none: ["Morning spark"]
    }
  };
  var CHEERS = {
    pl: [
      "Świetnie zaczynasz dzień — od wsparcia i rozwoju swojej doskonałej inteligencji",
      "Twój mózg właśnie wypił poranną kawę",
      "Dziś myślisz szybciej, niż szef zdąży powiedzieć »spotkanie«",
      "Cztery zagadki za tobą, a dzień dopiero się przeciąga",
      "Poranek dostał od ciebie porządne dzień dobry",
      "Gdyby skupienie miało fanfarę, właśnie by zagrała",
      "Dziś nawet poniedziałek kiwa z uznaniem",
      "Taki składny początek, że budzik może iść na przerwę",
      "Twoje myśli już mają lepszy humor niż skrzynka maili",
      "Cztery kroki, zero zamieszania, jeden ładny poranek",
      "Szef jeszcze szuka kubka, a ty już jesteś po zestawie",
      "Dziś myślisz tak klarownie, że kawa może tylko klaskać",
      "Poranek zapisuje cię na liście tych, co wstali z pomysłem",
      "Zestaw skończony, a dzień jeszcze nawet nie zdjął kapci",
      "Twoja głowa właśnie otworzyła okno i wpuściła światło",
      "Dziś łamigłówki ustawiły się grzecznie w kolejce",
      "Taki miły początek dnia, że nawet kalendarz się uśmiecha",
      "Cztery małe zwycięstwa, zanim ktoś powie »dzień dobry«",
      "Twoje skupienie dziś ma lepszy rytm niż budzik",
      "Poranek jest z ciebie dumny, i słusznie",
      "Dziś myślisz składnie, jak dobrze zaparzona kawa",
      "Zestaw za tobą, a wciąż masz zapas dobrego humoru",
      "Gdyby dzień miał ukłon, właśnie by go złożył",
      "Taki spokojny początek, że pośpiech sam zszedł z drogi",
      "Cztery zagadki, jeden uśmiech, zero pośpiechu",
      "Dziś twoje myśli wchodzą do pokoju przed tobą",
      "Poranek dostał prezent: zestaw, już gotowy",
      "Szef może jeszcze ziewać. Ty już ogarniasz",
      "Taki ładny początek dnia, że reszta może iść spacerem",
      "Dziś nawet liczba kiwa ci na powitanie"
    ],
    no: [
      "Du starter dagen så fint at selv kaffen blir stolt",
      "Hodet ditt har alt fått morgenkoppen sin",
      "I dag tenker du raskere enn sjefen rekker å si «møte»",
      "Fire nøtter unnagjort, og dagen har knapt strukket seg",
      "Morgenen fikk et skikkelig «god morgen» av deg",
      "Hvis fokus hadde en fanfare, hadde den spilt nå",
      "Selv mandagen nikker anerkjennende i dag",
      "Du begynte så ryddig at vekkerklokka kan ta pause",
      "Tankene dine har bedre humør enn innboksen",
      "Fire steg, null styr, én fin morgen",
      "Sjefen leter ennå etter koppen. Du er alt ferdig",
      "I dag tenker du så klart at kaffen bare kan klappe",
      "Morgenen skriver deg på listen over dem som våknet med en idé",
      "Settet er gjort, og dagen har ikke engang tatt av seg tøflene",
      "Hodet ditt åpnet vinduet og slapp lyset inn",
      "I dag stilte nøttene seg pent i kø",
      "Du begynte dagen så vennlig at kalenderen smiler",
      "Fire små seire før noen rekker å si god morgen",
      "Fokuset ditt har bedre rytme enn vekkerklokka",
      "Morgenen er stolt av deg, og det med rette",
      "I dag tenker du like pent som en godt trukket kaffe",
      "Settet er unnagjort, og du har fortsatt godt humør på lager",
      "Hvis dagen kunne bukke, hadde den gjort det nå",
      "Du begynte så rolig at hastverket gikk til side",
      "Fire nøtter, ett smil, null stress",
      "I dag kommer tankene dine inn i rommet før deg",
      "Morgenen fikk en gave: deg, alt klar",
      "Sjefen kan godt gjespe litt til. Du har alt oversikten",
      "Du begynte så pent at resten av dagen kan spasere",
      "Selv et tall nikker god morgen til deg i dag"
    ],
    en: [
      "You have started the day so well the coffee is taking notes",
      "Your head has already had its morning cup",
      "Today you think faster than a boss can say “meeting”",
      "Four puzzles done, and the day has barely stretched",
      "The morning just got a proper good morning from you",
      "If focus had a fanfare, it would be playing now",
      "Even Monday is nodding with respect",
      "You began so neatly the alarm clock can take a break",
      "Your thoughts are in a better mood than the inbox",
      "Four steps, no fuss, one lovely morning",
      "The boss is still looking for a mug. You are already done",
      "You are thinking so clearly the coffee can only applaud",
      "The morning has put you on the list of people who woke up with an idea",
      "The set is finished, and the day has not even taken its slippers off",
      "Your head opened a window and let the light in",
      "Today the puzzles lined up politely",
      "You began so kindly the calendar is smiling",
      "Four small wins before anyone can say good morning",
      "Your focus has a better rhythm than the alarm",
      "The morning is proud of you, and quite right too",
      "Today you think as smoothly as a well-made cup",
      "The set is behind you, and there is still good humour in the jar",
      "If the day could bow, it would bow now",
      "You began so calmly that hurry stepped aside",
      "Four puzzles, one smile, no rush",
      "Today your thoughts walk into the room ahead of you",
      "The morning got a present: you, already ready",
      "The boss can yawn a little longer. You have the lay of the land",
      "You began so nicely the rest of the day can stroll",
      "Even a number is waving good morning"
    ]
  };
  function complimentFor(lang, iso) {
    var list = CHEERS[lang] || CHEERS.en;
    var n = Math.abs(puzzleNumber(iso || LAUNCH));
    return list[(n - 1) % list.length];
  }
  function sloganFor(lang, iso) {
    var list = SLOGANS[lang] || SLOGANS.en;
    var n = Math.abs(puzzleNumber(iso || LAUNCH));
    return list[(n - 1) % list.length];
  }
  function teamBadges(lang, streak) {
    var bank = BADGES[lang] || BADGES.en;
    var out = [];
    if (streak >= 3) out.push(bank[3]);
    if (streak >= 7) out.push(bank[7]);
    if (streak >= 30) out.push(bank[30]);
    return out;
  }
  function bestGame(steps, iso) {
    var ids = ORDER.slice();
    var shift = Math.abs(puzzleNumber(iso || LAUNCH)) % ids.length;
    var ranked = ids.slice(shift).concat(ids.slice(0, shift));
    var best = null, bestMiss = 1e9, r, id, step, miss, i, ch;
    for (r = 0; r < ranked.length; r++) {
      id = ranked[r];
      step = steps && steps[id];
      if (!step || !step.solved) continue;
      miss = 0;
      for (i = 0; i < (step.emoji || "").length; i++) {
        ch = step.emoji.charAt(i);
        if (ch === "⬛" || ch === "🟨" || ch === "⬜") miss++;
      }
      if (miss < bestMiss) { bestMiss = miss; best = id; }
    }
    return best;
  }
  function titleFor(lang, game, iso, salt) {
    var bank = (TITLES[lang] || TITLES.en)[game || "none"] || TITLES.en.none;
    var n = Math.abs(puzzleNumber(iso || LAUNCH) - 1 + (salt | 0));
    return bank[n % bank.length];
  }
  function rotr(n, x) { return (x >>> n) | (x << (32 - n)); }
  function sha256Hex(str) {
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var bytes = [], i, s = String(str), c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 128) bytes.push(c);
      else if (c < 2048) bytes.push(192 | (c >> 6), 128 | (c & 63));
      else bytes.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64), off, a, b, c2, d, e, f, g, h, s0, s1, S0, S1, ch, maj, t1, t2;
    for (off = 0; off < bytes.length; off += 64) {
      for (i = 0; i < 16; i++) {
        w[i] = ((bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3]) >>> 0;
      }
      for (i = 16; i < 64; i++) {
        s0 = (rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3)) >>> 0;
        s1 = (rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10)) >>> 0;
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      a = H[0]; b = H[1]; c2 = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
      for (i = 0; i < 64; i++) {
        S1 = (rotr(6, e) ^ rotr(11, e) ^ rotr(25, e)) >>> 0;
        ch = ((e & f) ^ (~e & g)) >>> 0;
        t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        S0 = (rotr(2, a) ^ rotr(13, a) ^ rotr(22, a)) >>> 0;
        maj = ((a & b) ^ (a & c2) ^ (b & c2)) >>> 0;
        t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c2; c2 = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c2) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    var hex = "";
    for (i = 0; i < 8; i++) hex += ("00000000" + H[i].toString(16)).slice(-8);
    return hex;
  }
  function memberHandle(memberId, teamId) {
    return sha256Hex(String(memberId || "") + String(teamId || "")).slice(0, 12);
  }
  function teamLine(lang, people, days) {
    people = people | 0;
    days = days | 0;
    var who = people + " " + peopleWord(lang, people);
    var together = days + " " + daysWord(lang, days);
    if (lang === "pl") return "Wasz zespół: " + who + " · " + together + " razem";
    if (lang === "no") return "Laget deres: " + who + " · " + together + " sammen";
    return "Your team: " + who + " · " + together + " together";
  }

  return {
    LAUNCH: LAUNCH, ORDER: ORDER, osloDate: osloDate, localDate: localDate, shiftDate: shiftDate,
    puzzleNumber: puzzleNumber, marks: marks, readSaved: readSaved, countSolved: countSolved,
    allKnown: allKnown, nextOpen: nextOpen, bumpStreak: bumpStreak, formatTime: formatTime, shareText: shareText,
    points: points, chainLine: chainLine, passLine: passLine, chainUrl: chainUrl,
    teamQualifies: teamQualifies, teamStreak: teamStreak, teamLine: teamLine, memberHandle: memberHandle,
    sloganFor: sloganFor, complimentFor: complimentFor, teamBadges: teamBadges, bestGame: bestGame, titleFor: titleFor, SLOGANS: SLOGANS, CHEERS: CHEERS
  };
});
