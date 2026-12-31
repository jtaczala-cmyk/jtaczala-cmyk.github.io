/* Perlestien / Pearl Path / Perłowa ścieżka — puzzle generation.
   Every board is built from a Hamiltonian path, so a solution always exists. */
(function (root) {
  "use strict";

  function osloDate(d) {
    d = d || new Date();
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Oslo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }).format(d);
    } catch (e) {
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, "0");
      var day = String(d.getDate()).padStart(2, "0");
      return y + "-" + m + "-" + day;
    }
  }

  function hashSeed(str) {
    var h = 2166136261;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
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

  function daysBetween(a, b) {
    var da = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10));
    var db = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10));
    return Math.round((db - da) / 86400000);
  }

  var EPOCH = "2026-12-31";

  function puzzleNumber(iso) {
    return Math.max(1, daysBetween(EPOCH, iso) + 1);
  }

  function dailySize(iso) {
    var n = puzzleNumber(iso);
    var cycle = [5, 6, 6, 7, 5, 6, 7];
    return cycle[(n - 1) % cycle.length];
  }

  function practiceSize(solved) {
    solved = solved || 0;
    if (solved < 2) return 5;
    if (solved < 5) return 6;
    return 7;
  }

  function pearlCount(n) {
    if (n <= 5) return 6;
    if (n === 6) return 8;
    return 10;
  }

  function snake(n) {
    var path = [];
    for (var r = 0; r < n; r++) {
      if (r % 2 === 0) {
        for (var c = 0; c < n; c++) path.push(r * n + c);
      } else {
        for (var c2 = n - 1; c2 >= 0; c2--) path.push(r * n + c2);
      }
    }
    return path;
  }

  function hamiltonian(n, rng) {
    var total = n * n;
    var dirs = [1, -1, n, -n];
    function neighbors(id, used) {
      var r = (id / n) | 0;
      var c = id % n;
      var out = [];
      for (var d = 0; d < 4; d++) {
        var rr = r + (d === 2 ? 1 : d === 3 ? -1 : 0);
        var cc = c + (d === 0 ? 1 : d === 1 ? -1 : 0);
        if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        var nid = rr * n + cc;
        if (!used[nid]) out.push(nid);
      }
      return out;
    }
    function degree(id, used) {
      return neighbors(id, used).length;
    }
    for (var attempt = 0; attempt < 48; attempt++) {
      var start = Math.floor(rng() * total);
      var path = [start];
      var used = new Uint8Array(total);
      used[start] = 1;
      var steps = 0;
      var ok = false;
      function dfs() {
        if (path.length === total) return true;
        if (++steps > 120000) return false;
        var cur = path[path.length - 1];
        var opts = neighbors(cur, used);
        opts.sort(function (a, b) {
          var da = degree(a, used);
          var db = degree(b, used);
          if (da !== db) return da - db;
          return rng() - 0.5;
        });
        for (var i = 0; i < opts.length; i++) {
          var nid = opts[i];
          used[nid] = 1;
          path.push(nid);
          if (dfs()) return true;
          path.pop();
          used[nid] = 0;
        }
        return false;
      }
      ok = dfs();
      if (ok) return path;
    }
    return snake(n);
  }

  function placePearls(path, count, rng) {
    var last = path.length - 1;
    var picks = [0, last];
    var gap = Math.max(2, Math.floor(path.length / (count + 2)));
    var guard = 0;
    while (picks.length < count && guard++ < 800) {
      var i = 1 + Math.floor(rng() * (last - 1));
      var ok = true;
      for (var p = 0; p < picks.length; p++) {
        if (Math.abs(picks[p] - i) < gap) { ok = false; break; }
      }
      if (ok) picks.push(i);
      if (guard % 120 === 0 && gap > 1) gap--;
    }
    while (picks.length < count) {
      var j = 1 + Math.floor(rng() * (last - 1));
      if (picks.indexOf(j) < 0) picks.push(j);
    }
    picks.sort(function (a, b) { return a - b; });
    var pearls = [];
    for (var k = 0; k < picks.length; k++) {
      pearls.push({ cell: path[picks[k]], n: k + 1, at: picks[k] });
    }
    return pearls;
  }

  function build(n, seedStr) {
    var rng = mulberry32(hashSeed(seedStr));
    var path = hamiltonian(n, rng);
    var pearls = placePearls(path, pearlCount(n), rng);
    var marks = {};
    for (var i = 0; i < pearls.length; i++) marks[pearls[i].cell] = pearls[i].n;
    return {
      n: n,
      seed: seedStr,
      path: path,
      pearls: pearls,
      marks: marks,
      last: pearls.length
    };
  }

  function dailyPuzzle(iso) {
    iso = iso || osloDate();
    var n = dailySize(iso);
    return build(n, "perlestien-daily-" + iso);
  }

  function practicePuzzle(solved, salt) {
    var n = practiceSize(solved);
    var seed = "perlestien-practice-" + n + "-" + String(salt || Date.now()) + "-" + Math.floor(Math.random() * 1e9);
    return build(n, seed);
  }

  function adjacent(a, b, n) {
    var ar = (a / n) | 0, ac = a % n;
    var br = (b / n) | 0, bc = b % n;
    return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
  }

  function nextNeeded(path, marks) {
    var need = 1;
    for (var i = 0; i < path.length; i++) {
      if (marks[path[i]] === need) need++;
    }
    return need;
  }

  function canEnter(cell, trail, puzzle) {
    if (trail.indexOf(cell) >= 0) return false;
    if (!trail.length) return puzzle.marks[cell] === 1;
    if (!adjacent(trail[trail.length - 1], cell, puzzle.n)) return false;
    var mark = puzzle.marks[cell];
    if (!mark) return true;
    return mark === nextNeeded(trail, puzzle.marks);
  }

  function isSolved(trail, puzzle) {
    if (trail.length !== puzzle.n * puzzle.n) return false;
    if (puzzle.marks[trail[0]] !== 1) return false;
    if (puzzle.marks[trail[trail.length - 1]] !== puzzle.last) return false;
    return nextNeeded(trail, puzzle.marks) === puzzle.last + 1;
  }

  function solutionPrefix(trail, puzzle) {
    for (var i = 0; i < trail.length; i++) {
      if (trail[i] !== puzzle.path[i]) return false;
    }
    return true;
  }

  var api = {
    osloDate: osloDate,
    hashSeed: hashSeed,
    puzzleNumber: puzzleNumber,
    dailySize: dailySize,
    practiceSize: practiceSize,
    pearlCount: pearlCount,
    dailyPuzzle: dailyPuzzle,
    practicePuzzle: practicePuzzle,
    build: build,
    adjacent: adjacent,
    nextNeeded: nextNeeded,
    canEnter: canEnter,
    isSolved: isSolved,
    solutionPrefix: solutionPrefix,
    EPOCH: EPOCH
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PerleLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
