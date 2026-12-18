import { Alert02Icon, ArrowDown01Icon, ArrowRight01Icon, Calendar03Icon, Cancel01Icon, Invoice01Icon, Link01Icon, MoreHorizontalIcon, Notification03Icon, QrCodeIcon, Table01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'

import { faseDeComanda, type Comanda } from '~/data/cocina'
import { piezasDe } from '~/data/menu'
import { AHORA, enServicio, esperaCobro, type EstadoMesa, MESEROS, mxn, mxn0, SALON } from '~/data/restaurante'
import { ESTADOS, estadoVisual, horaDeLlegada, mesaDeMuestra, META_ESPERA, MOMENTOS, ORDEN_ESTADOS, PLANO, ZONAS, type Mesa, type Zona } from '~/data/salon'
import { personaActual } from '~/site/persona'
import { capacidades, hayCamara } from '~/site/capacidades'
import { seMueve, usePrefs } from '~/site/prefs'
import { mesaDelCodigo, tomarMesaPedida, useMesaPedida } from '~/site/qr'
import { hrefDe, navegar } from '~/site/router'
import { abrirMesa, atender, consumoDe, elegirMesa, liberarMesa, limpiarMesa, lineasDe, llamar, llevarCuenta, pedirCuenta, ponerFuera, quitarFuera, restaurarReserva, rondasDe, separarMesas, servirMesa, unirMesas, useSesion, type Sesion } from '~/site/sesion'
import { momento } from '~/momentos'
import { avisar } from '~/ui/aviso'
import { cx, Ico, teclasRadio, useMedia, vars } from '~/ui/base'
import { Cifra, Matriz } from '~/ui/cifra'
import { Boton, BotonLiquido, Segmentado } from '~/ui/controles'
import { Contador } from '~/ui/entradas'
import { Estado, type TonoEstado } from '~/ui/estado'
import { useEstirar } from '~/ui/estirar'
import { AnilloMesas } from '~/ui/graficas'
import { Hoja } from '~/ui/hoja'
import { LectorQr } from '~/ui/lector-qr'
import { Desplegable, DesplegableBoton, DesplegableCaja, DesplegableNota, DesplegableTitulo, Menu, MenuBoton, MenuGrupo, MenuLista, MenuOpcion, MenuRotulo, MenuSub, MenuSubBoton, MenuSubLista } from '~/ui/menus'
import { FiguraMesa, MesaObjeto } from '~/ui/mesa'
import { Suelta, Tarjeta } from '~/ui/tarjeta'
import { ICONO_PASE, RondaCocina } from '~/ui/vuelta-cocina'
import { RESORTES, resorteCss } from '~/tokens'

// Mapa de mesas: el salón visto desde arriba. Cada mesa es un objeto que dice su estado por la forma y el
// material (hueca, con costura, con su arco de espera, maciza, con el canto encendido, esmerilada, hundida, con
// la onda de la llamada) y, al tocarla, abre lo que se puede hacer con ella. La leyenda es la misma figura de cada
// estado, con su cuenta, y resalta sus mesas; no está siempre abierta: sale como menú líquido de su botón o se
// despliega deslizando su asa (lo elige el panel, «Estados en Mesas»).

type Filtro = 'todo' | Zona
const FILTROS: readonly { value: Filtro; label: string }[] = [{ value: 'todo', label: 'Todo' }, ...(Object.keys(ZONAS) as Zona[]).map((z) => ({ value: z, label: ZONAS[z].nombre }))]

const personas = (n: number) => `${n} ${n === 1 ? 'persona' : 'personas'}`
const FORMAS = { redonda: 'redonda', cuadrada: 'cuadrada', larga: 'larga', banco: 'banco de barra' } as const

/** El tono de cada estado en la cabecera de su mesa (ui/estado.tsx). `vivo`: alguien espera ahora mismo. */
const TONO: Record<EstadoMesa, { tono: TonoEstado; vivo?: boolean }> = {
  libre: { tono: 'neutro' },
  reservada: { tono: 'neutro' },
  sentada: { tono: 'neutro' },
  esperando: { tono: 'neutro', vivo: true },
  comiendo: { tono: 'bien' },
  cuenta: { tono: 'alerta' },
  cobrar: { tono: 'alerta', vivo: true },
  limpiar: { tono: 'neutro' },
  llamando: { tono: 'alerta', vivo: true },
  unida: { tono: 'neutro' },
  fuera: { tono: 'neutro' },
}

/** Lo que le falta al orden del servicio: «llevan 9 de 14 min». */
const hace = (min?: number) => (min === undefined ? '' : min <= 0 ? 'ahora mismo' : `hace ${min} min`)

type ParUnido = { key: string; caja: { left: string; top: string; width: string; height: string }; puente: { left: string; top: string; width: string; height: string } }

const SALIDA_UNIDAS = 240

/** La geometría (en % del plano) del contorno común y del puente de cada par de mesas unidas. */
function paresUnidos(mesas: readonly Mesa[]): ParUnido[] {
  const pad = 1.7
  const sale = (m: Mesa) => (m.forma === 'larga' ? m.w * 0.47 : m.forma === 'banco' ? m.w * 0.43 : m.w * 0.355)
  const px = (u: number) => `${(u / PLANO.ancho) * 100}%`
  const py = (u: number) => `${(u / PLANO.alto) * 100}%`
  return mesas
    .filter((a) => estadoVisual(a) === 'unida' && a.unidaCon !== undefined && a.n < a.unidaCon)
    .flatMap((a) => {
      const b = mesas.find((x) => x.n === a.unidaCon)
      if (!b || estadoVisual(b) !== 'unida') return []
      const x0 = Math.min(a.x - a.w / 2, b.x - b.w / 2) - pad
      const x1 = Math.max(a.x + a.w / 2, b.x + b.w / 2) + pad
      const y0 = Math.min(a.y - a.h / 2, b.y - b.h / 2) - pad
      const y1 = Math.max(a.y + a.h / 2, b.y + b.h / 2) + pad
      const horizontal = Math.abs(a.x - b.x) >= Math.abs(a.y - b.y)
      const [p, q] = horizontal ? (a.x < b.x ? [a, b] : [b, a]) : a.y < b.y ? [a, b] : [b, a]
      const puente = horizontal
        ? { left: px(p.x + sale(p) - 0.4), top: py(p.y - 0.85), width: px(q.x - sale(q) - (p.x + sale(p)) + 0.8), height: py(1.7) }
        : { left: px(p.x - 0.85), top: py(p.y + sale(p) - 0.4), width: px(1.7), height: py(q.y - sale(q) - (p.y + sale(p)) + 0.8) }
      return [{ key: `${a.n}-${b.n}`, caja: { left: px(x0), top: py(y0), width: px(x1 - x0), height: py(y1 - y0) }, puente }]
    })
}

/**
 * El contorno común y el puente de dos mesas unidas, por debajo de las mesas. Al separarlas, el par no se quita de golpe:
 * se queda un momento con `data-sale` y se cierra hacia el centro (la inversa de su entrada, partes/mesas.css).
 */
function Unidas({ mesas, apagadas }: { mesas: readonly Mesa[]; apagadas: boolean }) {
  const actuales = useMemo(() => paresUnidos(mesas), [mesas])
  const [previos, setPrevios] = useState(actuales)
  const [salen, setSalen] = useState<readonly ParUnido[]>([])
  // Se calcula al renderizar (no en un efecto) para que el par que se va siga montado en ESE mismo cuadro:
  // el elemento es el mismo y la transición de salida corre; si se quitara y se volviera a poner, no habría nada que animar.
  if (previos !== actuales) {
    const vivas = new Set(actuales.map((p) => p.key))
    const idos = previos.filter((p) => !vivas.has(p.key))
    setPrevios(actuales)
    setSalen((s) => [...s.filter((p) => !vivas.has(p.key) && !idos.some((i) => i.key === p.key)), ...idos])
  }
  useEffect(() => {
    if (!salen.length) return
    const t = window.setTimeout(() => setSalen((s) => s.filter((p) => !salen.includes(p))), SALIDA_UNIDAS + 80)
    return () => window.clearTimeout(t)
  }, [salen])
  const vivas = new Set(actuales.map((p) => p.key))
  // Una sola lista con llave estable: el mismo elemento pasa de «unido» a «sale» y la transición corre.
  const todos = [...actuales, ...salen.filter((p) => !vivas.has(p.key))].sort((x, y) => (x.key < y.key ? -1 : 1))
  return (
    <>
      {todos.map((par) => {
        const sale = !vivas.has(par.key)
        return (
          <span key={par.key} aria-hidden className="contents">
            <span className="a-unidas" data-sale={sale ? '' : undefined} data-apagada={apagadas ? '' : undefined} style={par.caja} />
            <span className="a-puente" data-sale={sale ? '' : undefined} data-apagada={apagadas ? '' : undefined} style={par.puente} />
          </span>
        )
      })}
    </>
  )
}

function Plano({ mesas, filtro, resalta, elegida, alElegir }: { mesas: readonly Mesa[]; filtro: Filtro; resalta: EstadoMesa | null; elegida: number | null; alElegir: (m: Mesa) => void }) {
  const fuera = (m: Mesa) => (filtro !== 'todo' && m.zona !== filtro) || (resalta !== null && m.estado !== resalta)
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
          <Unidas mesas={mesas} apagadas={resalta !== null && resalta !== 'unida'} />
          {mesas.map((m) => (
            <MesaObjeto key={m.n} mesa={m} enPlano elegida={m.n === elegida} apagada={fuera(m)} alElegir={alElegir} />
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
                    <MesaObjeto key={m.n} mesa={m} elegida={m.n === elegida} apagada={resalta !== null && m.estado !== resalta} alElegir={alElegir} />
                  ))}
              </div>
            </div>
          ))}
      </div>
    </>
  )
}

