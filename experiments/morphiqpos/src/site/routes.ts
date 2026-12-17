import { ChefHatIcon, CreditCardIcon, DashboardSquare01Icon, GridViewIcon, Home01Icon, Invoice01Icon, NoteEditIcon, Table01Icon } from '@hugeicons/core-free-icons'
import type { ComponentType } from 'react'

import type { PaletaId } from '~/tokens'

// Las pantallas de Morphiq POS. Cada una trae su paleta: al navegar, el gradiente se funde hacia la siguiente.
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
    titulo: 'Inicio',
    corto: 'Inicio',
    resumen: 'El turno de un vistazo y la entrada a cada pantalla.',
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
    resumen: 'El salón con sus mesas como objetos y once estados, de libre a por limpiar, cada uno con su forma, su tiempo y su cuenta.',
    paleta: 'electrico',
    icono: Table01Icon,
    carga: () => import('~/routes/mesas'),
  },
  orden: {
    titulo: 'Tomar orden',
    corto: 'Orden',
    resumen: 'La carta por categorías, personalizar un platillo y la comanda que crece hasta mandarla a cocina; en el teléfono sale de su píldora.',
    paleta: 'cielo',
    icono: NoteEditIcon,
    carga: () => import('~/routes/orden'),
  },
  cobrar: {
    titulo: 'Cobrar',
    corto: 'Cobrar',
    resumen: 'El total enorme sobre el gradiente, propina rápida o propia, la cuenta en su menú, tres formas de pago y el momento de éxito, todo en una pantalla.',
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
  corte: {
    titulo: 'Corte de caja',
    corto: 'Corte',
    resumen: 'La venta del turno, cuánto se contó contra lo que debe haber, el fondo de mañana, la propina de cocina y el cierre en una sola secuencia.',
    paleta: 'uva',
    icono: Invoice01Icon,
    carga: () => import('~/routes/corte'),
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

export const esRuta = (k: string): k is RutaId => k in RUTAS

/** El título de la pestaña: la pantalla y la marca («Cobrar · Morphiq POS»); el inicio lleva sólo la marca. */
export const tituloDe = (k: RutaId) => (k ? `${RUTAS[k].titulo} · Morphiq POS` : 'Morphiq POS')
