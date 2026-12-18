import { useSyncExternalStore } from 'react'

import type { Metodo } from '~/data/caja'
import { comandasIniciales, faseDeComanda, hechasDe, idDeRonda, pendiente, piezasDeLineas, RONDA_EJEMPLO, type Comanda, type FalloEnvio } from '~/data/cocina'
import { COMANDA_EJEMPLO, MESA_EJEMPLO, totalDe, type Linea, type Opciones } from '~/data/menu'
import type { EstadoMesa } from '~/data/restaurante'
import { SALON_INICIAL, subyacente, type CocinaDeMesa, type Mesa } from '~/data/salon'

import type { Fase } from './idavuelta'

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
  /** Las comandas de cocina: las que van en camino, las que se cocinan, las del pase y las ya servidas. Nunca se borran. */
  cocina: readonly Comanda[]
  /** Lo cobrado desde que se abrió la página. */
  pagos: readonly Pago[]
}

// ─── Lo que cada mesa tiene en cocina ───────────────────────────────────────
// Se deriva de las comandas cada vez que algo cambia, y se guarda en la mesa: así el mapa, el selector de mesas y lo
// que dice el lector de pantalla lo traen sin preguntar por la cocina.

/** Qué ronda le importa primero al mesero: la que no llegó, la que ya puede llevar, la que va en camino, y luego las demás. */
const PRIMERO: Record<Fase, number> = { fallo: 0, listo: 1, enviando: 2, encurso: 3, recibido: 4 }

function resumenDeCocina(cocina: readonly Comanda[], n: number): { cocina?: CocinaDeMesa; desde?: number } {
  let mejor: Comanda | undefined
  let desde: number | undefined
  for (const c of cocina) {
    if (c.mesa !== n || !pendiente(c)) continue
    if (desde === undefined || c.entro < desde) desde = c.entro
    if (!mejor || PRIMERO[faseDeComanda(c)] < PRIMERO[faseDeComanda(mejor)]) mejor = c
  }
  if (!mejor) return {}
  const fase = faseDeComanda(mejor)
  return { desde, cocina: { ronda: mejor.id, fase, hechas: hechasDe(mejor), total: mejor.piezas.length, desde: fase === 'listo' ? mejor.salio! : mejor.entro } }
}

const mismaCocina = (a?: CocinaDeMesa, b?: CocinaDeMesa) => a === b || (!!a && !!b && a.ronda === b.ronda && a.fase === b.fase && a.hechas === b.hechas && a.total === b.total && a.desde === b.desde)

/** Pone en cada mesa lo que tiene en cocina y, si espera su comida, los minutos que lleva desde que salió la comanda. */
function conCocina(s: Sesion): Sesion {
  let cambio = false
  const ahora = Date.now()
  const mesas = s.mesas.map((m) => {
    const r = resumenDeCocina(s.cocina, m.n)
    const espera = subyacente(m) === 'esperando' && r.desde !== undefined ? Math.max(0, Math.floor((ahora - r.desde) / 60_000)) : m.espera
    if (mismaCocina(m.cocina, r.cocina) && espera === m.espera) return m
    cambio = true
    return { ...m, cocina: r.cocina, espera }
  })
  return cambio ? { ...s, mesas } : s
}

let estado: Sesion = conCocina({
  mesas: SALON_INICIAL,
  mesa: MESA_EJEMPLO,
  comandas: { [MESA_EJEMPLO]: COMANDA_EJEMPLO.map((l) => ({ ...l, ronda: RONDA_EJEMPLO })) },
  previo: Object.fromEntries(SALON_INICIAL.filter((m) => m.n !== MESA_EJEMPLO).map((m) => [m.n, m.consumo])),
  cocina: comandasIniciales(),
  pagos: [],
})
const oyentes = new Set<() => void>()
function poner(siguiente: Sesion) {
  estado = conCocina(siguiente)
  oyentes.forEach((o) => o())
}
const suscribir = (o: () => void) => {
  oyentes.add(o)
  return () => void oyentes.delete(o)
}
/** Para lo que vive fuera de React (la cocina simulada): avisa cada vez que cambia el turno. */
export const alCambiarSesion = suscribir
/** Vuelve a contar los minutos de espera de las mesas (los relojes de cocina avanzan solos; los del mapa, con esto). */
export const latir = () => poner({ ...estado })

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

