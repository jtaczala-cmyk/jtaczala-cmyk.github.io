/* Dagens tall / Number of the Day / Liczba dnia.
   The puzzle day is the Europe/Oslo calendar date. The numbers are the same in every language. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TallLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  var LAUNCH = "2026-12-15";
  var EQ_LEN = 8;
  var OPS = { "+": 1, "−": 1, "×": 2, "÷": 2 };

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

  function termsOf(spec) {
    var t = [], i, k, v, diff;
    if (spec.type === "arith") {
      for (i = 0; i < spec.n; i++) t.push(spec.start + i * spec.step);
    } else if (spec.type === "geo") {
      v = spec.start;
      for (i = 0; i < spec.n; i++) { t.push(v); v *= spec.ratio; }
    } else if (spec.type === "squares") {
      for (i = 0; i < spec.n; i++) t.push((spec.from + i) * (spec.from + i));
    } else if (spec.type === "cubes") {
      for (i = 0; i < spec.n; i++) t.push((spec.from + i) * (spec.from + i) * (spec.from + i));
    } else if (spec.type === "tri") {
      for (i = 0; i < spec.n; i++) { k = spec.from + i; t.push(k * (k + 1) / 2); }
    } else if (spec.type === "prod") {
      for (i = 0; i < spec.n; i++) { k = spec.from + i; t.push(k * (k + 1)); }
    } else if (spec.type === "grow") {
      t.push(spec.start);
      diff = spec.first;
      for (i = 1; i < spec.n; i++) { t.push(t[i - 1] + diff); diff += spec.grow; }
    } else if (spec.type === "fib") {
      t.push(spec.a, spec.b);
      for (i = 2; i < spec.n; i++) t.push(t[i - 1] + t[i - 2]);
    } else if (spec.type === "mul") {
      t.push(spec.start);
      for (i = 1; i < spec.n; i++) t.push(t[i - 1] * spec.mul + spec.add);
    }
    return t;
  }

  function fill(s, map) {
    return s.replace(/\{(\w+)\}/g, function (_, k) { return map[k]; });
  }
  function whyFor(spec, terms) {
    var last = terms[terms.length - 1], prev = terms[terms.length - 2];
    var map = {
      step: spec.step, ratio: spec.ratio, answer: last, prev: prev,
      first: spec.first, grow: spec.grow, mul: spec.mul, add: spec.add,
      a: spec.a, b: spec.b
    };
    var W = {
      arith: {
        no: "Hvert tall er {step} mer enn det forrige. Neste tall er {answer}.",
        en: "Each number is {step} more than the one before. The next is {answer}.",
        pl: "Każda liczba jest o {step} większa od poprzedniej. Następna to {answer}."
      },
      geo: {
        no: "Hvert tall ganges med {ratio}. Neste tall er {answer}.",
        en: "Each number is multiplied by {ratio}. The next is {answer}.",
        pl: "Każdą liczbę mnożymy przez {ratio}. Następna to {answer}."
      },
      squares: {
        no: "Dette er kvadrattall. Neste tall er {answer}.",
        en: "These are square numbers. The next is {answer}.",
        pl: "To kolejne kwadraty. Następna liczba to {answer}."
      },
      cubes: {
        no: "Dette er kubikktall. Neste tall er {answer}.",
        en: "These are cube numbers. The next is {answer}.",
        pl: "To kolejne sześciany. Następna liczba to {answer}."
      },
      tri: {
        no: "Dette er trekanttall. Neste tall er {answer}.",
        en: "These are triangle numbers. The next is {answer}.",
        pl: "To liczby trójkątne. Następna to {answer}."
      },
      prod: {
        no: "Tallene er 1×2, 2×3, 3×4 og så videre. Neste tall er {answer}.",
        en: "The numbers are 1×2, 2×3, 3×4 and so on. The next is {answer}.",
        pl: "To iloczyny 1×2, 2×3, 3×4 i tak dalej. Następna liczba to {answer}."
      },
      grow: {
        no: "Forskjellen øker med {grow} hver gang. Neste tall er {answer}.",
        en: "The gap grows by {grow} each time. The next is {answer}.",
        pl: "Różnica rośnie o {grow} za każdym razem. Następna liczba to {answer}."
      },
      fib: {
        no: "Hvert tall er summen av de to foran. Neste tall er {answer}.",
        en: "Each number is the sum of the two before it. The next is {answer}.",
        pl: "Każda liczba jest sumą dwóch poprzednich. Następna to {answer}."
      },
      mul: {
        no: spec.add >= 0
          ? "Ganger med {mul} og legger til {add}. Neste tall er {answer}."
          : "Ganger med {mul} og trekker fra {sub}. Neste tall er {answer}.",
        en: spec.add >= 0
          ? "Multiply by {mul} and add {add}. The next is {answer}."
          : "Multiply by {mul} and subtract {sub}. The next is {answer}.",
        pl: spec.add >= 0
          ? "Mnożymy przez {mul} i dodajemy {add}. Następna liczba to {answer}."
          : "Mnożymy przez {mul} i odejmujemy {sub}. Następna liczba to {answer}."
      }
    };
    map.sub = spec.add < 0 ? -spec.add : 0;
    var src = W[spec.type];
    return { no: fill(src.no, map), en: fill(src.en, map), pl: fill(src.pl, map) };
  }
  var HINT = {
    arith: {
      no: "Se på hvor mye tallet vokser hver gang. Det er det samme hoppet.",
      en: "Look at how much the number grows each time. The jump stays the same.",
      pl: "Zobacz, o ile liczba rośnie za każdym razem. Skok jest taki sam."
    },
    geo: {
      no: "Hvert tall blir ganget med det samme.",
      en: "Each number is multiplied by the same amount.",
      pl: "Każdą liczbę mnożymy przez tę samą wartość."
    },
    squares: {
      no: "Tenk på tall du får når du ganger et tall med seg selv.",
      en: "Think of numbers you get by multiplying a number by itself.",
      pl: "Pomyśl o liczbach, które powstają, gdy mnożysz liczbę przez siebie."
    },
    cubes: {
      no: "Tenk på tall du får når du ganger et tall med seg selv to ganger.",
      en: "Think of a number multiplied by itself, and then by itself again.",
      pl: "Pomyśl o liczbie pomnożonej przez siebie, i jeszcze raz przez siebie."
    },
    tri: {
      no: "Forskjellen øker med 1 hver gang: +2, +3, +4 …",
      en: "The gap grows by 1 each time: +2, +3, +4 …",
      pl: "Różnica rośnie o 1: +2, +3, +4 …"
    },
    prod: {
      no: "Prøv 1×2, deretter 2×3, deretter 3×4.",
      en: "Try 1×2, then 2×3, then 3×4.",
      pl: "Spróbuj 1×2, potem 2×3, potem 3×4."
    },
    grow: {
      no: "Hoppene blir jevnt større for hvert tall.",
      en: "The jumps get steadily bigger.",
      pl: "Skoki robią się równomiernie większe."
    },
    fib: {
      no: "Legg sammen de to tallene foran.",
      en: "Add the two numbers that come before.",
      pl: "Dodaj dwie poprzednie liczby."
    },
    mul: {
      no: "Fra ett tall til det neste ganger du, og justerer litt.",
      en: "From one number to the next you multiply, then adjust a little.",
      pl: "Od jednej liczby do następnej mnożysz, a potem trochę poprawiasz."
    }
  };

  function sequences() {
    var specs = [];
    function add(spec) { specs.push(spec); }
    add({ type: "prod", from: 1, n: 5 });
    add({ type: "arith", start: 3, step: 4, n: 5 });
    add({ type: "geo", start: 2, ratio: 2, n: 5 });
    add({ type: "squares", from: 2, n: 5 });
    add({ type: "grow", start: 2, first: 4, grow: 2, n: 5 });
    add({ type: "fib", a: 1, b: 1, n: 6 });
    add({ type: "arith", start: 5, step: 5, n: 5 });
    add({ type: "geo", start: 3, ratio: 2, n: 5 });
    add({ type: "tri", from: 2, n: 5 });
    add({ type: "mul", start: 1, mul: 2, add: 1, n: 5 });
    add({ type: "arith", start: 8, step: 7, n: 5 });
    add({ type: "squares", from: 1, n: 5 });
    add({ type: "grow", start: 5, first: 3, grow: 3, n: 5 });
    add({ type: "fib", a: 2, b: 2, n: 6 });
    add({ type: "geo", start: 5, ratio: 2, n: 5 });
    add({ type: "prod", from: 2, n: 5 });
    add({ type: "arith", start: 4, step: 6, n: 5 });
    add({ type: "cubes", from: 1, n: 4 });
    add({ type: "mul", start: 3, mul: 2, add: 1, n: 5 });
    add({ type: "tri", from: 3, n: 5 });
    add({ type: "arith", start: 11, step: 3, n: 5 });
    add({ type: "geo", start: 2, ratio: 3, n: 5 });
    add({ type: "squares", from: 3, n: 5 });
    add({ type: "grow", start: 1, first: 2, grow: 2, n: 5 });
    add({ type: "fib", a: 1, b: 2, n: 6 });
    add({ type: "prod", from: 3, n: 5 });
    add({ type: "arith", start: 6, step: 9, n: 5 });
    add({ type: "mul", start: 2, mul: 3, add: 0, n: 4 });
    add({ type: "tri", from: 1, n: 6 });
    add({ type: "squares", from: 4, n: 5 });
    add({ type: "arith", start: 9, step: 8, n: 5 });
    add({ type: "geo", start: 4, ratio: 2, n: 5 });
    add({ type: "grow", start: 10, first: 5, grow: 5, n: 5 });
    add({ type: "fib", a: 3, b: 5, n: 6 });
    add({ type: "cubes", from: 2, n: 4 });
    add({ type: "mul", start: 5, mul: 2, add: -1, n: 5 });
    add({ type: "arith", start: 2, step: 11, n: 5 });
    add({ type: "prod", from: 4, n: 5 });
    add({ type: "tri", from: 4, n: 5 });
    add({ type: "squares", from: 5, n: 5 });
    add({ type: "geo", start: 3, ratio: 3, n: 4 });
    add({ type: "grow", start: 4, first: 6, grow: 2, n: 5 });
    add({ type: "fib", a: 4, b: 5, n: 6 });
    add({ type: "mul", start: 1, mul: 2, add: 3, n: 5 });
    add({ type: "arith", start: 15, step: 5, n: 5 });
    add({ type: "squares", from: 6, n: 5 });
    add({ type: "prod", from: 5, n: 5 });
    add({ type: "tri", from: 5, n: 5 });
    add({ type: "geo", start: 6, ratio: 2, n: 5 });
    add({ type: "grow", start: 7, first: 4, grow: 4, n: 5 });
    add({ type: "fib", a: 2, b: 5, n: 6 });
    add({ type: "mul", start: 4, mul: 2, add: 2, n: 5 });
    add({ type: "arith", start: 7, step: 6, n: 5 });
    add({ type: "cubes", from: 3, n: 4 });
    add({ type: "squares", from: 7, n: 5 });
    add({ type: "prod", from: 6, n: 4 });
    add({ type: "geo", start: 7, ratio: 2, n: 5 });
    add({ type: "grow", start: 3, first: 5, grow: 5, n: 5 });
    add({ type: "fib", a: 6, b: 7, n: 6 });
    add({ type: "mul", start: 8, mul: 2, add: -2, n: 5 });
    add({ type: "arith", start: 12, step: 4, n: 5 });
    add({ type: "tri", from: 6, n: 5 });
    add({ type: "squares", from: 8, n: 4 });
    var start, step, ratio, from, a, b, mul, extra, first, grow;
    for (start = 1; start <= 30; start++) {
      for (step = 2; step <= 12; step++) add({ type: "arith", start: start, step: step, n: 5 });
    }
    for (start = 2; start <= 9; start++) {
      add({ type: "geo", start: start, ratio: 2, n: 5 });
      add({ type: "geo", start: start, ratio: 3, n: 4 });
    }
    for (from = 1; from <= 16; from++) {
      add({ type: "squares", from: from, n: 4 });
      add({ type: "tri", from: from, n: 5 });
      if (from <= 12) add({ type: "prod", from: from, n: 5 });
      if (from <= 6) add({ type: "cubes", from: from, n: 4 });
    }
    for (a = 1; a <= 10; a++) {
      for (b = a; b <= 12; b++) add({ type: "fib", a: a, b: b, n: 6 });
    }
    for (start = 1; start <= 12; start++) {
      for (mul = 2; mul <= 3; mul++) {
        for (extra = -2; extra <= 3; extra++) add({ type: "mul", start: start, mul: mul, add: extra, n: 5 });
      }
    }
    for (start = 1; start <= 15; start++) {
      for (first = 2; first <= 6; first++) {
        for (grow = 1; grow <= 3; grow++) add({ type: "grow", start: start, first: first, grow: grow, n: 5 });
      }
    }
    var out = [], seen = {};
    specs.forEach(function (spec) {
      var terms = termsOf(spec);
      if (!terms.length || terms.some(function (n) { return n !== (n | 0) || n < 0 || n > 500; })) return;
      var key = terms.join(",");
      if (seen[key]) return;
      seen[key] = 1;
      out.push({
        type: spec.type,
        terms: terms,
        answer: terms[terms.length - 1],
        hint: HINT[spec.type],
        why: whyFor(spec, terms)
      });
    });
    return out;
  }

  function badNumber(raw) {
    if (!/^\d+$/.test(raw)) return true;
    if (raw.length > 1 && raw.charAt(0) === "0") return true;
    return false;
  }
  function tokenize(left) {
    var tokens = [], num = "", i, c;
    for (i = 0; i < left.length; i++) {
      c = left.charAt(i);
      if (c >= "0" && c <= "9") num += c;
      else if (OPS[c]) {
        if (!num || badNumber(num)) return null;
        tokens.push(+num);
        num = "";
        tokens.push(c);
      } else return null;
    }
    if (!num || badNumber(num)) return null;
    tokens.push(+num);
    if (typeof tokens[0] !== "number") return null;
    if (typeof tokens[tokens.length - 1] !== "number") return null;
    for (i = 1; i < tokens.length; i += 2) if (!OPS[tokens[i]] || typeof tokens[i + 1] !== "number") return null;
    return tokens;
  }
  function evalTokens(tokens) {
    var mid = [], i, a, b, op;
    for (i = 0; i < tokens.length; i++) {
      if (tokens[i] === "×" || tokens[i] === "÷") {
        a = mid.pop();
        op = tokens[i];
        b = tokens[++i];
        if (typeof a !== "number" || typeof b !== "number") return null;
        if (op === "×") mid.push(a * b);
        else {
          if (b === 0 || a % b !== 0) return null;
          mid.push(a / b);
        }
      } else mid.push(tokens[i]);
    }
    if (typeof mid[0] !== "number") return null;
    var val = mid[0];
    for (i = 1; i < mid.length; i += 2) {
      op = mid[i];
      b = mid[i + 1];
      if (typeof b !== "number") return null;
      if (op === "+") val += b;
      else if (op === "−") val -= b;
      else return null;
    }
    return val;
  }
  function isTrueEquation(s) {
    if (typeof s !== "string" || s.length !== EQ_LEN) return false;
    var parts = s.split("=");
    if (parts.length !== 2) return false;
    var left = parts[0], right = parts[1];
    if (!left || !right || badNumber(right)) return false;
    if (!/[+−×÷]/.test(left)) return false;
    var tokens = tokenize(left);
    if (!tokens) return false;
    var value = evalTokens(tokens);
    return value !== null && value >= 0 && value === +right;
  }

  function equations() {
    var found = {}, list = [];
    function keep(s) {
      if (s.length !== EQ_LEN || found[s] || !isTrueEquation(s)) return;
      var m = s.match(/^(\d+)([+×])(\d+)=(\d+)$/);
      if (m && +m[1] > +m[3]) s = m[3] + m[2] + m[1] + "=" + m[4];
      if (found[s] || !isTrueEquation(s)) return;
      found[s] = 1;
      list.push(s);
    }
    var a, b, c, d, val, s;
    for (a = 10; a <= 80; a++) {
      for (b = 10; b <= 80; b++) {
        val = a + b;
        if (val >= 10 && val <= 99) keep(a + "+" + b + "=" + val);
        val = a - b;
        if (val >= 10 && val <= 99) keep(a + "−" + b + "=" + val);
      }
    }
    for (a = 10; a <= 40; a++) {
      for (b = 2; b <= 9; b++) {
        val = a * b;
        if (val >= 100 && val <= 360) keep(a + "×" + b + "=" + val);
      }
    }
    for (a = 2; a <= 9; a++) {
      for (b = 10; b <= 40; b++) {
        val = a * b;
        if (val >= 100 && val <= 360) keep(a + "×" + b + "=" + val);
      }
    }
    for (a = 100; a <= 160; a++) {
      for (b = 2; b <= 9; b++) {
        if (a % b === 0) {
          val = a / b;
          if (val >= 10 && val <= 99) keep(a + "÷" + b + "=" + val);
        }
      }
    }
    for (a = 2; a <= 9; a++) {
      for (b = 2; b <= 9; b++) {
        for (c = 1; c <= 9; c++) {
          val = a * b + c;
          if (val >= 10 && val <= 99) keep(a + "×" + b + "+" + c + "=" + val);
          val = a * b - c;
          if (val >= 10 && val <= 99) keep(a + "×" + b + "−" + c + "=" + val);
          val = a + b * c;
          if (val >= 10 && val <= 99) keep(a + "+" + b + "×" + c + "=" + val);
        }
      }
    }
    for (a = 2; a <= 12; a++) {
      for (b = 2; b <= 12; b++) {
        for (c = 2; c <= 9; c++) {
          val = a * b * c;
          if (val >= 10 && val <= 99) keep(a + "×" + b + "×" + c + "=" + val);
        }
      }
    }
    var groups = {}, order = [];
    list.forEach(function (eq) {
      var sk = eq.replace(/[0-9]/g, "");
      if (!groups[sk]) { groups[sk] = []; order.push(sk); }
      groups[sk].push(eq);
    });
    order.forEach(function (sk) { groups[sk].sort(); });
    var picked = [], guard = 0;
    while (picked.length < 365 && guard < 5000) {
      var grew = false;
      for (var g = 0; g < order.length && picked.length < 365; g++) {
        var bucket = groups[order[g]];
        if (bucket.length) { picked.push(bucket.shift()); grew = true; }
      }
      if (!grew) break;
      guard++;
    }
    return picked;
  }

  function days() {
    var seq = sequences();
    var eq = equations();
    var n = Math.min(seq.length, eq.length);
    var out = [];
    for (var i = 0; i < n; i++) out.push({ sequence: seq[i], equation: eq[i] });
    return out;
  }
  function dayFor(iso) {
    var all = days();
    var n = puzzleNumber(iso);
    var i = ((n - 1) % all.length + all.length) % all.length;
    return { number: n, index: i, sequence: all[i].sequence, equation: all[i].equation };
  }

  function evaluate(guess, answer) {
    var n = answer.length, fb = [], left = answer.split(""), g = guess.split(""), i, j;
    for (i = 0; i < n; i++) fb[i] = "absent";
    for (i = 0; i < n; i++) if (g[i] === left[i]) { fb[i] = "correct"; left[i] = null; g[i] = null; }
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
  function shareText(title, num, seqSolved, seqUsed, eqSolved, eqRows, url) {
    var seqMarks = "";
    for (var i = 0; i < seqUsed; i++) seqMarks += (seqSolved && i === seqUsed - 1) ? "🟩" : "⬛";
    var head = title + " #" + num + " " + (seqSolved ? seqUsed : "X") + "/3 · " + (eqSolved ? eqRows.length : "X") + "/6";
    var grid = seqMarks + "\n" + eqRows.map(emojiRow).join("\n");
    return head + "\n\n" + grid + "\n\n" + url;
  }

  return {
    LAUNCH: LAUNCH, EQ_LEN: EQ_LEN, osloDate: osloDate, shiftDate: shiftDate, puzzleNumber: puzzleNumber,
    msUntilNext: msUntilNext, termsOf: termsOf, sequences: sequences, isTrueEquation: isTrueEquation,
    equations: equations, days: days, dayFor: dayFor, evaluate: evaluate, emojiRow: emojiRow, shareText: shareText
  };
});
