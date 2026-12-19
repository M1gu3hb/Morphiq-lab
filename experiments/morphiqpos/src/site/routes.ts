import { ChartHistogramIcon, ChefHatIcon, CreditCardIcon, GeometricShapes01Icon, Home01Icon, Invoice01Icon, NoteEditIcon, Store01Icon, Table01Icon } from '@hugeicons/core-free-icons'
import type { ComponentType } from 'react'

import type { Rol } from '~/data/personal'
import type { PaletaId } from '~/tokens'

// Las pantallas de Morphiq POS. Cada una trae su paleta: al navegar, el gradiente se funde hacia la siguiente.
// `carga` es perezosa: cada pantalla es su propio trozo de JavaScript.

export type Icono = typeof Home01Icon

export type Ruta = {
  titulo: string
  /** El nombre en la navegación. */
  corto: string
  resumen: string
  paleta: PaletaId
  icono: Icono
  /** Dónde va en la navegación: lo que se usa a cada rato arriba; lo de la dueña, al final. */
  grupo: GrupoRuta
  /** Quién la usa. La navegación sólo enseña las de quien entró. */
  roles: readonly Rol[]
  carga: () => Promise<{ default: ComponentType }>
}

export type GrupoRuta = 'servicio' | 'caja' | 'admin' | 'muestra'
export const GRUPOS_RUTA: readonly { id: GrupoRuta; nombre: string }[] = [
  { id: 'servicio', nombre: 'Servicio' },
  { id: 'caja', nombre: 'Caja' },
  { id: 'admin', nombre: 'Administración' },
  { id: 'muestra', nombre: 'Morphiq' },
]


export const RUTAS = {
  '': {
    titulo: 'Inicio',
    corto: 'Inicio',
    resumen: 'El turno de un vistazo y la entrada a cada pantalla.',
    paleta: 'lima',
    icono: Home01Icon,
    grupo: 'muestra',
    roles: ['duena'],
    carga: () => import('~/routes/inicio'),
  },
  dashboard: {
    titulo: 'El día',
    corto: 'Día',
    resumen: 'La venta de hoy para el dueño: total, ticket promedio, horas pico, mesas, platillos y propinas.',
    paleta: 'lima',
    icono: ChartHistogramIcon,
    grupo: 'admin',
    roles: ['duena'],
    carga: () => import('~/routes/dashboard'),
  },
  mesas: {
    titulo: 'Mapa de mesas',
    corto: 'Mesas',
    resumen: 'El salón con sus mesas como objetos y once estados, de libre a por limpiar, cada uno con su forma, su tiempo y su cuenta.',
    paleta: 'electrico',
    icono: Table01Icon,
    grupo: 'servicio',
    roles: ['duena', 'caja', 'mesero'],
    carga: () => import('~/routes/mesas'),
  },
  orden: {
    titulo: 'Tomar orden',
    corto: 'Orden',
    resumen: 'La carta por categorías, personalizar un platillo y la comanda que crece hasta mandarla a cocina; en el teléfono sale de su píldora.',
    paleta: 'cielo',
    icono: NoteEditIcon,
    grupo: 'servicio',
    roles: ['duena', 'caja', 'mesero'],
    carga: () => import('~/routes/orden'),
  },
  cobrar: {
    titulo: 'Cobrar',
    corto: 'Cobrar',
    resumen: 'El total enorme sobre el gradiente, propina rápida o propia, la cuenta en su menú, tres formas de pago y el momento de éxito, todo en una pantalla.',
    paleta: 'brasa',
    icono: CreditCardIcon,
    grupo: 'caja',
    roles: ['duena', 'caja', 'mesero'],
    carga: () => import('~/routes/cobrar'),
  },
  cocina: {
    titulo: 'Cocina',
    corto: 'Cocina',
    resumen: 'Las comandas en curso con su reloj de puntos: del verde al rojo según la meta, piezas que se tachan y un filtro por estación.',
    paleta: 'humo',
    icono: ChefHatIcon,
    grupo: 'servicio',
    roles: ['duena', 'cocina'],
    carga: () => import('~/routes/cocina'),
  },
  corte: {
    titulo: 'Corte de caja',
    corto: 'Corte',
    resumen: 'La venta del turno, cuánto se contó contra lo que debe haber, el fondo de mañana, la propina de cocina y el cierre en una sola secuencia.',
    paleta: 'uva',
    icono: Invoice01Icon,
    grupo: 'caja',
    roles: ['duena', 'caja'],
    carga: () => import('~/routes/corte'),
  },
  negocio: {
    titulo: 'Negocio',
    corto: 'Negocio',
    resumen: 'Lo que la dueña administra: reportes de la semana y del mes, la carta con sus precios y agotados, el equipo con sus PIN y los clientes frecuentes.',
    paleta: 'lima',
    icono: Store01Icon,
    grupo: 'admin',
    roles: ['duena'],
    carga: () => import('~/routes/negocio'),
  },
  componentes: {
    titulo: 'Componentes',
    // («Piezas» se confundía con las «18 piezas» de la comanda.)
    corto: 'Vitrina',
    resumen: 'Cada pieza aislada con sus estados, y la galería de fondos.',
    paleta: 'cielo',
    icono: GeometricShapes01Icon,
    grupo: 'muestra',
    roles: ['duena'],
    carga: () => import('~/routes/componentes'),
  },
} as const satisfies Record<string, Ruta>

export type RutaId = keyof typeof RUTAS

export const esRuta = (k: string): k is RutaId => k in RUTAS

/** El orden de la navegación: el del turno (servicio, caja, administración), no el de la lista. */
export const ORDEN_RUTAS: readonly RutaId[] = ['mesas', 'orden', 'cocina', 'cobrar', 'corte', 'dashboard', 'negocio', '', 'componentes']

/** A dónde llega cada rol al entrar. */
export const CASA: Record<Rol, RutaId> = { duena: 'dashboard', caja: 'cobrar', mesero: 'mesas', cocina: 'cocina' }

export const puede = (rol: Rol, k: RutaId) => (RUTAS[k].roles as readonly Rol[]).includes(rol)
/** Las pantallas de un rol, en el orden del turno. */
export const rutasDe = (rol: Rol) => ORDEN_RUTAS.filter((k) => puede(rol, k))

/** El título de la pestaña: la pantalla y la marca («Cobrar · Morphiq POS»); el inicio lleva sólo la marca. */
export const tituloDe = (k: RutaId) => (k ? `${RUTAS[k].titulo} · Morphiq POS` : 'Morphiq POS')
