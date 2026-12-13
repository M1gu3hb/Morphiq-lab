import NumberFlow, { continuous, type Format } from '@number-flow/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { usePrefs } from '~/site/prefs'

import { cx, useAterrizo, useConteo } from './base'

// La cifra de Aura: enorme y delgada, con el signo, los decimales y la unidad más chicos.
// Rueda dígito por dígito (NumberFlow) cuando su tarjeta aterriza y cada vez que cambia.
//
// NumberFlow dibuja en un shadow root que la foto del kit de vidrio no recorre: el mismo número va
// también como texto de relleno transparente en la misma celda, para que el vidrio que pase por encima
// (la barra flotante) lo refracte. Es el truco de `Pesos` en el POS líquido del experimento 002.

const ENTERO: Format = { maximumFractionDigits: 0 }
const DOS: Format = { minimumIntegerDigits: 2, maximumFractionDigits: 0 }
const enteroTexto = new Intl.NumberFormat('es-MX', ENTERO)

const GIRO = { duration: 1150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
const OPACO = { duration: 420, easing: 'ease-out' }

/**
 * Lo que la foto del kit pinta de la cifra. El texto de relleno va en un <canvas> 2D, que no conoce
 * `font-variant-numeric: tabular-nums` ni `font-feature-settings` (los dígitos salen proporcionales, más
 * angostos que los de NumberFlow, que sí los lleva): bajo el giro del tema el número de la foto quedaba
 * corrido contra el vivo («47,3» + «86» desfasado). Cada dígito va en una celda del ancho tabular real
 * (medido en el DOM, que sí aplica los rasgos), centrada, y el resto de los signos con su texto de siempre.
 */
function Relleno({ texto }: { texto: string }) {
  const medida = useRef<HTMLSpanElement>(null)
  const [medido, setMedido] = useState({ ancho: 0, corre: 0 })
  useLayoutEffect(() => {
    const el = medida.current
    if (!el) return
    const leer = () => setMedido({ ancho: (parseFloat(getComputedStyle(el).width) || 0) / 10, corre: -(parseFloat(getComputedStyle(el).letterSpacing) || 0) / 2 })
    // (El ancho de diseño, no el del rectángulo: la tarjeta aterriza escalada y el rectángulo sale más chico.)
    leer()
    // (Al cargar la tipografía el ancho cambia: se vuelve a medir cada vez que la muestra cambia de tamaño.)
    const ro = new ResizeObserver(leer)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <span aria-hidden className="col-start-1 row-start-1 inline-flex select-none whitespace-pre [-webkit-text-fill-color:transparent]">
      <span ref={medida} className="invisible absolute whitespace-nowrap">
        0123456789
      </span>
      {medido.ancho > 0
        ? [...texto].map((c, i) =>
            /\d/.test(c) ? (
              // (El ancho medido ya trae el tracking, que resta a cada dígito: la celda se corre la mitad de vuelta.)
              <span key={i} className="relative inline-block text-center tracking-[0]" style={{ width: medido.ancho, left: medido.corre }}>
                {c}
              </span>
            ) : (
              <span key={i}>{c}</span>
            ),
          )
        : texto}
    </span>
  )
}

function Rueda({ valor, formato, anima }: { valor: number; formato: Format; anima: boolean }) {
  return (
    <span className="inline-grid">
      <Relleno texto={new Intl.NumberFormat('es-MX', formato).format(valor)} />
      <NumberFlow
        value={valor}
        locales="es-MX"
        format={formato}
        animated={anima}
        plugins={[continuous]}
        willChange
        spinTiming={GIRO}
        transformTiming={GIRO}
        opacityTiming={OPACO}
        className="col-start-1 row-start-1"
      />
    </span>
  )
}

export type CifraProps = {
  valor: number
  /** 0 o 2 decimales (centavos). */
  decimales?: 0 | 2
  prefijo?: string
  sufijo?: string
  /** Cómo se lee en voz alta («$47,386.50»). Por defecto, lo que se ve. */
  lectura?: string
  /** Tamaño de los chicos (signo, centavos, unidad) respecto al número. */
  chico?: number
  className?: string
}

export function Cifra({ valor, decimales = 0, prefijo, sufijo, lectura, chico = 0.42, className }: CifraProps) {
  const anima = usePrefs().movimiento !== 'calma'
  const v = useConteo(valor)
  const entero = decimales ? Math.floor(v + 1e-9) : Math.round(v)
  const centavos = decimales ? Math.round((v - entero) * 100) : 0
  const dicho = lectura ?? `${prefijo ?? ''}${enteroTexto.format(decimales ? Math.floor(valor + 1e-9) : Math.round(valor))}${decimales ? `.${String(Math.round((valor % 1) * 100)).padStart(2, '0')}` : ''}${sufijo ?? ''}`
  const menor = { fontSize: `${chico}em`, letterSpacing: '-0.01em' }
  return (
    <span role="img" aria-label={dicho} className={cx('a-cifra inline-flex items-baseline whitespace-nowrap', className)}>
      <span aria-hidden className="contents">
        {prefijo && (
          <span className="mr-[0.08em] self-start pt-[0.3em] font-normal text-suave" style={menor}>
            {prefijo}
          </span>
        )}
        <Rueda valor={entero} formato={ENTERO} anima={anima} />
        {decimales > 0 && (
          <span className="ml-[0.06em] inline-flex items-baseline font-normal text-suave" style={menor}>
            .<Rueda valor={centavos} formato={DOS} anima={anima} />
          </span>
        )}
        {sufijo && (
          <span className="ml-[0.14em] font-normal text-suave" style={menor}>
            {sufijo}
          </span>
        )}
      </span>
    </span>
  )
}

// ─── Matriz de puntos ───────────────────────────────────────────────────────
// Dígitos de 5×7 puntos, como el visor de un aparato. Los puntos apagados se quedan a la vista, tenues.

const GLIFOS: Record<string, readonly string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ':': ['0', '0', '1', '0', '1', '0', '0'],
}

/** Un texto de dígitos (y «:») en matriz de puntos. `alto` en px; el ancho sale solo. */
export function Matriz({ texto, alto = 44, lectura, className }: { texto: string; alto?: number; lectura?: string; className?: string }) {
  const puntos: { x: number; y: number; on: boolean }[] = []
  let x = 0
  for (const c of texto) {
    const g = GLIFOS[c]
    if (!g) {
      x += 2
      continue
    }
    const ancho = g[0].length
    for (let f = 0; f < 7; f++) for (let k = 0; k < ancho; k++) puntos.push({ x: x + k, y: f, on: g[f][k] === '1' })
    x += ancho + 1
  }
  const w = Math.max(1, x - 1)
  return (
    <svg role="img" aria-label={lectura ?? texto} viewBox={`-0.5 -0.5 ${w} 7`} height={alto} width={(alto * w) / 7} style={{ maxWidth: '100%', height: 'auto' }} className={cx('a-matriz block min-w-0 shrink', className)}>
      {puntos.map((p, n) => (
        <circle key={n} cx={p.x} cy={p.y} r={0.37} fill="currentColor" opacity={p.on ? 1 : 0.13} />
      ))}
    </svg>
  )
}

/** Un entero en matriz de puntos que cuenta desde cero cuando su tarjeta aterriza y al cambiar. */
export function MatrizCuenta({ valor, digitos, alto, lectura, className }: { valor: number; digitos?: number; alto?: number; lectura?: string; className?: string }) {
  const anima = usePrefs().movimiento !== 'calma'
  const listo = useAterrizo()
  const [v, setV] = useState(anima ? 0 : valor)
  const desde = useRef(0)
  useEffect(() => {
    if (!listo) return
    if (!anima) return setV(valor)
    const a = desde.current
    const t0 = performance.now()
    let cuadro = 0
    const paso = (t: number) => {
      const k = Math.min(1, (t - t0) / 900)
      const e = 1 - Math.pow(1 - k, 4)
      const n = Math.round(a + (valor - a) * e)
      desde.current = n
      setV(n)
      if (k < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [valor, listo, anima])
  return <Matriz texto={String(v).padStart(digitos ?? String(valor).length, '0')} alto={alto} lectura={lectura ?? String(valor)} className={className} />
}
