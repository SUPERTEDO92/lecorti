// Service worker Le Corti (30/11/2026): notifiche push dei compiti.
// 03/12/2026: copia sul telefono SOLO della pagina principale (index.html) e dei file che usa,
// così si apre subito anche con poca rete. Strategia "stale-while-revalidate": si mostra la copia
// salvata e intanto si scarica quella pubblicata su Vercel; se è cambiata, la pagina avvisa
// "Nuova versione" (tocco = ricarica). I DATI (Supabase) non passano mai dalla copia: sempre dal vivo.
// Le altre pagine (samuele, claudio, direzione…) restano come prima, sempre dalla rete.
// 16/12/2026: copia anche del Calendario carichi (carichi.html, app a sé sulla schermata Home).
const CACHE = 'lecorti-pagine-v2';
const PAGINE_INDEX = ['/', '/index.html', '/carichi.html'];
const chiavePagina = p => p === '/carichi.html' ? '/carichi.html' : '/index.html';
const ESTERNI = ['https://cdnjs.cloudflare.com/', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('lecorti-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

function daIndex(req) {
  const u = new URL(req.url);
  if (req.mode === 'navigate') return u.origin === self.location.origin && PAGINE_INDEX.includes(u.pathname);
  // file richiesti dalla pagina principale (js, css, immagini, librerie e caratteri esterni)
  try {
    const ref = new URL(req.referrer);
    const daPagina = ref.origin === self.location.origin && PAGINE_INDEX.includes(ref.pathname);
    const daFont = ref.origin === 'https://fonts.googleapis.com';
    if (!daPagina && !daFont) return false;
  } catch (_) { return false; }
  if (u.origin === self.location.origin) return !u.pathname.endsWith('/sw.js');
  return ESTERNI.some(p => req.url.startsWith(p));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !daIndex(req)) return; // tutto il resto (Supabase compreso) va in rete come sempre
  const chiave = req.mode === 'navigate' ? new Request(new URL(chiavePagina(new URL(req.url).pathname), self.location.origin).href) : req;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const salvata = await cache.match(chiave, { ignoreSearch: req.mode === 'navigate' });
    const copiaSalvata = salvata && req.mode === 'navigate' ? salvata.clone() : null; // per il confronto con la versione nuova
    // i file del gestionale si chiedono sempre "freschi" a Vercel (senza la cache del browser), quelli esterni così come sono
    const stessoSito = new URL(req.url).origin === self.location.origin;
    const richiesta = stessoSito ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req);
    const dallaRete = richiesta.then(async r => {
      if (r && (r.ok || r.type === 'opaque')) {
        if (copiaSalvata) {
          const [a, b] = await Promise.all([copiaSalvata.text(), r.clone().text()]);
          if (a !== b) avvisaNuovaVersione(e.resultingClientId || e.clientId);
        }
        await cache.put(chiave, r.clone());
      }
      return r;
    });
    if (salvata) { e.waitUntil(dallaRete.catch(() => {})); return salvata; }
    return dallaRete;
  })());
});

// la pagina appena aperta potrebbe non essere ancora pronta: si riprova per qualche secondo
async function avvisaNuovaVersione(clientId) {
  for (let i = 0; i < 10; i++) {
    const c = clientId && await self.clients.get(clientId);
    if (c) { c.postMessage({ tipo: 'nuova-versione' }); return; }
    await new Promise(r => setTimeout(r, 1000));
  }
}

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { testo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titolo || 'Le Corti', {
    body: d.testo || '',
    icon: '/img/icona-lecorti-192.png',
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
