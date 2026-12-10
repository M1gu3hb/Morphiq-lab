// Cada entrada del historial vuelve a su punto: al recargar a media página, al volver con Atrás desde otro sitio
// (si el navegador no guardó la página entera) y con Atrás y Adelante dentro del laboratorio. El navegador por sí
// solo no lo logra aquí: cada sección llega después de `load`, cuando él ya dejó de intentarlo, y las
// demostraciones se montan después de la sección, así que lo que crece más arriba corre la vista que él dejó.

const STORE = 'morphiq-liquid-scroll'

const keyNow = () => {
  const key = (history.state as { scrollKey?: unknown } | null)?.scrollKey
  return typeof key === 'string' ? key : undefined
}

/**
 * La clave de la entrada actual del historial, guardada en su `history.state`. Se pone al primer desplazamiento,
 * no al salir: lo que se escribe en el estado mientras la página se descarga no llega a la recarga (Chrome copia la
 * entrada antes), y lo escrito antes sí.
 */
function entryKey(make: boolean): string | undefined {
  const key = keyNow()
  if (key !== undefined || !make) return key
  const fresh = Math.random().toString(36).slice(2, 10)
  try {
    history.replaceState({ ...history.state, scrollKey: fresh }, '')
  } catch {
    return undefined
  }
  return fresh
}

/** Lo guardado al salir de documentos anteriores de esta pestaña. */
function saved(): Record<string, number> {
  try {
    const all: unknown = JSON.parse(sessionStorage.getItem(STORE) ?? '{}')
    return all && typeof all === 'object' ? (all as Record<string, number>) : {}
  } catch {
    return {}
  }
}

/** El último punto de cada entrada visitada en este documento. */
const memory: Record<string, number> = {}

function save() {
  try {
    sessionStorage.setItem(STORE, JSON.stringify({ ...saved(), ...memory }))
  } catch {}
}

/** La entrada que se está devolviendo a su punto: mientras tanto, lo que la página muestre de paso no se anota. */
let held: string | undefined
let release = () => {}
let retime = (_ms: number) => {}

/**
 * Lleva la vista de la entrada `key` a `y` y la sostiene ahí mientras la página crece. La suelta en cuanto la
 * persona se mueve, cuando la entrada deja de ser la actual (otra navegación) o al vencer el plazo. Sin punto que
 * devolver, solo suelta la anterior: Atrás hacia una entrada que nunca se movió no hereda el punto de otra.
 */
function hold(key: string | undefined, y: number | undefined, ms: number) {
  release()
  if (key === undefined || typeof y !== 'number' || y <= 0) return
  held = key
  memory[key] = y
  const root = document.documentElement
  const anchoring = root.style.overflowAnchor
  // Sin anclaje mientras se sostiene: el punto ya es el de la página completa, así que compensar lo que crece arriba
  // sobra. Y así cualquier otro desplazamiento viene de la persona.
  root.style.overflowAnchor = 'none'
  // Y sin la restauración del navegador: Safari la aplica al terminar `load` con un punto que anotó cuando la página
  // aún era corta (o, en iOS tras girar, uno proporcional a esa página corta), y movería la vista.
  history.scrollRestoration = 'manual'
  /** Donde quedó la vista con el último ajuste (más abajo no llega si la página aún es corta). */
  let placed: number | undefined
  const moves = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  const grows = new ResizeObserver(() => {
    if (keyNow() !== key) return release()
    // De golpe: el sitio no pide desplazamiento suave (y behavior: 'instant' no existe en todos los navegadores).
    scrollTo(0, y)
    placed = scrollY
  })
  // Lo que mueve la vista sin pasar por la página (la barra de estado del iPhone, VoiceOver, buscar en la página)
  // también la suelta, y ese punto se anota. Se reconoce porque deja la vista más lejos de su punto que el último
  // ajuste. Menos cuando la página se acorta: eso sube la vista justo hasta su nuevo fondo, y no es la persona.
  const away = () => {
    if (keyNow() !== key) return release()
    if (placed === undefined) return
    const clamped = scrollY < placed && scrollY >= root.scrollHeight - innerHeight - 1
    if (Math.abs(scrollY - y) > Math.abs(placed - y) + 1 && !clamped) {
      release()
      memory[key] = Math.round(scrollY)
    }
  }
  let timer = window.setTimeout(() => release(), ms)
  retime = (next) => {
    clearTimeout(timer)
    timer = window.setTimeout(() => release(), next)
  }
  release = () => {
    grows.disconnect()
    clearTimeout(timer)
    moves.forEach((type) => removeEventListener(type, release, true))
    removeEventListener('scroll', away)
    root.style.overflowAnchor = anchoring
    // 'auto' siempre: el sitio no usa 'manual', y una entrada recargada a media retención lo trae puesto.
    history.scrollRestoration = 'auto'
    held = undefined
    release = () => {}
    retime = () => {}
  }
  moves.forEach((type) => addEventListener(type, release, { capture: true, passive: true }))
  addEventListener('scroll', away, { passive: true })
  grows.observe(document.getElementById('app') ?? document.body)
}

/** Lleva la cuenta del punto de cada entrada, lo guarda al salir y lo devuelve al volver. */
export function rememberScroll() {
  addEventListener(
    'scroll',
    () => {
      const key = entryKey(true)
      if (key !== undefined && key !== held) memory[key] = Math.round(scrollY)
    },
    { passive: true },
  )
  // Al salir del documento (recargar, irse a otra página) y al ocultarse la pestaña: un teléfono puede cerrarla
  // estando oculta sin que llegue `pagehide`.
  addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save()
  })
  // Corre antes de que el desplazamiento que restaura el navegador avise: `memory` aún tiene el punto de la salida.
  addEventListener('popstate', () => {
    const key = entryKey(false)
    hold(key, key === undefined ? undefined : (memory[key] ?? saved()[key]), 4000)
  })
  // Recargado, devuelto con Atrás o Adelante, o reabierto tras descartarse: el punto se sostiene desde ya, también
  // frente al del navegador, que lo deja en lo que alcanza la página aún sin sección. El plazo corre de verdad
  // cuando la sección se pinta (`sectionShown`).
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (nav?.type === 'reload' || nav?.type === 'back_forward' || (document as { wasDiscarded?: boolean }).wasDiscarded) {
    const key = entryKey(false)
    hold(key, key === undefined ? undefined : saved()[key], 15000)
  }
}

let shown = false

/** La primera sección ya está pintada: lo que falta por crecer llega enseguida, así que la espera queda en 4 s. */
export function sectionShown() {
  if (shown) return
  shown = true
  retime(4000)
}
