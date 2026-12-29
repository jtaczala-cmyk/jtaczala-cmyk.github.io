(function () {
  "use strict";
  var L = window.TreningLogic;
  var LANG = window.TRENING_LANG || "no";
  var KEY = "trening.v1";
  var SB = "https://oqvqvpvlmmyxivqpaifl.supabase.co";
  var SB_KEY = "sb_publishable_qnC7OiwBa1HV7H9oBk4I9A_KUUHTOFG";
  var COPY = {
    no: {
      title: "Morgentrening for hodet", names: { logikk: "Ren logikk", echo: "Echo", rebus: "Gjett rebusen", tall: "Dagens tall" },
      train: "Tren hjernen",
      start: "Start dagens sett", next: "Neste", back: "Tilbake til settet",
      boss: "Utfordre sjefen", bossSub: "Samme sett, samme dag", share: "Del resultatet",
      mine: "Mine utfordringer", bossName: "Sjefen", you: "Du",
      already: "Allerede gjort i dag", of: "{n} av 4",
      playing: "{name} · {n} av 4",
      between: ["{name} sitter i settet. Du er i siget.", "{name} er med. Stilen din også.", "{name} er inne. Du gjør dette fint."],
      tomorrow: "I morgen venter et nytt sett",
      doneTitle: ["Dagen din fikk en skikkelig start.", "Se på det settet. Det var ditt.", "Fire runder, og du bar dem pent."],
      time: "Tid {t}", streak1: "🔥 1 dag", streakN: "🔥 {n} dager på rad",
      banner: "Sjefen sendte deg dagens sett.", bannerScore: "Sjefen: {s}",
      none: "Ingen svar ennå. Det kommer hit når noen har spilt.",
      nick: "Et kort navn, hvis du vil", close: "Lukk",
      pass: "Send den videre",
      teamWait: "Sammen går det bedre – laget venter på resultatet ditt",
      teamLeave: "Forlat laget",
      teamLeft: "Denne enheten er ikke med i laget lenger.",
      teamEmpty: "—",
      copied: ["Kopiert. Det kler deg å dele.", "Kopiert. Noen blir glad for å se dette.", "Kopiert. Vis det frem."],
      bossFail: "Lenken er din. Svaret viser seg her så snart det lar seg lagre.",
      score: "{n}/4", wait: "ikke ferdig"
    },
    en: {
      title: "Morning Brain Warm-up", names: { logikk: "Pure Logic", echo: "Echo", rebus: "Guess the Rebus", tall: "Number of the Day" },
      train: "Train your brain",
      start: "Start today's set", next: "Next", back: "Back to the set",
      boss: "Challenge your boss", bossSub: "The same set, the same day", share: "Share your result",
      mine: "My challenges", bossName: "The boss", you: "You",
      already: "Already done today", of: "{n} of 4",
      playing: "{name} · {n} of 4",
      between: ["{name} is in the set. You are in your stride.", "{name} is in. So is your style.", "{name} is in. You are doing this beautifully."],
      tomorrow: "A fresh set tomorrow",
      doneTitle: ["Your day just got a proper start.", "Look at that set. It was yours.", "Four rounds, and you carried them neatly."],
      time: "Time {t}", streak1: "🔥 1 day", streakN: "🔥 {n} days in a row",
      banner: "Your boss sent you today's set.", bannerScore: "Boss: {s}",
      none: "No reply yet. It shows up here after someone plays.",
      nick: "A short name, if you want", close: "Close",
      pass: "Pass it on",
      teamWait: "Better together – your team is waiting for your score",
      teamLeave: "Leave the team",
      teamLeft: "This device has left the team.",
      teamEmpty: "—",
      copied: ["Copied. It suits you to share.", "Copied. Someone will be glad to see this.", "Copied. Show it off."],
      bossFail: "The link is yours. The reply shows up here as soon as it can be saved.",
      score: "{n}/4", wait: "not finished"
    },
    pl: {
      title: "Poranny trening mózgu", names: { logikk: "Czysta logika", echo: "Echo", rebus: "Odgadnij rebus", tall: "Liczba dnia" },
      train: "Trenuj mózg",
      start: "Zacznij dzisiejszy zestaw", next: "Dalej", back: "Wróć do zestawu",
      boss: "Rzuć wyzwanie szefowi", bossSub: "Ten sam zestaw, tego samego dnia", share: "Udostępnij wynik",
      mine: "Moje wyzwania", bossName: "Szef", you: "Ty",
      already: "Już zrobione dziś", of: "{n} z 4",
      playing: "{name} · {n} z 4",
      between: ["{name} jest w zestawie. Jesteś w swoim rytmie.", "{name} jest. Twój styl też.", "{name} wchodzi. Robisz to pięknie."],
      tomorrow: "Jutro nowy zestaw",
      doneTitle: ["Dzień dostał porządny początek.", "Popatrz na ten zestaw. Był twój.", "Cztery rundy, i wszystko ułożyło się ładnie."],
      time: "Czas {t}", streak1: "🔥 1 dzień", streakN: "🔥 {n} dni z rzędu",
      banner: "Szef wysłał ci dzisiejszy zestaw.", bannerScore: "Szef: {s}",
      none: "Jeszcze bez odpowiedzi. Pojawi się tutaj, gdy ktoś zagra.",
      nick: "Krótkie imię, jeśli chcesz", close: "Zamknij",
      pass: "Przekaż dalej",
      teamWait: "Razem idzie lepiej, Twój zespół czeka na Twój wynik",
      teamLeave: "Opuść zespół",
      teamLeft: "To urządzenie nie jest już w zespole.",
      teamEmpty: "—",
      copied: ["Skopiowane. Pasuje ci się tym dzielić.", "Skopiowane. Ktoś się ucieszy, gdy to zobaczy.", "Skopiowane. Pochwal się."],
      bossFail: "Link jest twój. Odpowiedź pojawi się tutaj, gdy tylko da się ją zapisać.",
      score: "{n}/4", wait: "jeszcze nie"
    }
  };
  var HREF = {
    logikk: { no: "/logikk/?daily=1&set=1", en: "/logikk/en/?daily=1&set=1", pl: "/logikk/pl/?daily=1&set=1" },
    echo: { no: "/echo/?set=1", en: "/echo/en/?set=1", pl: "/echo/pl/?set=1" },
    rebus: { no: "/rebus/?set=1", en: "/rebus/en/?set=1", pl: "/rebus/pl/?set=1" },
    tall: { no: "/tall/?set=1", en: "/tall/en/?set=1", pl: "/tall/pl/?set=1" }
  };
  var T = COPY[LANG] || COPY.no;
  function pick(list, salt) {
    if (!list) return "";
    if (typeof list === "string") return list;
    var n = 1;
    try { n = L.puzzleNumber(today); } catch (e) { n = 1; }
    n = Math.abs((n || 1) + (salt || 0));
    return list[(n - 1) % list.length];
  }
  var PATH = LANG === "en" ? "/trening/en/" : LANG === "pl" ? "/trening/pl/" : "/trening/";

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
  function parse(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; } }
  function stores() {
    return { logikk: parse("logikk_stats_v1"), echo: parse("echo.v1"), rebus: parse("rebus.v1"), tall: parse("tall.v1"), localDate: L.localDate(new Date()) };
  }
  function load() {
    var blank = { nick: "", byDate: {}, stats: { streak: 0, maxStreak: 0, lastDone: "", played: 0 }, challenges: [], submitted: {}, pending: null, seen: {}, seenChain: {}, links: {}, chains: [], incoming: null, team: null, left: "", fives: {}, teamPlayed: "" };
    var o = parse(KEY);
    if (!o || typeof o !== "object") return blank;
    o.byDate = o.byDate && typeof o.byDate === "object" ? o.byDate : {};
    o.stats = o.stats || blank.stats;
    o.challenges = Array.isArray(o.challenges) ? o.challenges : [];
    o.submitted = o.submitted && typeof o.submitted === "object" ? o.submitted : {};
    o.seen = o.seen && typeof o.seen === "object" ? o.seen : {};
    o.seenChain = o.seenChain && typeof o.seenChain === "object" ? o.seenChain : {};
    o.links = o.links && typeof o.links === "object" ? o.links : {};
    o.chains = Array.isArray(o.chains) ? o.chains : [];
    o.incoming = o.incoming && typeof o.incoming === "object" ? o.incoming : null;
    o.team = o.team && validId(o.team.id) && validId(o.team.member) ? { id: o.team.id, member: o.team.member } : null;
    o.left = validId(o.left) ? o.left : "";
    o.fives = o.fives && typeof o.fives === "object" ? o.fives : {};
    o.teamPlayed = typeof o.teamPlayed === "string" ? o.teamPlayed : "";
    o.nick = cleanNick(o.nick);
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2800);
  }
  function newId() {
    var alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    var bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    var s = "", i;
    for (i = 0; i < 12; i++) s += alphabet[bytes[i] % 62];
    return s;
  }
  function sb(path, body, prefer) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 7000);
    return fetch(SB + path, {
      method: "POST",
      headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json", Accept: "application/json", Prefer: prefer || "return=minimal" },
      body: JSON.stringify(body),
      signal: ctrl.signal
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        var err = new Error("sb");
        err.status = res.status;
        throw err;
      }
      return res;
    }, function (err) { clearTimeout(timer); throw err; });
  }

  var state = load();
  var today = (window.S60Retention && S60Retention.playDate) ? S60Retention.playDate() : L.osloDate(new Date());
  if (!state.byDate[today]) state.byDate[today] = { steps: {}, seconds: 0, finished: false };
  var run = state.byDate[today];
  run.steps = run.steps || {};
  L.ORDER.forEach(function (id) {
    if (run.steps[id]) return;
    var found = L.readSaved(id, LANG, today, stores());
    if (found) run.steps[id] = { solved: found.solved, emoji: found.emoji, outside: true };
  });
  save();

  var playing = null, pollTimer = 0, openedAt = 0, knownBefore = null;

  function scoreLine(steps, seconds) {
    var n = L.countSolved(steps);
    var s = T.score.replace("{n}", n);
    if (seconds > 0) s += " · " + L.formatTime(seconds);
    return s;
  }
  function streakLine() {
    if (window.S60Retention && S60Retention.streakLine) {
      var line = S60Retention.streakLine();
      if (line) return line;
    }
    var n = state.stats.streak || 0;
    if (n <= 1) return T.streak1;
    return T.streakN.replace("{n}", n);
  }
  function rows() {
    return L.ORDER.map(function (id) {
      var step = run.steps[id];
      return { name: T.names[id], emoji: step && step.emoji ? step.emoji : "⬜" };
    });
  }
  function validId(id) { return /^[0-9A-Za-z]{10,12}$/.test(id || ""); }
  function pageUrl(id) {
    var u = "https://stop60.no" + PATH;
    if (id) u += "?c=" + id + "&ref=share";
    return u;
  }
  function chainLink(mine, chain, parent) {
    return L.chainUrl("https://stop60.no" + PATH, mine, chain, parent);
  }
  function teamBadgeLine() {
    var info = state.teamInfo;
    if (!info || info.team_id !== (state.team && state.team.id)) return "";
    return L.teamBadges(LANG, info.streak).join(" · ");
  }
  function resultText(url) {
    var stats = state.chainStats;
    var text = L.shareText({
      label: T.train, title: T.title, number: Math.max(1, L.puzzleNumber(today)), seconds: run.seconds || 0,
      streakLine: streakLine(), tomorrow: T.tomorrow, cheer: L.complimentFor(LANG, today), rows: rows(),
      chainLine: stats ? L.chainLine(LANG, stats.length, stats.total) : "",
      badges: teamBadgeLine(),
      passLine: stats ? L.passLine(LANG) : "",
      url: url || pageUrl("")
    });
    if (window.S60Retention) return S60Retention.decorateCard(text, { name: T.title, url: url || pageUrl(""), slug: "trening" });
    return text;
  }
  function paintSteps() {
    var ul = $("steps");
    ul.innerHTML = "";
    var next = L.nextOpen(run.steps);
    var look = [
      { icon: "💡", tone: "tone-a" },
      { icon: "🎨", tone: "tone-b" },
      { icon: "🧩", tone: "tone-c" },
      { icon: "🔢", tone: "tone-d" }
    ];
    var known = 0;
    L.ORDER.forEach(function (id, i) {
      var li = document.createElement("li");
      var step = run.steps[id];
      var face = look[i] || look[0];
      li.className = face.tone;
      if (step) {
        known += 1;
        li.className += step.solved ? " ok" : " on";
        if (step.solved) li.className += " pop";
      } else if (id === next) li.className += " on";
      var ico = document.createElement("span");
      ico.className = "ico";
      ico.textContent = face.icon;
      var n = document.createElement("span");
      n.className = "n";
      n.textContent = String(i + 1);
      var name = document.createElement("span");
      name.textContent = T.names[id];
      li.appendChild(ico);
      li.appendChild(n);
      li.appendChild(name);
      ul.appendChild(li);
    });
    var bar = $("progressBar");
    var wrap = $("progress");
    if (bar) bar.style.width = Math.round((known / 4) * 100) + "%";
    if (wrap && known) {
      wrap.classList.remove("bump");
      void wrap.offsetWidth;
      wrap.classList.add("bump");
    }
    if ($("status") && known) {
      $("status").classList.remove("pop");
      void $("status").offsetWidth;
      $("status").classList.add("pop");
    }
  }
  function showIntro() {
    $("intro").hidden = false;
    $("between").hidden = true;
    $("endCard").hidden = true;
    $("play").hidden = true;
    document.body.classList.remove("playing");
    var known = L.ORDER.filter(function (id) { return run.steps[id]; }).length;
    $("status").textContent = known ? T.of.replace("{n}", known) : "";
    paintSteps();
  }
  function showBetween(id) {
    $("intro").hidden = true;
    $("endCard").hidden = true;
    $("between").hidden = false;
    $("play").hidden = true;
    document.body.classList.remove("playing");
    var salt = { logikk: 1, echo: 2, rebus: 3, tall: 4 }[id] || 1;
    $("betweenText").textContent = pick(T.between, salt).replace("{name}", T.names[id]);
    paintSteps();
    var nxt = L.nextOpen(run.steps);
    $("nextBtn").hidden = !nxt;
    if (!nxt) showEnd();
  }
  function showEnd() {
    if (!run.finished) {
      var bumped = L.bumpStreak(state.stats, today);
      state.stats = { streak: bumped.streak, maxStreak: bumped.maxStreak, lastDone: bumped.lastDone, played: bumped.played };
      run.finished = true;
      save();
      gc("trening-finish");
    }
    $("intro").hidden = true;
    $("between").hidden = true;
    $("play").hidden = true;
    document.body.classList.remove("playing");
    $("endCard").hidden = false;
    $("endTitle").textContent = pick(T.doneTitle);
    var list = $("endGames");
    list.innerHTML = "";
    rows().forEach(function (row) {
      var li = document.createElement("li");
      var b = document.createElement("b");
      b.textContent = row.name;
      var em = document.createElement("span");
      em.className = "emoji";
      em.textContent = row.emoji;
      li.appendChild(b);
      li.appendChild(em);
      list.appendChild(li);
    });
    $("endTime").textContent = run.seconds > 0 ? T.time.replace("{t}", L.formatTime(run.seconds)) : "";
    $("endStreak").textContent = streakLine();
    $("endTomorrow").textContent = T.tomorrow;
    if ($("endCheer")) $("endCheer").textContent = L.complimentFor(LANG, today);
    $("endScore").textContent = scoreLine(run.steps, run.seconds);
    $("endScore").classList.remove("pop");
    void $("endScore").offsetWidth;
    $("endScore").classList.add("pop");
    paintChain();
    refreshChain();
    recordTeamPlay();
    paintTeam();
    paintSteps();
    if (window.S60Next && S60Next.show && !$("endCard").querySelector(".s60nx")) {
      S60Next.show({ root: $("endCard"), ownShare: true, name: T.title, score: $("endScore").textContent, grid: rows().map(function (r) { return r.emoji; }).join("\n") });
    }
    sendResult();
  }
  function openStep(id) {
    playing = id;
    knownBefore = L.readSaved(id, LANG, today, stores());
    openedAt = Date.now();
    $("intro").hidden = true;
    $("between").hidden = true;
    $("endCard").hidden = true;
    $("play").hidden = false;
    document.body.classList.add("playing");
    var index = L.ORDER.indexOf(id) + 1;
    $("playLabel").textContent = T.playing.replace("{name}", T.names[id]).replace("{n}", index);
    $("frame").src = HREF[id][LANG];
    gc(run.started ? "trening-step-" + id : "trening-start");
    if (!run.started) { run.started = true; save(); }
    clearInterval(pollTimer);
    pollTimer = setInterval(pollStep, 700);
  }
  function closePlay() {
    clearInterval(pollTimer);
    var extra = openedAt ? Math.round((Date.now() - openedAt) / 1000) : 0;
    openedAt = 0;
    run.seconds = Math.min(86400, (run.seconds || 0) + extra);
    try { $("frame").src = "about:blank"; } catch (e) {}
    playing = null;
    save();
  }
  function finishStep(result) {
    if (!playing) return;
    var id = playing;
    run.steps[id] = { solved: !!result.solved, emoji: result.emoji || "⬜" };
    closePlay();
    if (L.allKnown(run.steps)) showEnd();
    else showBetween(id);
  }
  function pollStep() {
    if (!playing) return;
    var found = L.readSaved(playing, LANG, today, stores());
    if (!found) return;
    if (knownBefore && knownBefore.emoji === found.emoji && knownBefore.solved === found.solved) return;
    finishStep(found);
  }
  function leaveStep() {
    if (!playing) return;
    var id = playing;
    var found = L.readSaved(id, LANG, today, stores());
    if (found) finishStep(found);
    else finishStep({ solved: false, emoji: "⬜" });
  }

  function share(text) {
    gc("trening-share");
    var data = { title: T.title, text: text, url: text.split("\n").pop() };
    if (navigator.share) {
      navigator.share(data).catch(function () { copy(text); });
    } else copy(text);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(pick(T.copied, 2)); }, function () { toast(pick(T.copied, 2)); });
    } else toast(pick(T.copied, 2));
  }
  function scoreBody() {
    var finished = L.allKnown(run.steps);
    return {
      sharer_steps: finished ? L.countSolved(run.steps) : null,
      sharer_seconds: finished ? (run.seconds || 0) : null
    };
  }
  function rememberChain(chain, mine) {
    state.chains = (state.chains || []).filter(function (c) { return c.id !== chain; });
    state.chains.unshift({ id: chain, mine: mine, date: today });
    state.chains = state.chains.slice(0, 30);
    adoptTeam(chain, mine);
  }
  function adoptTeam(chain, member) {
    if (!validId(chain) || !validId(member)) return;
    var fresh = !state.team || state.team.id !== chain || state.team.member !== member;
    state.team = { id: chain, member: member };
    state.left = "";
    save();
    if (fresh) gc("team-join");
    refreshTeam();
  }
  function recordTeamPlay() {
    if (!state.team || !run.finished || state.teamPlayed === today) return;
    var body = { team_id: state.team.id, member_id: state.team.member, puzzle_date: today, nickname: cleanNick(state.nick), best_game: L.bestGame(run.steps, today) };
    sb("/rest/v1/trening_team_plays", body).then(function () {
      state.teamPlayed = today;
      save();
      gc("team-play");
      refreshTeam();
    }, function (err) {
      if (err && err.status === 409) {
        state.teamPlayed = today;
        save();
        refreshTeam();
      }
    });
  }
  function wave(toId) {
    if (!state.team || !validId(toId) || toId === L.memberHandle(state.team.member, state.team.id)) return;
    state.fives[today] = state.fives[today] || {};
    if (state.fives[today][toId]) return;
    sb("/rest/v1/trening_team_fives", { team_id: state.team.id, puzzle_date: today, from_member: state.team.member, to_member: toId }).then(function () {
      state.fives[today][toId] = 1;
      save();
      gc("team-highfive");
      refreshTeam();
    }, function (err) {
      if (err && err.status === 409) {
        state.fives[today][toId] = 1;
        save();
        paintTeam();
      }
    });
  }
  function leaveTeam() {
    if (!state.team) return;
    state.left = state.team.id;
    state.team = null;
    state.teamPlayed = "";
    save();
    gc("team-leave");
    paintTeam();
    toast(T.teamLeft);
  }
  function paintTeam() {
    var card = $("teamCard");
    if (!card) return;
    if (!state.team) { card.hidden = true; return; }
    card.hidden = false;
    $("teamWait").textContent = T.teamWait;
    $("teamLeave").textContent = T.teamLeave;
    var info = state.teamInfo && state.teamInfo.team_id === state.team.id ? state.teamInfo : null;
    if ($("teamSlogan")) $("teamSlogan").textContent = L.sloganFor(LANG, today);
    var badges = info ? L.teamBadges(LANG, info.streak) : [];
    if ($("teamBadges")) {
      $("teamBadges").textContent = "";
      badges.forEach(function (b) {
        var chip = document.createElement("span");
        chip.className = "medal-chip";
        chip.textContent = "★ " + b;
        $("teamBadges").appendChild(chip);
      });
      $("teamBadges").hidden = !badges.length;
    }
    $("teamLine").textContent = info ? L.teamLine(LANG, info.length, info.streak) : "";
    var ul = $("teamList");
    ul.innerHTML = "";
    var faces = $("teamAvatars");
    if (faces) faces.innerHTML = "";
    var sent = (state.fives[today] || {});
    var chainSvg = '<svg viewBox="0 0 22 12" width="18" height="12" aria-hidden="true" focusable="false"><ellipse cx="6" cy="6" rx="5" ry="3.2" fill="none" stroke="#F2C14E" stroke-width="1.7"/><ellipse cx="16" cy="6" rx="5" ry="3.2" fill="none" stroke="#F2C14E" stroke-width="1.7"/></svg>';
    (info && info.members || []).forEach(function (m, mi) {
      var li = document.createElement("li");
      var who = document.createElement("span");
      who.className = "who";
      var name = document.createElement("span");
      name.textContent = cleanNick(m.nickname) || T.teamEmpty;
      who.appendChild(name);
      if (m.played) {
        var title = document.createElement("span");
        title.className = "title";
        var salt = 0, si;
        for (si = 0; si < (m.id || "").length; si++) salt += m.id.charCodeAt(si);
        title.textContent = L.titleFor(LANG, m.best_game || "none", today, salt);
        who.appendChild(title);
      }
      li.appendChild(who);
      if (m.played) {
        var mark = document.createElement("span");
        mark.className = "played";
        mark.textContent = "✓";
        li.appendChild(mark);
      }
      if (m.id !== L.memberHandle(state.team.member, state.team.id)) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wave";
        btn.textContent = m.fives ? "🐾 " + m.fives : "🐾";
        btn.disabled = !!sent[m.id];
        btn.addEventListener("click", function () { wave(m.id); });
        li.appendChild(btn);
      }
      ul.appendChild(li);
      if (faces) {
        if (mi) {
          var link = document.createElement("span");
          link.className = "chain";
          link.innerHTML = chainSvg;
          faces.appendChild(link);
        }
        var person = document.createElement("div");
        person.className = "person";
        var avatar = document.createElement("span");
        var nick = cleanNick(m.nickname);
        avatar.className = "avatar c" + (mi % 4);
        avatar.textContent = nick ? nick.charAt(0).toUpperCase() : ["☀️", "🌙", "⭐", "🍀"][mi % 4];
        person.appendChild(avatar);
        if (m.played) {
          var star = document.createElement("span");
          star.className = "medal";
          star.textContent = "★";
          person.appendChild(star);
        }
        faces.appendChild(person);
      }
    });
  }
  function refreshTeam() {
    if (!state.team) { paintTeam(); return; }
    sb("/rest/v1/rpc/get_trening_team", { p_team_id: state.team.id }, "return=representation").then(function (res) { return res.json(); }).then(function (data) {
      if (!data || !data.team_id) return;
      state.teamInfo = data;
      save();
      if (!refreshTeam.seen) { refreshTeam.seen = true; gc("team-open"); }
      paintTeam();
    }, function () { paintTeam(); });
  }
  function activeChainId() {
    if (state.incoming && validId(state.incoming.chain)) return state.incoming.chain;
    return (state.chains[0] && state.chains[0].id) || "";
  }
  function paintChain() {
    var id = activeChainId();
    var line = $("chainLine"), slogan = $("chainPass"), btn = $("passBtn");
    if (!line || !id) {
      if (line) line.hidden = true;
      if (slogan) slogan.hidden = true;
      if (btn) btn.hidden = true;
      if ($("endBoss")) $("endBoss").hidden = false;
      return;
    }
    slogan.hidden = false;
    slogan.textContent = L.passLine(LANG);
    btn.hidden = false;
    btn.textContent = T.pass;
    $("endBoss").hidden = true;
    var known = state.chainStats && state.chainStats.chain_id === id ? state.chainStats : null;
    line.hidden = !known;
    if (known) line.textContent = L.chainLine(LANG, known.length, known.total);
  }
  function fetchChains(ids) {
    var clean = (ids || []).filter(validId);
    if (!clean.length) return Promise.resolve([]);
    return sb("/rest/v1/rpc/get_trening_chain", { ids: clean }, "return=representation").then(function (res) { return res.json(); }).then(function (data) {
      return Array.isArray(data) ? data : [];
    });
  }
  function refreshChain() {
    var id = activeChainId();
    if (!id) return;
    fetchChains([id]).then(function (list) {
      var row = null;
      list.forEach(function (item) { if (item.chain_id === id) row = item; });
      if (!row) return;
      var prev = state.seenChain[id] || 0;
      if (row.length > prev && prev > 0) gc("trening-chain-grow");
      state.chainStats = row;
      save();
      paintChain();
    }, function () {});
  }
  function challenge() {
    var root = (state.chains || []).filter(function (c) { return c.mine === c.id; })[0];
    if (root && !state.incoming) {
      gc("trening-chain-pass");
      share(resultText(chainLink(root.mine, root.id, "")));
      return;
    }
    var id = newId();
    var score = scoreBody();
    var body = { id: id, puzzle_date: today, lang: LANG, chain_id: id, parent_id: null, nickname: cleanNick(state.nick), sharer_steps: score.sharer_steps, sharer_seconds: score.sharer_seconds };
    sb("/rest/v1/trening_challenges", body).then(function () {
      state.challenges.unshift({ id: id, date: today });
      state.challenges = state.challenges.slice(0, 30);
      rememberChain(id, id);
      state.chainStats = { chain_id: id, length: 1, total: L.points(score.sharer_steps, score.sharer_seconds) || 0, people: [] };
      save();
      gc("trening-challenge-create");
      gc("trening-chain-start");
      paintChain();
      share(resultText(chainLink(id, id, "")));
    }, function () {
      toast(T.bossFail);
      share(resultText(""));
    });
  }
  function ensureJoined() {
    var incoming = state.incoming;
    if (!incoming || !validId(incoming.chain) || !validId(incoming.c)) return Promise.resolve(null);
    if (validId(state.links[incoming.c])) return Promise.resolve(state.links[incoming.c]);
    var id = newId();
    var score = scoreBody();
    var body = { id: id, puzzle_date: today, lang: LANG, chain_id: incoming.chain, parent_id: incoming.c, nickname: cleanNick(state.nick), sharer_steps: score.sharer_steps, sharer_seconds: score.sharer_seconds };
    return sb("/rest/v1/trening_challenges", body).then(function () {
      state.links[incoming.c] = id;
      rememberChain(incoming.chain, id);
      save();
      gc("trening-chain-join");
      refreshChain();
      return id;
    }, function () { return null; });
  }
  function passOn() {
    var incoming = state.incoming;
    if (incoming && validId(incoming.chain)) {
      ensureJoined().then(function (mine) {
        if (!mine) { toast(T.bossFail); return; }
        gc("trening-chain-pass");
        share(resultText(chainLink(mine, incoming.chain, incoming.c)));
      });
      return;
    }
    challenge();
  }
  function sendResult() {
    var pending = state.pending;
    if (!pending || state.submitted[pending] || !run.finished) {
      if (state.incoming && run.finished) ensureJoined();
      return;
    }
    var body = { challenge_id: pending, nickname: cleanNick(state.nick), steps: L.countSolved(run.steps), seconds: run.seconds || 0 };
    sb("/rest/v1/trening_challenge_results", body).then(function () {
      state.submitted[pending] = true;
      save();
      gc("trening-challenge-result");
      if (state.incoming && state.incoming.c === pending) ensureJoined();
    }, function () {
      if (state.incoming && state.incoming.c === pending) ensureJoined();
    });
  }
  function addChain(li, chain) {
    if (!chain) return;
    var line = document.createElement("div");
    line.textContent = L.chainLine(LANG, chain.length, chain.total);
    li.appendChild(line);
    var names = (chain.people || []).map(function (p) { return cleanNick(p.nickname); }).filter(Boolean);
    if (!names.length) return;
    var who = document.createElement("div");
    who.className = "note";
    who.textContent = names.join(", ");
    li.appendChild(who);
  }
  function paintMine(list, chains) {
    var ul = $("mineList");
    ul.innerHTML = "";
    var byChain = {}, shown = {};
    (chains || []).forEach(function (c) { if (c && c.chain_id) byChain[c.chain_id] = c; });
    if (!list.length && !(chains || []).length) {
      var empty = document.createElement("li");
      empty.textContent = T.none;
      ul.appendChild(empty);
      return;
    }
    list.forEach(function (ch) {
      var li = document.createElement("li");
      var head = document.createElement("div");
      var you = ch.puzzle_date === today && run.finished ? scoreLine(run.steps, run.seconds) : T.wait;
      head.textContent = ch.puzzle_date + " · " + T.you + " " + you;
      li.appendChild(head);
      var results = ch.results || [];
      if (!results.length) {
        var none = document.createElement("div");
        none.className = "note";
        none.textContent = T.none;
        li.appendChild(none);
      }
      results.forEach(function (r) {
        var line = document.createElement("div");
        var name = cleanNick(r.nickname) || T.bossName;
        line.textContent = name + " · " + T.score.replace("{n}", r.steps) + " · " + L.formatTime(r.seconds || 0);
        li.appendChild(line);
      });
      addChain(li, byChain[ch.chain_id] || byChain[ch.id]);
      ul.appendChild(li);
      if (ch.chain_id) shown[ch.chain_id] = 1;
      shown[ch.id] = 1;
    });
    (chains || []).forEach(function (chain) {
      if (shown[chain.chain_id]) return;
      var li = document.createElement("li");
      addChain(li, chain);
      ul.appendChild(li);
    });
  }
  function chainIds() {
    var ids = {};
    (state.chains || []).forEach(function (c) { if (validId(c.id)) ids[c.id] = 1; });
    if (state.incoming && validId(state.incoming.chain)) ids[state.incoming.chain] = 1;
    return Object.keys(ids);
  }
  function noteChainGrowth(list, markSeen) {
    var fresh = false;
    (list || []).forEach(function (c) {
      if ((state.seenChain[c.chain_id] || 0) < c.length) fresh = true;
      if (markSeen) state.seenChain[c.chain_id] = c.length;
    });
    return fresh;
  }
  function loadMine() {
    var ids = state.challenges.map(function (c) { return c.id; }).filter(validId);
    var challengePromise = ids.length
      ? sb("/rest/v1/rpc/get_trening_challenge", { ids: ids }, "return=representation").then(function (res) { return res.json(); }).catch(function () { return []; })
      : Promise.resolve([]);
    return Promise.all([challengePromise, fetchChains(chainIds()).catch(function () { return []; })]);
  }
  function openMine() {
    $("mine").showModal();
    loadMine().then(function (pair) {
      var list = Array.isArray(pair[0]) ? pair[0] : [];
      var chains = pair[1] || [];
      var fresh = false;
      list.forEach(function (ch) {
        var n = (ch.results || []).length;
        if ((state.seen[ch.id] || 0) < n) fresh = true;
        state.seen[ch.id] = n;
      });
      if (noteChainGrowth(chains, true)) fresh = true;
      save();
      $("dot").hidden = true;
      paintMine(list, chains);
      if (fresh) gc("trening-chain-grow");
    }, function () { paintMine([], []); });
  }
  function peekMine() {
    loadMine().then(function (pair) {
      var list = Array.isArray(pair[0]) ? pair[0] : [];
      var chains = pair[1] || [];
      var fresh = list.some(function (ch) { return (ch.results || []).length > (state.seen[ch.id] || 0); });
      if (noteChainGrowth(chains, false)) fresh = true;
      $("dot").hidden = !fresh;
    }, function () {});
  }

  $("startBtn").textContent = "START";
  var sub = document.getElementById("startSub");
  if (!sub) {
    sub = document.createElement("p");
    sub.id = "startSub";
    sub.className = "note";
    $("startBtn").insertAdjacentElement("afterend", sub);
  }
  sub.textContent = T.start;
  if ($("dayCheer")) $("dayCheer").textContent = L.complimentFor(LANG, today);
  $("bossBtn").textContent = T.boss;
  $("bossSub").textContent = T.bossSub;
  $("backBtn").textContent = T.back;
  $("nextBtn").textContent = T.next;
  $("endBoss").textContent = T.boss;
  $("endShare").textContent = T.share;
  $("mineLabel").textContent = T.mine;
  $("mineTitle").textContent = T.mine;
  $("mineClose").textContent = T.close;
  $("endClose").textContent = T.close;
  $("nick").placeholder = T.nick;
  $("nick").value = state.nick || "";

  $("startBtn").addEventListener("click", function () {
    if (L.allKnown(run.steps)) { showEnd(); return; }
    openStep(L.nextOpen(run.steps));
  });
  $("nextBtn").addEventListener("click", function () {
    var id = L.nextOpen(run.steps);
    if (id) openStep(id);
    else showEnd();
  });
  $("backBtn").addEventListener("click", leaveStep);
  $("bossBtn").addEventListener("click", challenge);
  $("endBoss").addEventListener("click", challenge);
  $("passBtn").addEventListener("click", passOn);
  $("endShare").addEventListener("click", function () { share(resultText("")); });
  $("mineBtn").addEventListener("click", openMine);
  $("mineClose").addEventListener("click", function () { $("mine").close(); });
  $("endClose").addEventListener("click", showIntro);
  $("teamLeave").addEventListener("click", leaveTeam);
  $("nick").addEventListener("change", function () { state.nick = cleanNick($("nick").value); save(); });
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin) return;
    if (!e.data || e.data.source !== "s60-set") return;
    pollStep();
  });

  var params = new URLSearchParams(location.search);
  var cid = params.get("c") || "";
  var chainParam = params.get("chain") || "";
  var parentParam = params.get("p") || "";
  if (validId(cid)) {
    state.pending = cid;
    var alreadyMine = (state.chains || []).some(function (c) { return c.mine === cid; });
    if (validId(chainParam) && !alreadyMine) {
      state.incoming = { c: cid, chain: chainParam, parent: validId(parentParam) ? parentParam : null };
      gc("trening-chain-open");
    }
    save();
    gc("trening-challenge-open");
    $("banner").hidden = false;
    $("banner").textContent = T.banner;
    sb("/rest/v1/rpc/get_trening_challenge", { ids: [cid] }, "return=representation").then(function (res) { return res.json(); }).then(function (data) {
      var ch = data && data[0];
      if (!ch || ch.sharer_steps == null) return;
      $("banner").textContent = T.banner + " " + T.bannerScore.replace("{s}", T.score.replace("{n}", ch.sharer_steps) + (ch.sharer_seconds ? " · " + L.formatTime(ch.sharer_seconds) : ""));
    }, function () {});
  }
  if (!state.team && state.chains[0] && state.left !== state.chains[0].id && validId(state.chains[0].id) && validId(state.chains[0].mine)) {
    state.team = { id: state.chains[0].id, member: state.chains[0].mine };
    save();
  }
  if (L.allKnown(run.steps)) showEnd();
  else showIntro();
  paintTeam();
  refreshTeam();
  peekMine();
})();
