import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { cx, vars } from './base'

// La perilla: un disco que sobresale, con su muesca, rodeado de un anillo de marcas que se encienden
// hasta el valor. El centro no gira: es el visor. Se gira arrastrando alrededor (o con las flechas).

const ARCO = 270
const INICIO = -ARCO / 2

/** Grados de un punto respecto al centro: 0 arriba, positivo en el sentido del reloj. */
const gradosDe = (x: number, y: number) => (Math.atan2(x, -y) * 180) / Math.PI

export function Perilla({
  valor,
  alCambiar,
  min,
  max,
  paso = 1,
  etiqueta,
  texto,
  tamano = 208,
  marcas = 37,
  className,
  children,
}: {
  valor: number
  alCambiar: (v: number) => void
  min: number
  max: number
  paso?: number
  etiqueta: string
  /** Cómo se lee el valor en voz alta: «2,000 pesos». */
  texto?: string
  /** Diámetro en px. */
  tamano?: number
  /** Cuántas marcas lleva el anillo. */
  marcas?: number
  className?: string
  /** El visor del centro. */
  children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [arrastra, setArrastra] = useState(false)
  const parte = (valor - min) / (max - min)
  const giro = INICIO + parte * ARCO

  const poner = (v: number) => {
    const justo = Math.max(min, Math.min(max, Math.round((v - min) / paso) * paso + min))
    if (justo !== valor) alCambiar(justo)
  }
  const desde = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    let g = gradosDe(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
    // En el hueco de abajo se queda en el extremo que le queda más cerca al valor actual.
    if (Math.abs(g) > ARCO / 2) g = giro >= 0 ? ARCO / 2 : -ARCO / 2
    // Cruzar de un extremo al otro por abajo no cuenta: la perilla tiene tope.
    if (Math.abs(g - giro) > ARCO * 0.75) return
    poner(min + ((g - INICIO) / ARCO) * (max - min))
  }
  const tecla = (e: KeyboardEvent) => {
    const tramo = Math.max(paso, Math.round((max - min) / 10 / paso) * paso)
    const a: Record<string, number> = { ArrowUp: valor + paso, ArrowRight: valor + paso, ArrowDown: valor - paso, ArrowLeft: valor - paso, PageUp: valor + tramo, PageDown: valor - tramo, Home: min, End: max }
    if (!(e.key in a)) return
    e.preventDefault()
    poner(a[e.key])
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={etiqueta}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={valor}
      aria-valuetext={texto}
      aria-orientation="vertical"
      data-arrastra={arrastra ? '' : undefined}
      className={cx('a-perilla', className)}
      style={vars({ '--tam': `${tamano}px` })}
      onKeyDown={tecla}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        setArrastra(true)
        desde(e)
      }}
      onPointerMove={(e) => arrastra && desde(e)}
      onPointerUp={() => setArrastra(false)}
      onPointerCancel={() => setArrastra(false)}
    >
      <svg aria-hidden viewBox="-100 -100 200 200" className="a-perilla-anillo">
        {Array.from({ length: marcas }, (_, k) => {
          const p = k / (marcas - 1)
          const enciende = p <= parte + 1e-6
          const ultima = enciende && (k + 1) / (marcas - 1) > parte + 1e-6
          return <line key={k} x1="0" y1={ultima ? -98 : -96} x2="0" y2="-88" transform={`rotate(${INICIO + p * ARCO})`} data-enciende={enciende ? '' : undefined} data-aqui={ultima ? '' : undefined} />
        })}
      </svg>
      <div aria-hidden className="a-perilla-cuerpo">
        <span className="a-perilla-giro" style={{ transform: `rotate(${giro}deg)` }}>
          <span className="a-perilla-muesca" />
        </span>
        <span className="a-perilla-visor">{children}</span>
      </div>
    </div>
  )
}
