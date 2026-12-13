import { useState } from 'react'

import { AHORA, COCINA, DIAS, fechaLarga, hora, MESAS, MESEROS, miles, mxn, mxn0, NEGOCIO, PAGOS, PLATILLOS, SALON, SEMANA, type Dia } from '~/data/restaurante'
import { cx, vars } from '~/ui/base'
import { Cifra, Matriz, MatrizCuenta } from '~/ui/cifra'
import { Delta, Pildora, Segmentado } from '~/ui/controles'
import { AnilloMesas, Barras, GraficaHoras, Linea, Reparto, type BarraHora } from '~/ui/graficas'
import { FichaLiquida } from '~/ui/ficha-liquida'
import { Heroes, Suelta, Tarjeta } from '~/ui/tarjeta'

// Dashboard del día: lo que el dueño de Morphiq POS quiere saber de un vistazo un sábado a las 19:40.
// Orden de entrada: título, la venta (la cifra grande y sus horas), las cuatro fichas de la derecha,
// y abajo lo más pedido, las propinas y la semana. Las tarjetas grandes se pueden despegar.

const RANGOS = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'ayer', label: 'Ayer' },
] as const

function barrasDe(dia: Dia): BarraHora[] {
  const ayer = DIAS.ayer.horas
  return dia.horas.map((h, j) => ({
    clave: String(h.hora),
    valor: h.venta,
    antes: dia.id === 'hoy' && !h.pronostico ? ayer[j].venta : undefined,
    pronostico: h.pronostico,
    ahora: h.parcial,
    texto: `${hora(h.hora)} · ${mxn0(h.venta)}${h.pronostico ? ' estimado' : h.parcial ? ' hasta ahora' : ''}`,
  }))
}

function Venta({ dia }: { dia: Dia }) {
  const hoy = dia.id === 'hoy'
  const cambio = dia.venta / dia.referencia.venta - 1
  const mejor = dia.horas.filter((h) => !h.pronostico).reduce((a, b) => (b.venta > a.venta ? b : a))
  return (
    <Tarjeta i={1} hueco="lg:col-span-7 lg:row-span-2" className="flex flex-col p-6 sm:p-8" despega="venta" nombre="la venta del día">
      <p className="a-etiqueta">{hoy ? 'Venta de hoy' : 'Venta de ayer'}</p>
      <Cifra valor={dia.venta} decimales={2} prefijo="$" lectura={mxn(dia.venta)} className="mt-2 text-[clamp(3.25rem,8.4vw,6.75rem)]" />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Delta cambio={cambio} contra={`vs ${dia.referencia.texto}`} talla="grande" />
        <Pildora talla="grande" tono="cristal">
          {dia.cierreEstimado ? (
            <>
              Cierre estimado <span className="tabular-nums">{mxn0(dia.cierreEstimado)}</span>
            </>
          ) : (
            <>
              Mejor hora <span className="tabular-nums">{hora(mejor.hora)}</span>
            </>
          )}
        </Pildora>
      </div>
      <GraficaHoras
        className="mt-auto pt-14"
        barras={barrasDe(dia)}
        etiqueta={`Venta por hora de ${dia.nombre.toLowerCase()}, de las 9 a las 22 horas. La mejor hora fue las ${mejor.hora} con ${mxn0(mejor.venta)}`}
      />
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.75rem] text-suave">
        {hoy && (
          <>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-1.5 rounded-full bg-tinta" /> Esta hora
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="a-rayado h-2.5 w-1.5 rounded-full shadow-[inset_0_0_0_1px_var(--a-raya)]" style={vars({ '--a-rayado': 'var(--a-tinta-suave)' })} /> Pronóstico
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-0.5 w-3 rounded-full bg-tinta/45" /> Ayer
            </li>
          </>
        )}
        <li className="ml-auto tabular-nums">Corte {hoy ? AHORA.texto : '23:10'}</li>
      </ul>
    </Tarjeta>
  )
}

