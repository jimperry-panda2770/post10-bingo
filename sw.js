// Keeps the game working without a signal, and holds an update back until the player says yes.
importScripts('version.js');
const PREFIX = APP.id + '-', CACHE = PREFIX + APP.version;
const FILES = ['./', 'index.html', 'styles.css', 'kit.css', 'back.css', 'version.js', 'working.js', 'saves.js', 'working.css', 'vote.js', 'vote.css', 'words.js', 'back.js', 'kit.js', 'snapshot.js', 'names.js', 'qrcode.js', 'room.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'qr.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
// Clears this game's old copies only: the other apps at the same address keep theirs.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'about') e.ports[0].postMessage(APP);
  if (e.data === 'update') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true })).then(hit => hit || fetch(r)));
});
