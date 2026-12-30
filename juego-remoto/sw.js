// Modified by Link Master Games on 29 December 2026 for Link Master Games Juego Remoto; see CAMBIOS-LMG.md.
'use strict';
// Keeps the whole page on the phone, so it opens even when its address does not answer. A new version replaces it all at once.
const CACHE = 'lmg-remoto-ebfa1a867490';
const FILES = [
  './',
  'amigos.js',
  'app.css',
  'app.js',
  'assets/Baloo2-ExtraBold.ttf',
  'assets/BebasNeue-Regular.ttf',
  'assets/InstrumentSans-Medium.ttf',
  'assets/apple-touch-icon.png',
  'assets/consola.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/icon-maskable-512.png',
  'assets/lmg-logo.png',
  'assets/upheavtt.ttf',
  'chat.js',
  'controller.js',
  'directo.js',
  'escanear.js',
  'espera.js',
  'fsr.js',
  'idioma.js',
  'index.html',
  'lector-qr.js',
  'manifest.webmanifest',
  'marco.html',
  'marco.js',
  'pads.js',
  'telefono.js',
  'upscale.js',
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith('lmg-remoto-') && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith(caches.open(CACHE).then((cache) => cache.match(event.request, { ignoreSearch: true })).then((kept) => kept || fetch(event.request)));
});
