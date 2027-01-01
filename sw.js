const BUILD_ID="25ff908e-0e7b-41a7-9eab-43d1ff063fb7";
const FILES=["favicon.svg","google-books-attribution.png","icon-192.png","icon-512.png","manifest.webmanifest","momsam-192.png","momsam-512.png","momsam-apple-180.png","momsam-library-v2.jpg","momsam-library.jpg","momsam-maskable-512.png","reading.webp","assets/dm-sans-latin-wght-normal-B-1ZcOuy.woff2","assets/esm-FZy9p2B3.js","assets/fraunces-latin-wght-normal-C5-ghFHp.woff2","assets/index-CH3Lwb9A.js","assets/index-Dh_3qvtn.css","covers/achilles.webp","covers/circe.webp","covers/creative.webp","covers/hail-mary.webp","covers/james.webp","covers/midnight.webp","covers/tomorrow.webp","covers/women.webp"];
const shellPath = new URL(self.registration.scope).pathname;
const cachePrefix = 'booklog:' + shellPath + ':';
const cacheName = cachePrefix + BUILD_ID;
const assetPaths = FILES.map(
  (file) => new URL(file, self.registration.scope).pathname,
);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const shell = await fetch(shellPath, { cache: 'reload' });
      if (
        !shell.ok ||
        shell.redirected ||
        !shell.headers.get('Content-Type')?.includes('text/html')
      )
        throw Error('Unavailable app shell');
      await cache.put(shellPath, shell);
      await cache.addAll(assetPaths);
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (
          (name.startsWith(cachePrefix) ||
            (shellPath === '/' && name.startsWith('booklog-'))) &&
          name !== cacheName
        )
          await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && url.pathname === shellPath) {
    event.respondWith(
      fetch(request).catch(() => caches.match(shellPath, { cacheName })),
    );
  } else if (assetPaths.includes(url.pathname)) {
    event.respondWith(
      caches
        .match(url.pathname, { cacheName })
        .then((cached) => cached || fetch(request)),
    );
  }
});
