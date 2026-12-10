import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Menu01Icon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { column } from './chrome'
import { Link, hrefOf, keyOf, usePath } from './router'
import { ROUTES, type Section } from './routes'
import { turnTheme, useTheme, warmTheme } from './theme'
import { cx } from './ui'

// La cabecera y el pie de /liquid. Planos a propósito: el vidrio vive en las demos y en los momentos que
// lo merecen (el interruptor de tema gira la página entera, como en el sitio original).

export const NAV: { key: string; label: string; section: Section }[] = [
  { key: 'componentes', label: 'Componentes', section: 'docs' },
  { key: 'efectos', label: 'Efectos', section: 'originals' },
  { key: 'pos', label: 'POS', section: 'originals' },
  { key: 'crm', label: 'CRM', section: 'originals' },
  { key: 'patrones', label: 'Patrones', section: 'originals' },
  { key: 'labs', label: 'Labs', section: 'labs' },
]

function active(item: (typeof NAV)[number], key: string) {
  if (item.key === key) return true
  const route = ROUTES[key]
  if (!route) return false
  if (item.key === 'componentes') return route.section === 'docs'
  if (item.key === 'labs') return route.section === 'labs'
  return false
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

export function Header() {
  const key = keyOf(usePath())
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => setOpen(false), [key])
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [open])
  return (
    <header className="sticky top-0 z-40 border-b border-rail bg-background">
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
        <nav aria-label="Secciones" className="ml-auto hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.key}
              to={hrefOf(item.key)}
              aria-current={active(item, key) ? 'page' : undefined}
              className={cx(
                'press rounded-lg px-3 py-1.5 text-ui font-medium',
                active(item, key) ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-2">
          <ThemeSwitch />
          <button
            type="button"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="press grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} className="size-[18px]" />
          </button>
        </div>
      </div>
      {open && (
        <div ref={panel} className="border-t border-rail bg-background lg:hidden">
          <nav aria-label="Secciones" className="flex flex-col p-3">
            {NAV.map((item) => (
              <Link
                key={item.key}
                to={hrefOf(item.key)}
                aria-current={active(item, key) ? 'page' : undefined}
                className={cx('rounded-xl px-4 py-3 text-body font-medium', active(item, key) ? 'bg-muted text-foreground' : 'text-muted-foreground')}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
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
