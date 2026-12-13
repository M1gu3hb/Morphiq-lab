import { Add01Icon, ArrowRight01Icon, ChefHatIcon, CreditCardIcon, DashboardSquare01Icon, Invoice01Icon, NoteEditIcon, RefreshIcon, Table01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useState, type ReactNode } from 'react'

import { DIAS, MESAS, mxn, PAGOS, SEMANA } from '~/data/restaurante'
import { useFondoMedida } from '~/fondo/fondo'
import { mallaCss } from '~/fondo/malla'
import { Capsula } from '~/site/barra'
import { setFondo, setPaleta, usePrefs, type ModoFondo } from '~/site/prefs'
import { PALETA_IDS, PALETAS } from '~/tokens'
import { cx, Ico } from '~/ui/base'
import { Cifra, Matriz, MatrizCuenta } from '~/ui/cifra'
import { Boton, BotonLiquido, Delta, Pildora, Segmentado } from '~/ui/controles'
import { AnilloMesas, Barras, Linea, Reparto } from '~/ui/graficas'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// La librería: cada pieza aislada, con sus estados. Lo que es vidrio del kit se muestra directo
// sobre el gradiente (sin tarjeta detrás) para que se vea qué refracta.

function Seccion({ i, titulo, nota, children }: { i: number; titulo: string; nota: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-5 border-t border-raya py-10 lg:grid-cols-[17rem_1fr] lg:py-12">
      <Suelta i={i}>
        <h2 className="text-[1.5rem] leading-tight font-light tracking-[-0.03em]">{titulo}</h2>
        <p className="a-etiqueta mt-2 max-w-[40ch] text-pretty">{nota}</p>
      </Suelta>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** El nombre de un estado, bajo su muestra. */
function Estado({ nombre, children, className }: { nombre: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx('flex flex-col items-start gap-2.5', className)}>
      {children}
      <span className="text-[0.6875rem] text-tenue">{nombre}</span>
    </div>
  )
}

// ─── Tarjeta de métrica ─────────────────────────────────────────────────────

function Metricas({ i }: { i: number }) {
  const hoy = DIAS.hoy
  const ticket = hoy.venta / hoy.tickets
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tarjeta i={i} talla="ficha" className="flex min-h-[13.5rem] flex-col p-5">
        <p className="a-etiqueta">Ticket promedio</p>
        <Cifra valor={ticket} decimales={2} prefijo="$" lectura={mxn(ticket)} className="mt-1.5 text-[2.75rem]" />
        <div className="mt-2.5">
          <Delta cambio={0.048} />
        </div>
        <Barras className="mt-auto pt-4" alto={52} datos={[301, 312, 296, 322, 318, 318.4, ticket]} etiqueta="Ticket promedio de siete días" />
      </Tarjeta>
      <Tarjeta i={i + 1} talla="ficha" material="solido" className="flex min-h-[13.5rem] flex-col p-5">
        <p className="a-etiqueta">Merma del día</p>
        <Cifra valor={3.8} decimales={2} sufijo="%" lectura="3.8 por ciento" className="mt-1.5 text-[2.75rem]" />
        <div className="mt-2.5">
          <Delta cambio={-0.012} />
        </div>
        <p className="a-etiqueta mt-auto pt-4">Material sólido, cambio a la baja</p>
      </Tarjeta>
      <Tarjeta i={i + 2} talla="ficha" className="flex min-h-[13.5rem] flex-col p-5" silueta={false}>
        <span className="a-hueso h-3.5 w-24" />
        <span className="a-hueso mt-3 h-11 w-36" />
        <span className="a-hueso mt-3 h-6 w-20 rounded-full" />
        <div className="mt-auto flex h-[52px] items-end justify-between pt-4" aria-hidden>
          {[40, 62, 35, 78, 55, 70, 90].map((h, j) => (
            <span key={j} className="a-hueso w-1.5 rounded-full" style={{ height: `${h}%` }} />
          ))}
        </div>
        <p className="sr-only" role="status">
          Cargando la métrica
        </p>
      </Tarjeta>
      <Tarjeta i={i + 3} talla="ficha" className="flex min-h-[13.5rem] flex-col p-5">
        <p className="a-etiqueta">Cortesías</p>
        <p className="a-cifra mt-1.5 text-[2.75rem] text-tenue">$0</p>
        <p className="mt-auto text-[0.875rem] text-pretty text-suave">Aún no hay cortesías hoy. Aparecen aquí en cuanto se registre la primera.</p>
      </Tarjeta>
    </div>
  )
}

