/* Service Worker — Syahadah & Munaqosah
   Naikkan nomor VERSI setiap kali Anda mengubah file frontend, agar perangkat pengguna ikut memperbarui. */
const VERSI = 'sm-v2';
const CANGKANG = ['./', './index.html', './css/style.css', './js/config.js', './js/api.js', './js/app.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(CANGKANG))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // API Apps Script, font, dan CDN selalu langsung ke jaringan
  e.respondWith(caches.open(VERSI).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    e.waitUntil(net);
    if (hit) return hit;                                   // tampil instan dari cache, diperbarui di latar belakang
    return (await net) || (r.mode === 'navigate' ? c.match('./index.html') : Response.error());
  }));
});
