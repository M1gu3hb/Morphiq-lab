import { ANIMACIONES, type Animacion } from '../prefs'

/**
 * Las animaciones nuevas de la ronda 2, una por interruptor. `disponible: false` las oculta del panel: los
 * bloques que las construyen sólo tienen que poner `disponible: true` cuando la animación ya existe.
 */
export type AnimacionPanel = { id: Animacion; nombre: string; nota: string; disponible: boolean }

export const ANIMACIONES_PANEL: readonly AnimacionPanel[] = [
  { id: 'gota', nombre: 'Gota líquida', nota: 'Gota líquida al agregar un platillo a la comanda.', disponible: false },
  { id: 'estirar', nombre: 'Listas elásticas', nota: 'Las listas se estiran en vez de saltar.', disponible: true },
  { id: 'cobro', nombre: 'Cobro continuo', nota: 'Cobro continuo por método de pago.', disponible: false },
  { id: 'construccion', nombre: 'Pantalla por secciones', nota: 'La pantalla se arma por secciones.', disponible: false },
  { id: 'graficas', nombre: 'Gráficas animadas', nota: 'Las gráficas entran animadas.', disponible: false },
  { id: 'morph', nombre: 'Controles que se transforman', nota: 'Los controles se transforman en barras de acción.', disponible: false },
  { id: 'indicador', nombre: 'Indicador líquido', nota: 'Indicador líquido en la barra flotante, como el selector Hoy / Ayer.', disponible: false },
]

// Que no falte ninguna de las que conoce prefs.ts.
const faltan = ANIMACIONES.filter((a) => !ANIMACIONES_PANEL.some((p) => p.id === a))
if (faltan.length) console.warn('Panel: faltan animaciones en la lista', faltan)
