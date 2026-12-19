import { useEffect, useRef, useState } from 'react'

import { GUIAS, type GuiaPantalla, type PasoGuia } from '~/data/guias'
import { guiaVista, useGuias } from '~/site/guias'
import { formaNav } from '~/site/nav'
import { panelAbierto } from '~/site/panel/estado'
import { usePuerta } from '~/site/persona'
import { seMueve, usePrefs } from '~/site/prefs'
import { useRuta } from '~/site/router'
import type { RutaId } from '~/site/routes'

import { Boton } from './controles'

// La guía de primera vez (ronda 5): la primera vez que alguien llega a una pantalla, una tarjeta de cristal dice en
// dos o tres pasos qué se hace ahí, con un halo sobre la pieza de la que habla. No tapa ni bloquea: se puede seguir
// trabajando, saltarla, o volver a verla desde el panel (Ayuda). Entre pasos, la tarjeta y el halo VIAJAN de una
// pieza a la otra: es una sola cosa que se mueve, no burbujas que aparecen y desaparecen.

/** Aire entre la pieza y su halo, y entre el halo y la tarjeta. */
const HOLGURA = 10
const HUECO = 12
const MARGEN = 12
/** Lo que ocupa la cápsula flotante de abajo (y la píldora que flota sobre ella). */
const SOBRE_LA_BARRA = 108
/** Lo que tarda el viaje (CSS: .a-guia). Mientras dura, un blanco que se mueve se sigue con la misma animación. */
const VIAJE = 520

/** La pieza que señala el paso: el primer selector que tenga algo a la vista. */
function blanco(paso: PasoGuia): HTMLElement | null {
  for (const sel of paso.ancla)
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) return el
    }
  return null
}

/** Lo que se desplaza para traer una pieza a la vista: su caja con barra propia o, si no hay, la página. */
function desplazador(el: HTMLElement): HTMLElement {
  for (let x = el.parentElement; x; x = x.parentElement) {
    const o = getComputedStyle(x).overflowY
    if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight + 1) return x
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement
}

