import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'

import type { EstadoMesa } from '~/data/restaurante'

import { cx, vars } from './base'

// Las mini gráficas de Aura: barras delgadas, línea con puntos, anillo de marcas y la gráfica por hora.
// Todas entran después de su tarjeta (leen --a-llega del hueco) y traen su resumen para lector de pantalla.

// ─── Barras delgadas ────────────────────────────────────────────────────────

export function Barras({
  datos,
  resalta = datos.length - 1,
  alto = 56,
  grosor = 6,
  etiqueta,
  className,
}: {
  datos: readonly number[]
  /** La barra que lleva la tinta (por defecto, la última). */
  resalta?: number
  alto?: number
  grosor?: number
  etiqueta: string
  className?: string
}) {
  const max = Math.max(...datos, 1)
  return (
    <div role="img" aria-label={etiqueta} className={cx('flex items-end justify-between', className)} style={{ height: alto }}>
      {datos.map((v, j) => (
        <span
          key={j}
          className="a-barra rounded-full"
          style={{
            width: grosor,
            height: `${Math.max(8, (v / max) * 100)}%`,
            background: j === resalta ? 'var(--a-tinta)' : 'color-mix(in srgb, var(--a-tinta) 17%, transparent)',
            ...vars({ '--j': j }),
          }}
        />
      ))}
    </div>
  )
}

// ─── Línea con puntos ───────────────────────────────────────────────────────

/** Un trazo suave por los puntos (Catmull-Rom a Bézier). */
function trazo(p: readonly (readonly [number, number])[], tension = 0.18) {
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]
    const b = p[i]
    const c = p[i + 1]
    const e = p[Math.min(p.length - 1, i + 2)]
    d += ` C${(b[0] + (c[0] - a[0]) * tension).toFixed(1)},${(b[1] + (c[1] - a[1]) * tension).toFixed(1)} ${(c[0] - (e[0] - b[0]) * tension).toFixed(1)},${(c[1] - (e[1] - b[1]) * tension).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`
  }
  return d
}

