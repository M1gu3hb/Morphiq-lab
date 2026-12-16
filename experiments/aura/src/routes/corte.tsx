import { ArrowRight01Icon, SquareLock02Icon, PrinterIcon, Tick02Icon, Undo02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { CONTEO_INICIAL, DENOMINACIONES, METODOS, MOVIMIENTOS_CAJA, nombreDe, TURNO, VENTA_POR_METODO, type Denominacion, type Metodo } from '~/data/caja'
import { AHORA, DIAS, mxn, NEGOCIO } from '~/data/restaurante'
import { asomar } from '~/site/router'
import { useSesion } from '~/site/sesion'
import { avisar } from '~/ui/aviso'
import { BarraAccion } from '~/ui/barra-accion'
import { cx } from '~/ui/base'
import { Cifra, Matriz } from '~/ui/cifra'
import { Boton, BotonEnlace } from '~/ui/controles'
import { Estado } from '~/ui/estado'
import { Impresion } from '~/ui/impresion'
import { msDeImpresion, trabajoNuevo, useImpresora } from '~/ui/impresora'
import { Contador, FilaInterruptor } from '~/ui/entradas'
import { Reparto } from '~/ui/graficas'
import { Perilla } from '~/ui/perilla'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// Corte de caja: la venta del turno, lo que debe haber en el cajón contra lo que se contó (billete por
// billete), y dos perillas para lo que se decide al cerrar: el fondo de mañana y la propina de cocina.
// Lo que se cobró en Cobrar durante la visita ya viene sumado.

const centavos = (n: number) => Math.round(n * 100) / 100
/** El efectivo se redondea a cincuenta centavos, que es la moneda más chica que hay en el cajón. */
const aMedios = (n: number) => Math.round(n * 2) / 2
const conSigno = (n: number) => `${n < 0 ? '−' : '+'}${mxn(Math.abs(n))}`
const ORDEN: readonly Metodo[] = ['tarjeta', 'efectivo', 'transferencia']

/** Reparte un importe en billetes y monedas, de mayor a menor. */
function enDenominaciones(importe: number) {
  const piezas: Record<number, number> = {}
  let medios = Math.round(importe * 2)
  for (const d of DENOMINACIONES) {
    const n = Math.floor(medios / (d.valor * 2))
    if (n) piezas[d.valor] = n
    medios -= n * d.valor * 2
  }
  return piezas
}

function Renglon({ nombre, children, fuerte }: { nombre: ReactNode; children: ReactNode; fuerte?: boolean }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4', fuerte ? 'text-[0.9375rem] font-medium' : 'text-[0.875rem]')}>
      <dt className={fuerte ? undefined : 'text-suave'}>{nombre}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  )
}

/** Una fila del resumen dentro de la barra de confirmación (sobre fondo de tinta: sin colores de estado, el signo y la palabra bastan). */
function ResumenFila({ nombre, children, fuerte }: { nombre: ReactNode; children: ReactNode; fuerte?: boolean }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4', fuerte && 'font-medium')}>
      <dt className={fuerte ? undefined : 'opacity-75'}>{nombre}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  )
}

function FilaConteo({ d, piezas, alCambiar }: { d: Denominacion; piezas: number; alCambiar: (n: number) => void }) {
  const nombre = nombreDe(d)
  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="a-billete" data-tipo={d.tipo} aria-hidden>
        {d.valor < 1 ? '50¢' : d.tipo === 'moneda' ? d.valor : nombre}
      </span>
      <Contador etiqueta={d.tipo === 'billete' ? `Billetes de ${nombre}` : `Monedas de ${nombre}`} valor={piezas} max={400} alCambiar={alCambiar} />
      <span className="min-w-0 flex-1 text-right text-[0.9375rem] tabular-nums">{mxn(d.valor * piezas)}</span>
    </li>
  )
}

type Cierre = { venta: number; contado: number; diferencia: number; deposito: number; fondo: number }

