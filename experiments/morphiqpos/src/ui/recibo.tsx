import { Mail01Icon, PrinterIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { momento } from '~/momentos'

import { avisar } from './aviso'
import { Boton } from './controles'
import { cx } from './base'
import { Impresion } from './impresion'
import { impresoraSimulada, msDeImpresion, trabajoNuevo, useImpresora, usePapel } from './impresora'
import { PapelTicket, renglonesDe, ticketDeMuestra } from './ticket'

// El recibo: el último ticket que salió, sobre la ranura de la impresora. Borde perforado arriba y abajo y una
// raya de puntos donde se corta; líneas con su cantidad, subtotal, IVA, propina, total, forma de pago y folio.
// «Imprimir» lo vuelve a imprimir de verdad (ui/impresion.tsx): se llevan el anterior y sale uno nuevo.
// El papel es opaco a propósito (un ticket no deja ver lo de atrás), así que se lee igual con cualquier transparencia.

const MUESTRA = ticketDeMuestra()

export function Recibo({ cargando, deshabilitado, className }: { cargando?: boolean; deshabilitado?: boolean; className?: string }) {
  const t = MUESTRA
  // El recibo de Componentes es una muestra: nunca sale en la impresora de la app.
  const impresora = useImpresora(impresoraSimulada)
  const [enviando, setEnviando] = useState(false)
  const ocupada = impresora.ocupada

  const enviar = () => {
    setEnviando(true)
    window.setTimeout(() => {
      setEnviando(false)
      momento('enviado')
      avisar({ titulo: 'Recibo enviado', detalle: `Folio ${t.folio} al correo de la mesa ${t.mesa}.`, tono: 'bien', icono: Mail01Icon })
    }, 1200)
  }

  const ancho = usePapel()
  return (
    <div className={cx('s-recibo-caja', className)} data-papel={ancho} data-deshabilitado={deshabilitado ? '' : undefined}>
      <Impresion
        control={impresora}
        reposo="ticket"
        etiqueta={`Recibo ${t.folio}`}
        papel={
          cargando ? (
            <div role="status" data-cargando aria-busy>
              <span className="sr-only">Cargando el recibo…</span>
              <span aria-hidden className="a-hueso mx-auto h-4 w-28 rounded-full" />
              <span aria-hidden className="a-hueso mx-auto mt-2 h-3 w-40 rounded-full" />
              {[88, 70, 80, 62].map((w, j) => (
                <span key={j} aria-hidden className="a-hueso mt-4 block h-3 rounded-full" style={{ width: `${w}%` }} />
              ))}
              <span aria-hidden className="a-hueso mt-8 h-9 w-36 rounded-full" />
            </div>
          ) : (
            <PapelTicket t={t} />
          )
        }
      />
      <div className="s-recibo-acciones">
        <Boton
          tono="primario"
          talla="chico"
          antes={PrinterIcon}
          disabled={cargando || deshabilitado || ocupada}
          aria-busy={ocupada || undefined}
          onClick={() => impresora.imprimir(trabajoNuevo(msDeImpresion(renglonesDe(t))))}
        >
          {impresora.fase === 'impreso' && impresora.vistaLista ? 'Reimprimir' : 'Imprimir'}
        </Boton>
        <Boton tono="secundario" talla="chico" antes={Mail01Icon} disabled={cargando || deshabilitado || enviando} aria-busy={enviando || undefined} onClick={enviar}>
          {enviando ? 'Enviando…' : 'Enviar por correo'}
        </Boton>
      </div>
    </div>
  )
}