type PropsLeyenda = { mesas: readonly Mesa[]; resalta: EstadoMesa | null; alResaltar: (e: EstadoMesa | null) => void }

const cuantas = (mesas: readonly Mesa[], e: EstadoMesa) => mesas.filter((m) => m.estado === e).length

/** Los once estados por momento del servicio, cada uno con su figura y su cuenta. Tocar uno resalta sus mesas. */
function ListaEstados({ mesas, resalta, alResaltar, angosta }: PropsLeyenda & { angosta?: boolean }) {
  return (
    <div className="grid gap-x-6 gap-y-2">
      {MOMENTOS.map((mo) => (
        <div key={mo.id} className={cx('grid items-center gap-x-4', !angosta && 'sm:grid-cols-[5.75rem_1fr]')}>
          <p className={cx('a-etiqueta', angosta ? 'px-1.5 pt-2' : 'pt-1.5 sm:pt-0')}>{mo.nombre}</p>
          <ul className={cx('grid gap-x-1', angosta ? 'grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(9.75rem,1fr))]')}>
            {ORDEN_ESTADOS.filter((e) => ESTADOS[e].momento === mo.id).map((e) => {
              const n = cuantas(mesas, e)
              return (
                <li key={e}>
                  <button type="button" aria-pressed={resalta === e} data-vacio={n === 0 ? '' : undefined} className="a-leyenda-item w-full" onClick={() => alResaltar(resalta === e ? null : e)}>
                    <FiguraMesa mesa={mesaDeMuestra(e)} />
                    <span className="min-w-0 flex-1">{ESTADOS[e].nombre}</span>
                    <span className="font-medium tabular-nums">{n}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

/** Lo que se está resaltando, dicho en corto: «Por cobrar · 2». */
const resumen = (mesas: readonly Mesa[], e: EstadoMesa) => `${ESTADOS[e].nombre} · ${cuantas(mesas, e)}`

/**
 * La leyenda como menú líquido (3.4): el botón «Estados», junto a la zona, se vuelve la tarjeta con los once
 * estados. Al elegir uno la tarjeta vuelve a su botón, que ya dice lo que se resalta; la equis lo quita.
 */
function LeyendaMenu({ mesas, resalta, alResaltar }: PropsLeyenda) {
  const [abierta, setAbierta] = useState(false)
  return (
    <div className="flex items-center gap-1.5">
      <Desplegable open={abierta} onOpenChange={setAbierta} desde="top">
        <DesplegableBoton flecha aria-label={resalta ? `Estados de las mesas: se resaltan ${ESTADOS[resalta].plural}, ${cuantas(mesas, resalta)}` : 'Estados de las mesas'}>
          {resalta ? resumen(mesas, resalta) : 'Estados'}
        </DesplegableBoton>
        <DesplegableCaja sobre="edge" align="end" style={vars({ '--a-ancho': '29rem' })}>
          <div className="px-1">
            <DesplegableTitulo>Estados de las mesas</DesplegableTitulo>
            <DesplegableNota className="mt-1">Toca uno para resaltar sus mesas en el plano.</DesplegableNota>
          </div>
          <div className="a-desplegable-cuerpo a-desliza mt-3">
            <ListaEstados
              angosta
              mesas={mesas}
              resalta={resalta}
              alResaltar={(e) => {
                alResaltar(e)
                setAbierta(false)
              }}
            />
          </div>
        </DesplegableCaja>
      </Desplegable>
      {resalta && (
        <button type="button" className="a-redondo a-leyenda-quitar" aria-label="Dejar de resaltar" onClick={() => alResaltar(null)}>
          <Ico icon={Cancel01Icon} size={16} />
        </button>
      )}
    </div>
  )
}

/** Velocidad (px/ms) a partir de la cual un tirón corto basta para abrir o cerrar, aunque no llegue a la mitad. */
const TIRON = 0.11

/**
 * La leyenda plegada al pie del plano: un asa que se toca o se desliza. Hacia abajo se abre (el asa baja con el
 * dedo y deja ver los estados), hacia arriba se cierra; un tirón rápido basta. Al soltar, la altura llega con el
 * resorte firme de tokens.ts desde donde quedó. En «calma», sólo se funde.
 */
function LeyendaPlegable({ mesas, resalta, alResaltar }: PropsLeyenda) {
  const [abierta, setAbierta] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  const id = useId()
  const gesto = useRef<{ y: number; h0: number; total: number; mueve: boolean; huella: { y: number; t: number }[] } | null>(null)
  const sinClic = useRef(false)
  const anim = useRef<Animation | null>(null)

  const llevar = (abrir: boolean) => {
    const el = caja.current
    if (!el) return
    setAbierta(abrir)
    const desde = el.getBoundingClientRect().height
    const hasta = abrir ? el.scrollHeight : 0
    anim.current?.cancel()
    el.style.height = abrir ? 'auto' : '0px'
    if (!seMueve() || Math.abs(hasta - desde) < 1) return
    const { curva, ms } = resorteCss(RESORTES.firme)
    anim.current = el.animate([{ height: `${desde}px` }, { height: `${hasta}px` }], { duration: ms, easing: curva })
    anim.current.onfinish = () => (anim.current = null)
  }

  const bajar = (e: PointerEvent<HTMLButtonElement>) => {
    const el = caja.current
    if (!el || (e.pointerType === 'mouse' && e.button !== 0) || gesto.current) return
    const h0 = el.getBoundingClientRect().height
    anim.current?.cancel()
    el.style.height = `${h0}px`
    gesto.current = { y: e.clientY, h0, total: el.scrollHeight, mueve: false, huella: [{ y: e.clientY, t: e.timeStamp }] }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const mover = (e: PointerEvent<HTMLButtonElement>) => {
    const g = gesto.current
    const el = caja.current
    if (!g || !el) return
    const dy = e.clientY - g.y
    if (!g.mueve && Math.abs(dy) < 5) return
    g.mueve = true
    // Los últimos ~100 ms del dedo: de ahí sale la velocidad al soltar (una sola muestra es muy ruidosa).
    g.huella.push({ y: e.clientY, t: e.timeStamp })
    while (g.huella.length > 2 && e.timeStamp - g.huella[0].t > 100) g.huella.shift()
    // Dentro del recorrido sigue al dedo; pasado el tope, cada vez cede menos (sin pared dura).
    const crudo = g.h0 + dy
    const h = crudo < 0 ? -Math.sqrt(-crudo) * 2 : crudo > g.total ? g.total + Math.sqrt(crudo - g.total) * 3 : crudo
    el.style.height = `${Math.max(0, h)}px`
  }
  const soltar = (e: PointerEvent<HTMLButtonElement>) => {
    const g = gesto.current
    const el = caja.current
    gesto.current = null
    if (!g || !el) return
    if (!g.mueve) {
      el.style.height = abierta ? 'auto' : '0px'
      return
    }
    sinClic.current = true
    const h = el.getBoundingClientRect().height
    const [primera, ultima] = [g.huella[0], g.huella[g.huella.length - 1]]
    // Si el dedo se quedó quieto antes de soltar, no hay tirón: decide la mitad.
    const v = e.timeStamp - ultima.t > 120 ? 0 : (ultima.y - primera.y) / Math.max(16, ultima.t - primera.t)
    const abrir = Math.abs(v) > TIRON ? v > 0 : h > g.total / 2
    llevar(abrir)
  }

  return (
    <section aria-label="Leyenda de estados" className="a-pliegue mt-5 border-t border-raya" data-abierta={abierta ? '' : undefined}>
      <div id={id} ref={caja} className="a-pliegue-cuerpo" style={{ height: 0 }} inert={!abierta}>
        <div className="pt-5 pb-3">
          <ListaEstados mesas={mesas} resalta={resalta} alResaltar={alResaltar} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="a-pliegue-asa"
          aria-expanded={abierta}
          aria-controls={id}
          onClick={() => {
            if (sinClic.current) sinClic.current = false
            else llevar(!abierta)
          }}
          onPointerDown={bajar}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          <span aria-hidden className="a-pliegue-agarre" />
          <span className="a-etiqueta">{abierta ? 'Ocultar los estados' : 'Estados de las mesas'}</span>
          {resalta && <span className="text-[0.8125rem] font-medium">{resumen(mesas, resalta)}</span>}
          <Ico icon={ArrowDown01Icon} size={16} className="a-pliegue-flecha ml-auto" />
        </button>
        {resalta && (
          <button type="button" className="a-redondo a-leyenda-quitar" aria-label="Dejar de resaltar" onClick={() => alResaltar(null)}>
            <Ico icon={Cancel01Icon} size={16} />
          </button>
        )}
      </div>
    </section>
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

/** Cuánto llevan en la mesa contra el promedio del día. */
function Tiempo({ mesa }: { mesa: Mesa }) {
  const parte = Math.min(1, mesa.minutos / (SALON.estancia * 1.5))
  return (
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
  )
}

/** Esperando la comida: lo que llevan contra la meta de cocina. */
function Espera({ mesa }: { mesa: Mesa }) {
  const e = mesa.espera ?? 0
  const pasada = e >= META_ESPERA
  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
        <span className="font-medium tabular-nums">{e} min esperando la comida</span>
        <span className={cx('tabular-nums', pasada ? 'font-medium text-alerta' : 'text-suave')}>{pasada ? 'Pasó la meta' : `Meta ${META_ESPERA} min`}</span>
      </div>
      <div className="relative mt-2.5 h-1.5 overflow-hidden rounded-full bg-hundido" role="img" aria-label={`Llevan ${e} minutos esperando la comida; la meta de cocina es ${META_ESPERA}`}>
        <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(1, e / META_ESPERA) * 100}%`, background: pasada ? 'var(--a-alerta)' : 'var(--a-tinta)' }} />
      </div>
    </div>
  )
}

/**
 * Lo que esta mesa tiene en cocina: cada ronda con su ida y vuelta (la misma de Tomar orden). De aquí se reintenta
 * la que no llegó y se marca servida la que ya salió; al servirla, su renglón se pliega.
 */
function EnCocina({ rondas }: { rondas: readonly Comanda[] }) {
  const caja = useRef<HTMLDivElement>(null)
  const estira = useEstirar(caja, rondas.map((c) => `${c.id}:${faseDeComanda(c)}`).join())
  return (
    <section aria-label="En cocina" className="mt-6">
      <h3 className="a-etiqueta">En cocina</h3>
      <div ref={caja} {...estira} className="mt-3 grid gap-5">
        {rondas.map((c) => (
          <div key={c.id} data-e={c.id}>
            <RondaCocina c={c} />
          </div>
        ))}
      </div>
    </section>
  )
}

/** Lo de una mesa con gente: consumo, datos, lo que tiene en cocina y el tiempo. */
function Servicio({ mesa, s }: { mesa: Mesa; s: Sesion }) {
  const v = estadoVisual(mesa)
  const consumo = consumoDe(s, mesa.n)
  const rondas = rondasDe(s, mesa.n)
  const nuevas = piezasDe(lineasDe(s, mesa.n).filter((l) => !l.enviada))
  return (
    <>
      {consumo > 0 || v !== 'sentada' ? (
        <>
          <p className="a-etiqueta mt-6">Consumo</p>
          <Cifra key={mesa.n} valor={consumo} decimales={2} prefijo="$" lectura={mxn(consumo)} className="mt-1 text-[2.75rem]" />
        </>
      ) : (
        <p className="mt-6 text-[0.9375rem] text-suave">Todavía no piden nada.</p>
      )}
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
        {consumo > 0 ? (
          <Dato nombre="Por persona">
            <span className="tabular-nums">{mxn0(consumo / Math.max(1, mesa.comensales))}</span>
          </Dato>
        ) : (
          <Dato nombre="Llevan">
            <span className="tabular-nums">{mesa.minutos} min</span>
          </Dato>
        )}
      </dl>
      {rondas.length > 0 && <EnCocina rondas={rondas} />}
      {v === 'esperando' && <Espera mesa={mesa} />}
      <Tiempo mesa={mesa} />
    </>
  )
}

/** Poner la mesa fuera de servicio: el menú sale del botón con los motivos; elegir uno la saca de servicio. */
const MOTIVOS = ['Mesa coja', 'Silla rota', 'Se derramó algo', 'Reservada para evento'] as const
function FueraDeServicio({ mesa, alTerminar }: { mesa: Mesa; alTerminar?: () => void }) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-raya pt-5">
      <p className="text-[0.875rem] text-suave">¿No se puede usar?</p>
      <Menu>
        <MenuBoton talla="chico" flecha>
          Fuera de servicio
        </MenuBoton>
        <MenuLista align="end">
          <MenuGrupo>
            <MenuRotulo>¿Por qué?</MenuRotulo>
            {MOTIVOS.map((m) => (
              <MenuOpcion
                key={m}
                onSelect={() => {
                  ponerFuera(mesa.n, m)
                  alTerminar?.()
                  momento('fueraDeServicio')
                  avisar({ titulo: `Mesa ${mesa.n} fuera de servicio`, detalle: m, icono: Table01Icon })
                }}
              >
                {m}
              </MenuOpcion>
            ))}
          </MenuGrupo>
        </MenuLista>
      </Menu>
    </div>
  )
}

/**
 * Con gente en la mesa, lo que no es el paso siguiente: llamar al mesero, unirla a otra mesa libre de su
 * zona (submenú) o separarla. Un menú que crece desde «⋯» al final de las acciones.
 */
function MasAcciones({ mesa, s }: { mesa: Mesa; s: Sesion }) {
  const libres = s.mesas.filter((m) => m.zona === mesa.zona && m.estado === 'libre')
  const llama = mesa.estado !== 'llamando'
  const une = mesa.estado !== 'unida'
  const separa = mesa.estado === 'unida' && mesa.unidaCon !== undefined
  // Servir sin esperar a cocina (se les pasó marcarla): lo que ya llegó allá queda servido.
  const sirve = rondasDe(s, mesa.n).some((c) => !c.envio && !c.salio)
  if (!llama && !une && !separa && !sirve) return null
  return (
    <Menu>
      <MenuBoton redondo talla="chico" className="-mt-1 shrink-0" aria-label={`Más acciones de la mesa ${mesa.n}`}>
        <Ico icon={MoreHorizontalIcon} size={20} />
      </MenuBoton>
      <MenuLista align="end">
        {sirve && (
          <MenuOpcion
            icono={ICONO_PASE}
            onSelect={() => {
              servirMesa(mesa.n)
              momento('servida')
            }}
          >
            Marcar como servida
          </MenuOpcion>
        )}
        {llama && (
          <MenuOpcion
            icono={Notification03Icon}
            onSelect={() => {
              llamar(mesa.n)
              momento('llamada')
              avisar({ titulo: `La mesa ${mesa.n} llama al mesero`, tono: 'alerta', icono: Notification03Icon, fuera: { url: `${hrefDe('mesas')}?mesa=${mesa.n}`, etiqueta: `llama-${mesa.n}` } })
            }}
          >
            Llamar al mesero
          </MenuOpcion>
        )}
        {une && (
          <MenuSub>
            <MenuSubBoton icono={Link01Icon}>Unir con otra mesa</MenuSubBoton>
            <MenuSubLista>
              <MenuGrupo>
                <MenuRotulo>Libres en {ZONAS[mesa.zona].nombre.toLowerCase()}</MenuRotulo>
                {libres.length ? (
                  libres.map((m) => (
                    <MenuOpcion
                      key={m.n}
                      onSelect={() => {
                        unirMesas(mesa.n, m.n)
                        momento('unir')
                        avisar({ titulo: `Mesas ${mesa.n} y ${m.n} unidas`, detalle: 'Comparten la cuenta de la mesa ' + mesa.n, icono: Link01Icon })
                      }}
                    >
                      Mesa {m.n}
                      <span className="ml-auto pl-6 text-[0.8125rem] font-normal text-suave tabular-nums">{m.sillas === 1 ? '1 lugar' : `${m.sillas} lugares`}</span>
                    </MenuOpcion>
                  ))
                ) : (
                  <MenuOpcion disabled>No hay mesas libres</MenuOpcion>
                )}
              </MenuGrupo>
            </MenuSubLista>
          </MenuSub>
        )}
        {separa && (
          <MenuOpcion
            icono={Link01Icon}
            onSelect={() => {
              separarMesas(mesa.n)
              momento('separar')
              avisar({ titulo: `Mesas ${mesa.n} y ${mesa.unidaCon} separadas`, icono: Link01Icon })
            }}
          >
            Separar de la mesa {mesa.unidaCon}
          </MenuOpcion>
        )}
      </MenuLista>
    </Menu>
  )
}

/** Lo que se puede hacer con una mesa, según su estado. */
function Detalle({ mesa, s, alTerminar, irA }: { mesa: Mesa; s: Sesion; alTerminar?: () => void; irA: (n: number) => void }) {
  const [comensales, setComensales] = useState(Math.min(2, mesa.sillas))
  // Quien abre la mesa suele ser quien la atiende: sale ya elegido quien entró con su PIN, si atiende mesas.
  // A la mesera no se le pregunta (son sus mesas); caja y la dueña sí pueden asignarla a otro.
  const quien = personaActual()
  const soloYo = quien?.rol === 'mesero' && quien.mesero != null
  const [mesero, setMesero] = useState(() => quien?.mesero ?? mesa.mesero)
  const v = estadoVisual(mesa)
  const p = TONO[mesa.estado]
  const consumo = consumoDe(s, mesa.n)
  const orden = (e: React.MouseEvent<HTMLButtonElement>) => {
    elegirMesa(mesa.n)
    navegar('orden', e.currentTarget)
  }
  const cobrar = (e: React.MouseEvent<HTMLButtonElement>) => {
    elegirMesa(mesa.n)
    navegar('cobrar', e.currentTarget)
  }

  /** La cabecera de toda mesa: su estado y qué significa; `mas`, el menú de lo que no es el paso siguiente, a su derecha. */
  const cabeza = (texto?: ReactNode, mas?: ReactNode) => (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Estado tono={p.tono} vivo={p.vivo} talla="grande" icono={mesa.estado === 'reservada' ? Calendar03Icon : mesa.estado === 'unida' ? Link01Icon : undefined}>
          {texto ?? ESTADOS[mesa.estado].nombre}
        </Estado>
        <p className="mt-3 max-w-[40ch] text-[0.875rem] text-suave">{ESTADOS[mesa.estado].significa}</p>
      </div>
      {mas}
    </div>
  )

  if (mesa.estado === 'libre')
    return (
      <div>
        {cabeza(`Libre · ${mesa.sillas === 1 ? '1 lugar' : `${mesa.sillas} lugares`}`)}
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-[0.9375rem] font-medium">Comensales</p>
          <Contador talla="grande" etiqueta="Comensales" valor={comensales} min={1} max={mesa.sillas} alCambiar={setComensales} />
        </div>
        {soloYo ? (
          // Quien atiende mesas abre las suyas: no elige entre cinco nombres, ya viene puesto.
          <p className="mt-6 flex items-baseline justify-between gap-4 text-[0.9375rem]">
            <span className="font-medium">Quién atiende</span>
            <span className="text-suave">
              <span className="font-medium text-tinta">{MESEROS[mesero].corto}</span> · tú
            </span>
          </p>
        ) : (
          <>
            <p className="mt-6 text-[0.9375rem] font-medium">Quién atiende</p>
            {/* Sólo uno atiende: un grupo de radios (una parada de Tab, flechas para cambiar). */}
            <div role="radiogroup" aria-label="Quién atiende" className="mt-3 flex flex-wrap gap-2">
              {MESEROS.map((m, i) => (
                <button key={m.nombre} type="button" role="radio" aria-checked={i === mesero} tabIndex={i === mesero ? 0 : -1} onKeyDown={teclasRadio} onClick={() => setMesero(i)} className={cx('a-pestana', i !== mesero && 'a-hundido')}>
                  {m.corto}
                </button>
              ))}
            </div>
          </>
        )}
        <BotonLiquido
          className="mt-8 w-full"
          icono={ArrowRight01Icon}
          onClick={() => {
            abrirMesa(mesa.n, comensales, mesero)
            momento('abrirMesa')
            avisar({ titulo: `Mesa ${mesa.n} abierta`, detalle: `${personas(comensales)} con ${MESEROS[mesero].corto}`, icono: Table01Icon })
          }}
        >
          Abrir mesa
        </BotonLiquido>
        <FueraDeServicio mesa={mesa} alTerminar={alTerminar} />
      </div>
    )

  if (mesa.estado === 'reservada' && mesa.reserva) {
    const [h, min] = mesa.reserva.hora.split(':').map(Number)
    const faltan = h * 60 + min - (AHORA.hora * 60 + AHORA.minuto)
    return (
      <div>
        {cabeza()}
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
              momento('abrirMesa')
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

  if (mesa.estado === 'limpiar')
    return (
      <div>
        {cabeza(`Por limpiar · cobrada ${hace(mesa.pagoHace)}`)}
        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
          <Dato nombre="Se cobró">
            <span className="tabular-nums">{mesa.cobrado ? mxn(mesa.cobrado) : 'Cuenta cerrada'}</span>
          </Dato>
          <Dato nombre="Atendió">
            <Mesero i={mesa.mesero} />
          </Dato>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Boton
            icono={Tick02Icon}
            onClick={() => {
              limpiarMesa(mesa.n)
              momento('limpia')
              avisar({ titulo: `Mesa ${mesa.n} limpia`, detalle: 'Lista para sentar gente', icono: Table01Icon })
            }}
          >
            Mesa limpia
          </Boton>
        </div>
        <FueraDeServicio mesa={mesa} alTerminar={alTerminar} />
      </div>
    )

  if (mesa.estado === 'fuera')
    return (
      <div>
        {cabeza()}
        <dl className="mt-6 grid gap-5">
          <Dato nombre="Motivo">{mesa.motivo ?? 'Sin motivo anotado'}</Dato>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Boton
            icono={ArrowRight01Icon}
            onClick={() => {
              quitarFuera(mesa.n)
              momento('enServicio')
              avisar({ titulo: `Mesa ${mesa.n} otra vez en servicio`, icono: Table01Icon })
            }}
          >
            Volver a servicio
          </Boton>
        </div>
      </div>
    )

  // De aquí en adelante, una mesa con gente (sentada, esperando, comiendo, cuenta, por cobrar, llamando o unida).
  const otra = mesa.estado === 'unida' && mesa.unidaCon !== undefined ? s.mesas.find((m) => m.n === mesa.unidaCon) : undefined
  const sinCuenta = mesa.estado === 'unida' && consumo === 0 && otra && consumoDe(s, otra.n) > 0
  const cuentaPedida = esperaCobro(v)
  // «Tomar orden» es el botón principal en estas mesas; en las demás va como secundario (sin repetirlo). Mientras
  // esperan la comida también: servir se hace en la ronda que ya salió («En cocina»), no antes de que salga.
  const ordenEsPrimario = !(v === 'comiendo' || v === 'cuenta' || v === 'cobrar')
  return (
    <div>
      {cabeza(mesa.estado === 'llamando' ? `Llaman al mesero ${hace(mesa.llamada?.hace)}` : cuentaPedida ? `${ESTADOS[v].nombre}${mesa.cuentaHace ? ` hace ${mesa.cuentaHace} min` : ''}` : undefined, <MasAcciones mesa={mesa} s={s} />)}

      {mesa.estado === 'llamando' && (
        <p className="mt-4 rounded-control bg-hundido px-4 py-3 text-[0.875rem]">
          {mesa.llamada?.motivo === 'tiempo' ? 'Se pasó el tiempo de espera. ' : 'Piden al mesero. '}
          <span className="text-suave">Antes estaba {ESTADOS[v].nombre.toLowerCase()}.</span>
        </p>
      )}
      {mesa.estado === 'unida' && otra && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-control bg-hundido px-4 py-3">
          <p className="text-[0.9375rem]">
            Unida con la <span className="font-medium">mesa {otra.n}</span>
            <span className="a-etiqueta mt-0.5 block tabular-nums">
              {mesa.comensales + otra.comensales} comensales en el grupo · {mesa.sillas + otra.sillas} lugares
            </span>
          </p>
          <Boton tono="fantasma" talla="chico" onClick={() => irA(otra.n)}>
            Ver
          </Boton>
        </div>
      )}

      {sinCuenta ? (
        <p className="mt-6 text-[0.9375rem] text-suave">La cuenta del grupo va en la mesa {otra!.n}.</p>
      ) : (
        <Servicio mesa={mesa} s={s} />
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {sinCuenta ? (
          <Boton icono={ArrowRight01Icon} onClick={() => irA(otra!.n)}>
            Ir a la mesa {otra!.n}
          </Boton>
        ) : v === 'comiendo' ? (
          <Boton
            icono={ArrowRight01Icon}
            antes={Invoice01Icon}
            onClick={() => {
              pedirCuenta(mesa.n)
              avisar({ titulo: `La mesa ${mesa.n} pidió la cuenta`, detalle: mxn(consumo), tono: 'alerta', icono: Invoice01Icon })
            }}
          >
            Pedir la cuenta
          </Boton>
        ) : v === 'cuenta' ? (
          <Boton
            icono={ArrowRight01Icon}
            antes={Invoice01Icon}
            onClick={() => {
              llevarCuenta(mesa.n)
              momento('cuentaLlevada')
              avisar({ titulo: `La cuenta llegó a la mesa ${mesa.n}`, detalle: mxn(consumo), icono: Invoice01Icon })
            }}
          >
            Llevar la cuenta
          </Boton>
        ) : v === 'cobrar' ? (
          <Boton tono="acento" antes={Invoice01Icon} onClick={cobrar}>
            Cobrar
          </Boton>
        ) : (
          <Boton icono={ArrowRight01Icon} onClick={orden}>
            Tomar orden
          </Boton>
        )}
        {mesa.estado === 'llamando' && (
          <Boton
            tono="acento"
            antes={Notification03Icon}
            onClick={() => {
              atender(mesa.n)
              momento('atendida')
              avisar({ titulo: `Mesa ${mesa.n} atendida`, icono: Table01Icon })
            }}
          >
            Atender
          </Boton>
        )}
        {!sinCuenta && !ordenEsPrimario && (
          <Boton tono="secundario" onClick={orden}>
            Tomar orden
          </Boton>
        )}
        {mesa.estado === 'unida' && !sinCuenta && consumo > 0 && (
          <Boton tono="secundario" antes={Invoice01Icon} onClick={cobrar}>
            Cobrar
          </Boton>
        )}
      </div>
    </div>
  )
}

/** Los estados con gente comparten ficha (el consumo no vuelve a contar desde cero); los demás la reinician. */
const claveDe = (m: Mesa) => (enServicio(m.estado) ? 'servicio' : m.estado)

const subtitulo = (m: Mesa) => `${ZONAS[m.zona].nombre} · ${FORMAS[m.forma]}${m.forma === 'banco' ? '' : ` para ${m.sillas}`}`

/** Cuando no hay mesa elegida: cómo va el salón. */
function Resumen({ s, alElegir }: { s: Sesion; alElegir: (m: Mesa) => void }) {
  const sentadas = s.mesas.filter((m) => enServicio(m.estado))
  const llaman = s.mesas.filter((m) => m.estado === 'llamando')
  const listas = s.mesas.filter((m) => m.cocina?.fase === 'listo')
  const sinLlegar = s.mesas.filter((m) => m.cocina?.fase === 'fallo')
  const comensales = sentadas.reduce((t, m) => t + m.comensales, 0)
  const lugares = s.mesas.reduce((t, m) => t + m.sillas, 0)
  const reservas = s.mesas.filter((m) => m.estado === 'reservada' && m.reserva).sort((a, b) => a.reserva!.hora.localeCompare(b.reserva!.hora))
  const largas = [...sentadas].sort((a, b) => b.minutos - a.minutos).slice(0, 3)
  return (
    <>
      <Tarjeta i={2} className="p-6 sm:p-7">
        <h2 className="a-etiqueta">Salón ahora</h2>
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
        {llaman.length + listas.length + sinLlegar.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
            {llaman.map((m) => (
              <li key={`llama-${m.n}`}>
                <button type="button" onClick={() => alElegir(m)} className="a-fila-toca press -mx-1 cursor-pointer rounded-control px-1 py-1.5 outline-offset-2">
                  <Estado tono="alerta" vivo icono={Notification03Icon}>
                    Mesa {m.n} llama al mesero
                  </Estado>
                </button>
              </li>
            ))}
            {sinLlegar.map((m) => (
              <li key={`fallo-${m.n}`}>
                <button type="button" onClick={() => alElegir(m)} className="a-fila-toca press -mx-1 cursor-pointer rounded-control px-1 py-1.5 outline-offset-2">
                  <Estado tono="alerta" icono={Alert02Icon}>
                    Mesa {m.n}: la comanda no llegó a cocina
                  </Estado>
                </button>
              </li>
            ))}
            {listas.map((m) => (
              <li key={`lista-${m.n}`}>
                <button type="button" onClick={() => alElegir(m)} className="a-fila-toca press -mx-1 cursor-pointer rounded-control px-1 py-1.5 outline-offset-2">
                  <Estado tono="bien" vivo icono={ICONO_PASE}>
                    Mesa {m.n} lista para servir
                  </Estado>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>
      <Tarjeta i={3} className="p-6 sm:p-7">
        <h2 className="a-etiqueta">Llevan más tiempo</h2>
        {largas.length === 0 && <p className="mt-3 text-[0.9375rem] text-suave">No hay mesas con gente ahora.</p>}
        <ul className="mt-3 divide-y divide-raya empty:hidden">
          {largas.map((m) => (
            <li key={m.n}>
              <button type="button" onClick={() => alElegir(m)} className="a-fila-toca press -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-control px-2 py-3 text-left outline-offset-2">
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
                {esperaCobro(estadoVisual(m)) ? (
                  <Estado tono="alerta">{ESTADOS[estadoVisual(m)].nombre}</Estado>
                ) : (
                  <span className="text-[0.875rem] tabular-nums">{mxn0(consumoDe(s, m.n))}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        {reservas.length > 0 && (
          <>
            <h3 className="a-etiqueta mt-5">Reservas de esta noche</h3>
            <ul className="mt-3 grid gap-2">
              {reservas.map((m) => (
                <li key={m.n}>
                  <button type="button" onClick={() => alElegir(m)} className="a-fila-toca press -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-baseline gap-3 rounded-control px-2 py-1.5 text-left text-[0.875rem] outline-offset-2">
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
  const [resalta, setResalta] = useState<EstadoMesa | null>(null)
  const { leyendaMesas: leyenda } = usePrefs()
  // En pantallas anchas el detalle vive junto al plano; en las demás sale en una hoja.
  const ancha = useMedia('(min-width: 1280px)')
  const mesa = elegida === null ? null : (s.mesas.find((m) => m.n === elegida) ?? null)
  // La hoja conserva la última mesa mientras se cierra, para no vaciarse a media salida.
  const ultima = useRef<Mesa | null>(null)
  if (mesa) ultima.current = mesa
  const enHoja = mesa ?? ultima.current
  const alElegir = (m: Mesa) => setElegida((n) => (n === m.n ? null : m.n))
  const libres = s.mesas.filter((m) => m.estado === 'libre').length

  // Una mesa pedida desde fuera (el QR leído con la cámara del teléfono, un aviso tocado, el lector): se abre.
  const pedida = useMesaPedida()
  useEffect(() => {
    if (pedida === null) return
    const n = tomarMesaPedida()
    if (n === null) return
    setFiltro('todo')
    setElegida(n)
  }, [pedida])
  // El lector de QR de las mesas, donde hay cámara (site/capacidades.ts).
  const [conLector, setConLector] = useState(false)
  useEffect(() => {
    let vivo = true
    if (capacidades().qr !== null) void hayCamara().then((v) => vivo && setConLector(v))
    return () => void (vivo = false)
  }, [])
  const [leyendo, setLeyendo] = useState(false)
  const leido = (texto: string) => {
    const n = mesaDelCodigo(texto)
    if (n === null || !s.mesas.some((m) => m.n === n)) return 'Ese código no es de una mesa de aquí. Prueba con otro.'
    setLeyendo(false)
    setFiltro('todo')
    setElegida(n)
    momento('opcion')
  }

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
        <div className="flex flex-wrap items-center gap-2">
          {conLector && (
            <Boton tono="secundario" antes={QrCodeIcon} onClick={() => setLeyendo(true)} aria-haspopup="dialog">
              Escanear
            </Boton>
          )}
          {leyenda === 'menu' && <LeyendaMenu mesas={s.mesas} resalta={resalta} alResaltar={setResalta} />}
          <Segmentado etiqueta="Zona" opciones={FILTROS} valor={filtro} alCambiar={setFiltro} talla="md" />
        </div>
      </Suelta>

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Tarjeta i={0} hueco="xl:col-span-8" className="p-5 sm:p-7">
          <Plano mesas={s.mesas} filtro={filtro} resalta={resalta} elegida={elegida} alElegir={alElegir} />
          {leyenda === 'plegable' && <LeyendaPlegable mesas={s.mesas} resalta={resalta} alResaltar={setResalta} />}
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
                <Detalle key={`${mesa.n}-${claveDe(mesa)}`} mesa={mesa} s={s} irA={setElegida} />
              </div>
            </Tarjeta>
          ) : (
            <Resumen s={s} alElegir={alElegir} />
          )}
        </div>
      </div>

      {!ancha && (
        <Hoja abierta={mesa !== null} alCerrar={() => setElegida(null)} lado="derecha" titulo={enHoja ? `Mesa ${enHoja.n}` : 'Mesa'} nota={enHoja ? subtitulo(enHoja) : undefined}>
          {enHoja && <Detalle key={`${enHoja.n}-${claveDe(enHoja)}`} mesa={enHoja} s={s} alTerminar={() => setElegida(null)} irA={setElegida} />}
        </Hoja>
      )}
      {conLector && <LectorQr abierto={leyendo} alCerrar={() => setLeyendo(false)} alLeer={leido} titulo="Escanear una mesa" nota="Apunta al QR de la mesa: se abre aquí mismo." />}
    </>
  )
}