/** El corte en papel: lo que sale de la impresora de la barra al imprimirlo (ui/impresion.tsx). */
function PapelCorte({ cierre }: { cierre: Cierre }) {
  return (
    <>
      <header className="text-center">
        <p className="text-[0.9375rem] font-medium tracking-[0.01em]">
          <span translate="no">{NEGOCIO.nombre}</span> · {NEGOCIO.sucursal}
        </p>
        <p className="s-recibo-tenue mt-0.5">
          Corte de caja · {TURNO.caja} · {TURNO.cajera}
        </p>
        <p className="s-recibo-tenue">
          Turno de {TURNO.abrio} a {AHORA.texto} · <span className="tabular-nums">{TURNO.tickets}</span> tickets
        </p>
      </header>
      <dl className="s-sumas mt-5">
        <div>
          <dt>Efectivo contado</dt>
          <dd>{mxn(cierre.contado)}</dd>
        </div>
        <div>
          <dt>Diferencia</dt>
          <dd>{cierre.diferencia === 0 ? 'Cuadra' : conSigno(cierre.diferencia)}</dd>
        </div>
        <div>
          <dt>Al banco</dt>
          <dd>{mxn(cierre.deposito)}</dd>
        </div>
        <div>
          <dt>Fondo de mañana</dt>
          <dd>{mxn(cierre.fondo)}</dd>
        </div>
      </dl>
      <div className="s-total">
        <span className="text-[0.8125rem] font-medium tracking-[0.04em] uppercase">Venta</span>
        <Cifra valor={cierre.venta} decimales={2} prefijo="$" cambio="sin" lectura={mxn(cierre.venta)} className="text-[2.25rem]" />
      </div>
      <div aria-hidden className="s-corte" />
      <p className="s-recibo-tenue text-center">Entrega {TURNO.cajera} · recibe quien abre mañana</p>
    </>
  )
}

function Cerrado({ cierre, alReabrir }: { cierre: Cierre; alReabrir: () => void }) {
  const impresora = useImpresora()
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
          Turno cerrado · {TURNO.caja} · {AHORA.texto}
        </p>
        <h1 tabIndex={-1} className="sr-only">
          Corte de caja terminado
        </h1>
        <Cifra valor={cierre.venta} decimales={2} prefijo="$" lectura={`Venta del turno ${mxn(cierre.venta)}`} className="mt-2 text-[clamp(3.5rem,11vw,7.5rem)]" />
      </Suelta>
      <Tarjeta i={1} hueco="mt-9" className="p-6 text-left sm:p-7">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
          <div>
            <dt className="a-etiqueta">Efectivo contado</dt>
            <dd className="mt-1 text-[0.9375rem] font-medium tabular-nums">{mxn(cierre.contado)}</dd>
          </div>
          <div>
            <dt className="a-etiqueta">Diferencia</dt>
            <dd className={cx('mt-1 text-[0.9375rem] font-medium tabular-nums', cierre.diferencia === 0 ? 'text-bien' : 'text-alerta')}>{cierre.diferencia === 0 ? 'Cuadra' : conSigno(cierre.diferencia)}</dd>
          </div>
          <div>
            <dt className="a-etiqueta">Al banco</dt>
            <dd className="mt-1 text-[0.9375rem] font-medium tabular-nums">{mxn(cierre.deposito)}</dd>
          </div>
          <div>
            <dt className="a-etiqueta">Fondo de mañana</dt>
            <dd className="mt-1 text-[0.9375rem] font-medium tabular-nums">{mxn(cierre.fondo)}</dd>
          </div>
        </dl>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-raya pt-6">
          <BotonEnlace a="dashboard" icono={ArrowRight01Icon}>
            Ver el día
          </BotonEnlace>
          <Boton
            tono="secundario"
            antes={PrinterIcon}
            disabled={impresora.ocupada}
            aria-busy={impresora.ocupada || undefined}
            onClick={() => impresora.imprimir(trabajoNuevo(msDeImpresion(9)))}
          >
            Imprimir otra vez
          </Boton>
          <Boton tono="fantasma" antes={Undo02Icon} onClick={alReabrir}>
            Reabrir el turno
          </Boton>
        </div>
      </Tarjeta>
      {impresora.fase !== 'lista' && <Impresion control={impresora} etiqueta={`Corte de ${TURNO.caja}`} papel={<PapelCorte cierre={cierre} />} className="mt-8" />}
    </div>
  )
}

