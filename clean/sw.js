// Network first so the team always gets the newest version; the cached copy is used only when offline.
const CACHE = 'ss-clean-v1';
const SHELL = ['./', './index.html', './styles.css', './clean.css', './data.js', './shell.js', './jobs.js', './trust.js', './hire.js', './money.js', './grow.js',
  './sw-register.js', './manifest.webmanifest', './icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(res => { if (res.ok){ const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return res; })
    .catch(() => caches.match(req, {ignoreSearch:true}).then(r => r || caches.match('./index.html'))));
});
