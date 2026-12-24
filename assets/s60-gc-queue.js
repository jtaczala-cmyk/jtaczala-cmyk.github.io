/* Pace GoatCounter hits so a page never exceeds the 4-request burst limit.
   Echo Start fires several events at once (cta, game start, retention).
   Every goatcounter.count call on the page goes through this queue. */
(function () {
  "use strict";
  if (window.s60GcCount) return;

  var GAP_MS = 450;
  var MIN_GAP_MS = 400;
  var MAX_BURST = 4;
  var BURST_MS = 2000;
  var WAIT_NATIVE_MS = 5000;
  var queue = [];
  var lastSent = 0;
  var recent = [];
  var pumping = false;
  var nativeCount = null;
  var waitStarted = 0;

  function now() { return Date.now(); }

  function prune(t) {
    recent = recent.filter(function (stamp) { return t - stamp < BURST_MS; });
  }

  function pixel(vars) {
    try {
      vars = vars || {};
      var path = vars.path != null ? String(vars.path) : "";
      var title = vars.title != null ? String(vars.title) : path;
      var img = new Image();
      var url = "https://jtaczala-games.goatcounter.com/count?p=" + encodeURIComponent(path) +
        "&t=" + encodeURIComponent(title) + "&rnd=" + Math.random().toString(36).slice(2, 7);
      if (vars.event) url += "&e=true";
      img.src = url;
    } catch (e) {}
  }

  function send(vars) {
    if (typeof nativeCount === "function") {
      try { nativeCount(vars); return; } catch (e) {}
    }
    pixel(vars);
  }

  function pump() {
    pumping = true;
    if (!queue.length) {
      pumping = false;
      waitStarted = 0;
      return;
    }
    var t = now();
    if (typeof nativeCount !== "function") {
      if (!waitStarted) waitStarted = t;
      if (t - waitStarted < WAIT_NATIVE_MS) {
        setTimeout(pump, 80);
        return;
      }
    }
    prune(t);
    var wait = 0;
    if (lastSent && t - lastSent < MIN_GAP_MS) wait = MIN_GAP_MS - (t - lastSent);
    if (lastSent && t - lastSent < GAP_MS) wait = Math.max(wait, GAP_MS - (t - lastSent));
    if (recent.length >= MAX_BURST) {
      var until = BURST_MS - (t - recent[0]) + 20;
      if (until > wait) wait = until;
    }
    if (wait > 0) {
      setTimeout(pump, wait);
      return;
    }
    var vars = queue.shift();
    lastSent = now();
    recent.push(lastSent);
    send(vars);
    if (queue.length) setTimeout(pump, GAP_MS);
    else {
      pumping = false;
      waitStarted = 0;
    }
  }

  function enqueue(vars) {
    queue.push(vars || {});
    if (!pumping) pump();
  }

  function queuedCount(vars) {
    enqueue(vars);
  }

  function captureNative(fn) {
    if (typeof fn === "function" && fn !== queuedCount) nativeCount = fn;
  }

  function hookGoatcounter(g) {
    if (!g) g = {};
    if (g.__s60GcHooked) return g;
    try {
      captureNative(g.count);
      Object.defineProperty(g, "count", {
        configurable: true,
        enumerable: true,
        get: function () { return queuedCount; },
        set: function (fn) { captureNative(fn); }
      });
      g.__s60GcHooked = true;
    } catch (e) {
      if (typeof g.count === "function" && g.count !== queuedCount) {
        nativeCount = g.count;
        g.count = queuedCount;
      }
    }
    return g;
  }

  var current = window.goatcounter;
  try {
    Object.defineProperty(window, "goatcounter", {
      configurable: true,
      enumerable: true,
      get: function () { return current; },
      set: function (v) { current = hookGoatcounter(v || {}); }
    });
  } catch (e2) {}
  current = hookGoatcounter(current || {});
  try { window.goatcounter = current; } catch (e3) {}

  window.s60GcCount = function (path, title) {
    enqueue({ path: path, title: title || path, event: true });
  };
  window.s60GcQueue = {
    enqueue: enqueue,
    gap: GAP_MS,
    maxBurst: MAX_BURST,
    pending: function () { return queue.length; }
  };
})();
