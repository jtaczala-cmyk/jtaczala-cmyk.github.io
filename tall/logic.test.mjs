import test from "node:test";
import assert from "node:assert/strict";
import L from "./logic.js";

test("Oslo date is not UTC", function () {
  assert.equal(L.osloDate(new Date("2026-12-15T23:30:00Z")), "2026-12-16");
  assert.equal(L.puzzleNumber("2026-12-15"), 1);
});

test("the sample sequence 2, 6, 12, 20 continues to 30", function () {
  const terms = L.termsOf({ type: "prod", from: 1, n: 5 });
  assert.deepEqual(terms, [2, 6, 12, 20, 30]);
});

test("order of operations is respected", function () {
  assert.equal(L.isTrueEquation("8×7−2=54"), true);
  assert.equal(L.isTrueEquation("8×7−2=58"), false);
  assert.equal(L.isTrueEquation("6+8×7=62"), true);
  assert.equal(L.isTrueEquation("12+34=46"), true);
  assert.equal(L.isTrueEquation("12+34=47"), false);
  assert.equal(L.isTrueEquation("01+34=35"), false);
  assert.equal(L.isTrueEquation("10÷0=10"), false);
  assert.equal(L.isTrueEquation("10÷3=3"), false);
});

test("at least 365 distinct days, each sequence and equation checks out", function () {
  const all = L.days();
  assert.ok(all.length >= 365, "days " + all.length);
  const seenS = new Set();
  const seenE = new Set();
  all.forEach(function (day, i) {
    const seq = day.sequence;
    assert.ok(seq.terms.length >= 4, "short sequence " + i);
    assert.equal(seq.answer, seq.terms[seq.terms.length - 1]);
    assert.ok(seq.hint.no && seq.hint.en && seq.hint.pl);
    assert.ok(seq.why.no.indexOf(String(seq.answer)) >= 0);
    assert.ok(seq.why.en.indexOf(String(seq.answer)) >= 0);
    assert.ok(seq.why.pl.indexOf(String(seq.answer)) >= 0);
    assert.equal(seenS.has(seq.terms.join(",")), false);
    seenS.add(seq.terms.join(","));
    assert.equal(day.equation.length, 8);
    assert.equal(L.isTrueEquation(day.equation), true, day.equation);
    assert.equal(seenE.has(day.equation), false, day.equation);
    seenE.add(day.equation);
    assert.equal(/defender|space invaders|str[øo]m|pr[ąa]d|\bpower\b/i.test(day.equation + seq.why.en), false);
  });
});

test("the same Oslo date always picks the same day", function () {
  const a = L.dayFor("2026-12-15");
  const b = L.dayFor("2026-12-15");
  assert.equal(a.equation, b.equation);
  assert.deepEqual(a.sequence.terms, b.sequence.terms);
  assert.notEqual(L.dayFor("2026-12-15").equation, L.dayFor("2026-12-16").equation);
});

test("tile colours keep duplicates honest", function () {
  assert.deepEqual(L.evaluate("12+34=46", "12+34=46").every(function (f) { return f === "correct"; }), true);
  assert.deepEqual(L.evaluate("12+43=46", "12+34=46")[4], "present");
});

test("share text names both stages", function () {
  const text = L.shareText("Dagens tall", 3, true, 2, true, [["correct", "absent"]], "https://stop60.no/tall/?c=abc&ref=share");
  assert.match(text, /^Dagens tall #3 2\/3 · 1\/6\n\n⬛🟩\n🟩⬜\n\nhttps:\/\/stop60\.no\/tall\/\?c=abc&ref=share$/);
});
