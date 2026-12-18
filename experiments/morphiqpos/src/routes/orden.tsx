import { Add01Icon, ArrowRight01Icon, ChefHatIcon, Invoice01Icon, SlidersHorizontalIcon, Table01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from 'react'

import { GlassLayer } from '@/components/liquid-glass/glass-layer'

import { CARTA, CATEGORIAS, GRUPOS, importeDe, IVA, MARCAS, opcionesDe, piezasDe, platillo as platilloDe, precioDe, resumenDe, sinIva, totalDe, type Categoria, type GrupoId, type Linea, type Opciones, type Platillo } from '~/data/menu'
import { enServicio, esperaCobro, MESEROS, mxn, mxn0 } from '~/data/restaurante'
import { momento } from '~/momentos'
import { estadoVisual, type Mesa } from '~/data/salon'
import { useNav } from '~/site/nav'
import { seMueve, useEfectivo, usePrefs } from '~/site/prefs'
import { agregar, cambiarCantidad, consumoDe, elegirMesa, enviarACocina, lineasDe, pedirCuenta, useSesion } from '~/site/sesion'
import { avisar } from '~/ui/aviso'
import { cx, Ico, teclasRadio, useMedia, vars } from '~/ui/base'
import { Cifra } from '~/ui/cifra'
import { Boton, BotonEnlace, BotonLiquido } from '~/ui/controles'
import { Estado } from '~/ui/estado'
import { Contador } from '~/ui/entradas'
import { useConstruye } from '~/ui/construir'
import { useConLaGota, useEstirar } from '~/ui/estirar'
import { calentarGota, soltarGota, type Destino } from '~/ui/gota'
import { ElegirMesa } from '~/ui/elegir-mesa'
import { Desplegable, DesplegableBoton, DesplegableCaja, DesplegableNota, DesplegableTitulo } from '~/ui/menus'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// Tomar orden: la carta a la izquierda, la comanda a la derecha. Un toque agrega; el contador crece en
// la ficha; lo que lleva opciones se personaliza en una hoja. Lo nuevo se manda a cocina de un golpe.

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
    // El marco recibe la entrada de la pantalla; la tira de adentro se queda con su desvanecido ligado al desplazamiento.
    <div>
      <div role="tablist" aria-label="Categorías de la carta" className="a-pestanas a-desliza-x" onKeyDown={tecla}>
        {CATEGORIAS.map((c) => {
          const n = cuenta(c.id)
          const aqui = c.id === valor
          return (
            <button key={c.id} id={`${idPanel}-${c.id}`} type="button" role="tab" aria-selected={aqui} aria-controls={idPanel} tabIndex={aqui ? 0 : -1} className="a-pestana" data-categoria={c.id} onClick={() => alCambiar(c.id)}>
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
    </div>
  )
}

/** El control de una ficha de donde sale la gota: la seña «+», la tecla «+» del contador, o la ficha entera. */
function origenDe(ficha: Element | null | undefined) {
  if (!ficha) return null
  return ficha.querySelector('[data-mas]') ?? ficha.querySelectorAll('.a-contador-tecla')[1] ?? ficha
}

/**
 * Adónde llega la gota. En pantalla ancha: el borde izquierdo de la comanda, a la altura de la línea que la recibe (o
 * de la entrada de la lista si aún no existe), sin salirse de lo que se ve de ella. En el teléfono y la tableta: la
 * cuenta de la píldora «Ver comanda», que es un botón de vidrio: el motor las funde al tocarse (aunque la píldora
 * todavía esté entrando: la gota la sigue). Con el menú de la comanda abierto no hay vuelo.
 */
function destinoDe(lineas: readonly Linea[], platillo: string): Destino | null {
  if (!window.matchMedia('(min-width: 1024px)').matches) {
    const pildora = document.querySelector<HTMLElement>('.a-carrito:not([data-oculto]) .a-carrito-pildora:not([aria-expanded="true"])')
    const cuenta = pildora?.querySelector<HTMLElement>('.a-carrito-cuenta')
    if (!pildora || !cuenta) return null
    const r = cuenta.getBoundingClientRect()
    return { modo: 'centro', x: r.left + r.width / 2, y: r.top + r.height / 2, cuerpo: pildora, absorbe: [{ el: cuenta, escala: 1.14 }] }
  }
  const lista = document.querySelector<HTMLElement>('[data-lista-comanda]')
  const cuerpo = lista?.closest<HTMLElement>('.a-cristal') ?? null
  if (!lista || !cuerpo) return null
  const c = cuerpo.getBoundingClientRect()
  const v = lista.getBoundingClientRect()
  const nueva = [...lineas].reverse().find((l) => l.platillo === platillo && !l.enviada)
  const linea = nueva ? document.querySelector<HTMLElement>(`[data-linea="${nueva.id}"]`) : null
  if (!linea) return { modo: 'borde', x: c.left, y: v.top + 40, cuerpo }
  const r = linea.getBoundingClientRect()
  // Si la línea queda fuera de lo que se ve de la lista, al llegar la gota (o sin gota, al aparecer) la lista se
  // desliza hasta ella. Si el contenedor todavía crece con su resorte (ui/estirar.ts), espera a que termine: antes
  // la lista no tiene a dónde deslizarse y se quedaba corta.
  const muestra = () => {
    const desliza = () => {
      if (!linea.isConnected) return
      const a = linea.getBoundingClientRect()
      const d = a.bottom + 12 - lista.getBoundingClientRect().bottom
      const u = a.top - 12 - lista.getBoundingClientRect().top
      if (d > 0 || u < 0) lista.scrollBy({ top: d > 0 ? d : u, behavior: seMueve() ? 'smooth' : 'auto' })
    }
    const crece = lista.firstElementChild?.getAnimations() ?? []
    if (crece.length) Promise.all(crece.map((a) => a.finished)).then(desliza, desliza)
    else desliza()
  }
  return { modo: 'borde', x: c.left, y: Math.min(v.bottom - 22, Math.max(v.top + 22, r.top + Math.min(r.height / 2, 28))), cuerpo, alLlegar: muestra }
}

function Ficha({
  p,
  i,
  cantidad,
  alAgregar,
  alCambiar,
  alAgregarCon,
}: {
  p: Platillo
  i: number
  cantidad: number
  alAgregar: (origen: Element | null) => void
  alCambiar: (n: number, origen: Element | null) => void
  alAgregarCon: AlAgregarOpciones
}) {
  const ficha = useRef<HTMLElement>(null)
  const construye = useConstruye()
  // De dónde sale la gota: la seña «+» o la tecla «+» del contador.
  const origen = () => origenDe(ficha.current)
  // Al bajar a cero el contador se desmonta: el foco pasa al toque de la ficha en vez de caer en <body>.
  const cambiar = (n: number) => {
    if (n <= 0 && ficha.current?.contains(document.activeElement)) ficha.current.querySelector<HTMLElement>('.a-platillo-toque')?.focus({ preventScroll: true })
    alCambiar(n, origen())
  }
  return (
    <li className="a-hueco" data-construye={construye ? '' : undefined} style={vars({ '--i': i })}>
      <article ref={ficha} data-ficha={p.id} className="a-cristal a-entra a-platillo flex min-h-[10.75rem] flex-col p-4" data-talla="ficha" data-categoria={p.categoria} data-tiene={cantidad > 0 ? '' : undefined} data-agotado={p.agotado ? '' : undefined}>
        {/* Las marcas son meta en texto, no fichas de color: lo que manda en la ficha es el nombre. */}
        {(p.marcas || p.agotado) && (
          <p className="mb-2 flex flex-wrap items-baseline gap-x-2.5 text-[0.75rem] leading-tight font-medium text-suave">
            {p.agotado && <Estado tono="mal">Agotado</Estado>}
            {p.marcas && <span>{p.marcas.map((m) => MARCAS[m]).join(' · ')}</span>}
          </p>
        )}
        <h3 className="text-[0.9375rem] leading-snug font-medium text-pretty">
          <button type="button" disabled={p.agotado} onClick={() => alAgregar(origen())} data-sonido="ninguno" className="a-platillo-toque cursor-pointer rounded-ficha text-left after:absolute after:inset-0 after:rounded-[inherit] disabled:cursor-not-allowed">
            <span className="sr-only">Agregar </span>
            {p.nombre}
          </button>
        </h3>
        <p className="a-etiqueta mt-1 text-pretty">{p.nota}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <p className="text-[1.25rem] leading-none font-light tracking-[-0.02em] tabular-nums">{mxn0(p.precio)}</p>
          {/* Encima del toque de la ficha, pero sin tapar: sólo los controles de verdad reciben el dedo; tocar la seña «+» (o el hueco entre botones) es tocar la ficha. */}
          <div className="pointer-events-none relative z-10 flex items-center gap-1.5">
            {p.grupos && !p.agotado && <PersonalizarAqui p={p} alAgregar={alAgregarCon} />}
            {cantidad > 0 ? (
              <Contador etiqueta={p.nombre} valor={cantidad} alCambiar={cambiar} quita sonido="ninguno" className="pointer-events-auto" />
            ) : (
              !p.agotado && (
                // Sólo es la seña: el toque es toda la ficha.
                <span aria-hidden data-mas className="a-redondo pointer-events-none" data-tono="tinta">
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

type AlAgregarOpciones = (p: Platillo, opciones: Opciones, cantidad: number, nota?: string) => void

/** Lo que se elige al personalizar: opciones por grupo, cantidad y nota para cocina. */
function useEleccion(p: Platillo) {
  const [opciones, setOpciones] = useState<Opciones>(() => opcionesDe(p))
  const [cantidad, setCantidad] = useState(1)
  const [nota, setNota] = useState('')
  const alternar = (g: GrupoId, id: string) =>
    setOpciones((o) => {
      const tiene = o[g] ?? []
      if (GRUPOS[g].modo === 'una') return { ...o, [g]: [id] }
      return { ...o, [g]: tiene.includes(id) ? tiene.filter((x) => x !== id) : [...tiene, id] }
    })
  return { opciones, alternar, cantidad, setCantidad, nota, setNota, importe: precioDe(p, opciones) * cantidad }
}
type Eleccion = ReturnType<typeof useEleccion>

/** Los grupos de opciones y la nota para cocina, en el desplegable que sale del botón «Personalizar». */
function Grupos({ p, e }: { p: Platillo; e: Eleccion }) {
  const idNota = useId()
  return (
    <div className="grid gap-5">
      {p.grupos?.map((g) => {
        const grupo = GRUPOS[g]
        return (
          <fieldset key={g}>
            <legend className="flex w-full items-baseline justify-between gap-3">
              <span className="text-[0.9375rem] font-medium">{grupo.nombre}</span>
              <span className="a-etiqueta">{grupo.modo === 'una' ? 'Elige uno' : 'Los que quieras'}</span>
            </legend>
            {/* «Elige uno» es un grupo de radios (flechas para cambiar); «Los que quieras», botones que se alternan. */}
            <div role={grupo.modo === 'una' ? 'radiogroup' : undefined} aria-label={grupo.modo === 'una' ? grupo.nombre : undefined} className="mt-2.5 flex flex-wrap gap-2">
              {grupo.opciones.map((o, j) => {
                const puesta = e.opciones[g]?.includes(o.id) ?? false
                const una = grupo.modo === 'una'
                const alguna = (e.opciones[g]?.length ?? 0) > 0
                const marca = una ? { role: 'radio', 'aria-checked': puesta, tabIndex: puesta || (!alguna && j === 0) ? 0 : -1, onKeyDown: teclasRadio } : { 'aria-pressed': puesta }
                return (
                  <button key={o.id} type="button" {...marca} onClick={() => e.alternar(g, o.id)} className={cx('a-pestana', !puesta && 'a-hundido')}>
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
          value={e.nota}
          maxLength={60}
          autoComplete="off"
          onChange={(ev) => e.setNota(ev.target.value)}
          placeholder="Por ejemplo: alergia a la nuez…"
          className="a-hundido mt-2.5 block h-11 w-full rounded-control px-4 text-[0.9375rem] outline-offset-2 placeholder:text-suave"
        />
      </div>
    </div>
  )
}

/** Cantidad y «Agregar · $»: el pie del desplegable. */
function PieEleccion({ p, e, alAgregar, alCerrar }: { p: Platillo; e: Eleccion; alAgregar: AlAgregarOpciones; alCerrar: () => void }) {
  return (
    <>
      <Contador talla="grande" etiqueta="Cantidad" valor={e.cantidad} min={1} max={20} alCambiar={e.setCantidad} className="mr-auto" />
      <Boton
        icono={ArrowRight01Icon}
        onClick={() => {
          alAgregar(p, e.opciones, e.cantidad, e.nota.trim() || undefined)
          alCerrar()
        }}
      >
        Agregar <span className="tabular-nums">{mxn0(e.importe)}</span>
      </Boton>
    </>
  )
}

/**
 * «Personalizar» se despliega desde su propio botón en la ficha (el `GlassPopover` del kit: el botón se vuelve la
 * tarjeta y al cerrar vuelve a ser el botón), en cualquier ancho: en el teléfono era una hoja genérica que subía
 * desde abajo (ronda 4). Cada vez que se abre, empieza de cero.
 */
function PersonalizarAqui({ p, alAgregar }: { p: Platillo; alAgregar: AlAgregarOpciones }) {
  const [abierto, setAbierto] = useState(false)
  const [vez, setVez] = useState(0)
  return (
    <Desplegable
      open={abierto}
      onOpenChange={(a) => {
        if (a) setVez((v) => v + 1)
        setAbierto(a)
      }}
    >
      <DesplegableBoton redondo talla="chico" className="pointer-events-auto" aria-label={`Personalizar ${p.nombre}`}>
        <Ico icon={SlidersHorizontalIcon} size={17} />
      </DesplegableBoton>
      <DesplegableCaja sobre="edge" align="end" className="a-personalizar" style={vars({ '--a-ancho': '23rem' })}>
        <CajaEleccion key={vez} p={p} alAgregar={alAgregar} alCerrar={() => setAbierto(false)} />
      </DesplegableCaja>
    </Desplegable>
  )
}

function CajaEleccion({ p, alAgregar, alCerrar }: { p: Platillo; alAgregar: AlAgregarOpciones; alCerrar: () => void }) {
  const e = useEleccion(p)
  return (
    <>
      <div className="px-1">
        <DesplegableTitulo>{p.nombre}</DesplegableTitulo>
        <DesplegableNota className="mt-1">{p.nota}</DesplegableNota>
      </div>
      <div className="a-desplegable-cuerpo a-desliza px-1">
        <Grupos p={p} e={e} />
      </div>
      <div className="flex items-center gap-3 border-t border-raya px-1 pt-4">
        <PieEleccion p={p} e={e} alAgregar={alAgregar} alCerrar={alCerrar} />
      </div>
    </>
  )
}

// ─── La comanda ─────────────────────────────────────────────────────────────

/**
 * Antes de quitar una línea, si el foco estaba en ella, se lo pasa a un lugar lógico: la tecla de la línea que le
 * sigue, o la anterior, o el encabezado de la comanda si se queda vacía. Así nunca cae en <body>.
 */
function adonde(linea: HTMLElement | null) {
  if (!linea?.contains(document.activeElement)) return
  const todas = [...(linea.closest('[data-lista-comanda]')?.querySelectorAll<HTMLElement>('.a-linea:not([data-fantasma])') ?? [])]
  const i = todas.indexOf(linea)
  const vecina = todas[i + 1] ?? todas[i - 1]
  const destino = vecina?.querySelector<HTMLElement>('.a-contador-tecla') ?? document.querySelector<HTMLElement>('[data-comanda-titulo]')
  destino?.focus({ preventScroll: false })
}

function LineaComanda({ l, mesa, marca }: { l: Linea; mesa: number; marca: boolean }) {
  const p = platilloDe(l.platillo)
  const resumen = resumenDe(l)
  const li = useRef<HTMLLIElement>(null)
  const cambiar = (n: number) => {
    if (n <= 0) {
      adonde(li.current)
      momento('quitar', { desde: li.current })
    }
    cambiarCantidad(mesa, l.id, n)
  }
  return (
    // Con el color por categoría, la línea va en el grupo de su sección (categorias.css).
    <li ref={li} data-e={l.id} data-linea={l.id} data-categoria={marca ? p.categoria : undefined} className={cx('grid grid-cols-[auto_1fr_auto] items-start gap-x-3 py-3', !l.enviada && 'a-linea', marca && 'a-linea-cat')}>
      {l.enviada ? (
        <span className="mt-px min-w-6 text-[0.875rem] font-medium text-suave tabular-nums">{l.cantidad} ×</span>
      ) : (
        <Contador etiqueta={p.nombre} valor={l.cantidad} alCambiar={cambiar} quita />
      )}
      <span className={cx('min-w-0', !l.enviada && 'pt-1.5')}>
        <span className={cx('block text-[0.875rem] leading-snug text-pretty', l.enviada ? 'text-suave' : 'font-medium')}>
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
  const ul = useRef<HTMLUListElement>(null)
  // Con el color, las líneas se agrupan (el ul de cada grupo estira las suyas); aquí se acomodan los grupos.
  const estira = useEstirar(ul, color ? `${antes ? 'p,' : ''}${grupos.map((g) => g.id).join()}` : `${antes ? 'p,' : ''}${lineas.map(claveLinea).join()}`, { base: color ? 'grupos' : 'plana' })
  return (
    <ul ref={ul} {...estira} className="divide-y divide-raya">
      {antes}
      {color
        ? grupos.map((g) => <Grupo key={g.id} g={g} mesa={mesa} />)
        : lineas.map((l) => <LineaComanda key={l.id} l={l} mesa={mesa} marca={false} />)}
    </ul>
  )
}

/** Lo que cambia la altura o el lugar de una línea (no su cantidad). */
const claveLinea = (l: Linea) => `${l.id}:${l.enviada ? 'e' : 'n'}:${resumenDe(l)}`

function Grupo({ g, mesa }: { g: { id: Categoria; nombre: string; lineas: Linea[] }; mesa: number }) {
  const ul = useRef<HTMLUListElement>(null)
  const estira = useEstirar(ul, g.lineas.map(claveLinea).join())
  return (
    <li data-e={g.id} data-categoria={g.id} className="a-grupo">
      <p className="a-grupo-cab a-etiqueta">{g.nombre}</p>
      <ul ref={ul} {...estira} className="divide-y divide-raya">
        {g.lineas.map((l) => (
          <LineaComanda key={l.id} l={l} mesa={mesa} marca />
        ))}
      </ul>
    </li>
  )
}

/**
 * Mide cuánto aire le queda a la comanda: dónde empieza la retícula (para que a scrollY=0 todo quepa entre lo
 * de arriba y la barra flotante) y cuánto ocupa la barra desde el borde de abajo, más una holgura (con la barra de
 * lado, sólo el margen). Las deja en
 * `--comanda-y` y `--comanda-barra` (las lee partes/cobro.css). No cambia nada de la barra: sólo la lee.
 */
function useEspacioComanda(rejilla: RefObject<HTMLElement | null>) {
  const { forma } = useNav()
  useLayoutEffect(() => {
    const el = rejilla.current
    if (!el) return
    const mide = () => {
      const barra = document.querySelector('nav.a-barra-flotante')?.getBoundingClientRect()
      // La comanda empieza donde empieza la retícula, más su margen de arriba (la retícula no es sticky; la comanda sí).
      const arriba = parseFloat(getComputedStyle(el).paddingTop) || 0
      el.style.setProperty('--comanda-y', `${Math.round(el.getBoundingClientRect().top + window.scrollY + arriba)}px`)
      // Con la barra de lado no hay nada abajo: la comanda baja hasta el margen de la pantalla.
      el.style.setProperty('--comanda-barra', barra ? `${Math.round(window.innerHeight - barra.top + 16)}px` : '20px')
    }
    mide()
    const ro = new ResizeObserver(mide)
    ro.observe(document.body)
    if (el.previousElementSibling) ro.observe(el.previousElementSibling)
    window.addEventListener('resize', mide)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', mide)
    }
  }, [rejilla, forma])
}

/** Las cifras que muestra la comanda: cambian cuando la gota cae, con la línea que trae (sin gota, al momento). */
type Cifras = { piezas: number; porEnviar: number; total: number; totalNuevas: number }

/**
 * El cuerpo de la comanda: título, líneas (las de cocina y las por enviar), totales y acciones. El mismo en la
 * tarjeta de la pantalla ancha y en el menú líquido que sale de la píldora en el teléfono y la tableta.
 */
function Comanda({ mesa, cifras, enMenu, alEnviar }: { mesa: Mesa; cifras: Cifras; enMenu?: boolean; alEnviar: (e: MouseEvent<HTMLElement>) => void }) {
  const s = useSesion()
  const { colorCategoria } = usePrefs()
  const lineas = lineasDe(s, mesa.n)
  const nuevas = lineas.filter((l) => !l.enviada)
  const enCocina = lineas.filter((l) => l.enviada)
  const total = consumoDe(s, mesa.n)
  const previo = s.previo[mesa.n] ?? 0
  const cuerpo = useRef<HTMLDivElement>(null)
  const vacia = lineas.length === 0 && previo === 0
  const hayCocina = enCocina.length > 0 || previo > 0
  const todoEnCocina = nuevas.length === 0 && hayCocina
  const estiraCuerpo = useEstirar(cuerpo, `${vacia ? 'v' : ''}${hayCocina ? 'c' : ''}${nuevas.length > 0 ? 'n' : ''}${todoEnCocina ? 'l' : ''}`)
  const enviar = (
    <>
      Enviar a cocina{cifras.porEnviar > 0 && <span className="font-normal tabular-nums opacity-80"> · {mxn0(cifras.totalNuevas)}</span>}
    </>
  )
  const titulo = (
    <>
      Comanda
      {enMenu && <span className="sr-only">, mesa {mesa.n}</span>}
    </>
  )
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        {enMenu ? (
          <DesplegableTitulo data-comanda-titulo="" tabIndex={-1} className="a-comanda-titulo rounded-control outline-offset-4">
            {titulo}
          </DesplegableTitulo>
        ) : (
          <h2 id="comanda" data-comanda-titulo="" tabIndex={-1} className="a-comanda-titulo scroll-mt-9 rounded-control outline-offset-4 sm:scroll-mt-10">
            {titulo}
          </h2>
        )}
        {lineas.length > 0 && (
          <p className="text-[0.9375rem] text-suave">
            {enMenu && <span>Mesa {mesa.n} · </span>}
            <span key={cifras.piezas} className="a-brinca inline-block font-medium text-tinta tabular-nums">
              {cifras.piezas}
            </span>{' '}
            {cifras.piezas === 1 ? 'pieza' : 'piezas'}
          </p>
        )}
      </div>

      <p className="sr-only" role="status">
        {cifras.porEnviar > 0 ? `${piezas(cifras.porEnviar)} por enviar. Total de la mesa ${mxn(cifras.total)}.` : ''}
      </p>

      <div data-lista-comanda className="a-desliza -mx-1 mt-3 min-h-0 flex-1 px-1">
        {/* Un solo contenedor que se estira: las secciones entran, salen y se deslizan en vez de saltar (ui/estirar.ts). */}
        <div ref={cuerpo} {...estiraCuerpo}>
          {vacia && (
            <div data-e="vacia" className="a-comanda-vacia grid place-items-center py-10 text-center">
              <span aria-hidden className="grid size-12 place-items-center rounded-full bg-hundido text-suave">
                <Ico icon={ChefHatIcon} size={22} />
              </span>
              <p className="mt-4 text-[0.9375rem] font-medium">La comanda está vacía</p>
              <p className="a-etiqueta mt-1">Toca un platillo para agregarlo.</p>
            </div>
          )}
          {hayCocina && (
            <div data-e="cocina">
              <p className="a-etiqueta pt-1">En cocina o servido</p>
              <Lineas
                lineas={enCocina}
                mesa={mesa.n}
                color={colorCategoria}
                antes={
                  previo > 0 && (
                    <li data-e="previo" className="flex items-baseline justify-between gap-3 py-3 text-[0.875rem] text-suave">
                      <span>Rondas anteriores</span>
                      <span className="tabular-nums">{mxn0(previo)}</span>
                    </li>
                  )
                }
              />
            </div>
          )}
          {nuevas.length > 0 && (
            <div data-e="nuevas">
              <p className={cx('a-etiqueta', hayCocina && 'mt-3 border-t border-raya pt-4')}>Por enviar</p>
              <Lineas lineas={nuevas} mesa={mesa.n} color={colorCategoria} />
            </div>
          )}
          {todoEnCocina && (
            <p data-e="listo" className="a-etiqueta mt-2 border-t border-raya pt-4 text-pretty">
              Todo está en cocina. Agrega platillos para la siguiente ronda.
            </p>
          )}
        </div>
      </div>

      <dl className="a-comanda-pie mt-4 grid gap-1.5 border-t border-raya pt-4 text-[0.8125rem]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-suave">Subtotal</dt>
          <dd className="tabular-nums">{mxn(sinIva(cifras.total))}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-suave">IVA {IVA * 100}&nbsp;%</dt>
          <dd className="tabular-nums">{mxn(cifras.total - sinIva(cifras.total))}</dd>
        </div>
        <div className="mt-1 flex items-end justify-between gap-3">
          <dt className="pb-1 text-[0.9375rem] font-medium">Total</dt>
          <dd>
            <Cifra key={mesa.n} valor={cifras.total} decimales={2} prefijo="$" lectura={mxn(cifras.total)} ya={enMenu} className="a-comanda-total text-[2.5rem]" />
          </dd>
        </div>
      </dl>

      <div className="a-comanda-acciones mt-5 grid gap-2.5">
        {/* Sobre la tarjeta, el botón líquido; dentro del menú (que ya es vidrio y no se fotografía), el sólido. */}
        {enMenu ? (
          <Boton icono={ChefHatIcon} disabled={nuevas.length === 0} onClick={alEnviar} className="w-full">
            {enviar}
          </Boton>
        ) : (
          <BotonLiquido icono={ChefHatIcon} disabled={nuevas.length === 0} onClick={alEnviar} className="w-full">
            {enviar}
          </BotonLiquido>
        )}
        {esperaCobro(estadoVisual(mesa)) ? (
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
    </>
  )
}

/** Lo que se espera, después de enviar desde el menú, para ver las líneas pasar a «En cocina» antes de que se cierre. */
const CIERRA_TRAS_ENVIAR = 520

/**
 * La comanda en el teléfono y la tableta (ronda 4): la píldora «Ver comanda» sobre la barra es el botón de un menú
 * líquido (`Desplegable`, el `GlassPopover` del kit: el botón se vuelve la tarjeta y al cerrar vuelve a ser la
 * píldora). Su cuenta es un botón de vidrio propio (`GlassLayer` con `swell`): el motor funde las gotas en ella
 * cuando llegan, y se hincha cuando se toca la píldora (`trigger`).
 */
function ComandaPildora({ mesa, cifras, llega, alEnviar }: { mesa: Mesa; cifras: Cifras; llega: boolean; alEnviar: (e: MouseEvent<HTMLElement>) => void }) {
  const s = useSesion()
  const { tema } = usePrefs()
  const lineas = lineasDe(s, mesa.n)
  const previo = s.previo[mesa.n] ?? 0
  const [abierto, setAbierto] = useState(false)
  const cierre = useRef(0)
  useLayoutEffect(() => () => window.clearTimeout(cierre.current), [])
  const hay = lineas.length > 0 || previo > 0
  const oculta = !hay && !llega && !abierto
  const porEnviar = cifras.porEnviar
  // El menú abre donde está lo que falta por enviar (al final de la lista), no en lo que ya salió a cocina. Se
  // busca la lista unos cuadros: el menú se monta antes de tener su alto (y su contenido, el de la ventana superior).
  useEffect(() => {
    if (!abierto || cifras.porEnviar === 0) return
    const hasta = performance.now() + 500
    let c = 0
    const busca = () => {
      const l = document.querySelector<HTMLElement>('.a-comanda-menu [data-lista-comanda]')
      if (l && l.scrollHeight > l.clientHeight + 1) return void (l.scrollTop = l.scrollHeight)
      if (performance.now() < hasta) c = requestAnimationFrame(busca)
    }
    c = requestAnimationFrame(busca)
    return () => cancelAnimationFrame(c)
    // Sólo al abrir.
  }, [abierto])
  const enviar = (e: MouseEvent<HTMLElement>) => {
    alEnviar(e)
    window.clearTimeout(cierre.current)
    cierre.current = window.setTimeout(() => setAbierto(false), seMueve() ? CIERRA_TRAS_ENVIAR : 0)
  }
  return (
    <div className="a-carrito" data-oculto={oculta ? '' : undefined}>
      <Desplegable open={abierto} onOpenChange={setAbierto}>
        <DesplegableBoton className="a-carrito-pildora a-flotante" tabIndex={oculta ? -1 : undefined}>
          {/* La cuenta: lo que falta por enviar; con todo en cocina, una palomita; mientras llega lo primero, un «+». */}
          <span aria-hidden data-glass-host="" className="a-carrito-cuenta">
            <GlassLayer key={tema} material="clear" tint={0.88} blur={0} swell pull={false} pulse={porEnviar} trigger=".a-carrito-pildora" />
            <span key={porEnviar > 0 ? porEnviar : hay ? 'listo' : 'nuevo'} className="a-brinca relative z-10 grid place-items-center">
              {porEnviar > 0 ? porEnviar : hay ? <Ico icon={Tick02Icon} size={15} /> : <Ico icon={Add01Icon} size={15} />}
            </span>
          </span>
          {porEnviar > 0 ? 'Ver comanda' : 'Comanda'}
          <span className="font-normal tabular-nums opacity-80">· {mxn0(porEnviar > 0 ? cifras.totalNuevas : cifras.total)}</span>
          <span className="sr-only">{porEnviar > 0 ? `, ${piezas(porEnviar)} por enviar` : ''}</span>
        </DesplegableBoton>
        <DesplegableCaja sobre="edge" side="top" className="a-comanda-menu a-velo-denso" style={vars({ '--a-ancho': '26rem' })}>
          <Comanda mesa={mesa} cifras={cifras} enMenu alEnviar={enviar} />
        </DesplegableCaja>
      </Desplegable>
    </div>
  )
}

export default function Orden() {
  const s = useSesion()
  const { colorCategoria } = usePrefs()
  const { comandaLiquida } = useEfectivo()
  const mesa = s.mesas.find((m) => m.n === s.mesa)!
  const lineas = lineasDe(s, mesa.n)
  const nuevas = lineas.filter((l) => !l.enviada)
  const total = consumoDe(s, mesa.n)
  // Las cifras de la comanda cambian cuando la gota cae, con la línea que trae (sin gota, al momento).
  const ahora = { piezas: piezasDe(lineas), porEnviar: piezasDe(nuevas), total, totalNuevas: totalDe(nuevas) }
  const cifras = useConLaGota(ahora, `${mesa.n}|${ahora.piezas}|${ahora.porEnviar}|${total}|${ahora.totalNuevas}`)
  const [categoria, setCategoria] = useState<Categoria>('entradas')
  const ancho = useMedia('(min-width: 1024px)')
  const idPanel = useId()
  const rejilla = useRef<HTMLDivElement>(null)
  useEspacioComanda(rejilla)
  // En el teléfono, la píldora aparece en cuanto sale la primera gota (no cuando llega): la gota va hacia ella.
  const [llega, setLlega] = useState(false)

  const cuantas = (id: string) => nuevas.reduce((t, l) => t + (l.platillo === id ? l.cantidad : 0), 0)
  const porCategoria = (c: Categoria) => nuevas.reduce((t, l) => t + (platilloDe(l.platillo).categoria === c ? l.cantidad : 0), 0)
  // El contador de la ficha suma todas las variantes del platillo; al bajar, quita de la más reciente.
  const cambiarEnFicha = (p: Platillo, n: number, origen: Element | null) => {
    const actual = cuantas(p.id)
    if (n > actual) return agregarConGota(p, opcionesDe(p), origen)
    const ultima = [...nuevas].reverse().find((l) => l.platillo === p.id)
    if (!ultima) return
    // Subir suena cuando la gota llega; bajar, al momento.
    momento(ultima.cantidad <= 1 ? 'quitar' : 'cantidad', { desde: origen })
    cambiarCantidad(mesa.n, ultima.id, ultima.cantidad - 1)
  }
  // La comanda tal como quedó tras el último pintado: la gota busca ahí la línea que la recibe.
  const vigentes = useRef(lineas)
  vigentes.current = lineas
  // Desde el desplegable: la gota sale de la ficha cuando lo que se abrió ya se cerró.
  const agregarPersonalizado: AlAgregarOpciones = (p, opciones, cantidad, nota) => agregarConGota(p, opciones, origenDe(document.querySelector(`[data-ficha="${p.id}"]`)), cantidad, nota, 320)
  const agregarConGota = (p: Platillo, opciones: Opciones, origen: Element | null, cantidad = 1, nota?: string, espera = 0) => {
    if (!ancho) setLlega(true)
    soltarGota({
      origen,
      categoria: colorCategoria ? p.categoria : undefined,
      espera,
      destino: () => destinoDe(vigentes.current, p.id),
      alAgregar: () => {
        agregar(mesa.n, p.id, opciones, cantidad, nota)
        setLlega(false)
      },
      // Suena y se enciende donde la gota toca la comanda (el canto del vidrio, no el texto de la lista).
      alTocar: () => {
        const d = destinoDe(vigentes.current, p.id)
        momento('agregar', d ? { x: d.x / window.innerWidth, y: d.y / window.innerHeight } : { desde: origen })
      },
    })
  }
  const enviar = (e: MouseEvent<HTMLElement>) => {
    const boton = e.currentTarget
    const n = enviarACocina(mesa.n)
    if (!n) return
    momento('enviar', { desde: boton })
    avisar({ titulo: 'Comanda enviada a cocina', detalle: `Mesa ${mesa.n} · ${piezas(n)}`, icono: ChefHatIcon })
  }

  if (!enServicio(mesa.estado))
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
          <p className="mt-5 text-[1.25rem] font-light tracking-[-0.02em] text-balance">La mesa {mesa.n} no tiene gente sentada</p>
          <p className="a-etiqueta mt-2 max-w-[38ch] text-pretty">Ábrela desde el mapa de mesas o elige otra para tomarle la orden.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <BotonEnlace a="mesas" icono={ArrowRight01Icon}>
              Ir al mapa de mesas
            </BotonEnlace>
            <CambiarMesa>Elegir otra mesa</CambiarMesa>
          </div>
        </Tarjeta>
      </>
    )

  return (
    <>
      {/* El encabezado va en la columna de la carta: así la comanda empieza arriba, a su lado, y le cabe más. */}
      <div ref={rejilla} className="a-orden-rejilla grid grid-cols-1 items-start gap-4 pt-4 sm:pt-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <Suelta i={0} className="a-orden-cab pb-6 sm:pb-8">
            <div>
              <p className="a-etiqueta">Tomar orden</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.02] font-light tracking-[-0.035em]">Mesa {mesa.n}</h1>
                <CambiarMesa talla="chico">Cambiar mesa</CambiarMesa>
              </div>
              {/* El contexto de la mesa en una sola línea de texto, no en fichas que parecen filtros. */}
              <p className="mt-2.5 text-[0.9375rem] text-suave">
                <span className="font-medium text-tinta tabular-nums">{mesa.comensales}</span> {mesa.comensales === 1 ? 'persona' : 'personas'} · atiende{' '}
                <span className="font-medium text-tinta">{MESEROS[mesa.mesero].corto}</span> · llevan <span className="font-medium text-tinta tabular-nums">{mesa.minutos}&nbsp;min</span>
              </p>
            </div>
          </Suelta>
          <h2 className="sr-only">Carta</h2>
          <Suelta i={0}>
            <Pestanas valor={categoria} alCambiar={setCategoria} cuenta={porCategoria} idPanel={idPanel} />
          </Suelta>
          {/* El panel es un div y adentro va la lista: con role en el <ul> los platillos perdían su «lista, N elementos». */}
          <div key={categoria} id={idPanel} role="tabpanel" onPointerEnter={(e) => calentarGota(e.currentTarget)} aria-label={CATEGORIAS.find((c) => c.id === categoria)!.nombre} className="mt-4">
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {CARTA.filter((p) => p.categoria === categoria).map((p, j) => (
                <Ficha key={p.id} p={p} i={1 + Math.floor(j / 3)} cantidad={cuantas(p.id)} alAgregar={(origen) => agregarConGota(p, opcionesDe(p), origen)} alCambiar={(n, origen) => cambiarEnFicha(p, n, origen)} alAgregarCon={agregarPersonalizado} />
              ))}
            </ul>
          </div>
        </div>

        {/* En pantalla ancha la comanda va al lado de la carta; en el teléfono y la tableta, en el menú de la píldora. */}
        {ancho && (
          <Tarjeta i={1} hueco="a-comanda-hueco lg:col-span-5 xl:col-span-4" className="a-comanda flex flex-col p-5 sm:p-6" vidrio={comandaLiquida}>
            <Comanda mesa={mesa} cifras={cifras} alEnviar={enviar} />
          </Tarjeta>
        )}
      </div>

      {!ancho && <ComandaPildora mesa={mesa} cifras={cifras} llega={llega} alEnviar={enviar} />}
    </>
  )
}

/** El botón se despliega en la retícula de mesas: se le puede tomar orden a las que tienen gente sentada. */
function CambiarMesa({ talla, children }: { talla?: 'chico'; children: ReactNode }) {
  const s = useSesion()
  return (
    <ElegirMesa talla={talla} titulo="Cambiar de mesa" nota="Se le puede tomar orden a las mesas con gente sentada." mesas={s.mesas} valor={s.mesa} puede={(m) => enServicio(m.estado)} alElegir={elegirMesa}>
      {children}
    </ElegirMesa>
  )
}
