import { Cancel01Icon, Moon02Icon, Settings01Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { Avisos } from '~/ui/aviso'
import { Ico } from '~/ui/base'

import { Ajustes } from './ajustes'
import { BarraFlotante } from './barra'
import { BotonPantallaCompleta } from './pantalla-completa'
import { usePrefs } from './prefs'
import { Enlace } from './router'
import { calentarTema, girarTema } from './tema'

// El marco de Aura: una cabecera ligera (marca, tema y ajustes), la pantalla y la barra flotante.
// La cabecera y la barra no entran ni salen con las pantallas: son lo que se queda.

function HojaAjustes() {
  const [abierta, setAbierta] = useState(false)
  const id = useId()
  const hoja = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!abierta) return
    hoja.current?.focus({ preventScroll: true })
    const cerrar = () => {
      setAbierta(false)
      boton.current?.focus({ preventScroll: true })
    }
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && cerrar()
    const fuera = (e: PointerEvent) => {
      const t = e.target as Node
      if (!hoja.current?.contains(t) && !boton.current?.contains(t)) setAbierta(false)
    }
    window.addEventListener('keydown', tecla)
    window.addEventListener('pointerdown', fuera)
    return () => {
      window.removeEventListener('keydown', tecla)
      window.removeEventListener('pointerdown', fuera)
    }
  }, [abierta])

  return (
    <div className="relative">
      <button ref={boton} type="button" className="a-redondo" aria-label="Ajustes de Aura" aria-expanded={abierta} aria-controls={id} onClick={() => setAbierta((a) => !a)}>
        <Ico icon={abierta ? Cancel01Icon : Settings01Icon} size={18} />
      </button>
      {abierta && (
        <div
          ref={hoja}
          id={id}
          role="dialog"
          aria-label="Ajustes de Aura"
          tabIndex={-1}
          className="a-flotante a-hoja fixed inset-x-3 top-[4.75rem] z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-ficha px-5 py-2 outline-none sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-3 sm:w-[25rem]"
        >
          <Ajustes />
        </div>
      )}
    </div>
  )
}

function Cabecera() {
  const { tema } = usePrefs()
  const oscuro = tema === 'dark'
  return (
    <header className="a-columna relative z-30 flex h-[4.5rem] items-center justify-between gap-4">
      <div className="flex min-w-0 items-baseline gap-3">
        <Enlace a="" className="flex items-center gap-2.5 rounded-full text-[1.0625rem] font-medium tracking-[-0.02em] outline-offset-4">
          <span aria-hidden className="a-orbe size-[1.125rem] rounded-full" />
          <span translate="no">Aura</span>
        </Enlace>
        <a href="/" className="a-etiqueta hidden rounded-full outline-offset-4 transition-colors duration-200 hover:text-tinta sm:block">
          <span translate="no">Morphiq Lab</span> · 004
        </a>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className="a-redondo" aria-label={oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro cálido'} onPointerEnter={(e) => calentarTema(e.currentTarget)} onFocus={(e) => calentarTema(e.currentTarget)} onClick={(e) => girarTema(oscuro ? 'light' : 'dark', e.currentTarget)}>
          <Ico icon={oscuro ? Sun03Icon : Moon02Icon} size={18} />
        </button>
        <BotonPantallaCompleta />
        <HojaAjustes />
      </div>
    </header>
  )
}

export function Marco({ children }: { children: ReactNode }) {
  return (
    <div className="a-app">
      <a href="#contenido" className="a-boton sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-[70]" data-tono="primario" data-talla="chico">
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido" tabIndex={-1} className="a-columna pb-36">
        {children}
      </main>
      <BarraFlotante />
      <Avisos />
    </div>
  )
}
