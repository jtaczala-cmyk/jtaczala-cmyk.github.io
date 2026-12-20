/* Copyright (c) 2026 Stop60. All rights reserved. Vector art for the mouse game (2D, vivid). */
(function (g) {
'use strict';
var PLUM = '#3a1747', TAU = Math.PI * 2;
var PAL = [
  {b:'#4DB5FF', d:'#1E86E6', belly:'#D8F1FF', ear:'#FF8CBA'},
  {b:'#B47CFF', d:'#8447E8', belly:'#EBDCFF', ear:'#FF8CBA'},
  {b:'#3DE0A8', d:'#12B886', belly:'#D6FFF0', ear:'#FF8CBA'}
];
var GOLD = {b:'#FFC719', d:'#F59B00', belly:'#FFF0A8', ear:'#FF8A3D'};
var SNEAK = {b:'#6B4DF2', d:'#3F27B8', belly:'#CFC4FF', ear:'#FF7FB0'};

function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot || 0, 0, TAU); }
function fs(c, fill, lw) { c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = PLUM; c.lineJoin = 'round'; c.stroke(); } }
function poly(c, pts, u) { c.beginPath(); for (var i = 0; i < pts.length; i++) { var p = pts[i]; if (i) c.lineTo(p[0] * u, p[1] * u); else c.moveTo(p[0] * u, p[1] * u); } c.closePath(); }

function star(c, x, y, r, rot, fill, lw) {
  c.beginPath();
  for (var i = 0; i < 10; i++) { var a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); fs(c, fill, lw || 0);
}
function heart(c, x, y, r, fill) {
  c.beginPath(); c.moveTo(x, y + r * .9);
  c.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .4);
  c.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .2, x, y + r * .9);
  c.closePath(); fs(c, fill, Math.max(1, r * .18));
}

