import { UserAdd01Icon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { createToaster, GlassToast, GlassToastAction, GlassToastDescription, GlassToastTitle, GlassToaster } from '@/components/liquid-glass/glass-toast'
import { Actividad } from '@/originals/crm/actividad'
import { Barra, Indicadores, Pestanas, type Pestana } from '@/originals/crm/cabecera'
import { Contactos } from '@/originals/crm/contactos'
import { nombreMes, siguienteEtapa, VENDEDORES, type Etapa, type VendedorId } from '@/originals/crm/data'
import { DialogoTrato } from '@/originals/crm/dialogo'
import { Guia } from '@/originals/crm/guia'
import { useCrm } from '@/originals/crm/state'
import { Tablero } from '@/originals/crm/tablero'
import { CRM_CSS, esperar, Ico, libre, sinMenu, useConVidrio } from '@/originals/crm/ui'
import { fly, pulse, turn, warmFly, warmPulse, warmTurn, type Tune } from '@/originals/fx'
import { column } from '@/site/chrome'
import type { RouteProps } from '@/site/routes'
import { cx } from '@/site/ui'

// CRM con pulso: el pipeline de ventas de Cenit Solar (sistemas solares para negocios, Monterrey).
// Lo frecuente reacciona en su lugar y con discreción: un trato que avanza manda una gota a su
// columna, el que se suelta late donde cae, el prospecto que llega late al entrar. La pantalla entera
// reacciona sólo en los momentos de peso: un trato ganado (giro de oro desde la tarjeta, con los
// indicadores subiendo detrás), la propuesta que sale (la página espera al correo y gira) y el trato
// que se pierde (se confirma manteniendo y gira en rojo, corto y discreto).
// Con movimiento reducido o sin WebGL2 todo pasa igual, sin movimiento: el resultado siempre se ve.

/**
 * El giro del trato perdido: rojo y claro, pero más corto y más quieto que el «no» del tono `error`
 * (la inclinación ya la hizo el mantener presionado): golpe suave, onda corta, pocas partículas y
 * una ola más baja (16 px de 21, color al 75 %).
 */
const PERDIDO: Tune = {
  gather: 280,
  strike: 1.3,
  snap: 260,
  ripple: 0.6,
  rippleRun: 560,
  wave: { particleCount: 10, amplitude: 16, swell: 10, strength: 0.7, rimStrength: 0.6 },
}

/** El giro de oro: la inclinación previa es breve (no hay nada que esperar: ya se ganó). */
const ORO: Tune = { gather: 520 }

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })

/** Si un elemento se ve ahora: dentro de la ventana y de la caja que lo desplaza (el tablero, la tira, su columna). */
function aLaVista(el: Element) {
  const r = el.getBoundingClientRect()
  if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false
  for (const caja of [el.closest('[data-tablero]'), el.closest('[data-tira]'), el.closest('ol')]) {
    if (!caja) continue
    const b = caja.getBoundingClientRect()
    if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1) return false
  }
  return true
}

const tarjetaDe = (id: string) => document.querySelector<HTMLElement>(`[data-trato="${CSS.escape(id)}"]`)

/**
 * Dónde aterriza la gota de una etapa: su contador en el encabezado de la columna o, si la columna no
 * se ve (pantallas angostas), en la tira de etapas (que se desliza al momento para mostrarlo).
 */
