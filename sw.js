/* sw.js: the "service worker" that lets Cat Chess work offline once it's on a website.
   It keeps a copy of the game's files on the device.
   - Online: it fetches the newest files first (so updates you upload reach players), and saves a copy.
   - Offline, or if the internet is very slow: it uses the saved copy.
   Browsers only run this on websites (https), not when you open index.html from a folder. */

const CACHE = "cat-chess";
const FILES = [
  "./", "index.html", "manifest.webmanifest",
  "css/style.css", "lib/chess.js",
  "js/engine.js", "js/coach.js", "js/chaos.js", "js/app.js", "js/pwa.js",
  "fonts/baloo-2-latin-600-normal.woff2", "fonts/baloo-2-latin-700-normal.woff2",
  "fonts/nunito-latin-400-normal.woff2", "fonts/nunito-latin-600-normal.woff2", "fonts/nunito-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-192.png", "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png", "icons/favicon-32.png"
];

// first visit: save a copy of every file the game needs
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

// every request: try the internet first (give up after 4 seconds), otherwise use the saved copy
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await Promise.race([
        fetch(req),
        new Promise((_, reject) => setTimeout(() => reject(new Error("slow network")), 4000))
      ]);
      if (fresh && fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch (err) {
      const saved = await cache.match(req, { ignoreSearch: true });
      if (saved) return saved;
      if (req.mode === "navigate") return (await cache.match("index.html")) || Response.error();
      return Response.error();
    }
  })());
});
