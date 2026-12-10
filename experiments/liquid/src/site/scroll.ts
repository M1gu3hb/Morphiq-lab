// Cada entrada del historial vuelve a su punto: al recargar a media página, al volver con Atrás desde otro sitio
// (si el navegador no guardó la página entera) y con Atrás y Adelante dentro del laboratorio. El navegador por sí
// solo no lo logra aquí: cada sección llega después de `load`, cuando él ya dejó de intentarlo, y las
// demostraciones se montan después de la sección, así que lo que crece más arriba corre la vista que él dejó.

const STORE = 'morphiq-liquid-scroll'

/**
 * La clave de la entrada actual del historial, guardada en su `history.state`. Se pone al primer desplazamiento,
 * no al salir: lo que se escribe en el estado mientras la página se descarga no llega a la recarga (Chrome copia la
 * entrada antes), y lo escrito antes sí.
 */
function entryKey(make: boolean): string | undefined {
  const key = (history.state as { scrollKey?: unknown } | null)?.scrollKey
  if (typeof key === 'string') return key
  if (!make) return undefined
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

let release = () => {}

/**
 * Lleva la vista a `y` y la sostiene ahí mientras la página termina de crecer. La suelta en cuanto la persona se
 * mueve, o a los 4 s.
 */
function hold(y: number) {
  release()
  if (y <= 0) return
  const moves = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  // De golpe: el sitio no pide desplazamiento suave (y behavior: 'instant' no existe en todos los navegadores).
  const grows = new ResizeObserver(() => scrollTo(0, y))
  const timer = window.setTimeout(() => release(), 4000)
  release = () => {
    grows.disconnect()
    clearTimeout(timer)
    moves.forEach((type) => removeEventListener(type, release, true))
    release = () => {}
  }
  moves.forEach((type) => addEventListener(type, release, { capture: true, passive: true }))
  grows.observe(document.getElementById('app') ?? document.body)
}

/** Lleva la cuenta del punto de cada entrada y lo devuelve con Atrás y Adelante. */
export function rememberScroll() {
  addEventListener(
    'scroll',
    () => {
      const key = entryKey(true)
      if (key) memory[key] = Math.round(scrollY)
    },
    { passive: true },
  )
  // Al salir del documento (recargar, irse a otra página), lo de todas sus entradas queda para el siguiente.
  addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ ...saved(), ...memory }))
    } catch {}
  })
  // Corre antes de que el desplazamiento que restaura el navegador avise: `memory` aún tiene el punto de la salida.
  addEventListener('popstate', () => {
    const key = entryKey(false)
    const y = key === undefined ? undefined : (memory[key] ?? saved()[key])
    if (typeof y === 'number') hold(y)
  })
}

let tried = false

/** Una vez por documento, con la primera sección ya pintada: si se recargó o se volvió a él, vuelve a su punto. */
export function restoreScroll() {
  if (tried) return
  tried = true
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (nav?.type !== 'reload' && nav?.type !== 'back_forward') return
  const key = entryKey(false)
  const y = key === undefined ? undefined : saved()[key]
  if (typeof y === 'number') hold(y)
}
