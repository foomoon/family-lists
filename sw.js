// Keeps the page on the phone, so it opens without a signal. The page is one file (vite.phone.config.js). The saved copy
// is shown at once and a newer one is fetched for next time. The list itself never comes through here.
const NAME = 'page', FILES = ['./', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NAME).then(async (c) => {
    const saved = await c.match(key);
    const fresh = fetch(e.request).then(async (r) => { if (r.ok && !r.redirected) await c.put(key, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