function Abierta({ guia, paso, alPaso, alCerrar, enfoca }: { guia: GuiaPantalla; paso: number; alPaso: (n: number) => void; alCerrar: () => void; enfoca?: boolean }) {
  const capa = useRef<HTMLDivElement>(null)
  const caja = useRef<HTMLElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  // La primera vez se pone en su sitio sin viajar (aparece ahí); después, cada paso viaja desde el anterior.
  const puesta = useRef(false)
  const p = guia.pasos[paso]
  const ultimo = paso === guia.pasos.length - 1
  // Pedida desde «Ayuda», el foco entra a la tarjeta (quien la pidió con teclado sigue ahí); la de primera vez no
  // roba el foco: se anuncia y espera.
  useEffect(() => {
    if (enfoca) caja.current?.focus({ preventScroll: true })
  }, [enfoca])

  useEffect(() => {
    const raiz = capa.current
    const c = caja.current
    const h = halo.current
    if (!raiz || !c || !h) return
    let cuadro = 0
    let leida = ''
    let aplicada = ''
    let quietos = 0
    let viajando = true
    let animaHasta = 0

    // Si la pieza y la tarjeta no caben juntas a la vista, la página se acomoda: una pieza que cabe queda con la
    // tarjeta debajo; una más alta que la pantalla empieza justo bajo la tarjeta. El halo no persigue la página:
    // reaparece al llegar.
    const primero = blanco(p)
    if (primero) {
      const r = primero.getBoundingClientRect()
      const ch = c.offsetHeight
      const abajo = formaNav() === 'abajo' ? SOBRE_LA_BARRA : MARGEN
      const util = window.innerHeight - abajo - MARGEN
      const juntos = r.height + HOLGURA * 2 + HUECO + ch
      const cabeDebajo = r.top - HOLGURA >= MARGEN && r.bottom + HOLGURA + HUECO + ch <= window.innerHeight - abajo
      const cabeEncima = r.top - HOLGURA - HUECO - ch >= MARGEN && r.bottom + HOLGURA <= window.innerHeight - abajo
      if (!cabeDebajo && !cabeEncima) {
        const meta = juntos <= util ? MARGEN + HOLGURA + (util - juntos) / 2 : MARGEN + ch + HUECO + HOLGURA + 4
        const mueve = Math.round(r.top - meta)
        const caja = desplazador(primero)
        const queda = mueve > 0 ? caja.scrollHeight - caja.clientHeight - caja.scrollTop : caja.scrollTop
        if (Math.abs(mueve) > 16 && queda > 1) {
          caja.scrollBy({ top: mueve, behavior: seMueve() ? 'smooth' : 'auto' })
          h.dataset.oculto = ''
        }
      }
    }

    const coloca = (el: HTMLElement | null, r: DOMRect | undefined, anima: boolean) => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const cw = c.offsetWidth
      const ch = c.offsetHeight
      const abajo = formaNav() === 'abajo' ? SOBRE_LA_BARRA : MARGEN
      raiz.toggleAttribute('data-quieta', !(anima && puesta.current && seMueve()))
      let x = (vw - cw) / 2
      let y = vh - abajo - ch
      if (el && r) {
        // El halo, recortado a la ventana (una pieza más alta que la pantalla no saca el halo de ella).
        const l = Math.max(r.left - HOLGURA, 4)
        const t = Math.max(r.top - HOLGURA, 4)
        const d = Math.min(r.right + HOLGURA, vw - 4)
        const b = Math.min(r.bottom + HOLGURA, vh - 4)
        h.style.transform = `translate3d(${l}px, ${t}px, 0)`
        h.style.width = `${Math.max(0, d - l)}px`
        h.style.height = `${Math.max(0, b - t)}px`
        h.style.borderRadius = `${Math.min(40, (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14) + HOLGURA)}px`
        delete h.dataset.oculto
        // La tarjeta: debajo de la pieza; si no cabe, encima; si tampoco, dentro de ella.
        const debajo = b + HUECO
        const encima = t - HUECO - ch
        // Una pieza más alta que media pantalla lleva la tarjeta arriba, con la pieza siguiendo debajo.
        y = debajo + ch <= vh - abajo ? debajo : encima >= MARGEN ? encima : r.height > vh * 0.5 ? MARGEN : Math.max(MARGEN, Math.min(b, vh - abajo) - ch - HUECO)
        x = r.width > cw ? r.left : r.left + r.width / 2 - cw / 2
      } else h.dataset.oculto = ''
      x = Math.round(Math.min(Math.max(x, MARGEN), vw - cw - MARGEN))
      c.style.transform = `translate3d(${x}px, ${Math.round(y)}px, 0)`
      if (!puesta.current) {
        puesta.current = true
        // Un cuadro ya en su sitio y entonces aparece: llega donde va, no desde la esquina.
        requestAnimationFrame(() => raiz.setAttribute('data-lista', ''))
      }
    }

    const tic = () => {
      cuadro = requestAnimationFrame(tic)
      // Con una hoja encima, la guía espera detrás sin estorbar.
      raiz.toggleAttribute('data-tapada', !!document.querySelector('dialog[open]'))
      const el = blanco(p)
      const r = el?.getBoundingClientRect()
      const clave = `${r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : 'sin'}|${window.innerWidth}x${window.innerHeight}|${c.offsetHeight}`
      if (clave !== leida) {
        leida = clave
        quietos = 0
      } else quietos++
      if (viajando) {
        // Espera a que la pieza se quede quieta (la página puede venir desplazándose) y entonces viaja.
        if (quietos < 3) return
        viajando = false
        animaHasta = performance.now() + VIAJE + 60
        aplicada = clave
        return coloca(el, r, true)
      }
      if (clave === aplicada) return
      aplicada = clave
      coloca(el, r, performance.now() < animaHasta)
    }
    cuadro = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(cuadro)
  }, [p])

  // Se va fundiéndose (no de golpe) y entonces se quita.
  const yendose = useRef(false)
  const cerrar = () => {
    if (yendose.current) return
    yendose.current = true
    // El foco no se queda en un botón que va a desaparecer: pasa al contenido de la pantalla.
    if (capa.current?.contains(document.activeElement)) document.getElementById('contenido')?.focus({ preventScroll: true })
    if (!seMueve() || !capa.current) return alCerrar()
    capa.current.setAttribute('data-sale', '')
    window.setTimeout(alCerrar, 180)
  }
  // Esc la salta, salvo que haya una hoja abierta (el Esc es de ella).
  const alEsc = useRef(cerrar)
  alEsc.current = cerrar
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      // El Esc es de uno solo: primero la hoja, luego el panel, luego la guía; quien lo atiende lo marca.
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]') || panelAbierto()) return
      e.preventDefault()
      alEsc.current()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])

  return (
    <div ref={capa} className="a-guia-capa">
      <div ref={halo} className="a-guia-halo" data-late={paso % 2} data-oculto="" aria-hidden />
      <section ref={caja} className="a-guia" tabIndex={-1} aria-label={`Guía de ${guia.nombre}`}>
        <div className="a-guia-caja a-flotante">
          <div className="flex items-center justify-between gap-3">
            <p className="a-etiqueta">
              Primera vez en {guia.nombre} · <span className="tabular-nums">{paso + 1} de {guia.pasos.length}</span>
            </p>
            <Boton tono="fantasma" talla="chico" className="-my-1.5 -mr-2" onClick={cerrar}>
              Saltar
            </Boton>
          </div>
          <div aria-live="polite">
            <div key={paso} className="a-cambia mt-2">
              <h2 className="text-[1.0625rem] leading-snug font-medium tracking-[-0.01em] text-balance">{p.titulo}</h2>
              <p className="mt-1 text-[0.875rem] leading-relaxed text-suave text-pretty">{p.texto}</p>
            </div>
          </div>
          <div className="mt-3.5 flex items-center justify-between gap-3">
            <span className="a-guia-pasos" aria-hidden>
              {guia.pasos.map((x, i) => (
                <i key={x.titulo} data-ya={i <= paso ? '' : undefined} />
              ))}
            </span>
            <span className="flex items-center gap-1.5">
              {/* En el primer paso se apaga, no se quita: los botones no saltan de lugar ni se pierde el foco. */}
              <Boton tono="fantasma" talla="chico" aria-disabled={paso === 0 || undefined} onClick={() => paso > 0 && alPaso(paso - 1)}>
                Atrás
              </Boton>
              <Boton tono="primario" talla="chico" onClick={ultimo ? cerrar : () => alPaso(paso + 1)}>
                {ultimo ? 'Entendido' : 'Siguiente'}
              </Boton>
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}

