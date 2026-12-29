/* Dagens tall / Number of the Day / Liczba dnia. */
(function () {
  "use strict";
  var L = window.TallLogic;
  var LANG = window.TALL_LANG === "en" || window.TALL_LANG === "pl" ? window.TALL_LANG : "no";
  var KEY = "tall.v1";
  var SB = "https://oqvqvpvlmmyxivqpaifl.supabase.co";
  var SB_KEY = "sb_publishable_qnC7OiwBa1HV7H9oBk4I9A_KUUHTOFG";
  var COPY = {
    no: {
      title: "Dagens tall", tag: "To små oppgaver · samme tall for alle", next: "Nye tall om {t}", puzzle: "Dagens tall #{n}",
      stage1: "1 av 2 · finn tallet som mangler", stage2: "2 av 2 · lag et sant regnestykke",
      tries: "{n} forsøk igjen", try1: "1 forsøk igjen",
      check: "Sjekk", cont: "Videre til regnestykket", share: "Del resultatet", challenge: "Utfordre en venn",
      mine: "Mine utfordringer", close: "Lukk", del: "Slett", enter: "Sjekk",
      warmSeq: ["Nærme. Tallet er rett i nærheten.", "Du kjenner rekken. Et forsøk til.", "Så tett. Tallene begynner å like deg."],
      warmEq: ["Nærme. De grønne tegnene er dine.", "Du kjenner regnestykket. En runde til.", "Så tett. Ligningen begynner å like deg."],
      gotSeq: ["Riktig tall. Du så mønsteret.", "Der satt det. Rekken la seg for deg.", "Så fint. Tallet var ditt."],
      missSeq: ["Nesten. Du var midt i den. Tallet var {n}.", "I morgen kjenner du denne igjen. Tallet var {n}.", "Hodet ditt varmet seg. Tallet var {n}."],
      gotEq: ["Der satt regnestykket. Du så det.", "Så fint. Ligningen la seg for deg.", "Der ja. Dagen din fikk en skikkelig start."],
      missEq: ["Nesten. Du var midt i det. Regnestykket var", "I morgen kjenner du dette igjen. Regnestykket var", "Hodet ditt varmet seg. Regnestykket var"],
      badEq: ["Nesten et sant regnestykke. Prøv igjen, dette teller ikke.", "Stilen sitter. Gjør det sant, så teller det.", "Så nær. Et sant regnestykke, og forsøket er ditt."],
      need: ["Fyll de siste rutene. Du er så nær.", "Nesten en hel linje. De siste tegnene venter.", "Åtte tegn, så stråler det."],
      shareWin: ["Se her. Regnestykket satt pent.", "Denne kan du vise frem.", "Tallene la seg, og det var ditt verk."],
      shareMiss: ["Nesten dagens tall. I morgen er det mitt.", "Så nær. Hodet mitt er alt i gang.", "En runde til i morgen, og det sitter."],
      copied: "Kopiert. Lim det inn hos en venn.",
      shareFail: "Delingen virker. Utfordringen ble ikke lagret akkurat nå.",
      played: "Spilt", win: "Seier", streak: "Serie", best: "Beste",
      bannerWin: "En venn utfordret deg til dagens tall. De klarte regnestykket på {s}. Klarer du det også?",
      bannerLose: "En venn prøvde dagens tall ({s}). Nå er det din tur, og du har et godt blikk for tall.",
      bannerOther: "Den utfordringen var til en annen dag. Her er dagens tall.",
      bannerMiss: "Vi fant ikke den utfordringen. Dagens tall er klare likevel.",
      bannerOff: "En venn sendte deg dagens tall. Detaljene kom ikke frem akkurat nå, men oppgaven er klar.",
      nick: "Navn på vennens liste (valgfritt)", nickPh: "Tomt felt blir Spiller 1", player: "Spiller", you: "Du",
      accepted: "{n} tok imot", accepted1: "1 tok imot", noneYet: "Ingen har svart ennå.",
      mineEmpty: "Når du deler et resultat, dukker det opp her, sammen med hvordan vennene dine gjorde det.",
      mineOff: "Utfordringene dine ligger lagret på denne telefonen. Listen er ikke tilgjengelig akkurat nå.",
      youWon1: "Du vant med 1 færre forsøk på regnestykket.", youWon: "Du vant med {n} færre forsøk på regnestykket.",
      they1: "De var kjappe. Du hang med, og det kler deg.", they: "De var kjappe. Du hang med, og det kler deg.",
      tie: "Dere landet på samme sted. Så fint å se.",
      youSolved: "Du klarte regnestykket. Så fint å se.",
      theySolved: "Vennen din klarte regnestykket. Du er rett bak, og det kler deg.", neither: "Dere var begge så nær. I morgen kjenner dere det.",
      sentFail: "Resultatet ditt ble ikke sendt. Vennen din ser det kanskje ikke.",
      love: "Spill laget av lidenskap", newResults: "Nye resultater"
    },
    en: {
      title: "Number of the Day", tag: "Two small tasks · the same numbers for everyone", next: "New numbers in {t}", puzzle: "Number of the Day #{n}",
      stage1: "1 of 2 · find the missing number", stage2: "2 of 2 · make a true equation",
      tries: "{n} tries left", try1: "1 try left",
      check: "Check", cont: "On to the equation", share: "Share result", challenge: "Challenge a friend",
      mine: "My challenges", close: "Close", del: "Delete", enter: "Check",
      warmSeq: ["Close. The number is right nearby.", "You can feel the row. One more go.", "So near. The numbers are starting to like you."],
      warmEq: ["Close. The green signs are yours.", "You can feel the equation. One more go.", "So near. The equation is starting to like you."],
      gotSeq: ["That's the number. You saw the pattern.", "There it sat. The row settled for you.", "Lovely. That number was yours."],
      missSeq: ["So close. You were right in it. The number was {n}.", "Tomorrow you will know this one. The number was {n}.", "Your head was warming up. The number was {n}."],
      gotEq: ["That's the equation. You saw it.", "Lovely. The equation settled for you.", "There. Your day just got a proper start."],
      missEq: ["So close. You were right in it. The equation was", "Tomorrow you will know this one. The equation was", "Your head was warming up. The equation was"],
      badEq: ["Almost a true equation. Try again, this one does not count.", "The style is there. Make it true, and the guess is yours.", "So near. A true equation, and the try counts."],
      need: ["Fill the last boxes. You are so close.", "Almost a full line. The last signs are waiting.", "Eight signs, then it shines."],
      shareWin: ["Look at this. The equation sat neatly.", "This one is worth showing.", "The numbers settled, and that was your doing."],
      shareMiss: ["Almost today's numbers. Tomorrow they are mine.", "So near. My head is already on it.", "One more morning and it sits."],
      copied: "Copied. Paste it to a friend.",
      shareFail: "Sharing still works. The challenge could not be saved just now.",
      played: "Played", win: "Win %", streak: "Streak", best: "Max",
      bannerWin: "A friend challenged you to today's numbers. They solved the equation in {s}. Can you?",
      bannerLose: "A friend had a go at today's numbers ({s}). Now it is your turn, and you have a good eye for figures.",
      bannerOther: "That challenge was for another day. Here are today's numbers.",
      bannerMiss: "We could not find that challenge. Today's numbers are ready anyway.",
      bannerOff: "A friend sent you today's numbers. The details did not load just now, but the puzzle is ready.",
      nick: "Name on their list (optional)", nickPh: "Leave this empty and you are Player 1", player: "Player", you: "You",
      accepted: "{n} accepted", accepted1: "1 accepted", noneYet: "No replies yet.",
      mineEmpty: "When you share a result, it shows up here, with how your friends did.",
      mineOff: "Your challenges are saved on this phone. The list is not available right now.",
      youWon1: "You won by 1 guess on the equation.", youWon: "You won by {n} guesses on the equation.",
      they1: "They were quick. You stayed with them, and it suits you.", they: "They were quick. You stayed with them, and it suits you.",
      tie: "You landed in the same place. Lovely to see.",
      youSolved: "You solved the equation. Lovely to see.",
      theySolved: "Your friend solved the equation. You are right behind, and it suits you.", neither: "You were both so close. Tomorrow you will know it.",
      sentFail: "Your result could not be sent. Your friend may not see it.",
      love: "Games made out of passion", newResults: "New results"
    },
    pl: {
      title: "Liczba dnia", tag: "Dwa małe zadania · te same liczby dla wszystkich", next: "Nowe liczby za {t}", puzzle: "Liczba dnia #{n}",
      stage1: "1 z 2 · znajdź brakującą liczbę", stage2: "2 z 2 · ułóż prawdziwe równanie",
      tries: "Zostały {n} próby", try1: "Została 1 próba",
      check: "Sprawdź", cont: "Dalej, do równania", share: "Udostępnij wynik", challenge: "Wyzwij znajomego",
      mine: "Moje wyzwania", close: "Zamknij", del: "Usuń", enter: "Sprawdź",
      warmSeq: ["Prawie. Liczba jest tuż obok.", "Czujesz ciąg. Jeszcze jedna próba.", "Tak blisko. Liczby zaczynają cię lubić."],
      warmEq: ["Prawie. Zielone znaki już są twoje.", "Czujesz równanie. Jeszcze jedna runda.", "Tak blisko. Równanie zaczyna cię lubić."],
      gotSeq: ["Dobra liczba. Udało się!", "Jest. Ciąg ułożył się.", "Pięknie. Ta liczba już jest."],
      missSeq: ["Prawie! Twój mózg dopiero się rozgrzewa — jutro go nie poznasz. Liczba to {n}.", "Jutro poznasz ten ciąg od drzwi. Liczba to {n}.", "Głowa już się budzi. Liczba to {n}."],
      gotEq: ["Takie jest równanie. Masz to!", "Pięknie. Równanie ułożyło się.", "Jest. Dzień dostał porządny początek."],
      missEq: ["Prawie! Twój mózg dopiero się rozgrzewa — jutro go nie poznasz. Równanie:", "Jutro poznasz to równanie od drzwi. Równanie:", "Głowa już się budzi. Równanie:"],
      badEq: ["Prawie prawdziwe równanie. Spróbuj jeszcze raz, ta próba się nie liczy.", "Styl już jest. Zrób je prawdziwe, a próba jest twoja.", "Tak blisko. Prawdziwe równanie, i próba się liczy."],
      need: ["Dopełnij ostatnie pola. Jesteś tak blisko.", "Prawie cała linia. Ostatnie znaki czekają.", "Osiem znaków, i już świeci."],
      shareWin: ["Popatrz. Równanie ułożyło się ładnie.", "Tym warto się pochwalić.", "Liczby usiadły, i to twoja robota."],
      shareMiss: ["Prawie liczba dnia. Jutro jest moja.", "Tak blisko. Głowa już pracuje.", "Jeszcze jeden poranek, i siądzie."],
      copied: "Skopiowane. Wklej to znajomemu.",
      shareFail: "Udostępnianie działa. Wyzwania nie udało się teraz zapisać.",
      played: "Rozegrane", win: "Wygrane", streak: "Seria", best: "Najlepsza",
      bannerWin: "Ktoś wyzwał cię do liczb dnia. Równanie udało im się w {s}. Też dasz radę?",
      bannerLose: "Ktoś już próbował liczb dnia ({s}). Teraz twoja kolej, a do liczb masz oko.",
      bannerOther: "To wyzwanie było na inny dzień. Oto liczby dnia.",
      bannerMiss: "Nie znaleźliśmy tego wyzwania. Liczby dnia i tak są gotowe.",
      bannerOff: "Ktoś wysłał ci liczby dnia. Szczegóły teraz nie doszły, ale zadanie jest gotowe.",
      nick: "Imię na liście znajomego (opcjonalnie)", nickPh: "Puste pole to Gracz 1", player: "Gracz", you: "Ty",
      accepted: "{n} przyjęło", accepted1: "1 przyjęło", noneYet: "Nikt jeszcze nie odpowiedział.",
      mineEmpty: "Gdy udostępnisz wynik, pojawi się tutaj, razem z tym, jak poszło znajomym.",
      mineOff: "Twoje wyzwania są zapisane na tym telefonie. Listy teraz nie da się otworzyć.",
      youWon1: "O 1 próbę mniej na równaniu.", youWon: "O {n} próby mniej na równaniu.", youWon5: "O {n} prób mniej na równaniu.",
      they1: "Szybko poszło. Krok w krok, i to pasuje.", they: "Szybko poszło. Krok w krok, i to pasuje.", they5: "Szybko poszło. Krok w krok, i to pasuje.",
      tie: "Wylądowaliście w tym samym miejscu. Miło patrzeć.",
      youSolved: "Tobie wyszło równanie. Miło patrzeć.",
      theySolved: "Innej osobie wyszło równanie. Tuż obok, i to pasuje.", neither: "Tak blisko z obu stron. Jutro to równanie będzie znajome.",
      sentFail: "Wynik nie został wysłany. Znajomy może go nie zobaczyć.",
      love: "Gry tworzone z pasji", newResults: "Nowe wyniki"
    }
  };
  var T = COPY[LANG];
  function pick(list, salt) {
    if (!list) return "";
    if (typeof list === "string") return list;
    var n = Math.abs((typeof num === "number" ? num : 1) + (salt || 0));
    return list[(n - 1) % list.length];
  }
  var PATH = LANG === "en" ? "/tall/en/" : LANG === "pl" ? "/tall/pl/" : "/tall/";
  var DIGITS = "1234567890";
  var OPS = ["+", "−", "×", "÷"];

  function $(id) { return document.getElementById(id); }
  function gc(path) {
    var tries = 0;
    (function send() {
      if (window.goatcounter && window.goatcounter.count) {
        try { window.goatcounter.count({ path: path, title: path, event: true }); } catch (e) {}
        return;
      }
      if (tries++ < 20) setTimeout(send, 250);
    })();
  }
  function cleanNick(s) { return String(s || "").replace(/[\u0000-\u001f\u007f<>&"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 16); }
  function fresh(date) { return { date: date, phase: "seq", seqGuesses: [], seqSolved: false, current: "", eqRows: [], eqSolved: false, started: false, counted: false }; }
  function load() {
    var blank = { nick: "", progress: null, stats: { played: 0, wins: 0, streak: 0, maxStreak: 0, lastWin: "", dist: [0, 0, 0, 0, 0, 0] }, challenges: [], submitted: {}, pending: null };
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
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var state = load();
  var stats = state.stats;
  var today = (window.S60Retention && S60Retention.playDate) ? S60Retention.playDate() : L.osloDate(new Date());
  if (!state.progress || state.progress.date !== today) state.progress = fresh(today);
  var progress = state.progress;
  var day = L.dayFor(today);
  var seq = day.sequence;
  var equation = day.equation;
  var num = day.number;
  var active = null, mineData = null, mineOff = false, busy = false;

  function fmtDur(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
  }
  function scoreLabel(won, guesses, max) { return (won ? guesses : "X") + "/" + max; }
  function shownStreak() {
    var y = L.shiftDate(today, -1);
    if (stats.lastWin === today || stats.lastWin === y) return stats.streak || 0;
    return 0;
  }
  function winPct() { return stats.played ? Math.round(100 * stats.wins / stats.played) : 0; }
  function pageUrl(id) { return "https://stop60.no" + PATH + (id ? ("?c=" + encodeURIComponent(id) + "&ref=share") : "?ref=share"); }
  function plGuess(n, one, few, many) {
    if (n === 1) return one;
    var a = n % 10, b = n % 100;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few.replace("{n}", n);
    return (many || few).replace("{n}", n);
  }
  function compare(sw, sg, won, guesses) {
    if (sw && won) {
      var d = guesses - sg;
      if (d > 0) return LANG === "pl" ? plGuess(d, T.youWon1, T.youWon, T.youWon5) : (d === 1 ? T.youWon1 : T.youWon.replace("{n}", d));
      if (d < 0) {
        var n = -d;
        return LANG === "pl" ? plGuess(n, T.they1, T.they, T.they5) : (n === 1 ? T.they1 : T.they.replace("{n}", n));
      }
      return T.tie;
    }
    if (sw && !won) return T.youSolved;
    if (!sw && won) return T.theySolved;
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
      method: "POST", headers: headers, body: JSON.stringify(body || {}),
      signal: ctl ? ctl.signal : undefined, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store"
    }).then(function (r) {
      clearTimeout(tm);
      return r.text().then(function (tx) {
        var j = null;
        try { j = tx ? JSON.parse(tx) : null; } catch (e) {}
        if (!r.ok) throw new Error("http " + r.status);
        if (typeof j === "string") { try { j = JSON.parse(j); } catch (e2) {} }
        return j;
      });
    }, function (e) { clearTimeout(tm); throw e; });
  }
  function rid() {
    var alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    var b = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < 12; i++) b[i] = Math.floor(Math.random() * 256);
    var s = "";
    for (var k = 0; k < 12; k++) s += alphabet[b[k] % 62];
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
  function triesLeft() { return 3 - progress.seqGuesses.length; }
  function renderSeq() {
    var box = $("seq");
    box.innerHTML = "";
    var terms = seq.terms;
    for (var i = 0; i < terms.length - 1; i++) {
      var s = document.createElement("span");
      s.textContent = String(terms[i]);
      box.appendChild(s);
    }
    var q = document.createElement("b");
    q.textContent = progress.phase === "seq" && progress.current ? progress.current : (progress.phase === "seq" ? "?" : String(seq.answer));
    if (progress.phase !== "seq") q.classList.add(progress.seqSolved ? "ok" : "bad");
    else if (progress.seqGuesses.length) {
      var last = progress.seqGuesses[progress.seqGuesses.length - 1];
      if (Math.abs(last - seq.answer) <= 3) q.classList.add("close");
    }
    box.appendChild(q);
    var chips = $("seqGuesses");
    if (!chips) {
      chips = document.createElement("div");
      chips.id = "seqGuesses";
      chips.className = "seq-tries";
      box.parentNode.insertBefore(chips, box.nextSibling);
    }
    chips.innerHTML = "";
    if (progress.phase === "seq" && progress.seqGuesses.length) {
      progress.seqGuesses.forEach(function (g) {
        var chip = document.createElement("span");
        chip.textContent = String(g);
        if (Math.abs(g - seq.answer) <= 3) chip.classList.add("close");
        chips.appendChild(chip);
      });
      chips.hidden = false;
    } else chips.hidden = true;
    var left = triesLeft();
    $("tries").textContent = progress.phase === "seq" ? (left === 1 ? T.try1 : T.tries.replace("{n}", left)) : "";
    var hint = $("hint");
    if (progress.phase === "seq" && progress.seqGuesses.length && !progress.seqSolved) {
      hint.hidden = false;
      hint.textContent = seq.hint[LANG];
    } else hint.hidden = true;
    var why = $("why");
    if (progress.phase !== "seq") {
      why.hidden = false;
      why.textContent = (progress.seqSolved ? pick(T.gotSeq) + " " : pick(T.missSeq).replace("{n}", seq.answer) + " ") + seq.why[LANG];
    } else why.hidden = true;
  }
  function rowEl(letters, fb, current) {
    var row = document.createElement("div");
    row.className = "guess" + (current ? " current" : "");
    var slotAt = current && !fb ? (letters ? letters.length : 0) : -1;
    for (var i = 0; i < L.EQ_LEN; i++) {
      var tile = document.createElement("div");
      var ch = letters && letters.charAt(i) ? letters.charAt(i) : "";
      tile.className = "tile" + (ch ? " filled" : "") + (fb ? " " + fb[i] : "") + (i === slotAt ? " slot" : "");
      tile.textContent = ch;
      row.appendChild(tile);
    }
    return row;
  }
  function renderBoard() {
    var board = $("board");
    board.innerHTML = "";
    if (progress.phase === "seq" || progress.phase === "bridge") { board.hidden = true; return; }
    board.hidden = false;
    for (var r = 0; r < 6; r++) {
      var letters = "", fb = null;
      var current = r === progress.eqRows.length && progress.phase === "eq";
      if (r < progress.eqRows.length) { letters = progress.eqRows[r].guess; fb = progress.eqRows[r].fb; }
      else if (current) letters = progress.current;
      board.appendChild(rowEl(letters, fb, current));
    }
  }
  function keyState() {
    var map = {};
    progress.eqRows.forEach(function (row) {
      for (var i = 0; i < row.guess.length; i++) {
        var ch = row.guess.charAt(i), fb = row.fb[i];
        if (map[ch] === "correct") continue;
        if (fb === "correct" || map[ch] !== "present") map[ch] = fb;
      }
    });
    return map;
  }
  function keyBtn(label, action, cls, wide, op) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "key" + (wide ? " wide" : "") + (op ? " op" : "") + (cls ? " " + cls : "");
    b.textContent = label;
    b.disabled = progress.phase !== "eq" && progress.phase !== "seq" && action !== "go";
    if (progress.phase === "seq" && OPS.indexOf(action) >= 0) b.disabled = true;
    if (progress.phase === "bridge" && action !== "go") b.disabled = true;
    b.addEventListener("click", function () { onAction(action); });
    return b;
  }
  function renderKeys() {
    var box = $("keys");
    box.innerHTML = "";
    if (progress.phase === "bridge") {
      var go = document.createElement("button");
      go.type = "button";
      go.className = "gold go";
      go.id = "goEq";
      go.textContent = T.cont;
      go.addEventListener("click", function () { onAction("go"); });
      box.appendChild(go);
      return;
    }
    if (progress.phase === "done") { box.hidden = true; return; }
    box.hidden = false;
    var st = progress.phase === "eq" ? keyState() : {};
    var top = document.createElement("div");
    top.className = "row";
    DIGITS.split("").forEach(function (d) { top.appendChild(keyBtn(d, d, st[d] || "")); });
    var mid = document.createElement("div");
    mid.className = "row";
    OPS.forEach(function (op) { mid.appendChild(keyBtn(op, op, st[op] || "", false, true)); });
    mid.appendChild(keyBtn("=", "=", st["="] || "", false, true));
    var bot = document.createElement("div");
    bot.className = "row";
    bot.appendChild(keyBtn(T.del, "del", "", true));
    var enter = keyBtn(T.enter, "enter", "", true);
    enter.classList.add("go");
    bot.appendChild(enter);
    box.appendChild(top);
    if (progress.phase !== "seq") box.appendChild(mid);
    box.appendChild(bot);
  }
  function renderStats(into) {
    into.innerHTML = "";
    [[String(stats.played || 0), T.played], [winPct() + "%", T.win], [String(shownStreak()), T.streak], [String(stats.maxStreak || 0), T.best]].forEach(function (pair) {
      var d = document.createElement("div");
      var strong = document.createElement("b");
      strong.textContent = pair[0];
      var s = document.createElement("span");
      s.textContent = pair[1];
      d.appendChild(strong);
      d.appendChild(s);
      into.appendChild(d);
    });
  }
  function renderAll() {
    renderMeta();
    $("stage").textContent = progress.phase === "eq" || progress.phase === "done" ? T.stage2 : T.stage1;
    document.body.classList.toggle("tall-eq", progress.phase === "eq" || progress.phase === "done");
    renderSeq();
    renderBoard();
    renderKeys();
    renderStats($("stats"));
  }

  function onAction(action) {
    if (action === "go") { progress.phase = "eq"; progress.current = ""; save(); renderAll(); return; }
    if (action === "del") { undo(); return; }
    if (action === "enter") { submit(); return; }
    addChar(action);
  }
  function addChar(ch) {
    if (progress.phase === "seq") {
      if (progress.current.length >= 4 || ch < "0" || ch > "9") return;
      if (!progress.started) { progress.started = true; gc("liczba-start"); }
      progress.current += ch;
    } else if (progress.phase === "eq") {
      if (progress.current.length >= L.EQ_LEN) return;
      if (!progress.started) { progress.started = true; gc("liczba-start"); }
      progress.current += ch;
    } else return;
    save();
    if (progress.phase === "seq") { renderSeq(); popSeq(); }
    else { renderBoard(); popEqTile(); }
  }
  function undo() {
    if ((progress.phase !== "seq" && progress.phase !== "eq") || !progress.current) return;
    progress.current = progress.current.slice(0, -1);
    save();
    if (progress.phase === "seq") renderSeq();
    else renderBoard();
  }
  function popSeq() {
    var box = $("seq");
    var target = box && box.querySelector("b");
    if (!target) return;
    target.classList.remove("pop");
    void target.offsetWidth;
    target.classList.add("pop");
  }
  function popEqTile() {
    var row = $("board") && $("board").querySelector(".guess.current");
    if (!row) return;
    var filled = row.querySelectorAll(".tile.filled");
    var last = filled[filled.length - 1];
    if (!last) return;
    last.classList.remove("pop");
    void last.offsetWidth;
    last.classList.add("pop");
  }
  function shakeEl(el) {
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
  }
  function setMsg(text, kind) {
    var msg = $("message");
    msg.textContent = text || "";
    msg.className = "msg" + (kind ? " " + kind : "");
  }
  function juiceEq(kind) {
    var rows = $("board") ? $("board").querySelectorAll(".guess") : [];
    var row = rows[progress.eqRows.length - 1];
    if (!row) return;
    row.querySelectorAll(".tile").forEach(function (tile, i) {
      tile.style.animationDelay = (i * 50) + "ms";
      tile.classList.add("reveal");
    });
    if (kind === "win") row.classList.add("win");
    else shakeEl(row);
  }
  function finishDay() {
    progress.phase = "done";
    progress.current = "";
    if (!progress.counted) {
      progress.counted = true;
      stats.played = (stats.played || 0) + 1;
      var won = progress.eqSolved;
      if (won) {
        var y = L.shiftDate(today, -1);
        stats.wins = (stats.wins || 0) + 1;
        stats.streak = stats.lastWin === y ? (stats.streak || 0) + 1 : 1;
        stats.lastWin = today;
        if (stats.streak > (stats.maxStreak || 0)) stats.maxStreak = stats.streak;
        var slot = progress.eqRows.length - 1;
        if (slot >= 0 && slot < 6) stats.dist[slot] = (stats.dist[slot] || 0) + 1;
        gc("liczba-win");
      } else {
        stats.streak = 0;
        gc("liczba-lose");
      }
    }
    save();
    renderAll();
    openEnd();
    sendResult();
  }
  function submitSeq() {
    if (!progress.current) { shakeEl($("seq")); return; }
    var guess = +progress.current;
    progress.current = "";
    if (guess === seq.answer) {
      progress.seqSolved = true;
      progress.seqGuesses.push(guess);
      progress.phase = "bridge";
      gc("liczba-seq-win");
    } else {
      progress.seqGuesses.push(guess);
      if (progress.seqGuesses.length >= 3) {
        progress.phase = "bridge";
        gc("liczba-seq-lose");
      }
    }
    save();
    renderAll();
    if (progress.seqSolved) {
      setMsg(pick(T.gotSeq, 2), "ok");
      popSeq();
    } else if (progress.phase === "seq") {
      var close = Math.abs(guess - seq.answer) <= 3;
      setMsg(pick(T.warmSeq, progress.seqGuesses.length), close ? "close" : "bad");
      shakeEl($("seq"));
    } else {
      shakeEl($("seq"));
    }
  }
  function submitEq() {
    if (progress.current.length !== L.EQ_LEN) {
      setMsg(pick(T.need, 1), "bad");
      shakeEl($("board").querySelector(".guess.current"));
      return;
    }
    if (!L.isTrueEquation(progress.current)) {
      setMsg(pick(T.badEq, 2), "bad");
      shakeEl($("board").querySelector(".guess.current"));
      return;
    }
    var guess = progress.current;
    var fb = L.evaluate(guess, equation);
    progress.eqRows.push({ guess: guess, fb: fb });
    progress.current = "";
    var won = fb.every(function (f) { return f === "correct"; });
    if (won) progress.eqSolved = true;
    if (progress.eqSolved || progress.eqRows.length >= 6) {
      save();
      renderAll();
      juiceEq(won ? "win" : "miss");
      setTimeout(finishDay, 420);
    } else {
      save();
      renderAll();
      juiceEq("miss");
      setMsg(pick(T.warmEq, progress.eqRows.length), "close");
    }
  }
  function submit() {
    if (busy) return;
    busy = true;
    if (progress.phase === "seq") submitSeq();
    else if (progress.phase === "eq") submitEq();
    busy = false;
  }

  function openEnd() {
    var dlg = $("end");
    $("endTitle").textContent = progress.eqSolved ? pick(T.gotEq) : pick(T.missEq);
    $("endAnswer").textContent = equation;
    $("endWhy").textContent = seq.why[LANG];
    $("endScore").textContent = T.puzzle.replace("{n}", num) + "  " + scoreLabel(progress.seqSolved, progress.seqGuesses.length, 3) + " · " + scoreLabel(progress.eqSolved, progress.eqRows.length, 6);
    $("endGrid").textContent = shareBody(null).split("\n\n")[1];
    renderStats($("endStats"));
    if (!dlg.open) dlg.showModal();
    if (window.S60Next && S60Next.show) {
      S60Next.show({ root: dlg.querySelector(".sheet"), ownShare: true, name: T.title, score: scoreLabel(progress.eqSolved, progress.eqRows.length, 6), grid: $("endGrid").textContent });
    }
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    return Promise.resolve(fallback());
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-999px";
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand("copy"); ta.remove(); return ok;
      } catch (e) { return false; }
    }
  }
  function shareBody(id) {
    var raw = shareBodyRaw(id);
    if (window.S60Retention) return S60Retention.decorateCard(raw, { name: T.title, url: pageUrl(id), slug: "tall" });
    return raw;
  }
  function shareBodyRaw(id) {
    var cheer = pick(progress.eqSolved ? T.shareWin : T.shareMiss, 3);
    return cheer + "\n" + L.shareText(T.title, num, progress.seqSolved, progress.seqGuesses.length, progress.eqSolved, progress.eqRows.map(function (r) { return r.fb; }), pageUrl(id));
  }
  function todayChallenge() {
    for (var i = 0; i < state.challenges.length; i++) if (state.challenges[i].date === today) return state.challenges[i];
    return null;
  }
  function ensureChallenge() {
    var have = todayChallenge();
    if (have) return Promise.resolve(have.id);
    function post(id) {
      return sb("liczba_challenges", {
        id: id, puzzle_date: today, lang: LANG,
        sharer_guesses: progress.eqSolved ? progress.eqRows.length : null,
        sharer_won: !!progress.eqSolved
      }, "return=minimal").then(function () { return id; });
    }
    return post(rid()).catch(function () { return post(rid()); }).then(function (id) {
      state.challenges.push({ id: id, date: today, guesses: progress.eqSolved ? progress.eqRows.length : null, won: !!progress.eqSolved, seen: 0 });
      save();
      gc("liczba-challenge-create");
      return id;
    }).catch(function () { return null; });
  }
  function doShare() {
    if (progress.phase !== "done") return;
    gc("liczba-share");
    ensureChallenge().then(function (id) {
      var text = shareBody(id);
      function told(copied) { if (!id) toast(T.shareFail); else if (copied) toast(T.copied); }
      if (navigator.share) {
        navigator.share({ title: T.title + " #" + num, text: text }).then(function () { told(false); }).catch(function (err) {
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
    if (kind === "live") p.textContent = (ch.sharer_won ? T.bannerWin : T.bannerLose).replace("{s}", scoreLabel(!!ch.sharer_won, ch.sharer_guesses, 6));
    else p.textContent = kind === "other" ? T.bannerOther : kind === "missing" ? T.bannerMiss : T.bannerOff;
    box.appendChild(p);
    if (kind === "live") {
      var lab = document.createElement("label");
      lab.textContent = T.nick;
      var input = document.createElement("input");
      input.maxLength = 16;
      input.value = state.nick || "";
      input.placeholder = T.nickPh;
      input.addEventListener("input", function () { state.nick = cleanNick(input.value); save(); });
      lab.appendChild(input);
      box.appendChild(lab);
    }
  }
  function bootChallenge() {
    var c = "";
    try { c = new URLSearchParams(location.search).get("c") || ""; } catch (e) { return; }
    if (!/^[0-9A-Za-z]{10,12}$/.test(c)) return;
    if (state.challenges.some(function (x) { return x.id === c; })) return;
    gc("liczba-challenge-open");
    sb("rpc/get_liczba_challenge", { ids: [c] }).then(function (rows) {
      rows = Array.isArray(rows) ? rows : [];
      var ch = null;
      for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i].id === c) ch = rows[i];
      if (!ch) { showBanner("missing"); return; }
      if (String(ch.puzzle_date).slice(0, 10) !== today) { showBanner("other"); return; }
      active = ch;
      showBanner("live", ch);
      if (progress.phase === "done") sendResult();
    }).catch(function () { showBanner("offline"); });
  }
  function sendResult() {
    if (!active || progress.phase !== "done") return;
    var id = active.id;
    if (state.submitted[id] === true || state.submitted[id] === "pending") return;
    var body = { challenge_id: id, nickname: cleanNick(state.nick), guesses: progress.eqSolved ? progress.eqRows.length : null, won: !!progress.eqSolved };
    state.submitted[id] = "pending";
    save();
    sb("liczba_challenge_results", body, "return=minimal").then(function () {
      state.submitted[id] = true; state.pending = null; save(); gc("liczba-challenge-result");
    }).catch(function () { delete state.submitted[id]; state.pending = body; save(); toast(T.sentFail); });
  }
  function retryPending() {
    var body = state.pending;
    if (!body || !body.challenge_id || state.submitted[body.challenge_id] === true) return;
    sb("liczba_challenge_results", body, "return=minimal").then(function () {
      state.submitted[body.challenge_id] = true; state.pending = null; save(); gc("liczba-challenge-result");
    }).catch(function () {});
  }
  function resultCount(rows) { var n = 0; (rows || []).forEach(function (c) { n += (c.results && c.results.length) || 0; }); return n; }
  function seenCount() { var n = 0; state.challenges.forEach(function (c) { n += c.seen || 0; }); return n; }
  function paintBadge() {
    var dot = $("dot");
    if (!mineData) { dot.hidden = true; return; }
    var extra = resultCount(mineData) - seenCount();
    dot.hidden = extra <= 0;
    if (extra > 0) { dot.textContent = String(extra); $("mineBtn").setAttribute("aria-label", T.mine + ", " + T.newResults); }
  }
  function pollMine() {
    var ids = state.challenges.map(function (c) { return c.id; }).filter(function (id) { return /^[0-9A-Za-z]{10,12}$/.test(id); }).slice(0, 50);
    if (!ids.length) { mineData = []; paintBadge(); return; }
    sb("rpc/get_liczba_challenge", { ids: ids }).then(function (rows) { mineOff = false; mineData = Array.isArray(rows) ? rows : []; paintBadge(); }).catch(function () { mineOff = true; mineData = null; paintBadge(); });
  }
  function openMine() {
    var list = $("mineList"), note = $("mineNote");
    list.innerHTML = "";
    note.textContent = mineOff ? T.mineOff : (state.challenges.length ? "" : T.mineEmpty);
    (mineData || []).slice().sort(function (a, b) { return String(b.puzzle_date).localeCompare(String(a.puzzle_date)); }).forEach(function (ch) {
      var li = document.createElement("li"), h = document.createElement("h3");
      var dayStr = String(ch.puzzle_date).slice(0, 10);
      var local = state.challenges.filter(function (c) { return c.id === ch.id; })[0];
      var won = local ? !!local.won : !!ch.sharer_won;
      var guesses = local && local.guesses != null ? local.guesses : ch.sharer_guesses;
      h.textContent = T.puzzle.replace("{n}", L.puzzleNumber(dayStr)) + " · " + dayStr + " · " + T.you + " " + scoreLabel(won, guesses, 6);
      li.appendChild(h);
      var results = ch.results || [];
      var sub = document.createElement("p");
      sub.textContent = results.length === 1 ? T.accepted1 : T.accepted.replace("{n}", results.length);
      li.appendChild(sub);
      if (!results.length) { var empty = document.createElement("p"); empty.textContent = T.noneYet; li.appendChild(empty); }
      else {
        var ul = document.createElement("ul");
        results.forEach(function (r, i) {
          var item = document.createElement("li");
          item.textContent = playerName(r.nickname, i, results) + " · " + scoreLabel(!!r.won, r.guesses, 6) + " · " + compare(won, won ? guesses : null, !!r.won, r.guesses);
          ul.appendChild(item);
        });
        li.appendChild(ul);
      }
      list.appendChild(li);
    });
    if (!$("mine").open) $("mine").showModal();
    if (mineData) {
      var byId = {};
      mineData.forEach(function (c) { byId[c.id] = (c.results && c.results.length) || 0; });
      state.challenges.forEach(function (c) { if (byId[c.id] != null) c.seen = byId[c.id]; });
      save(); paintBadge();
    }
  }
  function onKey(e) {
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SUMMARY") return;
    if ($("mine").open) return;
    if (e.key === "Backspace") { e.preventDefault(); undo(); return; }
    if (e.key === "Enter") { e.preventDefault(); submit(); return; }
    if (progress.phase === "seq" && /^[0-9]$/.test(e.key)) { e.preventDefault(); addChar(e.key); return; }
    if (progress.phase === "eq") {
      var map = { "*": "×", "/": "÷", "-": "−", "−": "−", "×": "×", "÷": "÷", "+": "+", "=": "=" };
      var ch = map[e.key] || (/^[0-9]$/.test(e.key) ? e.key : "");
      if (ch) { e.preventDefault(); addChar(ch); }
    }
  }
  function boot() {
    $("tag").textContent = T.tag;
    $("mineBtn").insertBefore(document.createTextNode(T.mine), $("dot"));
    $("tallShare").textContent = T.share;
    $("tallChallenge").textContent = T.challenge;
    $("endClose").textContent = T.close;
    $("mineClose").textContent = T.close;
    $("mineTitle").textContent = T.mine;
    $("overLove").textContent = T.love;
    renderAll();
    if (progress.phase === "done") openEnd();
    $("mineBtn").addEventListener("click", openMine);
    $("mineClose").addEventListener("click", function () { if ($("mine").open) $("mine").close(); });
    $("tallShare").addEventListener("click", doShare);
    $("tallChallenge").addEventListener("click", doShare);
    $("endClose").addEventListener("click", function () { if ($("end").open) $("end").close(); });
    document.addEventListener("keydown", onKey);
    setInterval(renderMeta, 1000);
    Object.keys(state.submitted).forEach(function (id) {
      if (state.submitted[id] === "pending" && !(state.pending && state.pending.challenge_id === id)) delete state.submitted[id];
    });
    bootChallenge();
    retryPending();
    pollMine();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
