import logic from "./logic.js";
import assert from "node:assert/strict";

function checkPuzzle(p) {
  assert.equal(p.path.length, p.n * p.n);
  const seen = new Set(p.path);
  assert.equal(seen.size, p.path.length);
  for (let i = 1; i < p.path.length; i++) {
    assert.equal(logic.adjacent(p.path[i - 1], p.path[i], p.n), true);
  }
  assert.equal(p.marks[p.path[0]], 1);
  assert.equal(p.marks[p.path[p.path.length - 1]], p.last);
  assert.equal(logic.isSolved(p.path, p), true);
  const trail = [];
  for (const cell of p.path) {
    assert.equal(logic.canEnter(cell, trail, p), true);
    trail.push(cell);
  }
}

const a = logic.dailyPuzzle("2026-12-31");
const b = logic.dailyPuzzle("2026-12-31");
assert.deepEqual(a.path, b.path);
assert.deepEqual(a.pearls, b.pearls);
assert.notDeepEqual(logic.dailyPuzzle("2027-01-01").path, a.path);

for (const iso of ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"]) {
  const p = logic.dailyPuzzle(iso);
  assert.ok([5, 6, 7].includes(p.n));
  checkPuzzle(p);
}

for (let n = 5; n <= 7; n++) {
  for (let i = 0; i < 8; i++) {
    checkPuzzle(logic.build(n, "test-" + n + "-" + i));
  }
}

assert.equal(logic.practiceSize(0), 5);
assert.equal(logic.practiceSize(2), 6);
assert.equal(logic.practiceSize(5), 7);
assert.equal(logic.osloDate(new Date("2026-12-31T23:30:00Z")), "2027-01-01");

console.log("perlestien logic ok");
