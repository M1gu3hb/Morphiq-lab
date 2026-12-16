import { useSyncExternalStore } from 'react'

import type { Metodo } from '~/data/caja'
import { comandasIniciales, type Comanda } from '~/data/cocina'
import { COMANDA_EJEMPLO, MESA_EJEMPLO, resumenDe, totalDe, type Linea, type Opciones } from '~/data/menu'
import type { EstadoMesa } from '~/data/restaurante'
import { SALON_INICIAL, subyacente, type Mesa } from '~/data/salon'

// Lo que pasa en el turno mientras la página está abierta: el estado de las mesas, la mesa que se
// atiende, la comanda de cada una, lo que hay en cocina y lo cobrado. Vive en memoria (al recargar
// vuelve al ejemplo): es lo que une el mapa de mesas con tomar orden, cocina, cobrar y el corte.

export type Pago = { mesa: number; metodo: Metodo; total: number; propina: number }

export type Sesion = {
  mesas: readonly Mesa[]
  /** La mesa que se está atendiendo. */
  mesa: number
  comandas: Readonly<Record<number, readonly Linea[]>>
  /** Lo que cada mesa ya consumió sin detalle de platillos (las que no son la del ejemplo). */
  previo: Readonly<Record<number, number>>
  /** Las comandas de cocina, en curso y recién salidas. */
  cocina: readonly Comanda[]
  /** Lo cobrado desde que se abrió la página. */
  pagos: readonly Pago[]
}

