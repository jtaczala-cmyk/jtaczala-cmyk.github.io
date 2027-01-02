/* Keep same-site play flags on internal links. Campaign UTM keys are dropped. */
(function () {
  var search = location.search || "";
  if (!search || search === "?") return;
  var incoming;
  try { incoming = new URLSearchParams(search); } catch (e) { return; }
  function merge(href) {
    if (!href) return href;
    var raw = String(href);
    if (raw.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(raw)) return href;
    try {
      var u = new URL(raw, location.href);
      if (u.origin !== location.origin) return href;
      incoming.forEach(function (v, k) {
        if (/^utm_/i.test(k)) return;
        if (!u.searchParams.has(k)) u.searchParams.set(k, v);
      });
      return u.pathname + u.search + u.hash;
    } catch (e2) {
      return href;
    }
  }
  function paint(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var links = [];
    if (scope.matches && scope.matches("a[href]")) links.push(scope);
    var found = scope.querySelectorAll ? scope.querySelectorAll("a[href]") : [];
    for (var i = 0; i < found.length; i++) links.push(found[i]);
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      var next = merge(a.getAttribute("href"));
      if (next && next !== a.getAttribute("href")) a.setAttribute("href", next);
    }
  }
  function start() {
    paint(document);
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var nodes = muts[i].addedNodes;
          for (var j = 0; j < nodes.length; j++) {
            if (nodes[j].nodeType === 1) paint(nodes[j]);
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e3) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