/* ---- mouse (also golden and sneaky) ---- */
function mouse(c, x, y, u, o) {
  o = o || {}; var kind = o.kind || 'mouse', pal = kind === 'golden' ? GOLD : kind === 'sneaky' ? SNEAK : (o.pal || PAL[0]);
  var mood = o.mood || 'happy', t = o.t || 0, lw = Math.max(2.4, u * .12), wig = Math.sin(t * 9) * .06;
  c.save(); c.translate(x, y); c.rotate((o.rot || 0));
  if (kind === 'golden') { var gl = c.createRadialGradient(0, -u * .3, u * .3, 0, -u * .3, u * 2.2); gl.addColorStop(0, 'rgba(255,230,90,.9)'); gl.addColorStop(1, 'rgba(255,230,90,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, -u * .3, u * 2.2, 0, TAU); c.fill(); }
  else { var sg = c.createRadialGradient(0, u * .2, u * .2, 0, u * .4, u * 1.5); sg.addColorStop(0, 'rgba(58,23,71,.18)'); sg.addColorStop(1, 'rgba(58,23,71,0)'); c.fillStyle = sg; c.beginPath(); c.ellipse(0, u * .55, u * 1.15, u * .42, 0, 0, TAU); c.fill(); }
  if (o.tail) { c.beginPath(); c.moveTo(u * .5, u * .9); c.bezierCurveTo(u * 1.7, u * 1.1, u * 1.7, u * .1 + wig * u * 4, u * 2.3, u * .2); c.lineWidth = u * .22; c.strokeStyle = PLUM; c.lineCap = 'round'; c.stroke(); c.lineWidth = u * .11; c.strokeStyle = pal.ear; c.stroke(); }
  /* ears */
  [-1, 1].forEach(function (s) { ell(c, s * u * .76, -u * .96, u * .56, u * .56); fs(c, pal.b, lw); ell(c, s * u * .76, -u * .92, u * .33, u * .33); fs(c, pal.ear, 0); ell(c, s * u * .7, -u * 1.04, u * .12, u * .1); fs(c, 'rgba(255,255,255,.45)', 0); });
  /* body + head */
  ell(c, 0, 0, u * 1.04, u * 1.14); fs(c, pal.b, lw);
  c.save(); ell(c, 0, 0, u * 1.04, u * 1.14); c.clip(); ell(c, 0, u * .64, u * .8, u * .64); fs(c, pal.belly, 0);
  ell(c, -u * .28, -u * .42, u * .42, u * .22); fs(c, 'rgba(255,255,255,.28)', 0); c.restore();
  /* cheeks */
  ell(c, -u * .64, u * .16, u * .18, u * .11); c.fillStyle = 'rgba(255,70,130,.62)'; c.fill();
  ell(c, u * .64, u * .16, u * .18, u * .11); c.fill();
  /* eyes */
  var ex = u * .38, ey = -u * .2;
  if (kind === 'sneaky') {
    c.beginPath(); c.moveTo(-u * .98, -u * .52); c.quadraticCurveTo(0, -u * .78, u * .98, -u * .52); c.lineTo(u * .92, -u * .02); c.quadraticCurveTo(0, -u * .22, -u * .92, -u * .02); c.closePath(); fs(c, '#1c1033', lw * .6);
    [-1, 1].forEach(function (s) { ell(c, s * ex, ey - u * .02, u * .21, u * .15); fs(c, '#fff', 0); ell(c, s * ex + s * u * .03, ey - u * .02, u * .08, u * .11); fs(c, '#1c1033', 0); });
  } else if (mood === 'dizzy') {
    c.lineWidth = lw * .85; c.strokeStyle = PLUM; c.lineCap = 'round';
    [-1, 1].forEach(function (s) { var cx = s * ex, d = u * .14; c.beginPath(); c.moveTo(cx - d, ey - d); c.lineTo(cx + d, ey + d); c.moveTo(cx + d, ey - d); c.lineTo(cx - d, ey + d); c.stroke(); });
  } else if (mood === 'wide') {
    [-1, 1].forEach(function (s) { ell(c, s * ex, ey, u * .26, u * .29); fs(c, '#fff', lw * .6); ell(c, s * ex + s * u * .02, ey + u * .02, u * .11, u * .14); fs(c, PLUM, 0); ell(c, s * ex + u * .05, ey - u * .08, u * .05, u * .05); fs(c, '#fff', 0); });
  } else {
    var bl = (t % 3.3) < .12;
    [-1, 1].forEach(function (s) {
      if (bl) { c.beginPath(); c.moveTo(s * ex - u * .13, ey); c.lineTo(s * ex + u * .13, ey); c.lineWidth = lw * .8; c.strokeStyle = PLUM; c.lineCap = 'round'; c.stroke(); }
      else { ell(c, s * ex, ey, u * .18, u * .24); fs(c, PLUM, 0); ell(c, s * ex + u * .06, ey - u * .09, u * .07, u * .07); fs(c, '#fff', 0); }
    });
  }
  /* nose, mouth, teeth, whiskers */
  ell(c, 0, u * .1, u * .14, u * .1); fs(c, '#FF5C93', lw * .5);
  c.lineWidth = lw * .7; c.strokeStyle = PLUM; c.lineCap = 'round';
  if (mood === 'dizzy') { ell(c, 0, u * .42, u * .12, u * .15); fs(c, '#7a1d3a', lw * .5); }
  else if (kind === 'sneaky') { c.beginPath(); c.moveTo(-u * .34, u * .3); c.quadraticCurveTo(0, u * .62, u * .34, u * .27); c.stroke(); c.beginPath(); c.moveTo(u * .16, u * .38); c.lineTo(u * .2, u * .52); c.lineTo(u * .3, u * .34); c.closePath(); fs(c, '#fff', lw * .4); }
  else { c.beginPath(); c.moveTo(-u * .24, u * .27); c.quadraticCurveTo(-u * .1, u * .42, 0, u * .27); c.quadraticCurveTo(u * .1, u * .42, u * .24, u * .27); c.stroke(); c.beginPath(); c.rect(-u * .08, u * .3, u * .16, u * .17); fs(c, '#fff', lw * .45); }
  c.lineWidth = lw * .5; c.strokeStyle = PLUM;
  [-1, 1].forEach(function (s) { for (var i = -1; i <= 1; i += 2) { c.beginPath(); c.moveTo(s * u * .58, u * .1 + i * u * .02); c.lineTo(s * u * 1.34, u * .1 + i * u * .2 - u * .02); c.stroke(); } });
  /* paws on the rim */
  if (!o.noPaws) [-1, 1].forEach(function (s) { ell(c, s * u * .52, u * .88, u * .24, u * .17); fs(c, pal.b, lw * .8); ell(c, s * u * .52, u * .9, u * .1, u * .07); fs(c, pal.ear, 0); });
  if (kind === 'golden') { /* crown */
    c.save(); c.translate(0, -u * 1.24); c.beginPath(); c.moveTo(-u * .44, u * .2); c.lineTo(-u * .52, -u * .32); c.lineTo(-u * .22, -u * .05); c.lineTo(0, -u * .48); c.lineTo(u * .22, -u * .05); c.lineTo(u * .52, -u * .32); c.lineTo(u * .44, u * .2); c.closePath(); fs(c, '#FFE03A', lw * .8);
    ell(c, 0, -u * .1, u * .09, u * .09); fs(c, '#FF3B6B', 0); c.restore();
  }
  c.restore();
}

function cheese(c, x, y, u, o) {
  o = o || {}; c.save(); c.translate(x, y); c.rotate(o.rot || 0); var lw = Math.max(2, u * .105);
  poly(c, [[-1.15, .95], [1.15, .95], [1.15, -.05], [-1.15, -.72]], u); fs(c, '#FFC21A', lw);
  poly(c, [[-1.15, -.72], [1.15, -.05], [.78, -.5], [-.62, -1.0]], u); fs(c, '#FFE86B', lw);
  [[-.62, .38, .22, .17], [.25, .62, .18, .13], [.72, .2, .14, .14], [-.85, .78, .1, .08]].forEach(function (h) { ell(c, h[0] * u, h[1] * u, h[2] * u, h[3] * u); fs(c, '#F59B00', 0); });
  ell(c, -u * .2, u * .22, u * .09, u * .12); fs(c, PLUM, 0); ell(c, u * .3, u * .3, u * .09, u * .12); fs(c, PLUM, 0);
  c.beginPath(); c.arc(u * .05, u * .42, u * .2, .15 * Math.PI, .85 * Math.PI); c.lineWidth = lw * .6; c.strokeStyle = PLUM; c.lineCap = 'round'; c.stroke();
  star(c, u * .75, -u * .6, u * .22, 0, '#fff', 0);
  c.restore();
}

function trap(c, x, y, u, o) {
  o = o || {}; c.save(); c.translate(x, y); var lw = Math.max(2.4, u * .12);
  /* danger halo so the trap never reads as a mouse */
  var hz = c.createRadialGradient(0, u * .1, u * .2, 0, u * .1, u * 1.35); hz.addColorStop(0, 'rgba(255,40,50,.32)'); hz.addColorStop(1, 'rgba(255,40,50,0)'); c.fillStyle = hz; c.beginPath(); c.arc(0, u * .1, u * 1.35, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-u * 1.18, u * .18); c.lineTo(u * 1.18, u * .18); c.lineTo(u * 1.06, u * 1.02); c.lineTo(-u * 1.06, u * 1.02); c.closePath(); fs(c, '#2A1018', lw);
  c.save(); c.beginPath(); c.moveTo(-u * 1.18, u * .18); c.lineTo(u * 1.18, u * .18); c.lineTo(u * 1.06, u * 1.02); c.lineTo(-u * 1.06, u * 1.02); c.closePath(); c.clip();
  c.fillStyle = '#FFD21F'; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * u * .42, u * .18); c.lineTo(i * u * .42 + u * .22, u * .18); c.lineTo(i * u * .42 - u * .08, u * 1.02); c.lineTo(i * u * .42 - u * .3, u * 1.02); c.closePath(); c.fill(); }
  c.restore();
  c.beginPath(); c.moveTo(-u * 1.18, u * .18); c.lineTo(u * 1.18, u * .18); c.lineTo(u * 1.06, u * 1.02); c.lineTo(-u * 1.06, u * 1.02); c.closePath(); c.lineWidth = lw; c.strokeStyle = '#FF2D3A'; c.stroke();
  /* bait cheese, still clearly a lure on a trap */
  poly(c, [[.22, .16], [.82, .16], [.82, -.16], [.22, -.34]], u * .82); fs(c, '#FFD21F', lw * .55);
  /* spring bar / jaws */
  c.lineCap = 'round';
  var snap = o.snap || 0;
  c.beginPath(); c.moveTo(-u * .92, u * .16);
  if (snap < .5) { c.lineTo(-u * .92, -u * .82); c.lineTo(u * .22, -u * .82); } else { c.lineTo(-u * .92, u * .02); c.lineTo(u * .86, u * .02); }
  c.lineWidth = u * .3; c.strokeStyle = '#1A0A12'; c.stroke(); c.lineWidth = u * .16; c.strokeStyle = '#F4F7FF'; c.stroke();
  if (snap < .5) { c.fillStyle = '#FF2D3A'; for (var t = 0; t < 4; t++) { var tx = -u * .55 + t * u * .28; c.beginPath(); c.moveTo(tx, -u * .7); c.lineTo(tx + u * .1, -u * .48); c.lineTo(tx + u * .2, -u * .7); c.closePath(); c.fill(); } }
  ell(c, -u * .92, u * .18, u * .2, u * .2); fs(c, '#C9D4E8', lw * .6);
  /* warning badge */
  c.beginPath(); c.arc(u * .78, -u * .18, u * .28, 0, TAU); fs(c, '#FF2D3A', lw * .55);
  c.fillStyle = '#fff'; c.font = '800 ' + Math.max(10, u * .38) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', u * .78, -u * .16);
  c.restore();
}

