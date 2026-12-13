import { ArrowRight01Icon, Calendar03Icon, Cancel01Icon, Invoice01Icon, Table01Icon } from '@hugeicons/core-free-icons'
import { useRef, useState, type ReactNode } from 'react'

import { piezasDe } from '~/data/menu'
import { AHORA, MESEROS, mxn, mxn0, SALON } from '~/data/restaurante'
import { ESTADOS, horaDeLlegada, ZONAS, type Mesa, type Zona } from '~/data/salon'
import { navegar } from '~/site/router'
import { abrirMesa, consumoDe, elegirMesa, liberarMesa, lineasDe, pedirCuenta, restaurarReserva, useSesion, type Sesion } from '~/site/sesion'
import { avisar } from '~/ui/aviso'
import { cx, Ico, useMedia } from '~/ui/base'
import { Cifra, Matriz } from '~/ui/cifra'
import { Boton, BotonLiquido, Pildora, Segmentado } from '~/ui/controles'
import { Contador } from '~/ui/entradas'
import { AnilloMesas } from '~/ui/graficas'
import { Hoja } from '~/ui/hoja'
import { MesaObjeto } from '~/ui/mesa'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// Mapa de mesas: el salón visto desde arriba. Cada mesa es un objeto que dice su estado por la forma
// (hueca, sólida, punteada, encendida) y, al tocarla, abre lo que se puede hacer con ella.

type Filtro = 'todo' | Zona
const FILTROS: readonly { value: Filtro; label: string }[] = [{ value: 'todo', label: 'Todo' }, ...(Object.keys(ZONAS) as Zona[]).map((z) => ({ value: z, label: ZONAS[z].nombre }))]

const personas = (n: number) => `${n} ${n === 1 ? 'persona' : 'personas'}`
const FORMAS = { redonda: 'redonda', cuadrada: 'cuadrada', larga: 'larga', banco: 'banco de barra' } as const

function Plano({ mesas, filtro, elegida, alElegir }: { mesas: readonly Mesa[]; filtro: Filtro; elegida: number | null; alElegir: (m: Mesa) => void }) {
  return (
    <>
      {/* De tablet para arriba: el plano, con cada mesa en su lugar. */}
      <div className="relative pt-7 max-sm:hidden">
        <p aria-hidden className="a-etiqueta absolute top-0 left-0">
          Salón
        </p>
        <p aria-hidden className="a-etiqueta absolute top-0 left-[64%]">
          Terraza
        </p>
        <div className="a-plano">
          <span aria-hidden className="absolute top-[2%] left-[61%] h-[72%] w-px bg-raya" />
          <span aria-hidden className="a-etiqueta absolute top-[88.7%] left-[57%] -translate-y-1/2">
            Barra
          </span>
          <span aria-hidden className="a-hundido absolute top-[94.2%] left-[64.5%] h-[5%] w-[35%] rounded-full" />
          {mesas.map((m) => (
            <MesaObjeto key={m.n} mesa={m} enPlano elegida={m.n === elegida} apagada={filtro !== 'todo' && m.zona !== filtro} alElegir={alElegir} />
          ))}
        </div>
      </div>
      {/* En el teléfono no cabe un plano que se pueda tocar: las mismas mesas, en filas por zona. */}
      <div className="grid gap-6 sm:hidden">
        {(Object.keys(ZONAS) as Zona[])
          .filter((z) => filtro === 'todo' || z === filtro)
          .map((z) => (
            <div key={z}>
              <p className="a-etiqueta">{ZONAS[z].nombre}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-3">
                {mesas
                  .filter((m) => m.zona === z)
                  .map((m) => (
                    <MesaObjeto key={m.n} mesa={m} elegida={m.n === elegida} alElegir={alElegir} />
                  ))}
              </div>
            </div>
          ))}
      </div>
    </>
  )
}

function Leyenda({ mesas }: { mesas: readonly Mesa[] }) {
  const cuenta = (e: Mesa['estado']) => mesas.filter((m) => m.estado === e).length
  const MUESTRA: Record<Mesa['estado'], string> = {
    ocupada: 'bg-[var(--a-cristal-fuerte)] shadow-[inset_0_0_0_1px_var(--a-filo),var(--a-sombra-control)]',
    cuenta: 'bg-alerta',
    libre: 'shadow-[inset_0_0_0_1px_var(--a-raya)]',
    reservada: 'border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--a-tinta)_44%,transparent)]',
  }
  return (
    <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-raya pt-5 text-[0.8125rem]">
      {(['ocupada', 'cuenta', 'libre', 'reservada'] as const).map((e) => (
        <li key={e} className="flex items-center gap-2">
          <span aria-hidden className={cx('size-3.5 rounded-full', MUESTRA[e])} />
          <span className="font-medium tabular-nums">{cuenta(e)}</span>
          <span className="text-suave">{ESTADOS[e].plural}</span>
        </li>
      ))}
    </ul>
  )
}

