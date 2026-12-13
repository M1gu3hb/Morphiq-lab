import { ArrowRight01Icon, BankIcon, Cash01Icon, CreditCardIcon, Invoice01Icon, PrinterIcon, SmartphoneNfcIcon, Table01Icon, Tick02Icon, WhatsappIcon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { billetesPara, METODOS, type Metodo } from '~/data/caja'
import { importeDe, IVA, piezasDe, platillo as platilloDe, resumenDe, sinIva } from '~/data/menu'
import { MESEROS, mxn, mxn0 } from '~/data/restaurante'
import { mallaCss } from '~/fondo/malla'
import { usePrefs } from '~/site/prefs'
import { asomar, navegar } from '~/site/router'
import { consumoDe, elegirMesa, liberarMesa, lineasDe, registrarPago, useSesion } from '~/site/sesion'
import { PALETAS } from '~/tokens'
import { avisar } from '~/ui/aviso'
import { cx, Ico } from '~/ui/base'
import { Cifra } from '~/ui/cifra'
import { Boton, BotonLiquido, Pildora, Segmentado } from '~/ui/controles'
import { Contador, Deslizador, Teclado, teclear } from '~/ui/entradas'
import { Hoja } from '~/ui/hoja'
import { SelectorMesa } from '~/ui/mesa'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// Cobrar: el total enorme directo sobre el gradiente, la propina en un deslizador de horno, la cuenta
// partida entre comensales y tres formas de pago. Al cobrar la última parte, el fondo se funde a otra
// paleta y la mesa queda libre.

const centavos = (n: number) => Math.round(n * 100) / 100
const personas = (n: number) => (n === 1 ? '1 persona' : `${n} personas`)
const sentada = (estado: string) => estado === 'ocupada' || estado === 'cuenta'

const PROPINAS = [0, 10, 15, 20, 25].map((valor) => ({ valor, texto: `${valor} %` }))

const FORMAS = [
  { value: 'efectivo', label: 'Efectivo', icon: <Ico icon={Cash01Icon} size={16} /> },
  { value: 'tarjeta', label: 'Tarjeta', icon: <Ico icon={CreditCardIcon} size={16} /> },
  { value: 'transferencia', label: 'SPEI', icon: <Ico icon={BankIcon} size={16} />, 'aria-label': 'Transferencia SPEI' },
] as const

type Recibo = { mesa: number; total: number; propina: number; metodo: Metodo; cambio: number; partes: number; folio: string }

/** Una fila de «concepto … importe». */
function Renglon({ nombre, children, fuerte }: { nombre: ReactNode; children: ReactNode; fuerte?: boolean }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4', fuerte ? 'text-[0.9375rem] font-medium' : 'text-[0.8125rem]')}>
      <dt className={fuerte ? undefined : 'text-suave'}>{nombre}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  )
}

// ─── Las formas de pago ─────────────────────────────────────────────────────

function Efectivo({ aPagar, escrito, setEscrito }: { aPagar: number; escrito: string; setEscrito: (f: (e: string) => string) => void }) {
  const recibido = Number(escrito || 0)
  const alcanza = recibido >= aPagar - 0.004
  const [entero, decimal] = escrito.split('.')
  const visto = `${Number(entero || 0).toLocaleString('es-MX')}${decimal !== undefined ? `.${decimal}` : ''}`
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="a-etiqueta">Recibido</p>
          <p className="a-cifra mt-1 flex items-baseline text-[2.75rem]" role="img" aria-label={`Recibido ${mxn(recibido)}`}>
            <span aria-hidden className="mr-[0.08em] self-start pt-[0.3em] text-[0.42em] font-normal text-suave">
              $
            </span>
            <span aria-hidden className={escrito ? undefined : 'text-tenue'}>
              {visto}
            </span>
          </p>
        </div>
        <p className="pb-1 text-right" aria-live="polite">
          <span className="a-etiqueta block">{alcanza ? 'Cambio' : 'Faltan'}</span>
          <span className={cx('block text-[1.25rem] font-medium tracking-[-0.02em] tabular-nums', alcanza ? 'text-bien' : 'text-alerta')}>{mxn(Math.abs(recibido - aPagar))}</span>
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <button type="button" className="a-pestana a-hundido" data-talla="chica" onClick={() => setEscrito(() => String(centavos(aPagar)))}>
          Exacto
        </button>
        {billetesPara(aPagar).map((b) => (
          <button key={b} type="button" className="a-pestana a-hundido tabular-nums" data-talla="chica" onClick={() => setEscrito(() => String(b))}>
            {mxn0(b)}
          </button>
        ))}
      </div>
      <Teclado className="mt-4" etiqueta="Efectivo recibido" alPulsar={(t) => setEscrito((e) => teclear(e, t))} />
    </div>
  )
}

