/* Stop60 shareable score card.
   On the end screen: a challenge line, the game link, Share (navigator.share,
   otherwise copy + "Copied!" / "Skopiowano!" / "Kopiert!"), and a PNG download
   drawn on an offscreen canvas. No network. GoatCounter "<game>-scorecard-share|copy|download"
   when the counter is already on the page.

   Sneaky Bugs (repo jtaczala-cmyk/robaki, served at /robaki/) can reuse this file:
     S60ScoreCard.mount({
       slot: "s60ScoreCard", game: "robaki",
       lang: function () { return document.documentElement.lang.indexOf("en") === 0 ? "en" : "pl"; },
       gameName: "Sneaky Bugs",
       score: function () { return currentScore; }
     });
     S60ScoreCard.refresh(); // call again when the run ends or the language changes
*/
(function () {
  "use strict";
  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  var UI = {
    no: {
      share: "Del", download: "Last ned kort (PNG)", copied: "Kopiert!",
      fail: "Kunne ikke kopiere", score: "Poeng", beat: "Klarer du å slå meg?",
      heading: "Delbart resultatkort",
      challenge: "Jeg fikk {n} poeng i {g} ({d}). Klarer du å slå det?"
    },
    pl: {
      share: "Udostępnij", download: "Pobierz kartę (PNG)", copied: "Skopiowano!",
      fail: "Nie udało się skopiować", score: "Punkty", beat: "Pobij mój wynik!",
      heading: "Karta wyniku do udostępnienia",
      challenge: "Mam {n} pkt w {g} ({d}). Pobijesz ten wynik?"
    },
    en: {
      share: "Share", download: "Download card (PNG)", copied: "Copied!",
      fail: "Could not copy", score: "Score", beat: "Can you beat me?",
      heading: "Shareable score card",
      challenge: "I scored {n} in {g} ({d}). Can you beat it?"
    }
  };
  var THEME = {
    kattesprang: { bg1: "#6a2878", bg2: "#2a1030", accent: "#ffc93c", accent2: "#ff5c8a", ink: "#fff6e8" },
    stjernestorm: { bg1: "#4a2230", bg2: "#140a1c", accent: "#e8b33c", accent2: "#d7262e", ink: "#f6eedc" },
    kometknus: { bg1: "#24306e", bg2: "#0b1030", accent: "#f2c14e", accent2: "#59e3a0", ink: "#f6f1e6" },
    robaki: { bg1: "#4a242c", bg2: "#1c1518", accent: "#ffc94a", accent2: "#ed354b", ink: "#f7f3f4" }
  };
  var NAMES = {
    kattesprang: { no: "Kattesprang", pl: "Koci Skok", en: "Cat Leap" },
    stjernestorm: { no: "Stjernestorm", pl: "Gwiezdna burza", en: "Star Storm" },
    kometknus: { no: "Kometknus", pl: "Kometknus", en: "Comet Crusher" },
    robaki: { no: "Sneaky Bugs", pl: "Sneaky Bugs", en: "Sneaky Bugs" }
  };
  var CSS = "" +
    "#s60ScoreCard:empty{display:none}" +
    ".s60sc{position:relative;z-index:1;margin:12px auto 6px;max-width:340px;width:100%;text-align:center;color:inherit}" +
    ".s60sc-card{position:relative;overflow:hidden;border-radius:18px;padding:12px 14px 10px 18px;text-align:left;" +
    "background:linear-gradient(155deg,var(--s60sc-bg1),var(--s60sc-bg2));color:var(--s60sc-ink);" +
    "border:1px solid rgba(255,255,255,.28);box-shadow:0 10px 28px rgba(0,0,0,.28)}" +
    ".s60sc-card:before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--s60sc-accent)}" +
    ".s60sc-brand{font:800 11px/1 " + FONT + ";letter-spacing:.22em;color:var(--s60sc-accent)}" +
    ".s60sc-game{margin-top:3px;font:800 1.15rem/1.15 " + FONT + ";color:var(--s60sc-ink)}" +
    ".s60sc-date{margin-top:2px;font:700 .78rem/1.2 " + FONT + ";color:var(--s60sc-ink)}" +
    ".s60sc-score{margin-top:1px;font:800 2.35rem/1 " + FONT + ";font-variant-numeric:tabular-nums;letter-spacing:-.03em;color:var(--s60sc-accent)}" +
    ".s60sc-meta{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin-top:2px;" +
    "font:700 .72rem/1.2 " + FONT + ";letter-spacing:.08em;text-transform:uppercase;color:var(--s60sc-ink)}" +
    ".s60sc-host{letter-spacing:0;text-transform:none;font-size:.78rem;font-weight:700;color:var(--s60sc-accent);opacity:1}" +
    ".s60sc-text{margin:10px 0 2px;font:600 .92rem/1.35 " + FONT + ";text-align:center;-webkit-user-select:text;user-select:text}" +
    ".s60sc-link{margin:0 0 8px;font:700 .8rem/1.3 " + FONT + ";text-align:center;-webkit-user-select:text;user-select:text;overflow-wrap:anywhere}" +
    ".s60sc-link a{color:inherit}" +
    ".s60sc-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}" +
    ".s60sc-actions button{flex:1 1 138px;min-height:44px;margin:0;padding:8px 12px;border-radius:12px;cursor:pointer;" +
    "font:700 .92rem/1.2 " + FONT + ";letter-spacing:0;text-transform:none;animation:none;box-shadow:none;" +
    "-webkit-appearance:none;appearance:none;touch-action:manipulation}" +
    ".s60sc-actions button:focus-visible{outline:2px solid var(--s60sc-accent);outline-offset:2px}" +
    ".s60sc-actions button:active{transform:scale(.97)}" +
    ".s60sc-share{background:var(--s60sc-accent);color:#1a1208;border:0}" +
    ".s60sc-dl{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.45)}" +
    ".s60sc-toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10001;" +
    "background:#1c1612;color:#fff8ee;padding:10px 14px;border-radius:12px;font:600 14px/1.3 " + FONT + ";" +
    "box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:88vw;text-align:center}" +
    "@media (max-height:700px){.s60sc{margin:8px auto 4px}.s60sc-score{font-size:2rem}.s60sc-text{margin-top:8px}}" +
    "@media (prefers-reduced-motion:reduce){.s60sc-actions button:active{transform:none}}";

  function langOf(l) {
    l = String(l || (document.documentElement.getAttribute("data-lang") || document.documentElement.lang || "en")).slice(0, 2).toLowerCase();
    if (l === "nb" || l === "nn") l = "no";
    return UI[l] ? l : "en";
  }
  function pick(v) { return typeof v === "function" ? v() : v; }
  function fmt(n, lang) {
    n = Math.round(Number(n));
    if (!isFinite(n)) n = 0;
    var neg = n < 0;
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : " ");
    return (neg ? "-" : "") + s;
  }
  function gameURL(game, lang) {
    var slug = String(game || "").replace(/^\/+|\/+$/g, "");
    if (slug === "robaki") return "https://stop60.no/robaki/" + (lang === "en" ? "en/" : lang === "no" ? "no/" : "");
    var path = "/" + slug + "/";
    if (lang === "en" || lang === "pl") path += lang + "/";
    return "https://stop60.no" + path;
  }
  function hostOf(url) { return String(url || "").replace(/^https?:\/\//, ""); }
  function sentence(o) {
    o = o || {};
    var l = langOf(o.lang);
    var name = o.gameName || (NAMES[o.game] && NAMES[o.game][l]) || "stop60.no";
    var date = (window.S60Retention && S60Retention.dateLabel) ? S60Retention.dateLabel(l) : "";
    var line = UI[l].challenge.replace("{n}", fmt(o.score, l)).replace("{g}", name);
    if (!date) return line.replace(" ({d})", "").replace("{d}", "");
    return line.replace("{d}", date);
  }
  function track(game, action) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        var path = game + "-scorecard-" + action;
        window.goatcounter.count({ path: path, title: game + " scorecard " + action, event: true });
      }
    } catch (e) {}
  }
  function legacyCopy(s) {
    var ta = document.createElement("textarea");
    ta.value = s;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove();
    return ok;
  }
  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(s).then(function () { return true; }, function () { return legacyCopy(s); });
    }
    return Promise.resolve(legacyCopy(s));
  }
  function ensureCSS() {
    if (document.getElementById("s60sc-css")) return;
    var st = document.createElement("style");
    st.id = "s60sc-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  var toastEl, toastT, labelT;
  function toast(msg) {
    if (!toastEl || !toastEl.isConnected) {
      toastEl = document.createElement("div");
      toastEl.className = "s60sc-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    clearTimeout(toastT);
    toastT = setTimeout(function () { if (toastEl) toastEl.remove(); toastEl = null; }, 1800);
  }
  function themeOf(opts, game) {
    var base = THEME[game] || THEME.stjernestorm;
    var extra = opts.theme || {};
    return {
      bg1: extra.bg1 || base.bg1,
      bg2: extra.bg2 || base.bg2,
      accent: extra.accent || base.accent,
      accent2: extra.accent2 || base.accent2,
      ink: extra.ink || base.ink
    };
  }
  function read(opts) {
    var l = langOf(pick(opts.lang));
    var name = pick(opts.gameName) || (NAMES[opts.game] && NAMES[opts.game][l]) || "stop60.no";
    var sc = Number(pick(opts.score));
    if (!isFinite(sc)) sc = 0;
    var url = pick(opts.url) || gameURL(opts.game, l);
    url = String(url).split("#")[0].split("?")[0];
    var custom = pick(opts.text);
    custom = String(custom || "").replace(/^\s+|\s+$/g, "");
    return {
      l: l, ui: UI[l], name: String(name), score: sc, scoreText: fmt(sc, l),
      url: url, host: hostOf(url),
      date: (window.S60Retention && S60Retention.dateLabel) ? S60Retention.dateLabel(l) : "",
      challenge: custom || sentence({ lang: l, score: sc, gameName: name, game: opts.game }),
      theme: themeOf(opts, opts.game)
    };
  }
  function fit(g, text, max, size, weight) {
    var px = size;
    do {
      g.font = weight + " " + px + "px " + FONT;
      if (g.measureText(text).width <= max || px <= 22) return px;
      px -= 2;
    } while (px > 20);
    return px;
  }
  function paint(state) {
    var W = 1200, H = 630, scale = 2, th = state.theme;
    var c = document.createElement("canvas");
    c.width = W * scale;
    c.height = H * scale;
    var g = c.getContext("2d");
    g.scale(scale, scale);
    g.fillStyle = th.bg1;
    g.fillRect(0, 0, W, H);
    g.fillStyle = th.accent;
    g.fillRect(0, 0, 18, H);
    g.globalAlpha = 0.16;
    g.fillStyle = th.accent2;
    g.beginPath(); g.arc(1040, 90, 180, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(160, 560, 90, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    g.fillStyle = th.accent;
    g.font = "800 26px " + FONT;
    g.fillText("stop60.no", 64, 70);
    g.fillStyle = th.ink;
    var titlePx = fit(g, state.name, W - 150, 54, "800");
    g.font = "800 " + titlePx + "px " + FONT;
    g.fillText(state.name, 64, 148);
    if (state.date) {
      g.globalAlpha = 0.92;
      g.font = "700 28px " + FONT;
      g.fillText(state.date, 64, 188);
      g.globalAlpha = 1;
    }
    g.fillStyle = th.accent;
    var scorePx = fit(g, state.scoreText, W - 150, 132, "800");
    g.font = "800 " + scorePx + "px " + FONT;
    var scoreBase = (state.date ? 210 : 168) + scorePx * 0.78;
    g.fillText(state.scoreText, 64, scoreBase);
    g.fillStyle = th.ink;
    g.globalAlpha = 0.92;
    g.font = "700 26px " + FONT;
    g.fillText(state.ui.score.toUpperCase(), 68, scoreBase + 46);
    var beatPx = fit(g, state.ui.beat, W - 150, 36, "700");
    g.font = "700 " + beatPx + "px " + FONT;
    g.fillText(state.ui.beat, 64, scoreBase + 104);
    g.globalAlpha = 1;
    g.fillStyle = "rgba(0,0,0,.28)";
    g.fillRect(18, H - 78, W - 18, 78);
    g.fillStyle = th.accent;
    var urlPx = fit(g, state.url, W - 140, 30, "700");
    g.font = "700 " + urlPx + "px " + FONT;
    g.fillText(state.url, 64, 592);
    return c;
  }
  function fileName(game, score) {
    var slug = String(game || "stop60").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return "stop60-" + (slug || "game") + "-" + Math.round(Number(score) || 0) + ".png";
  }
  function pngBlob(canvas) {
    var url = canvas.toDataURL("image/png");
    var bin = atob(url.split(",")[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: "image/png" });
  }
  function download(state, game) {
    var canvas = paint(state);
    var blob = pngBlob(canvas);
    var href = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = href;
    a.download = fileName(game, state.score);
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(href); }, 2500);
    track(game, "download");
  }
  var current = null;

  function render() {
    if (!current || !current.slot) return;
    ensureCSS();
    var opts = current.opts;
    var state = read(opts);
    current.state = state;
    var slot = current.slot;
    var th = state.theme;
    slot.replaceChildren();
    var root = document.createElement("section");
    root.className = "s60sc";
    root.style.setProperty("--s60sc-bg1", th.bg1);
    root.style.setProperty("--s60sc-bg2", th.bg2);
    root.style.setProperty("--s60sc-accent", th.accent);
    root.style.setProperty("--s60sc-ink", th.ink);
    root.setAttribute("aria-label", state.ui.heading);
    var card = document.createElement("div");
    card.className = "s60sc-card";
    card.setAttribute("aria-hidden", "true");
    function line(cls, text) {
      var n = document.createElement("div");
      n.className = cls;
      n.textContent = text;
      return n;
    }
    card.appendChild(line("s60sc-brand", "stop60.no"));
    card.appendChild(line("s60sc-game", state.name));
    if (state.date) card.appendChild(line("s60sc-date", state.date));
    var sc = line("s60sc-score", state.scoreText);
    sc.setAttribute("data-s60sc", "score");
    card.appendChild(sc);
    var meta = document.createElement("div");
    meta.className = "s60sc-meta";
    meta.appendChild(line("s60sc-unit", state.ui.score));
    meta.appendChild(line("s60sc-host", state.host));
    card.appendChild(meta);
    var p = document.createElement("p");
    p.className = "s60sc-text";
    p.setAttribute("data-s60sc", "challenge");
    p.textContent = state.challenge;
    var linkP = document.createElement("p");
    linkP.className = "s60sc-link";
    var a = document.createElement("a");
    a.href = state.url;
    a.setAttribute("data-s60sc", "link");
    a.textContent = state.host;
    linkP.appendChild(a);
    var actions = document.createElement("div");
    actions.className = "s60sc-actions";
    var share = document.createElement("button");
    share.type = "button";
    share.className = "s60sc-share";
    share.setAttribute("data-s60sc", "share");
    share.textContent = state.ui.share;
    var dl = document.createElement("button");
    dl.type = "button";
    dl.className = "s60sc-dl";
    dl.setAttribute("data-s60sc", "download");
    dl.textContent = state.ui.download;
    actions.appendChild(share);
    actions.appendChild(dl);
    root.appendChild(card);
    root.appendChild(p);
    root.appendChild(linkP);
    root.appendChild(actions);
    slot.appendChild(root);
    ["pointerdown", "touchstart", "mousedown", "click"].forEach(function (ev) {
      root.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
    share.addEventListener("click", function (e) {
      e.preventDefault();
      var now = read(opts);
      current.state = now;
      var body = (window.S60Share && S60Share.build)
        ? S60Share.build({ name: now.name, score: now.scoreText, url: now.url }).text
        : (now.challenge + "\n" + now.url);
      var shareObj = { title: now.name, text: body };
      if (navigator.share) {
        track(opts.game, "share");
        navigator.share(shareObj).catch(function (err) {
          if (!err || err.name !== "AbortError") doCopy(body, now, share);
        });
        return;
      }
      doCopy(body, now, share);
    });
    dl.addEventListener("click", function (e) {
      e.preventDefault();
      var now = read(opts);
      current.state = now;
      download(now, opts.game);
    });
    function doCopy(body, now, btn) {
      track(opts.game, "copy");
      copyText(body).then(function (ok) {
        var msg = ok ? now.ui.copied : now.ui.fail;
        toast(msg);
        if (!ok) return;
        var prev = now.ui.share;
        btn.textContent = msg;
        clearTimeout(labelT);
        labelT = setTimeout(function () { if (btn.isConnected) btn.textContent = prev; }, 1800);
      });
    }
  }

  function mount(opts) {
    opts = opts || {};
    var slot = opts.slot;
    if (typeof slot === "string") slot = document.getElementById(slot);
    if (!slot) return;
    current = { opts: opts, slot: slot, state: null };
    render();
  }
  function refresh() { if (current) render(); }
  function image() { return current && current.state ? paint(current.state) : null; }

  window.S60ScoreCard = {
    mount: mount,
    refresh: refresh,
    text: sentence,
    url: gameURL,
    fmt: fmt,
    image: image
  };
})();
