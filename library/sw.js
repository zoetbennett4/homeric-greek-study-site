const legacyCachePrefix = "zoes-burrow-static-";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const oldCaches = (await caches.keys()).filter((name) => name.startsWith(legacyCachePrefix));
    await Promise.all(oldCaches.map((name) => caches.delete(name)));
    await self.registration.unregister();
  })());
});
