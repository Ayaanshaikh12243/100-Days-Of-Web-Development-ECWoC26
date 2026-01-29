// Service Worker for Day 10: Cache assets and API responses for offline support
const CACHE_NAME = 'day10-cache-v1';
const ASSETS = [
  '/',
  '/public/Day 10/index.html',
  '/public/Day 10/js/script.js',
  '/public/Day 10/css/', // Add CSS files as needed
  // Add other static assets if needed
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  // Cache API responses
  if (url.origin === 'https://www.themealdb.com') {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        fetch(event.request)
          .then(response => {
            cache.put(event.request, response.clone());
            return response;
          })
          .catch(() => cache.match(event.request))
      )
    );
    return;
  }
  // Cache static assets
  event.respondWith(
    caches.match(event.request).then(resp => resp || fetch(event.request))
  );
});
