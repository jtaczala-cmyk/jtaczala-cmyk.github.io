/* Echo daily sequence. Same Oslo calendar date => same five colours for everyone.
   6 colours, repeats allowed, 5 positions: 7776 sequences. A consistent player
   finishes in 3–5 guesses, so 6 guesses is a fair daily puzzle. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.EchoLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var LAUNCH = "2026-12-15";
  var LENGTH = 5;
  var GUESSES = 6;
  var COLOURS = 6;

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function osloParts(d) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Oslo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    var p = { year: "1970", month: "01", day: "01", hour: "00", minute: "00", second: "00" };
    fmt.formatToParts(d).forEach(function (x) {
      if (x.type !== "literal") p[x.type] = x.value;
    });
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
    var a = Date.parse(LAUNCH + "T00:00:00Z");
    var b = Date.parse(iso + "T00:00:00Z");
    return Math.round((b - a) / 86400000) + 1;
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

  function hashDate(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sequenceFor(iso) {
    var rng = mulberry32(hashDate(iso));
    var seq = [];
    for (var i = 0; i < LENGTH; i++) seq.push(String(1 + Math.floor(rng() * COLOURS)));
    return seq;
  }

  function evaluate(guess, secret) {
    var n = guess.length;
    var fb = [];
    var sec = secret.slice();
    var g = guess.slice();
    var i, idx;
    for (i = 0; i < n; i++) fb[i] = "absent";
    for (i = 0; i < n; i++) {
      if (g[i] === sec[i]) {
        fb[i] = "correct";
        sec[i] = null;
        g[i] = null;
      }
    }
    for (i = 0; i < n; i++) {
      if (g[i] !== null) {
        idx = sec.indexOf(g[i]);
        if (idx !== -1) {
          fb[i] = "present";
          sec[idx] = null;
        }
      }
    }
    return fb;
  }

  function emojiRow(fb) {
    return fb.map(function (f) {
      if (f === "correct") return "🟩";
      if (f === "present") return "🟨";
      return "⬛";
    }).join("");
  }

  function shareText(num, won, used, feedbacks, url) {
    var head = "Echo #" + num + " " + (won ? used : "X") + "/" + GUESSES;
    var grid = feedbacks.map(emojiRow).join("\n");
    return head + "\n\n" + grid + "\n\n" + url;
  }

  return {
    LAUNCH: LAUNCH,
    LENGTH: LENGTH,
    GUESSES: GUESSES,
    COLOURS: COLOURS,
    osloDate: osloDate,
    osloParts: osloParts,
    shiftDate: shiftDate,
    puzzleNumber: puzzleNumber,
    msUntilNext: msUntilNext,
    hashDate: hashDate,
    sequenceFor: sequenceFor,
    evaluate: evaluate,
    emojiRow: emojiRow,
    shareText: shareText
  };
});
