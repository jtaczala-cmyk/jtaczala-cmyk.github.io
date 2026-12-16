import test from "node:test";
import assert from "node:assert/strict";
import L from "./logic.js";

test("Oslo date, not UTC, flips at Oslo midnight", function () {
  assert.equal(L.osloDate(new Date("2026-12-15T22:30:00Z")), "2026-12-15");
  assert.equal(L.osloDate(new Date("2026-12-15T23:30:00Z")), "2026-12-16");
});

test("puzzle number counts days since launch", function () {
  assert.equal(L.puzzleNumber("2026-12-15"), 1);
  assert.equal(L.puzzleNumber("2026-12-16"), 2);
  assert.equal(L.puzzleNumber("2027-01-01"), 18);
});

test("the same date always yields the same sequence", function () {
  var a = L.sequenceFor("2026-12-15");
  var b = L.sequenceFor("2026-12-15");
  assert.deepEqual(a, b);
  assert.equal(a.length, 5);
  a.forEach(function (id) { assert.match(id, /^[1-6]$/); });
  assert.notDeepEqual(L.sequenceFor("2026-12-15"), L.sequenceFor("2026-12-16"));
});

test("feedback keeps duplicates honest", function () {
  assert.deepEqual(L.evaluate(["1", "1", "2"], ["1", "3", "1"]), ["correct", "present", "absent"]);
  assert.deepEqual(L.evaluate(["1", "1"], ["1", "2"]), ["correct", "absent"]);
  assert.deepEqual(L.evaluate(["2", "1"], ["1", "2"]), ["present", "present"]);
  assert.deepEqual(L.evaluate(["1", "2", "3", "4", "5"], ["1", "2", "3", "4", "5"]), ["correct", "correct", "correct", "correct", "correct"]);
});

test("share text is Echo #N, the grid, and the link", function () {
  var text = L.shareText(4, true, 2, [["correct", "present", "absent", "absent", "correct"]], "https://stop60.no/echo/?c=abc&ref=share");
  assert.equal(text, "Echo #4 2/6\n\n🟩🟨⬛⬛🟩\n\nhttps://stop60.no/echo/?c=abc&ref=share");
  var lost = L.shareText(4, false, 6, [["absent", "absent", "absent", "absent", "absent"]], "https://stop60.no/echo/en/?ref=share");
  assert.match(lost, /^Echo #4 X\/6\n/);
});

test("six guesses is enough for a consistent player", function () {
  var space = [];
  (function rec(p) {
    if (p.length === 5) { space.push(p.slice()); return; }
    for (var c = 1; c <= 6; c++) { p.push(String(c)); rec(p); p.pop(); }
  })([]);
  assert.equal(space.length, 7776);
  var worst = 0;
  for (var n = 0; n < 40; n++) {
    var secret = space[(Math.random() * space.length) | 0];
    var rem = space;
    var guesses = 0;
    while (guesses < 6 && rem.length) {
      var guess = guesses === 0 ? ["1", "2", "3", "4", "5"] : rem[(Math.random() * rem.length) | 0];
      guesses++;
      var fb = L.evaluate(guess, secret);
      if (fb.every(function (f) { return f === "correct"; })) break;
      var key = fb.join(",");
      rem = rem.filter(function (s) { return L.evaluate(guess, s).join(",") === key; });
    }
    assert.ok(guesses <= 6, "needed " + guesses);
    if (guesses > worst) worst = guesses;
  }
  assert.ok(worst <= 6);
});
