const CACHE_NAME = 'kathua-fresh-cache-v1';
const OFFLINE_URL = '/offline';

const urlsToCache = [
  '/',
  '/menu',
  '/about',
  '/contact',
  '/favicon.ico',
];

// Install Event - cache core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate Event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      );
    })
  );
  return self.clients.claim();
});

// Fetch Event - Stale-while-revalidate for static, Network-first for dynamic
self.addEventListener('fetch', (event) => {
  // Skip POST requests entirely (e.g. /api/chat streaming)
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip cross-origin requests, like those for Supabase or Google Fonts
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Handle API Requests (Bypass Cache to ensure fresh data)
  if (event.request.url.includes('/api/') || event.request.url.includes('/_next/data/')) {
    event.respondWith(fetch(event.request).catch(error => {
       console.error('Network request failed -> returning standard offline response if applicable');
    }));
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Return cached page, else fetch from network
        if (cachedResponse) {
          // Fire off a background request to update the cache (Stale-while-revalidate)
          event.waitUntil(
            fetch(event.request).then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                caches.open(CACHE_NAME).then((cache) => {
                  cache.put(event.request, networkResponse);
                });
              }
            }).catch(() => {})
          );
          return cachedResponse;
        }

        return fetch(event.request)
          .then((networkResponse) => {
            // Check if valid response
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }

            // Clones the response since streams can only be read once
            const responseToCache = networkResponse.clone();

            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });

            return networkResponse;
          });
      })
  );
});
