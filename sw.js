// Deutsch A1 - Offline Service Worker (v11 - Mobile & Subpath Ready)
const CACHE_NAME = 'deutsch-a1-cache-v17';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/style.css?v=17',
  './js/data.js?v=17',
  './js/audio_manifest.js?v=17',
  './js/cloud_sync.js?v=17',
  './js/monetization.js?v=17',
  './js/pro_features.js?v=17',
  './js/app.js?v=17',
  './assets/art/berlin-panorama.jpg',
  './assets/art/kaffeehaus-study.jpg',
  './assets/art/dach-alps-train.jpg',
  './manifest.json',
  './privacy.html',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Never intercept Range requests or audio files — fixes Safari/iOS WebKit media playback failure!
  if (event.request.headers.has('range') || /\.(mp3|wav|ogg)(\?|$)/i.test(event.request.url)) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
