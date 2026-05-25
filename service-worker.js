const CACHE_NAME = 'beatzone-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap'
];

// Install Event
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching files...');
      return cache.addAll(ASSETS).catch(err => {
        console.warn('[Service Worker] Cache addAll warning (some external resources might be offline):', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch Event (Network first, fallback to cache)
self.addEventListener('fetch', (e) => {
  // Only cache GET requests and bypass youtube API calls to avoid CORS issues
  if (e.request.method !== 'GET' || e.request.url.includes('youtube.com') || e.request.url.includes('ytimg.com')) {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Clone response to put in cache
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, resClone);
        });
        return res;
      })
      .catch(() => caches.match(e.request).then((res) => res))
  );
});
