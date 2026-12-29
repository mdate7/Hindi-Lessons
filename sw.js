// Bump CACHE_NAME whenever a JS or CSS file is added or renamed, so phones
// drop the old copy (see CLAUDE.md → Shipping).
const CACHE_NAME = "hindi-v16";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./styles/tokens.css",
  "./styles/app.css",
  "./js/config.js",
  "./js/data.js",
  "./js/wordbank.js",
  "./js/script-help.js",
  "./js/speech.js",
  "./js/store.js",
  "./js/sync.js",
  "./js/ui.js",
  "./js/prizes.js",
  "./js/rewards.js",
  "./js/ideas.js",
  "./js/ai.js",
  "./js/live-sections.js",
  "./js/groups.js",
  "./js/family.js",
  "./js/family-map.js",
  "./js/prior-learning.js",
  "./js/news.js",
  "./js/talk.js",
  "./js/words.js",
  "./js/listen.js",
  "./js/quiz.js",
  "./js/views.js",
  "./js/welcome.js",
  "./js/gift.js",
  "./js/newyear.js",
  "./js/noun-gender.js",
  "./js/grammar-points.js",
  "./js/clinic.js",
  "./js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.url.includes("supabase.co")) return;
  const sameOrigin = req.url.startsWith(self.location.origin);

  // App code and pages: network first, so a deploy shows up straight away,
  // falling back to the cached copy offline. "no-cache" makes the browser check
  // with GitHub Pages instead of reusing its 10-minute HTTP cache.
  if (sameOrigin && (req.mode === "navigate" || /\.(js|css|html|json)(\?|$)/.test(req.url))) {
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((res) => { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  // Fonts, icons and the Supabase library: cache first, then keep a copy, so
  // the app still looks right with no signal.
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
