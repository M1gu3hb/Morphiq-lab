import { useState, type CSSProperties } from 'react'

import { SALON_INICIAL } from '~/data/salon'
import { MesaObjeto, SelectorMesa } from '~/ui/mesa'
import { Tarjeta } from '~/ui/tarjeta'

import { Estado, Seccion } from './marco'

// Las mesas en la librería (Componentes): la mesa del mapa con cada estado y el selector compacto.
// La página la pone en su lugar con <PiezasMesas>.

const MUESTRAS = [1, 4, 3, 7].map((n) => SALON_INICIAL.find((m) => m.n === n)!)

function MesasDeMuestra({ i }: { i: number }) {
  const [elegida, setElegida] = useState(5)
  const [suelta, setSuelta] = useState(1)
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Tarjeta i={i} className="p-6 sm:p-8">
        <p className="a-etiqueta">La mesa como objeto</p>
        <div className="mt-6 flex flex-wrap items-end gap-x-9 gap-y-7 pl-2" style={{ '--a-mesa-u': '8.5px' } as CSSProperties}>
          {MUESTRAS.map((m) => (
            <Estado key={m.n} nombre={m.estado === 'cuenta' ? 'Por cobrar' : m.estado === 'ocupada' ? 'Ocupada' : m.estado === 'libre' ? 'Libre' : 'Reservada'} className="items-center gap-5">
              <MesaObjeto mesa={m} elegida={suelta === m.n} alElegir={(x) => setSuelta(x.n)} />
            </Estado>
          ))}
        </div>
        <p className="a-etiqueta mt-7 max-w-[46ch] text-pretty">Las sillas oscuras están ocupadas. La que está por cobrar late despacio; la reservada va en línea punteada con su hora.</p>
      </Tarjeta>
      <Tarjeta i={i + 1} className="p-6 sm:p-8">
        <p className="a-etiqueta">Selector de mesa</p>
        <SelectorMesa className="mt-5" mesas={SALON_INICIAL} valor={elegida} alElegir={setElegida} puede={(m) => m.estado === 'ocupada' || m.estado === 'cuenta'} />
      </Tarjeta>
    </div>
  )
}

export function PiezasMesas({ i }: { i: number }) {
  return (
    <Seccion i={i} titulo="Mesas" nota="La mesa del mapa y el selector compacto. Cada estado lleva forma además de color: relleno, anillo, línea punteada.">
      <MesasDeMuestra i={i + 1} />
    </Seccion>
  )
}
