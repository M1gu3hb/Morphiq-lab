import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'

import { ahorro, setAhorro, prefs, useAhorro, useEfectivo, usePrefs, type Ahorro } from '~/site/prefs'
import { usePaletaPantalla, useRuta } from '~/site/router'
import { FONDO, MOVIMIENTOS, PALETAS, TIEMPOS } from '~/tokens'

import { ajustarColores, crearMalla, mallaCss, type Malla } from './malla'

// El fondo de Aura: la malla de gradiente de la pantalla, viva detrás de todo.
// - WebGL (por defecto): un <canvas> de baja resolución que el vidrio del kit puede refractar.
// - CSS (versión ligera): los mismos colores como degradados radiales, quietos.
// La paleta sale de la pantalla (o de la fija que se elija) y del tema; al cambiar, se funde.
// Intensidad (0 papel liso … 1 la malla completa) y saturación (escala del croma) se aplican a los COLORES
// (ajustarColores, sólo al cambiar un deslizador o la paleta): ni el shader ni el CSS pagan nada por cuadro.
//
// Rendimiento (con el fondo en «auto»): un medidor propio (requestAnimationFrame, no depende del WebGL ni
// del fondo que se pinte) cuenta los cuadros por segundo reales de la página. Si en tres ventanas seguidas
// de 2 s van por debajo de FONDO.lentoBajo, sube UN nivel de ahorro (prefs.ts → setAhorro) y espera un
// enfriamiento para medir el efecto de ese paso antes de dar otro. Nunca baja solo: así no oscila.
//   0 · todo   1 · sin fichas líquidas   2 · + sin desenfoque real   3 · + barra de cristal CSS   4 · + fondo CSS quieto
// No mide: pestaña oculta, los primeros segundos tras cargar, ni tras cambiar de pantalla o de tema.

/** La primera pintura de la sesión se revela desde el papel; las siguientes ya no. */
let primera = true

// Lo que se midió: cuadros por segundo de la página, con qué se pinta el fondo y el nivel de ahorro.
let medida: { fps: number | null; modo: 'webgl' | 'css'; nivel: Ahorro } = { fps: null, modo: 'webgl', nivel: 0 }
const oyentes = new Set<() => void>()
const anotar = (m: Partial<typeof medida>) => {
  if ((Object.keys(m) as (keyof typeof medida)[]).every((k) => medida[k] === m[k])) return
  medida = { ...medida, ...m }
  oyentes.forEach((o) => o())
}

/** Los cuadros por segundo reales de la página (cada ~2 s), el modo del fondo y el nivel de ahorro (0–4). */
export function useFondoMedida() {
  return useSyncExternalStore(
    (cb) => {
      oyentes.add(cb)
      return () => oyentes.delete(cb)
    },
    () => medida,
    () => medida,
  )
}

// ─── El medidor y la escalera de ahorro ─────────────────────────────────────

/** Ventana de medición (ms) · ventanas lentas seguidas para subir · enfriamiento tras subir · espera tras cargar. */
const VENTANA = 2000
const SEGUIDAS = 3
const ENFRIAR = 4000
const ARRANQUE = 4000

type Medidor = { parar(): void; /** Ignora las mediciones durante `ms` (cambió de pantalla o de tema). */ calmar(ms: number): void }

function crearMedidor(): Medidor {
  let raf = 0
  let ultimo = 0
  let n = 0
  let suma = 0
  let lentas = 0
  let ignorarHasta = performance.now() + ARRANQUE
  const vaciar = () => {
    n = 0
    suma = 0
  }
  const cierra = (fps: number) => {
    anotar({ fps: Math.round(fps) })
    if (prefs().fondo !== 'auto') {
      lentas = 0
      return
    }
    lentas = fps < FONDO.lentoBajo ? lentas + 1 : 0
    if (lentas >= SEGUIDAS && ahorro() < 4) {
      lentas = 0
      setAhorro((ahorro() + 1) as Ahorro)
      // Se deja asentar el paso (se repinta, el vidrio vuelve a fotografiar) antes de medir su efecto.
      ignorarHasta = performance.now() + ENFRIAR
      vaciar()
    }
  }
  const paso = (t: number) => {
    raf = requestAnimationFrame(paso)
    if (ultimo && t >= ignorarHasta) {
      n++
      suma += t - ultimo
      if (suma >= VENTANA) {
        const fps = (n * 1000) / suma
        vaciar()
        cierra(fps)
      }
    } else vaciar()
    ultimo = t
  }
  const visible = () => {
    cancelAnimationFrame(raf)
    raf = 0
    ultimo = 0
    vaciar()
    lentas = 0
    if (document.visibilityState === 'visible') {
      ignorarHasta = Math.max(ignorarHasta, performance.now() + 1500)
      raf = requestAnimationFrame(paso)
    }
  }
  document.addEventListener('visibilitychange', visible)
  if (document.visibilityState === 'visible') raf = requestAnimationFrame(paso)
  return {
    parar() {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', visible)
    },
    calmar(ms) {
      ignorarHasta = Math.max(ignorarHasta, performance.now() + ms)
      lentas = 0
      vaciar()
    },
  }
}