function Dato({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="a-etiqueta">{nombre}</dt>
      <dd className="mt-1 text-[0.9375rem] font-medium">{children}</dd>
    </div>
  )
}

function Mesero({ i }: { i: number }) {
  const m = MESEROS[i]
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="grid size-7 place-items-center rounded-full bg-hundido text-[0.625rem] font-semibold text-suave">
        {m.iniciales}
      </span>
      {m.corto}
    </span>
  )
}

/** Lo que se puede hacer con una mesa, según su estado. */
function Detalle({ mesa, s, alTerminar }: { mesa: Mesa; s: Sesion; alTerminar?: () => void }) {
  const [comensales, setComensales] = useState(Math.min(2, mesa.sillas))
  const [mesero, setMesero] = useState(mesa.mesero)

  if (mesa.estado === 'libre')
    return (
      <div>
        <Pildora punto>Libre · {mesa.sillas === 1 ? '1 lugar' : `${mesa.sillas} lugares`}</Pildora>
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-[0.9375rem] font-medium">Comensales</p>
          <Contador talla="grande" etiqueta="Comensales" valor={comensales} min={1} max={mesa.sillas} alCambiar={setComensales} />
        </div>
        <p className="mt-6 text-[0.9375rem] font-medium">Quién atiende</p>
        <div role="group" aria-label="Quién atiende" className="mt-3 flex flex-wrap gap-2">
          {MESEROS.map((m, i) => (
            <button key={m.nombre} type="button" aria-pressed={i === mesero} onClick={() => setMesero(i)} className={cx('a-pestana', i !== mesero && 'a-hundido')}>
              {m.corto}
            </button>
          ))}
        </div>
        <BotonLiquido
          className="mt-8 w-full"
          icono={ArrowRight01Icon}
          onClick={() => {
            abrirMesa(mesa.n, comensales, mesero)
            avisar({ titulo: `Mesa ${mesa.n} abierta`, detalle: `${personas(comensales)} con ${MESEROS[mesero].corto}`, icono: Table01Icon })
          }}
        >
          Abrir mesa
        </BotonLiquido>
      </div>
    )

  if (mesa.estado === 'reservada' && mesa.reserva) {
    const [h, min] = mesa.reserva.hora.split(':').map(Number)
    const faltan = h * 60 + min - (AHORA.hora * 60 + AHORA.minuto)
    return (
      <div>
        <Pildora icono={Calendar03Icon}>Reservada</Pildora>
        <div className="mt-6 flex items-end justify-between gap-4">
          <Matriz texto={mesa.reserva.hora} alto={46} lectura={`Reserva a las ${mesa.reserva.hora}`} />
          <p className="a-etiqueta pb-1 tabular-nums">{faltan > 0 ? `Faltan ${faltan} min` : 'Ya es hora'}</p>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
          <Dato nombre="A nombre de">{mesa.reserva.nombre}</Dato>
          <Dato nombre="Para">{personas(mesa.reserva.personas)}</Dato>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Boton
            icono={ArrowRight01Icon}
            onClick={() => {
              abrirMesa(mesa.n, Math.min(mesa.reserva!.personas, mesa.sillas), mesa.mesero)
              avisar({ titulo: `Mesa ${mesa.n} abierta`, detalle: `${mesa.reserva!.nombre}, ${personas(mesa.reserva!.personas)}`, icono: Table01Icon })
            }}
          >
            Sentar ahora
          </Boton>
          <Boton
            tono="fantasma"
            onClick={() => {
              liberarMesa(mesa.n)
              // Una hoja modal vuelve inerte lo que queda fuera, también el aviso: se cierra para que «Deshacer» responda.
              alTerminar?.()
              avisar({
                titulo: `Reserva de la mesa ${mesa.n} liberada`,
                detalle: `${mesa.reserva!.nombre}, ${mesa.reserva!.hora}`,
                tono: 'alerta',
                icono: Calendar03Icon,
                accion: {
                  texto: 'Deshacer',
                  alHacer: () => {
                    if (restaurarReserva(mesa)) avisar({ titulo: `La reserva de la mesa ${mesa.n} sigue en pie`, icono: Calendar03Icon })
                  },
                },
              })
            }}
          >
            Liberar reserva
          </Boton>
        </div>
      </div>
    )
  }

  const cobrando = mesa.estado === 'cuenta'
  const consumo = consumoDe(s, mesa.n)
  const lineas = lineasDe(s, mesa.n)
  const nuevas = piezasDe(lineas.filter((l) => !l.enviada))
  const parte = Math.min(1, mesa.minutos / (SALON.estancia * 1.5))
  return (
    <div>
      {cobrando ? (
        <Pildora tono="alerta" punto>
          Pidió la cuenta{mesa.cuentaHace ? ` hace ${mesa.cuentaHace} min` : ''}
        </Pildora>
      ) : (
        <Pildora tono="bien" punto>
          Ocupada
        </Pildora>
      )}
      <p className="a-etiqueta mt-6">Consumo</p>
      <Cifra key={mesa.n} valor={consumo} decimales={2} prefijo="$" lectura={mxn(consumo)} className="mt-1 text-[2.75rem]" />
      {nuevas > 0 && <p className="a-etiqueta mt-2">Más {nuevas === 1 ? '1 pieza' : `${nuevas} piezas`} sin enviar a cocina</p>}
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
        <Dato nombre="Comensales">
          {mesa.comensales} de {mesa.sillas}
        </Dato>
        <Dato nombre="Atiende">
          <Mesero i={mesa.mesero} />
        </Dato>
        <Dato nombre="Llegaron">
          <span className="tabular-nums">{horaDeLlegada(mesa.minutos)}</span>
        </Dato>
        <Dato nombre="Por persona">
          <span className="tabular-nums">{mxn0(consumo / Math.max(1, mesa.comensales))}</span>
        </Dato>
      </dl>
      <div className="mt-6">
        <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
          <span className="font-medium tabular-nums">{mesa.minutos} min en la mesa</span>
          <span className="text-suave tabular-nums">Promedio {SALON.estancia} min</span>
        </div>
        <div className="relative mt-2.5 h-1.5 rounded-full bg-hundido" role="img" aria-label={`Lleva ${mesa.minutos} minutos; el promedio de hoy es ${SALON.estancia}`}>
          <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${parte * 100}%`, background: mesa.minutos > SALON.estancia ? 'var(--a-alerta)' : 'var(--a-tinta)' }} />
          <span className="absolute -inset-y-1 w-px bg-tinta/50" style={{ left: `${(1 / 1.5) * 100}%` }} />
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Boton
          icono={ArrowRight01Icon}
          onClick={(e) => {
            elegirMesa(mesa.n)
            navegar('orden', e.currentTarget)
          }}
        >
          Tomar orden
        </Boton>
        {cobrando ? (
          <Boton
            tono="acento"
            antes={Invoice01Icon}
            onClick={(e) => {
              elegirMesa(mesa.n)
              navegar('cobrar', e.currentTarget)
            }}
          >
            Cobrar
          </Boton>
        ) : (
          <Boton
            tono="secundario"
            antes={Invoice01Icon}
            onClick={() => {
              pedirCuenta(mesa.n)
              avisar({ titulo: `La mesa ${mesa.n} pidió la cuenta`, detalle: mxn(consumo), tono: 'alerta', icono: Invoice01Icon })
            }}
          >
            Pedir la cuenta
          </Boton>
        )}
      </div>
    </div>
  )
}

const subtitulo = (m: Mesa) => `${ZONAS[m.zona].nombre} · ${FORMAS[m.forma]}${m.forma === 'banco' ? '' : ` para ${m.sillas}`}`

/** Cuando no hay mesa elegida: cómo va el salón. */
function Resumen({ s, alElegir }: { s: Sesion; alElegir: (m: Mesa) => void }) {
  const sentadas = s.mesas.filter((m) => m.estado === 'ocupada' || m.estado === 'cuenta')
  const comensales = sentadas.reduce((t, m) => t + m.comensales, 0)
  const lugares = s.mesas.reduce((t, m) => t + m.sillas, 0)
  const reservas = s.mesas.filter((m) => m.estado === 'reservada' && m.reserva).sort((a, b) => a.reserva!.hora.localeCompare(b.reserva!.hora))
  const largas = [...sentadas].sort((a, b) => b.minutos - a.minutos).slice(0, 3)
  return (
    <>
      <Tarjeta i={2} className="p-6 sm:p-7">
        <p className="a-etiqueta">Salón ahora</p>
        <div className="mt-4 flex items-center gap-6">
          <AnilloMesas className="w-[7.5rem] shrink-0" mesas={s.mesas} etiqueta={`${sentadas.length} de ${s.mesas.length} mesas ocupadas`}>
            <p className="a-cifra text-[1.875rem]">{sentadas.length}</p>
            <p className="a-etiqueta">de {s.mesas.length}</p>
          </AnilloMesas>
          <dl className="grid gap-4">
            <Dato nombre="Comensales">
              <span className="tabular-nums">
                {comensales} de {lugares} lugares
              </span>
            </Dato>
            <Dato nombre="Estancia promedio">
              <span className="tabular-nums">{SALON.estancia} min</span>
            </Dato>
          </dl>
        </div>
      </Tarjeta>
      <Tarjeta i={3} className="p-6 sm:p-7">
        <p className="a-etiqueta">Llevan más tiempo</p>
        <ul className="mt-3 divide-y divide-raya">
          {largas.map((m) => (
            <li key={m.n}>
              <button type="button" onClick={() => alElegir(m)} className="press flex w-full cursor-pointer items-center gap-3 rounded-control py-3 text-left outline-offset-2">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-hundido text-[0.9375rem] font-medium tabular-nums">
                  {m.n}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-medium">
                    <span className="sr-only">Mesa {m.n}, </span>
                    <span className="tabular-nums">{m.minutos} min</span>
                  </span>
                  <span className="a-etiqueta block">
                    {ZONAS[m.zona].nombre} · {personas(m.comensales)}
                  </span>
                </span>
                {m.estado === 'cuenta' ? (
                  <Pildora tono="alerta" punto>
                    Por cobrar
                  </Pildora>
                ) : (
                  <span className="text-[0.875rem] tabular-nums">{mxn0(consumoDe(s, m.n))}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        {reservas.length > 0 && (
          <>
            <p className="a-etiqueta mt-5">Reservas de esta noche</p>
            <ul className="mt-3 grid gap-2">
              {reservas.map((m) => (
                <li key={m.n}>
                  <button type="button" onClick={() => alElegir(m)} className="press flex w-full cursor-pointer items-baseline gap-3 rounded-control py-1.5 text-left text-[0.875rem] outline-offset-2">
                    <span className="font-medium tabular-nums">{m.reserva!.hora}</span>
                    <span className="min-w-0 flex-1 truncate">{m.reserva!.nombre}</span>
                    <span className="text-suave tabular-nums">
                      {m.reserva!.personas} · mesa {m.n}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Tarjeta>
    </>
  )
}

export default function Mesas() {
  const s = useSesion()
  const [filtro, setFiltro] = useState<Filtro>('todo')
  const [elegida, setElegida] = useState<number | null>(null)
  // En pantallas anchas el detalle vive junto al plano; en las demás sale en una hoja.
  const ancha = useMedia('(min-width: 1280px)')
  const mesa = elegida === null ? null : (s.mesas.find((m) => m.n === elegida) ?? null)
  // La hoja conserva la última mesa mientras se cierra, para no vaciarse a media salida.
  const ultima = useRef<Mesa | null>(null)
  if (mesa) ultima.current = mesa
  const enHoja = mesa ?? ultima.current
  const alElegir = (m: Mesa) => setElegida((n) => (n === m.n ? null : m.n))
  const libres = s.mesas.filter((m) => m.estado === 'libre').length

  return (
    <>
      {/* Orden de llegada (ui/construir.ts): el plano y su título primero, luego el resumen de la mesa. */}
      <Suelta i={0} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-4 pb-6 sm:pt-8 sm:pb-8">
        <div>
          <p className="a-etiqueta tabular-nums">
            {AHORA.texto} · {libres === 1 ? '1 mesa libre' : `${libres} mesas libres`}
          </p>
          <h1 className="mt-1.5 text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">Mapa de mesas</h1>
        </div>
        <Segmentado etiqueta="Zona" opciones={FILTROS} valor={filtro} alCambiar={setFiltro} talla="md" />
      </Suelta>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Tarjeta i={0} hueco="xl:col-span-8" className="p-5 sm:p-7">
          <Plano mesas={s.mesas} filtro={filtro} elegida={elegida} alElegir={alElegir} />
          <Leyenda mesas={s.mesas} />
        </Tarjeta>

        <div className="grid gap-4 md:max-xl:grid-cols-2 xl:col-span-4">
          {ancha && mesa ? (
            <Tarjeta key={mesa.n} i={1} silueta={false} className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[2rem] leading-none font-light tracking-[-0.035em]">Mesa {mesa.n}</h2>
                  <p className="a-etiqueta mt-2">{subtitulo(mesa)}</p>
                </div>
                <button type="button" className="a-redondo" aria-label="Cerrar el detalle de la mesa" onClick={() => setElegida(null)}>
                  <Ico icon={Cancel01Icon} size={18} />
                </button>
              </div>
              <div className="mt-6">
                <Detalle key={`${mesa.n}-${mesa.estado}`} mesa={mesa} s={s} />
              </div>
            </Tarjeta>
          ) : (
            <Resumen s={s} alElegir={alElegir} />
          )}
        </div>
      </div>

      {!ancha && (
        <Hoja abierta={mesa !== null} alCerrar={() => setElegida(null)} lado="derecha" titulo={enHoja ? `Mesa ${enHoja.n}` : 'Mesa'} nota={enHoja ? subtitulo(enHoja) : undefined}>
          {enHoja && <Detalle key={`${enHoja.n}-${enHoja.estado}`} mesa={enHoja} s={s} alTerminar={() => setElegida(null)} />}
        </Hoja>
      )}
    </>
  )
}
