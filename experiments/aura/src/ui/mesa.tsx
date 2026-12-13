import { Invoice01Icon, Link01Icon, Notification03Icon } from '@hugeicons/core-free-icons'
import type { CSSProperties } from 'react'

import { mxn0 } from '~/data/restaurante'
import { estadoVisual, META_ESPERA, PLANO, ZONAS, type Mesa } from '~/data/salon'

import { cx, Ico } from './base'

// La mesa como objeto: una tabla con sus sillas alrededor, vista desde arriba. El estado se lee por
// la forma y el relleno, no sólo por el color (once estados, ver ESTADOS en data/salon.ts):
//   libre hueca · reservada punteada · sentada con sillas oscuras y tabla hueca · esperando con la tabla
//   que se llena desde abajo · comiendo sólida · cuenta sólida con un ticket · por cobrar en el color de
//   alerta, latiendo despacio · por limpiar rayada · llamando con doble anillo que late · unida con
//   contorno doble y un candado de cadena · fuera de servicio tachada.
// Cada estado es una capa que entra o sale con transiciones de CSS (interrumpibles): la mesa se
// transforma en su lugar. En «calma» o con movimiento reducido las capas sólo se funden.

type Silla = { x: number; y: number; w: number; h: number; giro: number }

/** Dónde va cada silla, en % de la caja de la mesa. */
function sillasDe(m: Mesa): Silla[] {
  if (m.forma === 'banco') return []
  if (m.forma === 'larga') {
    const porLado = Math.ceil(m.sillas / 2)
    const ancho = (86 / porLado) * 0.6
    return Array.from({ length: m.sillas }, (_, k) => {
      const abajo = k >= porLado
      const j = abajo ? k - porLado : k
      return { x: 7 + ((j + 0.5) / porLado) * 86, y: abajo ? 94.5 : 5.5, w: ancho, h: 10, giro: 0 }
    })
  }
  // Redonda o cuadrada: repartidas en círculo. Con dos, una frente a otra a los lados.
  const inicio = m.sillas === 2 ? 90 : m.forma === 'cuadrada' ? 0 : 45
  return Array.from({ length: m.sillas }, (_, k) => {
    const giro = inicio + (k * 360) / m.sillas
    const r = (giro * Math.PI) / 180
    return { x: 50 + 44.5 * Math.sin(r), y: 50 - 44.5 * Math.cos(r), w: 30, h: 10, giro }
  })
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

const NOMBRE_DICHO: Record<Mesa['estado'], string> = {
  libre: 'libre',
  reservada: 'reservada',
  sentada: 'con gente sentada que todavía no pide',
  esperando: 'esperando la comida',
  comiendo: 'comiendo',
  cuenta: 'pidieron la cuenta',
  cobrar: 'por cobrar, la cuenta ya está en la mesa',
  limpiar: 'pagada, por limpiar',
  llamando: 'llama al mesero',
  unida: 'unida a otra mesa',
  fuera: 'fuera de servicio',
}

/** Lo que dice el lector de pantalla: la mesa, su estado y lo que importa de ese estado. */
export const dicho = (m: Mesa) => {
  const v = estadoVisual(m)
  const lugar = `Mesa ${m.n}, ${ZONAS[m.zona].nombre.toLowerCase()}`
  const gente = `${plural(m.comensales, 'persona', 'personas')}, ${m.minutos} minutos, ${mxn0(m.consumo)}`
  let resto: string
  if (v === 'libre') resto = `${m.sillas} ${m.sillas === 1 ? 'lugar' : 'lugares'}`
  else if (v === 'reservada') resto = m.reserva ? `a las ${m.reserva.hora} para ${m.reserva.personas}` : ''
  else if (v === 'fuera') resto = m.motivo ?? ''
  else if (v === 'limpiar') resto = m.pagoHace ? `se cobró hace ${plural(m.pagoHace, 'minuto', 'minutos')}` : 'se acaba de cobrar'
  else if (v === 'esperando') resto = `${gente}, esperan la comida hace ${m.espera ?? 0} de ${META_ESPERA} minutos`
  else if (v === 'cuenta' || v === 'cobrar') resto = `${gente}, la pidieron hace ${plural(m.cuentaHace ?? 0, 'minuto', 'minutos')}`
  else if (v === 'unida') resto = `con la mesa ${m.unidaCon}, ${gente}`
  else resto = gente
  const llama = m.estado === 'llamando' ? `${m.llamada?.motivo === 'tiempo' ? 'se pasó el tiempo, la mesa llama' : 'llama al mesero'} hace ${plural(m.llamada?.hace ?? 0, 'minuto', 'minutos')}; estaba ${NOMBRE_DICHO[v]}` : NOMBRE_DICHO[v]
  return [lugar, llama, resto].filter(Boolean).join(', ')
}

/** Lo que se lee bajo el número: el tiempo, la hora de la reserva o nada. */
export const datoDe = (m: Mesa, corto = false) => {
  const v = estadoVisual(m)
  if (v === 'libre') return corto ? `${m.sillas} lug.` : undefined
  if (v === 'reservada') return m.reserva?.hora
  if (v === 'fuera') return corto ? 'fuera' : undefined
  if (v === 'limpiar') return corto ? 'limpiar' : `${m.pagoHace ?? 0} min`
  if (v === 'unida') return `con ${m.unidaCon}`
  if (v === 'esperando') return `${m.espera ?? 0} min`
  return `${m.minutos} min`
}

/** Las marcas que se prenden en la esquina: el ticket de la cuenta, la campana de la llamada, la cadena de las unidas. */
function marcasDe(m: Mesa) {
  const v = estadoVisual(m)
  const lista: { id: string; icono: typeof Invoice01Icon; tono: 'tinta' | 'alerta' }[] = []
  if (v === 'cuenta') lista.push({ id: 'ticket', icono: Invoice01Icon, tono: 'tinta' })
  if (v === 'unida') lista.push({ id: 'cadena', icono: Link01Icon, tono: 'tinta' })
  if (m.estado === 'llamando') lista.push({ id: 'campana', icono: Notification03Icon, tono: 'alerta' })
  return lista
}

function Marcas({ mesa }: { mesa: Mesa }) {
  return marcasDe(mesa).map((k, i) => (
    <span key={k.id} className="a-mesa-marca" data-tono={k.tono} data-lado={i === 0 ? 'derecha' : 'izquierda'}>
      <Ico icon={k.icono} size={11} stroke={2.2} />
    </span>
  ))
}

/** Las capas que cambian entre estados: relleno que sube, línea punteada, rayas y tacha. Cada una entra y sale sola. */
function Capas({ mesa }: { mesa: Mesa }) {
  const v = estadoVisual(mesa)
  const f = Math.min(1, (mesa.espera ?? 0) / META_ESPERA)
  const sube = v === 'esperando' ? (1 - f) * 100 : v === 'libre' || v === 'reservada' || v === 'sentada' || v === 'limpiar' || v === 'fuera' ? 100 : 0
  return (
    <span aria-hidden className="a-mesa-capas">
      <span className="a-mesa-relleno" data-pasada={v === 'esperando' && (mesa.espera ?? 0) >= META_ESPERA ? '' : undefined} style={{ transform: `translateY(${sube}%)` }} />
      <span className="a-mesa-linea" />
      <span className="a-mesa-trama" />
      <span className="a-mesa-tacha" />
    </span>
  )
}

/** La mesa entera, sin botón: sillas, tabla con sus capas, marcas y los anillos de «llamando». */
function Cuerpo({ mesa, sinNumero }: { mesa: Mesa; sinNumero?: boolean }) {
  const v = estadoVisual(mesa)
  const dato = datoDe(mesa)
  return (
    <>
      {sillasDe(mesa).map((s, k) => (
        <i key={k} className="a-mesa-silla" data-ocupada={k < mesa.comensales ? '' : undefined} style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%`, rotate: `${s.giro}deg` }} />
      ))}
      <span className="a-mesa-llama" />
      <span className="a-mesa-tabla" data-estado={v}>
        <Capas mesa={mesa} />
        {!sinNumero && <span className="a-mesa-numero">{mesa.n}</span>}
        {!sinNumero && dato && <span className="a-mesa-dato">{dato}</span>}
      </span>
      <Marcas mesa={mesa} />
    </>
  )
}

export function MesaObjeto({
  mesa,
  elegida,
  apagada,
  deshabilitada,
  enPlano,
  alElegir,
  className,
  style,
}: {
  mesa: Mesa
  elegida?: boolean
  /** Fuera del filtro: se queda en su sitio, tenue. */
  apagada?: boolean
  deshabilitada?: boolean
  /** Colocada por sus coordenadas dentro del plano (si no, fluye como cualquier botón). */
  enPlano?: boolean
  alElegir?: (m: Mesa) => void
  className?: string
  style?: CSSProperties
}) {
  const lugar: CSSProperties = enPlano
    ? { position: 'absolute', left: `${(mesa.x / PLANO.ancho) * 100}%`, top: `${(mesa.y / PLANO.alto) * 100}%`, width: `${(mesa.w / PLANO.ancho) * 100}%`, translate: '-50% -50%' }
    : { width: `calc(${mesa.w} * var(--a-mesa-u, 7.4px))` }
  return (
    <button
      type="button"
      className={cx('a-mesa', className)}
      data-estado={estadoVisual(mesa)}
      data-llamando={mesa.estado === 'llamando' ? '' : undefined}
      data-forma={mesa.forma}
      data-apagada={apagada ? '' : undefined}
      aria-pressed={elegida ?? undefined}
      aria-label={dicho(mesa)}
      disabled={deshabilitada}
      onClick={() => alElegir?.(mesa)}
      style={{ ...lugar, aspectRatio: `${mesa.w} / ${mesa.h}`, ...style }}
    >
      <span aria-hidden className="contents">
        <Cuerpo mesa={mesa} />
      </span>
    </button>
  )
}

/** Una mesa de adorno (la leyenda, las muestras): la misma figura, sin botón y sin número. */
export function FiguraMesa({ mesa, tamano = '2.5rem', className }: { mesa: Mesa; tamano?: string; className?: string }) {
  return (
    <span aria-hidden className={cx('a-mesa a-mesa-figura', className)} data-estado={estadoVisual(mesa)} data-llamando={mesa.estado === 'llamando' ? '' : undefined} data-forma={mesa.forma} style={{ width: tamano, aspectRatio: '1' }}>
      <Cuerpo mesa={mesa} sinNumero />
    </span>
  )
}

/**
 * Selector de mesa: todas las mesas en una retícula compacta, por zona, para elegir una. Es un grupo de
 * botones (uno solo presionado). `puede` decide cuáles se pueden elegir (por ejemplo, sólo las que tienen gente).
 * Cada ficha dice su estado con la misma forma que la mesa del mapa.
 */
export function SelectorMesa({ mesas, valor, alElegir, puede, className }: { mesas: readonly Mesa[]; valor: number | null; alElegir: (n: number) => void; puede?: (m: Mesa) => boolean; className?: string }) {
  const zonas = (Object.keys(ZONAS) as (keyof typeof ZONAS)[]).map((z) => ({ z, mesas: mesas.filter((m) => m.zona === z) }))
  return (
    <div role="group" aria-label="Mesa" className={cx('grid gap-5', className)}>
      {zonas.map(({ z, mesas: suyas }) => (
        <div key={z}>
          <p className="a-etiqueta">{ZONAS[z].nombre}</p>
          <div className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-2">
            {suyas.map((m) => {
              const elegida = m.n === valor
              const ok = puede ? puede(m) : true
              return (
                <button key={m.n} type="button" aria-pressed={elegida} aria-label={dicho(m)} disabled={!ok} className="a-mesa-ficha" data-estado={estadoVisual(m)} data-llamando={m.estado === 'llamando' ? '' : undefined} onClick={() => alElegir(m.n)}>
                  <Capas mesa={m} />
                  <span className="a-mesa-ficha-n">{m.n}</span>
                  <span className="a-mesa-ficha-dato">{datoDe(m, true)}</span>
                  <Marcas mesa={m} />
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
