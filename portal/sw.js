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

const RUTAS = /^#\/(documentos|impuestos|citas|mensajes|pagos|mes|vencimientos)$/;
const ventanas = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.filter(c => new URL(c.url).pathname.replace(/index\.html$/, '') === new URL(self.registration.scope).pathname));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() || {}; } catch (x) { d = {}; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(String(d.t || 'Tiene algo nuevo en su portal'), { body: String(d.b || 'Toque para verlo.'), icon: 'marca/iconos/app-192-completo.png', tag: 'avisos-' + String(d.g || 'portal'), renotify: true, lang: 'es', data: { r: RUTAS.test(d.r) ? d.r : '#/', e: String(d.e || '') } }),
    ventanas().then(l => l.forEach(c => c.postMessage({ portalAvisos: { tipo: 'nuevo' } })))
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {}, r = RUTAS.test(d.r) ? d.r : '#/';
  e.waitUntil(ventanas().then(async l => {
    const c = l.find(x => x.focused) || l.find(x => x.visibilityState === 'visible') || l[0];
    if (c) { c.postMessage({ portalAvisos: { tipo: 'ir', r, e: d.e || '' } }); return c.focus(); }
    return self.clients.openWindow(self.registration.scope + r + (r !== '#/' && d.e ? '~' + encodeURIComponent(d.e) : ''));
  }));
});
