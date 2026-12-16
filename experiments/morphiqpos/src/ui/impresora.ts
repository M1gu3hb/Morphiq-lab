import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

// La impresora de tickets, como un estado con ida y vuelta. La vista (ui/impresion.tsx) sólo dibuja lo que
// la impresora confirma; nunca da un ticket por impreso porque la animación terminó.
//
//   lista ─imprimir→ enviando ─empezó→ imprimiendo ─terminó→ impreso ─imprimir→ enviando …
//                        └────────falló────────┴→ fallo ─reintentar→ enviando
//
// · `enviando`: el trabajo va en camino; la impresora todavía no mueve papel.
// · `imprimiendo`: la impresora aceptó el trabajo y está sacando papel.
// · `impreso`: cortó el papel; el ticket salió completo.
// · `fallo`: se detuvo y dice por qué (`sinConexion`, `tapaAbierta`, `sinPapel`). Si ya había papel afuera,
//   la vista lo regresa a la ranura; «Reintentar» manda el mismo trabajo otra vez.
//
// Aquí la impresora es simulada y el panel elige qué contesta. En el POS se conecta la real pasando otra
// `Impresora` a `useImpresora`: recibe el trabajo y llama `empezo`, `termino` o `fallo` cuando el aparato lo
// confirme (por ejemplo, con el estado ASB de ESC/POS o la respuesta del servicio de impresión).
// Un aviso que llega fuera de orden se ignora, y uno que llega sin `empezo` (impresoras que sólo avisan al
// final) también vale: la vista saca el papel y luego corta.

/** Por qué se detuvo, en el orden en que la impresora lo descubre: no contesta, tiene la tapa abierta o se acabó el rollo a medio ticket. */
export type FalloImpresora = 'sinConexion' | 'tapaAbierta' | 'sinPapel'
export const FALLOS_IMPRESORA: readonly FalloImpresora[] = ['sinConexion', 'tapaAbierta', 'sinPapel']

export type FaseImpresora = 'lista' | 'enviando' | 'imprimiendo' | 'impreso' | 'fallo'

/** Un ticket que se manda a imprimir. `ms` es lo que tarda el papel en salir: lo calcula quien lo dibuja (`msDeImpresion`). */
export type TrabajoImpresion = Readonly<{ id: string; ms: number }>

export type EstadoImpresora = Readonly<{
  fase: FaseImpresora
  fallo: FalloImpresora | null
  trabajo: TrabajoImpresion | null
  /** 1 en el primer envío de un trabajo; sube con cada «Reintentar». */
  intento: number
  /**
   * La vista ya enseñó el desenlace: el ticket cayó completo o el papel volvió a la ranura. Una térmica de
   * verdad confirma antes de que el papel termine de salir en pantalla; mientras tanto la vista sigue diciendo
   * «Imprimiendo…» y el botón sigue ocupado. Sin vista, usa `fase` y no esto.
   */
  vistaLista: boolean
}>

/** Lo que la impresora contesta, cuando lo sabe. */
export type AvisosImpresora = {
  /** Aceptó el trabajo y empezó a sacar papel. */
  empezo(): void
  /** Cortó: el ticket salió completo. */
  termino(): void
  /** Se detuvo. */
  fallo(f: FalloImpresora): void
}

/** El contrato con el aparato: imprime y devuelve cómo cancelar (la vista se fue, o se mandó otro trabajo). */
export type Impresora = {
  nombre: string
  imprimir(trabajo: TrabajoImpresion, avisos: AvisosImpresora, intento: number): () => void
}

/** Lo que tarda en salir un ticket de `renglones` líneas: una térmica real va más rápido, pero así se alcanza a leer. */
export const msDeImpresion = (renglones: number) => Math.round(420 + 105 * renglones)

// ─── La impresora simulada ──────────────────────────────────────────────────

/** Lo que contesta la impresora simulada: imprimir bien o uno de los fallos. Lo elige el panel. */
export type Simulacion = 'imprime' | FalloImpresora
export const SIMULACIONES: readonly Simulacion[] = ['imprime', ...FALLOS_IMPRESORA]

const CLAVE = 'morphiqpos-impresora'
const leer = (): Simulacion => {
  try {
    const v = localStorage.getItem(CLAVE)
    return SIMULACIONES.includes(v as Simulacion) ? (v as Simulacion) : 'imprime'
  } catch {
    return 'imprime'
  }
}
let simulacion: Simulacion | null = null
const oyentes = new Set<() => void>()
const actual = () => (simulacion ??= leer())

export function setSimulacion(v: Simulacion) {
  simulacion = v
  try {
    if (v === 'imprime') localStorage.removeItem(CLAVE)
    else localStorage.setItem(CLAVE, v)
  } catch {}
  oyentes.forEach((f) => f())
}
export const useSimulacion = () =>
  useSyncExternalStore(
    (f) => (oyentes.add(f), () => oyentes.delete(f)),
    actual,
    () => 'imprime' as Simulacion,
  )

// ─── El ancho del rollo ─────────────────────────────────────────────────────
// 80 mm (el de siempre en una barra) o 58 mm (las portátiles y las de mostrador chicas). Cambia el ancho del papel
// en pantalla y la composición del logo del ticket. Se guarda con la impresora: es del aparato, no del gusto.

