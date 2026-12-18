import { PanelLeftCloseIcon, PanelLeftOpenIcon } from '@hugeicons/core-free-icons'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'

import { GlassLayer, GlassLens } from '@/components/liquid-glass'
import { getGlassEngine } from '@/components/liquid-glass/engine'
import { esNueva, faseDeComanda } from '~/data/cocina'
import { NEGOCIO } from '~/data/restaurante'
import { useFondoMedida } from '~/fondo/fondo'
import { cx, Ico, vars } from '~/ui/base'
import { LogoMorphiq } from '~/ui/logo'

import { esMia } from './cocina-avisa'
import { BotonTema, Engrane, Quien } from './herramientas'
import { conUnaSolaParada, plegarLateral, useNav } from './nav'
import { BotonPantallaCompleta } from './pantalla-completa'
import { usePersona } from './persona'
import { useAnimacion, useEfectivo, usePrefs } from './prefs'
import { Enlace, useRumbo } from './router'
import { CASA, GRUPOS_RUTA, ORDEN_RUTAS, puede, RUTAS, type RutaId } from './routes'
import { useSesion } from './sesion'

// LA NAVEGACIÓN DEL POS: una sola, en dos formas del mismo vidrio (site/nav.ts decide cuál).
//
// · Abajo: la cápsula de vidrio líquido del kit que flota sobre el gradiente, una parada por pantalla.
// · De lado: la misma cápsula, girada. Arriba la marca, en medio las paradas agrupadas (servicio · caja ·
//   administración, separadas con aire y no con rayas), abajo quién entró, el tema y el engrane. Se pliega a
//   íconos y se abre con nombres.
//
// Las paradas son los mismos enlaces en las dos formas: al cambiar de una a otra cada una viaja a su sitio nuevo
// (transición de vista, partes/nav.css). La marca de la parada elegida es la lente líquida del kit, que en la
// barra lateral viaja en vertical; sin la animación, en «calma» o sin WebGL2 es la píldora de tinta de siempre.
// Cada quien ve sólo las pantallas de su rol. Lo pendiente (mesas que llaman, comida lista en el pase, comandas
// nuevas en cocina) se dice con una cifra dentro de la parada, en un pozo del mismo material: nunca con un punto
// de luz.

const PARADAS = ORDEN_RUTAS.map((id) => ({ id, nombre: RUTAS[id].corto, icono: RUTAS[id].icono, grupo: RUTAS[id].grupo }))

type Pendiente = { n: number; dice: string; tono?: 'alerta' }

const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/**
 * Lo que espera a alguien en cada pantalla. En Mesas: las que llaman y, de las comandas que sigue quien entró, las
 * que ya están en el pase o no llegaron. En Cocina: las comandas nuevas que nadie ha empezado.
 */
