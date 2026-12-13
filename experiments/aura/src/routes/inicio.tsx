import { ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'

import { CATEGORIAS, COMANDA_EJEMPLO, MESA_EJEMPLO, piezasDe, totalDe } from '~/data/menu'
import { DIAS, mxn, NEGOCIO } from '~/data/restaurante'
import { SALON_INICIAL } from '~/data/salon'
import { mallaCss } from '~/fondo/malla'
import { Ajustes } from '~/site/ajustes'
import { usePrefs } from '~/site/prefs'
import { asomar, Enlace, navegar } from '~/site/router'
import { PROXIMAS, RUTAS } from '~/site/routes'
import { PALETAS } from '~/tokens'
import { Ico } from '~/ui/base'
import { Cifra } from '~/ui/cifra'
import { Boton, BotonLiquido, Delta, Pildora } from '~/ui/controles'
import { AnilloMesas, Barras } from '~/ui/graficas'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// El índice de Aura: qué es, lo que ya se puede abrir, lo que viene y los ajustes a la vista.

const PIEZAS = ['Tarjeta de métrica', 'Cifra animada', 'Matriz de puntos', 'Mini gráficas', 'Píldoras', 'Botones', 'Botón líquido', 'Segmentado', 'Contador', 'Hoja y modal', 'Avisos', 'Mesa y selector', 'Barra flotante', 'Fondos']

export default function Inicio() {
  const { tema } = usePrefs()
  const hoy = DIAS.hoy
  const cuenta = (e: string) => SALON_INICIAL.filter((m) => m.estado === e).length
  const porCobrar = cuenta('cuenta')
  const libres = cuenta('libre')
  const reservadas = cuenta('reservada')
  const ocupadas = cuenta('ocupada') + porCobrar
  return (
    <>
      <section className="pt-8 pb-10 sm:pt-14 sm:pb-14 lg:pt-20">
        <Suelta i={0}>
          <Pildora tono="cristal" talla="grande">
            Morphiq Lab · experimento 004
          </Pildora>
        </Suelta>
        <Suelta i={1}>
          <h1 className="mt-6 max-w-[14ch] text-[clamp(3rem,9.4vw,6rem)] leading-[0.96] font-extralight tracking-[-0.04em]">La caja, hecha de luz.</h1>
        </Suelta>
        <Suelta i={2}>
          <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty text-suave sm:text-[1.125rem]">
            Aura es el laboratorio visual del punto de venta: gradientes de malla que respiran, cristal lechoso y vidrio líquido. Pantallas completas de {NEGOCIO.nombre}, un restaurante que no existe, para decidir
            estilo y movimiento antes de llevarlos a MorphiqPOS.
          </p>
        </Suelta>
        <Suelta i={3} className="mt-8 flex flex-wrap items-center gap-3">
          <Boton icono={ArrowRight01Icon} onClick={(e) => navegar('dashboard', e.currentTarget)}>
            Abrir el dashboard
          </Boton>
          <BotonLiquido onClick={(e) => navegar('componentes', e.currentTarget)}>Ver las piezas</BotonLiquido>
        </Suelta>
      </section>

      <div className="grid gap-4 lg:grid-cols-12">
        <Tarjeta i={4} hueco="lg:col-span-7" className="flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Pildora tono="acento">Pantalla 1</Pildora>
              <h2 className="mt-3.5 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">
                <Enlace a="dashboard" className="rounded-control outline-offset-4 after:absolute after:inset-0 after:rounded-[inherit]">
                  {RUTAS.dashboard.titulo}
                </Enlace>
              </h2>
              <p className="a-etiqueta mt-1.5 max-w-[42ch] text-pretty">{RUTAS.dashboard.resumen}</p>
            </div>
            <span aria-hidden className="a-redondo" data-tono="tinta">
              <Ico icon={ArrowUpRight01Icon} size={18} />
            </span>
          </div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-10">
            <div>
              <p className="a-etiqueta">Venta de hoy</p>
              <Cifra valor={hoy.venta} decimales={2} prefijo="$" lectura={mxn(hoy.venta)} className="mt-1 text-[clamp(2.5rem,6vw,4rem)]" />
              <div className="mt-2.5">
                <Delta cambio={hoy.venta / hoy.referencia.venta - 1} contra="vs ayer" />
              </div>
            </div>
            <Barras className="w-full max-w-[17rem] gap-1" alto={84} datos={hoy.horas.filter((h) => !h.pronostico).map((h) => h.venta)} etiqueta="Venta por hora de hoy, en miniatura" />
          </div>
        </Tarjeta>

        <Tarjeta i={5} hueco="lg:col-span-5" className="flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Pildora tono="acento">Pantalla 2</Pildora>
              <h2 className="mt-3.5 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">
                <Enlace a="mesas" className="rounded-control outline-offset-4 after:absolute after:inset-0 after:rounded-[inherit]">
                  {RUTAS.mesas.titulo}
                </Enlace>
              </h2>
              <p className="a-etiqueta mt-1.5 text-pretty">{RUTAS.mesas.resumen}</p>
            </div>
            <span aria-hidden className="a-redondo" data-tono="tinta">
              <Ico icon={ArrowUpRight01Icon} size={18} />
            </span>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 pt-10">
            <AnilloMesas mesas={SALON_INICIAL} etiqueta={`${ocupadas} de ${SALON_INICIAL.length} mesas ocupadas`} className="size-[7.25rem]">
              <span className="block text-[1.75rem] leading-none font-light tracking-[-0.03em] tabular-nums">{ocupadas}</span>
              <span className="mt-1 block text-[0.6875rem] text-suave">de {SALON_INICIAL.length}</span>
            </AnilloMesas>
            <ul className="flex flex-wrap gap-1.5">
              <li>
                <Pildora tono="alerta" punto>
                  {porCobrar} por cobrar
                </Pildora>
              </li>
              <li>
                <Pildora>{libres} libres</Pildora>
              </li>
              <li>
                <Pildora>{reservadas} reservadas</Pildora>
              </li>
            </ul>
          </div>
        </Tarjeta>

        <Tarjeta i={6} hueco="lg:col-span-5" className="flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Pildora tono="acento">Pantalla 3</Pildora>
              <h2 className="mt-3.5 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">
                <Enlace a="orden" className="rounded-control outline-offset-4 after:absolute after:inset-0 after:rounded-[inherit]">
                  {RUTAS.orden.titulo}
                </Enlace>
              </h2>
              <p className="a-etiqueta mt-1.5 text-pretty">{RUTAS.orden.resumen}</p>
            </div>
            <span aria-hidden className="a-redondo" data-tono="tinta">
              <Ico icon={ArrowUpRight01Icon} size={18} />
            </span>
          </div>
          <div className="mt-auto pt-10">
            <p className="a-etiqueta">
              Mesa {MESA_EJEMPLO} · {piezasDe(COMANDA_EJEMPLO)} piezas
            </p>
            <Cifra valor={totalDe(COMANDA_EJEMPLO)} decimales={2} prefijo="$" lectura={mxn(totalDe(COMANDA_EJEMPLO))} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)]" />
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {CATEGORIAS.map((c) => (
                <li key={c.id}>
                  <Pildora tono="cristal">{c.nombre}</Pildora>
                </li>
              ))}
            </ul>
          </div>
        </Tarjeta>

        <Tarjeta i={7} hueco="lg:col-span-7" className="flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Pildora>{PIEZAS.length} piezas</Pildora>
              <h2 className="mt-3.5 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">
                <Enlace a="componentes" className="rounded-control outline-offset-4 after:absolute after:inset-0 after:rounded-[inherit]">
                  {RUTAS.componentes.titulo}
                </Enlace>
              </h2>
              <p className="a-etiqueta mt-1.5 text-pretty">{RUTAS.componentes.resumen}</p>
            </div>
            <span aria-hidden className="a-redondo">
              <Ico icon={ArrowUpRight01Icon} size={18} />
            </span>
          </div>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-10">
            {PIEZAS.map((p) => (
              <li key={p}>
                <Pildora tono="cristal">{p}</Pildora>
              </li>
            ))}
          </ul>
        </Tarjeta>

        <Tarjeta i={8} hueco="lg:col-span-12" className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Lo que sigue</h2>
            <p className="a-etiqueta hidden [@media(hover:hover)]:block">Pasa el cursor por una pantalla: el fondo adelanta su gradiente.</p>
          </div>
          <ul className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-3" onPointerLeave={() => asomar(null)}>
            {PROXIMAS.map((p) => (
              <li key={p.titulo} onPointerEnter={(e) => e.pointerType === 'mouse' && asomar(p.paleta)} className="flex gap-4 sm:flex-col sm:gap-0">
                <span aria-hidden className="relative block size-14 shrink-0 rounded-full" style={{ background: mallaCss(PALETAS[p.paleta][tema]), boxShadow: 'inset 0 0 0 1px var(--a-raya), var(--a-sombra-control)' }}>
                  <span className="absolute inset-0 grid place-items-center text-tinta">
                    <Ico icon={p.icono} size={20} />
                  </span>
                </span>
                <span className="min-w-0 sm:mt-4">
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-[0.9375rem] font-medium">{p.titulo}</span>
                    <Pildora>En camino</Pildora>
                  </span>
                  <span className="a-etiqueta mt-1.5 block text-pretty">{p.resumen}</span>
                </span>
              </li>
            ))}
          </ul>
        </Tarjeta>

        <Tarjeta i={9} hueco="lg:col-span-12" className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Ajustes</h2>
            <p className="a-etiqueta">Se recuerdan en este navegador. También están en el engrane de arriba.</p>
          </div>
          <Ajustes className="mt-5" columnas />
        </Tarjeta>
      </div>

      <Suelta i={10}>
        <p className="a-etiqueta mt-8 max-w-[70ch] text-pretty">
          Todos los datos son de mentira. El vidrio líquido es el kit del experimento 002, importado sin tocarlo. Los colores, radios, desenfoques y resortes salen de un solo archivo de tokens.
        </p>
      </Suelta>
    </>
  )
}
