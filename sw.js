// Offline shell for the install-to-home-screen app. Only this site's own files are cached:
// report data comes from Google (another origin) and is never stored here.
const CACHE = 'dds-v1';
const SHELL = ['./', 'staff.html', 'logo.png', 'emblem.png', 'manifest.json', 'manifest-staff.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const save = (key, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return res; };
  if (r.mode === 'navigate') {
    // Stored without the query string, so a patient's private link token is never kept in the cache.
    const key = u.pathname.endsWith('staff.html') ? 'staff.html' : './';
    e.respondWith(fetch(r).then(res => save(key, res)).catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => save(r, res)).catch(() => hit);
    return hit || net;
  }));
});
