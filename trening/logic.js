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
    var lines = [opts.title + " #" + opts.number];
    (opts.rows || []).forEach(function (row) { lines.push(row.name + " " + (row.emoji || "⬜")); });
    var meta = [];
    if (opts.seconds > 0) meta.push(formatTime(opts.seconds));
    meta.push(opts.streakLine);
    lines.push(meta.join(" · "));
    lines.push(opts.tomorrow);
    if (opts.chainLine) lines.push(opts.chainLine);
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
    teamQualifies: teamQualifies, teamStreak: teamStreak, teamLine: teamLine
  };
});