function paw(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); var lw = Math.max(2, r * .09);
  ell(c, 0, r * .18, r * .78, r * .66); fs(c, '#E8892A', lw);
  c.save(); ell(c, 0, r * .18, r * .78, r * .66); c.clip(); c.fillStyle = '#5B2A0A'; for (var i = -1; i <= 1; i += 2) { c.beginPath(); c.moveTo(i * r * .75, -r * .2); c.quadraticCurveTo(i * r * .45, r * .1, i * r * .8, r * .4); c.lineTo(i * r * .95, r * .4); c.lineTo(i * r * .95, -r * .2); c.fill(); } c.restore();
  [[-.62, -.38], [-.21, -.66], [.21, -.66], [.62, -.38]].forEach(function (p) { ell(c, p[0] * r, p[1] * r, r * .27, r * .31); fs(c, '#E8892A', lw); ell(c, p[0] * r, p[1] * r + r * .03, r * .13, r * .14); fs(c, '#FF8FB4', 0); });
  ell(c, 0, r * .3, r * .38, r * .3); fs(c, '#FF8FB4', 0);
  c.restore();
}

function yarn(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); var lw = Math.max(2, r * .1);
  c.beginPath(); c.moveTo(r * .6, r * .8); c.bezierCurveTo(r * 1.6, r * 1.3, r * 1.5, r * .6, r * 2.3, r * 1.0); c.lineWidth = r * .16; c.strokeStyle = PLUM; c.lineCap = 'round'; c.stroke(); c.lineWidth = r * .08; c.strokeStyle = '#E8222E'; c.stroke();
  ell(c, 0, 0, r, r); fs(c, '#F0283A', lw);
  c.save(); ell(c, 0, 0, r, r); c.clip(); c.lineWidth = r * .1; c.strokeStyle = '#FF8A94';
  for (var i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, 0, r * (.9 - Math.abs(i) * .12), r * 1.4, i * .45, 0, TAU); c.stroke(); }
  c.restore(); ell(c, -r * .35, -r * .4, r * .22, r * .12, -.6); fs(c, 'rgba(255,255,255,.7)', 0);
  c.restore();
}

