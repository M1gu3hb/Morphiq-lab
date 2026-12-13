import { ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import type { PointerEvent, ReactNode } from 'react'

import { CONTEO_INICIAL, DENOMINACIONES, MOVIMIENTOS_CAJA, VENTA_POR_METODO } from '~/data/caja'
import { ESTACIONES } from '~/data/cocina'
import { CATEGORIAS, COMANDA_EJEMPLO, MESA_EJEMPLO, piezasDe, totalDe } from '~/data/menu'
import { COCINA, DIAS, enServicio, esperaCobro, mxn, NEGOCIO } from '~/data/restaurante'
import { SALON_INICIAL } from '~/data/salon'
import { ResumenPersonalizacion } from '~/site/ajustes'
import { asomar, BASE, Enlace } from '~/site/router'
import { esRuta, RUTAS, type RutaId } from '~/site/routes'
import { useSesion } from '~/site/sesion'
import { Ico, vars } from '~/ui/base'
import { Cifra, Matriz } from '~/ui/cifra'
import { BotonEnlace, BotonLiquido, Delta, Pildora } from '~/ui/controles'
import { AnilloMesas, Barras } from '~/ui/graficas'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// El índice de Aura: qué es, las seis pantallas con una probada de cada una, las piezas y los ajustes.

const PIEZAS = [
  'Tarjeta de métrica',
  'Cifra animada',
  'Matriz de puntos',
  'Mini gráficas',
  'Píldoras',
  'Botones',
  'Botón líquido',
  'Segmentado',
  'Contador',
  'Interruptor',
  'Deslizador',
  'Perilla',
  'Teclado de cobro',
  'Hoja y modal',
  'Avisos',
  'Mesa y selector',
  'Barra flotante',
  'Fondos',
]

const PROPINA = 10
const BARRAS_PROPINA = 26

/** Una pantalla en el índice: su número, su nombre (que es el enlace de toda la tarjeta) y una probada abajo. */
function Pantalla({ i, hueco, a, marca, tinta = true, children }: { i: number; hueco: string; a: RutaId; marca: ReactNode; tinta?: boolean; children: ReactNode }) {
  return (
    <Tarjeta i={i} hueco={hueco} className="flex flex-col p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          {marca}
          <h2 className="mt-3.5 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">
            <Enlace a={a} className="rounded-control outline-offset-4 after:absolute after:inset-0 after:rounded-[inherit]">
              {RUTAS[a].titulo}
            </Enlace>
          </h2>
          <p className="a-etiqueta mt-1.5 max-w-[46ch] text-pretty">{RUTAS[a].resumen}</p>
        </div>
        <span aria-hidden className="a-redondo" data-tono={tinta ? 'tinta' : undefined}>
          <Ico icon={ArrowUpRight01Icon} size={18} />
        </span>
      </div>
      {children}
    </Tarjeta>
  )
}

export default function Inicio() {
  const s = useSesion()
  const hoy = DIAS.hoy
  const cuenta = (e: string) => SALON_INICIAL.filter((m) => m.estado === e).length
  const porCobrar = SALON_INICIAL.filter((m) => esperaCobro(m.estado)).length
  const libres = cuenta('libre')
  const reservadas = cuenta('reservada')
  const ocupadas = SALON_INICIAL.filter((m) => enServicio(m.estado)).length
  const consumo = totalDe(COMANDA_EJEMPLO)
  const enCocina = s.cocina.filter((c) => !c.salio).length
  const debeHaber = MOVIMIENTOS_CAJA.reduce((t, m) => t + m.monto, 0) + VENTA_POR_METODO.efectivo
  const contado = DENOMINACIONES.reduce((t, d) => t + d.valor * (CONTEO_INICIAL[d.valor] ?? 0), 0)

  // Con el cursor sobre una pantalla, el fondo adelanta su gradiente.
  const asoma = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const href = (e.target as Element).closest('.a-hueco')?.querySelector('h2 a')?.getAttribute('href')
    const id = href?.slice(BASE.length + 1)
    asomar(id && esRuta(id) ? RUTAS[id].paleta : null)
  }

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
            Aura es el laboratorio visual del punto de venta: gradientes de malla que respiran, cristal lechoso y vidrio líquido. Pantallas completas de {NEGOCIO.nombre} con datos de ejemplo, para decidir
            estilo y movimiento antes de llevarlos al producto.
          </p>
        </Suelta>
        <Suelta i={3} className="mt-8 flex flex-wrap items-center gap-3">
          <BotonEnlace a="dashboard" icono={ArrowRight01Icon}>
            Abrir el dashboard
          </BotonEnlace>
          <BotonLiquido a="componentes">Ver las piezas</BotonLiquido>
        </Suelta>
      </section>

      <div className="grid gap-4 lg:grid-cols-12" onPointerOver={asoma} onPointerLeave={() => asomar(null)}>
        <Pantalla i={4} hueco="lg:col-span-7" a="dashboard" marca={<Pildora tono="acento">Pantalla 1</Pildora>}>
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
        </Pantalla>

        <Pantalla i={5} hueco="lg:col-span-5" a="mesas" marca={<Pildora tono="acento">Pantalla 2</Pildora>}>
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
        </Pantalla>

        <Pantalla i={5} hueco="lg:col-span-5" a="orden" marca={<Pildora tono="acento">Pantalla 3</Pildora>}>
          <div className="mt-auto pt-10">
            <p className="a-etiqueta tabular-nums">
              Mesa {MESA_EJEMPLO} · {piezasDe(COMANDA_EJEMPLO)} piezas
            </p>
            <Cifra valor={consumo} decimales={2} prefijo="$" lectura={mxn(consumo)} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)]" />
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {CATEGORIAS.map((c) => (
                <li key={c.id}>
                  <Pildora tono="cristal">{c.nombre}</Pildora>
                </li>
              ))}
            </ul>
          </div>
        </Pantalla>

        <Pantalla i={6} hueco="lg:col-span-7" a="cobrar" marca={<Pildora tono="acento">Pantalla 4</Pildora>}>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-10">
            <div>
              <p className="a-etiqueta tabular-nums">
                Mesa {MESA_EJEMPLO} · con {PROPINA} % de propina
              </p>
              <Cifra valor={consumo * (1 + PROPINA / 100)} decimales={2} prefijo="$" lectura={mxn(consumo * (1 + PROPINA / 100))} className="mt-1 text-[clamp(2.5rem,6vw,4rem)]" />
            </div>
            <div aria-hidden className="a-deslizador-barras pointer-events-none w-full max-w-[17rem]" style={vars({ '--n': BARRAS_PROPINA })}>
              {Array.from({ length: BARRAS_PROPINA }, (_, k) => (
                <span key={k} data-enciende={k <= PROPINA ? '' : undefined} data-aqui={k === PROPINA ? '' : undefined} />
              ))}
            </div>
          </div>
        </Pantalla>

        <Pantalla i={6} hueco="lg:col-span-7" a="cocina" marca={<Pildora tono="acento">Pantalla 5</Pildora>}>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-10">
            <div>
              <p className="a-etiqueta">De la comanda a la mesa, en promedio</p>
              <Matriz texto={`${COCINA.minutos}:${String(COCINA.segundos).padStart(2, '0')}`} alto={46} lectura={`${COCINA.minutos} minutos ${COCINA.segundos} segundos`} className="mt-3" />
            </div>
            <ul className="flex flex-wrap gap-1.5">
              <li>
                <Pildora tono="solido">{enCocina} en curso</Pildora>
              </li>
              {Object.values(ESTACIONES).map((e) => (
                <li key={e.nombre}>
                  <Pildora tono="cristal">{e.nombre}</Pildora>
                </li>
              ))}
            </ul>
          </div>
        </Pantalla>

        <Pantalla i={7} hueco="lg:col-span-5" a="corte" marca={<Pildora tono="acento">Pantalla 6</Pildora>}>
          <div className="mt-auto pt-10">
            <p className="a-etiqueta">Debe haber en el cajón</p>
            <Cifra valor={debeHaber} decimales={2} prefijo="$" lectura={mxn(debeHaber)} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)]" />
            <ul className="mt-4 flex flex-wrap gap-1.5">
              <li>
                <Pildora tono="alerta" punto>
                  Faltan {mxn(debeHaber - contado)}
                </Pildora>
              </li>
              <li>
                <Pildora tono="cristal">Conteo por billete</Pildora>
              </li>
              <li>
                <Pildora tono="cristal">Dos perillas</Pildora>
              </li>
            </ul>
          </div>
        </Pantalla>

        <Pantalla i={7} hueco="lg:col-span-12" a="componentes" tinta={false} marca={<Pildora>{PIEZAS.length} piezas</Pildora>}>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-8">
            {PIEZAS.map((p) => (
              <li key={p}>
                <Pildora tono="cristal">{p}</Pildora>
              </li>
            ))}
          </ul>
        </Pantalla>

        <Tarjeta i={8} hueco="lg:col-span-12" className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Personalización</h2>
            <p className="a-etiqueta">Se recuerda en este navegador. También está en el engrane de arriba.</p>
          </div>
          <ResumenPersonalizacion className="mt-5" />
        </Tarjeta>
      </div>

      <Suelta i={8}>
        <p className="a-etiqueta mt-8 max-w-[70ch] text-pretty">
          Todos los datos son de mentira. El vidrio líquido es el kit del experimento 002, importado sin tocarlo. Los colores, radios, desenfoques y resortes salen de un solo archivo de tokens.
        </p>
      </Suelta>
    </>
  )
}
