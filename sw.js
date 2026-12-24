// Relève · service worker : coque de l'application disponible hors ligne (aucune donnée personnelle en cache)
const V = 'releve-b867b2545b';
const COQUE = ['./', './index.html', './app.js?v=b867b2545b', './fond.jpg?v=6', './icone-192.png', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(COQUE).catch(() => { })).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Jamais de cache pour l'API (données personnelles) : uniquement la coque statique
  if (/supabase\.co$/.test(u.hostname)) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(x => { const c = x.clone(); caches.open(V).then(k => k.put('./index.html', c)); return x }).catch(() => caches.match('./index.html'))); return }
  const statique = u.origin === location.origin ? /\.(js|jpg|png|webp|svg|webmanifest|css)$/.test(u.pathname) : /cdn\.jsdelivr\.net$/.test(u.hostname);
  if (!statique || u.pathname.includes('guide-')) return;
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(V).then(k => k.put(r, c)) } return x })));
});
