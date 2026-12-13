import { useSyncExternalStore } from 'react'

import { COMANDA_EJEMPLO, MESA_EJEMPLO, totalDe, type Linea, type Opciones } from '~/data/menu'
import { SALON_INICIAL, type Mesa } from '~/data/salon'

// Lo que pasa en el turno mientras la página está abierta: el estado de las mesas, la mesa que se
// atiende y la comanda de cada una. Vive en memoria (al recargar vuelve al ejemplo): es lo que une
// el mapa de mesas con tomar orden y cobrar.

export type Sesion = {
  mesas: readonly Mesa[]
  /** La mesa que se está atendiendo. */
  mesa: number
  comandas: Readonly<Record<number, readonly Linea[]>>
  /** Lo que cada mesa ya consumió sin detalle de platillos (las que no son la del ejemplo). */
  previo: Readonly<Record<number, number>>
}

let estado: Sesion = {
  mesas: SALON_INICIAL,
  mesa: MESA_EJEMPLO,
  comandas: { [MESA_EJEMPLO]: COMANDA_EJEMPLO },
  previo: Object.fromEntries(SALON_INICIAL.filter((m) => m.n !== MESA_EJEMPLO).map((m) => [m.n, m.consumo])),
}
const oyentes = new Set<() => void>()
function poner(siguiente: Sesion) {
  estado = siguiente
  oyentes.forEach((o) => o())
}
const suscribir = (o: () => void) => {
  oyentes.add(o)
  return () => void oyentes.delete(o)
}

export const sesion = () => estado
export const useSesion = () => useSyncExternalStore(suscribir, sesion)

const conMesa = (n: number, cambio: Partial<Mesa>) => estado.mesas.map((m) => (m.n === n ? { ...m, ...cambio } : m))

export const lineasDe = (s: Sesion, n: number) => s.comandas[n] ?? []
/** Todo lo consumido en la mesa: lo previo sin detalle más su comanda. */
export const consumoDe = (s: Sesion, n: number) => (s.previo[n] ?? 0) + totalDe(lineasDe(s, n))

export function elegirMesa(n: number) {
  if (n !== estado.mesa) poner({ ...estado, mesa: n })
}

/** Sienta gente en una mesa libre o reservada. */
export function abrirMesa(n: number, comensales: number, mesero: number) {
  poner({ ...estado, mesa: n, mesas: conMesa(n, { estado: 'ocupada', comensales, mesero, minutos: 0, consumo: 0, cuentaHace: undefined }), comandas: { ...estado.comandas, [n]: [] }, previo: { ...estado.previo, [n]: 0 } })
}

export function liberarMesa(n: number) {
  poner({ ...estado, mesas: conMesa(n, { estado: 'libre', comensales: 0, minutos: 0, consumo: 0, cuentaHace: undefined, reserva: undefined }), comandas: { ...estado.comandas, [n]: [] }, previo: { ...estado.previo, [n]: 0 } })
}

export function pedirCuenta(n: number) {
  poner({ ...estado, mesas: conMesa(n, { estado: 'cuenta', cuentaHace: 0 }) })
}

let serie = 0
const mismas = (a: Opciones, b: Opciones) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort())

/** Agrega a la comanda. Si ya hay una línea igual sin enviar, le suma; si no, abre una nueva. */
export function agregar(n: number, platillo: string, opciones: Opciones, cantidad = 1, nota?: string) {
  const lineas = lineasDe(estado, n)
  const igual = lineas.find((l) => !l.enviada && l.platillo === platillo && (l.nota ?? '') === (nota ?? '') && mismas(l.opciones, opciones))
  const siguientes = igual ? lineas.map((l) => (l === igual ? { ...l, cantidad: l.cantidad + cantidad } : l)) : [...lineas, { id: `n${++serie}`, platillo, cantidad, opciones, nota, enviada: false }]
  poner({ ...estado, comandas: { ...estado.comandas, [n]: siguientes } })
}

/** Cambia la cantidad de una línea sin enviar; en cero, la quita. */
export function cambiarCantidad(n: number, id: string, cantidad: number) {
  const siguientes = lineasDe(estado, n).flatMap((l) => (l.id !== id ? [l] : cantidad <= 0 ? [] : [{ ...l, cantidad }]))
  poner({ ...estado, comandas: { ...estado.comandas, [n]: siguientes } })
}

/** Manda a cocina lo nuevo. Devuelve cuántas piezas salieron. */
export function enviarACocina(n: number) {
  const lineas = lineasDe(estado, n)
  const piezas = lineas.reduce((s, l) => s + (l.enviada ? 0 : l.cantidad), 0)
  if (!piezas) return 0
  const comandas = { ...estado.comandas, [n]: lineas.map((l) => (l.enviada ? l : { ...l, enviada: true })) }
  const siguiente = { ...estado, comandas }
  poner({ ...siguiente, mesas: siguiente.mesas.map((m) => (m.n === n ? { ...m, consumo: consumoDe(siguiente, n) } : m)) })
  return piezas
}