/* ---- scene ---- */
function scene(c, W, H, L) {
  var wallH = L.wallH, u = L.cell;
  /* wall */
  var wg = c.createLinearGradient(0, 0, 0, wallH); wg.addColorStop(0, '#FFD23F'); wg.addColorStop(1, '#FFB52E'); c.fillStyle = wg; c.fillRect(0, 0, W, wallH);
  c.fillStyle = 'rgba(255,255,255,.28)'; for (var x = 0; x < W + 40; x += 38) { c.fillRect(x, 0, 12, wallH); }
  c.fillStyle = 'rgba(255,90,140,.35)'; for (var x2 = 19; x2 < W + 40; x2 += 38) for (var y2 = 16; y2 < wallH; y2 += 34) { heart(c, x2 + ((y2 / 34) % 2 ? 19 : 0), y2, 5, 'rgba(255,90,140,.45)'); }
  /* window (right) */
  var ww = Math.min(110, W * .26), wh = Math.min(wallH - 18, 92), wx = W - ww - 16, wy = 10;
  c.fillStyle = PLUM; c.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
  var sky = c.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, '#39B8FF'); sky.addColorStop(1, '#BDEBFF'); c.fillStyle = sky; c.fillRect(wx, wy, ww, wh);
  c.fillStyle = '#fff'; ell(c, wx + ww * .3, wy + wh * .35, ww * .2, wh * .12); c.fill(); ell(c, wx + ww * .5, wy + wh * .3, ww * .16, wh * .12); c.fill();
  c.fillStyle = '#fff'; c.fillRect(wx + ww / 2 - 3, wy, 6, wh); c.fillRect(wx, wy + wh / 2 - 3, ww, 6);
  c.fillStyle = '#E8222E'; c.beginPath(); c.moveTo(wx - 8, wy - 8); c.lineTo(wx + ww * .3, wy - 8); c.quadraticCurveTo(wx + ww * .12, wy + wh * .5, wx + ww * .02, wy + wh + 6); c.lineTo(wx - 8, wy + wh + 6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(wx + ww + 8, wy - 8); c.lineTo(wx + ww * .7, wy - 8); c.quadraticCurveTo(wx + ww * .88, wy + wh * .5, wx + ww * .98, wy + wh + 6); c.lineTo(wx + ww + 8, wy + wh + 6); c.closePath(); c.fill();
  /* shelf with jars (left) */
  if (!L.noShelf) { var sx = 58, sy = Math.min(wallH - 26, 62), jw = 26;
  c.fillStyle = '#8A4B1E'; c.fillRect(sx - 6, sy + 2, Math.min(W * .34, 150), 9); c.fillStyle = PLUM; c.fillRect(sx - 6, sy + 11, Math.min(W * .34, 150), 3);
  ['#FF3B6B', '#7A3CFF', '#27C93F', '#FF8A00'].forEach(function (col, i) { var jx = sx + i * (jw + 6); if (jx + jw > sx + Math.min(W * .34, 150) - 6) return; c.fillStyle = col; c.strokeStyle = PLUM; c.lineWidth = 2.4; c.beginPath(); c.roundRect ? c.roundRect(jx, sy - 28, jw, 30, 5) : c.rect(jx, sy - 28, jw, 30); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(jx + 3, sy - 34, jw - 6, 6); c.strokeRect(jx + 3, sy - 34, jw - 6, 6); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(jx + 4, sy - 22, 4, 16); }); }
  /* baseboard */
  c.fillStyle = '#B5361F'; c.fillRect(0, wallH, W, 12); c.fillStyle = '#FF6A3D'; c.fillRect(0, wallH, W, 4); c.fillStyle = PLUM; c.fillRect(0, wallH + 12, W, 3);
  /* floor tiles */
  var fy = wallH + 15, ts = Math.max(34, u * .5);
  c.save(); c.beginPath(); c.rect(0, fy, W, H - fy); c.clip();
  for (var r = 0; fy + r * ts < H + ts; r++) for (var q = -1; q * ts < W + ts; q++) { c.fillStyle = (r + q) % 2 === 0 ? '#27C7B3' : '#FFF1CC'; c.fillRect(q * ts + (r % 2 ? 0 : 0), fy + r * ts, ts + 1, ts + 1); }
  var sh = c.createLinearGradient(0, fy, 0, fy + 60); sh.addColorStop(0, 'rgba(58,23,71,.28)'); sh.addColorStop(1, 'rgba(58,23,71,0)'); c.fillStyle = sh; c.fillRect(0, fy, W, 60);
  c.restore();
  /* rug */
  var R = L.rug; function rr(x, y, w, h, rad) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, rad); else c.rect(x, y, w, h); }
  c.fillStyle = 'rgba(58,23,71,.25)'; rr(R.x + 6, R.y + 10, R.w, R.h, 26); c.fill();
  c.strokeStyle = PLUM; c.lineWidth = 3;
  rr(R.x, R.y, R.w, R.h, 26); c.fillStyle = '#E8284F'; c.fill(); c.stroke();
  rr(R.x + 9, R.y + 9, R.w - 18, R.h - 18, 20); c.fillStyle = '#FFD23F'; c.fill();
  rr(R.x + 15, R.y + 15, R.w - 30, R.h - 30, 16); c.fillStyle = '#FF6A8C'; c.fill();
  c.save(); rr(R.x + 15, R.y + 15, R.w - 30, R.h - 30, 16); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)';
  for (var yy = R.y + 24, k = 0; yy < R.y + R.h; yy += 26, k++) for (var xx = R.x + 24 + (k % 2 ? 13 : 0); xx < R.x + R.w; xx += 26) { ell(c, xx, yy, 4, 4); c.fill(); }
  c.restore();
}

g.MHArt = {PAL: PAL, GOLD: GOLD, SNEAK: SNEAK, PLUM: PLUM, mouse: mouse, cheese: cheese, trap: trap, paw: paw, yarn: yarn, star: star, heart: heart, scene: scene, ell: ell};
})(window);
