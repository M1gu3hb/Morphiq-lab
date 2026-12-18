import { DIAS } from './restaurante'

// La caja de ejemplo de Morphiq POS a la hora del corte. Todo cuadra: los tres métodos suman la venta del día y el
// efectivo esperado sale de los movimientos.

export type Metodo = 'efectivo' | 'tarjeta' | 'transferencia'

export const METODOS: Record<Metodo, { nombre: string }> = {
  efectivo: { nombre: 'Efectivo' },
  tarjeta: { nombre: 'Tarjeta' },
  transferencia: { nombre: 'Transferencia' },
}

/** Lo vendido hoy por método (suma DIAS.hoy.venta). */
export const VENTA_POR_METODO: Record<Metodo, number> = { tarjeta: 29379.5, efectivo: 12794.5, transferencia: 5212.5 }

export const TURNO = { caja: 'Caja 1', cajera: 'Miguel Solís', abrio: '13:00', tickets: DIAS.hoy.tickets, folio: 'MP-C-0213' } as const

/** Lo que entró y salió del cajón además de las ventas. */
export const MOVIMIENTOS_CAJA: readonly { hora: string; concepto: string; monto: number }[] = [
  { hora: '13:00', concepto: 'Fondo inicial', monto: 2000 },
  { hora: '16:25', concepto: 'Pago a proveedor (hielo)', monto: -380 },
  { hora: '17:10', concepto: 'Retiro parcial a la caja fuerte', monto: -3000 },
]

export type Denominacion = { valor: number; tipo: 'billete' | 'moneda' }

export const DENOMINACIONES: readonly Denominacion[] = [
  { valor: 1000, tipo: 'billete' },
  { valor: 500, tipo: 'billete' },
  { valor: 200, tipo: 'billete' },
  { valor: 100, tipo: 'billete' },
  { valor: 50, tipo: 'billete' },
  { valor: 20, tipo: 'billete' },
  { valor: 10, tipo: 'moneda' },
  { valor: 5, tipo: 'moneda' },
  { valor: 2, tipo: 'moneda' },
  { valor: 1, tipo: 'moneda' },
  { valor: 0.5, tipo: 'moneda' },
]

/** El primer conteo de quien lleva la caja: le faltan cuatro pesos. */
export const CONTEO_INICIAL: Record<number, number> = { 1000: 4, 500: 9, 200: 8, 100: 9, 50: 5, 20: 6, 10: 2, 5: 2, 2: 3, 1: 4, 0.5: 1 }

export const nombreDe = (d: Denominacion) => (d.valor < 1 ? '50 ¢' : `$${d.valor.toLocaleString('es-MX')}`)

/** Los billetes que un cliente daría para pagar `total`: el justo hacia arriba y los redondos que siguen. */
export function billetesPara(total: number) {
  const opciones = new Set<number>()
  for (const paso of [50, 100, 200, 500, 1000]) {
    const arriba = Math.ceil(total / paso) * paso
    if (arriba > total) opciones.add(arriba)
  }
  return [...opciones].sort((a, b) => a - b).slice(0, 4)
}
