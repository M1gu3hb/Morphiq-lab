import { useSyncExternalStore } from 'react'

import { momento } from '~/momentos'

// El estado de apertura del panel de personalización. Vive fuera de React para que lo abran el engrane de la
// cabecera y la tarjeta del índice, y para recordar a quién devolverle el foco al cerrar.

let abierto = false
let origen: HTMLElement | null = null
const oyentes = new Set<() => void>()
const poner = (v: boolean) => {
  if (abierto === v) return
  abierto = v
  momento(v ? 'abrir' : 'cerrar')
  oyentes.forEach((o) => o())
}

export function abrirPanel() {
  const a = document.activeElement
  origen = a instanceof HTMLElement && a !== document.body ? a : null
  poner(true)
}

export function cerrarPanel() {
  poner(false)
  // El foco vuelve a quien lo abrió (el engrane o el botón del índice).
  const destino = origen?.isConnected ? origen : document.getElementById('a-engrane')
  destino?.focus({ preventScroll: true })
  origen = null
}

export const alternarPanel = () => (abierto ? cerrarPanel() : abrirPanel())

export const panelAbierto = () => abierto

export function usePanelAbierto() {
  return useSyncExternalStore(
    (cb) => {
      oyentes.add(cb)
      return () => oyentes.delete(cb)
    },
    panelAbierto,
    () => false,
  )
}