// ─── Cifra animada ──────────────────────────────────────────────────────────

const VENTAS = [186.5, 412, 95, 1248.75, 333.71, 720.25]

function CifraViva({ i }: { i: number }) {
  const [venta, setVenta] = useState(DIAS.hoy.venta)
  const [tickets, setTickets] = useState(DIAS.hoy.tickets)
  const [n, setN] = useState(0)
  return (
    <Tarjeta i={i} className="p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p className="a-etiqueta">Venta de hoy</p>
          <Cifra valor={venta} decimales={2} prefijo="$" lectura={mxn(venta)} className="mt-1 text-[clamp(3rem,7.5vw,5.5rem)]" />
        </div>
        <div>
          <p className="a-etiqueta">Tickets, en matriz de puntos</p>
          <MatrizCuenta valor={tickets} digitos={3} alto={52} lectura={`${tickets} tickets`} className="mt-3" />
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Boton
          tono="acento"
          antes={Add01Icon}
          onClick={() => {
            setVenta((v) => Math.round((v + VENTAS[n % VENTAS.length]) * 100) / 100)
            setTickets((t) => t + 1)
            setN((x) => x + 1)
          }}
        >
          Sumar una venta
        </Boton>
        <Boton
          tono="secundario"
          antes={RefreshIcon}
          onClick={() => {
            setVenta(DIAS.hoy.venta)
            setTickets(DIAS.hoy.tickets)
          }}
        >
          Regresar al corte
        </Boton>
      </div>
      <p className="a-etiqueta mt-5 max-w-[62ch] text-pretty">La cifra rueda dígito por dígito hasta su valor. Al armarse la pantalla cuenta desde cero cuando su tarjeta aterriza. En calma cambia sin rodar.</p>
    </Tarjeta>
  )
}

// ─── Mini gráficas ──────────────────────────────────────────────────────────

function Graficas({ i }: { i: number }) {
  const ocupadas = MESAS.filter((m) => m.estado === 'ocupada' || m.estado === 'cuenta').length
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tarjeta i={i} talla="ficha" className="flex min-h-[12.5rem] flex-col p-5">
        <p className="a-etiqueta">Barras delgadas</p>
        <Barras className="mt-auto" alto={96} grosor={7} datos={DIAS.hoy.horas.filter((h) => !h.pronostico).map((h) => h.venta)} resalta={5} etiqueta="Venta por hora; la más alta, las 14 horas" />
      </Tarjeta>
      <Tarjeta i={i + 1} talla="ficha" className="flex min-h-[12.5rem] flex-col p-5">
        <p className="a-etiqueta">Línea con puntos</p>
        <Linea className="mt-auto" datos={SEMANA.map((d) => d.venta)} marcas={SEMANA.map((d) => d.dia)} alto={104} etiqueta="Venta de los últimos siete días" />
      </Tarjeta>
      <Tarjeta i={i + 2} talla="ficha" className="flex min-h-[12.5rem] flex-col p-5">
        <p className="a-etiqueta">Anillo de marcas</p>
        <AnilloMesas mesas={MESAS} className="mx-auto mt-3 w-32" etiqueta={`${ocupadas} de ${MESAS.length} mesas ocupadas`}>
          <Cifra valor={ocupadas} className="text-[2.25rem]" />
          <p className="a-etiqueta -mt-0.5">de {MESAS.length}</p>
        </AnilloMesas>
      </Tarjeta>
      <Tarjeta i={i + 3} talla="ficha" className="flex min-h-[12.5rem] flex-col p-5">
        <p className="a-etiqueta">Reparto</p>
        <Reparto className="mt-auto" partes={PAGOS.map((p) => ({ nombre: p.metodo, parte: p.parte }))} etiqueta="Formas de pago: tarjeta 62 por ciento, efectivo 27, transferencia 11" />
      </Tarjeta>
    </div>
  )
}

