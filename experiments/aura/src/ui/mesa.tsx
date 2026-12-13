import type { CSSProperties } from 'react'

import { mxn0 } from '~/data/restaurante'
import { ESTADOS, PLANO, ZONAS, type Mesa } from '~/data/salon'

import { cx } from './base'

// La mesa como objeto: una tabla con sus sillas alrededor, vista desde arriba. El estado se lee por
// la forma y el relleno, no sólo por el color: libre es hueca, ocupada es sólida con las sillas de sus
// comensales oscuras, por cobrar va en el color de acento y late, reservada es una silueta punteada.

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

const dicho = (m: Mesa) => {
  const base = `Mesa ${m.n}, ${ZONAS[m.zona].nombre.toLowerCase()}, ${ESTADOS[m.estado].nombre.toLowerCase()}`
  if (m.estado === 'reservada' && m.reserva) return `${base} a las ${m.reserva.hora} para ${m.reserva.personas}`
  if (m.estado === 'libre') return `${base}, ${m.sillas} ${m.sillas === 1 ? 'lugar' : 'lugares'}`
  return `${base}, ${m.comensales} ${m.comensales === 1 ? 'persona' : 'personas'}, ${m.minutos} minutos, ${mxn0(m.consumo)}`
}

/** Lo que se lee bajo el número: el tiempo, la hora de la reserva o nada. */
const dato = (m: Mesa) => (m.estado === 'reservada' ? m.reserva?.hora : m.estado === 'libre' ? undefined : `${m.minutos} min`)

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
      data-estado={mesa.estado}
      data-forma={mesa.forma}
      data-apagada={apagada ? '' : undefined}
      aria-pressed={elegida ?? undefined}
      aria-label={dicho(mesa)}
      disabled={deshabilitada}
      onClick={() => alElegir?.(mesa)}
      style={{ ...lugar, aspectRatio: `${mesa.w} / ${mesa.h}`, ...style }}
    >
      <span aria-hidden className="contents">
        {sillasDe(mesa).map((s, k) => (
          <i key={k} className="a-mesa-silla" data-ocupada={k < mesa.comensales ? '' : undefined} style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%`, rotate: `${s.giro}deg` }} />
        ))}
        <span className="a-mesa-tabla">
          <span className="a-mesa-numero">{mesa.n}</span>
          {dato(mesa) && <span className="a-mesa-dato">{dato(mesa)}</span>}
        </span>
      </span>
    </button>
  )
}

/**
 * Selector de mesa: todas las mesas en una retícula compacta, por zona, para elegir una. Es un grupo de
 * botones (uno solo presionado). `puede` decide cuáles se pueden elegir (por ejemplo, sólo las ocupadas).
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
                <button key={m.n} type="button" aria-pressed={elegida} aria-label={dicho(m)} disabled={!ok} className="a-mesa-ficha" data-estado={m.estado} onClick={() => alElegir(m.n)}>
                  <span className="text-[1rem] leading-none font-medium tabular-nums">{m.n}</span>
                  <span className="a-mesa-ficha-dato">{m.estado === 'libre' ? `${m.sillas} lug.` : m.estado === 'reservada' ? m.reserva?.hora : `${m.minutos} min`}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
