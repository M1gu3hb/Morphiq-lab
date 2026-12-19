import { ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import type { PointerEvent, ReactNode } from 'react'

import { CONTEO_INICIAL, DENOMINACIONES, MOVIMIENTOS_CAJA, VENTA_POR_METODO } from '~/data/caja'
import { enCocina, ESTACIONES } from '~/data/cocina'
import { CATEGORIAS, COMANDA_EJEMPLO, MESA_EJEMPLO, piezasDe, totalDe } from '~/data/menu'
import { REPORTES } from '~/data/reportes'
import { COCINA, DIAS, enServicio, esperaCobro, mxn, NEGOCIO } from '~/data/restaurante'
import { SALON_INICIAL } from '~/data/salon'
import { ResumenPersonalizacion } from '~/site/ajustes'
import { asomar, BASE, Enlace } from '~/site/router'
import { esRuta, RUTAS, type RutaId } from '~/site/routes'
import { useSesion } from '~/site/sesion'
import { Ico, vars } from '~/ui/base'
import { Cifra, Matriz } from '~/ui/cifra'
import { BotonEnlace, BotonLiquido } from '~/ui/controles'
import { Comparacion, Estado } from '~/ui/estado'
import { AnilloMesas, Barras } from '~/ui/graficas'
import { LogoMorphiq } from '~/ui/logo'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

// El inicio: el turno de un vistazo, las siete pantallas con una probada de cada una, las piezas y los ajustes.

const PIEZAS = [
  'Tarjeta de métrica',
  'Cifra animada',
  'Matriz de puntos',
  'Mini gráficas',
  'Estados',
  'Botones',
  'Botón líquido',
  'Segmentado',
  'Contador',
  'Interruptor',
  'Deslizador',
  'Perilla',
  'Teclado de cobro',
  'Otra cifra',
  'Repartir',
  'Hoja y modal',
  'Avisos',
  'Ida y vuelta',
  'Autorización de gerencia',
  'Motivos',
  'Mesa y selector',
  'Barra flotante',
  'Fondos',
]

const PROPINA = 10
const BARRAS_PROPINA = 26

/** Una pantalla en el inicio: su número (un detalle, no un rótulo), su nombre (que es el enlace de toda la tarjeta) y una probada abajo. */
function Pantalla({ i, hueco, a, n, tinta = true, children }: { i: number; hueco: string; a: RutaId; n: number; tinta?: boolean; children: ReactNode }) {
  return (
    <Tarjeta i={i} hueco={hueco} className="flex flex-col p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p aria-hidden className="a-numero-detalle">{String(n).padStart(2, '0')}</p>
          <h2 className="mt-2 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">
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
  const semana = REPORTES.semana
  const cuenta = (e: string) => SALON_INICIAL.filter((m) => m.estado === e).length
  const porCobrar = SALON_INICIAL.filter((m) => esperaCobro(m.estado)).length
  const libres = cuenta('libre')
  const reservadas = cuenta('reservada')
  const ocupadas = SALON_INICIAL.filter((m) => enServicio(m.estado)).length
  const consumo = totalDe(COMANDA_EJEMPLO)
  const enCurso = s.cocina.filter(enCocina).length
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
          <span className="hidden sm:block">
            <LogoMorphiq variante="full" alto={48} />
          </span>
          <span className="sm:hidden">
            <LogoMorphiq variante="full" alto={38} />
          </span>
        </Suelta>
        <Suelta i={1}>
          <h1 className="mt-6 max-w-[14ch] text-[clamp(3rem,9.4vw,6rem)] leading-[0.96] font-extralight tracking-[-0.04em]">La caja, hecha de luz.</h1>
        </Suelta>
        <Suelta i={2}>
          <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-pretty text-suave sm:text-[1.125rem]">
            Mesas, comandas, cocina, cobro y corte de caja en un solo lugar. El turno fluye de la primera mesa al cierre, y cada toque
            responde.
          </p>
        </Suelta>
        <Suelta i={3} className="mt-8 flex flex-wrap items-center gap-3">
          <BotonEnlace a="mesas" icono={ArrowRight01Icon}>
            Abrir el mapa de mesas
          </BotonEnlace>
          <BotonLiquido a="dashboard">Ver el día</BotonLiquido>
        </Suelta>
      </section>

      <div className="grid gap-4 lg:grid-cols-12" onPointerOver={asoma} onPointerLeave={() => asomar(null)}>
        <Pantalla i={4} hueco="lg:col-span-7" a="dashboard" n={1}>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-10">
            <div>
              <p className="a-etiqueta">Venta de hoy</p>
              <Cifra valor={hoy.venta} decimales={2} prefijo="$" lectura={mxn(hoy.venta)} className="mt-1 text-[clamp(2.5rem,6vw,4rem)]" />
              <div className="mt-2.5">
                <Comparacion cambio={hoy.venta / hoy.referencia.venta - 1} contra="ayer a esta hora" />
              </div>
            </div>
            <Barras className="w-full max-w-[17rem] gap-1" alto={84} datos={hoy.horas.filter((h) => !h.pronostico).map((h) => h.venta)} etiqueta="Venta por hora de hoy, en miniatura" />
          </div>
        </Pantalla>

        <Pantalla i={5} hueco="lg:col-span-5" a="mesas" n={2}>
          <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 pt-10">
            <AnilloMesas mesas={SALON_INICIAL} etiqueta={`${ocupadas} de ${SALON_INICIAL.length} mesas ocupadas`} className="size-[7.25rem]">
              <span className="block text-[1.75rem] leading-none font-light tracking-[-0.03em] tabular-nums">{ocupadas}</span>
              <span className="mt-1 block text-[0.6875rem] text-suave">de {SALON_INICIAL.length}</span>
            </AnilloMesas>
            <p className="grid gap-1 text-[0.8125rem] text-suave">
              <Estado tono="alerta">{porCobrar} por cobrar</Estado>
              <span className="tabular-nums">
                {libres} libres · {reservadas} reservadas
              </span>
            </p>
          </div>
        </Pantalla>

        <Pantalla i={5} hueco="lg:col-span-5" a="orden" n={3}>
          <div className="mt-auto pt-10">
            <p className="a-etiqueta tabular-nums">
              Mesa {MESA_EJEMPLO} · {piezasDe(COMANDA_EJEMPLO)} piezas
            </p>
            <Cifra valor={consumo} decimales={2} prefijo="$" lectura={mxn(consumo)} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)]" />
            <p className="mt-3 text-[0.8125rem] text-suave">{CATEGORIAS.map((c) => c.nombre).join(' · ')}</p>
          </div>
        </Pantalla>

        <Pantalla i={6} hueco="lg:col-span-7" a="cobrar" n={4}>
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

        <Pantalla i={6} hueco="lg:col-span-7" a="cocina" n={5}>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-10">
            <div>
              <p className="a-etiqueta">De la comanda a la mesa, en promedio</p>
              <Matriz texto={`${COCINA.minutos}:${String(COCINA.segundos).padStart(2, '0')}`} alto={46} lectura={`${COCINA.minutos} minutos ${COCINA.segundos} segundos`} className="mt-3" />
            </div>
            <p className="text-[0.8125rem] text-suave">
              <span className="font-medium text-tinta tabular-nums">{enCurso}</span> en curso · {Object.values(ESTACIONES)
                .map((e) => e.nombre)
                .join(' · ')}
            </p>
          </div>
        </Pantalla>

        <Pantalla i={7} hueco="lg:col-span-5" a="corte" n={6}>
          <div className="mt-auto pt-10">
            <p className="a-etiqueta">Debe haber en el cajón</p>
            <Cifra valor={debeHaber} decimales={2} prefijo="$" lectura={mxn(debeHaber)} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)]" />
            <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.8125rem] text-suave">
              <Estado tono="alerta">Faltan {mxn(debeHaber - contado)}</Estado>
              <span>conteo por billete · 2 perillas</span>
            </p>
          </div>
        </Pantalla>

        <Pantalla i={8} hueco="lg:col-span-5" a="negocio" n={7}>
          <div className="mt-auto pt-10">
            <p className="a-etiqueta">Venta de esta semana</p>
            <Cifra valor={semana.venta} decimales={2} prefijo="$" lectura={mxn(semana.venta)} className="mt-1 text-[clamp(2.25rem,5vw,3.25rem)]" />
            <div className="mt-2.5">
              <Comparacion cambio={semana.venta / semana.antes - 1} contra={semana.contra} />
            </div>
            <p className="mt-3 text-[0.8125rem] text-suave">Reportes · Carta · Equipo · Clientes</p>
          </div>
        </Pantalla>

        <Pantalla i={8} hueco="lg:col-span-7" a="componentes" tinta={false} n={8}>
          <p className="mt-auto max-w-[62ch] pt-8 text-[0.9375rem] leading-relaxed text-pretty text-suave">{PIEZAS.join(' · ')}</p>
        </Pantalla>

        <Tarjeta i={9} hueco="lg:col-span-12" className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-[1.375rem] font-light tracking-[-0.025em]">Personalización</h2>
            <p className="a-etiqueta">Se recuerda en este navegador. También está en el engrane de arriba.</p>
          </div>
          <ResumenPersonalizacion className="mt-5" />
        </Tarjeta>
      </div>

      <Suelta i={9}>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <LogoMorphiq variante="stack" alto={44} />
          <p className="a-etiqueta">
            Sucursal <span translate="no">{NEGOCIO.sucursal}</span>
          </p>
        </footer>
      </Suelta>
    </>
  )
}
