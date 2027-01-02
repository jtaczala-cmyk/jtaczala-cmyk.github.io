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
    no: { more: "Mer", less: "Mindre", play: "Start", best: "Rekorden din: {name} · {n}", done: "ferdig ✓", wait: "klar", random: "Tilfeldig spill 60s", today: "I dag: {name}", cont: "Fortsett", hub: "{n}/3 i dag", day1: "dag", dayN: "dager", freezeReady: "Serievern: én hoppet dag i denne måneden bryter ikke serien.", freezeUsed: "Serievern er brukt denne måneden." },
    en: { more: "More", less: "Less", play: "Start", best: "Your best: {name} · {n}", done: "done ✓", wait: "to play", random: "Random 60s game", today: "Today: {name}", cont: "Continue", hub: "{n}/3 today", day1: "day", dayN: "days", freezeReady: "Streak freeze: one missed day this month keeps the streak.", freezeUsed: "Streak freeze already used this month." },
    pl: { more: "Więcej", less: "Zwiń", play: "Start", best: "Twój rekord: {name} · {n}", done: "zrobione ✓", wait: "do zagrania", random: "Losuj grę 60s", today: "Dziś: {name}", cont: "Kontynuuj", hub: "{n}/3 dziś", day1: "dzień", dayN: "dni", freezeReady: "Zamrażacz serii: jeden opuszczony dzień w tym miesiącu nie zrywa serii.", freezeUsed: "Zamrażacz serii jest już użyty w tym miesiącu." }
  };
  var HUB_DONE = { logikk: "logic", logic: "logic", rebus: "rebus", tall: "rebus", lavakule: "lavakule" };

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
      if (window.S60State && S60State.doneFromLegacy) return !!S60State.doneFromLegacy("rebus");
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

  function hubCount() {
    if (window.S60State && S60State.hubProgress) return S60State.hubProgress();
    var done = 0;
    ["logikk", "rebus", "lavakule"].forEach(function (slug) { if (doneToday(slug)) done++; });
    return { done: done, total: 3 };
  }
  function paintHub() {
    var ui = c();
    var prog = hubCount();
    var streakN = 0;
    if (window.S60State && S60State.streak) streakN = S60State.streak().current | 0;
    else if (R.streak) streakN = (R.streak().n | 0);
    var top = document.querySelector("[data-s60-topstreak]");
    if (top) top.innerHTML = "🔥 <b>" + streakN + "</b> " + (streakN === 1 ? ui.day1 : ui.dayN) + " · " + prog.done + "/3";
    var lead = document.querySelector("[data-s60-hub-progress]");
    if (lead) lead.textContent = ui.hub.replace("{n}", String(prog.done));
    var freeze = document.querySelector("[data-s60-freeze]");
    if (freeze && window.S60State && S60State.streak) {
      var sv = S60State.streak();
      freeze.textContent = sv.freezeUsed ? ui.freezeUsed : (sv.freezeReady || !sv.freezeUsed ? ui.freezeReady : "");
    }
    var nodes = document.querySelectorAll(".s60-hub [data-daily]");
    for (var i = 0; i < nodes.length; i++) {
      var slug = nodes[i].getAttribute("data-daily");
      var st = nodes[i].querySelector("[data-st]");
      if (!st) continue;
      var done = doneToday(slug);
      st.textContent = done ? ui.done : ui.wait;
      st.classList.toggle("done", !!done);
      var id = HUB_DONE[slug];
      if (done && id && window.S60State && S60State.completeDaily) S60State.completeDaily(id);
    }
  }
  function paintStats() {
    var line = document.querySelector("[data-s60-line]");
    var best = document.querySelector("[data-s60-best]");
    if (line) line.textContent = "";
    if (best) best.textContent = bestLine();
    paintHub();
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

  function fireHubView() {
    if (fireHubView.done) return;
    fireHubView.done = true;
    var prog = hubCount();
    var path = "daily_hub_view/" + lang() + "/" + prog.done;
    var tries = 0;
    function send() {
      try {
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count({ path: path, title: path, event: true });
          return;
        }
      } catch (e) {}
      if (tries++ < 24) window.setTimeout(send, 250);
    }
    send();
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
    fireHubView();
    guardMagic();
    window.setTimeout(guardMagic, 400);
    window.setTimeout(guardMagic, 1200);
  }
  function guardMagic() {
    var cat = document.querySelector("#s60-guide .s60g-launch");
    if (!cat) return;
    var starts = document.querySelectorAll("a.s60-start, button.s60-start, .s60-hub .s60-start, .card .s60-start");
    var cr = cat.getBoundingClientRect();
    var hit = false;
    for (var i = 0; i < starts.length; i++) {
      var r = starts[i].getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      if (!(cr.right < r.left || cr.left > r.right || cr.bottom < r.top || cr.top > r.bottom)) { hit = true; break; }
    }
    document.documentElement.classList.toggle("s60-magic-clear", hit);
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
    return hubCount();
  }
  window.S60Quick = { doneToday: doneToday, paint: paint, dailyProgress: dailyProgress };
})();
