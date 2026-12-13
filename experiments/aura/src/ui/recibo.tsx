import { Mail01Icon, PrinterIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { mxn } from '~/data/restaurante'
import { totalesTicket, TICKET } from '~/data/muestras'

import { avisar } from './aviso'
import { Cifra } from './cifra'
import { Boton } from './controles'
import { cx } from './base'

// El recibo: un ticket de papel con borde perforado (arriba y abajo) y una raya de puntos donde se corta.
// Líneas con su cantidad, subtotal, IVA, propina, total, forma de pago y folio, y dos acciones: imprimir y enviar.
// El papel es opaco a propósito (un ticket no deja ver lo de atrás), así que se lee igual con cualquier transparencia.

export function Recibo({ cargando, deshabilitado, className }: { cargando?: boolean; deshabilitado?: boolean; className?: string }) {
  const t = TICKET
  const x = totalesTicket(t)
  const [enviando, setEnviando] = useState(false)
  const [impreso, setImpreso] = useState(false)

  const enviar = () => {
    setEnviando(true)
    window.setTimeout(() => {
      setEnviando(false)
      avisar({ titulo: 'Recibo enviado', detalle: `Folio ${t.folio} al correo de la mesa ${t.mesa}.`, tono: 'bien', icono: Mail01Icon })
    }, 1200)
  }
  const imprimir = () => {
    setImpreso(true)
    avisar({ titulo: 'Mandado a la impresora de la barra', detalle: `Folio ${t.folio}`, tono: 'bien', icono: PrinterIcon })
  }

  return (
    <div className={cx('s-recibo-caja', className)} data-deshabilitado={deshabilitado ? '' : undefined}>
      <div className="s-recibo-sombra">
      <article className="s-recibo" aria-label={`Recibo ${t.folio}`} aria-busy={cargando || undefined}>
        {cargando ? (
          <div role="status" data-cargando>
            <span className="sr-only">Cargando el recibo</span>
            <span aria-hidden className="a-hueso mx-auto h-4 w-28 rounded-full" />
            <span aria-hidden className="a-hueso mx-auto mt-2 h-3 w-40 rounded-full" />
            {[88, 70, 80, 62].map((w, j) => (
              <span key={j} aria-hidden className="a-hueso mt-4 block h-3 rounded-full" style={{ width: `${w}%` }} />
            ))}
            <span aria-hidden className="a-hueso mt-8 h-9 w-36 rounded-full" />
          </div>
        ) : (
          <>
            <header className="text-center">
              <p className="text-[0.9375rem] font-medium tracking-[0.01em]">Morphiq POS · Roma Norte</p>
              <p className="s-recibo-tenue mt-0.5">
                Mesa {t.mesa} · {t.mesero} · {t.fecha}
              </p>
            </header>
            <ul className="mt-5 space-y-2">
              {t.lineas.map((l) => (
                <li key={l.nombre} className="s-linea">
                  <span className="tabular-nums">{l.cant}×</span>
                  <span className="s-linea-nombre">{l.nombre}</span>
                  <span aria-hidden className="s-puntos-fila" />
                  <span className="tabular-nums">{mxn(l.total)}</span>
                </li>
              ))}
            </ul>
            <div aria-hidden className="s-corte" />
            <dl className="s-sumas">
              <div>
                <dt>Subtotal</dt>
                <dd>{mxn(x.subtotal)}</dd>
              </div>
              <div>
                <dt>IVA 16 %</dt>
                <dd>{mxn(x.iva)}</dd>
              </div>
              <div>
                <dt>Propina {Math.round(t.propina * 100)} %</dt>
                <dd>{mxn(x.propina)}</dd>
              </div>
            </dl>
            <div className="s-total">
              <span className="text-[0.8125rem] font-medium tracking-[0.04em] uppercase">Total</span>
              <Cifra valor={x.total} decimales={2} prefijo="$" className="text-[2.25rem]" />
            </div>
            <p className="s-recibo-tenue mt-3 text-center">
              {t.metodo} · Folio <span className="tabular-nums">{t.folio}</span>
            </p>
          </>
        )}
      </article>
      </div>
      <div className="s-recibo-acciones">
        <Boton tono="primario" talla="chico" antes={impreso ? Tick02Icon : PrinterIcon} disabled={cargando || deshabilitado} onClick={imprimir}>
          {impreso ? 'Impreso' : 'Imprimir'}
        </Boton>
        <Boton tono="secundario" talla="chico" antes={Mail01Icon} disabled={cargando || deshabilitado || enviando} aria-busy={enviando || undefined} onClick={enviar}>
          {enviando ? 'Enviando…' : 'Enviar'}
        </Boton>
      </div>
    </div>
  )
}
