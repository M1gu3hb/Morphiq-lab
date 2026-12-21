// El service worker de MorphiqPOS instalado (alcance /morphiqpos). Lo registra src/site/pwa.ts.
//
// La regla del laboratorio, la misma de /pet: el documento SIEMPRE pasa por el servidor, para que el candado siga
// decidiendo quién entra. Aquí sólo se guardan los archivos de la app (JS, CSS, íconos, fuentes): con la app abierta,
// sin internet se sigue usando (las pantallas ya están guardadas) y al abrirla sin conexión sale «Sin internet» con la
// cara del POS, que vuelve sola cuando regresa la red.
//
// Tres guardados:
//  · inmutables: los trozos con hash (`js/chunk-*.js`) y las fuentes. Nunca cambian: primero el guardado. No se borran
//    al cambiar de versión (una pestaña vieja puede pedir un trozo de antes), sólo se recortan a los más recientes.
//  · vivos: app.js, app.css, head.js, el manifiesto, los íconos (con sus paletas y el .ico), la animación de la carga y
//    los logos. Pueden cambiar con cada publicación: primero la red, el guardado si no hay.
//  · sonidos: los archivos de audio de las familias (assets/sonidos/<familia>/*.wav). Tampoco cambian (si uno
//    cambia, cambia `SONIDOS` y se bajan de nuevo): primero el guardado. Van aparte para que no compitan por
//    lugar con los trozos de código. Los de la familia puesta los baja el gestor tras el primer toque; los demás los
//    manda guardar la página en ratos libres (site/pwa.ts). Así, sin internet el POS sigue sonando.
// Lo que la página ya bajó antes de que este service worker la cuidara (la primera visita) se lo pasa ella con un
// mensaje y aquí se guarda. `__BUILD__` es la versión del build (scripts/build.mjs): cada publicación trae uno nuevo,
// que entra solo y tira el guardado vivo de la anterior.

const VERSION = `morphiqpos-${__BUILD__}`
const INMUTABLES = 'morphiqpos-inmutables'
const VIVOS = `${VERSION}-vivos`
const SONIDOS = 'morphiqpos-sonidos-1'
const TOPE_INMUTABLES = 160
const ALCANCE = '/morphiqpos'

// Sólo se guarda un archivo de verdad: una respuesta buena, de aquí y que no sea HTML (la pantalla del candado o una
// página de error nunca toman el lugar de un JS, un CSS o un ícono).
const guardable = (res) => res.ok && res.type === 'basic' && !/text\/html/.test(res.headers.get('content-type') || '')

const esInmutable = (p) => /^\/morphiqpos\/js\/chunk-[\w-]+\.js$/.test(p) || /^\/fonts\/[\w-]+\.woff2$/.test(p)
const esSonido = (p) => /^\/morphiqpos\/assets\/sonidos\/[\w-]+\/[\w-]+\.wav$/.test(p)
const esVivo = (p) =>
  /^\/morphiqpos\/(js\/app\.js|css\/[\w-]+\.css|assets\/(head\.js|manifest\.webmanifest|iconos\/(paletas\/)?[\w-]+\.(png|ico|webp)|animacion\/[\w-]+\.webp))$/.test(p) ||
  p === '/fonts.css' ||
  /^\/brand\/logo\/[\w-]+\.(svg|png)$/.test(p)

self.addEventListener('install', () => {
  // Nada que precargar: lo vivo se guarda al pedirse. Entra en cuanto se instala (no cambia nada de lo que ya corre:
  // el documento no se guarda y lo demás es primero la red).
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const nombre of await caches.keys()) if (nombre.startsWith('morphiqpos-') && nombre !== INMUTABLES && nombre !== VIVOS && nombre !== SONIDOS) await caches.delete(nombre)
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {})
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return
  const p = url.pathname

  if (req.mode === 'navigate') {
    if (p !== ALCANCE && !p.startsWith(`${ALCANCE}/`)) return
    event.respondWith(
      (async () => {
        try {
          return (await event.preloadResponse) || (await fetch(req))
        } catch {
          return sinInternet()
        }
      })(),
    )
    return
  }
  if (url.search) return
  if (esInmutable(p)) event.respondWith(primeroGuardado(req, INMUTABLES))
  else if (esSonido(p)) event.respondWith(primeroGuardado(req, SONIDOS))
  else if (esVivo(p)) event.respondWith(primeroRed(req))
})

