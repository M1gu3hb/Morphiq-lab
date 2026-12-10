import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, Cancel01Icon, Menu01Icon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { useCallback, useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { CATALOG, PAGES } from '../docs/catalog'
import { column } from './chrome'
import { Link, hrefOf, keyOf, usePath } from './router'
import { ROUTES, type Section } from './routes'
import { turnTheme, useTheme, warmTheme } from './theme'
import { cx } from './ui'

// La cabecera y el pie de /liquid. Planos a propósito: el vidrio vive en las demos y en los momentos que
// lo merecen (el interruptor de tema gira la página entera, como en el sitio original). Del original vienen
// sus movimientos: el dock con una píldora que se desliza entre secciones y el panel de «Guía» bajo él,
// la cabecera transparente sobre la portada que se vuelve esmerilada al bajar, y la hoja del teléfono que cae.

export const NAV: { key: string; label: string; section: Section }[] = [
  { key: 'componentes', label: 'Componentes', section: 'docs' },
  { key: 'efectos', label: 'Efectos', section: 'originals' },
  { key: 'pos', label: 'POS', section: 'originals' },
  { key: 'crm', label: 'CRM', section: 'originals' },
  { key: 'patrones', label: 'Patrones', section: 'originals' },
  { key: 'labs', label: 'Labs', section: 'labs' },
]

/** Lo que abre «Guía»: las páginas para empezar y los créditos, cada una con una línea. */
const SUMMARY: Record<string, string> = {
  introduction: 'Vidrio para React: copias un archivo y obtienes lo que ves en la demo.',
  installation: 'Con la CLI de shadcn o copiando la carpeta a mano.',
  layout: 'Dónde va el vidrio, una sola altura por fila y qué revisar al final.',
  ai: 'Documentación para máquinas: los asistentes instalan los componentes reales.',
}
const GUIDE = [
  ...PAGES.filter((p) => p.group === 'start').map((p) => ({ key: p.slug, title: p.title, text: SUMMARY[p.slug] ?? '' })),
  { key: 'creditos', title: 'Créditos y licencias', text: 'De dónde viene cada pieza y qué licencia tiene.' },
]
const GUIDE_KEYS = new Set(GUIDE.map((g) => g.key))

/** El apartado de la cabecera al que pertenece una ruta: 'guia', una clave de NAV o null. */
function sectionOf(key: string): string | null {
  if (GUIDE_KEYS.has(key)) return 'guia'
  const route = ROUTES[key]
  if (!route) return null
  if (route.section === 'docs') return 'componentes'
  if (route.section === 'labs') return 'labs'
  if (route.section === 'originals') return key
  return null
}

/** Mantiene algo en la página mientras anima su salida: true desde que se abre hasta `ms` después de cerrarse. */
function usePresence(open: boolean, ms: number) {
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)
  useEffect(() => {
    if (open) return
    const id = window.setTimeout(() => setPresent(false), ms)
    return () => window.clearTimeout(id)
  }, [open, ms])
  return open || present
}

function ThemeSwitch() {
  const [theme] = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      aria-label={next === 'dark' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
      title={next === 'dark' ? 'Tema oscuro' : 'Tema claro'}
      onPointerEnter={warmTheme}
      onFocus={warmTheme}
      onClick={(e) => turnTheme(next, e.currentTarget)}
      className="press grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <HugeiconsIcon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} className="size-[18px]" />
    </button>
  )
}

// ── Dock ──

/** Dónde está la píldora; null hasta que el puntero o el foco llegan al dock. */
type Hl = { x: number; w: number; instant: boolean }