/** La tarjeta del cliente como objeto: un rectángulo de gradiente que espera, y late mientras el banco contesta. */
function ConTarjeta({ procesando }: { procesando: boolean }) {
  const { tema } = usePrefs()
  return (
    <div className="grid place-items-center py-3 text-center">
      <div className="a-plastico" data-espera={procesando ? '' : undefined} style={{ background: mallaCss(PALETAS.brasa[tema]) }} aria-hidden>
        <span className="a-plastico-chip" />
        <Ico icon={SmartphoneNfcIcon} size={22} className="absolute top-4 right-4 opacity-80" />
        <span className="absolute bottom-4 left-5 text-[0.8125rem] font-medium tracking-[0.18em] opacity-85">•••• 4821</span>
      </div>
      <p className="mt-6 text-[0.9375rem] font-medium" aria-live="polite">
        {procesando ? 'Autorizando con el banco…' : 'Terminal 2 lista'}
      </p>
      <p className="a-etiqueta mt-1 max-w-[30ch] text-pretty">{procesando ? 'No retires la tarjeta.' : 'Acerca, inserta o desliza la tarjeta en la terminal y presiona cobrar.'}</p>
    </div>
  )
}

function ConTransferencia({ mesa, aPagar }: { mesa: number; aPagar: number }) {
  return (
    <div className="py-1">
      <dl className="a-hundido grid gap-3 rounded-control p-4">
        <Renglon nombre="Beneficiario">Lumbre Cocina de Brasa</Renglon>
        <Renglon nombre="Cuenta">terminada en 4821</Renglon>
        <Renglon nombre="Referencia">M{mesa}-1940</Renglon>
        <Renglon nombre="Importe" fuerte>
          {mxn(aPagar)}
        </Renglon>
      </dl>
      <p className="a-etiqueta mt-4 text-pretty">Confirma cuando el cliente te enseñe el comprobante y el depósito aparezca en la cuenta.</p>
    </div>
  )
}

// ─── El momento de éxito ────────────────────────────────────────────────────

function Exito({ recibo }: { recibo: Recibo }) {
  return (
    <div className="mx-auto max-w-[44rem] pt-6 text-center sm:pt-12">
      <Suelta i={0}>
        <span className="a-palomita mx-auto" aria-hidden>
          <svg viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="29" />
            <path d="M20.5 33.2 28.4 41 44 24.5" />
          </svg>
        </span>
        <p className="a-etiqueta mt-7" role="status">
          Mesa {recibo.mesa} cobrada · folio {recibo.folio}
        </p>
        <h1 className="sr-only">Cobro completado</h1>
        <Cifra valor={recibo.total} decimales={2} prefijo="$" lectura={mxn(recibo.total)} className="mt-2 text-[clamp(3.5rem,11vw,7.5rem)]" />
      </Suelta>
      <Tarjeta i={1} hueco="mt-9" className="p-6 text-left sm:p-7">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
          <div>
            <dt className="a-etiqueta">Forma de pago</dt>
            <dd className="mt-1 text-[0.9375rem] font-medium">{recibo.partes > 1 ? `${recibo.partes} partes` : METODOS[recibo.metodo].nombre}</dd>
          </div>
          <div>
            <dt className="a-etiqueta">Propina</dt>
            <dd className="mt-1 text-[0.9375rem] font-medium tabular-nums">{mxn(recibo.propina)}</dd>
          </div>
          <div>
            <dt className="a-etiqueta">Cambio</dt>
            <dd className={cx('mt-1 text-[0.9375rem] font-medium tabular-nums', recibo.cambio > 0 && 'text-bien')}>{recibo.cambio > 0 ? mxn(recibo.cambio) : 'Sin cambio'}</dd>
          </div>
          <div>
            <dt className="a-etiqueta">Mesa</dt>
            <dd className="mt-1 text-[0.9375rem] font-medium">Libre otra vez</dd>
          </div>
        </dl>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-raya pt-6">
          <Boton icono={ArrowRight01Icon} onClick={(e) => navegar('mesas', e.currentTarget)}>
            Volver al mapa
          </Boton>
          <Boton tono="secundario" antes={PrinterIcon} onClick={() => avisar({ titulo: 'Ticket en la impresora de la barra', detalle: `Folio ${recibo.folio}`, icono: PrinterIcon })}>
            Imprimir ticket
          </Boton>
          <Boton tono="fantasma" antes={WhatsappIcon} onClick={() => avisar({ titulo: 'Ticket enviado por WhatsApp', detalle: 'Al número que dejó el cliente', icono: WhatsappIcon })}>
            Enviar
          </Boton>
        </div>
      </Tarjeta>
    </div>
  )
}

