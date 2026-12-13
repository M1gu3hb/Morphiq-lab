import type { ReactNode } from 'react'

import { useFondoMedida } from '~/fondo/fondo'
import { mallaCss } from '~/fondo/malla'
import { PALETA_IDS, PALETAS, type Movimiento, type PaletaId, type Tema } from '~/tokens'
import { cx } from '~/ui/base'
import { Segmentado } from '~/ui/controles'

import { movimientoForzado, setBarra, setFondo, setMovimiento, setPaleta, setTema, setTransicion, usePrefs, type ModoFondo, type Transicion, type VidrioBarra } from './prefs'

// Los ajustes de Aura: tema, intensidad de movimiento, transición entre pantallas, cómo se pinta el
// fondo y la paleta. Se usan en el índice (a la vista) y en la hoja que abre el engrane de la cabecera.

const TEMAS: { value: Tema; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro cálido' },
]
const MOVIMIENTOS: { value: Movimiento; label: string }[] = [
  { value: 'calma', label: 'Calma' },
  { value: 'normal', label: 'Normal' },
  { value: 'viva', label: 'Viva' },
]
const TRANSICIONES: { value: Transicion; label: string }[] = [
  { value: 'gradiente', label: 'Gradiente' },
  { value: 'liquida', label: 'Líquida' },
]
const BARRAS: { value: VidrioBarra; label: string }[] = [
  { value: 'vivo', label: 'Vivo' },
  { value: 'quieto', label: 'Quieto' },
  { value: 'cristal', label: 'Cristal' },
]
const FONDOS: { value: ModoFondo; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'webgl', label: 'WebGL' },
  { value: 'css', label: 'CSS' },
]

function Fila({ nombre, nota, children }: { nombre: string; nota?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-raya py-3">
      <div className="min-w-0">
        <p className="text-[0.9375rem] font-medium">{nombre}</p>
        {nota && <p className="a-etiqueta mt-0.5 max-w-[30ch] text-pretty">{nota}</p>}
      </div>
      {children}
    </div>
  )
}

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

export function Ajustes({ className, columnas }: { className?: string; /** En pantallas anchas, las filas se reparten en dos columnas. */ columnas?: boolean }) {
  const { tema, movimiento, paleta, fondo, transicion, barra } = usePrefs()
  const medida = useFondoMedida()
  const forzado = movimientoForzado()
  return (
    // La raya de arriba de cada fila; la de la primera (o las dos primeras, en columnas) queda fuera del recorte.
    <div className={cx('overflow-hidden', className)}>
      <div className={cx('-mt-px', columnas && 'lg:grid lg:grid-cols-2 lg:gap-x-12')}>
      <Fila nombre="Tema">
        <Segmentado etiqueta="Tema" opciones={TEMAS} valor={tema} alCambiar={setTema} talla="md" />
      </Fila>
      <Fila nombre="Movimiento" nota={forzado ? 'Tu sistema pide menos movimiento: se queda en calma.' : 'Calma sólo funde. Viva exagera distancias y rebote.'}>
        <Segmentado etiqueta="Intensidad de movimiento" opciones={MOVIMIENTOS} valor={movimiento} alCambiar={setMovimiento} talla="md" />
      </Fila>
      <Fila nombre="Cambio de pantalla" nota="Gradiente: el fondo se funde y las tarjetas se relevan. Líquida: un giro de vidrio del kit.">
        <Segmentado etiqueta="Transición entre pantallas" opciones={TRANSICIONES} valor={transicion} alCambiar={setTransicion} talla="md" />
      </Fila>
      <Fila
        nombre="Fondo"
        nota={`${medida.modo === 'webgl' ? 'Malla en WebGL' : 'Versión ligera en CSS'}${medida.fps ? ` · ${medida.fps} cuadros por segundo` : ''}. Auto ahorra por pasos si baja de 50.`}
      >
        <Segmentado etiqueta="Cómo se pinta el fondo" opciones={FONDOS} valor={fondo} alCambiar={setFondo} talla="md" />
      </Fila>
      <Fila nombre="Barra flotante" nota="Vivo: vidrio líquido que mira la página en cada cuadro. Quieto: sólo al moverse. Cristal: lechoso de CSS, sin WebGL.">
        <Segmentado etiqueta="Vidrio de la barra flotante" opciones={BARRAS} valor={barra} alCambiar={setBarra} talla="md" />
      </Fila>
      <Fila nombre="Paleta" nota={paleta ? `${PALETAS[paleta].nombre}: ${PALETAS[paleta].lema}.` : 'Cada pantalla trae la suya.'}>
        <div role="radiogroup" aria-label="Paleta del fondo" className="flex flex-wrap items-center gap-2.5">
          <Muestra id={null} tema={tema} elegida={paleta === null} alElegir={() => setPaleta(null)} />
          {PALETA_IDS.map((id) => (
            <Muestra key={id} id={id} tema={tema} elegida={paleta === id} alElegir={() => setPaleta(id)} />
          ))}
        </div>
      </Fila>
      </div>
    </div>
  )
}
