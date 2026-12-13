import { Add01Icon, Delete02Icon, MinusSignIcon } from '@hugeicons/core-free-icons'
import NumberFlow from '@number-flow/react'

import { usePrefs } from '~/site/prefs'

import { cx, Ico } from './base'

// Controles con volumen: lo que se toca con el dedo en la tablet. La luz viene de arriba: las teclas
// sobresalen del carril (que es un pozo) y se hunden al presionar.

const GIRO = { duration: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }

/**
 * Contador de cantidad: menos, número y más dentro de un carril. El número rueda al cambiar.
 * Con `quita`, en la última pieza el menos se vuelve «quitar» (bote de basura).
 */
export function Contador({
  valor,
  alCambiar,
  min = 0,
  max = 99,
  etiqueta,
  talla,
  quita,
  className,
}: {
  valor: number
  alCambiar: (v: number) => void
  min?: number
  max?: number
  /** A qué se le cambia la cantidad: «Comensales», «Tacos de rib eye». */
  etiqueta: string
  talla?: 'grande'
  quita?: boolean
  className?: string
}) {
  const anima = usePrefs().movimiento !== 'calma'
  const ultima = quita && valor <= Math.max(1, min + 1)
  return (
    <div role="group" aria-label={etiqueta} className={cx('a-contador', className)} data-talla={talla}>
      <button type="button" className="a-contador-tecla" aria-label={ultima ? `Quitar ${etiqueta}` : 'Uno menos'} disabled={valor <= min} onClick={() => alCambiar(Math.max(min, valor - 1))}>
        <Ico icon={ultima ? Delete02Icon : MinusSignIcon} size={talla === 'grande' ? 18 : 16} stroke={1.8} />
      </button>
      <output className="a-contador-valor" aria-live="polite">
        <NumberFlow value={valor} animated={anima} spinTiming={GIRO} transformTiming={GIRO} opacityTiming={{ duration: 200, easing: 'ease-out' }} />
      </output>
      <button type="button" className="a-contador-tecla" aria-label="Uno más" disabled={valor >= max} onClick={() => alCambiar(Math.min(max, valor + 1))}>
        <Ico icon={Add01Icon} size={talla === 'grande' ? 18 : 16} stroke={1.8} />
      </button>
    </div>
  )
}