// La página avisa qué bajó antes de estar cuidada (pwa.ts) y aquí se guarda lo que toque. También abre el POS al tocar
// un aviso (notificationclick, más abajo).
self.addEventListener('message', (event) => {
  const datos = event.data
  if (!datos || datos.tipo !== 'guardar' || !Array.isArray(datos.urls)) return
  event.waitUntil(
    Promise.all(
      datos.urls.slice(0, 200).map(async (u) => {
        let url
        try {
          url = new URL(u, location.origin)
        } catch {
          return
        }
        if (url.origin !== location.origin || url.search) return
        const p = url.pathname
        const nombre = esInmutable(p) ? INMUTABLES : esSonido(p) ? SONIDOS : esVivo(p) ? VIVOS : null
        if (!nombre) return
        const cache = await caches.open(nombre)
        if (nombre !== VIVOS && (await cache.match(p))) return
        try {
          const res = await fetch(p, { cache: 'no-cache' })
          if (guardable(res)) await cache.put(p, res)
        } catch {}
      }),
    ).then(() => recortar(caches.open(INMUTABLES))),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const destino = new URL((event.notification.data && event.notification.data.url) || `${ALCANCE}/mesas`, location.origin)
  if (destino.origin !== location.origin || !(destino.pathname === ALCANCE || destino.pathname.startsWith(`${ALCANCE}/`))) return
  event.waitUntil(
    (async () => {
      const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const delPos = abiertas.find((c) => {
        const p = new URL(c.url).pathname
        return p === ALCANCE || p.startsWith(`${ALCANCE}/`)
      })
      if (delPos) {
        await delPos.focus().catch(() => {})
        delPos.postMessage({ tipo: 'ir', url: destino.pathname + destino.search })
        return
      }
      await self.clients.openWindow(destino.href).catch(() => {})
    })(),
  )
})

async function primeroGuardado(req, nombre) {
  const guardado = await caches.match(req, { cacheName: nombre })
  if (guardado) return guardado
  const res = await fetch(req)
  if (guardable(res)) {
    const cache = await caches.open(nombre)
    await cache.put(req, res.clone()).catch(() => {})
    if (nombre === INMUTABLES) recortar(cache)
  }
  return res
}

async function primeroRed(req) {
  const cache = await caches.open(VIVOS)
  try {
    const res = await fetch(req)
    if (guardable(res)) await cache.put(req, res.clone()).catch(() => {})
    return res
  } catch (err) {
    const guardado = await cache.match(req)
    if (guardado) return guardado
    throw err
  }
}

/** Deja sólo los más recientes (las claves salen en el orden en que se guardaron). */
async function recortar(cache) {
  const claves = await (await cache).keys()
  for (const k of claves.slice(0, Math.max(0, claves.length - TOPE_INMUTABLES))) await (await cache).delete(k)
}

/** La pantalla sin conexión: el papel y la malla de «Lima», una tarjeta de cristal y el nombre en Geist. */
function sinInternet() {
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f6f7f4" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#17120f" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<title>Sin internet · MorphiqPOS</title>
<link rel="icon" type="image/png" href="/morphiqpos/assets/iconos/icono-32.png">
<style>
@font-face{font-family:Geist;src:url(/fonts/geist.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--papel:#f6f7f1;--tinta:#1a1f08;--suave:#4d5240;--cristal:rgb(255 255 255/.55);--borde:rgb(255 255 255/.8);--boton:#1a1f08;--boton-tinta:#fbffec;--sombra:rgb(58 52 96/.18)}
@media (prefers-color-scheme:dark){:root{--papel:#15110e;--tinta:#f4efe9;--suave:#bdb3a8;--cristal:rgb(40 32 26/.55);--borde:rgb(255 255 255/.12);--boton:#ff8f45;--boton-tinta:#221005;--sombra:rgb(0 0 0/.4)}}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{font-family:Geist,system-ui,sans-serif;color:var(--tinta);background:var(--papel);display:grid;place-items:center;padding:max(24px,env(safe-area-inset-top)) 24px max(24px,env(safe-area-inset-bottom));-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:-10%;z-index:-1;filter:blur(60px);background:
radial-gradient(40% 40% at 12% 12%,#fbffec 0,transparent 70%),radial-gradient(45% 45% at 88% 14%,#d4f55f 0,transparent 70%),
radial-gradient(48% 48% at 88% 88%,#c7b4ff 0,transparent 70%),radial-gradient(45% 45% at 10% 90%,#ffd3ee 0,transparent 70%),
radial-gradient(30% 30% at 50% 55%,#eeffb8 0,transparent 70%)}
@media (prefers-color-scheme:dark){body::before{background:
radial-gradient(40% 40% at 12% 12%,#17120e 0,transparent 70%),radial-gradient(45% 45% at 88% 14%,#46521a 0,transparent 70%),
radial-gradient(48% 48% at 88% 88%,#32275c 0,transparent 70%),radial-gradient(45% 45% at 10% 90%,#5e2c12 0,transparent 70%),
radial-gradient(30% 30% at 50% 55%,#262c10 0,transparent 70%)}}
main{width:min(100%,420px);padding:36px 32px 32px;border-radius:32px;background:var(--cristal);border:1px solid var(--borde);box-shadow:0 24px 60px -20px var(--sombra);-webkit-backdrop-filter:blur(24px) saturate(1.35);backdrop-filter:blur(24px) saturate(1.35)}
.marca{font-size:15px;font-weight:500;letter-spacing:-.01em;margin:0 0 28px}
h1{font-size:34px;font-weight:300;letter-spacing:-.03em;line-height:1.05;margin:0 0 12px;text-wrap:balance}
p{font-size:15px;line-height:1.5;color:var(--suave);margin:0 0 28px;text-wrap:pretty}
a{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 20px;border-radius:999px;background:var(--boton);color:var(--boton-tinta);font-size:15px;font-weight:500;text-decoration:none;transition:transform 160ms cubic-bezier(.23,1,.32,1)}
a:active{transform:scale(.97)}
a:focus-visible{outline:2px solid var(--tinta);outline-offset:3px}
@media (prefers-reduced-motion:reduce){a{transition:none}a:active{transform:none}}
</style>
</head>
<body>
<main>
<p class="marca" translate="no">MorphiqPOS</p>
<h1>Sin internet</h1>
<p>Para abrir el POS hace falta conexión. En cuanto regrese, esta pantalla se va sola.</p>
<a href="">Reintentar</a>
</main>
<script>
// Vuelve sola: al regresar la red (\`online\`), al volver a la app y cada pocos segundos mientras se ve. La prueba pide
// el manifiesto con una consulta (el service worker deja pasar lo que lleva consulta) y sin guardado.
(function(){var yendo=false;function probar(){if(yendo||document.visibilityState!=='visible')return;fetch('/morphiqpos/assets/manifest.webmanifest?vivo='+Date.now(),{cache:'no-store'}).then(function(r){if(r.ok&&!yendo){yendo=true;location.reload()}}).catch(function(){})}
addEventListener('online',probar);document.addEventListener('visibilitychange',probar);setInterval(probar,5000)})()
</script>
</body>
</html>`
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}