export function Fondo() {
  const { tema, movimiento, paleta, fondo: pedido, fondoIntensidad, fondoSaturacion } = usePrefs()
  // Lo que de verdad se pinta: con el ahorro del modo Auto aplicado.
  const { fondo: real } = useEfectivo()
  const nivel = useAhorro()
  const pantalla = usePaletaPantalla()
  const ruta = useRuta()
  const id = paleta ?? pantalla
  const colores = PALETAS[id][tema]
  const ajustados = useMemo(() => ajustarColores(colores, { intensidad: fondoIntensidad, saturacion: fondoSaturacion }), [colores, fondoIntensidad, fondoSaturacion])
  const lienzo = useRef<HTMLCanvasElement>(null)
  const malla = useRef<Malla | null>(null)
  const medidor = useRef<Medidor | null>(null)
  const clavePrevia = useRef(`${id}-${tema}`)
  const [sinGl, setSinGl] = useState(false)
  const auto = pedido === 'auto'
  const modo = real === 'css' || sinGl ? 'css' : 'webgl'

  useEffect(() => {
    medidor.current = crearMedidor()
    return () => {
      medidor.current?.parar()
      medidor.current = null
    }
  }, [])
  // Cambiar de pantalla o de tema mueve mucho a la vez (fundido, repintado, vidrio): esos segundos no cuentan.
  useEffect(() => {
    medidor.current?.calmar(2500)
  }, [ruta, tema])

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-paleta', id)
  }, [id])
  // La misma malla, en CSS, como fondo fijo de <body> (ver .a-fondo en app.css): nadie la ve, la tapa el fondo
  // de verdad, pero es lo que el vidrio del kit refracta en su foto de la página, debajo de las tarjetas.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--a-malla', mallaCss(ajustados))
  }, [ajustados])
  useLayoutEffect(() => {
    // `auto`: llegó aquí por lenta, se queda quieta. `elegido`: lo pidió el visitante, deriva despacio.
    if (modo === 'css') document.documentElement.setAttribute('data-ligero', auto ? 'auto' : 'elegido')
    else document.documentElement.removeAttribute('data-ligero')
    anotar({ modo, nivel })
  }, [modo, nivel, auto])

  useEffect(() => {
    const c = lienzo.current
    if (modo !== 'webgl' || !c) return
    const m = crearMalla(c)
    if (!m) {
      // Sin WebGL: el fondo CSS toma su lugar (y en Auto cuenta como el último nivel de ahorro).
      setSinGl(true)
      if (prefs().fondo === 'auto') setAhorro(4)
      return
    }
    malla.current = m
    m.medir()
    m.ritmo(MOVIMIENTOS[movimiento].respira)
    m.pintar(ajustados)
    if (primera && movimiento !== 'calma') m.revelar(TIEMPOS.revelar)
    primera = false
    const ro = new ResizeObserver(() => m.medir())
    ro.observe(c)
    return () => {
      ro.disconnect()
      m.destruir()
      malla.current = null
    }
    // Sólo al cambiar de modo: los colores y el ritmo llegan por los efectos de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo])

  // Paleta o tema nuevos: se funden. Un deslizador (intensidad, saturación): al momento, cuadro a cuadro, sin sacudir las manchas.
  useEffect(() => {
    const clave = `${id}-${tema}`
    const cambio = clave !== clavePrevia.current
    clavePrevia.current = clave
    malla.current?.pintar(ajustados, cambio && movimiento !== 'calma' ? TIEMPOS.fundir : 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ajustados])
  useEffect(() => {
    malla.current?.ritmo(MOVIMIENTOS[movimiento].respira)
  }, [movimiento])

  return (
    <div
      aria-hidden
      className="a-fondo"
      // Fuera de las fotos de la página del kit: lo fijo se pinta al final, encima de las tarjetas (ver app.css).
      data-glass-skip=""
      // Los colores de los bordes: lo que asoma por arriba y por abajo si el navegador rebota (los de las esquinas de la malla).
      style={
        {
          '--a-borde-arriba': `color-mix(in srgb, ${ajustados.malla[0]}, ${ajustados.malla[1]})`,
          '--a-borde-abajo': `color-mix(in srgb, ${ajustados.malla[3]}, ${ajustados.malla[2]})`,
        } as CSSProperties
      }
    >
      <div className="a-fondo-borde" data-lado="arriba" data-glass-skip="" />
      <div className="a-fondo-borde" data-lado="abajo" data-glass-skip="" />
      {modo === 'webgl' ? <canvas ref={lienzo} className="a-fondo-lienzo" /> : <FondoCss clave={`${id}-${tema}`} fondo={mallaCss(ajustados)} />}
      <div className="a-fondo-grano" data-glass-skip="" />
    </div>
  )
}

/** La versión ligera: la capa nueva se funde sobre la anterior y luego la anterior se quita. */
function FondoCss({ clave, fondo }: { clave: string; fondo: string }) {
  const [capas, setCapas] = useState([{ clave, fondo }])
  useEffect(() => {
    // Misma paleta y tema (un deslizador): se cambia el degradado en su sitio, sin fundido. Si no, capa nueva que se funde.
    setCapas((c) => (c[c.length - 1].clave === clave ? (c[c.length - 1].fondo === fondo ? c : [...c.slice(0, -1), { clave, fondo }]) : [...c.slice(-1), { clave, fondo }]))
  }, [clave, fondo])
  return (
    <>
      {capas.map((c, i) => (
        <div
          key={c.clave}
          className="a-fondo-css"
          style={{ background: c.fondo }}
          onAnimationEnd={i === capas.length - 1 && capas.length > 1 ? () => setCapas((todas) => todas.slice(-1)) : undefined}
        />
      ))}
    </>
  )
}
