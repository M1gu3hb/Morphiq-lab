import { useEffect, useState } from 'react'

import { canFx, prefersReducedMotion } from '@/originals/fx'
import { StatusPill } from '@/originals/parts'
import { cx } from '@/site/ui'

import { LevelTag, jumpTo } from './kit'
import { EFFECTS } from './meta'

// Lo de arriba de la página: cómo leer una reacción, en qué modo verás los efectos en este equipo y el
// índice de los doce (cada tarjeta baja a su sección).

type Modo = 'completo' | 'reducido' | 'sin-webgl' | null

/** Qué verá esta persona: los efectos completos, o el resultado sin animación (y por qué). */
export function useModo(): Modo {
  const [modo, setModo] = useState<Modo>(null)
  useEffect(() => {
    // Con la pestaña oculta `canFx` también dice que no: ahí no se puede saber y se da por completo.
    const leer = () => setModo(prefersReducedMotion() ? 'reducido' : canFx() || document.hidden ? 'completo' : 'sin-webgl')
    leer()
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    media.addEventListener('change', leer)
    return () => media.removeEventListener('change', leer)
  }, [])
  return modo
}

/** El modo de los efectos en este equipo, en una píldora. */
export function ModoPill({ className = '' }: { className?: string }) {
  const modo = useModo()
  if (!modo) return null
  const texto = {
    completo: 'Efectos activos en este equipo',
    reducido: 'Movimiento reducido: verás el resultado sin animación',
    'sin-webgl': 'Sin WebGL2: verás el resultado sin animación',
  }[modo]
  return (
    <StatusPill tone={modo === 'completo' ? 'ok' : 'warn'} className={className}>
      {texto}
    </StatusPill>
  )
}

const LECTURA = [
  {
    titulo: 'Dirección',
    texto: 'La reacción sale de lo que tocaste o de donde llega la noticia: el botón de cobrar, el contador de la cocina, la esquina del aviso.',
  },
  {
    titulo: 'Resultado',
    texto: 'El color lo dice y la forma lo confirma: el éxito gira completo y en verde; el error llega seco, corto y en rojo; el oro se reserva para celebrar.',
  },
  {
    titulo: 'Espera',
    texto: 'Mientras el sistema trabaja, la página se inclina hacia el control. No hace falta un spinner: la pantalla ya está esperando contigo.',
  },
]

/** Cómo leer una reacción: dirección, resultado y espera. */
export function Lectura() {
  return (
    <section aria-labelledby="lectura-titulo" className="flex flex-col gap-5">
      <h2 id="lectura-titulo" className="font-mono text-micro tracking-[0.14em] text-faint uppercase">
        Cómo se lee una reacción
      </h2>
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
        {LECTURA.map((l, i) => (
          <li key={l.titulo} className="flex flex-col gap-2 bg-background p-5 sm:p-6">
            <span className="font-mono text-caption text-faint">{String(i + 1).padStart(2, '0')}</span>
            <span className="text-body font-semibold text-foreground">{l.titulo}</span>
            <p className="text-body-sm text-pretty text-muted-foreground">{l.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** El índice: una tarjeta por efecto, con su número, el verbo, el nombre y cuánto mueve. */
export function Indice() {
  return (
    <nav aria-labelledby="indice-titulo" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="indice-titulo" className="font-mono text-micro tracking-[0.14em] text-faint uppercase">
          Los doce efectos
        </h2>
        <p className="text-caption text-faint">
          <span className="font-medium text-muted-foreground">Pantalla completa</span> para el momento del negocio, <span className="font-medium text-muted-foreground">regional</span> para un evento con peso,{' '}
          <span className="font-medium text-muted-foreground">local</span> para una herramienta.
        </p>
      </div>
      <ol className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {EFFECTS.map((e) => (
          <li key={e.id} className="flex">
            <a
              href={`#${e.id}`}
              onClick={(ev) => {
                if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return
                ev.preventDefault()
                jumpTo(e.id)
              }}
              className={cx(
                'group press flex w-full flex-col gap-3 rounded-xl border border-border bg-surface p-4 text-left',
                'hover:border-border-strong hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-mono text-caption text-faint">{e.index}</span>
                <LevelTag level={e.level} short className="h-5 bg-transparent px-0 text-micro text-faint" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-body font-semibold tracking-[-0.01em] text-foreground">{e.verb}</span>
                <span className="text-caption font-medium text-muted-foreground">{e.name}</span>
              </span>
              <span className="text-caption text-pretty text-faint">{e.summary}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
