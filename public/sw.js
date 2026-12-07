const CACHE_NAME = "planificador-saludable-cache-v2";
const APP_SHELL = ["/", "/manifest.webmanifest", "/favicon.svg"];
const MAX_CACHE_ENTRIES = 50;

// Límite simple: si el caché supera MAX_CACHE_ENTRIES, borra las más antiguas.
const trimCache = (cache) =>
  cache.keys().then((keys) => {
    if (keys.length <= MAX_CACHE_ENTRIES) {
      return;
    }
    const excess = keys.slice(0, keys.length - MAX_CACHE_ENTRIES);
    return Promise.all(excess.map((key) => cache.delete(key)));
  });

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    // Network-first para navegaciones: la app es una SPA y cada despliegue
    // cambia el contenido. Cada navegación se guarda bajo SU propia URL
    // (antes todas se guardaban bajo "/", lo que servía la ruta equivocada).
    // Sin red, se sirve la copia en caché de esa misma ruta, o "/" como último recurso.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) =>
              cache.put(request, responseClone).then(() => trimCache(cache))
            );
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/")))
    );
    return;
  }

  // Recursos estáticos mismo origen: cache-first con límite de entradas.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(request).then((response) => {
        if (response && response.ok) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, responseClone).then(() => trimCache(cache))
          );
        }
        return response;
      });
    })
  );
});
