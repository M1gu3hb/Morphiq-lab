import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react'
import { flushSync } from 'react-dom'

import { cached } from '@/site/load'
import { PALETAS, TIEMPOS, type PaletaId } from '~/tokens'

import { prefs } from './prefs'
import { esRuta, RUTAS, type RutaId } from './routes'

// El enrutador de Aura: una sola página que sirve /aura y /aura/<sección> (reescritura en vercel.json).
//
// Cambiar de pantalla es una coreografía, no un corte: las tarjetas de la pantalla que se va salen
// rápido, el gradiente empieza a fundirse hacia la paleta de la que llega en ese mismo instante, y
// la pantalla nueva entra escalonada sobre el gradiente ya en camino. Con la transición «líquida»,
// el cambio lo hace un giro de página del kit Liquid Glass (experimento 002) teñido con la paleta nueva.

export const BASE = '/aura'

const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((o) => o())
const suscribir = (cb: () => void) => {
  oyentes.add(cb)
  return () => void oyentes.delete(cb)
}

function claveDe(pathname: string): RutaId {
  const resto = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : ''
  const k = resto.replace(/^\/+|\/+$/g, '').replace(/^index(\.html)?$/, '')
  return esRuta(k) ? k : ''
}

let clave: RutaId = typeof location === 'undefined' ? '' : claveDe(location.pathname)
/** La paleta de la pantalla: cambia al EMPEZAR a navegar, antes de que la pantalla nueva se monte. */
let paletaPantalla: PaletaId = RUTAS[clave].paleta
/** A dónde se va: cambia al EMPEZAR a navegar (la barra flotante marca el destino de inmediato). */
let rumbo: RutaId = clave
/** Una paleta que se asoma un momento (al pasar sobre una pantalla del índice) sin cambiar de pantalla. */
let asomo: PaletaId | null = null
let enCamino = false

export const hrefDe = (k: RutaId) => (k ? `${BASE}/${k}` : BASE)

export function useRuta(): RutaId {
  return useSyncExternalStore(suscribir, () => clave, () => clave)
}

export function useRumbo(): RutaId {
  return useSyncExternalStore(suscribir, () => rumbo, () => rumbo)
}

const paletaVista = () => asomo ?? paletaPantalla

export function usePaletaPantalla(): PaletaId {
  return useSyncExternalStore(suscribir, paletaVista, paletaVista)
}

/** Asoma la paleta de otra pantalla en el fondo (`null` la regresa). */
export function asomar(p: PaletaId | null) {
  if (asomo === p) return
  asomo = p
  avisar()
}

/** El código de una pantalla, una sola vez: React lo lee con `use()` sin parpadear si ya llegó. */
export const cargar = (k: RutaId) => cached(`aura:${k}`, RUTAS[k].carga)

/** Empieza a bajar el código de una pantalla (al pasar el puntero o al enfocar su enlace). */
export function precargar(k: RutaId): Promise<void> {
  return cargar(k).then(
    () => {},
    () => {},
  )
}

function asentar(k: RutaId) {
  const d = document.documentElement
  d.removeAttribute('data-primera')
  d.removeAttribute('data-saliendo')
  flushSync(() => {
    clave = k
    rumbo = k
    asomo = null
    paletaPantalla = RUTAS[k].paleta
    avisar()
  })
  document.title = k ? `${RUTAS[k].titulo} · Aura` : 'Aura · Morphiq Lab'
  window.scrollTo(0, 0)
  // El foco no se queda en un enlace que ya no existe: va al contenido de la pantalla nueva.
  document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
}

const esperar = (ms: number) => new Promise<void>((listo) => window.setTimeout(listo, ms))

/** Va a otra pantalla. `desde` es el control presionado: de ahí nace el giro de la transición líquida. */
export function navegar(k: RutaId, desde?: Element | null) {
  if (k === clave || enCamino) return
  const { movimiento, transicion, tema, paleta } = prefs()
  // Una hoja abierta no viaja a la otra pantalla: se cierra ya, con su propia salida, a la par de las tarjetas.
  const hoja = desde?.closest<HTMLDialogElement>('dialog[open]')
  hoja?.close()
  // El giro líquido del kit se dibuja debajo de la capa superior del navegador, que es donde vive una
  // hoja modal: si el control estaba en una, el giro nace de la parada de la pantalla destino en la barra.
  const origen = hoja ? document.querySelector(`.a-barra-flotante a[href="${hrefDe(k)}"]`) : desde
  const codigo = precargar(k)
  const empujar = () => history.pushState(null, '', hrefDe(k))
  rumbo = k
  asomo = null
  avisar()
  if (movimiento === 'calma') {
    empujar()
    return void codigo.then(() => asentar(k))
  }
  enCamino = true
  const fin = () => void (enCamino = false)
  if (transicion === 'liquida' && origen?.isConnected) {
    const colores = PALETAS[paleta ?? RUTAS[k].paleta][tema].malla
    import('@/originals/fx').then(
      ({ turn }) => {
        empujar()
        turn(origen, {
          tone: 'marca',
          colors: [colores[1], colores[2], colores[4], colores[3]],
          work: codigo,
          change: () => {
            // La pantalla nueva se monta con el giro a medias: su construcción por secciones espera un poco (`data-giro`,
            // partes/construccion.css) para verse mientras la ola la destapa y no debajo de la foto de la anterior.
            document.documentElement.setAttribute('data-giro', '')
            window.setTimeout(() => document.documentElement.removeAttribute('data-giro'), 1500)
            asentar(k)
          },
        })
        fin()
      },
      () => {
        empujar()
        codigo.then(() => asentar(k)).finally(fin)
      },
    )
    return
  }
  // Gradiente: el fondo empieza a fundirse ya; las tarjetas salen y, con el código listo, entra la pantalla nueva.
  document.documentElement.setAttribute('data-saliendo', '')
  paletaPantalla = RUTAS[k].paleta
  avisar()
  empujar()
  Promise.all([codigo, esperar(TIEMPOS.salida)])
    .then(() => asentar(k))
    .finally(fin)
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const k = claveDe(location.pathname)
    if (k !== clave) void precargar(k).then(() => asentar(k))
  })
}

type EnlaceProps = { a: RutaId; children: ReactNode; ref?: Ref<HTMLAnchorElement> } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>

/** Un enlace a otra pantalla de Aura: navega con la coreografía y precarga al acercarse. */
export function Enlace({ a, children, onClick, onPointerEnter, onFocus, ...resto }: EnlaceProps) {
  const actual = useRuta() === a
  const pulsar = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navegar(a, e.currentTarget)
  }
  return (
    <a
      href={hrefDe(a)}
      aria-current={actual ? 'page' : undefined}
      onClick={pulsar}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        void precargar(a)
      }}
      onFocus={(e) => {
        onFocus?.(e)
        void precargar(a)
      }}
      {...resto}
    >
      {children}
    </a>
  )
}
