import { Add01Icon, ArrowRight01Icon, ChefHatIcon, Invoice01Icon, SlidersHorizontalIcon, Table01Icon } from '@hugeicons/core-free-icons'
import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { CARTA, CATEGORIAS, GRUPOS, importeDe, IVA, MARCAS, opcionesDe, piezasDe, platillo as platilloDe, precioDe, resumenDe, sinIva, totalDe, type Categoria, type GrupoId, type Linea, type Opciones, type Platillo } from '~/data/menu'
import { MESEROS, mxn, mxn0 } from '~/data/restaurante'
import { usePrefs } from '~/site/prefs'
import { agregar, cambiarCantidad, consumoDe, elegirMesa, enviarACocina, lineasDe, pedirCuenta, useSesion } from '~/site/sesion'
import { avisar } from '~/ui/aviso'
import { cx, Ico, vars } from '~/ui/base'
import { Cifra } from '~/ui/cifra'
import { Boton, BotonEnlace, BotonLiquido, Pildora } from '~/ui/controles'
import { Contador } from '~/ui/entradas'
import { Hoja } from '~/ui/hoja'
import { SelectorMesa } from '~/ui/mesa'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// Tomar orden: la carta a la izquierda, la comanda a la derecha. Un toque agrega; el contador crece en
// la ficha; lo que lleva opciones se personaliza en una hoja. Lo nuevo se manda a cocina de un golpe.

const sentada = (estado: string) => estado === 'ocupada' || estado === 'cuenta'
const piezas = (n: number) => (n === 1 ? '1 pieza' : `${n} piezas`)

// ─── La carta ───────────────────────────────────────────────────────────────

