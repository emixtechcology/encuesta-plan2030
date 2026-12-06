// Service worker: guarda la app en el teléfono para que abra sin internet.
// Si cambias index.html, sube el número de versión para forzar la actualización.
const CACHE = 'encuesta2030-v3';
const FILES = ['./', './index.html', './datos.js', './manifest.json', './logo.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Las llamadas a Apps Script nunca se guardan en caché
  if (url.hostname.includes('script.google') || url.hostname.includes('googleusercontent')) return;
  if (e.request.method !== 'GET') return;
  // Red primero (para recibir actualizaciones); si no hay internet, usa la copia guardada
  e.respondWith(
    fetch(e.request)
      .then(resp => {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return resp;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