// ─── La pantalla ────────────────────────────────────────────────────────────

export default function Cobrar() {
  const s = useSesion()
  const mesa = s.mesas.find((m) => m.n === s.mesa)!
  const [recibo, setRecibo] = useState<Recibo | null>(null)
  const [cambiaMesa, setCambiaMesa] = useState(false)

  // El fondo celebra: se funde a la paleta lima mientras dura el recibo.
  useEffect(() => {
    if (!recibo) return
    asomar('lima')
    return () => asomar(null)
  }, [recibo])

  if (recibo) return <Exito recibo={recibo} />

  const consumo = consumoDe(s, mesa.n)
  if (sentada(mesa.estado) && consumo > 0)
    return (
      <>
        <Cuenta key={mesa.n} alTerminar={setRecibo} alCambiarMesa={() => setCambiaMesa(true)} />
        <CambiarMesa abierta={cambiaMesa} alCerrar={() => setCambiaMesa(false)} />
      </>
    )

  const porCobrar = s.mesas.filter((m) => m.estado === 'cuenta')
  return (
    <>
      <Suelta i={0} className="pt-4 pb-6 sm:pt-8 sm:pb-8">
        <p className="a-etiqueta">Cobrar</p>
        <h1 className="mt-1.5 text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">Mesa {mesa.n}</h1>
      </Suelta>
      <Tarjeta i={1} className="grid place-items-center px-6 py-14 text-center">
        <span aria-hidden className="grid size-14 place-items-center rounded-full bg-hundido text-suave">
          <Ico icon={Invoice01Icon} size={24} />
        </span>
        <h2 className="mt-5 text-[1.5rem] font-light tracking-[-0.03em]">No hay nada que cobrar en la mesa {mesa.n}</h2>
        <p className="a-etiqueta mt-2 max-w-[44ch] text-pretty">{porCobrar.length ? 'Estas mesas ya pidieron la cuenta:' : 'Ninguna mesa ha pedido la cuenta. Puedes cobrar cualquiera que tenga consumo.'}</p>
        {porCobrar.length > 0 && (
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {porCobrar.map((m) => (
              <li key={m.n}>
                <Boton tono="secundario" onClick={() => elegirMesa(m.n)}>
                  Mesa {m.n}
                  <span className="font-normal text-suave tabular-nums">{mxn0(consumoDe(s, m.n))}</span>
                </Boton>
              </li>
            ))}
          </ul>
        )}
        <Boton tono="fantasma" antes={Table01Icon} className="mt-4" onClick={() => setCambiaMesa(true)}>
          Elegir otra mesa
        </Boton>
      </Tarjeta>
      <CambiarMesa abierta={cambiaMesa} alCerrar={() => setCambiaMesa(false)} />
    </>
  )
}