/** Sirve lo que una mesa tenía en cocina: sus comandas quedan servidas y, si esperaba su comida, pasa a «comiendo». */
export function servirMesa(n: number) {
  const ahora = Date.now()
  const cocina = estado.cocina.map((c) => (c.mesa === n && pendiente(c) && !c.envio ? cerrada(c, ahora) : c))
  const m = estado.mesas.find((x) => x.n === n)
  poner({ ...estado, cocina, mesas: m && subyacente(m) === 'esperando' ? cambiarA(n, 'comiendo', { espera: undefined }) : estado.mesas })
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
  // Lo que quedara en cocina de una mesa que ya pagó se da por servido: no se queda esperando a nadie.
  const ahora = Date.now()
  const cocina = estado.cocina.map((c) => (grupo.includes(c.mesa) && pendiente(c) ? cerrada(c, ahora) : c))
  poner({ ...estado, cocina, mesas: estado.mesas.map((x) => (grupo.includes(x.n) ? { ...x, ...LIMPIA, estado: 'limpiar', cobrado: x.n === n ? cobrado : undefined, pagoHace: 0 } : x)), ...sinComanda(...grupo) })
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

// ─── La comanda va a cocina y vuelve ────────────────────────────────────────
// Mandar no es «ya quedó»: la comanda sale con `envio` en camino y aquí espera a que cocina conteste. Quién contesta
// (la cocina simulada, site/cocina-simulada.ts) llama a `llegoComanda` o a `falloEnvio`; lo que se toca en la
// pantalla de Cocina (tomarla, tachar, sacarla) mueve el mismo estado, y el mesero lo ve en su comanda y en su mesa.

/** El id que llevará la siguiente ronda de una mesa: lo por enviar ya es esa pieza en pantalla, antes de mandarla. */
export const rondaAbierta = (s: Sesion, n: number) => idDeRonda(n, s.cocina.filter((c) => c.mesa === n).length + 1)
/** Las rondas de una mesa que el mesero todavía sigue (de la más vieja a la más nueva). */
export const rondasDe = (s: Sesion, n: number) => s.cocina.filter((c) => c.mesa === n && pendiente(c))

/** Con comida pedida, la mesa que no pedía pasa a «esperando». La que ya come sigue comiendo: su ronda se ve en su marca. */
const alPedir = (m: Mesa, consumo = m.consumo): Mesa => (subyacente(m) === 'sentada' ? avanzar({ ...m, consumo }, 'esperando', { espera: 0 }) : { ...m, consumo })

/** Manda a cocina lo nuevo, como una ronda. Devuelve la ronda que salió (todavía en camino), o `null` si no había nada. */
export function enviarACocina(n: number): { id: string; piezas: number } | null {
  const lineas = lineasDe(estado, n)
  const nuevas = lineas.filter((l) => !l.enviada)
  const piezas = nuevas.reduce((s, l) => s + l.cantidad, 0)
  if (!piezas) return null
  const id = rondaAbierta(estado, n)
  const comandas = { ...estado.comandas, [n]: lineas.map((l) => (l.enviada ? l : { ...l, enviada: true, ronda: id })) }
  const comanda: Comanda = {
    id,
    mesa: n,
    mesero: estado.mesas.find((m) => m.n === n)?.mesero ?? 0,
    entro: Date.now(),
    piezas: piezasDeLineas(id, nuevas),
    envio: { fase: 'enviando', intento: 1 },
    propia: true,
  }
  const siguiente = { ...estado, comandas, cocina: [...estado.cocina, comanda] }
  poner({ ...siguiente, mesas: siguiente.mesas.map((m) => (m.n === n ? alPedir(m, consumoDe(siguiente, n)) : m)) })
  return { id, piezas }
}

const conComanda = (id: string, cambio: (c: Comanda) => Comanda) => estado.cocina.map((c) => (c.id === id ? cambio(c) : c))
const cambiarComanda = (id: string, cambio: (c: Comanda) => Comanda) => poner({ ...estado, cocina: conComanda(id, cambio) })

/** Cocina contestó que la tiene. Si ya la tenía de un intento anterior (su respuesta se perdió), no se duplica. */
export function llegoComanda(id: string) {
  cambiarComanda(id, (c) => {
    if (!c.envio) return c
    const ahora = Date.now()
    return { ...c, envio: undefined, yaEstaba: c.llego !== undefined || undefined, llego: c.llego ?? ahora, supo: ahora }
  })
}

/** Llegó a cocina, pero la respuesta no volvió: cocina la tiene y quien la mandó todavía no lo sabe. */
export function llegoSinAvisar(id: string) {
  cambiarComanda(id, (c) => (c.llego === undefined ? { ...c, llego: Date.now() } : c))
}

/** No se supo que llegara: se queda en quien la mandó, con su porqué, lista para reintentar. */
export function falloEnvio(id: string, fallo: FalloEnvio) {
  cambiarComanda(id, (c) => (c.envio?.fase === 'enviando' ? { ...c, envio: { ...c.envio, fase: 'fallo', fallo } } : c))
}

/** Manda otra vez LA MISMA comanda (mismo id): cocina la reconoce y no la hace dos veces. */
export function reintentarEnvio(id: string) {
  cambiarComanda(id, (c) => (c.envio?.fase === 'fallo' ? { ...c, envio: { fase: 'enviando', intento: c.envio.intento + 1 } } : c))
}

// ─── Cocina ─────────────────────────────────────────────────────────────────

/** Tocar una comanda es tomarla: desde ahí «la vieron». */
const tomada = (c: Comanda, ahora = Date.now()): Comanda => (c.vista ? c : { ...c, vista: ahora })
/** Servida: salió, con todo hecho, y ya está en la mesa. */
const cerrada = (c: Comanda, ahora: number): Comanda => ({ ...c, envio: undefined, llego: c.llego ?? ahora, vista: c.vista ?? ahora, salio: c.salio ?? ahora, servida: ahora, piezas: c.piezas.map((p) => (p.hecha ? p : { ...p, hecha: true })) })

/** Entra a cocina la comanda de otro mesero (las llegadas de ejemplo): su mesa, si aún no pedía, queda esperando. */
export function entraComanda(c: Comanda) {
  poner({ ...estado, cocina: [...estado.cocina, c], mesas: estado.mesas.map((m) => (m.n === c.mesa ? alPedir(m) : m)) })
}

/** Alguien en cocina toma la comanda («Empezar»). */
export function tomarComanda(id: string) {
  cambiarComanda(id, (c) => tomada(c))
}

/** Marca o desmarca una pieza como hecha. */
export function alternarPieza(comanda: string, pieza: string) {
  cambiarComanda(comanda, (c) => ({ ...tomada(c), piezas: c.piezas.map((p) => (p.id === pieza ? { ...p, hecha: !p.hecha } : p)) }))
}

/** Una estación termina sus piezas de una comanda. */
export function terminarPiezas(comanda: string, piezas: readonly string[]) {
  cambiarComanda(comanda, (c) => ({ ...tomada(c), piezas: c.piezas.map((p) => (piezas.includes(p.id) ? { ...p, hecha: true } : p)) }))
}

/** La comanda sale de cocina: queda en el pase, lista para servir. */
export function sacarComanda(id: string) {
  const ahora = Date.now()
  cambiarComanda(id, (c) => ({ ...tomada(c, ahora), salio: ahora, piezas: c.piezas.map((p) => ({ ...p, hecha: true })) }))
}

/** Se regresa a la cola una que salió por error. */
export function regresarComanda(id: string) {
  cambiarComanda(id, (c) => ({ ...c, salio: undefined, servida: undefined }))
}

/** El mesero llevó esta ronda a su mesa. Si era lo que esperaban para empezar a comer, la mesa pasa a «comiendo». */
export function servirComanda(id: string) {
  const c = estado.cocina.find((x) => x.id === id)
  if (!c || c.servida) return
  const ahora = Date.now()
  const cocina = conComanda(id, (x) => cerrada(x, ahora))
  const m = estado.mesas.find((x) => x.n === c.mesa)
  const quedan = cocina.some((x) => x.mesa === c.mesa && pendiente(x))
  poner({ ...estado, cocina, mesas: m && subyacente(m) === 'esperando' && !quedan ? cambiarA(c.mesa, 'comiendo', { espera: undefined }) : estado.mesas })
}

// ─── Cobro ──────────────────────────────────────────────────────────────────

/** Registra un pago (una cuenta completa o una parte). */
export function registrarPago(pago: Pago) {
  poner({ ...estado, pagos: [...estado.pagos, pago] })
}
