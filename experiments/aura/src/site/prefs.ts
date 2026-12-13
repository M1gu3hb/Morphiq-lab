import { useSyncExternalStore } from 'react'

import type { Movimiento, PaletaId, Tema } from '~/tokens'

// Lo que el visitante elige en Aura y se recuerda: tema, intensidad de movimiento, paleta fija (o la de
// cada pantalla), cómo se pinta el fondo y con qué transición se cambia de pantalla.
// El tema y el movimiento ya están puestos en <html> antes de pintar (assets/head.js).

export type ModoFondo = 'auto' | 'webgl' | 'css'
export type Transicion = 'gradiente' | 'liquida'
/** La barra flotante: vidrio del kit que mira la página en cada cuadro, vidrio que la mira al moverse, o cristal lechoso de CSS. */
export type VidrioBarra = 'vivo' | 'quieto' | 'cristal'

export type Prefs = {
  tema: Tema
  movimiento: Movimiento
  /** `null`: cada pantalla usa su paleta. */
  paleta: PaletaId | null
  fondo: ModoFondo
  transicion: Transicion
  barra: VidrioBarra
}

const CLAVE = {
  tema: 'morphiq-aura-tema',
  movimiento: 'morphiq-aura-movimiento',
  paleta: 'morphiq-aura-paleta',
  fondo: 'morphiq-aura-fondo',
  transicion: 'morphiq-aura-transicion',
  barra: 'morphiq-aura-barra',
} as const

const guardado = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const guardar = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k)
    else localStorage.setItem(k, v)
  } catch {}
}

const raiz = () => document.documentElement
const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

function leer(): Prefs {
  const d = raiz()
  const mov = d.getAttribute('data-movimiento')
  const paleta = guardado(CLAVE.paleta)
  const fondo = guardado(CLAVE.fondo)
  const barra = guardado(CLAVE.barra)
  return {
    tema: d.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    movimiento: mov === 'calma' || mov === 'viva' ? mov : 'normal',
    paleta: paleta === 'lima' || paleta === 'electrico' || paleta === 'cielo' || paleta === 'brasa' || paleta === 'uva' || paleta === 'humo' ? paleta : null,
    fondo: fondo === 'webgl' || fondo === 'css' ? fondo : 'auto',
    transicion: guardado(CLAVE.transicion) === 'liquida' ? 'liquida' : 'gradiente',
    barra: barra === 'quieto' || barra === 'cristal' ? barra : 'vivo',
  }
}

let actual: Prefs | null = null
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((o) => o())

export const prefs = (): Prefs => (actual ??= leer())

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (cb) => {
      oyentes.add(cb)
      return () => oyentes.delete(cb)
    },
    prefs,
    prefs,
  )
}

/** Escucha los cambios fuera de React (el fondo de malla). Devuelve lo que deja de escuchar. */
export function alCambiarPrefs(cb: () => void) {
  oyentes.add(cb)
  return () => void oyentes.delete(cb)
}

const BARRA = { light: '#f6f7f4', dark: '#17120f' }

export function setTema(tema: Tema) {
  const d = raiz()
  d.setAttribute('data-theme', tema)
  d.style.colorScheme = tema
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.setAttribute('content', BARRA[tema])
  guardar(CLAVE.tema, tema)
  actual = { ...prefs(), tema }
  avisar()
}

/** Con `prefers-reduced-motion` la intensidad se queda en «calma»: lo pide el sistema. */
export const movimientoForzado = () => reducido()

export function setMovimiento(movimiento: Movimiento) {
  const efectivo = reducido() ? 'calma' : movimiento
  raiz().setAttribute('data-movimiento', efectivo)
  guardar(CLAVE.movimiento, movimiento)
  actual = { ...prefs(), movimiento: efectivo }
  avisar()
}

export function setPaleta(paleta: PaletaId | null) {
  guardar(CLAVE.paleta, paleta)
  actual = { ...prefs(), paleta }
  avisar()
}

export function setFondo(fondo: ModoFondo) {
  guardar(CLAVE.fondo, fondo === 'auto' ? null : fondo)
  actual = { ...prefs(), fondo }
  avisar()
}

export function setTransicion(transicion: Transicion) {
  guardar(CLAVE.transicion, transicion === 'gradiente' ? null : transicion)
  actual = { ...prefs(), transicion }
  avisar()
}

export function setBarra(barra: VidrioBarra) {
  guardar(CLAVE.barra, barra === 'vivo' ? null : barra)
  actual = { ...prefs(), barra }
  avisar()
}

/** Si lo que se mueve puede moverse: ni «calma» ni pestaña oculta. */
export const seMueve = () => prefs().movimiento !== 'calma' && document.visibilityState === 'visible'
