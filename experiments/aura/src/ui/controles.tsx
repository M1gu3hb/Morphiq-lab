import { ArrowDownRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { GlassLayer, GlassTabs, type GlassTabOption } from '@/components/liquid-glass'
import { Enlace } from '~/site/router'
import type { RutaId } from '~/site/routes'

import { cx, Ico, useVidrioDespierto, type IconoDe } from './base'

// Botones, píldoras y el control segmentado. El botón líquido y el segmentado son vidrio del kit
// Liquid Glass (experimento 002), importado tal cual: aquí sólo se visten con los tokens de Aura.

// ─── Píldoras ───────────────────────────────────────────────────────────────

export type TonoPildora = 'neutro' | 'bien' | 'alerta' | 'mal' | 'acento' | 'solido' | 'cristal'

const TONO_PUNTO = { bien: 'var(--a-bien)', alerta: 'var(--a-alerta)', mal: 'var(--a-mal)' } as const

export function Pildora({
  tono = 'neutro',
  talla,
  punto,
  vivo,
  icono,
  className,
  children,
}: {
  tono?: TonoPildora
  talla?: 'grande'
  /** Un punto de estado: del color del texto, o de un tono propio sobre una píldora neutra. */
  punto?: boolean | keyof typeof TONO_PUNTO
  /** El punto late (algo pasa ahora mismo). En calma se queda quieto. */
  vivo?: boolean
  icono?: IconoDe
  className?: string
  children: ReactNode
}) {
  return (
    <span className={cx('a-pildora', className)} data-tono={tono} data-talla={talla}>
      {punto && <span aria-hidden className="a-punto" data-vivo={vivo ? '' : undefined} style={typeof punto === 'string' ? { background: TONO_PUNTO[punto] } : undefined} />}
      {icono && <Ico icon={icono} size={13} stroke={2} />}
      {children}
    </span>
  )
}

/** Cuánto cambió algo contra su referencia: sube en verde, baja en rojo, con flecha y con texto. */
export function Delta({ cambio, contra, talla }: { cambio: number; contra?: string; talla?: 'grande' }) {
  const sube = cambio >= 0
  const texto = `${sube ? '+' : '−'}${Math.abs(cambio * 100).toFixed(1)} %`
  return (
    <Pildora tono={sube ? 'bien' : 'mal'} talla={talla} icono={sube ? ArrowUpRight01Icon : ArrowDownRight01Icon}>
      <span className="tabular-nums">{texto}</span>
      {contra && <span className="font-normal opacity-80">{contra}</span>}
    </Pildora>
  )
}

// ─── Botones ────────────────────────────────────────────────────────────────

export type BotonProps = {
  tono?: 'primario' | 'acento' | 'secundario' | 'fantasma'
  talla?: 'chico'
  /** Un ícono al final, dentro de su propio círculo (botón dentro del botón). */
  icono?: IconoDe
  /** Un ícono al principio, suelto. */
  antes?: IconoDe
  /** Está trabajando: ocupa el mismo ancho, muestra un indicador y no acepta clics. */
  cargando?: boolean
  /** Para la muestra: enseña «encima» o «presionado» sin cursor. */
  forzar?: 'encima' | 'presionado'
} & ButtonHTMLAttributes<HTMLButtonElement>

type Vestido = Pick<BotonProps, 'tono' | 'talla' | 'icono' | 'antes' | 'cargando' | 'forzar'>

/** El indicador de «cargando»: un arco que gira (quieto en calma), sobre el texto, que se apaga sin cambiar de ancho. */
const Giro = () => <span aria-hidden className="a-giro" />

function Relleno({ tono, talla, icono, antes, children }: Vestido & { children: ReactNode }) {
  return (
    <>
      {antes && <Ico icon={antes} size={18} />}
      {children}
      {icono && (
        <span
          aria-hidden
          className={cx('a-boton-icono', talla === 'chico' ? 'size-7' : 'size-9')}
          data-de={tono}
        >
          <Ico icon={icono} size={talla === 'chico' ? 15 : 17} />
        </span>
      )}
    </>
  )
}

export function Boton({ tono = 'primario', talla, icono, antes, cargando, forzar, className, children, type = 'button', onClick, ...resto }: BotonProps) {
  return (
    <button
      type={type}
      className={cx('a-boton group', icono && 'pr-1.5!', className)}
      data-tono={tono}
      data-talla={talla}
      data-cargando={cargando ? '' : undefined}
      data-forzar={forzar}
      aria-busy={cargando || undefined}
      onClick={cargando ? undefined : onClick}
      {...resto}
    >
      <span className="a-boton-contenido">
        <Relleno tono={tono} talla={talla} icono={icono} antes={antes}>
          {children}
        </Relleno>
      </span>
      {cargando && <Giro />}
    </button>
  )
}

/** El mismo botón cuando lo único que hace es llevar a otra pantalla: es un enlace, así que también se abre en otra pestaña. */
export function BotonEnlace({ a, tono = 'primario', talla, icono, antes, cargando, forzar, className, children }: Vestido & { a: RutaId; className?: string; children: ReactNode }) {
  return (
    <Enlace a={a} className={cx('a-boton group', icono && 'pr-1.5!', className)} data-tono={tono} data-talla={talla} data-cargando={cargando ? '' : undefined} data-forzar={forzar} aria-busy={cargando || undefined}>
      <span className="a-boton-contenido">
        <Relleno tono={tono} talla={talla} icono={icono} antes={antes}>
          {children}
        </Relleno>
      </span>
      {cargando && <Giro />}
    </Enlace>
  )
}

/**
 * El botón de vidrio líquido sobre el gradiente vivo. Es `GlassLayer` del kit con `live`: el vidrio vuelve
 * a mirar la página en cada cuadro, así que refracta la malla mientras respira y lo que pase por detrás.
 * Antes de que el vidrio dibuje (y sin WebGL2) se ve como cristal lechoso de Aura.
 */
export function BotonLiquido({
  icono,
  className,
  children,
  type = 'button',
  vivo = true,
  cargando,
  forzar,
  a,
  onClick,
  ...resto
}: {
  icono?: IconoDe
  vivo?: boolean
  /** Está trabajando: mismo ancho, indicador encima y sin clics. */
  cargando?: boolean
  forzar?: 'encima' | 'presionado'
  /** Si lo único que hace es llevar a otra pantalla: se pinta como enlace. */
  a?: RutaId
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const despierto = useVidrioDespierto()
  const clases = cx(
    'a-flotante a-liquido inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[0.9375rem] font-medium whitespace-nowrap text-tinta select-none',
    className,
  )
  const dentro = (
    <>
      {despierto && <GlassLayer material="clear" live={vivo && !resto.disabled} blur={3} tint={0.16} />}
      <span className="a-liquido-texto relative z-10 inline-flex items-center gap-2">
        {children}
        {icono && <Ico icon={icono} size={18} />}
      </span>
      {cargando && <Giro />}
    </>
  )
  if (a !== undefined)
    return (
      <Enlace a={a} data-glass-host="" data-vidrio="" data-cargando={cargando ? '' : undefined} data-forzar={forzar} aria-busy={cargando || undefined} className={clases}>
        {dentro}
      </Enlace>
    )
  return (
    <button type={type} data-glass-host="" data-vidrio="" data-cargando={cargando ? '' : undefined} data-forzar={forzar} aria-busy={cargando || undefined} className={clases} onClick={cargando ? undefined : onClick} {...resto}>
      {dentro}
    </button>
  )
}

// ─── Control segmentado ─────────────────────────────────────────────────────

/** El segmentado del kit: la selección viaja como una lente de vidrio líquido. */
export function Segmentado<T extends string>({
  opciones,
  valor,
  alCambiar,
  etiqueta,
  talla = 'lg',
  deshabilitado,
  className,
}: {
  opciones: readonly GlassTabOption<T>[]
  valor: T
  alCambiar: (v: T) => void
  etiqueta: string
  talla?: 'sm' | 'md' | 'lg'
  /** No recibe foco ni clics; se ve atenuado pero legible. */
  deshabilitado?: boolean
  className?: string
}) {
  const tabs = (
    <GlassTabs
      aria-label={etiqueta}
      options={opciones}
      value={valor}
      onValueChange={alCambiar}
      size={talla}
      highlightClassName="bg-white shadow-[0_1px_2px_rgb(var(--a-sombra)/0.14),0_4px_10px_-4px_rgb(var(--a-sombra)/0.2)] dark:bg-[#5a473b] dark:shadow-none"
      className={cx('a-segmentado', className)}
    />
  )
  return deshabilitado ? (
    <span inert className="a-inerte inline-flex">
      {tabs}
    </span>
  ) : (
    tabs
  )
}
