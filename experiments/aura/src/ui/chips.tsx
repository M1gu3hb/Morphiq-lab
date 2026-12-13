import { Alert02Icon, PauseIcon, Tick02Icon, Timer02Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

import { cx, Ico, type IconoDe } from './base'

// Chips de estado: una ficha chica con un punto (o un ícono) y el nombre del estado. El texto va siempre en
// la tinta del tema, para que se lea igual en claro, en oscuro y con el panel muy transparente; el color lo
// lleva el punto y el fondo teñido. Con `vivo` el punto late (es un halo que crece y se apaga); en calma no.

export type EstadoChip = 'activo' | 'entiempo' | 'retrasado' | 'pausado'

const ESTADOS: Record<EstadoChip, { nombre: string; icono: IconoDe }> = {
  activo: { nombre: 'Activo', icono: Tick02Icon },
  entiempo: { nombre: 'En tiempo', icono: Timer02Icon },
  retrasado: { nombre: 'Retrasado', icono: Alert02Icon },
  pausado: { nombre: 'Pausado', icono: PauseIcon },
}

export function Chip({
  estado,
  vivo,
  conIcono,
  seleccionado,
  alPulsar,
  deshabilitado,
  forzar,
  className,
  children,
}: {
  estado: EstadoChip
  /** El punto late: algo está pasando ahora mismo. */
  vivo?: boolean
  /** Un ícono en lugar del punto (para quien no distingue colores). */
  conIcono?: boolean
  /** Lo vuelve un botón de filtro, con su estado elegido. */
  seleccionado?: boolean
  alPulsar?: () => void
  deshabilitado?: boolean
  forzar?: 'encima' | 'presionado'
  className?: string
  /** Por defecto, el nombre del estado. */
  children?: ReactNode
}) {
  const { nombre, icono } = ESTADOS[estado]
  const dentro = (
    <>
      {conIcono ? <Ico icon={icono} size={13} stroke={2.2} className="a-chip-icono" /> : <span aria-hidden className="a-chip-punto" data-vivo={vivo ? '' : undefined} />}
      {children ?? nombre}
    </>
  )
  if (alPulsar)
    return (
      <button type="button" className={cx('a-chip', className)} data-estado={estado} data-forzar={forzar} aria-pressed={seleccionado ?? false} disabled={deshabilitado} onClick={alPulsar}>
        {dentro}
      </button>
    )
  return (
    <span className={cx('a-chip', className)} data-estado={estado} data-forzar={forzar} data-deshabilitado={deshabilitado ? '' : undefined}>
      {dentro}
    </span>
  )
}