function blancoDe(etapa: Etapa): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-cuenta="${etapa}"]`)) if (aLaVista(el)) return el
  const chip = document.querySelector<HTMLElement>(`[data-tira] [data-cuenta="${etapa}"]`)
  const tira = chip?.closest<HTMLElement>('[data-tira]')
  const boton = chip?.closest('button')
  if (!chip || !tira || !boton || !chip.getClientRects().length) return null
  const b = boton.getBoundingClientRect()
  const t = tira.getBoundingClientRect()
  if (b.left < t.left || b.right > t.right) tira.scrollLeft += b.left < t.left ? b.left - t.left - 12 : b.right - t.right + 12
  return aLaVista(chip) ? chip : null
}

export default function CrmConPulso(_: RouteProps) {
  const crm = useCrm()
  const conVidrio = useConVidrio()
  const [pestana, setPestana] = useState<Pestana>('pipeline')
  const [responsable, setResponsable] = useState<VendedorId | null>(null)
  const [abierto, setAbierto] = useState(false)
  const [tratoId, setTratoId] = useState<string | null>(null)
  const [volando, setVolando] = useState<ReadonlySet<string>>(() => new Set())
  const [simulando, setSimulando] = useState(false)
  const [ahora, setAhora] = useState(() => Date.now())
  const [toaster] = useState(() => createToaster({ duration: 7000 }))
  const tablero = useRef<HTMLDivElement>(null)
  const ganadoRef = useRef<HTMLDivElement>(null)
  const listo = useRef({ gota: false, latido: false })

  // Los manejadores que corren después (al aterrizar una gota, al soltarse un giro, desde un aviso)
  // leen el CRM y la pestaña de ahora, no los del render en que se crearon.
  const vivo = useRef({ crm, pestana })
  vivo.current = { crm, pestana }

  // El reloj de la demo avanza al minuto (días en la etapa, acciones vencidas).
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  // Los avisos se van con la página.
  useEffect(() => () => void toaster.dismiss(), [toaster])

  // Al cerrar el diálogo el trato suele cambiar de columna y su tarjeta se vuelve a montar: si el foco
  // queda en el vacío, vuelve a la tarjeta del trato (con el teclado se sigue desde ahí).
  const abiertoAntes = useRef(false)
  useEffect(() => {
    const cerro = abiertoAntes.current && !abierto
    abiertoAntes.current = abierto
    if (!cerro || !tratoId) return
    const hasta = performance.now() + 10_000
    const reloj = window.setInterval(() => {
      if (performance.now() > hasta) return window.clearInterval(reloj)
      const activo = document.activeElement
      if (activo && activo !== document.body) return
      const boton = tarjetaDe(tratoId)?.querySelector<HTMLElement>('h4 button')
      if (!boton) return
      boton.focus({ preventScroll: true })
      window.clearInterval(reloj)
    }, 120)
    return () => window.clearInterval(reloj)
  }, [abierto, tratoId])

  const enTablero = useMemo(() => crm.tratos.filter((t) => !t.perdido && !t.llegando && (!responsable || t.vendedor === responsable)), [crm.tratos, responsable])
  const trato = tratoId ? (crm.porId.get(tratoId) ?? null) : null

  const marcarVuelo = (id: string, si: boolean) =>
    setVolando((v) => {
      const n = new Set(v)
      if (si) n.add(id)
      else n.delete(id)
      return n
    })

  // ── Abrir un trato ──
  const abrir = (id: string) => {
    const t = vivo.current.crm.porId.get(id)
    if (!t) return
    flushSync(() => {
      if (t.llegando) vivo.current.crm.entrar(id)
      if (t.nuevo) vivo.current.crm.visto(id)
      setTratoId(id)
      setAbierto(true)
    })
  }

  // ── Ganar: el giro de oro desde la tarjeta; los indicadores suben detrás de la ola ──
  const ganar = (id: string, desde: Element | null) => {
    if (!desde?.isConnected) return vivo.current.crm.mover(id, 'ganado')
    turn(desde, { tone: 'oro', tune: ORO, change: () => vivo.current.crm.mover(id, 'ganado') })
  }

  // ── Mover a otra etapa: una gota viaja del botón al contador de la columna destino, que late ──
  const mover = (id: string, destino: Etapa, desde: Element | null) => {
    const t = vivo.current.crm.porId.get(id)
    if (!t || t.etapa === destino || volando.has(id)) return
    if (destino === 'ganado') return ganar(id, desde)
    const blanco = blancoDe(destino)
    if (!desde?.isConnected || !blanco) return vivo.current.crm.mover(id, destino)
    flushSync(() => marcarVuelo(id, true))
    void fly(desde, blanco, {
      tone: 'marca',
      onLand: () => {
        vivo.current.crm.mover(id, destino)
        marcarVuelo(id, false)
      },
      // Un latido local en el contador: el resto de la página apenas se recoge.
      pulse: { strength: 0.55, span: 320 },
    })
  }

  const avanzar = (id: string, tarjeta: HTMLElement, boton: HTMLElement) => {
    const t = vivo.current.crm.porId.get(id)
    const destino = t && siguienteEtapa(t.etapa)
    if (destino) mover(id, destino, destino === 'ganado' ? tarjeta : boton)
  }

  // El puntero llega a «Avanzar»: prepara lo que viene mientras la página está quieta.
  const preparar = (tarjeta: HTMLElement, boton: HTMLElement, destino: Etapa) => {
    if (destino === 'ganado') return void warmTurn(tarjeta)
    if (!listo.current.gota) {
      listo.current.gota = true
      warmFly(boton)
    }
    if (!listo.current.latido) {
      const blanco = blancoDe(destino)
      if (blanco) {
        listo.current.latido = true
        warmPulse(blanco)
      }
    }
  }

  // ── Soltar una tarjeta arrastrada: queda donde cayó y late ahí; en Ganado, además, el giro de oro ──
  const soltar = (id: string, destino: Etapa) => {
    const c = vivo.current.crm
    const t = c.porId.get(id)
    if (!t || t.etapa === destino) return
    if (destino === 'ganado') {
      // Se queda en la columna sin contarse: el giro lo confirma y los indicadores suben con él.
      flushSync(() => c.mover(id, 'ganado', { contar: false }))
      const tarjeta = tarjetaDe(id)
      if (tarjeta) turn(tarjeta, { tone: 'oro', tune: ORO, change: () => vivo.current.crm.confirmarGanado(id) })
      else c.confirmarGanado(id)
      return
    }
    flushSync(() => c.mover(id, destino))
    const tarjeta = tarjetaDe(id)
    if (tarjeta) pulse(tarjeta, { strength: 0.6, span: 340 })
  }

  // ── «Mover a…» del diálogo: se cierra y la tarjeta se mueve con su efecto en el tablero ──
  const moverDesdeDialogo = async (id: string, destino: Etapa, ancla: HTMLElement | null) => {
    if (vivo.current.pestana !== 'pipeline' || !tarjetaDe(id)) {
      // Sin el tablero a la vista, lo demás cambia en su lugar y el diálogo se queda. Ganado gira en oro
      // desde el menú y el diálogo se cierra con el giro: la ola pasa sobre toda la página (el diálogo
      // incluido), y detrás de ella ya están los indicadores subiendo.
      if (destino === 'ganado' && ancla)
        return void turn(ancla, {
          tone: 'oro',
          tune: ORO,
          change: () => {
            vivo.current.crm.mover(id, 'ganado')
            setAbierto(false)
          },
        })
      return vivo.current.crm.mover(id, destino)
    }
    // Primero el menú vuelve a su botón (≈220 ms) y después el panel se hunde y se va (150 ms): así no
    // queda vidrio flotando sobre el tablero cuando sale la gota.
    await sinMenu()
    setAbierto(false)
    await esperar(190)
    const tarjeta = tarjetaDe(id)
    if (tarjeta && !aLaVista(tarjeta)) tarjeta.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    const boton = tarjeta?.querySelector<HTMLElement>('[data-sin-arrastre]') ?? tarjeta ?? null
    if (destino === 'ganado') ganar(id, tarjeta)
    else mover(id, destino, boton)
  }

  // ── Perder: se confirmó manteniendo presionado; un giro rojo, corto, y el trato sale del tablero ──
  const perder = (id: string, motivo: string, boton: HTMLElement) => {
    turn(boton, {
      tone: 'error',
      tune: PERDIDO,
      change: () => {
        vivo.current.crm.perder(id, motivo)
        setAbierto(false)
      },
    })
  }

  // ── Un prospecto llega: el aviso entra por la esquina (la página se inclina hacia él) y luego
  //    la tarjeta entra a Prospecto con un latido ──
  const prepararSimular = () => {
    if (listo.current.latido) return
    const columna = document.querySelector('[data-columna="prospecto"] [data-cuenta]') ?? document.querySelector('[data-tira] [data-cuenta="prospecto"]')
    if (columna && aLaVista(columna)) {
      listo.current.latido = true
      warmPulse(columna)
    }
  }
  const simular = async () => {
    if (simulando) return
    flushSync(() => setSimulando(true))
    const t = vivo.current.crm.llegar()
    toaster({
      title: `Nuevo prospecto: ${t.empresa}`,
      description: `${t.contacto.nombre}, ${t.contacto.puesto.toLowerCase()} · ${t.kwp} kWp · ${pesos.format(t.monto)} estimados. Lo atiende ${VENDEDORES[t.vendedor].nombre}.`,
      action: { label: 'Ver', onAction: () => abrir(t.id) },
    })
    try {
      // El aviso se lleva la página un momento: el latido espera a que la suelte.
      await esperar(160)
      await libre(2600)
      flushSync(() => vivo.current.crm.entrar(t.id))
      if (vivo.current.pestana !== 'pipeline') return
      const tarjeta = tarjetaDe(t.id)
      const lista = tarjeta?.closest('ol')
      if (lista && lista.scrollTop > 0) lista.scrollTop = 0
      if (tarjeta && aLaVista(tarjeta)) pulse(tarjeta, { strength: 0.9, span: 440 })
      else {
        const chip = blancoDe('prospecto')
        if (chip) pulse(chip, { strength: 0.7, span: 300 })
      }
    } finally {
      setSimulando(false)
    }
  }

  const reiniciar = () => {
    void toaster.dismiss()
    setAbierto(false)
    setVolando(new Set())
    setResponsable(null)
    listo.current.latido = false
    crm.reiniciar()
  }

  return (
    // Las gotas y los giros dibujan fuera del riel: se cortan en el borde de la ventana, no antes.
    <div className="overflow-x-clip">
      <div className={cx(column, 'flex flex-col lg:h-[calc(100dvh-4rem)] lg:min-h-[680px]')}>
        <style>{CRM_CSS}</style>
        <h1 className="sr-only">CRM con pulso · Cenit Solar</h1>

        {/* Las rayas entre secciones son el fondo asomando por un hueco de 1 px: color plano, como lo pinta la foto que se inclina. */}
        <div className="flex min-h-0 flex-1 flex-col gap-px bg-border">
          <Barra tratos={crm.tratos} onAbrir={abrir} onSimular={() => void simular()} onPrepararSimular={prepararSimular} simulando={simulando} />
          <Indicadores cifras={crm.cifras} mes={nombreMes(ahora)} ganadoRef={ganadoRef} />
          <Pestanas pestana={pestana} onPestana={setPestana} responsable={responsable} onResponsable={setResponsable} contactos={crm.tratos.filter((t) => !t.llegando).length} />
          <div className="flex min-h-[420px] flex-1 flex-col bg-background lg:min-h-0">
            {pestana === 'pipeline' ? (
              <Tablero tratos={enTablero} ahora={ahora} volando={volando} onAbrir={abrir} onAvanzar={avanzar} onSoltar={soltar} onPreparar={preparar} scrollRef={tablero} />
            ) : pestana === 'contactos' ? (
              <Contactos tratos={responsable ? crm.tratos.filter((t) => t.vendedor === responsable) : crm.tratos} onAbrir={abrir} />
            ) : (
              <Actividad tratos={responsable ? crm.tratos.filter((t) => t.vendedor === responsable) : crm.tratos} ahora={ahora} onAbrir={abrir} />
            )}
          </div>
          <Guia onReiniciar={reiniciar} />
        </div>

        <DialogoTrato
          trato={trato}
          abierto={abierto}
          ahora={ahora}
          conVidrio={conVidrio}
          onCerrar={() => setAbierto(false)}
          onMover={(id, etapa, ancla) => void moverDesdeDialogo(id, etapa, ancla)}
          onEnviar={(id) => {
            // La propuesta salió: el trato queda en Propuesta y el diálogo se cierra con el giro (la ola
            // cubre la página entera, diálogo incluido; detrás de ella está el tablero ya cambiado).
            vivo.current.crm.enviarPropuesta(id)
            setAbierto(false)
          }}
          onPerder={perder}
          onProgramar={crm.programar}
          onAccion={crm.accion}
          onRecordatorio={crm.recordatorio}
        />

        <GlassToaster toaster={toaster} title="Prospectos" aria-label="Avisos del CRM" labels={{ less: 'Mostrar menos', clear: 'Borrar' }}>
          {() => (
            <GlassToast
              icon={
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e89a0c] text-white">
                  <Ico icon={UserAdd01Icon} size={18} />
                </span>
              }
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <GlassToastTitle />
                <GlassToastDescription />
              </div>
              <GlassToastAction />
            </GlassToast>
          )}
        </GlassToaster>
      </div>
    </div>
  )
}
