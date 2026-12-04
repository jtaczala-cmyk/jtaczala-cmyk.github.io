/* Stop60 chess rules + computer player. © 2026 Stop60. All rights reserved.
   Board: 64 squares, index = rank*8 + file (a1 = 0, h8 = 63). White = uppercase, black = lowercase. */
(function (root) {
  'use strict';
  var KN = [], KG = [], RAYS = [];
  var DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]; // 0-3 rook, 4-7 bishop
  (function () {
    var kn = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
    for (var s = 0; s < 64; s++) {
      var f = s & 7, r = s >> 3, a, i, d;
      a = []; for (i = 0; i < 8; i++) { var nf = f + kn[i][0], nr = r + kn[i][1]; if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) a.push(nr * 8 + nf); } KN[s] = a;
      a = []; for (i = 0; i < 8; i++) { nf = f + DIRS[i][0]; nr = r + DIRS[i][1]; if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) a.push(nr * 8 + nf); } KG[s] = a;
      RAYS[s] = [];
      for (d = 0; d < 8; d++) { a = []; nf = f + DIRS[d][0]; nr = r + DIRS[d][1]; while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) { a.push(nr * 8 + nf); nf += DIRS[d][0]; nr += DIRS[d][1]; } RAYS[s][d] = a; }
    }
  })();
  function isW(p) { return p >= 'A' && p <= 'Z'; }
  function col(p) { return p ? (isW(p) ? 'w' : 'b') : null; }
  function low(p) { return p.toLowerCase(); }

  function Pos(fen) { this.load(fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); }
  Pos.prototype.load = function (fen) {
    var parts = fen.trim().split(/\s+/), rows = parts[0].split('/');
    this.b = new Array(64).fill(null);
    for (var i = 0; i < 8; i++) {
      var r = 7 - i, f = 0;
      for (var c of rows[i]) { if (/\d/.test(c)) f += +c; else { this.b[r * 8 + f] = c; f++; } }
    }
    this.turn = parts[1] || 'w';
    var cs = parts[2] || '-';
    this.cr = { K: cs.indexOf('K') >= 0, Q: cs.indexOf('Q') >= 0, k: cs.indexOf('k') >= 0, q: cs.indexOf('q') >= 0 };
    this.ep = (parts[3] && parts[3] !== '-') ? sqi(parts[3]) : -1;
    this.half = +(parts[4] || 0); this.full = +(parts[5] || 1);
    this.undo = []; this.keys = [this.key()];
  };
  function sqi(n) { return (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97); }
  function sqn(i) { return String.fromCharCode(97 + (i & 7)) + ((i >> 3) + 1); }
  Pos.prototype.fen = function () {
    var s = '';
    for (var r = 7; r >= 0; r--) { var e = 0; for (var f = 0; f < 8; f++) { var p = this.b[r * 8 + f]; if (!p) e++; else { if (e) { s += e; e = 0; } s += p; } } if (e) s += e; if (r) s += '/'; }
    var c = (this.cr.K ? 'K' : '') + (this.cr.Q ? 'Q' : '') + (this.cr.k ? 'k' : '') + (this.cr.q ? 'q' : '');
    return s + ' ' + this.turn + ' ' + (c || '-') + ' ' + (this.ep >= 0 ? sqn(this.ep) : '-') + ' ' + this.half + ' ' + this.full;
  };
  Pos.prototype.key = function () {
    var ep = -1;
    if (this.ep >= 0) { // ep only counts if a pawn can actually take
      var pw = this.turn === 'w' ? 'P' : 'p', back = this.turn === 'w' ? -8 : 8, f = this.ep & 7;
      if ((f > 0 && this.b[this.ep + back - 1] === pw) || (f < 7 && this.b[this.ep + back + 1] === pw)) ep = this.ep;
    }
    var s = ''; for (var i = 0; i < 64; i++) s += this.b[i] || '.';
    return s + this.turn + (this.cr.K ? 1 : 0) + (this.cr.Q ? 1 : 0) + (this.cr.k ? 1 : 0) + (this.cr.q ? 1 : 0) + ep;
  };
  Pos.prototype.attacked = function (s, by) {
    var b = this.b, i, a, d, t, p;
    var P = by === 'w' ? 'P' : 'p', N = by === 'w' ? 'N' : 'n', B = by === 'w' ? 'B' : 'b', R = by === 'w' ? 'R' : 'r', Q = by === 'w' ? 'Q' : 'q', K = by === 'w' ? 'K' : 'k';
    var f = s & 7;
    if (by === 'w') { if (s >= 8) { if (f > 0 && b[s - 9] === P) return true; if (f < 7 && b[s - 7] === P) return true; } }
    else { if (s < 56) { if (f > 0 && b[s + 7] === P) return true; if (f < 7 && b[s + 9] === P) return true; } }
    a = KN[s]; for (i = 0; i < a.length; i++) if (b[a[i]] === N) return true;
    a = KG[s]; for (i = 0; i < a.length; i++) if (b[a[i]] === K) return true;
    for (d = 0; d < 8; d++) {
      a = RAYS[s][d];
      for (i = 0; i < a.length; i++) { p = b[a[i]]; if (p) { if (p === Q || (d < 4 ? p === R : p === B)) return true; break; } }
    }
    return false;
  };
  Pos.prototype.kingSq = function (c) { var K = c === 'w' ? 'K' : 'k'; for (var i = 0; i < 64; i++) if (this.b[i] === K) return i; return -1; };
  Pos.prototype.inCheck = function (c) { c = c || this.turn; var k = this.kingSq(c); return k >= 0 && this.attacked(k, c === 'w' ? 'b' : 'w'); };

  Pos.prototype.pseudo = function (capsOnly) {
    var b = this.b, me = this.turn, op = me === 'w' ? 'b' : 'w', mv = [], s, p, t, i, a, d, lp;
    function add(from, to, piece, cap, flag, promo) { mv.push({ from: from, to: to, piece: piece, cap: cap, flag: flag || '', promo: promo || null }); }
    for (s = 0; s < 64; s++) {
      p = b[s]; if (!p || col(p) !== me) continue; lp = low(p);
      if (lp === 'p') {
        var dir = me === 'w' ? 8 : -8, start = me === 'w' ? 1 : 6, last = me === 'w' ? 7 : 0, f = s & 7, r = s >> 3, to = s + dir;
        var promos = me === 'w' ? ['Q', 'R', 'B', 'N'] : ['q', 'r', 'b', 'n'];
        if (!b[to]) {
          if ((to >> 3) === last) { for (i = 0; i < 4; i++) add(s, to, p, null, 'promo', promos[i]); }
          else if (!capsOnly) { add(s, to, p, null); if (r === start && !b[to + dir]) add(s, to + dir, p, null, 'double'); }
        }
        for (var df = -1; df <= 1; df += 2) {
          if (f + df < 0 || f + df > 7) continue;
          t = to + df;
          if (b[t] && col(b[t]) === op) {
            if ((t >> 3) === last) { for (i = 0; i < 4; i++) add(s, t, p, b[t], 'promo', promos[i]); } else add(s, t, p, b[t]);
          } else if (t === this.ep) add(s, t, p, me === 'w' ? 'p' : 'P', 'ep');
        }
      } else if (lp === 'n' || lp === 'k') {
        a = lp === 'n' ? KN[s] : KG[s];
        for (i = 0; i < a.length; i++) { t = a[i]; if (!b[t]) { if (!capsOnly) add(s, t, p, null); } else if (col(b[t]) === op) add(s, t, p, b[t]); }
        if (lp === 'k' && !capsOnly) {
          if (me === 'w' && s === 4) {
            if (this.cr.K && b[7] === 'R' && !b[5] && !b[6] && !this.attacked(4, op) && !this.attacked(5, op) && !this.attacked(6, op)) add(4, 6, p, null, 'ck');
            if (this.cr.Q && b[0] === 'R' && !b[1] && !b[2] && !b[3] && !this.attacked(4, op) && !this.attacked(3, op) && !this.attacked(2, op)) add(4, 2, p, null, 'cq');
          } else if (me === 'b' && s === 60) {
            if (this.cr.k && b[63] === 'r' && !b[61] && !b[62] && !this.attacked(60, op) && !this.attacked(61, op) && !this.attacked(62, op)) add(60, 62, p, null, 'ck');
            if (this.cr.q && b[56] === 'r' && !b[57] && !b[58] && !b[59] && !this.attacked(60, op) && !this.attacked(59, op) && !this.attacked(58, op)) add(60, 58, p, null, 'cq');
          }
        }
      } else {
        var d0 = lp === 'b' ? 4 : 0, d1 = lp === 'r' ? 4 : 8;
        for (d = d0; d < d1; d++) {
          a = RAYS[s][d];
          for (i = 0; i < a.length; i++) { t = a[i]; if (!b[t]) { if (!capsOnly) add(s, t, p, null); } else { if (col(b[t]) === op) add(s, t, p, b[t]); break; } }
        }
      }
    }
    return mv;
  };
  Pos.prototype.make = function (m) {
    var b = this.b, me = this.turn;
    this.undo.push({ m: m, cr: { K: this.cr.K, Q: this.cr.Q, k: this.cr.k, q: this.cr.q }, ep: this.ep, half: this.half, full: this.full });
    b[m.from] = null;
    if (m.flag === 'ep') b[m.to + (me === 'w' ? -8 : 8)] = null;
    b[m.to] = m.promo || m.piece;
    if (m.flag === 'ck') { if (me === 'w') { b[7] = null; b[5] = 'R'; } else { b[63] = null; b[61] = 'r'; } }
    if (m.flag === 'cq') { if (me === 'w') { b[0] = null; b[3] = 'R'; } else { b[56] = null; b[59] = 'r'; } }
    if (m.piece === 'K') { this.cr.K = this.cr.Q = false; } if (m.piece === 'k') { this.cr.k = this.cr.q = false; }
    if (m.from === 0 || m.to === 0) this.cr.Q = false; if (m.from === 7 || m.to === 7) this.cr.K = false;
    if (m.from === 56 || m.to === 56) this.cr.q = false; if (m.from === 63 || m.to === 63) this.cr.k = false;
    this.ep = m.flag === 'double' ? (m.from + m.to) >> 1 : -1;
    this.half = (m.cap || low(m.piece) === 'p') ? 0 : this.half + 1;
    if (me === 'b') this.full++;
    this.turn = me === 'w' ? 'b' : 'w';
  };
  Pos.prototype.unmake = function () {
    var u = this.undo.pop(), m = u.m, b = this.b;
    this.turn = this.turn === 'w' ? 'b' : 'w';
    var me = this.turn;
    b[m.from] = m.piece; b[m.to] = null;
    if (m.flag === 'ep') b[m.to + (me === 'w' ? -8 : 8)] = m.cap; else if (m.cap) b[m.to] = m.cap;
    if (m.flag === 'ck') { if (me === 'w') { b[5] = null; b[7] = 'R'; } else { b[61] = null; b[63] = 'r'; } }
    if (m.flag === 'cq') { if (me === 'w') { b[3] = null; b[0] = 'R'; } else { b[59] = null; b[56] = 'r'; } }
    this.cr = u.cr; this.ep = u.ep; this.half = u.half; this.full = u.full;
  };
  Pos.prototype.moves = function (capsOnly) {
    var ps = this.pseudo(capsOnly), out = [], me = this.turn;
    for (var i = 0; i < ps.length; i++) { this.make(ps[i]); if (!this.inCheck(me)) out.push(ps[i]); this.unmake(); }
    return out;
  };
  // game-level move (keeps repetition history)
  Pos.prototype.play = function (m) { this.make(m); this.keys.push(this.key()); };
  Pos.prototype.takeBack = function () { if (!this.undo.length) return null; var m = this.undo[this.undo.length - 1].m; this.unmake(); this.keys.pop(); return m; };
  Pos.prototype.reps = function () { var k = this.keys[this.keys.length - 1], n = 0; for (var i = 0; i < this.keys.length; i++) if (this.keys[i] === k) n++; return n; };
  Pos.prototype.insufficient = function () {
    var minors = [], i, p;
    for (i = 0; i < 64; i++) { p = this.b[i]; if (!p) continue; var l = low(p); if (l === 'k') continue; if (l === 'p' || l === 'r' || l === 'q') return false; minors.push({ l: l, c: ((i >> 3) + (i & 7)) & 1, s: col(p) }); }
    if (minors.length <= 1) return true;
    if (minors.every(function (x) { return x.l === 'b'; })) { var c0 = minors[0].c; return minors.every(function (x) { return x.c === c0; }); }
    return false;
  };
  // status: {over, result:'w'|'b'|'d', why:'mate'|'stalemate'|'fifty'|'rep'|'material', check}
  Pos.prototype.status = function () {
    var ms = this.moves(), ch = this.inCheck();
    if (!ms.length) return ch ? { over: true, result: this.turn === 'w' ? 'b' : 'w', why: 'mate', check: true } : { over: true, result: 'd', why: 'stalemate', check: false };
    if (this.insufficient()) return { over: true, result: 'd', why: 'material', check: ch };
    if (this.half >= 100) return { over: true, result: 'd', why: 'fifty', check: ch };
    if (this.reps() >= 3) return { over: true, result: 'd', why: 'rep', check: ch };
    return { over: false, check: ch, moves: ms };
  };
  Pos.prototype.perft = function (d) { if (!d) return 1; var ms = this.moves(), n = 0; if (d === 1) return ms.length; for (var i = 0; i < ms.length; i++) { this.make(ms[i]); n += this.perft(d - 1); this.unmake(); } return n; };

  /* ---------- computer player ---------- */
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PST = { // from white's view, index a8..h8 first row (rank 8) for readability
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    ke: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
  };
  function pstIdx(s, white) { var f = s & 7, r = s >> 3; return white ? (7 - r) * 8 + f : r * 8 + f; }
  function evaluate(pos) { // from side to move
    var b = pos.b, sc = 0, mat = 0, i, p, l, w;
    for (i = 0; i < 64; i++) { p = b[i]; if (p && low(p) !== 'k' && low(p) !== 'p') mat += VAL[low(p)]; }
    var endg = mat <= 2600;
    for (i = 0; i < 64; i++) {
      p = b[i]; if (!p) continue; l = low(p); w = isW(p);
      var v = VAL[l] + PST[l === 'k' && endg ? 'ke' : l][pstIdx(i, w)];
      sc += w ? v : -v;
    }
    return pos.turn === 'w' ? sc : -sc;
  }
  function order(ms) {
    for (var i = 0; i < ms.length; i++) { var m = ms[i]; m._o = (m.cap ? 10 * VAL[low(m.cap)] - VAL[low(m.piece)] + 1000 : 0) + (m.promo ? 800 : 0); }
    ms.sort(function (a, b) { return b._o - a._o; });
    return ms;
  }
  function Search(pos, deadline) { this.pos = pos; this.nodes = 0; this.deadline = deadline; this.stop = false; }
  Search.prototype.q = function (alpha, beta, depth) {
    var pos = this.pos; this.nodes++;
    var stand = evaluate(pos);
    if (stand >= beta) return beta; if (stand > alpha) alpha = stand;
    if (depth > 6) return alpha;
    var ms = order(pos.moves(true));
    for (var i = 0; i < ms.length; i++) { pos.make(ms[i]); var v = -this.q(-beta, -alpha, depth + 1); pos.unmake(); if (v >= beta) return beta; if (v > alpha) alpha = v; }
    return alpha;
  };
  Search.prototype.ab = function (depth, alpha, beta, ply) {
    var pos = this.pos;
    if ((++this.nodes & 1023) === 0 && Date.now() > this.deadline) this.stop = true;
    if (this.stop) return 0;
    if (ply && (pos.half >= 100)) return 0;
    if (depth <= 0) return this.q(alpha, beta, 0);
    var ms = order(pos.moves());
    if (!ms.length) return pos.inCheck() ? -100000 + ply : 0;
    for (var i = 0; i < ms.length; i++) { pos.make(ms[i]); var v = -this.ab(depth - 1, -beta, -alpha, ply + 1); pos.unmake(); if (this.stop) return 0; if (v >= beta) return beta; if (v > alpha) alpha = v; }
    return alpha;
  };
  // level 1..3 ; returns {from,to,promo}
  function think(fen, history, level) {
    var pos = new Pos(fen); var ms = pos.moves(); if (!ms.length) return null;
    var cfg = [null, { d: 1, noise: 120, q: false, ms: 300 }, { d: 2, noise: 25, q: true, ms: 700 }, { d: 4, noise: 0, q: true, ms: 1400 }][level] || { d: 2, noise: 25, q: true, ms: 700 };
    var se = new Search(pos, Date.now() + cfg.ms * 4), best = null;
    if (!cfg.q) se.q = function () { this.nodes++; return evaluate(this.pos); };
    var scored = [];
    for (var d = 1; d <= cfg.d; d++) {
      var res = [], alpha = -1e9;
      order(ms);
      if (best) { ms.splice(ms.indexOf(best), 1); ms.unshift(best); }
      for (var i = 0; i < ms.length; i++) {
        pos.make(ms[i]);
        var v = -se.ab(d - 1, -1e9, 1e9, 1);
        // avoid walking into a repetition draw when winning
        if (history && history.indexOf(pos.key()) >= 0 && v > 50) v -= 60;
        pos.unmake();
        if (se.stop) break;
        res.push({ m: ms[i], v: v });
      }
      if (se.stop && d > 1) break;
      scored = res; res.sort(function (a, b) { return b.v - a.v; }); best = res.length ? res[0].m : best;
      if (Date.now() > se.deadline - cfg.ms * 3 && d >= 2) break;
    }
    if (!scored.length) scored = ms.map(function (m) { return { m: m, v: 0 }; });
    scored.forEach(function (s) { s.n = s.v + (cfg.noise ? (Math.random() - 0.5) * 2 * cfg.noise : 0); if (Math.abs(s.v) > 50000) s.n = s.v; });
    scored.sort(function (a, b) { return b.n - a.n; });
    var m = scored[0].m;
    return { from: m.from, to: m.to, promo: m.promo, nodes: se.nodes };
  }

  var api = { Pos: Pos, think: think, sqn: sqn, sqi: sqi, col: col, evaluate: evaluate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof document === 'undefined' && typeof self !== 'undefined' && typeof importScripts === 'function') {
    self.onmessage = function (e) { var d = e.data; var r = think(d.fen, d.history, d.level); self.postMessage({ id: d.id, move: r }); };
  } else root.S60Chess = api;
})(this);
