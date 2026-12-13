import { Add01Icon, ArrowRight01Icon, ChefHatIcon, NoteEditIcon, Table01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { mxn } from '~/data/restaurante'
import { cx, Ico } from '~/ui/base'
import { Cifra, Matriz } from '~/ui/cifra'
import { Boton, BotonLiquido, Delta, Pildora, Segmentado } from '~/ui/controles'
import { Contador, Deslizador, FilaInterruptor, Interruptor, Teclado, teclear } from '~/ui/entradas'
import { Perilla } from '~/ui/perilla'
import { Suelta, Tarjeta } from '~/ui/tarjeta'

import { Estado, Seccion } from './marco'

// Las piezas de control de la librería (Componentes): píldoras, botones, segmentado, contador, interruptor,
// deslizador, perilla y teclado, cada una con sus estados. La página las pone en su lugar con <PiezasControles>.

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

// ─── Contador ───────────────────────────────────────────────────────────────

function Contadores({ i }: { i: number }) {
  const [piezas, setPiezas] = useState(2)
  const [ultima, setUltima] = useState(1)
  const [comensales, setComensales] = useState(4)
  return (
    <Tarjeta i={i} className="flex flex-wrap items-end gap-x-10 gap-y-7 p-6 sm:p-8">
      <Estado nombre="Cantidad">
        <Contador etiqueta="Tacos de rib eye" valor={piezas} alCambiar={setPiezas} />
      </Estado>
      <Estado nombre="Última pieza: el menos quita">
        <Contador etiqueta="Guacamole" valor={ultima} alCambiar={(v) => setUltima(Math.max(1, v))} quita />
      </Estado>
      <Estado nombre="Grande, de 1 a 12">
        <Contador talla="grande" etiqueta="Comensales" valor={comensales} min={1} max={12} alCambiar={setComensales} />
      </Estado>
      <Estado nombre="En el tope">
        <Contador etiqueta="Mezcal" valor={6} max={6} alCambiar={() => {}} />
      </Estado>
    </Tarjeta>
  )
}

// ─── Interruptor, deslizador, perilla y teclado ─────────────────────────────

function Interruptores({ i }: { i: number }) {
  const [ticket, setTicket] = useState(true)
  const [sonido, setSonido] = useState(false)
  const [suelto, setSuelto] = useState(true)
  return (
    <Tarjeta i={i} className="grid gap-x-14 gap-y-6 p-6 sm:p-8 md:grid-cols-2">
      <div className="divide-y divide-raya">
        <FilaInterruptor titulo="Imprimir el ticket" nota="Sale en la impresora de la barra." activo={ticket} alCambiar={setTicket} />
        <FilaInterruptor titulo="Sonar cuando entra una comanda" activo={sonido} alCambiar={setSonido} />
        <FilaInterruptor titulo="Cobrar servicio" nota="Lo decide el dueño." activo={false} alCambiar={() => {}} disabled />
      </div>
      <div className="flex flex-wrap items-end gap-x-9 gap-y-6 md:pt-3.5">
        <Estado nombre={suelto ? 'Encendido' : 'Apagado'}>
          <Interruptor etiqueta="Interruptor de muestra" activo={suelto} alCambiar={setSuelto} />
        </Estado>
        <Estado nombre="Apagado">
          <Interruptor etiqueta="Interruptor apagado" activo={false} alCambiar={() => {}} />
        </Estado>
        <Estado nombre="Deshabilitado">
          <Interruptor etiqueta="Interruptor deshabilitado" activo alCambiar={() => {}} disabled />
        </Estado>
      </div>
    </Tarjeta>
  )
}

const PROPINAS = [0, 10, 15, 20, 25].map((valor) => ({ valor, texto: `${valor} %` }))
const FUEGOS = ['Apagada', 'Brasa baja', 'Brasa media', 'Brasa alta', 'Llama viva'] as const

function Deslizadores({ i }: { i: number }) {
  const [propina, setPropina] = useState(15)
  const [fuego, setFuego] = useState(6)
  const cuenta = 3491
  return (
    <div className="grid gap-4 md:grid-cols-5">
      <Tarjeta i={i} hueco="md:col-span-3" className="p-6 sm:p-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="a-etiqueta">Propina</p>
            <Cifra valor={propina} sufijo="%" lectura={`${propina} por ciento`} className="mt-1 text-[3.25rem]" />
          </div>
          <p className="pb-1.5 text-right">
            <span className="block text-[1.0625rem] font-medium tabular-nums">{mxn((cuenta * propina) / 100)}</span>
            <span className="a-etiqueta">sobre {mxn(cuenta)}</span>
          </p>
        </div>
        <Deslizador className="mt-6" etiqueta="Propina" valor={propina} alCambiar={setPropina} min={0} max={25} texto={`${propina} por ciento`} marcas={PROPINAS} />
      </Tarjeta>
      <Tarjeta i={i + 1} hueco="md:col-span-2" className="flex flex-col p-6 sm:p-8">
        <p className="a-etiqueta">Parrilla 2</p>
        <p className="mt-1 text-[1.75rem] leading-tight font-light tracking-[-0.03em]">{FUEGOS[Math.min(4, Math.ceil(fuego / 3))]}</p>
        <Deslizador className="mt-auto pt-6" etiqueta="Fuego de la parrilla 2" valor={fuego} alCambiar={setFuego} min={0} max={12} texto={FUEGOS[Math.min(4, Math.ceil(fuego / 3))]} />
      </Tarjeta>
    </div>
  )
}

function Perillas({ i }: { i: number }) {
  const [fondo, setFondo] = useState(2000)
  const [grados, setGrados] = useState(240)
  return (
    <Tarjeta i={i} className="flex flex-wrap items-center justify-around gap-x-10 gap-y-10 p-6 sm:p-10">
      <Estado nombre="Fondo de caja: de $1,000 a $4,000, de cien en cien" className="items-center gap-5">
        <Perilla etiqueta="Fondo de caja para mañana" valor={fondo} alCambiar={setFondo} min={1000} max={4000} paso={100} texto={mxn(fondo)}>
          <Matriz texto={String(fondo)} alto={24} />
          <span className="a-etiqueta mt-2 text-[0.6875rem]">pesos</span>
        </Perilla>
      </Estado>
      <Estado nombre="Más chica: temperatura del horno" className="items-center gap-5">
        <Perilla etiqueta="Temperatura del horno" valor={grados} alCambiar={setGrados} min={120} max={320} paso={5} tamano={164} marcas={31} texto={`${grados} grados`}>
          <Matriz texto={String(grados)} alto={20} />
          <span className="a-etiqueta mt-1.5 text-[0.6875rem]">°C</span>
        </Perilla>
      </Estado>
      <p className="a-etiqueta max-w-[34ch] text-pretty">Se gira arrastrando alrededor, como una perilla de verdad, y tiene tope en los dos extremos. Con teclado: flechas, Re Pág, Av Pág, Inicio y Fin.</p>
    </Tarjeta>
  )
}

function Teclados({ i }: { i: number }) {
  const [escrito, setEscrito] = useState('500')
  const total = 386.5
  const recibido = Number(escrito || 0)
  return (
    <Tarjeta i={i} className="grid items-center gap-x-12 gap-y-8 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <p className="a-etiqueta">Recibido</p>
        <p className="a-cifra mt-1 text-[3.5rem]" aria-live="polite">
          <span className="mr-[0.08em] align-top text-[0.42em] font-normal text-suave">$</span>
          {escrito || '0'}
        </p>
        <p className="a-etiqueta mt-4">
          Cuenta de {mxn(total)}.{' '}
          <span className={cx('font-medium tabular-nums', recibido >= total ? 'text-bien' : 'text-alerta')}>{recibido >= total ? `Cambio ${mxn(recibido - total)}` : `Faltan ${mxn(total - recibido)}`}</span>
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {[400, 500, 1000].map((b) => (
            <Boton key={b} tono="secundario" talla="chico" onClick={() => setEscrito(String(b))}>
              {mxn(b).replace('.00', '')}
            </Boton>
          ))}
          <Boton tono="fantasma" talla="chico" onClick={() => setEscrito('')}>
            Limpiar
          </Boton>
        </div>
      </div>
      <Teclado etiqueta="Monto recibido" alPulsar={(t) => setEscrito((e) => teclear(e, t))} />
    </Tarjeta>
  )
}

// ─── Las secciones ──────────────────────────────────────────────────────────

export function PiezasControles({ i }: { i: number }) {
  const [vista, setVista] = useState<(typeof VISTAS)[number]['value']>('semana')
  const [zona, setZona] = useState<(typeof ICONOS)[number]['value']>('mesas')
  const [vivo, setVivo] = useState<'vivo' | 'quieto'>('vivo')
  const [guardado, setGuardado] = useState(false)
  return (
    <>
      <Seccion i={i} titulo="Píldoras" nota="Estado y contexto en una cápsula. El color nunca va solo: lleva punto, flecha o texto.">
        <Tarjeta i={i + 1} className="space-y-6 p-6 sm:p-8">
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

      <Seccion i={i + 2} titulo="Botones" nota="Cápsulas con volumen: luz arriba, sombra abajo. Al presionar se hunden: bajan un pixel, se encogen y la sombra pasa adentro.">
        <Tarjeta i={i + 3} className="space-y-7 p-6 sm:p-8">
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
        i={i + 4}
        titulo="Botón líquido"
        nota="Vidrio WebGL2 del kit Liquid Glass, sin tarjeta detrás: refracta la malla del fondo. Vivo vuelve a mirar la página en cada cuadro; quieto toma una sola foto. Se hincha al pasar, crece al presionar y se deja jalar."
      >
        <Suelta i={i + 5} className="flex flex-wrap items-center gap-x-5 gap-y-6 py-4">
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

      <Seccion i={i + 6} titulo="Control segmentado" nota="El segmentado del kit: la selección viaja como una lente de vidrio que dobla y agranda las opciones por las que pasa. Flechas del teclado para moverla.">
        <Tarjeta i={i + 7} className="flex flex-wrap items-end gap-x-8 gap-y-6 p-6 sm:p-8">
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

      <Seccion i={i + 8} titulo="Contador" nota="Menos, número y más dentro de un carril hundido; las teclas sobresalen y se hunden. El número rueda al cambiar.">
        <Contadores i={i + 9} />
      </Seccion>

      <Seccion i={i + 10} titulo="Interruptor" nota="Un perno que sobresale de un carril hundido. Al presionar se estira hacia donde va a caer y llega con resorte. Tocar el texto de la fila también lo mueve.">
        <Interruptores i={i + 11} />
      </Seccion>

      <Seccion i={i + 12} titulo="Deslizador" nota="De horno: cada valor es una barra. Las de abajo del valor se encienden y la del valor crece y toma el acento. Se arrastra o se toca en cualquier punto.">
        <Deslizadores i={i + 13} />
      </Seccion>

      <Seccion i={i + 15} titulo="Perilla" nota="Un disco con canto moleteado y muesca, rodeado de un anillo de marcas que se encienden hasta el valor. El visor del centro no gira.">
        <Perillas i={i + 16} />
      </Seccion>

      <Seccion i={i + 17} titulo="Teclado de cobro" nota="Teclas grandes con canto, que se hunden dos pixeles. Con el foco dentro también escucha los números del teclado físico.">
        <Teclados i={i + 17} />
      </Seccion>
    </>
  )
}