export type Papel = '80' | '58'
export const PAPELES: readonly Papel[] = ['80', '58']
const CLAVE_PAPEL = 'morphiqpos-papel'
let papel: Papel | null = null
const leerPapel = (): Papel => {
  try {
    return localStorage.getItem(CLAVE_PAPEL) === '58' ? '58' : '80'
  } catch {
    return '80'
  }
}
const papelActual = () => (papel ??= leerPapel())
export function setPapel(v: Papel) {
  papel = v
  try {
    if (v === '80') localStorage.removeItem(CLAVE_PAPEL)
    else localStorage.setItem(CLAVE_PAPEL, v)
  } catch {}
  oyentes.forEach((f) => f())
}
export const usePapel = () =>
  useSyncExternalStore(
    (f) => (oyentes.add(f), () => oyentes.delete(f)),
    papelActual,
    () => '80' as Papel,
  )

/** Lo que tarda el trabajo en llegar y la impresora en contestar. */
const ENVIO = 650
/** Sin conexión, la espera dura lo que un POS aguanta antes de rendirse. */
const SIN_RESPUESTA = 2400

/**
 * La impresora de la barra, simulada: contesta lo que diga el panel. Al reintentar imprime bien, como si ya
 * se hubiera puesto el rollo o cerrado la tapa (así se ve la vuelta completa sin ir al panel).
 */
export const impresoraSimulada: Impresora = {
  nombre: 'Impresora de la barra',
  imprimir(t, a, intento) {
    const sim = intento > 1 ? 'imprime' : actual()
    const relojes: number[] = []
    const luego = (ms: number, f: () => void) => void relojes.push(window.setTimeout(f, ms))
    if (sim === 'imprime') {
      luego(ENVIO, a.empezo)
      luego(ENVIO + t.ms + 140, a.termino)
    } else if (sim === 'sinPapel') {
      // El rollo se acaba a medio ticket: ya hay papel afuera cuando avisa.
      luego(ENVIO, a.empezo)
      luego(ENVIO + t.ms * 0.46, () => a.fallo('sinPapel'))
    } else if (sim === 'tapaAbierta') luego(ENVIO * 0.7, () => a.fallo('tapaAbierta'))
    else luego(SIN_RESPUESTA, () => a.fallo('sinConexion'))
    return () => relojes.forEach((r) => window.clearTimeout(r))
  },
}

// ─── El estado ──────────────────────────────────────────────────────────────

const LISTA: EstadoImpresora = { fase: 'lista', fallo: null, trabajo: null, intento: 0, vistaLista: true }
let serie = 0
/** Un trabajo nuevo: cada uno lleva su id para que los avisos de uno viejo no muevan al nuevo. */
export const trabajoNuevo = (ms: number): TrabajoImpresion => ({ id: `t${++serie}`, ms })

export type ControlImpresora = EstadoImpresora & {
  /** Hay un trabajo en camino o la vista todavía lo está enseñando: no se manda otro. */
  ocupada: boolean
  imprimir(trabajo: TrabajoImpresion): void
  reintentar(): void
  /** Deja la impresora en `lista` y cancela lo que iba en camino. */
  cerrar(): void
  /** Lo llama la vista (ui/impresion.tsx) cuando terminó de enseñar `impreso` o `fallo`. */
  vistaTermino(): void
}

export function useImpresora(impresora: Impresora = impresoraSimulada): ControlImpresora {
  const [estado, setEstado] = useState<EstadoImpresora>(LISTA)
  const cancelar = useRef<(() => void) | null>(null)
  const parar = () => {
    cancelar.current?.()
    cancelar.current = null
  }
  useEffect(() => parar, [])

  const mandar = useCallback(
    (trabajo: TrabajoImpresion, intento: number) => {
      parar()
      let vivo = true
      // Cada aviso sólo cuenta para su trabajo y su intento, y sólo desde las fases donde tiene sentido.
      const si = (de: readonly FaseImpresora[], a: (e: EstadoImpresora) => EstadoImpresora) =>
        setEstado((e) => (vivo && e.trabajo?.id === trabajo.id && e.intento === intento && de.includes(e.fase) ? a(e) : e))
      setEstado({ fase: 'enviando', fallo: null, trabajo, intento, vistaLista: false })
      const fin = impresora.imprimir(
        trabajo,
        {
          empezo: () => si(['enviando'], (e) => ({ ...e, fase: 'imprimiendo' })),
          termino: () => si(['enviando', 'imprimiendo'], (e) => ({ ...e, fase: 'impreso' })),
          fallo: (f) => si(['enviando', 'imprimiendo'], (e) => ({ ...e, fase: 'fallo', fallo: f })),
        },
        intento,
      )
      cancelar.current = () => {
        vivo = false
        fin()
      }
    },
    [impresora],
  )

  const { fase, vistaLista } = estado
  return {
    ...estado,
    ocupada: fase === 'enviando' || fase === 'imprimiendo' || ((fase === 'impreso' || fase === 'fallo') && !vistaLista),
    // Imprimir otra vez después de un fallo es reintentar el mismo ticket (cuenta como otro intento).
    imprimir: (t) => (estado.trabajo && fase === 'fallo' ? mandar(estado.trabajo, estado.intento + 1) : mandar(t, 1)),
    reintentar: () => {
      if (estado.trabajo && fase === 'fallo') mandar(estado.trabajo, estado.intento + 1)
    },
    cerrar: () => {
      parar()
      setEstado(LISTA)
    },
    vistaTermino: () => setEstado((e) => (e.fase === 'impreso' || e.fase === 'fallo' ? (e.vistaLista ? e : { ...e, vistaLista: true }) : e)),
  }
}
