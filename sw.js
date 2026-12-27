// Keeps the page on the phone, so it opens without a signal. The page is one file (vite.phone.config.js). The saved copy
// is shown at once and a newer one is fetched for next time; update.js then loads it. The list itself never comes through here.
// GitHub Pages lets a browser reuse its own copy for 10 minutes without asking; 'reload' and 'no-cache' always ask.
const NAME = 'page', FILES = ['./', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).search === '?newest') { // asked by update.js: from the host, and kept for the next load
    e.respondWith(fetch(e.request).then(async (r) => { if (r.ok && !r.redirected) await (await caches.open(NAME)).put('./', r.clone()); return r; }));
    return;
  }
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NAME).then(async (c) => {
    const saved = await c.match(key);
    const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async (r) => { if (r.ok && !r.redirected) await c.put(key, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