const dockItem = 'press relative z-10 flex h-8 cursor-pointer items-center gap-1 rounded-full px-3.5 text-ui whitespace-nowrap'
const tone = (on: boolean) => (on ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground')

/**
 * Las secciones en una píldora, con un resaltado que se desliza a la que está bajo el puntero o con el foco
 * (salta sin animar si estaba oculto). «Guía» abre su panel al posarse en ella, al presionarla o con ↓; Escape,
 * un toque fuera o salir con el foco lo cierran. ← y → recorren el dock; ↑ y ↓, el panel.
 */
function Dock({ section, path }: { section: string | null; path: string }) {
  const [hl, setHl] = useState<Hl | null>(null)
  const [pointerIn, setPointerIn] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  const [open, setOpen] = useState(false)
  const present = usePresence(open, 170)
  const trigger = useRef<HTMLButtonElement>(null)
  const item = useRef<HTMLLIElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const openedByHover = useRef(0)
  const panelId = useId()

  // El resaltado se ve mientras el puntero o el foco están en el dock, o con el panel abierto.
  const shown = !!hl && (pointerIn || focusIn || open)
  const shownRef = useRef(shown)
  shownRef.current = shown

  // Los elementos se posicionan contra la lista, así que offsetLeft es a donde se desliza.
  const moveTo = useCallback((el: HTMLElement | null | undefined) => {
    if (el) setHl({ x: el.offsetLeft, w: el.offsetWidth, instant: !shownRef.current })
  }, [])
  const follow = {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse') moveTo(e.currentTarget)
    },
    onFocus: (e: FocusEvent<HTMLElement>) => moveTo(e.currentTarget),
  }

  const clear = () => window.clearTimeout(timer.current)
  const later = (fn: () => void, ms: number) => {
    clear()
    timer.current = window.setTimeout(fn, ms)
  }
  const show = (byHover = false) => {
    clear()
    openedByHover.current = byHover ? performance.now() : 0
    setOpen(true)
    moveTo(trigger.current)
  }
  const hide = (refocus = false) => {
    clear()
    setOpen(false)
    if (refocus) trigger.current?.focus()
  }

  // Una página nueva lo cierra; un toque fuera del panel y de «Guía», también.
  useEffect(() => hide(), [path])
  useEffect(() => {
    if (!open) return
    const down = (e: globalThis.PointerEvent) => {
      if (!item.current?.contains(e.target as Node)) hide()
    }
    document.addEventListener('pointerdown', down)
    return () => document.removeEventListener('pointerdown', down)
  }, [open])
  useEffect(() => clear, [])

  const links = () => [...(panel.current?.querySelectorAll<HTMLElement>('a') ?? [])]
  const focusFirst = () => requestAnimationFrame(() => links()[0]?.focus())

  // ← → Inicio Fin entre los elementos del dock (no dentro del panel).
  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-dock]')]
    const i = items.indexOf(e.target as HTMLElement)
    if (i < 0) return
    const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : null
    if (to === null) return
    e.preventDefault()
    items[Math.max(0, Math.min(items.length - 1, to))]?.focus()
  }
  // ↑ ↓ dentro del panel; ↑ desde el primero vuelve a «Guía».
  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const all = links()
    const i = all.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') all[Math.min(all.length - 1, i + 1)]?.focus()
    else if (i <= 0) trigger.current?.focus()
    else all[i - 1]?.focus()
  }

  return (
    <nav
      aria-label="Secciones"
      onFocus={() => setFocusIn(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusIn(false)
      }}
    >
      <ul
        onPointerEnter={() => setPointerIn(true)}
        onPointerLeave={() => setPointerIn(false)}
        onKeyDown={onListKey}
        className="relative flex list-none items-center rounded-full border border-border bg-surface/70 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <li
          aria-hidden
          role="presentation"
          className={cx(
            'pointer-events-none absolute inset-y-1 left-0 rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)] motion-reduce:transition-opacity',
            hl?.instant ? 'transition-opacity duration-150' : 'transition-[translate,width,opacity] duration-[220ms,220ms,150ms] ease-(--ease-drawer)',
          )}
          style={{ translate: `${hl?.x ?? 0}px 0`, width: hl?.w ?? 0, opacity: shown ? 1 : 0 }}
        />
        <li
          ref={item}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse' && open) clear()
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') later(() => setOpen(false), 150)
          }}
          onBlur={(e) => {
            if (open && !e.currentTarget.contains(e.relatedTarget as Node)) hide()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open) {
              e.stopPropagation()
              hide(true)
            }
          }}
        >
          <button
            ref={trigger}
            type="button"
            data-dock=""
            aria-expanded={open}
            aria-controls={present ? panelId : undefined}
            aria-current={section === 'guia' ? 'true' : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return
              moveTo(e.currentTarget)
              if (!open) later(() => show(true), 80)
            }}
            onFocus={(e) => moveTo(e.currentTarget)}
            onClick={() => {
              // Abierto al posarse hace un instante: el clic que llega después lo deja abierto.
              if (open && performance.now() - openedByHover.current < 500) return
              if (open) hide()
              else show()
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                show()
                focusFirst()
              }
            }}
            className={cx(dockItem, 'group', open ? 'text-foreground' : tone(section === 'guia'))}
          >
            Guía
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              aria-hidden
              data-open={open || undefined}
              className="size-3 opacity-60 data-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
            />
          </button>
          {present && (
            // Bajo el dock, alineado con «Guía»; el relleno de arriba es el puente del puntero hasta el panel.
            <div className="absolute top-full left-0 z-50 pt-2.5">
              <div
                ref={panel}
                id={panelId}
                data-state={open ? 'open' : 'closed'}
                onKeyDown={onPanelKey}
                className="dock-panel w-[min(400px,calc(100vw-2rem))] origin-top-left overflow-hidden rounded-[18px] border border-border bg-surface shadow-[0_16px_48px_-12px_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.05)]"
              >
                <ul className="flex flex-col gap-0.5 p-2">
                  {GUIDE.map((g) => (
                    <li key={g.key}>
                      <Link
                        to={hrefOf(g.key)}
                        aria-current={keyOf(path) === g.key ? 'page' : undefined}
                        onClick={() => hide()}
                        className="flex flex-col gap-1 rounded-lg px-3 py-2.5 transition-colors duration-100 hover:bg-muted hover:duration-0 focus-visible:bg-muted aria-[current=page]:bg-muted"
                      >
                        <span className="text-ui leading-none font-medium text-foreground">{g.title}</span>
                        <span className="text-ui leading-snug text-muted-foreground">{g.text}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </li>
        {NAV.map((n) => (
          <li key={n.key}>
            <Link
              to={hrefOf(n.key)}
              data-dock=""
              aria-current={keyOf(path) === n.key ? 'page' : section === n.key ? 'true' : undefined}
              {...follow}
              className={cx(dockItem, tone(section === n.key))}
            >
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// ── Teléfono ──

const row =
  'flex h-11 items-center justify-between gap-3 rounded-lg px-3 text-body text-foreground transition-colors duration-150 hover:bg-muted aria-[current]:bg-muted aria-[current]:font-medium'
const group = 'px-3 pb-2 text-caption font-medium text-muted-foreground'

/** La hoja del teléfono: cubre la pantalla bajo la cabecera, cae 12 px con desenfoque y sube al cerrarse. */
function Sheet({ id, open, section, path }: { id: string; open: boolean; section: string | null; path: string }) {
  const present = usePresence(open, 180)
  if (!present) return null
  const here = keyOf(path)
  const mark = (key: string, inSection = false) => (here === key ? 'page' : inSection ? 'true' : undefined)
  return (
    <div
      id={id}
      data-state={open ? 'open' : 'closed'}
      className="menu-sheet fixed inset-x-0 top-[calc(4rem+1px)] bottom-0 overflow-y-auto overscroll-contain bg-background lg:hidden"
    >
      <nav aria-label="Menú" className={`${column} flex min-h-full flex-col gap-7 px-4 pt-6 pb-10`}>
        <div className="flex flex-col">
          <p className={group}>Secciones</p>
          {NAV.map((n) => (
            <Link key={n.key} to={hrefOf(n.key)} aria-current={mark(n.key, section === n.key)} className={row}>
              {n.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col">
          <p className={group}>Guía</p>
          {GUIDE.map((g) => (
            <Link key={g.key} to={hrefOf(g.key)} aria-current={mark(g.key)} className={row}>
              {g.title}
            </Link>
          ))}
        </div>
        <div className="flex flex-col">
          <p className={group}>Componentes</p>
          {CATALOG.map((p) => (
            <Link key={p.slug} to={hrefOf(p.slug)} aria-current={mark(p.slug)} className={row}>
              {p.title}
              <span className="font-mono text-micro text-faint">{p.verb}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}

// ── Cabecera ──

export function Header() {
  const path = usePath()
  const key = keyOf(path)
  const section = sectionOf(key)
  const home = key === ''
  const [open, setOpen] = useState(false)
  const sheetId = useId()

  // Transparente sobre la portada; un material en cuanto la página pasa por debajo.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  // La hoja se cierra al cambiar de página, con Escape y al ensanchar la ventana hasta el dock.
  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    if (!open) return
    const esc = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const mq = matchMedia('(min-width: 64rem)')
    const wide = () => mq.matches && setOpen(false)
    addEventListener('keydown', esc)
    mq.addEventListener('change', wide)
    // Lo que queda detrás de la hoja no se alcanza con Tab ni con un lector de pantalla.
    const behind = [...document.querySelectorAll<HTMLElement>('#app > main, #app > footer')]
    behind.forEach((el) => (el.inert = true))
    return () => {
      removeEventListener('keydown', esc)
      mq.removeEventListener('change', wide)
      behind.forEach((el) => (el.inert = false))
    }
  }, [open])

  const material = open ? 'bg-background' : scrolled || !home ? 'bg-background/80 backdrop-blur-xl backdrop-saturate-150' : 'bg-transparent'

  return (
    <header className="sticky top-0 z-40 border-b border-rail">
      {/* El material es una capa aparte: un backdrop-filter en la cabecera la haría el bloque contenedor de la hoja fija. */}
      <div aria-hidden className={cx('absolute inset-0 -z-10 transition-[background-color] duration-200', material)} />
      <div className={`${column} flex h-16 items-center gap-2 border-x-transparent px-4 sm:gap-3 sm:px-5`}>
        <a href="/" className="press flex shrink-0 items-center gap-2.5 rounded-lg" aria-label="Morphiq Lab — ver la librería">
          <img src="/brand/morphiq-logo-sm.webp" alt="Morphiq" width="750" height="211" className="h-[22px] w-auto dark:brightness-100" />
          <span className="brand-tag max-[419px]:hidden">LAB</span>
        </a>
        <span aria-hidden className="text-faint">/</span>
        <Link to={hrefOf('')} className="flex min-w-0 items-baseline gap-0.5 overflow-hidden rounded-md text-[15px] tracking-[-0.01em] whitespace-nowrap text-foreground">
          <span className="font-light">Liquid</span>
          <span className="font-semibold">Animations</span>
        </Link>
        <div className="ml-auto hidden lg:block">
          <Dock section={section} path={path} />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-2">
          <ThemeSwitch />
          <button
            type="button"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls={open ? sheetId : undefined}
            onClick={() => setOpen((o) => !o)}
            className="press grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} className="size-[18px]" />
          </button>
        </div>
      </div>
      <Sheet id={sheetId} open={open} section={section} path={path} />
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-rail">
      <div className={`${column} flex flex-col gap-6 px-5 py-10 sm:flex-row sm:items-start sm:justify-between`}>
        <div className="flex max-w-[52ch] flex-col gap-2">
          <p className="font-mono text-caption tracking-[0.14em] text-muted-foreground uppercase">© Astral Morphiq Systems · EXP·002</p>
          <p className="text-body-sm text-muted-foreground">
            El vidrio es <a className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground" href="https://github.com/bilalgursen/liquid-glass" rel="noopener">Liquid Glass UI</a> de Bilal
            Abdullah Gürşen (licencia MIT), copiado sin cambios. Lo demás —el laboratorio, las ideas para POS, CRM y apps— es de Morphiq.{' '}
            <Link to={hrefOf('creditos')} className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground">
              Créditos y licencias
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-body-sm text-muted-foreground">
          <a href="/" className="hover:text-foreground">Librería</a>
          <Link to={hrefOf('componentes')} className="hover:text-foreground">Componentes</Link>
          <Link to={hrefOf('labs')} className="hover:text-foreground">Labs</Link>
          <a href="https://morphiq.com.mx" rel="noopener" className="hover:text-foreground">morphiq.com.mx</a>
        </div>
      </div>
    </footer>
  )
}

/** Página de ancho de columna con su relleno. */
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${column} px-4 py-10 sm:px-8 sm:py-14 ${className}`}>{children}</div>
}