function usePendientes(): Partial<Record<RutaId, Pendiente>> {
  const { mesas, cocina } = useSesion()
  const persona = usePersona()
  return useMemo(() => {
    const llaman = mesas.filter((m) => m.estado === 'llamando').length
    const mias = cocina.filter((c) => !c.servida && esMia(c))
    const listas = mias.filter((c) => faseDeComanda(c) === 'listo').length
    const sinLlegar = mias.filter((c) => faseDeComanda(c) === 'fallo').length
    const nuevas = cocina.filter(esNueva).length
    const dice = [llaman && cuantos(llaman, 'mesa llama', 'mesas llaman'), listas && cuantos(listas, 'comanda lista para servir', 'comandas listas para servir'), sinLlegar && cuantos(sinLlegar, 'comanda no llegó a cocina', 'comandas no llegaron a cocina')].filter(Boolean).join(', ')
    return {
      mesas: { n: llaman + listas + sinLlegar, dice, tono: llaman + sinLlegar > 0 ? 'alerta' : undefined },
      cocina: { n: nuevas, dice: cuantos(nuevas, 'comanda nueva sin empezar', 'comandas nuevas sin empezar') },
    }
    // `persona`: de quién son las comandas que se cuentan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesas, cocina, persona])
}

export function Navegacion() {
  const rumbo = useRumbo()
  const { forma, plegada } = useNav()
  const lateral = forma === 'lateral'
  // Los valores efectivos: ya traen el ahorro del modo Auto (nivel 3: barra de cristal; nivel 4: fondo CSS).
  const { fondo, barra } = useEfectivo()
  const { cabecera } = usePrefs()
  const { modo } = useFondoMedida()
  const [motor] = useState(() => !!getGlassEngine())
  // Con la versión ligera no se gasta en vidrio: se queda en cristal lechoso.
  const vidrio = barra !== 'cristal' && modo === 'webgl' && fondo !== 'css'
  // El indicador líquido: encendido, sin «calma», y no en el nivel de ahorro que pone la barra en cristal.
  const conLente = useAnimacion('indicador') && barra !== 'cristal' && motor
  const persona = usePersona()
  const pendientes = usePendientes()

  // Cada quien ve las pantallas de su rol, en el orden del turno y por grupo (routes.ts).
  const grupos = useMemo(() => {
    const mias = persona ? PARADAS.filter((p) => puede(persona.rol, p.id)) : PARADAS
    return GRUPOS_RUTA.map((g) => ({ ...g, paradas: mias.filter((p) => p.grupo === g.id) })).filter((g) => g.paradas.length > 0)
  }, [persona])
  const cuantas = grupos.reduce((n, g) => n + g.paradas.length, 0)
  useLayoutEffect(() => conUnaSolaParada(cuantas <= 1), [cuantas])

  // La marca de CSS: una píldora que viaja hasta la parada elegida, a lo ancho (abajo) o a lo alto (de lado).
  const pista = useRef<HTMLDivElement>(null)
  const nodos = useRef(new Map<RutaId, HTMLElement>())
  const [marca, setMarca] = useState<{ x: number; y: number; w: number; h: number; lista: boolean }>({ x: 0, y: 0, w: 0, h: 0, lista: false })
  useLayoutEffect(() => {
    if (conLente) return
    const caja = pista.current
    const medir = () => {
      const el = nodos.current.get(rumbo)
      if (!el || !caja) return setMarca((m) => (m.w ? { ...m, w: 0 } : m))
      const a = caja.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      setMarca((m) => ({ x: b.left - a.left + caja.scrollLeft, y: b.top - a.top + caja.scrollTop, w: b.width, h: b.height, lista: m.w > 0 }))
    }
    medir()
    // La marca aparece en su sitio; sólo los cambios siguientes viajan.
    const id = requestAnimationFrame(() => setMarca((m) => ({ ...m, lista: true })))
    const ro = caja ? new ResizeObserver(medir) : null
    if (caja) ro!.observe(caja)
    return () => {
      cancelAnimationFrame(id)
      ro?.disconnect()
    }
  }, [rumbo, cuantas, conLente, forma, plegada])

  return (
    // Fuera de la foto de página del kit (`data-glass-skip`): la foto pinta lo fijo al final, encima de todo, así que
    // el vidrio de un menú dentro de una hoja abierta mostraba los íconos de esta barra, que en pantalla quedan debajo.
    <nav aria-label="Pantallas de Morphiq POS" className={cx('a-nav', lateral ? 'a-barra-lateral' : 'a-barra-flotante')} data-nav="" data-forma={forma} data-muchas={cuantas > 5 ? '' : undefined} data-glass-skip="">
      {/* El vidrio: una placa detrás de todo. Antes de que el kit dibuje, y sin WebGL2, es el cristal lechoso del POS. */}
      <div aria-hidden className="a-nav-vidrio a-flotante" data-glass-host="" data-vidrio={vidrio ? '' : undefined}>
        {vidrio && <GlassLayer material="clear" live={barra === 'vivo'} blur={7} tint={0.22} swell={false} pull={false} />}
      </div>

      {lateral && (
        <div className="a-nav-cabeza">
          <Enlace a={persona ? CASA[persona.rol] : ''} data-puerta-pieza="logo" aria-label="Morphiq POS, tu pantalla de inicio" className="a-nav-logo">
            <LogoMorphiq variante={plegada ? 'icon' : 'word'} alto={plegada ? 32 : 28} sigla={plegada} />
          </Enlace>
          {!plegada && (
            <span className="a-etiqueta a-nav-lugar" data-viaja="lugar" translate="no">
              {NEGOCIO.sucursal}
            </span>
          )}
          <button type="button" className="a-redondo a-nav-pliega" aria-label={plegada ? 'Abrir la barra con nombres' : 'Plegar la barra a íconos'} aria-expanded={!plegada} onClick={() => plegarLateral(!plegada)}>
            <Ico icon={plegada ? PanelLeftOpenIcon : PanelLeftCloseIcon} size={18} />
          </button>
        </div>
      )}

      <div ref={pista} className="a-nav-pista" data-glass-host="">
        {conLente ? (
          <GlassLens key={forma} value={rumbo} orientation={lateral ? 'vertical' : 'horizontal'} />
        ) : (
          <span aria-hidden data-puerta-pieza="marca" className="a-barra-marca" style={{ transform: `translate(${marca.x}px, ${marca.y}px)`, width: marca.w, height: marca.h, opacity: marca.w ? undefined : 0, transition: marca.lista ? undefined : 'none' }} />
        )}
        {grupos.map((g) => (
          <div key={g.id} className="a-nav-grupo" role="group" aria-label={g.nombre}>
            {lateral && !plegada && (
              <p aria-hidden className="a-etiqueta a-nav-rotulo">
                {g.nombre}
              </p>
            )}
            {g.paradas.map((p) => {
              const aqui = p.id === rumbo
              const hay = pendientes[p.id]
              const cuenta = hay && hay.n > 0 ? hay : null
              return (
                <Enlace
                  key={p.id}
                  a={p.id}
                  ref={(el: HTMLElement | null) => {
                    if (el) nodos.current.set(p.id, el)
                    else nodos.current.delete(p.id)
                  }}
                  className="a-nav-parada"
                  data-aqui={aqui ? '' : undefined}
                  data-lente={conLente ? '' : undefined}
                  style={vars({ '--a-vt': `parada-${p.id || 'inicio'}` })}
                  aria-label={cuenta ? `${p.nombre}, ${cuenta.dice}` : p.nombre}
                  title={lateral && plegada ? p.nombre : undefined}
                >
                  {conLente && aqui && <span aria-hidden data-glass-highlight="" data-puerta-pieza="marca" className="a-barra-lente a-nav-luz" />}
                  <span className="a-nav-cuerpo">
                    <Ico icon={p.icono} size={19} />
                    <span className="a-nav-nombre">{p.nombre}</span>
                    {cuenta && (
                      <span aria-hidden className="a-nav-cuenta" data-tono={cuenta.tono}>
                        {/* La cifra nueva entra desde abajo y el pozo se enciende un instante (la llave la vuelve a montar). */}
                        <span key={cuenta.n}>{cuenta.n}</span>
                      </span>
                    )}
                  </span>
                </Enlace>
              )
            })}
          </div>
        ))}
      </div>

      {lateral && (
        <div className="a-nav-pie">
          <Quien deLado />
          <div className="a-nav-utiles">
            <BotonTema />
            {cabecera !== 'menu' && <BotonPantallaCompleta />}
            <Engrane deLado />
          </div>
        </div>
      )}
    </nav>
  )
}