function Fichas({ dia }: { dia: Dia }) {
  const ticket = dia.venta / dia.tickets
  return (
    <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:row-span-2">
      <FichaLiquida i={2} className="flex flex-col p-5">
        <p className="a-etiqueta">Ticket promedio</p>
        <Cifra valor={ticket} decimales={2} prefijo="$" lectura={mxn(ticket)} className="mt-1.5 text-[clamp(2.25rem,4.4vw,3rem)]" />
        <div className="mt-2.5">
          <Delta cambio={ticket / dia.ticketPromedioAntes - 1} />
        </div>
        <Barras className="mt-auto pt-5" alto={64} datos={[301, 312, 296, 322, 318, dia.ticketPromedioAntes, ticket]} etiqueta={`Ticket promedio de los últimos siete días; el último, ${mxn(ticket)}`} />
      </FichaLiquida>

      <FichaLiquida i={3} solida className="flex flex-col p-5">
        <p className="a-etiqueta">Tickets</p>
        <MatrizCuenta valor={dia.tickets} alto={68} lectura={`${dia.tickets} tickets`} className="mt-4" />
        <p className="mt-auto pt-5 text-[0.8125rem] text-suave">
          <span className="font-medium text-tinta tabular-nums">{miles(dia.comensales)}</span> comensales
          <br />
          <span className="tabular-nums">{(dia.comensales / dia.tickets).toFixed(1)}</span> por ticket
        </p>
      </FichaLiquida>

      <FichaLiquida i={4} className="flex flex-col p-5">
        <p className="a-etiqueta">Mesas ahora</p>
        <AnilloMesas
          mesas={MESAS}
          className="mx-auto mt-3 w-[min(100%,9.5rem)]"
          etiqueta={`${SALON.ocupadas} de ${NEGOCIO.mesas} mesas ocupadas; ${SALON.cuenta} pidieron la cuenta, ${SALON.reservadas} reservadas y ${SALON.libres} libres`}
        >
          <Cifra valor={SALON.ocupadas} className="text-[2.5rem]" />
          <p className="a-etiqueta -mt-0.5">de {NEGOCIO.mesas}</p>
        </AnilloMesas>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          <Pildora tono="alerta" punto>
            {SALON.cuenta} por cobrar
          </Pildora>
          <Pildora>{SALON.libres} libres</Pildora>
        </div>
      </FichaLiquida>

      <FichaLiquida i={5} className="flex flex-col p-5">
        <p className="a-etiqueta">Comanda a mesa</p>
        <div className="mt-4 flex min-w-0 items-end gap-1.5">
          <Matriz texto={`${COCINA.minutos}:${COCINA.segundos}`} alto={52} lectura={`${COCINA.minutos} minutos ${COCINA.segundos} segundos`} />
          <span className="a-etiqueta pb-0.5">min</span>
        </div>
        <p className="mt-auto pt-5 text-[0.8125rem] text-suave">
          Estancia promedio
          <br />
          <span className="font-medium text-tinta tabular-nums">{SALON.estancia} min</span> por mesa
        </p>
        <div className="mt-2.5">
          <Pildora tono="bien" punto>
            Meta de {COCINA.meta} min
          </Pildora>
        </div>
      </FichaLiquida>
    </div>
  )
}

function Platillos({ dia }: { dia: Dia }) {
  // Los platillos son los de hoy; para ayer se escalan a los tickets de ese día.
  const factor = dia.tickets / DIAS.hoy.tickets
  const max = PLATILLOS[0].vendidos
  return (
    <Tarjeta i={6} hueco="lg:col-span-5" className="p-6 sm:p-7" despega="platillos" nombre="lo más pedido">
      <p className="a-etiqueta">Lo más pedido {dia.id === 'hoy' ? 'hoy' : 'ayer'}</p>
      <ol className="mt-4 space-y-3.5">
        {PLATILLOS.map((p, j) => (
          <li key={p.nombre} className="grid grid-cols-[1.25rem_1fr_auto] items-baseline gap-x-3">
            <span className="text-[0.75rem] text-tenue tabular-nums">{j + 1}</span>
            <span className="min-w-0">
              <span className="block text-[0.9375rem] leading-snug font-medium text-pretty">{p.nombre}</span>
              <span className="a-etiqueta">
                {p.categoria} · <span className="tabular-nums">{mxn0(p.precio)}</span>
              </span>
            </span>
            <span className="text-right">
              <span className="block text-[1.125rem] font-light tracking-[-0.02em] tabular-nums">{Math.round(p.vendidos * factor)}</span>
            </span>
            <span className="col-span-2 col-start-2 mt-2 block h-1 rounded-full bg-hundido">
              <span className="a-barra block h-full rounded-full" style={{ width: `${(p.vendidos / max) * 100}%`, background: j === 0 ? 'var(--a-tinta)' : 'color-mix(in srgb, var(--a-tinta) 34%, transparent)', transformOrigin: '0 50%', ...vars({ '--j': j * 3 }) }} />
            </span>
          </li>
        ))}
      </ol>
    </Tarjeta>
  )
}

