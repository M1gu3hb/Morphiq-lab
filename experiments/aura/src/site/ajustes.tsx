import { mallaCss } from '~/fondo/malla'
import { PALETA_IDS, PALETAS, type PaletaId, type Tema } from '~/tokens'
import { cx } from '~/ui/base'
import { Boton } from '~/ui/controles'

import { abrirPanel } from './panel/estado'
import { usePrefs } from './prefs'

// Piezas de la personalización que se usan fuera del panel: la muestra de paleta y la tarjeta resumen del
// índice. El panel en sí vive en site/panel/ y lo abre el engrane de la cabecera.

/** Un botón redondo con la malla de una paleta. */
export function Muestra({ id, tema, elegida, alElegir, grande }: { id: PaletaId | null; tema: Tema; elegida: boolean; alElegir: () => void; grande?: boolean }) {
  const nombre = id ? PALETAS[id].nombre : 'La de cada pantalla'
  return (
    <button
      type="button"
      role="radio"
      aria-checked={elegida}
      aria-label={nombre}
      title={nombre}
      onClick={alElegir}
      // Un grupo de radios es una sola parada de Tab (la elegida); entre ellas se va con las flechas.
      tabIndex={elegida ? 0 : -1}
      onKeyDown={(e) => {
        const salto = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'Home' ? 'inicio' : e.key === 'End' ? 'fin' : 0
        if (!salto) return
        const todos = [...(e.currentTarget.closest('[role=radiogroup]')?.querySelectorAll<HTMLButtonElement>('[role=radio]') ?? [])]
        const i = todos.indexOf(e.currentTarget)
        const j = salto === 'inicio' ? 0 : salto === 'fin' ? todos.length - 1 : (i + salto + todos.length) % todos.length
        e.preventDefault()
        todos[j]?.focus()
        todos[j]?.click()
      }}
      className={cx('press relative shrink-0 cursor-pointer rounded-full outline-offset-4', grande ? 'size-12' : 'size-9', elegida && 'outline-2 outline-tinta')}
      style={{ boxShadow: 'inset 0 0 0 1px var(--a-raya), var(--a-sombra-control)' }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{ background: id ? mallaCss(PALETAS[id][tema]) : `conic-gradient(from 140deg, ${PALETA_IDS.map((p) => PALETAS[p][tema].malla[1]).join(', ')}, ${PALETAS[PALETA_IDS[0]][tema].malla[1]})` }}
      />
      {!id && (
        <span aria-hidden className="absolute inset-[30%] rounded-full bg-solido" />
      )}
    </button>
  )
}

const ALCANCE_TEXTO = { no: 'sin bordes', destacadas: 'bordes en las destacadas', todas: 'bordes en todas' } as const

/** Lo elegido, en pocas palabras, y el botón que abre el panel (en el índice). */
export function ResumenPersonalizacion({ className }: { className?: string }) {
  const p = usePrefs()
  const datos = [
    p.tema === 'dark' ? 'Tema oscuro cálido' : 'Tema claro',
    p.paleta ? `Paleta ${PALETAS[p.paleta].nombre}` : 'Paleta de cada pantalla',
    `Transparencia ${Math.round(p.transparencia * 100)} %`,
    ALCANCE_TEXTO[p.bordes][0].toUpperCase() + ALCANCE_TEXTO[p.bordes].slice(1),
    p.colorCategoria ? 'Color por categoría' : 'Sin color por categoría',
    `Movimiento ${p.movimiento}`,
  ]
  return (
    <div className={cx('flex flex-wrap items-end justify-between gap-x-8 gap-y-5', className)}>
      <ul className="flex max-w-[56ch] flex-wrap gap-1.5">
        {datos.map((d) => (
          <li key={d} className="a-pildora" data-tono="cristal">
            {d}
          </li>
        ))}
      </ul>
      <Boton tono="primario" onClick={abrirPanel}>
        Abrir personalización
      </Boton>
    </div>
  )
}
