import { Component, Suspense, use, useLayoutEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

import { GlassStyles } from '@/components/liquid-glass'
import { Fondo } from '~/fondo/fondo'
import { Marco } from '~/site/marco'
import { prefs } from '~/site/prefs'
import { iniciarApp } from '~/site/pwa'
import { cargar, useRuta } from '~/site/router'
import { esRuta, tituloDe } from '~/site/routes'
import { TIEMPOS, tokensCss } from '~/tokens'
import { instalarCanto } from '~/ui/canto'
import { instalarDesliza } from '~/ui/desliza'
import { sostenerVidrios } from '~/ui/vidrio-listo'

// Morphiq POS. Una sola página para /morphiqpos y /morphiqpos/<sección>.

// Los tokens (src/tokens.ts) como variables CSS, antes de pintar nada.
const estilo = document.createElement('style')
estilo.id = 'pos-tokens'
estilo.textContent = tokensCss()
document.head.append(estilo)

// La pantalla de entrada (index.html): el logo cubrió la espera del JS; se queda mientras sube el gradiente y se
// disuelve justo antes de que lleguen las tarjetas. En calma, un fundido corto al montar.
const arranque = document.getElementById('arranque')
if (arranque) {
  const calma = prefs().movimiento === 'calma'
  window.setTimeout(() => arranque.setAttribute('data-sale', ''), calma ? 0 : Math.max(0, TIEMPOS.revelarTarjetas - 180))
  window.setTimeout(() => arranque.remove(), calma ? 260 : TIEMPOS.revelarTarjetas + 520)
}

// La primera carga se arma sola: papel, gradiente que sube, tarjetas escalonadas y cifras que cuentan.
// Mientras dura, las entradas esperan a que el gradiente vaya en camino (--a-entra-base en app.css).
if (prefs().movimiento !== 'calma') {
  const raiz = document.documentElement
  raiz.setAttribute('data-primera', '')
  window.setTimeout(() => raiz.removeAttribute('data-primera'), TIEMPOS.revelar + 1900)
}

function Pantalla() {
  const k = useRuta()
  const Vista = use(cargar(k)).default
  // Cada vidrio de la pantalla que entra se deja ver cuando ya dibujó (ui/vidrio-listo.ts). Antes de pintar: el
  // primer cuadro ya los trae sostenidos.
  useLayoutEffect(() => sostenerVidrios(document.querySelector('main')), [k])
  return <Vista key={k} />
}

/** Si una pantalla falla al cargar o al pintarse, el marco sigue y se ofrece recargar. */
class Limite extends Component<{ children: ReactNode; en: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidUpdate(antes: { en: string }) {
    if (antes.en !== this.props.en && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-[1.5rem] font-light tracking-[-0.02em]">Esta pantalla no se pudo mostrar</h1>
        <p className="a-etiqueta">Recarga la página para intentarlo de nuevo.</p>
        <button type="button" className="a-boton" data-tono="primario" onClick={() => location.reload()}>
          Recargar
        </button>
        <pre className="max-w-full overflow-auto text-left font-mono text-[0.6875rem] text-tenue">{String(this.state.error?.message ?? this.state.error)}</pre>
      </div>
    )
  }
}

function App() {
  const k = useRuta()
  // El marco (encabezado, barra) se pinta antes que la pantalla, que espera su código: sus vidrios, desde el primero.
  useLayoutEffect(() => sostenerVidrios(document.body), [])
  return (
    <>
      <GlassStyles />
      <Fondo />
      <Marco>
        <Limite en={k}>
          <Suspense
            fallback={
              <div role="status" className="min-h-[70vh]">
                <span className="sr-only">Cargando la pantalla…</span>
              </div>
            }
          >
            <Pantalla />
          </Suspense>
        </Limite>
      </Marco>
    </>
  )
}

const k = location.pathname.replace(/^\/morphiqpos\/?/, '').replace(/\/+$/, '')
if (esRuta(k)) document.title = tituloDe(k)

// Sin StrictMode, como Liquid: el motor del vidrio vive fuera de React y no se monta dos veces.
instalarCanto()
instalarDesliza()
createRoot(document.getElementById('app')!).render(<App />)
// La app instalable: el service worker (fuera del .exe y del .apk) y el aviso de instalación (site/pwa.ts).
iniciarApp()
