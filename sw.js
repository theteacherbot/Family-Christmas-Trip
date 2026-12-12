/* Family Christmas Trip 2026 — service worker
   Estrategia: precache del shell y los recursos propios; navegación
   network-first con respaldo en caché; recursos estáticos
   stale-while-revalidate. Las APIs externas no se cachean. */

const CACHE = 'ct26-v3.2.1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/data/ilustraciones.js',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];
const IMAGES = [
  './assets/img/accesorios-beige.webp',
  './assets/img/accesorios/accesorios-nieve.webp',
  './assets/img/accesorios/bolso-recorrido.webp',
  './assets/img/accesorios/botas-invierno.webp',
  './assets/img/accesorios/bufanda-guantes-nieve.webp',
  './assets/img/accesorios/neceser-viaje.webp',
  './assets/img/actividades/documentos-viaje.webp',
  './assets/img/actividades/electronica-viaje.webp',
  './assets/img/actividades/packing-cubes.webp',
  './assets/img/actividades/packing-suitcase.webp',
  './assets/img/amnh.webp',
  './assets/img/brooklyn-bridge-snow.webp',
  './assets/img/bufanda-guantes.webp',
  './assets/img/capitol-invierno.webp',
  './assets/img/central-park-bethesda.webp',
  './assets/img/el-outfit-camel.webp',
  './assets/img/el-outfit-casual.webp',
  './assets/img/el-outfit-elegante.webp',
  './assets/img/el-outfit-oscuro.webp',
  './assets/img/el-outfits.webp',
  './assets/img/ella-abrigo-azul.webp',
  './assets/img/grand-central-concourse.webp',
  './assets/img/library-of-congress.webp',
  './assets/img/lincoln-memorial-nieve.webp',
  './assets/img/mochila-cabina.webp',
  './assets/img/neceser.webp',
  './assets/img/organizador-equipaje.webp',
  './assets/img/quinta-avenida.webp',
  './assets/img/rockefeller-tree.webp',
  './assets/img/statue-liberty.webp',
  './assets/img/tecnologia-viaje.webp',
  './assets/img/times-square.webp',
  './assets/img/top-of-rock.webp',
  './assets/img/union-station.webp',
  './assets/img/washington-arbol.webp',
  './assets/img/washington-citycenter.webp',
  './assets/img/interfaz/portada-capitolio.webp',
  './assets/img/interfaz/portada-rockefeller.webp',
  './assets/img/new-york/brooklyn-bridge-nieve.webp',
  './assets/img/new-york/brooklyn-bridge-park.webp',
  './assets/img/new-york/central-park-lago.webp',
  './assets/img/new-york/central-park-nieve.webp',
  './assets/img/new-york/escaparate-navideno.webp',
  './assets/img/new-york/rockefeller-prometeo.webp',
  './assets/img/vestuario/capsula-camel.webp',
  './assets/img/vestuario/capsula-hombre.webp',
  './assets/img/vestuario/capsula-neutra.webp',
  './assets/img/vestuario/capsula-vino.webp',
  './assets/img/vestuario/look-casual.webp',
  './assets/img/vestuario/look-elegante.webp',
  './assets/img/vestuario/look-llegada.webp',
  './assets/img/vestuario/look-lluvia.webp',
  './assets/img/vestuario/look-nieve.webp',
  './assets/img/vestuario/look-vino.webp',
  './assets/img/washington/arbol-nacional-noche.webp',
  './assets/img/washington/capitol-escaleras-noche.webp',
  './assets/img/washington/national-mall-nieve.webp',
  './assets/img/washington/pista-hielo.webp'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(SHELL.concat(IMAGES).map(async url => {
      try { await cache.add(new Request(url, { cache: 'reload' })); }
      catch (err) { /* un recurso ausente no debe impedir la instalación */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (err) { return; }

  // Solo se gestionan recursos del propio origen. Las APIs y Google Maps
  // siguen su curso normal de red y nunca reciben el HTML como respuesta.
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      let fresh = null;
      try {
        fresh = await fetch(request);
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE);
          cache.put('./index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (err) {
        fresh = null;
      }
      // Sin red (o un 5xx del servidor/proxy): entrega el shell cacheado.
      if (!fresh || fresh.status >= 500) {
        const cached = (await caches.match(request))
          || (await caches.match('./index.html'))
          || (await caches.match('./'));
        if (cached) return cached;
      }
      return fresh || new Response('Sin conexión. Abre la app de nuevo cuando tengas red.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      });
    })());
    return;
  }

  if (request.headers.has('range')) return;

  event.respondWith((async () => {
    const cached = await caches.match(request);
    const network = fetch(request).then(response => {
      if (response && response.ok && response.type === 'basic') {
        caches.open(CACHE).then(cache => cache.put(request, response.clone())).catch(() => {});
      }
      return response;
    }).catch(() => null);
    if (cached) return cached;
    const fresh = await network;
    if (fresh) return fresh;
    return new Response('', { status: 504, statusText: 'Sin conexión' });
  })());
});
