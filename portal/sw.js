const CAJA = 'portal-sin-internet-1';
const AVISO = 'sin-internet.html';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CAJA).then(c => c.add(new Request(AVISO, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('portal-') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(AVISO).then(r => r || Response.error())));
});