// ─── Barra flotante de muestra ──────────────────────────────────────────────

const PARADAS = [
  { id: 'dia', nombre: 'Día', icono: DashboardSquare01Icon },
  { id: 'mesas', nombre: 'Mesas', icono: Table01Icon },
  { id: 'orden', nombre: 'Orden', icono: NoteEditIcon },
  { id: 'cobrar', nombre: 'Cobrar', icono: CreditCardIcon },
  { id: 'cocina', nombre: 'Cocina', icono: ChefHatIcon },
  { id: 'corte', nombre: 'Corte', icono: Invoice01Icon },
] as const

function BarraDeMuestra() {
  const [aqui, setAqui] = useState<(typeof PARADAS)[number]['id']>('mesas')
  return (
    <div role="group" aria-label="Barra flotante de muestra" className="max-w-full overflow-x-auto py-2">
      <Capsula
        paradas={PARADAS}
        actual={aqui}
        pinta={(p, clases, contenido, guarda) => (
          <button key={p.id} ref={guarda} type="button" aria-pressed={p.id === aqui} className={clases} onClick={() => setAqui(p.id)}>
            {contenido}
          </button>
        )}
      />
    </div>
  )
}

// ─── Fondos ─────────────────────────────────────────────────────────────────

const MODOS: { value: ModoFondo; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'webgl', label: 'WebGL' },
  { value: 'css', label: 'CSS' },
]

function Fondos({ i }: { i: number }) {
  const { tema, paleta, fondo } = usePrefs()
  const medida = useFondoMedida()
  return (
    <>
      <div role="radiogroup" aria-label="Paleta del fondo" className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {PALETA_IDS.map((id, j) => {
          const elegida = paleta === id
          return (
            <Suelta key={id} i={i + j}>
              <button
                type="button"
                role="radio"
                aria-checked={elegida}
                onClick={() => setPaleta(elegida ? null : id)}
                className={cx('press group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-ficha text-left outline-offset-4', elegida && 'outline-2 outline-tinta')}
                style={{ boxShadow: 'var(--a-sombra-tarjeta), inset 0 0 0 1px var(--a-filo)' }}
              >
                <span aria-hidden className="a-muestra absolute -inset-[18%]" style={{ background: mallaCss(PALETAS[id][tema]), animationDelay: `${j * -7}s` }} />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                  <span className="rounded-control px-3 py-2" style={{ background: 'color-mix(in srgb, var(--a-papel) 74%, transparent)', boxShadow: 'inset 0 0 0 1px var(--a-filo)' }}>
                    <span className="block text-[0.9375rem] leading-tight font-medium tracking-[-0.01em]">{PALETAS[id].nombre}</span>
                    <span className="block text-[0.75rem] text-suave">{PALETAS[id].lema}</span>
                  </span>
                  {elegida && (
                    <span aria-hidden className="grid size-7 place-items-center rounded-full bg-tinta text-papel">
                      <Ico icon={Tick02Icon} size={15} stroke={2.2} />
                    </span>
                  )}
                </span>
              </button>
            </Suelta>
          )
        })}
      </div>
      <Suelta i={i + 6} className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="a-etiqueta max-w-[52ch] text-pretty">
          {paleta ? 'Paleta fija en todas las pantallas. Tócala otra vez para soltarla.' : 'Toca una paleta para fijarla. Sin fijar, cada pantalla trae la suya y el fondo se funde al navegar.'}{' '}
          <span className="tabular-nums">
            Ahora: {medida.modo === 'webgl' ? 'malla en WebGL' : 'versión ligera en CSS'}
            {medida.fps ? `, ${medida.fps} cuadros por segundo` : ''}.
          </span>
        </p>
        <Segmentado etiqueta="Cómo se pinta el fondo" opciones={MODOS} valor={fondo} alCambiar={setFondo} talla="md" />
      </Suelta>
    </>
  )
}

// ─── La página ──────────────────────────────────────────────────────────────