export function Linea({
  datos,
  ancho = 240,
  alto = 72,
  etiqueta,
  marcas,
  className,
}: {
  datos: readonly number[]
  ancho?: number
  alto?: number
  etiqueta: string
  /** Letras bajo cada punto (los días de la semana). */
  marcas?: readonly string[]
  className?: string
}) {
  const id = useId()
  const max = Math.max(...datos)
  const min = Math.min(...datos)
  const margen = 8
  const puntos = datos.map((v, i) => [margen + (i / (datos.length - 1)) * (ancho - margen * 2), margen + (1 - (v - min) / (max - min || 1)) * (alto - margen * 2)] as const)
  const d = trazo(puntos)
  const ultimo = puntos[puntos.length - 1]
  return (
    <div className={className}>
      <svg role="img" aria-label={etiqueta} viewBox={`0 0 ${ancho} ${alto}`} className="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--a-tinta)" stopOpacity="0.13" />
            <stop offset="1" stopColor="var(--a-tinta)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L${ultimo[0]},${alto} L${puntos[0][0]},${alto} Z`} fill={`url(#${id})`} className="a-brota" style={{ transformOrigin: 'bottom', ...vars({ '--j': 0 }) }} />
        <path d={d} pathLength={1} fill="none" stroke="var(--a-tinta)" strokeWidth={1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="a-traza" />
        {puntos.map(([x, y], j) => {
          const fin = j === puntos.length - 1
          return (
            <g key={j} className="a-brota" style={vars({ '--j': j })}>
              {fin && <circle cx={x} cy={y} r={7} fill="var(--a-acento)" opacity={0.55} />}
              <circle cx={x} cy={y} r={fin ? 3.4 : 2.4} fill={fin ? 'var(--a-tinta)' : 'var(--a-solido)'} stroke="var(--a-tinta)" strokeWidth={1.4} />
            </g>
          )
        })}
      </svg>
      {marcas && (
        // Las letras van en HTML: no se encogen con la gráfica. Cada una cae bajo su punto.
        <div aria-hidden className="relative mt-1.5 h-4 text-[0.6875rem] text-tenue">
          {marcas.map((m, j) => (
            <span key={j} className={cx('absolute -translate-x-1/2', j === marcas.length - 1 && 'font-semibold text-tinta')} style={{ left: `${(puntos[j][0] / ancho) * 100}%` }}>
              {m}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Anillo de marcas: cada marca es una mesa ───────────────────────────────

const TONO_MESA: Record<EstadoMesa, string> = {
  ocupada: 'var(--a-tinta)',
  cuenta: 'var(--a-alerta)',
  reservada: 'color-mix(in srgb, var(--a-tinta) 46%, transparent)',
  libre: 'color-mix(in srgb, var(--a-tinta) 15%, transparent)',
}

export function AnilloMesas({ mesas, etiqueta, className, children }: { mesas: readonly { n: number; estado: EstadoMesa }[]; etiqueta: string; className?: string; children?: ReactNode }) {
  const n = mesas.length
  return (
    <div className={cx('relative grid aspect-square place-items-center', className)}>
      <svg role="img" aria-label={etiqueta} viewBox="-50 -50 100 100" className="absolute inset-0 size-full">
        {mesas.map((m, j) => {
          const a = (j / n) * Math.PI * 2 - Math.PI / 2
          const largo = m.estado === 'libre' ? 7 : 10
          const r1 = 47 - largo
          return (
            <line
              key={m.n}
              x1={Math.cos(a) * r1}
              y1={Math.sin(a) * r1}
              x2={Math.cos(a) * 47}
              y2={Math.sin(a) * 47}
              stroke={TONO_MESA[m.estado]}
              strokeWidth={3.2}
              strokeLinecap="round"
              className="a-brota"
              style={vars({ '--j': j * 0.35 })}
            />
          )
        })}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  )
}

// ─── Reparto en una sola barra ──────────────────────────────────────────────

const TONOS_PARTE = ['var(--a-tinta)', 'color-mix(in srgb, var(--a-tinta) 46%, transparent)', 'color-mix(in srgb, var(--a-tinta) 18%, transparent)']

export function Reparto({ partes, etiqueta, className }: { partes: readonly { nombre: string; parte: number }[]; etiqueta: string; className?: string }) {
  return (
    <div className={className}>
      <div role="img" aria-label={etiqueta} className="flex h-2.5 gap-1">
        {partes.map((p, j) => (
          <span key={p.nombre} className="a-barra rounded-full" style={{ flexGrow: p.parte, flexBasis: 0, background: TONOS_PARTE[j % 3], transformOrigin: '50% 50%', ...vars({ '--j': j * 2 }) }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {partes.map((p, j) => (
          <li key={p.nombre} className="flex items-center gap-1.5 text-[0.75rem] text-suave">
            <span aria-hidden className="size-2 rounded-full" style={{ background: TONOS_PARTE[j % 3] }} />
            {p.nombre} <span className="font-medium text-tinta tabular-nums">{Math.round(p.parte * 100)} %</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ─── La gráfica por hora ────────────────────────────────────────────────────

export type BarraHora = { clave: string; valor: number; /** Lo de ayer a esa hora: una marca fina sobre la columna. */ antes?: number; pronostico?: boolean; ahora?: boolean; texto: string }

export function GraficaHoras({ barras, etiqueta, alto = 168, className }: { barras: readonly BarraHora[]; etiqueta: string; alto?: number; className?: string }) {
  // En reposo señala la hora en curso; en un día ya cerrado, la mejor hora.
  const enCurso = barras.findIndex((b) => b.ahora)
  const enReposo = enCurso >= 0 ? enCurso : barras.reduce((mejor, b, j) => (b.valor > barras[mejor].valor ? j : mejor), 0)
  const [activa, setActiva] = useState<number | null>(null)
  const [conTeclado, setConTeclado] = useState(false)
  const i = activa ?? enReposo
  const max = Math.max(...barras.map((b) => Math.max(b.valor, b.antes ?? 0)), 1)
  const n = barras.length
  const tecla = (e: KeyboardEvent) => {
    const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (paso) setActiva(Math.min(n - 1, Math.max(0, i + paso)))
    else if (e.key === 'Home') setActiva(0)
    else if (e.key === 'End') setActiva(n - 1)
    else return
    e.preventDefault()
    setConTeclado(true)
  }
  // La etiqueta sigue a la barra sin salirse de la gráfica.
  const centro = ((i + 0.5) / n) * 100
  // Y se posa sobre la más alta de sus vecinas, para no tapar ninguna.
  const techo = Math.max(...barras.slice(Math.max(0, i - 2), i + 3).map((b) => Math.max(b.valor, b.antes ?? 0)))
  return (
    <div className={className}>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${etiqueta}. Con las flechas se recorre hora por hora.`}
        onKeyDown={tecla}
        onBlur={() => {
          setActiva(null)
          setConTeclado(false)
        }}
        onPointerLeave={() => setActiva(null)}
        className="relative rounded-control outline-offset-8"
      >
        <div className="relative flex items-end" style={{ height: alto }}>
          {barras.map((b, j) => {
            const activaEsta = j === i
            return (
              <div key={b.clave} onPointerEnter={() => setActiva(j)} onPointerDown={() => setActiva(j)} className="relative flex h-full flex-1 items-end justify-center">
                <span
                  className={cx('a-barra w-[42%] max-w-[13px] min-w-[5px] rounded-full transition-[background-color,opacity] duration-200', b.pronostico && 'a-rayado')}
                  style={{
                    height: `${Math.max(3, (b.valor / max) * 100)}%`,
                    ...(b.pronostico
                      ? { ...vars({ '--a-rayado': activaEsta ? 'var(--a-tinta)' : 'color-mix(in srgb, var(--a-tinta) 42%, transparent)' }), boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--a-tinta) 22%, transparent)' }
                      : { background: activaEsta ? 'var(--a-tinta)' : b.ahora ? 'color-mix(in srgb, var(--a-tinta) 52%, transparent)' : 'color-mix(in srgb, var(--a-tinta) 20%, transparent)' }),
                    ...vars({ '--j': j }),
                  }}
                />
                {b.antes !== undefined && (
                  <span aria-hidden className="a-brota absolute h-[2px] w-[64%] max-w-[22px] rounded-full bg-tinta/45" style={{ bottom: `calc(${(b.antes / max) * 100}% - 1px)`, ...vars({ '--j': j * 0.3 }) }} />
                )}
              </div>
            )
          })}
          <div
            className="a-pildora pointer-events-none absolute z-10 transition-[left,bottom] duration-300 ease-out"
            data-tono="solido"
            data-talla="grande"
            style={{
              left: `clamp(var(--mitad, 5.75rem), ${centro}%, calc(100% - var(--mitad, 5.75rem)))`,
              translate: '-50% 0',
              bottom: `calc(${Math.max(3, (techo / max) * 100)}% + 10px)`,
            }}
          >
            <span aria-live={conTeclado ? 'polite' : 'off'} className="tabular-nums">
              {barras[i].texto}
            </span>
          </div>
        </div>
        <div aria-hidden className="mt-2.5 flex text-[0.6875rem] text-tenue tabular-nums">
          {barras.map((b, j) => (
            <span key={b.clave} className={cx('flex-1 text-center', j === i && 'font-semibold text-tinta', j % 2 === 1 && 'max-sm:invisible')}>
              {b.clave}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
