/* Email Team Dashboard - service worker
   Network first: every open fetches the newest files from GitHub, so a new
   index.html shows up straight away. The cached copy is used only when the
   phone is offline. Supabase, fonts and the library CDN are never touched. */
const CACHE = 'etd-shell-v1';

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = (await caches.match(req, { ignoreSearch: true })) ||
                  (req.mode === 'navigate' ? await caches.match('./') : undefined);
      if (hit) return hit;
      throw err;
    }
  })());
});
