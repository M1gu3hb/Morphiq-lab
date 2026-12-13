import { useEffect, useState, type CSSProperties } from 'react'

import { enServicio, type EstadoMesa } from '~/data/restaurante'
import { ESTADOS, mesaDeMuestra, META_ESPERA, ORDEN_ESTADOS, SALON_INICIAL } from '~/data/salon'
import { cx } from '~/ui/base'
import { Boton } from '~/ui/controles'
import { MesaObjeto, SelectorMesa } from '~/ui/mesa'
import { Tarjeta } from '~/ui/tarjeta'

import { Estado, Seccion } from './marco'

// Las mesas en la librería (Componentes): los once estados lado a lado, una mesa que se pasa por todos
// ellos para ver cada transición y el selector compacto. La página la pone en su lugar con <PiezasMesas>.

const unidad = (u: number) => ({ '--a-mesa-u': `${u}px` }) as CSSProperties

function Estados({ i }: { i: number }) {
  const [suelta, setSuelta] = useState<number | null>(null)
  return (
    <Tarjeta i={i} className="p-6 sm:p-8">
      <p className="a-etiqueta">Los once estados</p>
      <div className="mt-6 flex flex-wrap items-end gap-x-9 gap-y-9 pl-2" style={unidad(8.5)}>
        {ORDEN_ESTADOS.map((e, k) => (
          <Estado key={e} nombre={ESTADOS[e].nombre} className="items-center gap-5">
            <MesaObjeto mesa={mesaDeMuestra(e, k + 1)} elegida={suelta === k} alElegir={() => setSuelta(suelta === k ? null : k)} />
          </Estado>
        ))}
      </div>
      <p className="a-etiqueta mt-8 max-w-[62ch] text-pretty">
        Cada uno se distingue sin color: libre es hueca, reservada punteada con su hora, sentada tiene las sillas oscuras y la tabla hueca, esperando se llena desde abajo, comiendo es sólida, la cuenta lleva un ticket, por cobrar late
        despacio, por limpiar va rayada, la que llama tiene doble anillo, la unida una cadena y fuera de servicio va tachada. En calma, nada late.
      </p>
    </Tarjeta>
  )
}

function Recorrido({ i }: { i: number }) {
  const [e, setE] = useState<EstadoMesa>('libre')
  const [corre, setCorre] = useState(false)
  const [espera, setEspera] = useState(4)
  const k = ORDEN_ESTADOS.indexOf(e)
  const paso = (d: number) => setE(ORDEN_ESTADOS[(k + d + ORDEN_ESTADOS.length) % ORDEN_ESTADOS.length])

  // «Recorrer»: pasa solo al siguiente cada par de segundos (sólo un temporizador, no un cuadro a cuadro).
  useEffect(() => {
    if (!corre) return
    const t = window.setInterval(() => setE((x) => ORDEN_ESTADOS[(ORDEN_ESTADOS.indexOf(x) + 1) % ORDEN_ESTADOS.length]), 1700)
    return () => window.clearInterval(t)
  }, [corre])

  const mesa = { ...mesaDeMuestra(e, 12), espera }
  return (
    <Tarjeta i={i} className="p-6 sm:p-8">
      <p className="a-etiqueta">Pasar por todos los estados</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
        <div className="grid h-[13rem] w-[13rem] shrink-0 place-items-center" style={unidad(15)}>
          <MesaObjeto mesa={mesa} />
        </div>
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-[1.5rem] leading-tight font-light tracking-[-0.03em]">{ESTADOS[e].nombre}</p>
          <p className="mt-2 max-w-[34ch] text-[0.875rem] text-suave">{ESTADOS[e].significa}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Boton tono="secundario" talla="chico" onClick={() => paso(-1)}>
              Anterior
            </Boton>
            <Boton tono="secundario" talla="chico" onClick={() => paso(1)}>
              Siguiente
            </Boton>
            <Boton tono={corre ? 'primario' : 'fantasma'} talla="chico" aria-pressed={corre} onClick={() => setCorre((c) => !c)}>
              {corre ? 'Detener' : 'Recorrer solo'}
            </Boton>
          </div>
          {e === 'esperando' && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Boton tono="fantasma" talla="chico" onClick={() => setEspera((x) => Math.max(0, x - 3))}>
                Menos espera
              </Boton>
              <Boton tono="fantasma" talla="chico" onClick={() => setEspera((x) => Math.min(META_ESPERA + 4, x + 3))}>
                Más espera
              </Boton>
              <span className="a-etiqueta tabular-nums">
                {espera} de {META_ESPERA} min
              </span>
            </div>
          )}
        </div>
      </div>
      <div role="group" aria-label="Estado de la mesa de muestra" className="mt-7 flex flex-wrap gap-2">
        {ORDEN_ESTADOS.map((x) => (
          <button key={x} type="button" aria-pressed={x === e} onClick={() => setE(x)} className={cx('a-pestana', x !== e && 'a-hundido')}>
            {ESTADOS[x].nombre}
          </button>
        ))}
      </div>
    </Tarjeta>
  )
}

function Selector({ i }: { i: number }) {
  const [elegida, setElegida] = useState(5)
  return (
    <Tarjeta i={i} className="p-6 sm:p-8">
      <p className="a-etiqueta">Selector de mesa</p>
      <SelectorMesa className="mt-5" mesas={SALON_INICIAL} valor={elegida} alElegir={setElegida} puede={(m) => enServicio(m.estado)} />
      <p className="a-etiqueta mt-6 max-w-[46ch] text-pretty">Las fichas dicen su estado como el mapa. Aquí sólo se pueden elegir las que tienen gente; las demás quedan apagadas.</p>
    </Tarjeta>
  )
}

export function PiezasMesas({ i }: { i: number }) {
  return (
    <Seccion i={i} titulo="Mesas" nota="La mesa del mapa en sus once estados, cada uno con su forma además del color, y las transiciones entre ellos. También el selector compacto.">
      <div className="grid gap-4">
        <Estados i={i + 1} />
        <div className="grid gap-4 xl:grid-cols-2">
          <Recorrido i={i + 2} />
          <Selector i={i + 3} />
        </div>
      </div>
    </Seccion>
  )
}
