const CACHE = "treesha-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  // Musik (Range) dan permintaan ke server lain dibiarkan seperti biasa
  if (req.method !== "GET" || req.headers.has("range") || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(req);
    const fresh = fetch(req).then(res => {
      if (res.status === 200) cache.put(req, res.clone());
      return res;
    });
    e.waitUntil(fresh.catch(() => {}));
    // Gambar: pakai simpanan dulu. Halaman & kode: internet dulu, simpanan bila lambat.
    if (req.destination === "image") return saved || fresh;
    if (!saved) return fresh;
    const slow = new Promise(done => setTimeout(() => done(saved), 3000));
    return Promise.race([fresh.catch(() => saved), slow]);
  }));
});
