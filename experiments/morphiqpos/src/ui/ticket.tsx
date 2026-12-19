import type { ReactNode } from 'react'

import { mxn, NEGOCIO } from '~/data/restaurante'
import { totalesTicket, TICKET } from '~/data/muestras'

import { Cifra } from './cifra'
import { usePapel } from './impresora'
import { LogoTicket } from './logo'

// El ticket tal como sale de la impresora: lo usan el recibo de la galería y la impresión de Cobrar, así lo
// que se ve en pantalla es el mismo papel que se imprime (encabezado, líneas, sumas, total, pago y folio).

export type LineaTicket = Readonly<{ cant: number; nombre: string; total: number }>

export type DatosTicket = Readonly<{
  folio: string
  mesa: number
  mesero: string
  fecha: string
  lineas: readonly LineaTicket[]
  subtotal: number
  iva: number
  propina: number
  /** 0–1. */
  propinaPct: number
  total: number
  metodo: string
  /** Lo que se le regresó al cliente, si pagó en efectivo. */
  cambio?: number
  /** El descuento a la cuenta, con su porqué («10 % · Cumpleaños»): el subtotal y el IVA ya lo traen restado. */
  descuento?: { nombre: string; monto: number }
  /** A nombre de quién va la cuenta, si se le puso cliente. */
  cliente?: string
}>

/** El ticket de muestra de la galería. */
export function ticketDeMuestra(): DatosTicket {
  const t = TICKET
  const x = totalesTicket(t)
  return { folio: t.folio, mesa: t.mesa, mesero: t.mesero, fecha: t.fecha, lineas: t.lineas, subtotal: x.subtotal, iva: x.iva, propina: x.propina, propinaPct: t.propina, total: x.total, metodo: t.metodo }
}

/** Cuántos renglones ocupa: con esto se calcula lo que tarda en imprimirse. */
export const renglonesDe = (t: DatosTicket) => t.lineas.length + (t.cambio ? 10 : 9) + (t.descuento ? 1 : 0) + (t.cliente ? 1 : 0)

/** La cabeza de todo papel que sale de la impresora: el logo de una tinta, la sucursal y lo de este papel. */
export function EncabezadoTicket({ children }: { children: ReactNode }) {
  const papel = usePapel()
  return (
    <header className="s-recibo-encabezado">
      <LogoTicket papel={papel} />
      <div>
        <p className="s-recibo-tenue">
          Sucursal <span translate="no">{NEGOCIO.sucursal}</span>
        </p>
        <p className="s-recibo-tenue">{children}</p>
      </div>
    </header>
  )
}

/** El contenido del papel (sin el papel): va dentro de un `.s-recibo`. */
export function PapelTicket({ t }: { t: DatosTicket }) {
  return (
    <>
      <EncabezadoTicket>
        Mesa {t.mesa} · {t.mesero} · {t.fecha}
        {t.cliente && (
          <>
            <br />A nombre de {t.cliente}
          </>
        )}
      </EncabezadoTicket>
      <ul className="mt-5 space-y-2">
        {t.lineas.map((l, i) => (
          <li key={i} className="s-linea">
            <span className="tabular-nums">{l.cant}×</span>
            <span className="s-linea-nombre">{l.nombre}</span>
            <span aria-hidden className="s-puntos-fila" />
            <span className="tabular-nums">{mxn(l.total)}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="s-corte" />
      <dl className="s-sumas">
        {t.descuento && (
          <div>
            <dt>Descuento {t.descuento.nombre}</dt>
            <dd>−{mxn(t.descuento.monto)}</dd>
          </div>
        )}
        <div>
          <dt>Subtotal</dt>
          <dd>{mxn(t.subtotal)}</dd>
        </div>
        <div>
          <dt>IVA 16 %</dt>
          <dd>{mxn(t.iva)}</dd>
        </div>
        <div>
          <dt>Propina {Math.round(t.propinaPct * 100)}&nbsp;%</dt>
          <dd>{mxn(t.propina)}</dd>
        </div>
      </dl>
      <div className="s-total">
        <span className="text-[0.8125rem] font-medium tracking-[0.04em] uppercase">Total</span>
        <Cifra valor={t.total} decimales={2} prefijo="$" cambio="sin" lectura={mxn(t.total)} className="text-[2.25rem]" />
      </div>
      {t.cambio ? (
        <dl className="s-sumas mt-2">
          <div>
            <dt>Cambio</dt>
            <dd>{mxn(t.cambio)}</dd>
          </div>
        </dl>
      ) : null}
      <p className="s-recibo-tenue mt-3 text-center">
        {t.metodo} · <span className="whitespace-nowrap">Folio <span className="tabular-nums">{t.folio}</span></span>
      </p>
    </>
  )
}