function Pestanas({ valor, alCambiar, cuenta, idPanel }: { valor: Categoria; alCambiar: (c: Categoria) => void; cuenta: (c: Categoria) => number; idPanel: string }) {
  const tecla = (e: KeyboardEvent) => {
    const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!paso) return
    e.preventDefault()
    const i = CATEGORIAS.findIndex((c) => c.id === valor)
    const sig = CATEGORIAS[(i + paso + CATEGORIAS.length) % CATEGORIAS.length]
    alCambiar(sig.id)
    document.getElementById(`${idPanel}-${sig.id}`)?.focus()
  }
  return (
    <div role="tablist" aria-label="Categorías de la carta" className="a-pestanas" onKeyDown={tecla}>
      {CATEGORIAS.map((c) => {
        const n = cuenta(c.id)
        const aqui = c.id === valor
        return (
          <button key={c.id} id={`${idPanel}-${c.id}`} type="button" role="tab" aria-selected={aqui} aria-controls={idPanel} tabIndex={aqui ? 0 : -1} className="a-pestana" data-categoria={c.id} onClick={() => alCambiar(c.id)}>
            {/* El color de la sección: un punto discreto (sólo con «Color por categoría» encendido; ver categorias.css). */}
            <span aria-hidden className="a-pestana-punto" />
            {c.nombre}
            {n > 0 && (
              <span key={n} className={cx('a-brinca grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[0.6875rem] font-semibold tabular-nums', aqui ? 'bg-papel text-tinta' : 'bg-tinta text-papel')}>
                <span className="sr-only">, </span>
                {n}
                <span className="sr-only"> por enviar</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

function Ficha({ p, i, cantidad, alAgregar, alCambiar, alPersonalizar }: { p: Platillo; i: number; cantidad: number; alAgregar: () => void; alCambiar: (n: number) => void; alPersonalizar: () => void }) {
  return (
    <li className="a-hueco" style={vars({ '--i': i })}>
      <article className="a-cristal a-entra a-platillo flex min-h-[10.75rem] flex-col p-4" data-talla="ficha" data-categoria={p.categoria} data-tiene={cantidad > 0 ? '' : undefined} data-agotado={p.agotado ? '' : undefined}>
        {(p.marcas || p.agotado) && (
          <p className="mb-2.5 flex flex-wrap gap-1.5">
            {p.agotado && <Pildora tono="mal">Agotado</Pildora>}
            {p.marcas?.map((m) => (
              <Pildora key={m} tono={m === 'popular' ? 'acento' : m === 'picante' ? 'alerta' : m === 'vegetariano' ? 'bien' : 'neutro'}>
                {MARCAS[m]}
              </Pildora>
            ))}
          </p>
        )}
        <h3 className="text-[0.9375rem] leading-snug font-medium text-pretty">
          <button type="button" disabled={p.agotado} onClick={alAgregar} className="a-platillo-toque cursor-pointer rounded-ficha text-left after:absolute after:inset-0 after:rounded-[inherit] disabled:cursor-not-allowed">
            <span className="sr-only">Agregar </span>
            {p.nombre}
          </button>
        </h3>
        <p className="a-etiqueta mt-1 text-pretty">{p.nota}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <p className="text-[1.25rem] leading-none font-light tracking-[-0.02em] tabular-nums">{mxn0(p.precio)}</p>
          <div className="relative z-10 flex items-center gap-1.5">
            {p.grupos && !p.agotado && (
              <button type="button" className="a-redondo" aria-label={`Personalizar ${p.nombre}`} onClick={alPersonalizar}>
                <Ico icon={SlidersHorizontalIcon} size={17} />
              </button>
            )}
            {cantidad > 0 ? (
              <Contador etiqueta={p.nombre} valor={cantidad} alCambiar={alCambiar} quita />
            ) : (
              !p.agotado && (
                // Sólo es la seña: el toque es toda la ficha.
                <span aria-hidden className="a-redondo pointer-events-none" data-tono="tinta">
                  <Ico icon={Add01Icon} size={18} />
                </span>
              )
            )}
          </div>
        </div>
      </article>
    </li>
  )
}

// ─── Personalizar ───────────────────────────────────────────────────────────

function Personalizar({ p, alCerrar, alAgregar }: { p: Platillo | null; alCerrar: () => void; alAgregar: (p: Platillo, opciones: Opciones, cantidad: number, nota?: string) => void }) {
  // La hoja conserva el último platillo mientras se cierra.
  const ultimo = useRef<Platillo | null>(null)
  if (p) ultimo.current = p
  const visto = p ?? ultimo.current
  return visto ? <Opcionero key={`${visto.id}-${p ? 'a' : 'c'}`} p={visto} abierta={p !== null} alCerrar={alCerrar} alAgregar={alAgregar} /> : null
}

function Opcionero({ p, abierta, alCerrar, alAgregar }: { p: Platillo; abierta: boolean; alCerrar: () => void; alAgregar: (p: Platillo, opciones: Opciones, cantidad: number, nota?: string) => void }) {
  const [opciones, setOpciones] = useState<Opciones>(() => opcionesDe(p))
  const [cantidad, setCantidad] = useState(1)
  const [nota, setNota] = useState('')
  const idNota = useId()
  const alternar = (g: GrupoId, id: string) =>
    setOpciones((o) => {
      const tiene = o[g] ?? []
      if (GRUPOS[g].modo === 'una') return { ...o, [g]: [id] }
      return { ...o, [g]: tiene.includes(id) ? tiene.filter((x) => x !== id) : [...tiene, id] }
    })
  const importe = precioDe(p, opciones) * cantidad
  return (
    <Hoja
      abierta={abierta}
      alCerrar={alCerrar}
      titulo={p.nombre}
      nota={p.nota}
      pie={
        <>
          <Contador talla="grande" etiqueta="Cantidad" valor={cantidad} min={1} max={20} alCambiar={setCantidad} className="mr-auto" />
          <Boton
            icono={ArrowRight01Icon}
            onClick={() => {
              alAgregar(p, opciones, cantidad, nota.trim() || undefined)
              alCerrar()
            }}
          >
            Agregar <span className="tabular-nums">{mxn0(importe)}</span>
          </Boton>
        </>
      }
    >
      <div className="grid gap-6">
        {p.grupos?.map((g) => {
          const grupo = GRUPOS[g]
          return (
            <fieldset key={g}>
              <legend className="flex w-full items-baseline justify-between gap-3">
                <span className="text-[0.9375rem] font-medium">{grupo.nombre}</span>
                <span className="a-etiqueta">{grupo.modo === 'una' ? 'Elige uno' : 'Los que quieras'}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {grupo.opciones.map((o) => {
                  const puesta = opciones[g]?.includes(o.id) ?? false
                  return (
                    <button key={o.id} type="button" aria-pressed={puesta} onClick={() => alternar(g, o.id)} className={cx('a-pestana', !puesta && 'a-hundido')}>
                      {o.nombre}
                      {o.precio && <span className={cx('font-normal tabular-nums', puesta ? 'opacity-80' : 'text-suave')}>+{mxn0(o.precio)}</span>}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )
        })}
        <div>
          <label htmlFor={idNota} className="text-[0.9375rem] font-medium">
            Nota para cocina
          </label>
          <input
            id={idNota}
            type="text"
            name="nota"
            value={nota}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => setNota(e.target.value)}
            placeholder="Por ejemplo: alergia a la nuez…"
            className="a-hundido mt-3 block h-12 w-full rounded-control px-4 text-[0.9375rem] outline-offset-2 placeholder:text-suave"
          />
        </div>
      </div>
    </Hoja>
  )
}

// ─── La comanda ─────────────────────────────────────────────────────────────

function LineaComanda({ l, mesa, marca }: { l: Linea; mesa: number; marca: boolean }) {
  const p = platilloDe(l.platillo)
  const resumen = resumenDe(l)
  return (
    // Con el color por categoría, un punto del color de la sección marca la línea (categorias.css).
    <li data-categoria={marca ? p.categoria : undefined} className={cx('grid grid-cols-[auto_1fr_auto] items-start gap-x-3 py-3', !l.enviada && 'a-linea', marca && 'a-linea-cat')}>
      {l.enviada ? (
        <span className="mt-px min-w-6 text-[0.875rem] font-medium text-suave tabular-nums">{l.cantidad} ×</span>
      ) : (
        <Contador etiqueta={p.nombre} valor={l.cantidad} alCambiar={(n) => cambiarCantidad(mesa, l.id, n)} quita />
      )}
      <span className={cx('min-w-0', !l.enviada && 'pt-1.5')}>
        <span className={cx('block text-[0.875rem] leading-snug text-pretty', l.enviada ? 'text-suave' : 'font-medium')}>
          {/* Un punto del color de la sección antes del nombre: lleno si es nuevo, anillo si ya salió a cocina. */}
          {marca && <span aria-hidden className="a-linea-punto" />}
          {p.nombre}
        </span>
        {resumen && <span className="a-etiqueta mt-0.5 block text-pretty">{resumen}</span>}
      </span>
      <span className={cx('text-[0.875rem] tabular-nums', l.enviada ? 'text-suave' : 'pt-1.5 font-medium')}>{mxn0(importeDe(l))}</span>
    </li>
  )
}

const ordenCategoria = (l: Linea) => CATEGORIAS.findIndex((c) => c.id === platilloDe(l.platillo).categoria)

/**
 * Las líneas de la comanda. Con el color por categoría se ordenan como la carta (entradas, brasa, mar…) y se
 * agrupan con un encabezado discreto; sin él, quedan en el orden en que se pidieron.
 */
function Lineas({ lineas, mesa, color, antes }: { lineas: readonly Linea[]; mesa: number; color: boolean; antes?: ReactNode }) {
  const grupos = useMemo(() => {
    if (!color) return []
    const orden = [...lineas].sort((a, b) => ordenCategoria(a) - ordenCategoria(b))
    return CATEGORIAS.map((c) => ({ ...c, lineas: orden.filter((l) => platilloDe(l.platillo).categoria === c.id) })).filter((g) => g.lineas.length > 0)
  }, [lineas, color])
  return (
    <ul className="divide-y divide-raya">
      {antes}
      {color
        ? grupos.map((g) => (
            <li key={g.id} data-categoria={g.id} className="a-grupo">
              <p className="a-grupo-cab a-etiqueta">
                <span aria-hidden className="a-grupo-punto" />
                {g.nombre}
              </p>
              <ul className="divide-y divide-raya">
                {g.lineas.map((l) => (
                  <LineaComanda key={l.id} l={l} mesa={mesa} marca />
                ))}
              </ul>
            </li>
          ))
        : lineas.map((l) => <LineaComanda key={l.id} l={l} mesa={mesa} marca={false} />)}
    </ul>
  )
}

export default function Orden() {
  const s = useSesion()
  const { colorCategoria } = usePrefs()
  const mesa = s.mesas.find((m) => m.n === s.mesa)!
  const lineas = lineasDe(s, mesa.n)
  const nuevas = lineas.filter((l) => !l.enviada)
  const enCocina = lineas.filter((l) => l.enviada)
  const total = consumoDe(s, mesa.n)
  const previo = s.previo[mesa.n] ?? 0
  const [categoria, setCategoria] = useState<Categoria>('entradas')
  const [personaliza, setPersonaliza] = useState<Platillo | null>(null)
  const [cambiaMesa, setCambiaMesa] = useState(false)
  const idPanel = useId()

  const cuantas = (id: string) => nuevas.reduce((t, l) => t + (l.platillo === id ? l.cantidad : 0), 0)
  const porCategoria = (c: Categoria) => nuevas.reduce((t, l) => t + (platilloDe(l.platillo).categoria === c ? l.cantidad : 0), 0)
  // El contador de la ficha suma todas las variantes del platillo; al bajar, quita de la más reciente.
  const cambiarEnFicha = (p: Platillo, n: number) => {
    const actual = cuantas(p.id)
    if (n > actual) return agregar(mesa.n, p.id, opcionesDe(p))
    const ultima = [...nuevas].reverse().find((l) => l.platillo === p.id)
    if (ultima) cambiarCantidad(mesa.n, ultima.id, ultima.cantidad - 1)
  }
  const enviar = () => {
    const n = enviarACocina(mesa.n)
    if (n) avisar({ titulo: 'Comanda enviada a cocina', detalle: `Mesa ${mesa.n} · ${piezas(n)}`, icono: ChefHatIcon })
  }

  if (!sentada(mesa.estado))
    return (
      <>
        <Suelta i={0} className="pt-4 pb-6 sm:pt-8 sm:pb-8">
          <p className="a-etiqueta">Tomar orden</p>
          <h1 className="mt-1.5 text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">Mesa {mesa.n}</h1>
        </Suelta>
        <Tarjeta i={1} className="grid place-items-center px-6 py-16 text-center">
          <span aria-hidden className="grid size-14 place-items-center rounded-full bg-hundido text-suave">
            <Ico icon={Table01Icon} size={24} />
          </span>
          <p className="mt-5 text-[1.25rem] font-light tracking-[-0.02em]">La mesa {mesa.n} no tiene gente sentada</p>
          <p className="a-etiqueta mt-2 max-w-[38ch] text-pretty">Ábrela desde el mapa de mesas o elige otra para tomarle la orden.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <BotonEnlace a="mesas" icono={ArrowRight01Icon}>
              Ir al mapa de mesas
            </BotonEnlace>
            <Boton tono="secundario" onClick={() => setCambiaMesa(true)}>
              Elegir otra mesa
            </Boton>
          </div>
        </Tarjeta>
        <CambiarMesa abierta={cambiaMesa} alCerrar={() => setCambiaMesa(false)} />
      </>
    )

  return (
    <>
      <Suelta i={0} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-4 pb-6 sm:pt-8 sm:pb-8">
        <div>
          <p className="a-etiqueta">Tomar orden</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">Mesa {mesa.n}</h1>
            <Boton tono="secundario" talla="chico" antes={Table01Icon} onClick={() => setCambiaMesa(true)}>
              Cambiar
            </Boton>
          </div>
        </div>
        <ul className="flex flex-wrap gap-2">
          <li>
            <Pildora tono="cristal" talla="grande">
              {mesa.comensales} {mesa.comensales === 1 ? 'persona' : 'personas'}
            </Pildora>
          </li>
          <li>
            <Pildora tono="cristal" talla="grande">
              Atiende {MESEROS[mesa.mesero].corto}
            </Pildora>
          </li>
          <li>
            <Pildora tono="cristal" talla="grande">
              <span className="tabular-nums">{mesa.minutos} min</span>
            </Pildora>
          </li>
        </ul>
      </Suelta>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <h2 className="sr-only">Carta</h2>
          <Suelta i={1}>
            <Pestanas valor={categoria} alCambiar={setCategoria} cuenta={porCategoria} idPanel={idPanel} />
          </Suelta>
          <ul key={categoria} id={idPanel} role="tabpanel" aria-label={CATEGORIAS.find((c) => c.id === categoria)!.nombre} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {CARTA.filter((p) => p.categoria === categoria).map((p, j) => (
              <Ficha key={p.id} p={p} i={2 + j} cantidad={cuantas(p.id)} alAgregar={() => agregar(mesa.n, p.id, opcionesDe(p))} alCambiar={(n) => cambiarEnFicha(p, n)} alPersonalizar={() => setPersonaliza(p)} />
            ))}
          </ul>
        </div>

        <Tarjeta i={3} hueco="lg:sticky lg:top-4 lg:col-span-5 xl:col-span-4" className="flex flex-col p-5 sm:p-6 lg:max-h-[calc(100dvh-7.5rem)]">
          <div id="comanda" className="flex scroll-mt-4 items-center justify-between gap-3">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Comanda</h2>
            {lineas.length > 0 && (
              <Pildora key={piezasDe(lineas)} tono="solido" className="a-brinca">
                <span className="tabular-nums">{piezas(piezasDe(lineas))}</span>
              </Pildora>
            )}
          </div>

          <div className="-mx-1 mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
            {lineas.length === 0 && previo === 0 && (
              <div className="grid place-items-center py-10 text-center">
                <span aria-hidden className="grid size-12 place-items-center rounded-full bg-hundido text-suave">
                  <Ico icon={ChefHatIcon} size={22} />
                </span>
                <p className="mt-4 text-[0.9375rem] font-medium">La comanda está vacía</p>
                <p className="a-etiqueta mt-1">Toca un platillo para agregarlo.</p>
              </div>
            )}
            {(enCocina.length > 0 || previo > 0) && (
              <>
                <p className="a-etiqueta pt-1">En cocina o servido</p>
                <Lineas
                  lineas={enCocina}
                  mesa={mesa.n}
                  color={colorCategoria}
                  antes={
                    previo > 0 && (
                      <li className="flex items-baseline justify-between gap-3 py-3 text-[0.875rem] text-suave">
                        <span>Rondas anteriores</span>
                        <span className="tabular-nums">{mxn0(previo)}</span>
                      </li>
                    )
                  }
                />
              </>
            )}
            {nuevas.length > 0 && (
              <>
                <p className={cx('a-etiqueta', (enCocina.length > 0 || previo > 0) && 'mt-3 border-t border-raya pt-4')}>Por enviar</p>
                <Lineas lineas={nuevas} mesa={mesa.n} color={colorCategoria} />
              </>
            )}
            {nuevas.length === 0 && (enCocina.length > 0 || previo > 0) && <p className="a-etiqueta mt-2 border-t border-raya pt-4 text-pretty">Todo está en cocina. Agrega platillos para la siguiente ronda.</p>}
          </div>

          <dl className="mt-4 grid gap-1.5 border-t border-raya pt-4 text-[0.8125rem]">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-suave">Subtotal</dt>
              <dd className="tabular-nums">{mxn(sinIva(total))}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-suave">IVA {IVA * 100} %</dt>
              <dd className="tabular-nums">{mxn(total - sinIva(total))}</dd>
            </div>
            <div className="mt-1 flex items-end justify-between gap-3">
              <dt className="pb-1 text-[0.9375rem] font-medium">Total</dt>
              <dd>
                <Cifra key={mesa.n} valor={total} decimales={2} prefijo="$" lectura={mxn(total)} className="text-[2.5rem]" />
              </dd>
            </div>
          </dl>

          <div className="mt-5 grid gap-2.5">
            <BotonLiquido icono={ChefHatIcon} disabled={nuevas.length === 0} onClick={enviar} className="w-full">
              Enviar a cocina{nuevas.length > 0 && <span className="font-normal tabular-nums opacity-80"> · {mxn0(totalDe(nuevas))}</span>}
            </BotonLiquido>
            {mesa.estado === 'cuenta' ? (
              <BotonEnlace a="cobrar" tono="acento" antes={Invoice01Icon}>
                Cobrar la mesa
              </BotonEnlace>
            ) : (
              <Boton
                tono="fantasma"
                antes={Invoice01Icon}
                disabled={total === 0}
                onClick={() => {
                  pedirCuenta(mesa.n)
                  avisar({ titulo: `La mesa ${mesa.n} pidió la cuenta`, detalle: mxn(total), tono: 'alerta', icono: Invoice01Icon })
                }}
              >
                Pedir la cuenta
              </Boton>
            )}
          </div>
        </Tarjeta>
      </div>

      {/* En pantallas angostas la comanda queda abajo: un carrito de vidrio avisa que hay algo por enviar y lleva a ella. */}
      <div className="a-carrito" data-oculto={nuevas.length === 0 ? '' : undefined}>
        <BotonLiquido tabIndex={nuevas.length === 0 ? -1 : undefined} onClick={() => document.getElementById('comanda')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
          <span className="flex items-center gap-2.5">
            <span key={piezasDe(nuevas)} className="a-brinca grid h-6 min-w-6 place-items-center rounded-full bg-tinta px-1.5 text-[0.75rem] font-semibold text-papel tabular-nums">
              {piezasDe(nuevas)}
            </span>
            <span>
              Ver comanda <span className="font-normal tabular-nums opacity-80">· {mxn0(totalDe(nuevas))}</span>
            </span>
          </span>
        </BotonLiquido>
      </div>

      <Personalizar p={personaliza} alCerrar={() => setPersonaliza(null)} alAgregar={(p, opciones, cantidad, nota) => agregar(mesa.n, p.id, opciones, cantidad, nota)} />
      <CambiarMesa abierta={cambiaMesa} alCerrar={() => setCambiaMesa(false)} />
    </>
  )
}

function CambiarMesa({ abierta, alCerrar }: { abierta: boolean; alCerrar: () => void }) {
  const s = useSesion()
  return (
    <Hoja abierta={abierta} alCerrar={alCerrar} titulo="Cambiar de mesa" nota="Se le puede tomar orden a las mesas con gente sentada.">
      <SelectorMesa
        mesas={s.mesas}
        valor={s.mesa}
        puede={(m) => sentada(m.estado)}
        alElegir={(n) => {
          elegirMesa(n)
          alCerrar()
        }}
      />
    </Hoja>
  )
}
