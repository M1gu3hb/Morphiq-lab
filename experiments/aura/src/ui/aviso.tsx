import { Cancel01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useSyncExternalStore } from 'react'

import { Ico, type IconoDe } from './base'

// Avisos: cápsulas de cristal que bajan desde arriba, dicen qué pasó y se van solas. Se lanzan desde
// cualquier parte con `avisar()`; `<Avisos />` va una sola vez en el marco.

export type Aviso = {
  id: number
  titulo: string
  detalle?: string
  tono?: 'bien' | 'alerta' | 'mal'
  icono?: IconoDe
  /** Un botón dentro del aviso, para deshacer lo que se acaba de hacer. */
  accion?: { texto: string; alHacer: () => void }
  /** Ya va de salida (se funde antes de quitarse). */
  sale?: boolean
}

const DURA = 4200
// Con algo que deshacer se queda más: hay que alcanzar a leerlo y a tocarlo.
const DURA_ACCION = 7000
const SALIDA = 220
const MAXIMO = 3

let lista: readonly Aviso[] = []
let serie = 0
const oyentes = new Set<() => void>()
const poner = (l: readonly Aviso[]) => {
  lista = l
  oyentes.forEach((o) => o())
}

export function cerrarAviso(id: number) {
  if (!lista.some((a) => a.id === id && !a.sale)) return
  poner(lista.map((a) => (a.id === id ? { ...a, sale: true } : a)))
  window.setTimeout(() => poner(lista.filter((a) => a.id !== id)), SALIDA)
}

export function avisar(a: Omit<Aviso, 'id' | 'sale'>) {
  const id = ++serie
  const vivos = lista.filter((x) => !x.sale)
  // Si ya hay muchos, el más viejo se va.
  if (vivos.length >= MAXIMO) cerrarAviso(vivos[0].id)
  poner([...lista, { ...a, id }])
  return id
}

const COLOR = { bien: 'var(--a-bien)', alerta: 'var(--a-alerta)', mal: 'var(--a-mal)' } as const
const FONDO = { bien: 'var(--a-bien-fondo)', alerta: 'var(--a-alerta-fondo)', mal: 'var(--a-mal-fondo)' } as const

function Uno({ aviso }: { aviso: Aviso }) {
  // Se va solo; el reloj se detiene mientras el puntero o el foco estén encima.
  useEffect(() => {
    if (aviso.sale) return
    const dura = aviso.accion ? DURA_ACCION : DURA
    let t = window.setTimeout(() => cerrarAviso(aviso.id), dura)
    const el = document.getElementById(`aviso-${aviso.id}`)
    const pausa = () => window.clearTimeout(t)
    const sigue = () => {
      window.clearTimeout(t)
      t = window.setTimeout(() => cerrarAviso(aviso.id), dura / 2)
    }
    el?.addEventListener('pointerenter', pausa)
    el?.addEventListener('pointerleave', sigue)
    el?.addEventListener('focusin', pausa)
    el?.addEventListener('focusout', sigue)
    return () => {
      window.clearTimeout(t)
      el?.removeEventListener('pointerenter', pausa)
      el?.removeEventListener('pointerleave', sigue)
      el?.removeEventListener('focusin', pausa)
      el?.removeEventListener('focusout', sigue)
    }
  }, [aviso.id, aviso.sale, aviso.accion])

  const tono = aviso.tono ?? 'bien'
  return (
    <div id={`aviso-${aviso.id}`} role="status" className="a-aviso a-flotante" data-sale={aviso.sale ? '' : undefined}>
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full" style={{ color: COLOR[tono], background: FONDO[tono] }}>
        <Ico icon={aviso.icono ?? Tick02Icon} size={18} stroke={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.9375rem] leading-snug font-medium">{aviso.titulo}</span>
        {aviso.detalle && <span className="a-etiqueta block">{aviso.detalle}</span>}
      </span>
      {aviso.accion && (
        <button
          type="button"
          className="a-aviso-accion"
          onClick={() => {
            aviso.accion!.alHacer()
            cerrarAviso(aviso.id)
          }}
        >
          {aviso.accion.texto}
        </button>
      )}
      <button type="button" className="a-aviso-cierra" aria-label="Cerrar aviso" onClick={() => cerrarAviso(aviso.id)}>
        <Ico icon={Cancel01Icon} size={15} />
      </button>
    </div>
  )
}

export function Avisos() {
  const avisos = useSyncExternalStore(
    (o) => {
      oyentes.add(o)
      return () => void oyentes.delete(o)
    },
    () => lista,
  )
  // Los avisos van en la capa superior del navegador (popover), para quedar encima de una hoja abierta.
  // Si un aviso nuevo llega con un diálogo modal a la vista, el contenedor se vuelve a subir.
  const ref = useRef<HTMLDivElement>(null)
  const ultimo = avisos.length ? avisos[avisos.length - 1].id : 0
  useEffect(() => {
    const el = ref.current
    if (!el || typeof el.showPopover !== 'function') return
    if (!el.hasAttribute('popover')) el.setAttribute('popover', 'manual')
    const abierto = el.matches(':popover-open')
    if (!ultimo) {
      if (abierto) el.hidePopover()
      return
    }
    if (abierto && document.querySelector('dialog:modal')) el.hidePopover()
    if (!el.matches(':popover-open')) el.showPopover()
  }, [ultimo])
  return (
    <div ref={ref} className="a-avisos" role="region" aria-label="Avisos">
      {avisos.map((a) => (
        <Uno key={a.id} aviso={a} />
      ))}
    </div>
  )
}
