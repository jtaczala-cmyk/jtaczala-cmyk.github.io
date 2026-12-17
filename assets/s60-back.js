/* Stop60 "All games" control: a small corner button during play and a big button on end screens.
   Include: <script src="/assets/s60-back.js" data-game="redning" data-pos="bl" data-end="after:#oAgain" defer></script>
   data-pos: tl | tr | bl | br (corner), data-dx / data-dy: extra offset in px, data-compact="1": icon only,
   data-end: end-screen anchors separated by "|": "after:SEL", "before:SEL" or "in:SEL" (append).
   End screens ("after:"/"before:" anchors) also get a small "Follow Stop60" row (Facebook / X, new tab) plus a "Today's challenge" link to /daily/; data-follow="0" turns it off. */
(function () {
  'use strict';
  if (window.__s60back) return; window.__s60back = 1;
  var s = document.currentScript || document.querySelector('script[src*="s60-back.js"]');
  var ds = (s && s.dataset) || {};
  var game = ds.game || (location.pathname.split('/')[1] || 'game');
  var pos = ds.pos || 'tl', dx = +ds.dx || 0, dy = +ds.dy || 0, compact = ds.compact === '1';
  var cornerOn = ds.corner !== '0';
  var hideSel = ds.hide || '';
  var ends = (ds.end || '').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
  var TXT = { no: 'Alle spill', en: 'All games', pl: 'Wszystkie gry' };
  var HOME = { no: '/', en: '/en/', pl: '/pl/' };
  var follow = ds.follow !== '0';
  var FB = 'https://www.facebook.com/profile.php?id=61595192884017', XURL = 'https://x.com/stop60_games';
  var DURL = { no: '/daily/', en: '/en/daily/', pl: '/pl/daily/' };
  var DTXT = { no: '🎯 Dagens utfordring', en: '🎯 Today’s challenge', pl: '🎯 Dzisiejsze wyzwanie' };
  var FTXT = { no: 'Følg stop60.no – ny utfordring hver dag', en: 'Follow stop60.no – a new challenge every day', pl: 'Obserwuj stop60.no – nowe wyzwanie codziennie' };
  function lang() {
    var l = (document.documentElement.getAttribute('data-lang') || document.documentElement.lang || '').toLowerCase();
    if (/^pl/.test(l)) return 'pl';
    if (/^en/.test(l)) return 'en';
    if (/^(nb|nn|no)/.test(l)) return 'no';
    var p = location.pathname;
    if (/\/(pl|prywatnosc)\//.test(p) || /^\/prad\//.test(p)) return 'pl';
    if (/\/en\//.test(p) || /^\/power\//.test(p)) return 'en';
    return 'no';
  }
  /* Round stop60.no mark: 26px beside a label, 34px inside the 44px corner button. */
  var ICON = '<img src="/assets/logo-round.svg" alt="" width="26" height="26" decoding="async">';
  var css = '' +
    '.s60b{position:fixed;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;height:44px;min-width:44px;padding:0 14px 0 8px;border-radius:22px;' +
    'background:rgba(12,16,26,.72);color:#fff;border:1.5px solid rgba(255,255,255,.55);font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.01em;' +
    'text-decoration:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none;box-shadow:0 2px 8px rgba(0,0,0,.35);' +
    '-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:.9;cursor:pointer}' +
    '.s60b:hover,.s60b:focus-visible{opacity:1;background:rgba(12,16,26,.9)}.s60b:active{transform:scale(.96)}' +
    '.s60b img,.s60B img{width:26px;height:26px;flex:none;display:block;border-radius:50%;object-fit:cover}' +
    '.s60b.s60c{width:44px;height:44px;min-width:44px;padding:0;justify-content:center;border-radius:50%}.s60b.s60c span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.s60b.s60c img{width:34px;height:34px}' +
    '.s60B{display:flex!important;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;width:100%;max-width:340px;min-height:48px;margin:10px auto 4px!important;padding:10px 16px;' +
    'border-radius:12px;background:#fff;color:#111;border:2px solid #111;font:700 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;' +
    'box-shadow:0 2px 0 rgba(0,0,0,.25);-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer;position:relative;z-index:2}' +
    '.s60B:active{transform:translateY(1px)}' +
    '.s60F{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 8px;box-sizing:border-box;width:100%;max-width:340px;margin:6px auto 4px!important;padding:0;' +
    'font:600 13px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:inherit;position:relative;z-index:2;text-align:center}' +
    '.s60F span{flex:1 0 100%;opacity:.9}.s60F a{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:6px 14px;border-radius:18px;' +
    'background:#1877f2;color:#fff;text-decoration:none;font-weight:700;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.s60F a.x{background:#111;border:1px solid rgba(255,255,255,.6)}' +
    '.s60F a.d{background:linear-gradient(180deg,#ffd23f,#ff9f1c);color:#1a1200;border:1px solid rgba(0,0,0,.35);box-shadow:0 0 10px rgba(255,190,40,.55)}' +
    '@media print{.s60b{display:none}}';
  function off(v, side) { return 'calc(env(safe-area-inset-' + side + ', 0px) + ' + (8 + v) + 'px)'; }
  function go(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    if (go.busy) return; go.busy = 1; setTimeout(function () { go.busy = 0; }, 1500);
    var url = HOME[lang()];
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'back-to-games-' + game, title: 'Back to games', event: true }); } catch (e) {}
    var nav = function () { location.href = url; };
    var d = document;
    try {
      if (d.fullscreenElement && d.exitFullscreen) { d.exitFullscreen().then(nav, nav); setTimeout(nav, 600); return; }
      if (d.webkitFullscreenElement && d.webkitExitFullscreen) { d.webkitExitFullscreen(); setTimeout(nav, 150); return; }
    } catch (e) {}
    nav();
  }
  function wire(a) {
    var down = false;
    var stop = function (e) { e.stopPropagation(); };
    a.addEventListener('pointerdown', function (e) { down = true; e.stopPropagation(); });
    a.addEventListener('pointerup', function (e) { if (down) { down = false; go(e); } });
    a.addEventListener('pointercancel', function () { down = false; });
    a.addEventListener('touchstart', stop, { passive: true });
    a.addEventListener('touchend', stop);
    a.addEventListener('mousedown', stop);
    a.addEventListener('click', go);
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
  }
  function make(cls) {
    var a = document.createElement('a');
    a.className = cls; a.setAttribute('role', 'link'); a.setAttribute('data-s60back', '1');
    a.setAttribute('translate', 'no');
    fill(a); wire(a); return a;
  }
  function fill(a) {
    var l = lang(), t = TXT[l];
    a.href = HOME[l]; a.setAttribute('aria-label', t + ' – stop60.no'); a.title = t;
    a.innerHTML = ICON + '<span>' + t + '</span>';
  }
  function fillF(r) {
    var l = lang();
    var dl = /\/daily\//.test(location.pathname) ? '' : '<a class="d" href="' + DURL[l] + '" data-n="daily">' + DTXT[l] + '</a>';
    r.innerHTML = '<span>' + FTXT[l] + '</span>' + dl + '<a href="' + FB + '" target="_blank" rel="noopener" data-n="fb">Facebook</a><a class="x" href="' + XURL + '" target="_blank" rel="noopener" data-n="x">X</a>';
    var as = r.getElementsByTagName('a');
    for (var i = 0; i < as.length; i++) (function (a) {
      var stop = function (e) { e.stopPropagation(); };
      ['pointerdown', 'pointerup', 'mousedown', 'touchend'].forEach(function (t) { a.addEventListener(t, stop); });
      a.addEventListener('touchstart', stop, { passive: true });
      a.addEventListener('click', function (e) {
        e.stopPropagation();
        var n = a.getAttribute('data-n');
        try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: n === 'daily' ? 'daily-from-end-' + game : 'follow-' + n + '-end-' + game, title: n === 'daily' ? 'Daily challenge from end screen' : 'Follow stop60.no', event: true }); } catch (x) {}
      });
    })(as[i]);
  }
  function makeF() {
    var r = document.createElement('div');
    r.className = 's60F'; r.setAttribute('translate', 'no'); r.setAttribute('data-s60follow', '1');
    fillF(r); return r;
  }
  var corner, bigs = [], rows = [];
  function relabel() { if (corner) fill(corner); bigs.forEach(fill); rows.forEach(fillF); }
  function injectEnds() {
    ends.forEach(function (spec) {
      var m = /^(after|before|in):(.+)$/.exec(spec), how = m ? m[1] : 'in', sel = m ? m[2] : spec;
      var els; try { els = document.querySelectorAll(sel); } catch (e) { return; }
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.__s60b && el.__s60b.isConnected) continue;
        var b = make('s60B');
        if (how === 'after') el.parentNode.insertBefore(b, el.nextSibling);
        else if (how === 'before') el.parentNode.insertBefore(b, el);
        else el.appendChild(b);
        el.__s60b = b; bigs.push(b);
        if (follow && how !== 'in') { var r = makeF(); b.parentNode.insertBefore(r, b.nextSibling); rows.push(r); }
      }
    });
    bigs = bigs.filter(function (b) { return b.isConnected; });
    rows = rows.filter(function (r) { return r.isConnected; });
  }
  function cornerHidden() {
    if (!hideSel) return false;
    var el; try { el = document.querySelector(hideSel); } catch (e) { return false; }
    if (!el) return false;
    if (el.hidden || el.getAttribute('hidden') != null) return false;
    var st = getComputedStyle(el);
    return st.display !== 'none' && st.visibility !== 'hidden';
  }
  function placeCorner() {
    if (!corner) return;
    var hide = cornerHidden();
    if (corner.hidden !== hide) corner.hidden = hide;
    if (!corner.isConnected) document.body.appendChild(corner);
  }
  function init() {
    if (!document.body || document.getElementById('s60back')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (cornerOn) {
      corner = make(compact ? 's60b s60c' : 's60b'); corner.id = 's60back';
      var v = pos.charAt(0) === 'b' ? 'bottom' : 'top', h = pos.charAt(1) === 'r' ? 'right' : 'left';
      corner.style[v] = off(dy, v); corner.style[h] = off(dx, h);
      document.body.appendChild(corner);
      placeCorner();
    }
    injectEnds();
    var q = 0;
    new MutationObserver(function (muts) {
      var langChanged = false, vis = false, inject = false;
      for (var i = 0; i < muts.length; i++) {
        var a = muts[i].attributeName;
        if (muts[i].type === 'childList') inject = true;
        if (a === 'lang' || a === 'data-lang') langChanged = true;
        if (a === 'hidden') { vis = true; inject = true; }
        if (a === 'class') vis = true;
      }
      if (langChanged) relabel();
      if (vis) placeCorner();
      if (inject && ends.length && !q) { q = 1; requestAnimationFrame(function () { q = 0; injectEnds(); }); }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang', 'data-lang', 'hidden', 'class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
