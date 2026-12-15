const cachePrefix = "zoes-burrow-static-";
const cacheName = cachePrefix + "v3";
const localFiles = [
  "./", "./index.html", "./app.js?v=3", "./model.js", "./store.js", "./config.js", "./styles.css?v=3", "./manifest.webmanifest?v=3",
  "./assets/supabase.js", "./assets/fraunces.woff2", "./assets/dm-sans.woff2", "./assets/reading-room.webp",
  "./assets/icon-192.png", "./assets/icon-512.png", "./assets/entry-door.webp",
];
const assetURLs = new Set(localFiles.map((path) => new URL(path, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(localFiles)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) =>
    Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName).map((name) => caches.delete(name)))
  ).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.open(cacheName).then((cache) => cache.match("./index.html"))));
  } else if (assetURLs.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async (cache) => await cache.match(request) ?? fetch(request)));
  }
});
