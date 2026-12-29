/* Home quick-start for /, /pl/ and /en/.
   Uses /assets/s60-retention.js for the Oslo day, streak, records and recent games.
   No second copy of that storage. */
(function () {
  "use strict";
  if (window.S60Quick) return;
  var R = window.S60Retention;
  if (!R) return;
  if (R.ready) R.ready();

  var SKIP = { strom: 1, power: 1, prad: 1, eddie: 1, "eddie-dice": 1 };
  var GRANDMA = {
    nostekurv: ["nostekurv.v1", "2026-10-31"],
    pepperkaketarn: ["pepperkaketarn.v1", "2026-10-31"],
    kakeboksen: ["kakeboksen.v1", "2026-11-23"],
    "mormors-hage": ["mormors-hage.v1", "2026-11-23"],
    syltetoyhylla: ["syltetoy.v1", "2026-11-23"],
    sokkeskuffen: ["sokkeskuffen.v1", "2026-11-23"]
  };
  var LOWER = { echo: 1 };
  var COPY = {
    no: { more: "Mer", less: "Mindre", play: "Start", best: "Rekorden din: {name} · {n}", done: "✓ fullført", wait: "• venter", random: "Tilfeldig spill 60s", today: "I dag: {name}", cont: "Fortsett" },
    en: { more: "More", less: "Less", play: "Start", best: "Your best: {name} · {n}", done: "✓ done", wait: "• waiting", random: "Random 60s game", today: "Today: {name}", cont: "Continue" },
    pl: { more: "Więcej", less: "Zwiń", play: "Start", best: "Twój rekord: {name} · {n}", done: "✓ zrobione", wait: "• czeka", random: "Losuj grę 60s", today: "Dziś: {name}", cont: "Kontynuuj" }
  };

  function lang() { return R.lang(); }
  function c() { return COPY[lang()] || COPY.en; }
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayNum(epoch, iso) {
    var a = epoch.split("-"), b = iso.split("-");
    var da = Date.UTC(+a[0], +a[1] - 1, +a[2]);
    var db = Date.UTC(+b[0], +b[1] - 1, +b[2]);
    return Math.round((db - da) / 86400000);
  }
  function localIso() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function allowedSlug(slug) {
    if (!slug || SKIP[slug]) return false;
    var g = R.game(slug);
    return !!(g && R.ok(g, lang()));
  }

  /* true = finished today, false = still waiting, null = this game has no daily we can read. */
  function doneToday(slug) {
    if (!allowedSlug(slug)) return null;
    var iso = R.osloDate();
    if (GRANDMA[slug]) {
      var row = GRANDMA[slug];
      var saved = read(row[0]);
      if (!saved || !saved.daily) return false;
      return saved.daily.day === dayNum(row[1], iso);
    }
    if (slug === "lavakule") {
      var key = "lavakule_daily_" + R.osloKey();
      var n = 0;
      try { n = parseInt(localStorage.getItem(key) || "0", 10); } catch (e) { n = 0; }
      return n > 0;
    }
    if (slug === "echo") {
      var echo = read("echo.v1");
      var ep = echo && echo.progress;
      return !!(ep && ep.date === iso && ep.over);
    }
    if (slug === "rebus") {
      var rebus = read("rebus.v1");
      var bag = rebus && rebus.byLang && rebus.byLang[lang()];
      var rp = bag && bag.progress;
      return !!(rp && rp.date === iso && rp.over);
    }
    if (slug === "tall") {
      var tall = read("tall.v1");
      var tp = tall && tall.progress;
      return !!(tp && tp.date === iso && tp.phase === "done");
    }
    if (slug === "trening") {
      var tr = read("trening.v1");
      var run = tr && tr.byDate && tr.byDate[iso];
      return !!(run && run.finished);
    }
    if (slug === "logikk") {
      var stats = read("logikk_stats_v1");
      if (!stats || !stats.daily) return false;
      var local = localIso();
      return !!(stats.daily[iso] || (local !== iso && stats.daily[local]));
    }
    return null;
  }

  function paintStatus(root) {
    var box = root || document;
    var nodes = box.querySelectorAll("[data-daily]");
    var ui = c();
    for (var i = 0; i < nodes.length; i++) {
      var slug = nodes[i].getAttribute("data-daily");
      var st = nodes[i].querySelector("[data-st]");
      if (!st) continue;
      var done = doneToday(slug);
      if (done === null) {
        st.textContent = "";
        continue;
      }
      st.textContent = done ? ui.done : ui.wait;
      st.classList.toggle("done", !!done);
    }
  }

  function bestLine() {
    var book = R.recordBook ? R.recordBook() : {};
    var best = null;
    Object.keys(book).forEach(function (slug) {
      if (!allowedSlug(slug) || LOWER[slug]) return;
      var g = book[slug] || {};
      var sc = g.normal && g.normal.score;
      if (!sc) sc = g.daily && g.daily.score;
      sc = sc | 0;
      if (sc <= 0) return;
      if (!best || sc > best.sc) {
        var game = R.game(slug);
        best = { sc: sc, name: game ? game.title[lang()] : slug };
      }
    });
    if (!best) return "";
    return c().best.replace("{name}", best.name).replace("{n}", String(best.sc));
  }

  function paintStats() {
    var line = document.querySelector("[data-s60-line]");
    var best = document.querySelector("[data-s60-best]");
    if (line) line.textContent = R.homeLine ? R.homeLine() : "";
    if (best) best.textContent = bestLine();
    var extras = document.querySelectorAll("#s60-you [data-s60-streak]");
    for (var i = 0; i < extras.length; i++) {
      extras[i].textContent = "";
      extras[i].hidden = true;
    }
  }

  function starterSlugs() {
    var daily = doneToday("logikk") ? (doneToday("lavakule") ? "echo" : "lavakule") : "logikk";
    var easy = lang() === "pl" ? ["nostekurv", "echo", "musepote"] : ["nostekurv", "echo", "musepote"];
    var out = [daily];
    easy.forEach(function (slug) {
      if (out.length < 3 && out.indexOf(slug) < 0 && allowedSlug(slug)) out.push(slug);
    });
    return out.filter(allowedSlug).slice(0, 3);
  }
  var DAY_ROTATE = ["logikk", "echo", "lavakule", "robaki"];
  function dayTitleSlug() {
    var iso = R.osloDate ? R.osloDate() : "";
    var n = 0;
    if (R.dayNumber) n = R.dayNumber(iso);
    else n = iso ? iso.replace(/-/g, "") : 0;
    return DAY_ROTATE[Math.abs(n) % DAY_ROTATE.length];
  }
  function sprintSlug() {
    var pool = ["lavakule", "robaki", "musepote", "kometknus"];
    var iso = R.osloDate ? R.osloDate() : "";
    var n = R.dayNumber ? R.dayNumber(iso) : 0;
    for (var i = 0; i < pool.length; i++) {
      var slug = pool[(Math.abs(n) + i) % pool.length];
      if (allowedSlug(slug)) return slug;
    }
    return "lavakule";
  }
  function paintHero() {
    var slug = dayTitleSlug();
    var g = R.game(slug);
    var title = document.querySelector("[data-s60-daytitle]");
    if (title && g) title.textContent = c().today.replace("{name}", g.title[lang()]);
    var start = document.querySelector("[data-s60-hero-start]");
    var sprint = R.game(sprintSlug());
    if (start && sprint) {
      start.href = sprint.path[lang()];
      start.setAttribute("aria-label", "Start: " + sprint.title[lang()]);
    }
  }
  function paintLast() {
    var box = document.querySelector("[data-s60-continue]");
    var link = document.querySelector("[data-s60-continue-link]");
    var name = document.querySelector("[data-s60-continue-name]");
    if (!box || !link) return;
    var slugs = (R.recent ? R.recent() : []).filter(allowedSlug);
    if (!slugs.length) {
      box.hidden = true;
      return;
    }
    var g = R.game(slugs[0]);
    if (!g) { box.hidden = true; return; }
    var daily = slugs[0] === "logikk" || slugs[0] === "lavakule";
    link.href = g.path[lang()] + (daily ? "?daily=1" : "");
    if (name) name.textContent = g.title[lang()];
    box.hidden = false;
  }
  function paintContinue() {
    var wrap = document.querySelector("[data-s60-next]");
    var ul = wrap && wrap.querySelector("ul");
    if (!wrap || !ul) return;
    var slugs = (R.recent ? R.recent() : []).filter(allowedSlug).slice(0, 3);
    if (slugs.length < 2) {
      starterSlugs().forEach(function (slug) {
        if (slugs.length < 3 && slugs.indexOf(slug) < 0) slugs.push(slug);
      });
    }
    ul.textContent = "";
    if (!slugs.length) {
      wrap.classList.remove("on");
      return;
    }
    slugs.forEach(function (slug) {
      var g = R.game(slug);
      if (!g) return;
      var li = document.createElement("li");
      var a = document.createElement("a");
      var daily = slug === "logikk" || slug === "lavakule";
      a.href = g.path[lang()] + (daily ? "?daily=1" : "");
      a.setAttribute("aria-label", "Start: " + g.title[lang()]);
      var thumb = document.createElement("span");
      thumb.className = "s60-thumb";
      var img = document.createElement("img");
      img.src = R.cardImage(g, lang());
      img.alt = "";
      img.width = 160;
      img.height = 84;
      thumb.appendChild(img);
      var nm = document.createElement("span");
      nm.className = "nm";
      nm.textContent = g.title[lang()];
      var rec = R.recordLine ? R.recordLine(slug) : "";
      var small = document.createElement("small");
      small.textContent = rec || "\u00a0";
      if (!rec) small.setAttribute("aria-hidden", "true");
      nm.appendChild(small);
      var play = document.createElement("span");
      play.className = "s60-start s60-start-sm";
      play.setAttribute("aria-hidden", "true");
      play.textContent = "Start";
      var body = document.createElement("span");
      body.className = "s60-cont-body";
      body.appendChild(nm);
      body.appendChild(play);
      a.appendChild(thumb);
      a.appendChild(body);
      li.appendChild(a);
      ul.appendChild(li);
    });
    wrap.classList.add("on");
  }

  function paintCards() {
    var cards = document.querySelectorAll(".card[data-slug]");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var slug = card.getAttribute("data-slug");
      var host = card.querySelector(".s60-rec");
      var rec = allowedSlug(slug) && R.recordLine ? R.recordLine(slug) : "";
      if (!rec) {
        if (host) host.remove();
        continue;
      }
      if (!host) {
        host = document.createElement("p");
        host.className = "s60-rec";
        var sub = card.querySelector(".sub");
        if (sub && sub.parentNode) sub.parentNode.insertBefore(host, sub.nextSibling);
        else card.querySelector(".body").appendChild(host);
      }
      host.textContent = rec;
    }
  }

  function osloParts() {
    var iso = R.osloDate ? R.osloDate() : "";
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) {
      var d = new Date();
      return { month: d.getMonth() + 1, day: d.getDate() };
    }
    return { month: +m[2], day: +m[3] };
  }
  function inSeason() {
    var p = osloParts();
    return p.month === 12 && p.day <= 26;
  }
  function applySeason() {
    var on = inSeason();
    document.documentElement.classList.toggle("s60-season", on);
    document.documentElement.classList.toggle("s60-offseason", !on);
    var nodes = document.querySelectorAll("[data-season]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      el.hidden = !on;
      if (el.classList.contains("card")) {
        el.setAttribute("data-season-off", on ? "0" : "1");
        if (!on) el.hidden = true;
      }
    }
    var seasonal = document.querySelector("[data-season-block]");
    if (seasonal) seasonal.hidden = !on;
    if (window.S60Catalog && S60Catalog.paintCounts) S60Catalog.paintCounts();
  }

  function paintRandom() {
    return;
    var path = location.pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
    if (path !== "/" && path !== "/pl" && path !== "/en") return;
    var host = document.querySelector(".hero-cta") || document.querySelector(".hero-compact .wrap");
    if (!host) return;
    var btn = document.querySelector("[data-s60-random]");
    if (!btn) {
      var wrap = document.querySelector(".hero-random");
      if (!wrap) {
        wrap = document.createElement("p");
        wrap.className = "hero-random";
        host.parentNode.insertBefore(wrap, host.nextSibling);
      }
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "s60-random";
      btn.setAttribute("data-s60-random", "1");
      wrap.appendChild(btn);
    }
    btn.textContent = c().random;
    btn.setAttribute("aria-label", c().random);
  }
  function goRandom() {
    var pick = R.randomGame ? R.randomGame() : null;
    if (!pick || !pick.href) return;
    location.href = pick.href;
  }

  function paint() {
    applySeason();
    paintStats();
    paintHero();
    paintLast();
    paintContinue();
    paintStatus(document);
    paintCards();
    paintRandom();
  }

  function bindLang() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("ul.lang a, ul.s60-langs a");
      if (!a) return;
      var hl = a.getAttribute("hreflang") || "";
      var code = hl === "pl" ? "pl" : hl === "en" ? "en" : "no";
      var y = window.scrollY || 0;
      try {
        localStorage.setItem("s60-lang", code);
        localStorage.setItem("s60-lang-manual", "1");
      } catch (err) {}
      if (y < 24) {
        try {
          sessionStorage.removeItem("s60-anchor");
          sessionStorage.removeItem("s60-anchor-off");
        } catch (err2) {}
        return;
      }
      var heads = document.querySelectorAll("#s60-you h2, #spill h2");
      var best = null;
      var bestTop = 0;
      for (var i = 0; i < heads.length; i++) {
        if (!heads[i].id || heads[i].offsetHeight === 0) continue;
        var top = heads[i].getBoundingClientRect().top + window.scrollY;
        if (top <= y + 40) { best = heads[i]; bestTop = top; }
      }
      if (!best) return;
      try {
        sessionStorage.setItem("s60-anchor", best.id);
        sessionStorage.setItem("s60-anchor-off", String(y - bestTop));
      } catch (err3) {}
    });
  }

  var anchor = null;
  function readAnchor() {
    if (anchor) return anchor;
    try {
      var id = sessionStorage.getItem("s60-anchor") || "";
      var off = +(sessionStorage.getItem("s60-anchor-off") || 0);
      if (!id) return null;
      sessionStorage.removeItem("s60-anchor");
      sessionStorage.removeItem("s60-anchor-off");
      anchor = { id: id, off: off };
    } catch (e) { return null; }
    return anchor;
  }
  function restore() {
    var a = readAnchor();
    if (!a) return;
    var el = document.getElementById(a.id);
    if (!el || el.offsetHeight === 0) return;
    var docTop = el.getBoundingClientRect().top + window.scrollY;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, docTop + a.off));
    root.style.scrollBehavior = prev;
    placed = window.scrollY;
  }
  var placed = -1;
  function armRestore() {
    if (!anchor || !window.ResizeObserver) return;
    var stopAt = Date.now() + 1200;
    var obs = new ResizeObserver(function () {
      if (Date.now() > stopAt || (placed >= 0 && Math.abs(window.scrollY - placed) > 140)) {
        obs.disconnect();
        return;
      }
      restore();
      placed = window.scrollY;
    });
    obs.observe(document.body);
    setTimeout(function () { obs.disconnect(); }, 1300);
  }
  try {
    if (sessionStorage.getItem("s60-anchor")) history.scrollRestoration = "manual";
  } catch (e) {}

  document.addEventListener("click", function (e) {
    var rnd = e.target && e.target.closest && e.target.closest("[data-s60-random]");
    if (rnd) {
      e.preventDefault();
      goRandom();
      return;
    }
    var jump = e.target && e.target.closest && e.target.closest("a.s60-jump");
    if (jump) {
      var id = (jump.getAttribute("href") || "").replace(/^#/, "");
      var el = id && document.getElementById(id);
      if (el) {
        e.preventDefault();
        var root = document.documentElement;
        var prev = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        var bar = document.querySelector("header.top");
        var pad = bar ? bar.offsetHeight + 8 : 0;
        window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad));
        root.style.scrollBehavior = prev;
      }
    }
    var b = e.target && e.target.closest && e.target.closest(".s60-more");
    if (!b) return;
    var card = b.closest(".card");
    if (!card) return;
    e.preventDefault();
    var open = card.classList.toggle("is-open");
    b.setAttribute("aria-expanded", open ? "true" : "false");
    b.textContent = open ? c().less : c().more;
  });

  bindLang();
  paint();
  function settle() {
    paint();
    restore();
    armRestore();
    if (!anchor && !location.hash) window.scrollTo(0, 0);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", settle);
  else settle();
  window.addEventListener("load", function () {
    restore();
    setTimeout(restore, 60);
    if (!anchor && !location.hash) window.scrollTo(0, 0);
    setTimeout(function () { if (!anchor && !location.hash) window.scrollTo(0, 0); }, 120);
    setTimeout(function () { if (!anchor && !location.hash) window.scrollTo(0, 0); }, 400);
  });
  window.addEventListener("pageshow", function () {
    restore();
    if (!anchor && !location.hash) window.scrollTo(0, 0);
  });

  function dailyProgress() {
    if (R.dailyProgress) return R.dailyProgress();
    var slugs = ["lavakule", "echo", "logikk", "nostekurv", "kakeboksen", "pepperkaketarn"];
    var done = 0;
    slugs.forEach(function (slug) { if (doneToday(slug)) done++; });
    return { done: done, total: slugs.length };
  }
  window.S60Quick = { doneToday: doneToday, paint: paint, dailyProgress: dailyProgress };
})();
