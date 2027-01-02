/* Stop60 shell. HTML is network-first so a new deploy shows up at once.
   GoatCounter and counters.json are left to the network. */
var SHELL = "s60-shell-v29";
var GAME_URLS = [
  "/dziki-w-warszawie/",
  "/dziki-w-warszawie/index.html",
  "/dziki-w-warszawie/game.js",
  "/dziki-w-warszawie/game.css",
  "/dziki-w-warszawie/card.jpg?v=5",
  "/dziki-w-warszawie/og.jpg",
  "/dziki-w-warszawie/assets/art/run.webp",
  "/dziki-w-warszawie/assets/art/run.jpg",
  "/dziki-w-warszawie/assets/art/family.webp",
  "/dziki-w-warszawie/assets/art/family.jpg",
  "/dziki-w-warszawie/assets/art/face.webp",
  "/dziki-w-warszawie/assets/art/face.jpg",
  "/dziki-w-warszawie/assets/art/mascot.webp",
  "/dziki-w-warszawie/assets/art/mascot.png",
  "/dziki-w-warszawie/assets/grok_sprites/grok_dzik_bieg.png",
  "/dziki-w-warszawie/assets/grok_sprites/grok_dzik_stojacy.png",
  "/dziki-w-warszawie/assets/grok_sprites/grok_prosiak_1.png",
  "/dziki-w-warszawie/assets/grok_sprites/grok_prosiak_2.png",
  "/dziki-w-warszawie/audio/odyniec-warn.mp3",
  "/dziki-w-warszawie/audio/odyniec-snort.mp3",
  "/dziki-w-warszawie/audio/odyniec-charge.mp3",
  "/dziki-w-warszawie/audio/odyniec-roar.mp3",
  "/dziki-w-warszawie/audio/locha-grunt.mp3",
  "/dziki-w-warszawie/audio/locha-grunt-2.mp3",
  "/dziki-w-warszawie/audio/warchlak-squeal.mp3",
  "/dziki-w-warszawie/audio/warchlak-squeal-2.mp3",
  "/dziki-w-warszawie/audio/thud.mp3",
  "/dziki-w-warszawie/audio/tram-bell.mp3",
  "/dziki-w-warszawie/audio/bus-horn.mp3",
  "/dziki-w-warszawie/audio/chrup.mp3",
  "/dziki-w-warszawie/manifest.webmanifest",
  "/assets/s60-next.js?v=19",
  "/assets/s60-state.js?v=2",
  "/assets/s60-retention.js?v=15",
  "/assets/s60-quick.js?v=19",
  "/assets/filter.js?v=8",
  "/assets/s60-kody.js",
  "/assets/s60-mode.js",
  "/assets/s60-back.js",
  "/assets/s60-seasonal.js?v=1",
  "/assets/s60-guide.js?v=27",
  "/assets/s60-guide.css?v=23",
  "/assets/magic/magic_walk_01.webp?v=3",
  "/assets/magic/magic_walk_01.png?v=3",
  "/assets/s60-quick.js",
  "/assets/s60-start.js?v=4",
  "/assets/s60-start.css?v=4",
  "/assets/home.css",
  "/assets/home-desktop.css"
];
var SHELL_URLS = ["/offline.html", "/manifest.webmanifest", "/assets/logo-round.svg", "/assets/pwa/icon-192.png"].concat(GAME_URLS);

function isGameAsset(url) {
  var p = url.pathname;
  if (p === "/assets/s60-seasonal.js" || p === "/assets/s60-state.js" || p === "/assets/s60-next.js" || p === "/assets/s60-retention.js" || p === "/assets/s60-back.js" || p === "/assets/s60-guide.js" || p === "/assets/s60-guide.css" || p === "/assets/s60-quick.js" || p === "/assets/s60-kody.js" || p === "/assets/s60-mode.js" || p === "/assets/filter.js") return true;
  if (p === "/assets/s60-start.js" || p === "/assets/s60-start.css") return true;
  if (p === "/assets/home.css" || p === "/assets/home-desktop.css") return true;
  return p.indexOf("/dziki-w-warszawie/") === 0;
}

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
  var gameAsset = isGameAsset(url);
  if (!page && !gameAsset) return;
  event.respondWith(fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open(SHELL).then(function (cache) { cache.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      if (hit) return hit;
      return caches.match(new URL(url.pathname, url.origin)).then(function (plain) {
        if (plain) return plain;
        return page ? caches.match("/offline.html") : Promise.resolve(Response.error());
      });
    });
  }));
});
