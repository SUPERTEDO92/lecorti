// Service worker Le Corti (30/11/2026): serve solo per ricevere le notifiche push dei compiti.
// Niente cache delle pagine: il gestionale resta sempre quello pubblicato su Vercel.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { testo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titolo || 'Le Corti', {
    body: d.testo || '',
    icon: '/img/icona-192.png',
    badge: '/img/badge-96.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    vibrate: [200, 100, 200],
    data: { url: d.url || '/' },
  }));
});

// tocco sulla notifica: apre (o riporta in primo piano) la pagina del compito
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const base = url.split('#')[0];
    for (const c of list) {
      if (c.url.split('#')[0] === base && 'focus' in c) {
        c.postMessage({ tipo: 'apri', url });
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
