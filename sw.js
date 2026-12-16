// Offline-capable shell: network-first for HTML/JS/CSS, cache-first for big question banks.
const V = 'qd-v1';
const SHELL = ['/', '/css/app.css', '/js/i18n.js', '/js/app.js', '/icons/icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (u.pathname.startsWith('/data/')) { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { const c = n.clone(); caches.open(V).then((x) => x.put(e.request, c)); return n; }))); return; }
  e.respondWith(fetch(e.request).then((n) => { const c = n.clone(); caches.open(V).then((x) => x.put(e.request, c)); return n; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/'))));
});