/** Va una vez en el marco: decide si a esta pantalla le toca su guía, y la muestra. */
export function Guia() {
  const ruta = useRuta()
  const { fase } = usePuerta()
  const { guias } = usePrefs()
  const g = useGuias()
  const guia = GUIAS[ruta]
  const pedida = g.pedida === ruta
  const toca = !!guia && fase === 'dentro' && (pedida || (guias && !g.vistas.has(ruta)))
  const [paso, setPaso] = useState<number | null>(null)
  // La pantalla cuya guía está a la vista: si se deja la pantalla con ella abierta, ya cuenta como vista.
  const mostrada = useRef<RutaId | null>(null)

  useEffect(() => {
    if (!toca) return
    // Sale un momento después de llegar (la pantalla termina de entrar), y nunca encima de una hoja o del panel.
    let t = window.setTimeout(
      function sale() {
        if (document.querySelector('dialog[open], .a-panel[data-visible]')) return void (t = window.setTimeout(sale, 600))
        mostrada.current = ruta
        setPaso(0)
      },
      pedida ? 320 : 1500,
    )
    return () => {
      window.clearTimeout(t)
      setPaso(null)
      if (mostrada.current === ruta) {
        mostrada.current = null
        guiaVista(ruta)
      }
    }
  }, [toca, ruta, pedida])

  if (!guia || paso === null) return null
  return <Abierta guia={guia} paso={paso} alPaso={setPaso} alCerrar={() => guiaVista(ruta)} enfoca={pedida} />
}