/** La cuenta de la mesa que se atiende: propina, partes, forma de pago y el desglose. */
function Cuenta({ alTerminar, alCambiarMesa }: { alTerminar: (r: Recibo) => void; alCambiarMesa: () => void }) {
  const s = useSesion()
  const calma = usePrefs().movimiento === 'calma'
  const mesa = s.mesas.find((m) => m.n === s.mesa)!
  const [propina, setPropina] = useState(10)
  const [partes, setPartes] = useState(1)
  const [pagadas, setPagadas] = useState(0)
  const [metodo, setMetodo] = useState<Metodo>('efectivo')
  const [escrito, setEscrito] = useState('')
  const [procesando, setProcesando] = useState(false)
  const espera = useRef(0)
  useEffect(() => () => window.clearTimeout(espera.current), [])

  const consumo = consumoDe(s, mesa.n)
  const lineas = lineasDe(s, mesa.n)
  const previo = s.previo[mesa.n] ?? 0
  const sinEnviar = piezasDe(lineas.filter((l) => !l.enviada))
  const montoPropina = centavos((consumo * propina) / 100)
  const total = centavos(consumo + montoPropina)
  const porParte = centavos(total / partes)
  const ultima = pagadas === partes - 1
  // La última parte se lleva los centavos que sobran del reparto.
  const aPagar = ultima ? centavos(total - porParte * (partes - 1)) : porParte
  const pagado = centavos(porParte * pagadas)
  const recibido = Number(escrito || 0)
  const alcanza = metodo !== 'efectivo' || recibido >= aPagar - 0.004
  const empezada = pagadas > 0

  const cobrar = () => {
    const parteConsumo = centavos((aPagar * consumo) / total)
    registrarPago({ mesa: mesa.n, metodo, total: parteConsumo, propina: centavos(aPagar - parteConsumo) })
    const cambio = metodo === 'efectivo' ? centavos(recibido - aPagar) : 0
    setProcesando(false)
    setEscrito('')
    if (!ultima) {
      setPagadas(pagadas + 1)
      avisar({ titulo: `Parte ${pagadas + 1} de ${partes} cobrada`, detalle: cambio > 0 ? `${mxn(aPagar)} · cambio ${mxn(cambio)}` : mxn(aPagar), icono: Tick02Icon })
      return
    }
    alTerminar({ mesa: mesa.n, total, propina: montoPropina, metodo, cambio, partes, folio: `L-${4181 + s.pagos.length}` })
    liberarMesa(mesa.n)
  }
  const alCobrar = () => {
    if (metodo !== 'tarjeta') return cobrar()
    // La terminal tarda un momento en contestar.
    setProcesando(true)
    espera.current = window.setTimeout(cobrar, calma ? 900 : 1900)
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-x-4 gap-y-4 pt-4 lg:grid-cols-12">
        <Suelta i={0} className="min-w-0 lg:col-span-7 lg:col-start-1 lg:pt-4">
          <p className="a-etiqueta">Cobrar</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">Mesa {mesa.n}</h1>
            <Boton tono="secundario" talla="chico" antes={Table01Icon} disabled={empezada || procesando} onClick={alCambiarMesa}>
              Cambiar
            </Boton>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            <li>
              <Pildora tono="cristal" talla="grande">
                {personas(mesa.comensales)}
              </Pildora>
            </li>
            <li>
              <Pildora tono="cristal" talla="grande">
                Atiende {MESEROS[mesa.mesero].corto}
              </Pildora>
            </li>
            {mesa.estado === 'cuenta' && (
              <li>
                <Pildora tono="alerta" talla="grande" punto>
                  Pidió la cuenta{mesa.cuentaHace ? ` hace ${mesa.cuentaHace} min` : ''}
                </Pildora>
              </li>
            )}
          </ul>
        </Suelta>

        {/* El total: enorme y directo sobre el gradiente. */}
        <Suelta i={1} className="min-w-0 pt-3 pb-2 lg:col-span-7 lg:col-start-1 lg:pt-6 lg:pb-5">
          <p className="a-etiqueta">{empezada ? `Falta por cobrar · van ${pagadas} de ${partes} partes` : 'Total a cobrar'}</p>
          <Cifra key={mesa.n} valor={centavos(total - pagado)} decimales={2} prefijo="$" lectura={mxn(total - pagado)} className="-my-[0.07em] text-[clamp(4rem,9.6vw,8.5rem)]" />
          <p className="text-[0.9375rem] text-suave">
            Consumo <span className="font-medium text-tinta tabular-nums">{mxn(consumo)}</span>
            <span aria-hidden> · </span>
            propina <span className="font-medium text-tinta tabular-nums">{mxn(montoPropina)}</span>
          </p>
        </Suelta>

        <div inert={empezada || procesando} className={cx('grid min-w-0 gap-4 transition-opacity duration-300 lg:col-span-7 lg:col-start-1', (empezada || procesando) && 'opacity-55')}>
          <Tarjeta i={2} className="p-6 sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="a-etiqueta">Propina</h2>
                <Cifra valor={propina} sufijo="%" lectura={`${propina} por ciento`} className="mt-1 text-[3rem]" />
              </div>
              <div className="flex flex-wrap justify-end gap-1.5 pb-1">
                {[0, 10, 15, 20].map((p) => (
                  <button key={p} type="button" aria-pressed={propina === p} data-talla="chica" className={cx('a-pestana tabular-nums', propina !== p && 'a-hundido')} onClick={() => setPropina(p)}>
                    {p === 0 ? 'Sin propina' : `${p} %`}
                  </button>
                ))}
              </div>
            </div>
            <Deslizador className="mt-6" etiqueta="Propina" valor={propina} alCambiar={setPropina} min={0} max={25} texto={`${propina} por ciento, ${mxn(montoPropina)}`} marcas={PROPINAS} />
          </Tarjeta>

          <Tarjeta i={3} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 p-6 sm:p-7">
            <div>
              <h2 className="a-etiqueta">Dividir la cuenta</h2>
              <p className="mt-1 text-[1.375rem] leading-tight font-light tracking-[-0.025em]">
                {partes === 1 ? (
                  'Una sola cuenta'
                ) : (
                  <>
                    <span className="tabular-nums">{mxn(porParte)}</span> <span className="text-suave">por persona</span>
                  </>
                )}
              </p>
            </div>
            <Contador talla="grande" etiqueta="Partes de la cuenta" valor={partes} min={1} max={Math.max(2, mesa.sillas)} alCambiar={setPartes} />
          </Tarjeta>
        </div>

        <Tarjeta i={4} hueco="lg:sticky lg:top-4 lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1" className="flex flex-col p-5 sm:p-6 lg:max-h-[calc(100dvh-11rem)]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Forma de pago</h2>
            {partes > 1 && (
              <Pildora key={pagadas} tono="solido" className="a-brinca">
                Parte {pagadas + 1} de {partes}
              </Pildora>
            )}
          </div>
          <div inert={procesando} className="mt-4">
            <Segmentado etiqueta="Forma de pago" opciones={FORMAS} valor={metodo} alCambiar={setMetodo} talla="md" />
          </div>
          <div className="-mx-1 mt-5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
            {metodo === 'efectivo' && <Efectivo aPagar={aPagar} escrito={escrito} setEscrito={setEscrito} />}
            {metodo === 'tarjeta' && <ConTarjeta procesando={procesando} />}
            {metodo === 'transferencia' && <ConTransferencia mesa={mesa.n} aPagar={aPagar} />}
          </div>
          <BotonLiquido icono={ArrowRight01Icon} disabled={!alcanza || procesando} onClick={alCobrar} className="mt-4 w-full">
            {procesando ? 'Cobrando…' : metodo === 'transferencia' ? 'Confirmar' : 'Cobrar'} <span className="font-normal tabular-nums opacity-80">· {mxn(aPagar)}</span>
          </BotonLiquido>
        </Tarjeta>

        <Tarjeta i={5} hueco="lg:col-span-7 lg:col-start-1" className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">La cuenta</h2>
            {sinEnviar > 0 && (
              <Pildora tono="alerta" punto>
                {sinEnviar === 1 ? '1 pieza' : `${sinEnviar} piezas`} sin enviar a cocina
              </Pildora>
            )}
          </div>
          <ul className="mt-3 divide-y divide-raya">
            {previo > 0 && (
              <li className="flex items-baseline justify-between gap-3 py-3 text-[0.875rem]">
                <span>Rondas anteriores</span>
                <span className="tabular-nums">{mxn(previo)}</span>
              </li>
            )}
            {lineas.map((l) => {
              const detalle = resumenDe(l)
              return (
                <li key={l.id} className="flex items-baseline gap-3 py-3 text-[0.875rem]">
                  <span className="w-7 shrink-0 text-suave tabular-nums">{l.cantidad} ×</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-pretty">{platilloDe(l.platillo).nombre}</span>
                    {detalle && <span className="a-etiqueta mt-0.5 block">{detalle}</span>}
                  </span>
                  <span className="tabular-nums">{mxn(importeDe(l))}</span>
                </li>
              )
            })}
          </ul>
          <dl className="mt-2 grid gap-1.5 border-t border-raya pt-4">
            <Renglon nombre="Subtotal">{mxn(sinIva(consumo))}</Renglon>
            <Renglon nombre={`IVA ${IVA * 100} %`}>{mxn(consumo - sinIva(consumo))}</Renglon>
            <Renglon nombre={`Propina ${propina} %`}>{mxn(montoPropina)}</Renglon>
            <div className="mt-1.5">
              <Renglon nombre="Total" fuerte>
                {mxn(total)}
              </Renglon>
            </div>
          </dl>
        </Tarjeta>
      </div>
    </>
  )
}

function CambiarMesa({ abierta, alCerrar }: { abierta: boolean; alCerrar: () => void }) {
  const s = useSesion()
  return (
    <Hoja abierta={abierta} alCerrar={alCerrar} titulo="Cobrar otra mesa" nota="Se puede cobrar cualquier mesa con consumo.">
      <SelectorMesa
        mesas={s.mesas}
        valor={s.mesa}
        puede={(m) => sentada(m.estado) && consumoDe(s, m.n) > 0}
        alElegir={(n) => {
          elegirMesa(n)
          alCerrar()
        }}
      />
    </Hoja>
  )
}
