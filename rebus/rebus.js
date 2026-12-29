/* Gjett rebusen / Guess the Rebus / Odgadnij rebus. © 2026 Stop60. */
(function () {
  "use strict";
  var L = window.RebusLogic;
  var PZ = window.RebusPuzzles;
  var LANG = window.REBUS_LANG === "en" || window.REBUS_LANG === "pl" ? window.REBUS_LANG : "no";
  var KEY = "rebus.v1";
  var SB = "https://oqvqvpvlmmyxivqpaifl.supabase.co";
  var SB_KEY = "sb_publishable_qnC7OiwBa1HV7H9oBk4I9A_KUUHTOFG";
  var COPY = {
    no: {
      title: "Gjett rebusen", tag: "Dagens rebus · 6 forsøk", next: "Ny rebus om {t}", puzzle: "Gjett rebusen #{n}",
      share: "Del resultatet", challenge: "Utfordre en venn", mine: "Mine utfordringer", close: "Lukk",
      short: ["Nesten et helt ord. Du har stilen.", "Et par bokstaver til, så sitter det.", "Fortsett. Ordet liker deg allerede."],
      warm: ["Nærme. De grønne bokstavene er dine.", "Du kjenner ordet. En runde til.", "Så tett. Rebusen begynner å like deg."],
      got: ["Der satt den. Du så den.", "Så fint. Ordet la seg pent for deg.", "Der ja. Dagen din fikk en skikkelig start."],
      miss: ["Nesten. Du var midt i den. Svaret var:", "I morgen kjenner du denne igjen. Svaret var:", "Du varmet opp øyet. Svaret var:"],
      shareWin: ["Se her. Rebusen satt pent.", "Denne kan du vise frem.", "Ordet la seg, og det var ditt verk."],
      shareMiss: ["Nesten i mål. I morgen er rebusen min.", "Så nær. Øyet mitt er alt i gang.", "En runde til i morgen, og den sitter."],
      copied: "Kopiert. Lim det inn hos en venn.",
      shareFail: "Delingen virker. Utfordringen ble ikke lagret akkurat nå.",
      played: "Spilt", win: "Seier", streak: "Serie", best: "Beste",
      bannerWin: "En venn utfordret deg til dagens rebus. De klarte det på {s}. Klarer du det også?",
      bannerLose: "En venn prøvde dagens rebus ({s}). Nå er det din tur, og du har et godt øye.",
      bannerOther: "Den utfordringen var til en annen dag. Her er dagens rebus.",
      bannerMiss: "Vi fant ikke den utfordringen. Dagens rebus er klar likevel.",
      bannerOff: "En venn sendte deg en rebus. Detaljene kom ikke frem akkurat nå, men dagens rebus er klar.",
      nick: "Navn på vennens liste (valgfritt)", nickPh: "Tomt felt blir Spiller 1", player: "Spiller", you: "Du",
      accepted: "{n} tok imot", accepted1: "1 tok imot", noneYet: "Ingen har svart ennå.",
      mineEmpty: "Når du deler et resultat, dukker det opp her, sammen med hvordan vennene dine gjorde det.",
      mineOff: "Utfordringene dine ligger lagret på denne telefonen. Listen over vennenes resultater er ikke tilgjengelig akkurat nå.",
      youWon1: "Du vant med 1 færre forsøk.", youWon: "Du vant med {n} færre forsøk.",
      they1: "De var kjappe. Du hang med, og det kler deg.", they: "De var kjappe. Du hang med, og det kler deg.",
      tie: "Dere landet på samme sted. Så fint å se.",
      youSolved: "Du klarte den. Så fint å se.",
      theySolved: "Vennen din klarte den. Du er rett bak, og det kler deg.", neither: "Dere var begge så nær. I morgen kjenner dere den.",
      sentFail: "Resultatet ditt ble ikke sendt. Vennen din ser det kanskje ikke.",
      love: "Spill laget av lidenskap", enter: "Sjekk", answerPh: "Skriv svaret", newResults: "Nye resultater"
    },
    en: {
      title: "Guess the Rebus", tag: "Today's rebus · 6 guesses", next: "Next rebus in {t}", puzzle: "Guess the Rebus #{n}",
      share: "Share result", challenge: "Challenge a friend", mine: "My challenges", close: "Close",
      short: ["Almost a whole word. You already have the style.", "A few letters more and it sits.", "Keep going. The word already likes you."],
      warm: ["Close. The green letters are yours.", "You can feel the word. One more go.", "So near. The rebus is starting to like you."],
      got: ["That's the one. You saw it.", "Lovely. The word settled for you.", "There. Your day just got a proper start."],
      miss: ["So close. You were right in it. The answer was:", "Tomorrow you will know this one. The answer was:", "Your eye was warming up. The answer was:"],
      shareWin: ["Look at this. The rebus sat neatly.", "This one is worth showing.", "The word settled, and that was your doing."],
      shareMiss: ["Almost the rebus. Tomorrow it is mine.", "So near. My eye is already on it.", "One more morning and it sits."],
      copied: "Copied. Paste it to a friend.",
      shareFail: "Sharing still works. The challenge could not be saved just now.",
      played: "Played", win: "Win %", streak: "Streak", best: "Max",
      bannerWin: "A friend challenged you to today's rebus. They got it in {s}. Can you get it too?",
      bannerLose: "A friend had a go at today's rebus ({s}). Now it is your turn, and you have a good eye.",
      bannerOther: "That challenge was for another day. Here is today's rebus.",
      bannerMiss: "We could not find that challenge. Today's rebus is ready anyway.",
      bannerOff: "A friend sent you a rebus. The details did not load just now, but today's rebus is ready.",
      nick: "Name on their list (optional)", nickPh: "Leave this empty and you are Player 1", player: "Player", you: "You",
      accepted: "{n} accepted", accepted1: "1 accepted", noneYet: "No replies yet.",
      mineEmpty: "When you share a result, it shows up here, with how your friends did.",
      mineOff: "Your challenges are saved on this phone. The list of friends' results is not available right now.",
      youWon1: "You won by 1 guess.", youWon: "You won by {n} guesses.",
      they1: "They were quick. You stayed with them, and it suits you.", they: "They were quick. You stayed with them, and it suits you.",
      tie: "You landed in the same place. Lovely to see.",
      youSolved: "You got it. Lovely to see.",
      theySolved: "Your friend got it. You are right behind, and it suits you.", neither: "You were both so close. Tomorrow you will know it.",
      sentFail: "Your result could not be sent. Your friend may not see it.",
      love: "Games made out of passion", enter: "Check", answerPh: "Type the answer", newResults: "New results"
    },
    pl: {
      title: "Odgadnij rebus", tag: "Dzisiejszy rebus · 6 prób", next: "Następny rebus za {t}", puzzle: "Odgadnij rebus #{n}",
      share: "Udostępnij wynik", challenge: "Wyzwij znajomego", mine: "Moje wyzwania", close: "Zamknij",
      short: ["Prawie całe słowo. Styl już masz.", "Jeszcze kilka liter, i siądzie.", "Dalej. Słowo już cię lubi."],
      warm: ["Prawie. Zielone litery już są twoje.", "Czujesz słowo. Jeszcze jedna runda.", "Tak blisko. Rebus zaczyna cię lubić."],
      got: ["To właśnie to. Udało się!", "Pięknie. Słowo ułożyło się.", "Jest. Dzień dostał porządny początek."],
      miss: ["Prawie! Twój mózg dopiero się rozgrzewa — jutro go nie poznasz. Odpowiedź:", "Jutro poznasz to słowo od drzwi. Odpowiedź:", "Oko już się budzi. Odpowiedź:"],
      shareWin: ["Popatrz. Rebus ułożył się ładnie.", "Tym warto się pochwalić.", "Słowo usiadło, i to twoja robota."],
      shareMiss: ["Prawie rebus. Jutro jest mój.", "Tak blisko. Oko już pracuje.", "Jeszcze jeden poranek, i siądzie."],
      copied: "Skopiowane. Wklej to znajomemu.",
      shareFail: "Udostępnianie działa. Wyzwania nie udało się teraz zapisać.",
      played: "Rozegrane", win: "Wygrane", streak: "Seria", best: "Najlepsza",
      bannerWin: "Ktoś wyzwał cię do dzisiejszego rebusu. Udało im się w {s}. Też dasz radę?",
      bannerLose: "Ktoś już próbował dzisiejszego rebusu ({s}). Teraz twoja kolej, a oko masz dobre.",
      bannerOther: "To wyzwanie było na inny dzień. Oto dzisiejszy rebus.",
      bannerMiss: "Nie znaleźliśmy tego wyzwania. Dzisiejszy rebus i tak jest gotowy.",
      bannerOff: "Ktoś wysłał ci rebus. Szczegóły teraz nie doszły, ale dzisiejszy rebus jest gotowy.",
      nick: "Imię na liście znajomego (opcjonalnie)", nickPh: "Puste pole to Gracz 1", player: "Gracz", you: "Ty",
      accepted: "{n} przyjęło", accepted1: "1 przyjęło", noneYet: "Nikt jeszcze nie odpowiedział.",
      mineEmpty: "Gdy udostępnisz wynik, pojawi się tutaj, razem z tym, jak poszło znajomym.",
      mineOff: "Twoje wyzwania są zapisane na tym telefonie. Listy wyników znajomych nie da się teraz otworzyć.",
      youWon1: "O 1 próbę mniej.", youWon: "O {n} próby mniej.", youWon5: "O {n} prób mniej.",
      they1: "Szybko poszło. Krok w krok, i to pasuje.", they: "Szybko poszło. Krok w krok, i to pasuje.", they5: "Szybko poszło. Krok w krok, i to pasuje.",
      tie: "Wylądowaliście w tym samym miejscu. Miło patrzeć.",
      youSolved: "Tobie się udało. Miło patrzeć.",
      theySolved: "Znajomej osobie się udało. Tuż obok, i to pasuje.", neither: "Tak blisko z obu stron. Jutro to słowo będzie znajome.",
      sentFail: "Wynik nie został wysłany. Znajomy może go nie zobaczyć.",
      love: "Gry tworzone z pasji", enter: "Sprawdź", answerPh: "Wpisz odpowiedź", newResults: "Nowe wyniki"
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
  var PATH = LANG === "en" ? "/rebus/en/" : LANG === "pl" ? "/rebus/pl/" : "/rebus/";
  var LIST = PZ[LANG];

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
  function cleanNick(s) {
    return String(s || "").replace(/[\u0000-\u001f\u007f<>&"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
  }
  function blankStats() { return { played: 0, wins: 0, streak: 0, maxStreak: 0, lastWin: "", dist: [0, 0, 0, 0, 0, 0] }; }
  function load() {
    var blank = { nick: "", byLang: {}, challenges: [], submitted: {}, pending: null };
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!o || typeof o !== "object") return blank;
      o.byLang = o.byLang && typeof o.byLang === "object" ? o.byLang : {};
      o.challenges = Array.isArray(o.challenges) ? o.challenges : [];
      o.submitted = o.submitted && typeof o.submitted === "object" ? o.submitted : {};
      o.nick = cleanNick(o.nick);
      return o;
    } catch (e) { return blank; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function fresh(date) { return { date: date, rows: [], current: "", over: false, won: false, counted: false, started: false }; }

  var state = load();
  var today = (window.S60Retention && S60Retention.playDate) ? S60Retention.playDate() : L.osloDate(new Date());
  if (!state.byLang[LANG]) state.byLang[LANG] = { stats: blankStats(), progress: null };
  var stats = state.byLang[LANG].stats || blankStats();
  state.byLang[LANG].stats = stats;
  if (!Array.isArray(stats.dist) || stats.dist.length !== 6) stats.dist = [0, 0, 0, 0, 0, 0];
  if (!state.byLang[LANG].progress || state.byLang[LANG].progress.date !== today) state.byLang[LANG].progress = fresh(today);
  var progress = state.byLang[LANG].progress;
  var picked = L.puzzleFor(LIST, today);
  var puzzle = picked.puzzle;
  var answer = puzzle.answer;
  var num = picked.number;
  var active = null;
  var mineData = null;
  var mineOff = false;
  var busy = false;
  var composing = false;

  function fmtDur(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
  }
  function scoreLabel(won, guesses) { return (won ? guesses : "X") + "/" + L.GUESSES; }
  function shownStreak() {
    var y = L.shiftDate(today, -1);
    if (stats.lastWin === today || stats.lastWin === y) return stats.streak || 0;
    return 0;
  }
  function winPct() { return stats.played ? Math.round(100 * stats.wins / stats.played) : 0; }
  function pageUrl(id) {
    return "https://stop60.no" + PATH + (id ? ("?c=" + encodeURIComponent(id) + "&ref=share") : "?ref=share");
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
  function lettersOnly(text) {
    return L.lettersOnly(text, LANG, answer.length);
  }
  function guessInput() { return $("guess"); }
  function syncGuess() {
    var input = guessInput();
    var form = $("guessForm");
    if (form) form.hidden = !!progress.over;
    if (!input) return;
    input.disabled = !!progress.over;
    input.maxLength = 24;
    if (input.value !== progress.current) input.value = progress.current;
    var submitBtn = $("guessSubmit");
    if (submitBtn) submitBtn.disabled = !!progress.over;
  }
  function focusGuess() {
    var input = guessInput();
    if (!input || input.disabled || progress.over) return;
    try { input.focus({ preventScroll: false }); } catch (e) { input.focus(); }
  }
  function setCurrent(next) {
    if (progress.over) return;
    next = lettersOnly(next);
    if (next && !progress.started) { progress.started = true; gc("rebus-start"); }
    progress.current = next;
    save();
    renderBoard();
    syncGuess();
    popLastTile();
  }

  function renderMeta() {
    $("puzzleLine").textContent = T.puzzle.replace("{n}", num);
    $("countLine").textContent = T.next.replace("{t}", fmtDur(L.msUntilNext(new Date())));
  }
  function renderRebus() {
    var box = $("rebus");
    box.innerHTML = "";
    function sign(ch) {
      var op = document.createElement("span");
      op.className = "op";
      op.textContent = ch;
      box.appendChild(op);
    }
    function letters(s) {
      var el = document.createElement("span");
      el.className = "letters";
      el.textContent = s;
      box.appendChild(el);
    }
    puzzle.parts.forEach(function (p, i) {
      var prev = i > 0 ? puzzle.parts[i - 1].k : "";
      if (p.k === "e") {
        if (prev === "e" || prev === "p") sign("+");
        var card = document.createElement("span");
        card.className = "pic";
        var em = document.createElement("span");
        em.className = "emoji";
        em.textContent = p.g;
        em.setAttribute("role", "img");
        em.setAttribute("aria-label", p.g);
        card.appendChild(em);
        box.appendChild(card);
      } else if (p.k === "m") {
        sign("−");
        letters(p.s);
      } else if (p.k === "p") {
        if (i > 0) sign("+");
        letters(p.s);
      }
    });
    var hint = $("hint");
    if (hint) {
      hint.hidden = !puzzle.hint;
      hint.textContent = puzzle.hint || "";
    }
  }
  function rowEl(letters, fb, current) {
    var row = document.createElement("div");
    row.className = "guess" + (current ? " current" : "");
    row.setAttribute("role", "row");
    var slotAt = current && !fb ? (letters ? letters.length : 0) : -1;
    for (var i = 0; i < answer.length; i++) {
      var tile = document.createElement("div");
      var ch = letters && letters[i] ? letters[i] : "";
      tile.className = "tile" + (ch ? " filled" : "") + (fb ? " " + fb[i] : "") + (i === slotAt ? " slot" : "");
      tile.textContent = ch;
      tile.setAttribute("role", "gridcell");
      row.appendChild(tile);
    }
    return row;
  }
  function renderBoard() {
    var board = $("board");
    board.innerHTML = "";
    for (var r = 0; r < L.GUESSES; r++) {
      var letters = "", fb = null;
      var current = r === progress.rows.length && !progress.over;
      if (r < progress.rows.length) {
        letters = progress.rows[r].guess;
        fb = progress.rows[r].fb;
      } else if (current) letters = progress.current;
      board.appendChild(rowEl(letters, fb, current));
    }
  }
  function renderStats(into) {
    into.innerHTML = "";
    [[String(stats.played || 0), T.played], [winPct() + "%", T.win], [String(shownStreak()), T.streak], [String(stats.maxStreak || 0), T.best]].forEach(function (b) {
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
  function renderAll() {
    renderMeta();
    renderRebus();
    renderBoard();
    syncGuess();
    renderStats($("stats"));
    var explain = $("explain");
    if (progress.over) {
      explain.hidden = false;
      explain.textContent = answer + " — " + puzzle.why;
    } else explain.hidden = true;
  }

  function addLetter(ch) {
    if (progress.over) return;
    setCurrent(progress.current + ch);
  }
  function undo() {
    if (progress.over || !progress.current) return;
    setCurrent(progress.current.slice(0, -1));
  }
  function finish() {
    progress.over = true;
    progress.current = "";
    if (!progress.counted) {
      progress.counted = true;
      stats.played = (stats.played || 0) + 1;
      if (progress.won) {
        var y = L.shiftDate(today, -1);
        stats.wins = (stats.wins || 0) + 1;
        stats.streak = stats.lastWin === y ? (stats.streak || 0) + 1 : 1;
        stats.lastWin = today;
        if (stats.streak > (stats.maxStreak || 0)) stats.maxStreak = stats.streak;
        var slot = progress.rows.length - 1;
        if (slot >= 0 && slot < 6) stats.dist[slot] = (stats.dist[slot] || 0) + 1;
        gc("rebus-win");
      } else {
        stats.streak = 0;
        gc("rebus-lose");
      }
    }
    save();
    renderAll();
    juiceGuess(progress.won ? "win" : "miss");
    var input = guessInput();
    if (input) input.blur();
    openEnd();
    sendResult();
  }
  function submit() {
    if (busy || progress.over) return;
    syncGuess();
    if (progress.current.length !== answer.length) {
      $("message").textContent = pick(T.short, 1) + " " + progress.current.length + "/" + answer.length;
      shakeCurrent();
      focusGuess();
      return;
    }
    busy = true;
    var guess = progress.current;
    var fb = L.evaluate(guess, answer);
    progress.rows.push({ guess: guess, fb: fb });
    progress.current = "";
    var won = fb.every(function (f) { return f === "correct"; });
    if (won) progress.won = true;
    $("message").textContent = won ? pick(T.got, 2) : pick(T.warm, progress.rows.length);
    if (progress.won || progress.rows.length >= L.GUESSES) {
      save();
      renderAll();
      juiceGuess(won ? "win" : "miss");
      setTimeout(function () { finish(); busy = false; }, 420);
    } else {
      save();
      renderAll();
      juiceGuess("miss");
      focusGuess();
      busy = false;
    }
  }
  function popLastTile() {
    var row = $("board") && $("board").querySelector(".guess.current");
    if (!row) return;
    var filled = row.querySelectorAll(".tile.filled");
    var last = filled[filled.length - 1];
    if (!last) return;
    last.classList.remove("pop");
    void last.offsetWidth;
    last.classList.add("pop");
  }
  function shakeCurrent() {
    var row = $("board") && $("board").querySelector(".guess.current");
    if (!row) return;
    row.classList.remove("shake");
    void row.offsetWidth;
    row.classList.add("shake");
  }
  function juiceGuess(kind) {
    var rows = $("board") ? $("board").querySelectorAll(".guess") : [];
    var row = rows[progress.rows.length - 1];
    if (!row) return;
    row.querySelectorAll(".tile").forEach(function (tile, i) {
      tile.style.animationDelay = (i * 60) + "ms";
      tile.classList.add("reveal");
    });
    if (kind === "win") row.classList.add("win");
    else {
      row.classList.remove("shake");
      void row.offsetWidth;
      row.classList.add("shake");
    }
  }

  function openEnd() {
    var dlg = $("end");
    $("endTitle").textContent = progress.won ? pick(T.got) : pick(T.miss);
    $("endAnswer").textContent = answer;
    $("endWhy").textContent = puzzle.why;
    $("endScore").textContent = T.puzzle.replace("{n}", num) + "  " + scoreLabel(progress.won, progress.rows.length);
    $("endGrid").textContent = progress.rows.map(function (r) { return L.emojiRow(r.fb); }).join("\n");
    renderStats($("endStats"));
    if (!dlg.open) dlg.showModal();
    if (window.S60Next && S60Next.show) {
      S60Next.show({
        root: dlg.querySelector(".sheet"),
        ownShare: true,
        name: T.title,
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
    for (var i = 0; i < state.challenges.length; i++) if (state.challenges[i].date === today) return state.challenges[i];
    return null;
  }
  function shareBody(id) {
    var cheer = pick(progress.won ? T.shareWin : T.shareMiss, 3);
    var text = cheer + "\n" + L.shareText(T.title, num, progress.won, progress.rows.length, progress.rows.map(function (r) { return r.fb; }), pageUrl(id));
    if (window.S60Retention) text = S60Retention.decorateCard(text, { name: T.title, url: pageUrl(id), slug: "rebus" });
    return text;
  }
  function ensureChallenge() {
    var have = todayChallenge();
    if (have) return Promise.resolve(have.id);
    function post(id) {
      return sb("rebus_challenges", {
        id: id, puzzle_date: today, lang: LANG,
        sharer_guesses: progress.won ? progress.rows.length : null,
        sharer_won: !!progress.won
      }, "return=minimal").then(function () { return id; });
    }
    return post(rid()).catch(function () { return post(rid()); }).then(function (id) {
      state.challenges.push({ id: id, date: today, guesses: progress.won ? progress.rows.length : null, won: !!progress.won, seen: 0 });
      save();
      gc("rebus-challenge-create");
      return id;
    }).catch(function () { return null; });
  }
  function doShare() {
    if (!progress.over) return;
    gc("rebus-share");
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
    if (kind === "live") p.textContent = (ch.sharer_won ? T.bannerWin : T.bannerLose).replace("{s}", scoreLabel(!!ch.sharer_won, ch.sharer_guesses));
    else if (kind === "other") p.textContent = T.bannerOther;
    else if (kind === "missing") p.textContent = T.bannerMiss;
    else p.textContent = T.bannerOff;
    box.appendChild(p);
    if (kind === "live") {
      var lab = document.createElement("label");
      lab.textContent = T.nick;
      var input = document.createElement("input");
      input.maxLength = 16;
      input.autocomplete = "nickname";
      input.placeholder = T.nickPh;
      input.value = state.nick || "";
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
    gc("rebus-challenge-open");
    sb("rpc/get_rebus_challenge", { ids: [c] }).then(function (rows) {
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
    var body = { challenge_id: id, nickname: cleanNick(state.nick), guesses: progress.won ? progress.rows.length : null, won: !!progress.won };
    state.submitted[id] = "pending";
    save();
    sb("rebus_challenge_results", body, "return=minimal").then(function () {
      state.submitted[id] = true;
      state.pending = null;
      save();
      gc("rebus-challenge-result");
    }).catch(function () {
      delete state.submitted[id];
      state.pending = body;
      save();
      toast(T.sentFail);
    });
  }
  function retryPending() {
    var body = state.pending;
    if (!body || !body.challenge_id || state.submitted[body.challenge_id] === true) return;
    sb("rebus_challenge_results", body, "return=minimal").then(function () {
      state.submitted[body.challenge_id] = true;
      state.pending = null;
      save();
      gc("rebus-challenge-result");
    }).catch(function () {});
  }
  function resultCount(rows) {
    var n = 0;
    (rows || []).forEach(function (c) { n += (c.results && c.results.length) || 0; });
    return n;
  }
  function seenCount() {
    var n = 0;
    state.challenges.forEach(function (c) { n += c.seen || 0; });
    return n;
  }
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
    sb("rpc/get_rebus_challenge", { ids: ids }).then(function (rows) {
      mineOff = false;
      mineData = Array.isArray(rows) ? rows : [];
      paintBadge();
    }).catch(function () { mineOff = true; mineData = null; paintBadge(); });
  }
  function openMine() {
    var dlg = $("mine");
    var list = $("mineList");
    var note = $("mineNote");
    list.innerHTML = "";
    note.textContent = mineOff ? T.mineOff : (state.challenges.length ? "" : T.mineEmpty);
    (mineData || []).slice().sort(function (a, b) { return String(b.puzzle_date).localeCompare(String(a.puzzle_date)); }).forEach(function (ch) {
      var li = document.createElement("li");
      var h = document.createElement("h3");
      var day = String(ch.puzzle_date).slice(0, 10);
      var local = state.challenges.filter(function (c) { return c.id === ch.id; })[0];
      var won = local ? !!local.won : !!ch.sharer_won;
      var guesses = local && local.guesses != null ? local.guesses : ch.sharer_guesses;
      h.textContent = T.puzzle.replace("{n}", L.puzzleNumber(day)) + " · " + day + " · " + T.you + " " + scoreLabel(won, guesses);
      li.appendChild(h);
      var results = ch.results || [];
      var sub = document.createElement("p");
      sub.textContent = results.length === 1 ? T.accepted1 : T.accepted.replace("{n}", results.length);
      li.appendChild(sub);
      if (!results.length) {
        var empty = document.createElement("p");
        empty.textContent = T.noneYet;
        li.appendChild(empty);
      } else {
        var ul = document.createElement("ul");
        results.forEach(function (r, i) {
          var item = document.createElement("li");
          item.textContent = playerName(r.nickname, i, results) + " · " + scoreLabel(!!r.won, r.guesses) + " · " + compare(won, won ? guesses : null, !!r.won, r.guesses);
          ul.appendChild(item);
        });
        li.appendChild(ul);
      }
      list.appendChild(li);
    });
    if (!dlg.open) dlg.showModal();
    if (mineData) {
      var byId = {};
      mineData.forEach(function (c) { byId[c.id] = (c.results && c.results.length) || 0; });
      state.challenges.forEach(function (c) { if (byId[c.id] != null) c.seen = byId[c.id]; });
      save();
      paintBadge();
    }
  }

  function onGuessInput() {
    if (composing || progress.over) return;
    setCurrent(this.value);
  }
  function onKey(e) {
    if (progress.over) return;
    if ($("mine").open || ($("end") && $("end").open)) return;
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Backspace") { e.preventDefault(); undo(); return; }
    if (e.key === "Enter") { e.preventDefault(); submit(); return; }
    var letters = lettersOnly(e.key);
    if (letters) {
      e.preventDefault();
      addLetter(letters);
      focusGuess();
    }
  }
  var nudgingView = false;
  function keepGuessInView() {
    var form = $("guessForm");
    var rebus = $("rebus");
    if (nudgingView || !form || form.hidden) return;
    var vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var formBox = form.getBoundingClientRect();
    var rebusBox = rebus ? rebus.getBoundingClientRect() : formBox;
    var clusterH = formBox.bottom - rebusBox.top;
    nudgingView = true;
    if (clusterH <= vh - 8) {
      if (rebusBox.top < 4 || formBox.bottom > vh - 4) {
        var header = document.querySelector(".top");
        var headerH = header ? header.getBoundingClientRect().height : 0;
        window.scrollTo(0, Math.max(0, window.scrollY + rebusBox.top - headerH - 4));
      }
    } else if (formBox.bottom > vh - 4 || formBox.top < 0) {
      try { form.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) { form.scrollIntoView(false); }
    }
    nudgingView = false;
  }

  function boot() {
    $("tag").textContent = T.tag;
    $("mineBtn").insertBefore(document.createTextNode(T.mine), $("dot"));
    $("rebusShare").textContent = T.share;
    $("rebusChallenge").textContent = T.challenge;
    $("endClose").textContent = T.close;
    $("mineClose").textContent = T.close;
    $("mineTitle").textContent = T.mine;
    $("overLove").textContent = T.love;
    var guess = guessInput();
    var form = $("guessForm");
    var submitBtn = $("guessSubmit");
    var guessLabel = $("guessLabel");
    if (guess) {
      guess.placeholder = T.answerPh;
      guess.setAttribute("aria-label", T.answerPh);
      guess.lang = LANG === "pl" ? "pl" : LANG === "no" ? "nb" : "en";
    }
    if (guessLabel) guessLabel.textContent = T.answerPh;
    if (submitBtn) submitBtn.textContent = T.enter;
    renderAll();
    $("mineBtn").addEventListener("click", openMine);
    $("mineClose").addEventListener("click", function () { if ($("mine").open) $("mine").close(); });
    $("rebusShare").addEventListener("click", doShare);
    $("rebusChallenge").addEventListener("click", doShare);
    $("endClose").addEventListener("click", function () { if ($("end").open) $("end").close(); });
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
    if (guess) {
      guess.addEventListener("compositionstart", function () { composing = true; });
      guess.addEventListener("compositionend", function () { composing = false; onGuessInput.call(guess); });
      guess.addEventListener("input", onGuessInput);
      function nudgeGuess() {
        keepGuessInView();
        setTimeout(keepGuessInView, 60);
        setTimeout(keepGuessInView, 280);
      }
      guess.addEventListener("focus", function () {
        document.body.classList.add("rebus-typing");
        nudgeGuess();
      });
      guess.addEventListener("blur", function () {
        document.body.classList.remove("rebus-typing");
      });
      guess.addEventListener("click", nudgeGuess);
    }
    $("board").addEventListener("click", function () { focusGuess(); });
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", keepGuessInView);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", keepGuessInView);
      window.visualViewport.addEventListener("scroll", keepGuessInView);
    }
    if (!progress.over && window.matchMedia && window.matchMedia("(pointer:fine)").matches) focusGuess();
    setInterval(renderMeta, 1000);
    if (progress.over) openEnd();
    Object.keys(state.submitted).forEach(function (id) {
      if (state.submitted[id] === "pending" && !(state.pending && state.pending.challenge_id === id)) delete state.submitted[id];
    });
    bootChallenge();
    retryPending();
    pollMine();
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
