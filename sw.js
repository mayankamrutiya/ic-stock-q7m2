// INDAH Stock – phone app helper. The page always comes from the internet when there is a connection
// (so every opening shows the newest version); the saved copy is used only when the phone is offline.
// Stock data and PINs are never stored here: calls to the Google server pass straight through.
const CACHE = 'indah-stock-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'lib/jsQR.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === 'GET' && u.host === 'cdn.jsdelivr.net' && u.pathname.indexOf('/npm/zxing-wasm@') === 0) {   // QR reader (fixed version): kept after the first download
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })));
    return;
  }
  if (r.method !== 'GET' || u.origin !== location.origin) return;          // Google server, fonts, photos: not touched
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