function Propinas({ dia }: { dia: Dia }) {
  // Las propinas por mesero son las de hoy; para ayer se escalan al total de ese día.
  const factor = dia.propinas / DIAS.hoy.propinas
  const max = MESEROS[0].propina
  return (
    <Tarjeta i={7} hueco="lg:col-span-4" className="p-6 sm:p-7" despega="propinas" nombre="las propinas">
      <p className="a-etiqueta">Propinas</p>
      <Cifra valor={dia.propinas} decimales={2} prefijo="$" lectura={mxn(dia.propinas)} className="mt-1.5 text-[2.5rem]" />
      <p className="a-etiqueta mt-1 tabular-nums">{((dia.propinas / dia.venta) * 100).toFixed(1)} % de la venta</p>
      <ul className="mt-5 space-y-3">
        {MESEROS.map((m, j) => (
          <li key={m.nombre} className="grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-3">
            <span aria-hidden className={cx('grid size-9 place-items-center rounded-full text-[0.6875rem] font-semibold', j === 0 ? 'bg-tinta text-papel' : 'bg-hundido text-suave')}>
              {m.iniciales}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[0.875rem] font-medium">{m.nombre}</span>
              <span className="mt-1.5 block h-1 rounded-full bg-hundido">
                <span className="a-barra block h-full rounded-full" style={{ width: `${(m.propina / max) * 100}%`, background: j === 0 ? 'var(--a-tinta)' : 'color-mix(in srgb, var(--a-tinta) 34%, transparent)', transformOrigin: '0 50%', ...vars({ '--j': j * 3 }) }} />
              </span>
            </span>
            <span className="text-right text-[0.875rem] tabular-nums">
              {mxn0(m.propina * factor)}
              <span className="a-etiqueta block">{m.mesas} mesas</span>
            </span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  )
}

function Semana() {
  const mejor = SEMANA.reduce((a, b) => (b.venta > a.venta ? b : a))
  const total = SEMANA.reduce((s, d) => s + d.venta, 0)
  return (
    <Tarjeta i={8} hueco="lg:col-span-3" className="flex flex-col p-6 sm:p-7">
      <p className="a-etiqueta">Últimos 7 días</p>
      <p className="mt-1.5 text-[1.5rem] font-light tracking-[-0.03em] tabular-nums">{mxn0(total)}</p>
      <Linea className="mt-4" datos={SEMANA.map((d) => d.venta)} marcas={SEMANA.map((d) => d.dia)} ancho={220} alto={76} etiqueta={`Venta de los últimos siete días. El mejor fue el ${mejor.nombre} con ${mxn0(mejor.venta)}; hoy va en ${mxn0(DIAS.hoy.venta)}`} />
      <dl className="mt-5 space-y-2 text-[0.8125rem]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-suave">Mejor día, {mejor.nombre}</dt>
          <dd className="font-medium tabular-nums">{mxn0(mejor.venta)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-suave">Promedio diario</dt>
          <dd className="font-medium tabular-nums">{mxn0(total / SEMANA.length)}</dd>
        </div>
      </dl>
      <p className="a-etiqueta mt-auto pt-6">Cómo se pagó la semana</p>
      <Reparto className="mt-3" partes={PAGOS.map((p) => ({ nombre: p.metodo, parte: p.parte }))} etiqueta="Formas de pago de la semana: tarjeta 62 por ciento, efectivo 27 y transferencia 11" />
    </Tarjeta>
  )
}

export default function Dashboard() {
  const [rango, setRango] = useState<'hoy' | 'ayer'>('hoy')
  const dia = DIAS[rango]
  return (
    <Heroes>
      <Suelta i={0} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-4 pb-6 sm:pt-8 sm:pb-8">
        <div>
          <p className="a-etiqueta first-letter:uppercase">
            {fechaLarga()} · {NEGOCIO.sucursal}
          </p>
          <h1 className="mt-1.5 text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">El día en {NEGOCIO.nombre}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Pildora tono="cristal" talla="grande" punto="bien">
            Abierto
          </Pildora>
          <Segmentado etiqueta="Día que se muestra" opciones={RANGOS} valor={rango} alCambiar={setRango} />
        </div>
      </Suelta>

      <div className="grid gap-4 lg:grid-cols-12">
        <Venta dia={dia} />
        <Fichas dia={dia} />
        <Platillos dia={dia} />
        <Propinas dia={dia} />
        <Semana />
      </div>
    </Heroes>
  )
}