let estado: Sesion = {
  mesas: SALON_INICIAL,
  mesa: MESA_EJEMPLO,
  comandas: { [MESA_EJEMPLO]: COMANDA_EJEMPLO },
  previo: Object.fromEntries(SALON_INICIAL.filter((m) => m.n !== MESA_EJEMPLO).map((m) => [m.n, m.consumo])),
  cocina: comandasIniciales(),
  pagos: [],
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

/** Lo que una mesa deja atrás al cambiar de estado: nada de lo anterior se arrastra. */
const LIMPIA: Partial<Mesa> = { comensales: 0, minutos: 0, consumo: 0, cuentaHace: undefined, espera: undefined, antes: undefined, llamada: undefined, unidaCon: undefined, motivo: undefined, cobrado: undefined, pagoHace: undefined }

const sinComanda = (...ns: number[]) => ({
  comandas: { ...estado.comandas, ...Object.fromEntries(ns.map((n) => [n, []])) },
  previo: { ...estado.previo, ...Object.fromEntries(ns.map((n) => [n, 0])) },
})

/**
 * Pasa una mesa a otro estado. Si está llamando o unida, el cambio se anota debajo (en `antes`): sigue
 * llamando o unida, y al atender o separar vuelve ya con su nuevo estado.
 */
function avanzar(m: Mesa, a: EstadoMesa, extra: Partial<Mesa> = {}): Mesa {
  return m.estado === 'llamando' || m.estado === 'unida' ? { ...m, antes: a, ...extra } : { ...m, estado: a, ...extra }
}
const cambiarA = (n: number, a: EstadoMesa, extra?: Partial<Mesa>) => estado.mesas.map((m) => (m.n === n ? avanzar(m, a, extra) : m))

/** Sienta gente en una mesa libre o reservada: queda «sentada», todavía sin pedir. */
export function abrirMesa(n: number, comensales: number, mesero: number) {
  poner({ ...estado, mesa: n, mesas: conMesa(n, { ...LIMPIA, estado: 'sentada', comensales, mesero, reserva: undefined }), ...sinComanda(n) })
}

export function liberarMesa(n: number) {
  poner({ ...estado, mesas: conMesa(n, { ...LIMPIA, estado: 'libre', reserva: undefined }), ...sinComanda(n) })
}

/** Deshace «Liberar reserva»: la mesa vuelve a como estaba, si nadie la ocupó entretanto. */
export function restaurarReserva(antes: Mesa) {
  const ahora = estado.mesas.find((m) => m.n === antes.n)
  if (ahora?.estado !== 'libre') return false
  poner({ ...estado, mesas: conMesa(antes.n, antes) })
  return true
}

/** Sale la comida: de «esperando» a «comiendo». */
export function servirMesa(n: number) {
  poner({ ...estado, mesas: cambiarA(n, 'comiendo', { espera: undefined }) })
}

export function pedirCuenta(n: number) {
  poner({ ...estado, mesas: cambiarA(n, 'cuenta', { cuentaHace: 0, espera: undefined }) })
}

/** La cuenta llega a la mesa: de «pidieron la cuenta» a «por cobrar». */
export function llevarCuenta(n: number) {
  poner({ ...estado, mesas: cambiarA(n, 'cobrar') })
}

/** Cobrada: la mesa (y su pareja, si estaba unida) pasa a «por limpiar» y suelta su comanda. */
export function cobrarMesa(n: number) {
  const m = estado.mesas.find((x) => x.n === n)
  const grupo = m?.unidaCon && estado.mesas.find((x) => x.n === m.unidaCon)?.unidaCon === n ? [n, m.unidaCon] : [n]
  const cobrado = consumoDe(estado, n)
  poner({ ...estado, mesas: estado.mesas.map((x) => (grupo.includes(x.n) ? { ...x, ...LIMPIA, estado: 'limpiar', cobrado: x.n === n ? cobrado : undefined, pagoHace: 0 } : x)), ...sinComanda(...grupo) })
}

/** Ya la limpiaron: vuelve a estar libre. */
export function limpiarMesa(n: number) {
  poner({ ...estado, mesas: conMesa(n, { ...LIMPIA, estado: 'libre' }) })
}

/** Piden al mesero (o se pasó el tiempo): la mesa guarda lo que era para volver a eso. */
export function llamar(n: number, motivo: 'mesero' | 'tiempo' = 'mesero') {
  const m = estado.mesas.find((x) => x.n === n)
  if (!m || m.estado === 'llamando' || m.estado === 'libre' || m.estado === 'reservada' || m.estado === 'limpiar' || m.estado === 'fuera') return
  poner({ ...estado, mesas: conMesa(n, { estado: 'llamando', antes: m.estado === 'unida' ? 'unida' : m.estado, llamada: { motivo, hace: 0 } }) })
}

/** El mesero atiende la llamada: la mesa vuelve a donde estaba. */
export function atender(n: number) {
  const m = estado.mesas.find((x) => x.n === n)
  if (m?.estado !== 'llamando') return
  poner({ ...estado, mesas: conMesa(n, { estado: m.antes ?? 'comiendo', antes: undefined, llamada: undefined }) })
}

/** Une una mesa con gente a una libre: las dos quedan «unidas» y comparten la cuenta de la primera. */
export function unirMesas(n: number, con: number) {
  const a = estado.mesas.find((x) => x.n === n)
  const b = estado.mesas.find((x) => x.n === con)
  if (!a || !b || b.estado !== 'libre' || a.estado === 'unida') return
  poner({
    ...estado,
    mesas: estado.mesas.map((x) =>
      x.n === n ? { ...x, antes: subyacente(x), estado: 'unida', unidaCon: con, llamada: undefined } : x.n === con ? { ...x, ...LIMPIA, estado: 'unida', antes: 'libre', unidaCon: n, mesero: a.mesero, comensales: Math.min(b.sillas, 2), minutos: a.minutos } : x,
    ),
  })
}

/** Separa un grupo: cada mesa vuelve a lo que era. La pareja que no tenía cuenta propia queda libre. */
export function separarMesas(n: number) {
  const m = estado.mesas.find((x) => x.n === n)
  if (m?.estado !== 'unida') return
  const grupo = [n, m.unidaCon]
  poner({
    ...estado,
    mesas: estado.mesas.map((x) => {
      if (!grupo.includes(x.n)) return x
      const vuelve = x.antes ?? 'comiendo'
      return vuelve === 'libre' ? { ...x, ...LIMPIA, estado: 'libre' } : { ...x, estado: vuelve, antes: undefined, unidaCon: undefined }
    }),
  })
}

/** Una mesa libre o por limpiar sale de servicio, con su motivo. */
export function ponerFuera(n: number, motivo: string) {
  poner({ ...estado, mesas: conMesa(n, { ...LIMPIA, estado: 'fuera', motivo }) })
}

export function quitarFuera(n: number) {
  poner({ ...estado, mesas: conMesa(n, { ...LIMPIA, estado: 'libre' }) })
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

/** Manda a cocina lo nuevo: sale una comanda con esas piezas. Devuelve cuántas piezas salieron. */
export function enviarACocina(n: number) {
  const lineas = lineasDe(estado, n)
  const nuevas = lineas.filter((l) => !l.enviada)
  const piezas = nuevas.reduce((s, l) => s + l.cantidad, 0)
  if (!piezas) return 0
  const comandas = { ...estado.comandas, [n]: lineas.map((l) => (l.enviada ? l : { ...l, enviada: true })) }
  const id = `s${++serie}`
  const comanda: Comanda = {
    id,
    mesa: n,
    mesero: estado.mesas.find((m) => m.n === n)?.mesero ?? 0,
    entro: Date.now(),
    piezas: nuevas.map((l) => ({ id: `${id}-${l.id}`, platillo: l.platillo, cantidad: l.cantidad, detalle: resumenDe(l), hecha: false })),
  }
  const siguiente = { ...estado, comandas, cocina: [...estado.cocina, comanda] }
  // Con comida pedida, la mesa pasa a «esperando» (lo mismo si ya comían y piden más).
  const pasa = (m: Mesa) => {
    const consumo = consumoDe(siguiente, n)
    const base = subyacente(m)
    return base === 'sentada' || base === 'comiendo' ? avanzar({ ...m, consumo }, 'esperando', { espera: 0 }) : { ...m, consumo }
  }
  poner({ ...siguiente, mesas: siguiente.mesas.map((m) => (m.n === n ? pasa(m) : m)) })
  return piezas
}

// ─── Cocina ─────────────────────────────────────────────────────────────────

const conComanda = (id: string, cambio: (c: Comanda) => Comanda) => estado.cocina.map((c) => (c.id === id ? cambio(c) : c))

/** Entra una comanda a cocina (las llegadas de ejemplo). */
export function entraComanda(c: Comanda) {
  poner({ ...estado, cocina: [...estado.cocina, c] })
}

/** Marca o desmarca una pieza como hecha. */
export function alternarPieza(comanda: string, pieza: string) {
  poner({ ...estado, cocina: conComanda(comanda, (c) => ({ ...c, piezas: c.piezas.map((p) => (p.id === pieza ? { ...p, hecha: !p.hecha } : p)) })) })
}

/** Una estación termina sus piezas de una comanda. */
export function terminarPiezas(comanda: string, piezas: readonly string[]) {
  poner({ ...estado, cocina: conComanda(comanda, (c) => ({ ...c, piezas: c.piezas.map((p) => (piezas.includes(p.id) ? { ...p, hecha: true } : p)) })) })
}

/** La comanda sale de cocina. */
export function sacarComanda(id: string) {
  poner({ ...estado, cocina: conComanda(id, (c) => ({ ...c, salio: Date.now(), piezas: c.piezas.map((p) => ({ ...p, hecha: true })) })) })
}

/** Se regresa a la cola una que salió por error. */
export function regresarComanda(id: string) {
  poner({ ...estado, cocina: conComanda(id, (c) => ({ ...c, salio: undefined })) })
}

// ─── Cobro ──────────────────────────────────────────────────────────────────

/** Registra un pago (una cuenta completa o una parte). */
export function registrarPago(pago: Pago) {
  poner({ ...estado, pagos: [...estado.pagos, pago] })
}
