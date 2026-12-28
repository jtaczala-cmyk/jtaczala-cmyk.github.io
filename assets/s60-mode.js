/* Grandma games: pick Dagens / Daily / Wyzwanie dnia or free play before START.
   Keeps the round stop60.no Start button. Default is free play so a practice tap
   does not spend the single daily attempt. */
(function () {
  "use strict";
  if (window.S60Mode) return;

  var COPY = {
    no: {
      lead: "Velg modus før du starter",
      daily: "Dagens",
      dailySub: "Ett forsøk, likt for alle",
      dailyDone: "Se dagens resultat",
      free: "Fritt spill",
      freeSub: "Øv så mye du vil",
      hintDaily: "Dagens runde teller bare første forsøk.",
      hintFree: "Fritt spill bruker ikke dagens forsøk."
    },
    en: {
      lead: "Choose a mode before you start",
      daily: "Daily",
      dailySub: "One try, the same for everyone",
      dailyDone: "See today's result",
      free: "Free play",
      freeSub: "Practise as much as you like",
      hintDaily: "The daily round counts your first try only.",
      hintFree: "Free play does not use today's daily try."
    },
    pl: {
      lead: "Wybierz tryb przed startem",
      daily: "Wyzwanie dnia",
      dailySub: "Jedna próba, taka sama dla wszystkich",
      dailyDone: "Zobacz dzisiejszy wynik",
      free: "Gra swobodna",
      freeSub: "Ćwicz, ile chcesz",
      hintDaily: "W wyzwaniu dnia liczy się tylko pierwsza próba.",
      hintFree: "Gra swobodna nie zużywa dzisiejszej próby."
    }
  };

  function lang() {
    var html = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (html.indexOf("pl") === 0) return "pl";
    if (html.indexOf("en") === 0) return "en";
    var path = location.pathname;
    if (/\/pl\/?$/.test(path) || path.indexOf("/pl/") >= 0) return "pl";
    if (/\/en\/?$/.test(path) || path.indexOf("/en/") >= 0) return "en";
    var ds = document.documentElement.dataset.lang;
    if (ds === "pl" || ds === "en") return ds;
    return "no";
  }
  function t() { return COPY[lang()] || COPY.en; }

  function css() {
    if (document.getElementById("s60-mode-css")) return;
    var st = document.createElement("style");
    st.id = "s60-mode-css";
    st.textContent = "" +
      ".s60-mode-lead{margin:10px 0 6px;font:800 .92rem/1.3 system-ui,sans-serif;text-align:center}" +
      ".s60-mode{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 auto 8px;max-width:360px}" +
      ".s60-mode button{min-height:64px;padding:8px 10px;border-radius:14px;border:2px solid rgba(242,193,78,.55);" +
      "background:rgba(242,193,78,.14);color:inherit;cursor:pointer;font:800 .95rem/1.2 system-ui,sans-serif;text-align:center}" +
      ".s60-mode button small{display:block;margin-top:3px;font:600 .72rem/1.25 system-ui,sans-serif;opacity:.82}" +
      ".s60-mode button[aria-pressed='true']{border-color:#f2c14e;background:rgba(242,193,78,.18);box-shadow:0 0 0 1px rgba(242,193,78,.35)}" +
      ".s60-mode-hint{margin:0 auto 8px;max-width:360px;font:600 .8rem/1.35 system-ui,sans-serif;text-align:center;opacity:.88}" +
      ".s60-mode-hide{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important}";
    document.head.appendChild(st);
  }

  function dailyDone() {
    var done = document.getElementById("mDone");
    if (done && !done.hidden && (done.textContent || "").trim()) return true;
    var dailyBtn = document.getElementById("dailyBtn");
    if (dailyBtn && dailyBtn.classList.contains("done")) return true;
    var info = document.getElementById("mDaily");
    if (info && /✓/.test(info.textContent || "")) return true;
    return false;
  }

  function boot() {
    var play = document.getElementById("playBtn");
    if (!play || document.getElementById("s60-mode")) return;
    var freeBtn = document.getElementById("freeBtn");
    var dailyBtn = document.getElementById("dailyBtn");
    if (!freeBtn && !dailyBtn) return;
    css();

    var ui = t();
    var mode = "free";
    var wrap = document.createElement("div");
    wrap.id = "s60-mode-wrap";
    var lead = document.createElement("p");
    lead.className = "s60-mode-lead";
    lead.textContent = ui.lead;
    var group = document.createElement("div");
    group.id = "s60-mode";
    group.className = "s60-mode";
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-label", ui.lead);

    function chip(id, title, sub) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.mode = id;
      b.setAttribute("role", "radio");
      b.innerHTML = title + "<small>" + sub + "</small>";
      return b;
    }
    var dailyChip = chip("daily", ui.daily, dailyDone() ? ui.dailyDone : ui.dailySub);
    var freeChip = chip("free", ui.free, ui.freeSub);
    group.appendChild(dailyChip);
    group.appendChild(freeChip);
    var hint = document.createElement("p");
    hint.className = "s60-mode-hint";

    function paint() {
      dailyChip.setAttribute("aria-pressed", mode === "daily" ? "true" : "false");
      freeChip.setAttribute("aria-pressed", mode === "free" ? "true" : "false");
      dailyChip.setAttribute("aria-checked", mode === "daily" ? "true" : "false");
      freeChip.setAttribute("aria-checked", mode === "free" ? "true" : "false");
      hint.textContent = mode === "daily" ? ui.hintDaily : ui.hintFree;
      dailyChip.querySelector("small").textContent = dailyDone() ? ui.dailyDone : ui.dailySub;
    }
    dailyChip.addEventListener("click", function () { mode = "daily"; paint(); });
    freeChip.addEventListener("click", function () { mode = "free"; paint(); });

    wrap.appendChild(lead);
    wrap.appendChild(group);
    wrap.appendChild(hint);
    play.parentNode.insertBefore(wrap, play);

    if (freeBtn) {
      freeBtn.classList.add("s60-mode-hide");
      freeBtn.setAttribute("tabindex", "-1");
      freeBtn.setAttribute("aria-hidden", "true");
    }
    if (dailyBtn) {
      dailyBtn.classList.add("s60-mode-hide");
      dailyBtn.setAttribute("tabindex", "-1");
      dailyBtn.setAttribute("aria-hidden", "true");
    }

    play.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (mode === "daily") {
        if (dailyBtn) dailyBtn.click();
        else if (typeof play.onclick === "function") play.onclick();
      } else if (freeBtn) {
        freeBtn.click();
      } else if (typeof play.onclick === "function") {
        play.onclick();
      }
    }, true);

    paint();
    document.querySelectorAll(".langs button[data-l]").forEach(function (btn) {
      btn.addEventListener("click", function () { setTimeout(function () {
        ui = t();
        lead.textContent = ui.lead;
        group.setAttribute("aria-label", ui.lead);
        dailyChip.childNodes[0].nodeValue = ui.daily;
        freeChip.childNodes[0].nodeValue = ui.free;
        freeChip.querySelector("small").textContent = ui.freeSub;
        paint();
      }, 0); });
    });
    setInterval(function () {
      dailyChip.querySelector("small").textContent = dailyDone() ? ui.dailyDone : ui.dailySub;
    }, 1500);
  }

  window.S60Mode = { boot: boot };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
