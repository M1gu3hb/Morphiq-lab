import { ChefHatIcon, CreditCardIcon, DashboardSquare01Icon, GridViewIcon, Home01Icon, Invoice01Icon, NoteEditIcon, Table01Icon } from '@hugeicons/core-free-icons'
import type { ComponentType } from 'react'

import type { PaletaId } from '~/tokens'

// Las pantallas de Aura. Cada una trae su paleta: al navegar, el gradiente se funde hacia la siguiente.
// `carga` es perezosa: cada pantalla es su propio trozo de JavaScript.

export type Icono = typeof Home01Icon

export type Ruta = {
  titulo: string
  /** El nombre en la barra flotante. */
  corto: string
  resumen: string
  paleta: PaletaId
  icono: Icono
  carga: () => Promise<{ default: ComponentType }>
}

export const RUTAS = {
  '': {
    titulo: 'Aura',
    corto: 'Inicio',
    resumen: 'Todo lo que hay en el laboratorio, enlazado.',
    paleta: 'lima',
    icono: Home01Icon,
    carga: () => import('~/routes/inicio'),
  },
  dashboard: {
    titulo: 'Dashboard del día',
    corto: 'Día',
    resumen: 'La venta de hoy para el dueño: total, ticket promedio, horas pico, mesas, platillos y propinas.',
    paleta: 'lima',
    icono: DashboardSquare01Icon,
    carga: () => import('~/routes/dashboard'),
  },
  mesas: {
    titulo: 'Mapa de mesas',
    corto: 'Mesas',
    resumen: 'El salón con sus mesas como objetos: libres, ocupadas, por cobrar y reservadas, con su tiempo y su cuenta.',
    paleta: 'electrico',
    icono: Table01Icon,
    carga: () => import('~/routes/mesas'),
  },
  orden: {
    titulo: 'Tomar orden',
    corto: 'Orden',
    resumen: 'La carta por categorías, personalizar un platillo y la comanda que crece hasta mandarla a cocina.',
    paleta: 'cielo',
    icono: NoteEditIcon,
    carga: () => import('~/routes/orden'),
  },
  cobrar: {
    titulo: 'Cobrar',
    corto: 'Cobrar',
    resumen: 'El total enorme sobre el gradiente, propina con deslizador de horno, la cuenta dividida, tres formas de pago y el momento de éxito.',
    paleta: 'brasa',
    icono: CreditCardIcon,
    carga: () => import('~/routes/cobrar'),
  },
  cocina: {
    titulo: 'Cocina',
    corto: 'Cocina',
    resumen: 'Las comandas en curso con su reloj de puntos: del verde al rojo según la meta, piezas que se tachan y un filtro por estación.',
    paleta: 'humo',
    icono: ChefHatIcon,
    carga: () => import('~/routes/cocina'),
  },
  componentes: {
    titulo: 'Componentes',
    corto: 'Piezas',
    resumen: 'Cada pieza aislada con sus estados, y la galería de fondos.',
    paleta: 'cielo',
    icono: GridViewIcon,
    carga: () => import('~/routes/componentes'),
  },
} as const satisfies Record<string, Ruta>

export type RutaId = keyof typeof RUTAS

/** Lo que sigue: pantallas anunciadas en el índice que aún no existen. */
export const PROXIMAS: readonly { titulo: string; resumen: string; paleta: PaletaId; icono: Icono }[] = [
  { titulo: 'Corte de caja', resumen: 'Efectivo esperado contra contado, con perillas y contadores.', paleta: 'uva', icono: Invoice01Icon },
]

export const esRuta = (k: string): k is RutaId => k in RUTAS
