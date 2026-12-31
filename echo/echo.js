/* Echo – daily colour sequence. © 2026 Stop60. */
(function () {
  "use strict";
  var L = window.EchoLogic;
  var LANG = window.ECHO_LANG === "en" || window.ECHO_LANG === "pl" ? window.ECHO_LANG : "no";
  var KEY = "echo.v1";
  var SB = "https://oqvqvpvlmmyxivqpaifl.supabase.co";
  var SB_KEY = "sb_publishable_qnC7OiwBa1HV7H9oBk4I9A_KUUHTOFG";
  var COLOURS = [
    { id: "1", hex: "#E23B3B", ink: "#fff", shape: "●" },
    { id: "2", hex: "#2F6BFF", ink: "#fff", shape: "▲" },
    { id: "3", hex: "#1FA971", ink: "#fff", shape: "■" },
    { id: "4", hex: "#F5C518", ink: "#2A1606", shape: "◆" },
    { id: "5", hex: "#9B4DCA", ink: "#fff", shape: "★" },
    { id: "6", hex: "#F0741A", ink: "#2A1606", shape: "♥" }
  ];
  var COPY = {
    no: {
      tag: "Dagens fargesekvens · 6 forsøk",
      next: "Ny oppgave om {t}",
      puzzle: "Echo #{n}",
      check: "Sjekk", undo: "Angre",
      help: "Slik spiller du", mine: "Mine utfordringer",
      legend: "<b>✓</b> rett plass · <b>◉</b> finnes · <b>×</b> finnes ikke",
      keys: "Taster 1–6, slettetast og Enter",
      played: "Spilt", win: "Seier", streak: "Serie", best: "Beste",
      dist: "Forsøk",
      need: ["Fem farger, så stråler det. Du er så nær.", "Fyll de siste. Du har allerede stilen.", "Nesten en hel rekke. De siste fargene venter på deg."],
      warm: ["Nærme. De grønne er allerede dine.", "Du kjenner mønsteret. En runde til.", "Så tett. Rekken begynner å like deg."],
      got: ["Der satt den. Du så den.", "Så fint. Fargene la seg pent for deg.", "Der ja. Dagen din fikk en skikkelig start."],
      miss: ["Nesten. Du var midt i den. Rekken var:", "I morgen kjenner du denne igjen. Rekken var:", "Du varmet opp øyet. Rekken var:"],
      shareWin: ["Se her. Echo satt pent.", "Denne kan du vise frem.", "Fargene la seg, og det var ditt verk."],
      shareMiss: ["Nesten Echo. I morgen er den min.", "Så nær. Øyet mitt er alt i gang.", "En runde til i morgen, og den sitter."],
      share: "Del resultatet", challenge: "Utfordre en venn",
      copied: "Kopiert. Lim det inn hos en venn.",
      shareFail: "Delingen virker. Utfordringen ble ikke lagret akkurat nå.",
      close: "Lukk", more: "Flere spill",
      helpTitle: "Slik spiller du",
      helpLead: "Gjett dagens rekke av fem farger. Du har seks forsøk. Fargen du valgte blir stående.",
      help1: "Grønt merke med hake: rett farge på rett plass.",
      help2: "Gult merke: fargen finnes i rekken, men et annet sted.",
      help3: "Grått kryss: fargen er ikke i rekken. Tomme ruter er de du ikke har fylt ennå.",
      helpOk: "Jeg er klar",
      example: "Eksempel, ikke dagens oppgave",
      colours: ["Rød", "Blå", "Grønn", "Gul", "Lilla", "Oransje"],
      absent: "ikke i rekken", present: "finnes et annet sted", correct: "rett plass", empty: "tom",
      statsTitle: "Din statistikk",
      bannerWin: "En venn utfordret deg til dagens Echo. De klarte det på {s}. Klarer du å slå det?",
      bannerLose: "En venn prøvde dagens Echo ({s}). Nå er det din tur, og du har et godt øye.",
      bannerOther: "Den utfordringen var til en annen dag. Her er dagens Echo.",
      bannerMiss: "Vi fant ikke den utfordringen. Dagens Echo er klar likevel.",
      bannerOff: "En venn sendte deg en utfordring. Detaljene kom ikke frem akkurat nå, men dagens Echo er klar.",
      nick: "Navn på vennens liste (valgfritt)",
      nickPh: "Tomt felt blir Spiller 1",
      player: "Spiller",
      you: "Du",
      accepted: "{n} tok imot",
      accepted1: "1 tok imot",
      noneYet: "Ingen har svart ennå.",
      mineEmpty: "Når du deler et resultat, dukker det opp her, sammen med hvordan vennene dine gjorde det.",
      mineOff: "Utfordringene dine ligger lagret på denne telefonen. Listen over vennenes resultater er ikke tilgjengelig akkurat nå.",
      mineTitle: "Mine utfordringer",
      youWon1: "Du vant med 1 færre forsøk.",
      youWon: "Du vant med {n} færre forsøk.",
      they1: "De var kjappe. Du hang med, og det kler deg.",
      they: "De var kjappe. Du hang med, og det kler deg.",
      tie: "Dere landet på samme sted. Så fint å se.",
      youSolved: "Du klarte den. Så fint å se.",
      theySolved: "Vennen din klarte den. Du er rett bak, og det kler deg.",
      neither: "Dere var begge så nær. I morgen kjenner dere den.",
      sentFail: "Resultatet ditt ble ikke sendt. Vennen din ser det kanskje ikke.",
      love: "Spill laget av lidenskap",
      newResults: "Nye resultater"
    },
    en: {
      tag: "Today's colour sequence · 6 guesses",
      next: "Next puzzle in {t}",
      puzzle: "Echo #{n}",
      check: "Check", undo: "Undo",
      help: "How to play", mine: "My challenges",
      legend: "<b>✓</b> right place · <b>◉</b> elsewhere · <b>×</b> not in the row",
      keys: "Keys 1–6, Backspace and Enter",
      played: "Played", win: "Win %", streak: "Streak", best: "Max",
      dist: "Guesses",
      need: ["Five colours, then it shines. You are so close.", "Fill the last ones. You already have the style.", "Almost a full row. The last colours are waiting for you."],
      warm: ["Close. The green ones are already yours.", "You can feel the pattern. One more go.", "So near. The row is starting to like you."],
      got: ["That's the one. You saw it.", "Lovely. The colours settled for you.", "There. Your day just got a proper start."],
      miss: ["So close. You were right in it. The row was:", "Tomorrow you will know this one. The row was:", "Your eye was warming up. The row was:"],
      shareWin: ["Look at this. Echo sat neatly.", "This one is worth showing.", "The colours settled, and that was your doing."],
      shareMiss: ["Almost Echo. Tomorrow it is mine.", "So near. My eye is already on it.", "One more morning and it sits."],
      share: "Share result", challenge: "Challenge a friend",
      copied: "Copied. Paste it to a friend.",
      shareFail: "Sharing still works. The challenge could not be saved just now.",
      close: "Close", more: "More games",
      helpTitle: "How to play",
      helpLead: "Guess today's row of five colours. You have six tries. The colour you picked stays on the tile.",
      help1: "A green tick: right colour, right place.",
      help2: "A yellow mark: the colour is in the row, somewhere else.",
      help3: "A grey cross: the colour is not in the row. Empty tiles are the ones you have not filled.",
      helpOk: "I'm ready",
      example: "An example, not today's puzzle",
      colours: ["Red", "Blue", "Green", "Yellow", "Purple", "Orange"],
      absent: "not in the row", present: "elsewhere in the row", correct: "right place", empty: "empty",
      statsTitle: "Your stats",
      bannerWin: "A friend challenged you to today's Echo. They got it in {s}. Can you beat it?",
      bannerLose: "A friend had a go at today's Echo ({s}). Now it is your turn, and you have a good eye.",
      bannerOther: "That challenge was for another day. Here is today's Echo.",
      bannerMiss: "We could not find that challenge. Today's Echo is ready anyway.",
      bannerOff: "A friend sent you a challenge. The details did not load just now, but today's Echo is ready.",
      nick: "Name on their list (optional)",
      nickPh: "Leave this empty and you are Player 1",
      player: "Player",
      you: "You",
      accepted: "{n} accepted",
      accepted1: "1 accepted",
      noneYet: "No replies yet.",
      mineEmpty: "When you share a result, it shows up here, with how your friends did.",
      mineOff: "Your challenges are saved on this phone. The list of friends' results is not available right now.",
      mineTitle: "My challenges",
      youWon1: "You won by 1 guess.",
      youWon: "You won by {n} guesses.",
      they1: "They were quick. You stayed with them, and it suits you.",
      they: "They were quick. You stayed with them, and it suits you.",
      tie: "You landed in the same place. Lovely to see.",
      youSolved: "You got it. Lovely to see.",
      theySolved: "Your friend got it. You are right behind, and it suits you.",
      neither: "You were both so close. Tomorrow you will know it.",
      sentFail: "Your result could not be sent. Your friend may not see it.",
      love: "Games made out of passion",
      newResults: "New results"
    },
    pl: {
      tag: "Dzisiejsza sekwencja kolorów · 6 prób",
      next: "Następna zagadka za {t}",
      puzzle: "Echo #{n}",
      check: "Sprawdź", undo: "Cofnij",
      help: "Jak grać", mine: "Moje wyzwania",
      legend: "<b>✓</b> dobre miejsce · <b>◉</b> jest gdzie indziej · <b>×</b> nie ma w rzędzie",
      keys: "Klawisze 1–6, Backspace i Enter",
      played: "Rozegrane", win: "Wygrane", streak: "Seria", best: "Najlepsza",
      dist: "Próby",
      need: ["Pięć kolorów, i już świeci. Jesteś tak blisko.", "Dopełnij ostatnie. Styl już masz.", "Prawie cały rząd. Ostatnie kolory czekają na ciebie."],
      warm: ["Prawie. Zielone już są twoje.", "Czujesz wzór. Jeszcze jedna runda.", "Tak blisko. Rząd zaczyna cię lubić."],
      got: ["To właśnie to. Udało się!", "Pięknie. Kolory ułożyły się.", "Jest. Dzień dostał porządny początek."],
      miss: ["Prawie! Dopiero rozgrzewka — jutro ten rząd będzie znajomy. Sekwencja to:", "Jutro ten rząd da się poznać od drzwi. Sekwencja to:", "Oko już się budzi. Sekwencja to:"],
      shareWin: ["Popatrz. Echo ułożyło się ładnie.", "Tym warto się pochwalić.", "Kolory usiadły, i to twoja robota."],
      shareMiss: ["Prawie Echo. Jutro jest moje.", "Tak blisko. Oko już pracuje.", "Jeszcze jeden poranek, i siądzie."],
      share: "Udostępnij wynik", challenge: "Wyzwij znajomego",
      copied: "Skopiowane. Wklej to znajomemu.",
      shareFail: "Udostępnianie działa. Wyzwania nie udało się teraz zapisać.",
      close: "Zamknij", more: "Więcej gier",
      helpTitle: "Jak grać",
      helpLead: "Odgadnij dzisiejszy rząd pięciu kolorów. Masz sześć prób. Wybrany kolor zostaje na kafelku.",
      help1: "Zielony haczyk: dobry kolor na dobrym miejscu.",
      help2: "Żółty znaczek: kolor jest w rzędzie, ale gdzie indziej.",
      help3: "Szary krzyżyk: koloru nie ma w rzędzie. Puste kafelki to te, których jeszcze brakuje.",
      helpOk: "Już gram",
      example: "Przykład, nie dzisiejsza zagadka",
      colours: ["Czerwony", "Niebieski", "Zielony", "Żółty", "Fioletowy", "Pomarańczowy"],
      absent: "nie ma w rzędzie", present: "jest gdzie indziej", correct: "dobre miejsce", empty: "pusty",
      statsTitle: "Twoje statystyki",
      bannerWin: "Ktoś wyzwał cię do dzisiejszego Echo. Udało im się w {s}. Pobijesz ten wynik?",
      bannerLose: "Ktoś już próbował dzisiejszego Echo ({s}). Teraz twoja kolej, a oko masz dobre.",
      bannerOther: "To wyzwanie było na inny dzień. Oto dzisiejsze Echo.",
      bannerMiss: "Nie znaleźliśmy tego wyzwania. Dzisiejsze Echo i tak jest gotowe.",
      bannerOff: "Ktoś wysłał ci wyzwanie. Szczegóły teraz nie doszły, ale dzisiejsze Echo jest gotowe.",
      nick: "Imię na liście znajomego (opcjonalnie)",
      nickPh: "Puste pole to Gracz 1",
      player: "Gracz",
      you: "Ty",
      accepted: "{n} przyjęło",
      accepted1: "1 przyjęło",
      noneYet: "Nikt jeszcze nie odpowiedział.",
      mineEmpty: "Gdy udostępnisz wynik, pojawi się tutaj, razem z tym, jak poszło znajomym.",
      mineOff: "Twoje wyzwania są zapisane na tym telefonie. Listy wyników znajomych nie da się teraz otworzyć.",
      mineTitle: "Moje wyzwania",
      youWon1: "O 1 próbę mniej.",
      youWon: "O {n} próby mniej.",
      youWon5: "O {n} prób mniej.",
      they1: "Szybko poszło. Krok w krok, i to pasuje.",
      they: "Szybko poszło. Krok w krok, i to pasuje.",
      they5: "Szybko poszło. Krok w krok, i to pasuje.",
      tie: "To samo miejsce. Miło patrzeć.",
      youSolved: "Tobie się udało. Miło patrzeć.",
      theySolved: "Komuś się udało. Tuż obok, i to pasuje.",
      neither: "Obie próby były tak blisko! Jutro ten rząd da się poznać.",
      sentFail: "Wynik nie został wysłany. Znajomy może go nie zobaczyć.",
      love: "Gry tworzone z pasji",
      newResults: "Nowe wyniki"
    }
  };
  var T = COPY[LANG];
  function pick(list, salt) {
    if (!list) return "";
    if (typeof list === "string") return list;
    var n = Math.abs((typeof num === "number" ? num : 1) + (salt || 0));
    return list[(n - 1) % list.length];
  }
  var HOME = LANG === "en" ? "/en/" : LANG === "pl" ? "/pl/" : "/";
  var PATH = LANG === "en" ? "/echo/en/" : LANG === "pl" ? "/echo/pl/" : "/echo/";

  function $(id) { return document.getElementById(id); }
  function colour(id) {
    for (var i = 0; i < COLOURS.length; i++) if (COLOURS[i].id === id) return COLOURS[i];
    return COLOURS[0];
  }
  function nameOf(id) { return T.colours[+id - 1] || id; }
  function gc(path) {
    if (window.s60GcCount) {
      try { window.s60GcCount(path, path); } catch (eQ) {}
      return;
    }
    var tries = 0;
    function send() {
      if (window.goatcounter && window.goatcounter.count) {
        try { window.goatcounter.count({ path: path, title: path, event: true }); } catch (e) {}
        return;
      }
      if (tries++ < 40) {
        setTimeout(send, 150);
        return;
      }
      try {
        var img = new Image();
        img.src = "https://jtaczala-games.goatcounter.com/count?p=" + encodeURIComponent(path) +
          "&t=" + encodeURIComponent(path) + "&e=true&rnd=" + Math.random().toString(36).slice(2, 7);
      } catch (e2) {}
    }
    send();
  }
  function load() {
    var blank = {
      helpSeen: false,
      nick: "",
      stats: { played: 0, wins: 0, streak: 0, maxStreak: 0, lastWin: "", dist: [0, 0, 0, 0, 0, 0] },
      progress: null,
      challenges: [],
      submitted: {},
      pending: null
    };
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!o || typeof o !== "object") return blank;
      o.stats = o.stats || blank.stats;
      if (!Array.isArray(o.stats.dist) || o.stats.dist.length !== 6) o.stats.dist = [0, 0, 0, 0, 0, 0];
      o.challenges = Array.isArray(o.challenges) ? o.challenges : [];
      o.submitted = o.submitted && typeof o.submitted === "object" ? o.submitted : {};
      o.nick = cleanNick(o.nick);
      return o;
    } catch (e) { return blank; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function cleanNick(s) {
    return String(s || "").replace(/[\u0000-\u001f\u007f<>&"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
  }
  function freshProgress(date) {
    return { date: date, rows: [], current: [], over: false, won: false, counted: false, started: false };
  }
  var state = load();
  var today = (window.S60Retention && S60Retention.playDate) ? S60Retention.playDate() : L.osloDate(new Date());
  if (!state.progress || state.progress.date !== today) state.progress = freshProgress(today);
  var progress = state.progress;
  var secret = L.sequenceFor(today);
  var num = L.puzzleNumber(today);
  var active = null;
  var mineData = null;
  var mineOff = false;
  var busy = false;

  function fmtDur(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(h) + ":" + p(m) + ":" + p(ss);
  }
  function scoreLabel(won, guesses) {
    return (won ? guesses : "X") + "/" + L.GUESSES;
  }
  function shownStreak() {
    if (window.S60Retention && S60Retention.streak) {
      var s = S60Retention.streak();
      return s && s.n ? s.n : 0;
    }
    var y = L.shiftDate(today, -1);
    if (state.stats.lastWin === today || state.stats.lastWin === y) return state.stats.streak || 0;
    return 0;
  }
  function shownBest() {
    if (window.S60Retention && S60Retention.streak) return S60Retention.streak().best || 0;
    return state.stats.maxStreak || 0;
  }
  function winPct() {
    if (!state.stats.played) return 0;
    return Math.round(100 * state.stats.wins / state.stats.played);
  }
  function pageUrl(id) {
    var seed = (window.S60Retention && S60Retention.osloDate) ? S60Retention.osloDate() : "";
    var q = id ? ("?c=" + encodeURIComponent(id) + "&challenge=" + encodeURIComponent(id) + "&ref=share") : ("?challenge=" + encodeURIComponent(seed || "daily") + "&ref=share");
    return "https://stop60.no" + PATH + q;
  }
  function shareBody(id) {
    var fbs = progress.rows.map(function (r) { return r.fb; });
    var cheer = pick(progress.won ? T.shareWin : T.shareMiss, 3);
    var text = cheer + "\n" + L.shareText(num, progress.won, progress.rows.length, fbs, pageUrl(id));
    if (window.S60Retention) text = S60Retention.decorateCard(text, { name: "Echo", url: pageUrl(id), slug: "echo" });
    return text;
  }
  function plGuess(n, one, few, many) {
    if (n === 1) return one;
    var mod10 = n % 10, mod100 = n % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few.replace("{n}", n);
    return (many || few).replace("{n}", n);
  }
  function compare(sharerWon, sharerGuesses, won, guesses) {
    if (sharerWon && won) {
      var d = guesses - sharerGuesses;
      if (d > 0) return LANG === "pl" ? plGuess(d, T.youWon1, T.youWon, T.youWon5) : (d === 1 ? T.youWon1 : T.youWon.replace("{n}", d));
      if (d < 0) {
        var a = -d;
        return LANG === "pl" ? plGuess(a, T.they1, T.they, T.they5) : (a === 1 ? T.they1 : T.they.replace("{n}", a));
      }
      return T.tie;
    }
    if (sharerWon && !won) return T.youSolved;
    if (!sharerWon && won) return T.theySolved;
    return T.neither;
  }
  function playerName(nick, i, results) {
    var n = cleanNick(nick);
    if (n) return n;
    var anon = 0;
    for (var k = 0; k <= i; k++) if (!cleanNick(results[k].nickname)) anon++;
    return T.player + " " + anon;
  }

  function sb(path, body, prefer) {
    var headers = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, Accept: "application/json" };
    if (body) headers["Content-Type"] = "application/json";
    if (prefer) headers.Prefer = prefer;
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var tm = ctl ? setTimeout(function () { ctl.abort(); }, 7000) : 0;
    return fetch(SB + "/rest/v1/" + path, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body || {}),
      signal: ctl ? ctl.signal : undefined,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store"
    }).then(function (r) {
      clearTimeout(tm);
      return r.text().then(function (tx) {
        var j = null;
        try { j = tx ? JSON.parse(tx) : null; } catch (e) {}
        if (!r.ok) throw new Error((j && (j.message || j.code)) || ("http " + r.status));
        if (typeof j === "string") { try { j = JSON.parse(j); } catch (e2) {} }
        return j;
      });
    }, function (e) { clearTimeout(tm); throw e; });
  }

  function rid() {
    var a = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    var b = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < 12; i++) b[i] = Math.floor(Math.random() * 256);
    var s = "";
    for (var k = 0; k < 12; k++) s += a[b[k] % 62];
    return s;
  }

  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.hidden = true; }, 2400);
  }

  function renderMeta() {
    $("puzzleLine").textContent = T.puzzle.replace("{n}", num);
    $("countLine").textContent = T.next.replace("{t}", fmtDur(L.msUntilNext(new Date())));
  }
  function renderStats(into) {
    into.innerHTML = "";
    var bits = [
      [String(state.stats.played || 0), T.played],
      [winPct() + "%", T.win],
      [String(shownStreak()), T.streak],
      [String(shownBest()), T.best]
    ];
    bits.forEach(function (b) {
      var d = document.createElement("div");
      var strong = document.createElement("b");
      strong.textContent = b[0];
      var s = document.createElement("span");
      s.textContent = b[1];
      d.appendChild(strong);
      d.appendChild(s);
      into.appendChild(d);
    });
  }
  function renderBars(into) {
    into.innerHTML = "";
    var max = 1;
    state.stats.dist.forEach(function (n) { if (n > max) max = n; });
    for (var i = 0; i < 6; i++) {
      var row = document.createElement("div");
      row.className = "bar";
      var lab = document.createElement("span");
      lab.textContent = String(i + 1);
      var track = document.createElement("i");
      var fill = document.createElement("b");
      fill.style.width = Math.round(100 * (state.stats.dist[i] || 0) / max) + "%";
      track.appendChild(fill);
      var n = document.createElement("span");
      n.textContent = String(state.stats.dist[i] || 0);
      row.appendChild(lab);
      row.appendChild(track);
      row.appendChild(n);
      into.appendChild(row);
    }
  }
  function tileLabel(id, fb) {
    if (!id) return T.empty;
    var bit = fb === "correct" ? T.correct : fb === "present" ? T.present : fb === "absent" ? T.absent : "";
    return nameOf(id) + (bit ? ", " + bit : "");
  }
  function makeTile(id, fb) {
    var el = document.createElement("div");
    el.className = "tile" + (id ? " filled" : " empty") + (fb ? " " + fb : "");
    el.setAttribute("role", "gridcell");
    if (id) {
      var c = colour(id);
      el.style.background = c.hex;
      el.style.color = c.ink;
      el.style.borderColor = c.hex;
      var numEl = document.createElement("span");
      numEl.className = "num";
      numEl.textContent = id;
      var shape = document.createElement("span");
      shape.className = "shape";
      shape.textContent = c.shape;
      el.appendChild(numEl);
      el.appendChild(shape);
      if (fb) {
        var pip = document.createElement("span");
        pip.className = "pip";
        pip.textContent = fb === "correct" ? "✓" : fb === "present" ? "◉" : "×";
        el.appendChild(pip);
      }
    }
    el.setAttribute("aria-label", tileLabel(id, fb));
    return el;
  }
  function renderBoard() {
    var board = $("board");
    board.innerHTML = "";
    for (var r = 0; r < L.GUESSES; r++) {
      var row = document.createElement("div");
      row.className = "row";
      row.setAttribute("role", "row");
      var guess = null;
      var fb = null;
      if (r < progress.rows.length) {
        guess = progress.rows[r].guess;
        fb = progress.rows[r].fb;
      } else if (r === progress.rows.length && !progress.over) {
        guess = progress.current;
      }
      for (var c = 0; c < L.LENGTH; c++) {
        var id = guess && guess[c] ? guess[c] : "";
        row.appendChild(makeTile(id, fb ? fb[c] : ""));
      }
      board.appendChild(row);
    }
  }
  function renderPalette() {
    var box = $("palette");
    box.innerHTML = "";
    var full = progress.over || progress.current.length >= L.LENGTH;
    COLOURS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "swatch";
      b.style.background = c.hex;
      b.style.color = c.ink;
      b.disabled = full;
      b.setAttribute("aria-label", nameOf(c.id) + " " + c.id);
      b.innerHTML = "<span>" + c.shape + "<small>" + c.id + "</small></span>";
      b.addEventListener("click", function () { addColour(c.id); });
      box.appendChild(b);
    });
    $("undo").disabled = progress.over || !progress.current.length;
    $("check").disabled = progress.over || progress.current.length !== L.LENGTH;
  }
  function renderAll() {
    renderMeta();
    renderBoard();
    renderPalette();
    renderStats($("stats"));
    renderBars($("bars"));
    $("more").hidden = !progress.over;
  }

  function sfx() { return window.EchoAudio || null; }
  function addColour(id) {
    if (progress.over || progress.current.length >= L.LENGTH) return;
    if (!progress.started) { progress.started = true; if (!window.__echoStarted) { window.__echoStarted = true; gc("echo-start"); } if (window.S60Retention) S60Retention.markPlayed("echo"); }
    progress.current.push(id);
    save();
    renderBoard();
    renderPalette();
    var A = sfx();
    if (A) { A.unlock(); A.playNote(id, 0); }
  }
  function undo() {
    if (progress.over || !progress.current.length) return;
    progress.current.pop();
    save();
    renderBoard();
    renderPalette();
    var A = sfx();
    if (A) { A.unlock(); A.playUndo(); }
  }
  function finish() {
    progress.over = true;
    progress.current = [];
    if (!progress.counted) {
      progress.counted = true;
      state.stats.played = (state.stats.played || 0) + 1;
      if (progress.won) {
        var y = L.shiftDate(today, -1);
        state.stats.wins = (state.stats.wins || 0) + 1;
        state.stats.streak = state.stats.lastWin === y ? (state.stats.streak || 0) + 1 : 1;
        state.stats.lastWin = today;
        if (state.stats.streak > (state.stats.maxStreak || 0)) state.stats.maxStreak = state.stats.streak;
        var slot = progress.rows.length - 1;
        if (slot >= 0 && slot < 6) state.stats.dist[slot] = (state.stats.dist[slot] || 0) + 1;
        gc("echo-win");
      } else {
        state.stats.streak = 0;
        gc("echo-lose");
      }
    }
    save();
    renderAll();
    if (progress.won && window.S60Retention) S60Retention.noteScore("echo", "daily", progress.rows.length, { lower: true });
    openEnd();
    sendResult();
  }
  function submit() {
    if (busy || progress.over) return;
    if (progress.current.length !== L.LENGTH) { $("message").textContent = pick(T.need, 1); return; }
    busy = true;
    var guess = progress.current.slice();
    var fb = L.evaluate(guess, secret);
    progress.rows.push({ guess: guess, fb: fb });
    progress.current = [];
    var won = fb.every(function (f) { return f === "correct"; });
    if (won) progress.won = true;
    $("message").textContent = won ? pick(T.got, 2) : pick(T.warm, progress.rows.length);
    var A = sfx();
    if (A) {
      A.unlock();
      if (won) A.playWin();
      else if (progress.rows.length >= L.GUESSES) A.playLose();
      else A.playCheck();
    }
    if (won || progress.rows.length >= L.GUESSES) finish();
    else { save(); renderAll(); }
    busy = false;
  }

  function openEnd() {
    var dlg = $("end");
    $("endTitle").textContent = progress.won ? pick(T.got) : pick(T.miss);
    $("endScore").textContent = T.puzzle.replace("{n}", num) + "  " + scoreLabel(progress.won, progress.rows.length);
    $("endGrid").textContent = progress.rows.map(function (r) { return L.emojiRow(r.fb); }).join("\n");
    var seq = $("endSeq");
    seq.innerHTML = "";
    if (!progress.won) {
      secret.forEach(function (id) {
        var i = document.createElement("i");
        i.style.background = colour(id).hex;
        i.title = nameOf(id);
        seq.appendChild(i);
      });
    }
    $("endCd").textContent = T.next.replace("{t}", fmtDur(L.msUntilNext(new Date())));
    renderStats($("endStats"));
    if (window.S60Retention) {
      S60Retention.onRematch(function () {
        if (window.EchoSprint && EchoSprint.start) EchoSprint.start();
      }, S60Retention.t("sprint"));
    }
    if (!dlg.open) dlg.showModal();
    if (window.S60Next && S60Next.show) {
      S60Next.show({
        root: dlg.querySelector(".sheet"),
        ownShare: true,
        name: "Echo",
        score: scoreLabel(progress.won, progress.rows.length),
        grid: $("endGrid").textContent
      });
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-999px";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e) { return false; }
    }
  }
  function todayChallenge() {
    var list = state.challenges || [];
    for (var i = 0; i < list.length; i++) if (list[i].date === today) return list[i];
    return null;
  }
  function ensureChallenge() {
    var have = todayChallenge();
    if (have) return Promise.resolve(have.id);
    var id = rid();
    var body = {
      id: id,
      puzzle_date: today,
      lang: LANG,
      sharer_guesses: progress.won ? progress.rows.length : null,
      sharer_won: !!progress.won
    };
    function post(attempt) {
      body.id = attempt;
      return sb("echo_challenges", body, "return=minimal").then(function () { return attempt; });
    }
    return post(id).catch(function () { return post(rid()); }).then(function (saved) {
      state.challenges.push({
        id: saved,
        date: today,
        guesses: body.sharer_guesses,
        won: !!progress.won,
        seen: 0
      });
      save();
      gc("echo-challenge-create");
      return saved;
    }).catch(function () { return null; });
  }
  function doShare() {
    if (!progress.over) return;
    gc("echo-share");
    ensureChallenge().then(function (id) {
      var text = shareBody(id);
      function told(copied) {
        if (!id) toast(T.shareFail);
        else if (copied) toast(T.copied);
      }
      if (navigator.share) {
        navigator.share({ title: "Echo #" + num, text: text }).then(function () { told(false); }).catch(function (err) {
          if (err && err.name === "AbortError") return;
          copyText(text).then(function (ok) { told(ok); });
        });
        return;
      }
      copyText(text).then(function (ok) { told(ok); });
    });
  }

  function showBanner(kind, ch) {
    var box = $("banner");
    box.hidden = false;
    box.innerHTML = "";
    var p = document.createElement("p");
    if (kind === "live") {
      var s = scoreLabel(!!ch.sharer_won, ch.sharer_guesses);
      p.textContent = (ch.sharer_won ? T.bannerWin : T.bannerLose).replace("{s}", s);
    } else if (kind === "other") p.textContent = T.bannerOther;
    else if (kind === "missing") p.textContent = T.bannerMiss;
    else p.textContent = T.bannerOff;
    box.appendChild(p);
    if (kind === "live") {
      var lab = document.createElement("label");
      lab.textContent = T.nick;
      var input = document.createElement("input");
      input.maxLength = 16;
      input.autocomplete = "nickname";
      input.spellcheck = false;
      input.placeholder = T.nickPh;
      input.value = state.nick || "";
      input.addEventListener("input", function () {
        state.nick = cleanNick(input.value);
        save();
      });
      lab.appendChild(input);
      box.appendChild(lab);
    }
  }
  function bootChallenge() {
    var c = "";
    try { c = new URLSearchParams(location.search).get("c") || ""; } catch (e) { return; }
    if (!/^[0-9A-Za-z]{10,12}$/.test(c)) return;
    if ((state.challenges || []).some(function (x) { return x.id === c; })) return;
    gc("echo-challenge-open");
    sb("rpc/get_echo_challenge", { ids: [c] }).then(function (rows) {
      rows = Array.isArray(rows) ? rows : [];
      var ch = null;
      for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i].id === c) ch = rows[i];
      if (!ch) { showBanner("missing"); return; }
      if (String(ch.puzzle_date).slice(0, 10) !== today) { showBanner("other"); return; }
      active = ch;
      showBanner("live", ch);
      if (progress.over) sendResult();
    }).catch(function () { showBanner("offline"); });
  }
  function sendResult() {
    if (!active || !progress.over) return;
    var id = active.id;
    if (state.submitted[id] === true || state.submitted[id] === "pending") return;
    var body = {
      challenge_id: id,
      nickname: cleanNick(state.nick),
      guesses: progress.won ? progress.rows.length : null,
      won: !!progress.won
    };
    state.submitted[id] = "pending";
    save();
    sb("echo_challenge_results", body, "return=minimal").then(function () {
      state.submitted[id] = true;
      state.pending = null;
      save();
      gc("echo-challenge-result");
    }).catch(function () {
      delete state.submitted[id];
      state.pending = body;
      save();
      toast(T.sentFail);
    });
  }
  function retryPending() {
    var body = state.pending;
    if (!body || !body.challenge_id) return;
    if (state.submitted[body.challenge_id] === true) { state.pending = null; save(); return; }
    sb("echo_challenge_results", body, "return=minimal").then(function () {
      state.submitted[body.challenge_id] = true;
      state.pending = null;
      save();
      gc("echo-challenge-result");
    }).catch(function () {});
  }

  function resultCount(rows) {
    var n = 0;
    (rows || []).forEach(function (c) { n += (c.results && c.results.length) || 0; });
    return n;
  }
  function seenCount() {
    var n = 0;
    (state.challenges || []).forEach(function (c) { n += c.seen || 0; });
    return n;
  }
  function paintBadge() {
    var dot = $("dot");
    if (!mineData) { dot.hidden = true; return; }
    var extra = resultCount(mineData) - seenCount();
    if (extra > 0) {
      dot.hidden = false;
      dot.textContent = String(extra);
      $("mineBtn").setAttribute("aria-label", T.mine + ", " + T.newResults);
    } else {
      dot.hidden = true;
      $("mineBtn").setAttribute("aria-label", T.mine);
    }
  }
  function pollMine() {
    var ids = (state.challenges || []).map(function (c) { return c.id; }).filter(function (id) {
      return /^[0-9A-Za-z]{10,12}$/.test(id);
    }).slice(0, 50);
    if (!ids.length) { mineData = []; paintBadge(); return; }
    sb("rpc/get_echo_challenge", { ids: ids }).then(function (rows) {
      mineOff = false;
      mineData = Array.isArray(rows) ? rows : [];
      paintBadge();
    }).catch(function () {
      mineOff = true;
      mineData = null;
      paintBadge();
    });
  }
  function markSeen() {
    var byId = {};
    (mineData || []).forEach(function (c) { byId[c.id] = (c.results && c.results.length) || 0; });
    (state.challenges || []).forEach(function (c) { if (byId[c.id] != null) c.seen = byId[c.id]; });
    save();
    paintBadge();
  }
  function openMine() {
    var dlg = $("mine");
    var list = $("mineList");
    var note = $("mineNote");
    list.innerHTML = "";
    if (mineOff) note.textContent = T.mineOff;
    else if (!state.challenges.length) note.textContent = T.mineEmpty;
    else note.textContent = "";
    var rows = (mineData || []).slice().sort(function (a, b) {
      return String(b.puzzle_date).localeCompare(String(a.puzzle_date));
    });
    rows.forEach(function (ch) {
      var li = document.createElement("li");
      var h = document.createElement("h3");
      var day = String(ch.puzzle_date).slice(0, 10);
      var local = state.challenges.filter(function (c) { return c.id === ch.id; })[0];
      var won = local ? !!local.won : !!ch.sharer_won;
      var guesses = local && local.guesses != null ? local.guesses : ch.sharer_guesses;
      h.textContent = "Echo #" + L.puzzleNumber(day) + " · " + day + " · " + T.you + " " + scoreLabel(won, guesses);
      li.appendChild(h);
      var results = ch.results || [];
      var sub = document.createElement("p");
      sub.className = "soft";
      sub.textContent = results.length === 1 ? T.accepted1 : T.accepted.replace("{n}", results.length);
      li.appendChild(sub);
      if (!results.length) {
        var empty = document.createElement("p");
        empty.className = "soft";
        empty.textContent = T.noneYet;
        li.appendChild(empty);
      } else {
        var ul = document.createElement("ul");
        results.forEach(function (r, i) {
          var item = document.createElement("li");
          var who = playerName(r.nickname, i, results);
          var line = who + " · " + scoreLabel(!!r.won, r.guesses);
          var cmp = compare(won, won ? guesses : null, !!r.won, r.guesses);
          item.textContent = line + " · " + cmp;
          ul.appendChild(item);
        });
        li.appendChild(ul);
      }
      list.appendChild(li);
    });
    if (!dlg.open) dlg.showModal();
    if (mineData) markSeen();
  }

  function fillHelp() {
    $("helpTitle").textContent = T.helpTitle;
    $("helpLead").textContent = T.helpLead;
    $("help1").textContent = T.help1;
    $("help2").textContent = T.help2;
    $("help3").textContent = T.help3;
    $("helpOk").textContent = T.helpOk;
    $("helpEx").textContent = T.example;
    var row = $("helpRow");
    var demo = [
      ["1", "correct"],
      ["2", "present"],
      ["3", "absent"],
      ["4", "present"],
      ["6", "absent"]
    ];
    demo.forEach(function (pair) { row.appendChild(makeTile(pair[0], pair[1])); });
  }
  function openHelp() {
    var dlg = $("help");
    if (!dlg.open) dlg.showModal();
  }
  function closeHelp() {
    state.helpSeen = true;
    save();
    if ($("help").open) $("help").close();
  }

  function onKey(e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if ($("help").open || $("mine").open) return;
    if (e.key >= "1" && e.key <= "6") { e.preventDefault(); addColour(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); undo(); }
    else if (e.key === "Enter") { e.preventDefault(); submit(); }
  }

  function boot() {
    document.title = document.title;
    $("tag").textContent = T.tag;
    $("legend").innerHTML = T.legend;
    $("keys").textContent = T.keys;
    $("undo").textContent = T.undo;
    $("check").textContent = T.check;
    $("helpBtn").textContent = T.help;
    $("mineBtn").insertBefore(document.createTextNode(T.mine), $("dot"));
    $("echoShare").textContent = T.share;
    $("echoChallenge").textContent = T.challenge;
    $("endClose").textContent = T.close;
    $("mineClose").textContent = T.close;
    $("mineTitle").textContent = T.mineTitle;
    $("overLove").textContent = T.love;
    $("moreLink").textContent = T.more;
    $("moreLink").href = HOME;
    $("board").setAttribute("aria-label", "Echo");
    fillHelp();
    renderAll();
    $("undo").addEventListener("click", undo);
    $("check").addEventListener("click", submit);
    $("helpBtn").addEventListener("click", openHelp);
    $("helpOk").addEventListener("click", closeHelp);
    $("mineBtn").addEventListener("click", openMine);
    $("mineClose").addEventListener("click", function () { if ($("mine").open) $("mine").close(); });
    $("echoShare").addEventListener("click", doShare);
    $("echoChallenge").addEventListener("click", doShare);
    $("endClose").addEventListener("click", function () { if ($("end").open) $("end").close(); });
    document.addEventListener("keydown", onKey);
    setInterval(renderMeta, 1000);
    /* Daily result stays closed until the player opens today's puzzle. */
    var fold = document.querySelector(".echo-daily-fold");
    if (fold) fold.open = !!(window.matchMedia && window.matchMedia("(min-width: 768px)").matches);
    Object.keys(state.submitted || {}).forEach(function (id) {
      if (state.submitted[id] === "pending" && !(state.pending && state.pending.challenge_id === id)) delete state.submitted[id];
    });
    bootChallenge();
    retryPending();
    if (window.requestIdleCallback) requestIdleCallback(function () { pollMine(); }, { timeout: 2500 });
    else setTimeout(pollMine, 1200);
    var c = "";
    try { c = new URLSearchParams(location.search).get("c") || ""; } catch (e) {}
    if (/^[0-9A-Za-z]{10,12}$/.test(c)) {
      document.querySelectorAll(".langs a").forEach(function (a) {
        var u = new URL(a.getAttribute("href"), location.origin);
        u.searchParams.set("c", c);
        a.setAttribute("href", u.pathname + u.search);
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
