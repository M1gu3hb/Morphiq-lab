import { COCINA } from './restaurante'
import { opcionesDe, platillo, resumenDe, type Categoria, type Opciones } from './menu'

// La cocina de ejemplo de Morphiq POS: tres estaciones y las comandas que están en curso a las 19:40.

export type Estacion = 'brasa' | 'linea' | 'barra'

export const ESTACIONES: Record<Estacion, { nombre: string }> = {
  brasa: { nombre: 'Brasa' },
  linea: { nombre: 'Línea' },
  barra: { nombre: 'Barra' },
}

const DE: Record<Categoria, Estacion> = { entradas: 'linea', brasa: 'brasa', mar: 'linea', tacos: 'brasa', postres: 'linea', bebidas: 'barra' }

export const estacionDe = (platilloId: string) => DE[platillo(platilloId).categoria]

export type Pieza = {
  id: string
  platillo: string
  cantidad: number
  /** Lo que cocina tiene que leer: término, sin cebolla, la nota del mesero. */
  detalle: string
  hecha: boolean
}

export type Comanda = {
  id: string
  mesa: number
  /** Quien la mandó (índice en MESEROS). */
  mesero: number
  /** Cuándo entró, en ms de reloj. */
  entro: number
  piezas: readonly Pieza[]
  /** Cuándo salió de cocina; sin esto, sigue en curso. */
  salio?: number
}

/** Minutos: hasta `bien` va en tiempo, hasta `meta` hay que apurarse, después va atrasada. */
export const RITMO = { bien: 8, meta: COCINA.meta } as const

export type Urgencia = 'bien' | 'alerta' | 'mal'

export const urgenciaDe = (segundos: number): Urgencia => (segundos >= RITMO.meta * 60 ? 'mal' : segundos >= RITMO.bien * 60 ? 'alerta' : 'bien')

/** «11:40» a partir de segundos. */
export const reloj = (segundos: number) => `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`

type Receta = [platillo: string, cantidad: number, opciones?: Opciones, nota?: string, hecha?: boolean]

let serie = 0

export function comandaDe(mesa: number, mesero: number, haceSegundos: number, recetas: readonly Receta[]): Comanda {
  const id = `c${++serie}`
  return {
    id,
    mesa,
    mesero,
    entro: Date.now() - haceSegundos * 1000,
    piezas: recetas.map(([plat, cantidad, opciones, nota, hecha], k) => ({
      id: `${id}-${k}`,
      platillo: plat,
      cantidad,
      detalle: resumenDe({ platillo: plat, opciones: { ...opcionesDe(platillo(plat)), ...opciones }, nota }),
      hecha: !!hecha,
    })),
  }
}

/** Lo que hay en curso al abrir: de la más vieja a la más nueva. */
export const comandasIniciales = (): Comanda[] => [
  comandaDe(12, 1, 15 * 60 + 42, [
    ['ribeye', 2, { termino: ['tres'] }, undefined, true],
    ['arrachera', 1, { termino: ['medio'], sin: ['cebolla'] }],
    ['pulpo', 1, undefined, undefined, true],
  ]),
  comandaDe(2, 0, 9 * 60 + 10, [
    ['taco-ribeye', 2],
    ['taco-lechon', 1, { picante: ['bravo'] }],
    ['guacamole', 1, undefined, undefined, true],
    ['cerveza', 3, undefined, 'Dos IPA y una stout', true],
  ]),
  comandaDe(8, 2, 6 * 60 + 5, [
    ['aguachile', 2],
    ['tostada', 2, { sin: ['cebolla'] }],
    ['pescado', 1, { picante: ['suave'] }, 'Alergia a la nuez'],
  ]),
  comandaDe(14, 3, 3 * 60 + 30, [
    ['esquites', 2],
    ['sopa', 1, { sin: ['lacteos'] }],
    ['margarita', 2],
  ]),
  comandaDe(21, 4, 72, [
    ['flan', 2],
    ['churros', 1],
    ['cafe', 3],
  ]),
  comandaDe(18, 0, 35, [
    ['tuetano', 1, { extras: ['tortillas'] }],
    ['pollo', 1, { picante: ['bravo'] }],
    ['mezcal', 2],
  ]),
]

/** Las que van llegando mientras la pantalla está abierta. */
export const LLEGADAS: readonly { mesa: number; mesero: number; recetas: readonly Receta[] }[] = [
  { mesa: 10, mesero: 2, recetas: [['queso', 1, { extras: ['aguacate'] }], ['taco-camaron', 2], ['jamaica', 2]] },
  { mesa: 1, mesero: 3, recetas: [['betabel', 1], ['ribeye', 1, { termino: ['rojo'] }], ['cerveza', 2]] },
  { mesa: 6, mesero: 1, recetas: [['nieve', 2], ['cafe', 2]] },
  { mesa: 15, mesero: 4, recetas: [['taco-hongos', 3], ['guacamole', 1, { picante: ['suave'] }], ['margarita', 1]] },
]
