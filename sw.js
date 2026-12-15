/* Stop60 shell. HTML is network-first so a new deploy shows up at once.
   GoatCounter and counters.json are left to the network. */
var SHELL = "s60-shell-v1";
var SHELL_URLS = ["/offline.html", "/manifest.webmanifest", "/assets/logo-round.svg", "/assets/pwa/icon-192.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(SHELL).then(function (cache) { return cache.addAll(SHELL_URLS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function leaveAlone(url) {
  if (url.origin !== self.location.origin) return true;
  return /goatcounter|counters\.json|\/counter/i.test(url.pathname + url.search);
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (leaveAlone(url)) return;
  var accept = req.headers.get("accept") || "";
  var page = req.mode === "navigate" || accept.indexOf("text/html") >= 0;
  if (!page) return;
  event.respondWith(fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open(SHELL).then(function (cache) { cache.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) { return hit || caches.match("/offline.html"); });
  }));
});
