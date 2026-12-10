// POS líquido · el estado de la caja: el ticket, el descuento, la forma de pago, el efectivo
// recibido y las cuentas (en centavos enteros, para que el IVA y el cambio cuadren siempre).

import { useCallback, useMemo, useState } from 'react'

import { IVA } from '../mx'
import type { Producto } from './catalog'

export type Linea = {
  producto: Producto
  cantidad: number
  /** Entró por el lector de códigos (el ticket muestra su código). */
  escaneado?: boolean
}

export type Metodo = 'efectivo' | 'tarjeta' | 'transferencia'

export const METODOS: Record<Metodo, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
}

export type Cuentas = {
  /** Piezas en el ticket. */
  articulos: number
  /** Lo que suman los precios de mostrador (IVA incluido), antes del descuento. */
  importe: number
  /** Subtotal sin IVA, antes del descuento. */
  subtotal: number
  /** El descuento sin IVA (lo que se resta al subtotal). */
  descuento: number
  /** Lo que ahorra el cliente, IVA incluido. */
  ahorro: number
  iva: number
  total: number
}

const enCentavos = (pesos: number) => Math.round(pesos * 100)

/**
 * Las cuentas del ticket. Los precios ya traen IVA (como se exhiben en mostrador): el total es el
 * importe menos el descuento, y de ahí se desglosa el IVA. Subtotal − descuento + IVA = total, al centavo.
 */
export function cuentas(lineas: readonly Linea[], porcentaje: number): Cuentas {
  const importe = lineas.reduce((suma, l) => suma + enCentavos(l.producto.precio) * l.cantidad, 0)
  const ahorro = Math.round((importe * porcentaje) / 100)
  const total = importe - ahorro
  const base = Math.round(total / (1 + IVA))
  const subtotal = Math.round(importe / (1 + IVA))
  return {
    articulos: lineas.reduce((suma, l) => suma + l.cantidad, 0),
    importe: importe / 100,
    subtotal: subtotal / 100,
    descuento: (subtotal - base) / 100,
    ahorro: ahorro / 100,
    iva: (total - base) / 100,
    total: total / 100,
  }
}

/** Una venta ya cobrada: lo que el recibo necesita, congelado al momento de cobrar. */
export type Venta = {
  folio: number
  lineas: Linea[]
  porcentaje: number
  cuentas: Cuentas
  metodo: Metodo
  recibido: number
  cambio: number
  autorizacion: string
  fecha: Date
}

/** Folio de ticket a cuatro dígitos: 0482. */
export const folioTexto = (n: number) => String(n).padStart(4, '0')

/** El efectivo que se captura con el teclado: dígitos en pesos, o un monto fijado de una vez (un billete, el exacto). */
export type Efectivo = { pesos: number; nuevo: boolean }

export function useCaja() {
  const [lineas, setLineas] = useState<Linea[]>([])
  const [porcentaje, setPorcentaje] = useState(0)
  const [metodo, setMetodo] = useState<Metodo>('tarjeta')
  const [efectivo, setEfectivo] = useState<Efectivo>({ pesos: 0, nuevo: true })
  const [folio, setFolio] = useState(482)

  const c = useMemo(() => cuentas(lineas, porcentaje), [lineas, porcentaje])

  const agregar = useCallback((producto: Producto, escaneado = false) => {
    setLineas((actuales) => {
      const i = actuales.findIndex((l) => l.producto.id === producto.id)
      if (i === -1) return [...actuales, { producto, cantidad: 1, escaneado }]
      const copia = actuales.slice()
      copia[i] = { ...copia[i], cantidad: copia[i].cantidad + 1, escaneado: copia[i].escaneado || escaneado }
      return copia
    })
  }, [])

  const cambiar = useCallback((id: string, delta: number) => {
    setLineas((actuales) => actuales.flatMap((l) => (l.producto.id !== id ? [l] : l.cantidad + delta <= 0 ? [] : [{ ...l, cantidad: l.cantidad + delta }])))
  }, [])

  const quitar = useCallback((id: string) => setLineas((actuales) => actuales.filter((l) => l.producto.id !== id)), [])

  /** Una tecla del teclado de efectivo: un dígito, «00» o borrar. */
  const teclear = useCallback((tecla: string) => {
    setEfectivo((actual) => {
      if (tecla === 'borrar') return { pesos: actual.nuevo ? 0 : Math.floor(actual.pesos / 10), nuevo: false }
      const base = actual.nuevo ? 0 : Math.floor(actual.pesos)
      const siguiente = Number(`${base}${tecla}`)
      // Hasta $99,999: más que eso no cabe en una caja de mostrador.
      return { pesos: siguiente > 99999 ? actual.pesos : siguiente, nuevo: false }
    })
  }, [])

  /** Fija lo recibido de una vez (un billete, el monto exacto): la siguiente tecla empieza otro monto. */
  const fijar = useCallback((pesos: number) => setEfectivo({ pesos, nuevo: true }), [])

  /** La caja queda lista para otra venta: vacía, con tarjeta, y el folio avanza. */
  const reiniciar = useCallback(() => {
    setLineas([])
    setPorcentaje(0)
    setMetodo('tarjeta')
    setEfectivo({ pesos: 0, nuevo: true })
    setFolio((n) => n + 1)
  }, [])

  return { lineas, porcentaje, setPorcentaje, metodo, setMetodo, efectivo, teclear, fijar, folio, cuentas: c, agregar, cambiar, quitar, reiniciar }
}

export type Caja = ReturnType<typeof useCaja>
