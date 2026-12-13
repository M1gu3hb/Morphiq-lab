import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'

import { usePrefs } from '~/site/prefs'
import { usePaletaPantalla } from '~/site/router'
import { FONDO, MOVIMIENTOS, PALETAS, TIEMPOS } from '~/tokens'

import { crearMalla, mallaCss, type Malla } from './malla'

// El fondo de Aura: la malla de gradiente de la pantalla, viva detrás de todo.
// - WebGL (por defecto): un <canvas> de baja resolución que el vidrio del kit puede refractar.
// - CSS (versión ligera): los mismos colores como degradados radiales, quietos.
// La paleta sale de la pantalla (o de la fija que se elija) y del tema; al cambiar, se funde.
//
// Rendimiento (con el fondo en «auto»): la página mide sus cuadros por segundo. Si baja de
// FONDO.lentoBajo tres mediciones seguidas sube un nivel de ahorro, y si sigue lenta, otro:
//   0 · todo: malla WebGL y barra de vidrio vivo
//   1 · la barra deja de mirar la página en cada cuadro (vidrio quieto): es lo que más cuesta
//   2 · versión ligera: fondo CSS quieto y barra de cristal lechoso, sin WebGL

/** La primera pintura de la sesión se revela desde el papel; las siguientes ya no. */
let primera = true

// Lo que se midió: cuadros por segundo de la página y con qué se está pintando el fondo.
let medida: { fps: number | null; modo: 'webgl' | 'css'; nivel: 0 | 1 | 2 } = { fps: null, modo: 'webgl', nivel: 0 }
const oyentes = new Set<() => void>()
const anotar = (m: Partial<typeof medida>) => {
  medida = { ...medida, ...m }
  oyentes.forEach((o) => o())
}

/** Los cuadros por segundo reales de la página (se miden cada par de segundos), el modo del fondo y el nivel de ahorro. */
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

export function Fondo() {
  const { tema, movimiento, fondo, paleta } = usePrefs()
  const pantalla = usePaletaPantalla()
  const id = paleta ?? pantalla
  const colores = PALETAS[id][tema]
  const lienzo = useRef<HTMLCanvasElement>(null)
  const malla = useRef<Malla | null>(null)
  const lentas = useRef(0)
  const [nivel, setNivel] = useState<0 | 1 | 2>(0)
  const auto = fondo === 'auto'
  const modo = auto ? (nivel === 2 ? 'css' : 'webgl') : fondo

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-paleta', id)
  }, [id])
  useLayoutEffect(() => {
    // `auto`: llegó aquí por lenta, se queda quieta. `elegido`: lo pidió el visitante, deriva despacio.
    if (modo === 'css') document.documentElement.setAttribute('data-ligero', auto ? 'auto' : 'elegido')
    else document.documentElement.removeAttribute('data-ligero')
    anotar({ modo, nivel: auto ? nivel : 0 })
  }, [modo, nivel, auto])

  useEffect(() => {
    const c = lienzo.current
    if (modo !== 'webgl' || !c) return
    const m = crearMalla(c, (fps) => {
      anotar({ fps: Math.round(fps) })
      lentas.current = fps < FONDO.lentoBajo ? lentas.current + 1 : 0
      if (lentas.current >= 3) {
        lentas.current = 0
        setNivel((n) => (n < 2 ? ((n + 1) as 1 | 2) : n))
      }
    })
    if (!m) return setNivel(2)
    malla.current = m
    m.medir()
    m.ritmo(MOVIMIENTOS[movimiento].respira)
    m.pintar(PALETAS[id][tema])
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

  useEffect(() => {
    malla.current?.pintar(PALETAS[id][tema], movimiento === 'calma' ? 0 : TIEMPOS.fundir)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tema])
  useEffect(() => {
    malla.current?.ritmo(MOVIMIENTOS[movimiento].respira)
  }, [movimiento])

  return (
    <div
      aria-hidden
      className="a-fondo"
      // Los colores de los bordes: lo que asoma por arriba y por abajo si el navegador rebota (los de las esquinas de la malla).
      style={
        {
          '--a-borde-arriba': `color-mix(in srgb, ${colores.malla[0]}, ${colores.malla[1]})`,
          '--a-borde-abajo': `color-mix(in srgb, ${colores.malla[3]}, ${colores.malla[2]})`,
        } as CSSProperties
      }
    >
      <div className="a-fondo-borde" data-lado="arriba" data-glass-skip="" />
      <div className="a-fondo-borde" data-lado="abajo" data-glass-skip="" />
      {modo === 'webgl' ? <canvas ref={lienzo} className="a-fondo-lienzo" /> : <FondoCss clave={`${id}-${tema}`} fondo={mallaCss(colores)} />}
      <div className="a-fondo-grano" data-glass-skip="" />
    </div>
  )
}

/** La versión ligera: la capa nueva se funde sobre la anterior y luego la anterior se quita. */
function FondoCss({ clave, fondo }: { clave: string; fondo: string }) {
  const [capas, setCapas] = useState([{ clave, fondo }])
  useEffect(() => {
    setCapas((c) => (c[c.length - 1].clave === clave ? c : [...c.slice(-1), { clave, fondo }]))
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
