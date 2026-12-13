import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { GlassLayer } from '@/components/liquid-glass'
import { cx, Ico, useVidrioDespierto, type IconoDe } from '~/ui/base'

import { useFondoMedida } from '~/fondo/fondo'

import { useEfectivo } from './prefs'
import { Enlace, useRumbo } from './router'
import { RUTAS, type RutaId } from './routes'

// La barra flotante: una cápsula de vidrio líquido del kit (experimento 002) suspendida abajo, sobre el
// gradiente. Con `live`, el vidrio mira la página en cada cuadro: refracta la malla que respira y las
// tarjetas que pasan por debajo al desplazarse. La marca oscura viaja con resorte hasta la pantalla elegida.
// Antes de que el vidrio dibuje, y sin WebGL2, la cápsula es cristal lechoso de Aura (su aspecto CSS).
// El vidrio se enciende cuando la pantalla ya se armó, para no retrasar la primera pintura.

export type Parada<T extends string> = { id: T; nombre: string; icono: IconoDe }

export function Capsula<T extends string>({
  paradas,
  actual,
  vivo = true,
  vidrio = true,
  pinta,
  className,
}: {
  paradas: readonly Parada<T>[]
  actual: T
  /** El vidrio vuelve a mirar la página en cada cuadro. */
  vivo?: boolean
  /** `false`: sólo el cristal lechoso de CSS, sin vidrio del kit. */
  vidrio?: boolean
  /** Cómo se pinta cada parada: un enlace o un botón, con estas clases y este contenido. */
  pinta: (p: Parada<T>, clases: string, contenido: ReactNode, guarda: (el: HTMLElement | null) => void) => ReactNode
  className?: string
}) {
  const despierto = useVidrioDespierto()
  // Con muchas paradas, en el teléfono van todas en icono y más juntas; en tableta sólo la elegida lleva nombre.
  const muchas = paradas.length > 6
  const nodos = useRef(new Map<T, HTMLElement>())
  const [marca, setMarca] = useState<{ x: number; w: number; lista: boolean }>({ x: 0, w: 0, lista: false })

  useLayoutEffect(() => {
    const medir = () => {
      const el = nodos.current.get(actual)
      if (el) setMarca((m) => ({ x: el.offsetLeft, w: el.offsetWidth, lista: m.w > 0 }))
    }
    medir()
    // La marca aparece en su sitio; sólo los cambios siguientes viajan.
    const id = requestAnimationFrame(() => setMarca((m) => ({ ...m, lista: true })))
    const el = nodos.current.get(actual)?.parentElement
    const ro = el ? new ResizeObserver(medir) : null
    if (el) ro!.observe(el)
    return () => {
      cancelAnimationFrame(id)
      ro?.disconnect()
    }
  }, [actual, paradas.length])

  return (
    <div data-glass-host="" data-vidrio={vidrio ? '' : undefined} className={cx('a-flotante relative inline-flex items-center gap-0.5 rounded-full p-1.5', muchas && 'max-sm:gap-0 max-sm:p-1', className)}>
      {vidrio && despierto && <GlassLayer material="clear" live={vivo} blur={7} tint={0.22} swell={false} pull={false} />}
      <span aria-hidden className="a-barra-marca" style={{ transform: `translateX(${marca.x}px)`, width: marca.w, transition: marca.lista ? undefined : 'none' }} />
      {paradas.map((p) => {
        const aqui = p.id === actual
        return pinta(
          p,
          cx(
            'relative z-10 flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3.5 text-[0.875rem] font-medium whitespace-nowrap outline-offset-2 transition-colors duration-300 select-none sm:px-4',
            muchas && 'max-sm:min-w-10 max-sm:px-0',
            aqui ? 'text-papel' : 'text-tinta',
          ),
          <>
            <Ico icon={p.icono} size={19} />
            <span className={cx(muchas ? (aqui ? 'max-sm:sr-only' : 'max-lg:sr-only') : !aqui && 'max-sm:sr-only')}>{p.nombre}</span>
          </>,
          (el) => {
            if (el) nodos.current.set(p.id, el)
            else nodos.current.delete(p.id)
          },
        )
      })}
    </div>
  )
}

const PARADAS = (Object.keys(RUTAS) as RutaId[]).map((id) => ({ id, nombre: RUTAS[id].corto, icono: RUTAS[id].icono }))

/** La barra de Aura: fija abajo, con una parada por pantalla. */
export function BarraFlotante() {
  const rumbo = useRumbo()
  // Los valores efectivos: ya traen el ahorro del modo Auto (nivel 3: barra de cristal; nivel 4: fondo CSS).
  const { fondo, barra } = useEfectivo()
  const { modo } = useFondoMedida()
  return (
    <nav aria-label="Pantallas de Aura" className="a-barra-flotante">
      <Capsula
        paradas={PARADAS}
        actual={rumbo}
        // Con la versión ligera no se gasta en vidrio: se queda en cristal lechoso.
        vidrio={barra !== 'cristal' && modo === 'webgl' && fondo !== 'css'}
        vivo={barra === 'vivo'}
        pinta={(p, clases, contenido, guarda) => (
          <Enlace key={p.id} a={p.id} ref={guarda} className={clases}>
            {contenido}
          </Enlace>
        )}
      />
    </nav>
  )
}