const VISTAS = [
  { value: 'dia', label: 'Día' },
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
] as const
const ICONOS = [
  { value: 'mesas', label: 'Mesas', icon: <Ico icon={Table01Icon} size={16} /> },
  { value: 'orden', label: 'Orden', icon: <Ico icon={NoteEditIcon} size={16} /> },
  { value: 'cocina', label: 'Cocina', icon: <Ico icon={ChefHatIcon} size={16} /> },
] as const

export default function Componentes() {
  const [vista, setVista] = useState<(typeof VISTAS)[number]['value']>('semana')
  const [zona, setZona] = useState<(typeof ICONOS)[number]['value']>('mesas')
  const [vivo, setVivo] = useState<'vivo' | 'quieto'>('vivo')
  const [guardado, setGuardado] = useState(false)
  return (
    <>
      <Suelta i={0} className="pt-6 pb-10 sm:pt-10">
        <h1 className="text-[clamp(2.25rem,5.4vw,3.75rem)] leading-[1.02] font-light tracking-[-0.035em]">Componentes</h1>
        <p className="mt-3 max-w-[58ch] text-[1.0625rem] text-pretty text-suave">Cada pieza de Aura por separado, con sus estados. Cambia el tema, la paleta o el movimiento desde el engrane y todo responde.</p>
      </Suelta>

      <Seccion i={1} titulo="Tarjeta de métrica" nota="Cristal lechoso: relleno translúcido, filo interior claro, brillo arriba y sombras largas teñidas. Estados: con dato, a la baja en material sólido, cargando y vacía.">
        <Metricas i={2} />
      </Seccion>

      <Seccion i={3} titulo="Cifra animada" nota="Enorme y delgada, con el signo y los centavos más chicos. La matriz de puntos es su variante de visor.">
        <CifraViva i={4} />
      </Seccion>

      <Seccion i={5} titulo="Mini gráficas" nota="Entran después de su tarjeta: las barras crecen, la línea se traza y los puntos brotan. Cada una trae su resumen para lector de pantalla.">
        <Graficas i={6} />
      </Seccion>

      <Seccion i={7} titulo="Píldoras" nota="Estado y contexto en una cápsula. El color nunca va solo: lleva punto, flecha o texto.">
        <Tarjeta i={8} className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap gap-2">
            <Pildora>Neutra</Pildora>
            <Pildora tono="cristal">Cristal</Pildora>
            <Pildora tono="acento">Acento</Pildora>
            <Pildora tono="solido">Sólida</Pildora>
            <Pildora tono="bien" punto>
              A tiempo
            </Pildora>
            <Pildora tono="alerta" punto>
              3 por cobrar
            </Pildora>
            <Pildora tono="mal" punto>
              Demorada 6 min
            </Pildora>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Delta cambio={0.124} contra="vs ayer" />
            <Delta cambio={-0.031} contra="vs ayer" />
            <Delta cambio={0.124} contra="vs ayer a esta hora" talla="grande" />
            <Pildora tono="cristal" talla="grande" icono={ChefHatIcon}>
              Cocina
            </Pildora>
          </div>
        </Tarjeta>
      </Seccion>

      <Seccion i={9} titulo="Botones" nota="Cápsulas con volumen: luz arriba, sombra abajo. Al presionar se hunden: bajan un pixel, se encogen y la sombra pasa adentro.">
        <Tarjeta i={10} className="space-y-7 p-6 sm:p-8">
          <div className="flex flex-wrap gap-x-5 gap-y-6">
            <Estado nombre="Primario">
              <Boton icono={ArrowRight01Icon}>Cobrar mesa 7</Boton>
            </Estado>
            <Estado nombre="Acento">
              <Boton tono="acento" antes={Add01Icon}>
                Agregar platillo
              </Boton>
            </Estado>
            <Estado nombre="Secundario">
              <Boton tono="secundario">Dividir cuenta</Boton>
            </Estado>
            <Estado nombre="Fantasma">
              <Boton tono="fantasma">Cancelar</Boton>
            </Estado>
            <Estado nombre="Deshabilitado">
              <Boton disabled>Enviar a cocina</Boton>
            </Estado>
          </div>
          <div className="flex flex-wrap items-end gap-x-5 gap-y-6">
            <Estado nombre="Chico">
              <Boton talla="chico" tono="secundario" icono={ArrowRight01Icon}>
                Ver detalle
              </Boton>
            </Estado>
            <Estado nombre="Cambia al presionar">
              <Boton tono={guardado ? 'secundario' : 'primario'} antes={guardado ? Tick02Icon : undefined} onClick={() => setGuardado((g) => !g)} aria-pressed={guardado}>
                {guardado ? 'Propina guardada' : 'Guardar propina'}
              </Boton>
            </Estado>
            <Estado nombre="Redondo">
              <span className="flex gap-2.5">
                <button type="button" className="a-redondo" aria-label="Agregar">
                  <Ico icon={Add01Icon} size={18} />
                </button>
                <button type="button" className="a-redondo" data-tono="tinta" aria-label="Siguiente">
                  <Ico icon={ArrowRight01Icon} size={18} />
                </button>
              </span>
            </Estado>
          </div>
        </Tarjeta>
      </Seccion>

      <Seccion
        i={11}
        titulo="Botón líquido"
        nota="Vidrio WebGL2 del kit Liquid Glass, sin tarjeta detrás: refracta la malla del fondo. Vivo vuelve a mirar la página en cada cuadro; quieto toma una sola foto. Se hincha al pasar, crece al presionar y se deja jalar."
      >
        <Suelta i={12} className="flex flex-wrap items-center gap-x-5 gap-y-6 py-4">
          <Estado nombre={vivo === 'vivo' ? 'Vivo' : 'Quieto'}>
            <BotonLiquido key={vivo} vivo={vivo === 'vivo'} icono={ArrowRight01Icon}>
              Enviar a cocina
            </BotonLiquido>
          </Estado>
          <Estado nombre="Sólo texto">
            <BotonLiquido key={vivo} vivo={vivo === 'vivo'}>
              Abrir mesa
            </BotonLiquido>
          </Estado>
          <Estado nombre="Deshabilitado">
            <BotonLiquido key={vivo} vivo={vivo === 'vivo'} disabled>
              Sin conexión
            </BotonLiquido>
          </Estado>
          <Segmentado
            className="ml-auto"
            etiqueta="Cómo mira el vidrio"
            talla="md"
            opciones={[
              { value: 'vivo', label: 'Vivo' },
              { value: 'quieto', label: 'Quieto' },
            ]}
            valor={vivo}
            alCambiar={setVivo}
          />
        </Suelta>
      </Seccion>

      <Seccion i={13} titulo="Control segmentado" nota="El segmentado del kit: la selección viaja como una lente de vidrio que dobla y agranda las opciones por las que pasa. Flechas del teclado para moverla.">
        <Tarjeta i={14} className="flex flex-wrap items-end gap-x-8 gap-y-6 p-6 sm:p-8">
          <Estado nombre="Grande">
            <Segmentado etiqueta="Periodo" opciones={VISTAS} valor={vista} alCambiar={setVista} />
          </Estado>
          <Estado nombre="Mediano, con íconos">
            <Segmentado etiqueta="Zona" opciones={ICONOS} valor={zona} alCambiar={setZona} talla="md" />
          </Estado>
          <Estado nombre="Chico">
            <Segmentado etiqueta="Periodo, chico" opciones={VISTAS} valor={vista} alCambiar={setVista} talla="sm" />
          </Estado>
        </Tarjeta>
      </Seccion>

      <Seccion i={15} titulo="Barra flotante" nota="Una cápsula de vidrio vivo. La marca oscura viaja con resorte hasta la pantalla elegida. La de abajo es la real; ésta es una muestra con las seis pantallas del POS.">
        <Suelta i={16}>
          <BarraDeMuestra />
        </Suelta>
      </Seccion>

      <Seccion i={17} titulo="Fondos" nota="Seis mallas de gradiente. Aquí van en su versión ligera (CSS); el fondo de la página es la malla en WebGL, que respira y se funde al cambiar.">
        <Fondos i={18} />
      </Seccion>
    </>
  )
}