export default function Corte() {
  const s = useSesion()
  const cobrado = (m: Metodo) => s.pagos.reduce((t, p) => t + (p.metodo === m ? p.total : 0), 0)
  const efectivoCobrado = aMedios(cobrado('efectivo'))
  const [conteo, setConteo] = useState<Record<number, number>>(() => {
    const extra = enDenominaciones(efectivoCobrado)
    return Object.fromEntries(DENOMINACIONES.map((d) => [d.valor, (CONTEO_INICIAL[d.valor] ?? 0) + (extra[d.valor] ?? 0)]))
  })
  const [fondo, setFondo] = useState(2000)
  const [cocina, setCocina] = useState(30)
  const [imprimir, setImprimir] = useState(true)
  const [enviar, setEnviar] = useState(true)
  const [cajon, setCajon] = useState(false)
  const [cierre, setCierre] = useState<Cierre | null>(null)

  // Al cerrar, el fondo se calma: pasa a la paleta cielo.
  useEffect(() => {
    if (!cierre) return
    asomar('cielo')
    return () => asomar(null)
  }, [cierre])

  // Cerrar (o reabrir) cambia toda la pantalla y el botón que se tocó desaparece: arriba, y el foco al título nuevo.
  const primero = useRef(true)
  useEffect(() => {
    if (primero.current) return void (primero.current = false)
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [cierre !== null])

  const porMetodo = Object.fromEntries(ORDEN.map((m) => [m, centavos(VENTA_POR_METODO[m] + cobrado(m))])) as Record<Metodo, number>
  const venta = centavos(ORDEN.reduce((t, m) => t + porMetodo[m], 0))
  const ventasEfectivo = centavos(VENTA_POR_METODO.efectivo + efectivoCobrado)
  const esperado = centavos(MOVIMIENTOS_CAJA.reduce((t, m) => t + m.monto, 0) + ventasEfectivo)
  const contado = centavos(DENOMINACIONES.reduce((t, d) => t + d.valor * (conteo[d.valor] ?? 0), 0))
  const diferencia = centavos(contado - esperado)
  const deposito = Math.max(0, centavos(contado - fondo))
  const propinas = centavos(DIAS.hoy.propinas + s.pagos.reduce((t, p) => t + p.propina, 0))
  const paraCocina = centavos((propinas * cocina) / 100)

  if (cierre) return <Cerrado cierre={cierre} alReabrir={() => setCierre(null)} />

  const estado = diferencia === 0 ? { tono: 'bien' as const, texto: 'Cuadra al centavo' } : diferencia < 0 ? { tono: Math.abs(diferencia) > 50 ? ('mal' as const) : ('alerta' as const), texto: `Faltan ${mxn(-diferencia)}` } : { tono: 'alerta' as const, texto: `Sobran ${mxn(diferencia)}` }
  const cerrar = () => {
    setCierre({ venta, contado, diferencia, deposito, fondo })
    const hechos = [imprimir && 'impreso', enviar && 'enviado al dueño'].filter(Boolean).join(' y ')
    avisar({ titulo: hechos ? `Corte ${hechos}` : 'Corte guardado', detalle: cajon ? 'El cajón quedó abierto para el retiro.' : `${TURNO.caja} · ${TURNO.cajera}`, icono: Tick02Icon })
  }
  const fila = (d: Denominacion) => <FilaConteo key={d.valor} d={d} piezas={conteo[d.valor] ?? 0} alCambiar={(n) => setConteo((c) => ({ ...c, [d.valor]: n }))} />

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 pt-4 lg:grid-cols-12">
        <Suelta i={0} className="min-w-0 lg:col-span-7 lg:pt-4">
          <p className="a-etiqueta">Corte de caja</p>
          <h1 tabIndex={-1} className="mt-1.5 text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em] rounded-control outline-offset-4">
            {TURNO.caja}
          </h1>
          <p className="mt-2.5 text-[0.9375rem] text-suave">
            <span className="font-medium text-tinta">{TURNO.cajera}</span> · abrió <span className="font-medium text-tinta tabular-nums">{TURNO.abrio}</span> ·{' '}
            <span className="font-medium text-tinta tabular-nums">{TURNO.tickets}</span> tickets
          </p>
        </Suelta>

        {/* La venta del turno, directa sobre el gradiente, y cómo se cobró. */}
        {/* Orden de llegada (ui/construir.ts): lo esperado (venta y «debe haber») primero, luego el conteo y al final lo de mañana. */}
        <Suelta i={0} className="min-w-0 pt-3 lg:col-span-7 lg:col-start-1 lg:pt-6 lg:pb-3">
          <p className="a-etiqueta">Venta del turno</p>
          <Cifra valor={venta} decimales={2} prefijo="$" lectura={mxn(venta)} className="-my-[0.07em] text-[clamp(3.5rem,8.6vw,7.5rem)]" />
          <Reparto className="mt-7 max-w-[34rem]" etiqueta="Cómo se cobró el turno" partes={ORDEN.map((m) => ({ nombre: METODOS[m].nombre, parte: porMetodo[m] / venta }))} />
          <dl className="mt-5 flex max-w-[34rem] flex-wrap gap-x-10 gap-y-3">
            {ORDEN.map((m) => (
              <div key={m}>
                <dt className="a-etiqueta">{METODOS[m].nombre}</dt>
                <dd className="mt-0.5 text-[1.25rem] font-light tracking-[-0.02em] tabular-nums">{mxn(porMetodo[m])}</dd>
              </div>
            ))}
          </dl>
        </Suelta>

        <Tarjeta i={1} hueco="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1" className="p-6 sm:p-7">
          <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Efectivo en el cajón</h2>
          <p className="a-etiqueta mt-1">Lo que entró y salió además de las ventas.</p>
          <dl className="mt-5 grid gap-2.5">
            {MOVIMIENTOS_CAJA.slice(0, 1).map((m) => (
              <Renglon key={m.concepto} nombre={m.concepto}>
                {conSigno(m.monto)}
              </Renglon>
            ))}
            <Renglon nombre="Ventas en efectivo">{conSigno(ventasEfectivo)}</Renglon>
            {MOVIMIENTOS_CAJA.slice(1).map((m) => (
              <Renglon
                key={m.concepto}
                nombre={
                  <>
                    {m.concepto} <span className="text-tenue tabular-nums">{m.hora}</span>
                  </>
                }
              >
                {conSigno(m.monto)}
              </Renglon>
            ))}
          </dl>
          <div className="mt-5 border-t border-raya pt-5">
            <p className="a-etiqueta">Debe haber</p>
            <Cifra valor={esperado} decimales={2} prefijo="$" lectura={mxn(esperado)} className="mt-1 text-[2.75rem]" />
          </div>
        </Tarjeta>

        <Tarjeta i={2} hueco="lg:col-span-12" className="p-6 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Conteo del cajón</h2>
              <p className="a-etiqueta mt-1 max-w-[46ch] text-pretty">Cuenta billete por billete: el total se compara solo con lo que debe haber.</p>
            </div>
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              <div>
                <p className="a-etiqueta">Contado</p>
                <Cifra valor={contado} decimales={2} prefijo="$" lectura={mxn(contado)} className="mt-1 text-[2.75rem]" />
              </div>
              <p className="pb-1.5" aria-live="polite">
                <Estado key={estado.texto} tono={estado.tono} talla="grande" className="a-brinca">
                  {estado.texto}
                </Estado>
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-x-12 gap-y-6 border-t border-raya pt-5 md:grid-cols-2">
            <div>
              <h3 className="a-etiqueta">Billetes</h3>
              <ul className="mt-2">{DENOMINACIONES.filter((d) => d.tipo === 'billete').map(fila)}</ul>
            </div>
            <div>
              <h3 className="a-etiqueta">Monedas</h3>
              <ul className="mt-2">{DENOMINACIONES.filter((d) => d.tipo === 'moneda').map(fila)}</ul>
            </div>
          </div>
        </Tarjeta>

        <Tarjeta i={3} hueco="lg:col-span-7 lg:self-stretch" className="p-6 sm:p-7">
          <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Para mañana</h2>
          <div className="mt-6 grid justify-items-center gap-x-6 gap-y-10 sm:grid-cols-2">
            <div className="grid justify-items-center text-center">
              <Perilla etiqueta="Fondo de caja para mañana" valor={fondo} alCambiar={setFondo} min={1000} max={4000} paso={100} tamano={176} marcas={31} texto={mxn(fondo)}>
                <Matriz texto={String(fondo)} alto={20} />
                <span className="a-etiqueta mt-1.5 text-[0.6875rem]">pesos</span>
              </Perilla>
              <h3 className="mt-5 text-[0.9375rem] font-medium">Fondo de caja</h3>
              <p className="a-etiqueta mt-1">
                Al banco se van <span className="font-medium text-tinta tabular-nums">{mxn(deposito)}</span>
              </p>
            </div>
            <div className="grid justify-items-center text-center">
              <Perilla etiqueta="Parte de la propina para cocina" valor={cocina} alCambiar={setCocina} min={0} max={50} paso={5} tamano={176} marcas={21} texto={`${cocina} por ciento, ${mxn(paraCocina)}`}>
                <Matriz texto={String(cocina)} alto={20} />
                <span className="a-etiqueta mt-1.5 text-[0.6875rem]">por ciento</span>
              </Perilla>
              <h3 className="mt-5 text-[0.9375rem] font-medium">Propina para cocina</h3>
              <p className="a-etiqueta mt-1">
                Cocina <span className="font-medium text-tinta tabular-nums">{mxn(paraCocina)}</span>
                <span aria-hidden> · </span>
                piso <span className="font-medium text-tinta tabular-nums">{mxn(propinas - paraCocina)}</span>
              </p>
            </div>
          </div>
        </Tarjeta>

        <Tarjeta i={3} hueco="lg:col-span-5 lg:self-stretch" className="flex flex-col p-6 sm:p-7">
          <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Al cerrar</h2>
          <div className="mt-2 mb-5 divide-y divide-raya">
            <FilaInterruptor titulo="Imprimir el corte" nota="Sale en la impresora de la barra." activo={imprimir} alCambiar={setImprimir} />
            <FilaInterruptor titulo="Enviar el resumen al dueño" nota="Por WhatsApp, con la venta y la diferencia." activo={enviar} alCambiar={setEnviar} />
            <FilaInterruptor titulo="Dejar el cajón abierto" nota="Para sacar el depósito del banco." activo={cajon} alCambiar={setCajon} />
          </div>
          {/* «Cerrar turno» es una píldora que se transforma en la barra de confirmación: la pregunta, el resumen que antes
              mostraba la hoja y las dos acciones. La barra crece hacia arriba sobre la tarjeta; nada se mueve. */}
          <BarraAccion
            completo
            className="mt-auto"
            etiqueta="Cerrar turno"
            icono={SquareLock02Icon}
            nombre={`Confirmar el cierre del turno de ${TURNO.caja}`}
            aviso={
              diferencia === 0
                ? 'El cajón cuadra. Después de cerrar ya no se cobra en este turno.'
                : `¿Cerrar con ${diferencia < 0 ? 'un faltante' : 'un sobrante'} de ${mxn(Math.abs(diferencia))}? Queda anotado.`
            }
            detalle={
              <dl className="grid gap-1.5">
                <ResumenFila nombre="Venta del turno">{mxn(venta)}</ResumenFila>
                <ResumenFila nombre="Debe haber en el cajón">{mxn(esperado)}</ResumenFila>
                <ResumenFila nombre="Contado">{mxn(contado)}</ResumenFila>
                <ResumenFila nombre="Diferencia">{diferencia === 0 ? 'Cuadra' : conSigno(diferencia)}</ResumenFila>
                <ResumenFila nombre="Depósito al banco" fuerte>
                  {mxn(deposito)}
                </ResumenFila>
              </dl>
            }
            acciones={[
              { id: 'cancelar', nombre: 'Cancelar' },
              { id: 'cerrar', nombre: 'Cerrar turno', icono: SquareLock02Icon, tono: 'fuerte', onClick: cerrar },
            ]}
          />
        </Tarjeta>
      </div>
    </>
  )
}
