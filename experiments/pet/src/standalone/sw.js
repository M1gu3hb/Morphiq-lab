// Solo recursos del juego. El documento privado y el código de acceso siempre pasan por el servidor.
const cacheName = 'morfi-assets-v1'
const allowed = new Set([
  '/pet/assets/maze.png', '/pet/assets/sky.png', '/pet/assets/flight.png', '/pet/assets/crystal.png',
  '/pet/js/pet.js', '/pet/css/pet.css', '/pet/assets/lake.png', '/pet/assets/lake-mobile.png',
  '/pet/assets/icon-192.png', '/pet/assets/icon-512.png', '/pet/assets/manifest.webmanifest',
  '/fonts.css', '/fonts/geist.woff2', '/fonts/press-start-2p.woff2'
])
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim())
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== location.origin) return
  if (event.request.mode === 'navigate' && ['/pet', '/pet/'].includes(url.pathname)) {
    event.respondWith(fetch(event.request).catch(() => new Response(
      '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Morfi</title><link rel="icon" href="data:,"><body style="background:#1489ed;color:white;font:18px system-ui;text-align:center;padding:20vh 24px"><h1>Morfi</h1><p>Conéctate para abrir el laboratorio.</p><a style="color:white" href="/pet">Reintentar</a></body></html>',
      {headers:{'Content-Type':'text/html; charset=utf-8'}}
    )))
  } else if (allowed.has(url.pathname) && !url.search) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      try {
        const response = await fetch(event.request)
        if (response.ok) await cache.put(event.request,response.clone()).catch(() => {})
        return response
      } catch {
        return await cache.match(event.request) || Response.error()
      }
    })())
  }
})
