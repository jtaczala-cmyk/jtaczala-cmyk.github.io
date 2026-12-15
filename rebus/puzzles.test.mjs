import test from "node:test";
import assert from "node:assert/strict";
import P from "./puzzles.js";
import L from "./logic.js";

const ALPHA = {
  en: /^[A-Z]+$/,
  no: /^[A-ZÆØÅ]+$/,
  pl: /^[A-ZĄĆĘŁŃÓŚŹŻ]+$/
};
const BANNED = /defender|space invaders|str[øo]m|pr[ąa]d|\bpower\b/i;

function checkList(lang, list) {
  assert.ok(list.length >= 30, lang + " has " + list.length);
  const seen = new Set();
  const bad = [];
  list.forEach(function (item, i) {
    const built = P.resolve(item.parts);
    if (built !== item.answer) bad.push(lang + " #" + (i + 1) + " builds " + built + " not " + item.answer);
    if (!ALPHA[lang].test(item.answer)) bad.push(lang + " letters " + item.answer);
    if (item.answer.length < 3 || item.answer.length > 12) bad.push("length " + item.answer);
    if (seen.has(item.answer)) bad.push("duplicate " + item.answer);
    seen.add(item.answer);
    if (BANNED.test(item.answer + " " + item.why)) bad.push("banned " + item.answer);
    if (!item.why || item.why.length < 8) bad.push("why " + item.answer);
  });
  assert.deepEqual(bad, []);
}

test("every rebus rebuilds its answer", function () {
  checkList("en", P.en);
  checkList("no", P.no);
  checkList("pl", P.pl);
});

test("Oslo date picks a stable puzzle, not the UTC day", function () {
  assert.equal(L.osloDate(new Date("2026-12-15T23:30:00Z")), "2026-12-16");
  assert.equal(L.puzzleNumber("2026-12-15"), 1);
  const a = L.puzzleFor(P.en, "2026-12-15");
  const b = L.puzzleFor(P.en, "2026-12-15");
  assert.equal(a.puzzle.answer, b.puzzle.answer);
  assert.notEqual(L.puzzleFor(P.en, "2026-12-15").puzzle.answer, L.puzzleFor(P.en, "2026-12-16").puzzle.answer);
});

test("letter feedback keeps duplicates honest", function () {
  assert.deepEqual(L.evaluate("KAKE", "KAKE"), ["correct", "correct", "correct", "correct"]);
  assert.deepEqual(L.evaluate("KATT", "KOPP"), ["correct", "absent", "absent", "absent"]);
  assert.deepEqual(L.evaluate("OTTO", "TOOT"), ["present", "present", "present", "present"]);
});
