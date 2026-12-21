/* Echo language routing for stop60.no.
   Polish-primary browsers that land on /echo/ or /echo/en/ go to /echo/pl/,
   unless the visitor already chose a language on this site.
   Canonical, hreflang and Open Graph tags stay in the static HTML. */
(function () {
  "use strict";

  var LANG_KEY = "s60-lang";
  var MANUAL_KEY = "s60-lang-manual";

  function lsGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  function normPath(pathname) {
    return String(pathname || "").replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
  }

  function echoLangFromPath(pathname) {
    var path = normPath(pathname);
    if (path === "/echo/pl" || path === "/echo/prywatnosc") return "pl";
    if (path === "/echo/en" || path === "/echo/en/privacy") return "en";
    if (path === "/echo" || path === "/echo/personvern") return "no";
    return "";
  }

  function codeFromHreflang(hl) {
    hl = String(hl || "").toLowerCase();
    if (hl === "pl") return "pl";
    if (hl === "en") return "en";
    if (hl === "nb" || hl === "no") return "no";
    return "";
  }

  function remember(code) {
    if (code !== "no" && code !== "en" && code !== "pl") return;
    lsSet(LANG_KEY, code);
    lsSet(MANUAL_KEY, "1");
  }

  function bot() {
    return /bot|crawl|spider|slurp|baidu|yandex|duckduck|facebookexternal|embedly|preview|whatsapp|telegram/i.test(navigator.userAgent || "");
  }

  function primaryLang() {
    var list = navigator.languages;
    var raw = (list && list.length && list[0]) || navigator.language || navigator.userLanguage || "";
    return String(raw).toLowerCase();
  }

  function polishPrimary() {
    var lang = primaryLang();
    return lang === "pl" || lang.indexOf("pl-") === 0;
  }

  function stayRequested() {
    return /[?&]stay=1(?:&|$)/.test(location.search || "");
  }

  function explicitNonPolish() {
    if (lsGet(MANUAL_KEY) !== "1") return false;
    var saved = lsGet(LANG_KEY);
    return saved === "en" || saved === "no";
  }

  function switchedFromEcho(cur) {
    try {
      if (!document.referrer) return false;
      var ref = new URL(document.referrer);
      if (ref.origin !== location.origin) return false;
      var from = echoLangFromPath(ref.pathname);
      return !!(from && cur && from !== cur);
    } catch (e) {
      return false;
    }
  }

  function withQueryAndHash(path) {
    return path + (location.search || "") + (location.hash || "");
  }

  function keepQueryOnLangLinks() {
    var search = location.search || "";
    var hash = location.hash || "";
    if (!search && !hash) return;
    var links = document.querySelectorAll(".langs a[href]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      try {
        var u = new URL(a.getAttribute("href"), location.origin);
        if (!echoLangFromPath(u.pathname)) continue;
        a.setAttribute("href", u.pathname + search + hash);
      } catch (err) {}
    }
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var code = codeFromHreflang(a.getAttribute("hreflang"));
    if (!code) {
      try { code = echoLangFromPath(new URL(a.getAttribute("href"), location.origin).pathname); } catch (err) { code = ""; }
    }
    if (!code) return;
    var dest = "";
    try { dest = echoLangFromPath(new URL(a.getAttribute("href"), location.origin).pathname); } catch (err2) { dest = ""; }
    if (!dest) return;
    remember(code);
  }, true);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", keepQueryOnLangLinks);
  else keepQueryOnLangLinks();

  try {
    var cur = echoLangFromPath(location.pathname);
    /* Direct /echo/pl/ visits stay put: no language redirect and no delay. */
    if (cur === "pl") return;
    if (cur !== "en" && cur !== "no") return;
    if (bot() || stayRequested() || explicitNonPolish()) return;
    if (switchedFromEcho(cur)) {
      remember(cur);
      return;
    }
    if (!polishPrimary()) return;
    if (window.__echoLangRedirect) return;
    window.__echoLangRedirect = 1;
    var dest = withQueryAndHash("/echo/pl/");
    var here = (location.pathname || "") + (location.search || "") + (location.hash || "");
    if (here === dest) return;
    window.location.replace(dest);
  } catch (e) {}
})();
