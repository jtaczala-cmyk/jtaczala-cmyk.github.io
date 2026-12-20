/* Rebus day key: Europe/Oslo calendar date, never UTC. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RebusLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var LAUNCH = "2026-12-15";
  var GUESSES = 6;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function osloParts(d) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    });
    var p = { year: "1970", month: "01", day: "01", hour: "00", minute: "00", second: "00" };
    fmt.formatToParts(d).forEach(function (x) { if (x.type !== "literal") p[x.type] = x.value; });
    if (p.hour === "24") p.hour = "00";
    return p;
  }
  function osloDate(d) {
    var p = osloParts(d || new Date());
    return p.year + "-" + p.month + "-" + p.day;
  }
  function shiftDate(iso, days) {
    var p = iso.split("-");
    var t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + days));
    return t.getUTCFullYear() + "-" + pad(t.getUTCMonth() + 1) + "-" + pad(t.getUTCDate());
  }
  function puzzleNumber(iso) {
    return Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(LAUNCH + "T00:00:00Z")) / 86400000) + 1;
  }
  function msUntilNext(now) {
    now = now || new Date();
    var p = osloParts(now);
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    var offset = asUtc - now.getTime();
    var next = Date.UTC(+p.year, +p.month - 1, +p.day + 1, 0, 0, 0) - offset;
    var ms = next - now.getTime();
    if (ms <= 0) ms += 86400000;
    return ms;
  }
  function puzzleFor(list, iso) {
    var n = puzzleNumber(iso);
    var i = ((n - 1) % list.length + list.length) % list.length;
    return { index: i, number: n, puzzle: list[i] };
  }
  var ALPHA = {
    en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    no: "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ",
    pl: "ABCDEFGHIJKLMNOPQRSTUVWXYZĄĆĘŁŃÓŚŹŻ"
  };
  function localeOf(lang) {
    return lang === "pl" ? "pl" : lang === "no" ? "nb" : "en";
  }
  function lettersOnly(text, lang, max) {
    lang = ALPHA[lang] ? lang : "en";
    var up = String(text || "").toLocaleUpperCase(localeOf(lang));
    var alpha = ALPHA[lang];
    var out = "";
    var limit = typeof max === "number" && max > 0 ? max : 24;
    for (var i = 0; i < up.length && out.length < limit; i++) {
      if (alpha.indexOf(up.charAt(i)) >= 0) out += up.charAt(i);
    }
    return out;
  }
  function evaluate(guess, answer) {
    var n = answer.length;
    var fb = [];
    var left = answer.split("");
    var g = guess.split("");
    var i, j;
    for (i = 0; i < n; i++) fb[i] = "absent";
    for (i = 0; i < n; i++) {
      if (g[i] === left[i]) { fb[i] = "correct"; left[i] = null; g[i] = null; }
    }
    for (i = 0; i < n; i++) {
      if (g[i] == null) continue;
      j = left.indexOf(g[i]);
      if (j !== -1) { fb[i] = "present"; left[j] = null; }
    }
    return fb;
  }
  function emojiRow(fb) {
    return fb.map(function (f) { return f === "correct" ? "🟩" : f === "present" ? "🟨" : "⬜"; }).join("");
  }
  function shareText(title, num, won, used, rows, url) {
    var head = title + " #" + num + " " + (won ? used : "X") + "/" + GUESSES;
    return head + "\n\n" + rows.map(emojiRow).join("\n") + "\n\n" + url;
  }
  return {
    LAUNCH: LAUNCH, GUESSES: GUESSES, osloDate: osloDate, shiftDate: shiftDate,
    puzzleNumber: puzzleNumber, msUntilNext: msUntilNext, puzzleFor: puzzleFor,
    evaluate: evaluate, emojiRow: emojiRow, shareText: shareText,
    lettersOnly: lettersOnly, localeOf: localeOf
  };
});
