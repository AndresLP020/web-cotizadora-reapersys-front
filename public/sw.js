/*
 * Service worker de ReaperSys: solo muestra una página propia cuando no se puede cargar una página.
 *
 * - Guarda /offline.html al instalarse (página autónoma: estilos y logo incluidos).
 * - En cada navegación (abrir o recargar una página) va primero a la red, como siempre.
 *   Si no hay conexión, el servidor no contesta en TIMEOUT_MS o responde 502/503/504,
 *   muestra /offline.html (que distingue entre «sin conexión» y «el sitio no responde»).
 * - No guarda ni intercepta nada más: la API, las imágenes, el panel y los datos siempre van a la red.
 *
 * Al cambiar offline.html, sube VERSION para que los navegadores descarguen la nueva.
 */
const VERSION = "rs-offline-v1";
const OFFLINE_URL = "/offline.html";
const TIMEOUT_MS = 15000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function offlinePage() {
  return caches.match(OFFLINE_URL).then((response) => response || Response.error());
}

/** Red con límite de tiempo: si el servidor no manda respuesta a tiempo, se considera caído. */
function fetchWithTimeout(request) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS);
    fetch(request).then(
      (response) => {
        clearTimeout(timer);
        resolve(response);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  event.respondWith(
    fetchWithTimeout(request)
      .then((response) => ([502, 503, 504].includes(response.status) ? offlinePage() : response))
      .catch(() => offlinePage()),
  );
});
