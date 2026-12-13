import { COMANDA_EJEMPLO, MESA_EJEMPLO, totalDe } from './menu'
import { AHORA, MESAS, MESEROS, type EstadoMesa } from './restaurante'

// El plano de ejemplo de Morphiq POS: 22 mesas en tres zonas. Los estados salen de MESAS (los mismos que cuenta el
// dashboard); aquí se les da lugar, forma, sillas y lo que pasa en cada una. Todo es de mentira.

export type Zona = 'salon' | 'terraza' | 'barra'
export type Forma = 'redonda' | 'cuadrada' | 'larga' | 'banco'

export const ZONAS: Record<Zona, { nombre: string }> = {
  salon: { nombre: 'Salón' },
  terraza: { nombre: 'Terraza' },
  barra: { nombre: 'Barra' },
}

/** El plano mide 100 × 62 unidades; cada mesa da su centro y su tamaño en esas unidades. */
export const PLANO = { ancho: 100, alto: 62 } as const

export type Mesa = {
  n: number
  zona: Zona
  forma: Forma
  sillas: number
  x: number
  y: number
  w: number
  h: number
  estado: EstadoMesa
  /** Quien la atiende (índice en MESEROS). */
  mesero: number
  comensales: number
  /** Minutos desde que se sentaron. */
  minutos: number
  /** Lo consumido hasta ahora, con IVA. */
  consumo: number
  /** Minutos desde que pidieron la cuenta. */
  cuentaHace?: number
  reserva?: { hora: string; nombre: string; personas: number }
}

type Lugar = [zona: Zona, forma: Forma, sillas: number, x: number, y: number]

const TAMANO: Record<Forma, (sillas: number) => [number, number]> = {
  redonda: (s) => (s <= 2 ? [9, 9] : [11, 11]),
  cuadrada: () => [11, 11],
  larga: (s) => (s >= 8 ? [20, 10.5] : [16, 10.5]),
  banco: () => [7, 7],
}

const LUGARES: Lugar[] = [
  ['salon', 'redonda', 4, 10, 10],
  ['salon', 'redonda', 4, 24, 10],
  ['salon', 'cuadrada', 4, 38, 10],
  ['salon', 'redonda', 2, 51, 10],
  ['salon', 'larga', 6, 13, 29],
  ['salon', 'cuadrada', 4, 31, 29],
  ['salon', 'larga', 8, 47, 29],
  ['salon', 'redonda', 4, 10, 49],
  ['salon', 'redonda', 2, 23.5, 49],
  ['salon', 'cuadrada', 4, 37, 49],
  ['salon', 'redonda', 4, 51, 49],
  ['terraza', 'redonda', 4, 71, 10],
  ['terraza', 'redonda', 4, 84.5, 10],
  ['terraza', 'redonda', 2, 95, 10],
  ['terraza', 'larga', 6, 73.5, 27],
  ['terraza', 'cuadrada', 4, 91, 27],
  ['terraza', 'redonda', 2, 70, 42],
  ['terraza', 'redonda', 4, 84, 42],
  ['barra', 'banco', 1, 68.5, 55],
  ['barra', 'banco', 1, 77.5, 55],
  ['barra', 'banco', 1, 86.5, 55],
  ['barra', 'banco', 1, 95.5, 55],
]

// Lo que pasa en cada mesa ocupada: [comensales, minutos, consumo]. La del ejemplo de «Tomar orden»
// consume justo lo que suma su comanda (ver menu.ts).
const VIVAS: Record<number, [number, number, number]> = {
  1: [4, 52, 2140],
  2: [3, 18, 612],
  3: [4, 74, 3286.5],
  [MESA_EJEMPLO]: [6, 38, totalDe(COMANDA_EJEMPLO)],
  6: [2, 9, 236],
  8: [4, 63, 2475],
  10: [4, 27, 1342],
  11: [3, 81, 2068],
  12: [4, 44, 1986],
  14: [2, 31, 874],
  15: [5, 22, 1520],
  18: [4, 12, 590],
  19: [1, 67, 742],
  21: [1, 15, 268],
}
const RESERVAS: Record<number, { hora: string; nombre: string; personas: number }> = {
  7: { hora: '20:30', nombre: 'Familia Robles', personas: 8 },
  17: { hora: '20:00', nombre: 'Daniela Ortiz', personas: 2 },
}
const CUENTA_HACE: Record<number, number> = { 3: 6, 11: 2, 19: 9 }

export const SALON_INICIAL: readonly Mesa[] = LUGARES.map(([zona, forma, sillas, x, y], i) => {
  const n = i + 1
  const estado = MESAS[i].estado
  const [w, h] = TAMANO[forma](sillas)
  const viva = VIVAS[n]
  return {
    n,
    zona,
    forma,
    sillas,
    x,
    y,
    w,
    h,
    estado,
    mesero: (n * 3) % MESEROS.length,
    comensales: viva?.[0] ?? 0,
    minutos: viva?.[1] ?? 0,
    consumo: viva?.[2] ?? 0,
    cuentaHace: CUENTA_HACE[n],
    reserva: RESERVAS[n],
  }
})

/** «Se sentaron a las 18:58»: la hora fija del ejemplo menos los minutos que llevan. */
export function horaDeLlegada(minutos: number) {
  const t = AHORA.hora * 60 + AHORA.minuto - minutos
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export const ESTADOS: Record<EstadoMesa, { nombre: string; plural: string }> = {
  libre: { nombre: 'Libre', plural: 'libres' },
  ocupada: { nombre: 'Ocupada', plural: 'ocupadas' },
  cuenta: { nombre: 'Por cobrar', plural: 'por cobrar' },
  reservada: { nombre: 'Reservada', plural: 'reservadas' },
}
