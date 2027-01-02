/* stop60.no challenge deep-links.
   Share a spoiler-free score with ?challenge=<seed>&score=<N>.
   On load, a compact banner sits above the game and never blocks Start. */
(function () {
  "use strict";
  if (window.S60Challenge) return;

  var UI = {
    no: {
      beat: "Utfordring: slå {n}!",
      beatTime: "Utfordring: slå tiden {n}!",
      beatPlain: "Utfordring: samme brett, samme løype.",
      share: "Utfordre en venn",
      copied: "Lenken er kopiert.",
      text: "Jeg fikk {n} poeng i {g} på stop60.no. Klarer du å slå det?",
      textTime: "Jeg brukte {n} i {g} på stop60.no. Klarer du å slå den tiden?",
      passOn: "Send utfordringen videre",
      textPlain: "Prøv samme utfordring i {g} på stop60.no."
    },
    en: {
      beat: "Challenge: beat {n}!",
      beatTime: "Challenge: beat {n}!",
      beatPlain: "Challenge: same board, same run.",
      share: "Challenge a friend",
      copied: "Link copied.",
      text: "I scored {n} in {g} on stop60.no. Can you beat it?",
      textTime: "I finished {g} in {n} on stop60.no. Can you beat that time?",
      passOn: "Pass the challenge on",
      textPlain: "Try the same challenge in {g} on stop60.no."
    },
    pl: {
      beat: "Wyzwanie: pobij wynik {n}!",
      beatTime: "Wyzwanie: pobij czas {n}!",
      beatPlain: "Wyzwanie: ta sama plansza, ten sam bieg.",
      share: "Rzuć wyzwanie",
      copied: "Link skopiowany.",
      text: "Wynik {n} pkt — {g} na stop60.no. Pobijesz to?",
      textTime: "Czas {n} — {g} na stop60.no. Pobijesz to?",
      passOn: "Podaj wyzwanie dalej",
      textPlain: "To samo wyzwanie: {g} na stop60.no."
    }
  };

  function langOf() {
    var path = location.pathname || "";
    if (path === "/pl" || path.indexOf("/pl/") === 0 || /\/pl\/?$/.test(path)) return "pl";
    if (path === "/en" || path.indexOf("/en/") === 0 || /\/en\/?$/.test(path)) return "en";
    var html = (document.documentElement.getAttribute("lang") || document.documentElement.dataset.lang || "").toLowerCase();
    if (html.indexOf("pl") === 0) return "pl";
    if (html.indexOf("en") === 0) return "en";
    return "no";
  }
  function t() { return UI[langOf()] || UI.en; }
  function params() {
    try { return new URLSearchParams(location.search); } catch (e) { return null; }
  }
  function cleanSeed(v) {
    v = String(v == null ? "" : v).trim();
    if (!v || v.length > 64) return "";
    if (!/^[A-Za-z0-9._:-]+$/.test(v)) return "";
    return v;
  }
  function cleanScore(v) {
    var raw = String(v == null ? "" : v).trim();
    if (/^\d+:\d{2}$/.test(raw)) return raw;
    var n = parseInt(raw.replace(/\s/g, ""), 10);
    return isFinite(n) && n >= 0 ? n : 0;
  }
  function hasScore(v) {
    return (typeof v === "string" && /^\d+:\d{2}$/.test(v)) || (typeof v === "number" && v > 0);
  }
  function read() {
    var q = params();
    if (!q) return { seed: "", score: 0 };
    var seed = cleanSeed(q.get("challenge")) || cleanSeed(q.get("d"));
    return { seed: seed, score: cleanScore(q.get("beat") || q.get("score")) };
  }
  function dailySeed() {
    if (window.S60Retention && S60Retention.osloDate) return S60Retention.osloDate();
    try {
      var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" });
      var o = {};
      fmt.formatToParts(new Date()).forEach(function (p) { if (p.type !== "literal") o[p.type] = p.value; });
      if (o.year && o.month && o.day) return o.year + "-" + o.month + "-" + o.day;
    } catch (e) {}
    var d = new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function gamePath() {
    var path = location.pathname.replace(/index\.html$/, "");
    if (!/\/$/.test(path)) path += "/";
    return path;
  }
  function urlFor(opts) {
    opts = opts || {};
    var seed = cleanSeed(opts.seed) || dailySeed();
    var score = cleanScore(opts.score);
    var u;
    try { u = new URL("https://stop60.no" + gamePath()); } catch (e) { u = { searchParams: { set: function () {} }, toString: function () { return location.href; } }; }
    try {
      u.searchParams.set("challenge", seed);
      if (/^\d{4}-\d{2}-\d{2}$/.test(seed)) u.searchParams.set("d", seed);
      if (hasScore(score)) {
        u.searchParams.set("score", String(score));
        u.searchParams.set("beat", String(score));
      }
      u.searchParams.set("ref", "share");
    } catch (e2) {}
    return u.toString();
  }
  function shareText(opts) {
    opts = opts || {};
    var ui = t();
    var name = opts.name || "stop60.no";
    var score = cleanScore(opts.score);
    var timed = typeof score === "string" && /^\d+:\d{2}$/.test(score);
    var line = hasScore(score)
      ? (timed ? ui.textTime : ui.text).replace("{n}", String(score)).replace("{g}", name)
      : ui.textPlain.replace("{g}", name);
    return line + " " + (opts.url || urlFor(opts));
  }
  function css() {
    if (document.getElementById("s60ch-css")) return;
    var st = document.createElement("style");
    st.id = "s60ch-css";
    st.textContent = "" +
      "#s60-challenge{position:sticky;top:0;z-index:35;margin:0;padding:7px 12px;text-align:center;" +
      "background:#f2c14e;color:#3a1208;font:800 14px/1.3 system-ui,sans-serif;pointer-events:none}" +
      ".s60ch{margin:10px auto 4px;max-width:420px;width:100%;box-sizing:border-box;text-align:center}" +
      ".s60ch p{margin:0 0 8px;font:600 .82rem/1.35 system-ui,sans-serif;overflow-wrap:anywhere}" +
      ".s60ch button{display:block;width:100%;min-height:44px;border:0;border-radius:12px;cursor:pointer;" +
      "font:800 .95rem/1.2 system-ui,sans-serif;background:#f2c14e;color:#3a1208}" +
      ".s60ch-toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);" +
      "z-index:10003;background:#1c1612;color:#fff8ee;padding:10px 14px;border-radius:12px;font:600 14px/1.3 system-ui,sans-serif;max-width:88vw}";
    document.head.appendChild(st);
  }
  function toast(msg) {
    var el = document.createElement("div");
    el.className = "s60ch-toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1800);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e) { return false; }
    }
  }
  function share(opts) {
    opts = opts || {};
    var built = { name: opts.name || "stop60.no", text: shareText(opts), url: opts.url || urlFor(opts) };
    copy(built.text).then(function (ok) { if (ok) toast(t().copied); });
    return built;
  }
  function banner() {
    if (document.getElementById("s60-challenge") || document.getElementById("s60-beat") || document.getElementById("beatBanner")) return;
    var ch = read();
    if (!ch.seed && !ch.score) return;
    css();
    var ui = t();
    var p = document.createElement("p");
    p.id = "s60-challenge";
    p.setAttribute("role", "status");
    var timed = typeof ch.score === "string" && /^\d+:\d{2}$/.test(ch.score);
    p.textContent = hasScore(ch.score) ? (timed ? ui.beatTime : ui.beat).replace("{n}", String(ch.score)) : ui.beatPlain;
    var first = document.body.firstChild;
    document.body.insertBefore(p, first);
  }
  function mountEnd(root, opts) {
    opts = opts || {};
    css();
    var host = root || document.body;
    var old = host.querySelector(".s60ch");
    if (old) old.remove();
    var box = document.createElement("div");
    box.className = "s60ch";
    var preview = document.createElement("p");
    var built = {
      seed: opts.seed || read().seed || dailySeed(),
      score: opts.score,
      name: opts.name
    };
    built.url = urlFor(built);
    preview.textContent = shareText(built);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = hasScore(read().score) ? t().passOn : t().share;
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      share(built);
    });
    box.appendChild(preview);
    box.appendChild(btn);
    var panel = host;
    if (host && host !== document.body) {
      var inner = host.querySelector(":scope > .card, :scope > .sheet") || host.querySelector(".card, .sheet");
      if (inner) panel = inner;
    }
    panel.appendChild(box);
    ["pointerdown", "touchstart", "mousedown", "click"].forEach(function (ev) {
      box.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
    return built;
  }
  function boot() {
    banner();
  }
  window.S60Challenge = {
    read: read,
    dailySeed: dailySeed,
    url: urlFor,
    text: shareText,
    share: share,
    banner: banner,
    mountEnd: mountEnd
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
