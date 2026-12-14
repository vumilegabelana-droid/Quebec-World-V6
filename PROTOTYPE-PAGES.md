// Service worker precache manifest for Quebec World V6 (Entity K2026244798, v6.0.0-demo1).
// Non-settlement simulation only: operating_demo: true | DISABLED_NON_SETTLEMENT: true.
const QW6_CACHE_NAME = 'quebec-world-v6-v6.0.0-demo1';

const QW6_CORE_ASSETS = [
  './',
  './index.html',
  './world-3d.html',
  './district-3d-viewport.html',
  './master-qr-gate.html',
  './qr-counter-cards.html',
  './unified-dashboard-demo.html',
  './full-world-prototype.html',
  './qw6-qr-social-entry.html',
  './founder-mobile.html',
  './src/config/prototype-targets.js',
  './qw-browser-check.js',
  './quebec-archipelago-selector.js',
  './quebec-camera-focus.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(QW6_CACHE_NAME).then((cache) => cache.addAll(QW6_CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== QW6_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});