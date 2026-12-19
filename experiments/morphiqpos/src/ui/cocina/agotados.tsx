import { Alert02Icon, Tick02Icon } from '@hugeicons/core-free-icons'

import { CATEGORIAS, type Platillo } from '~/data/menu'
import { momento } from '~/momentos'
import { agotar, enCarta, useCarta } from '~/site/carta'

import { avisar } from '../aviso'
import { Hoja } from '../hoja'

// LO QUE SE ACABÓ. Cocina marca un platillo como agotado a media noche y lo repone cuando vuelve a haber. La carta
// es una sola (site/carta.ts): en cuanto se marca, en Tomar orden la ficha dice «Agotado» y ya no se puede pedir, y
// lo que estuviera en una comanda sin enviar no sale. La dueña hace lo mismo desde Negocio → Carta.

/** Marca o repone un platillo, con su momento y un aviso que lo deja deshacer. */
export function alternarAgotado(p: Platillo, desde?: HTMLElement | null) {
  const agotado = !p.agotado
  agotar(p.id, agotado)
  momento(agotado ? 'agotado' : 'deshacer', { desde })
  avisar({
    titulo: agotado ? `Se agotó: ${p.nombre}` : `Ya hay: ${p.nombre}`,
    detalle: agotado ? 'La carta ya lo marca: no se puede pedir.' : 'Vuelve a la carta.',
    tono: agotado ? 'alerta' : 'bien',
    icono: agotado ? Alert02Icon : Tick02Icon,
    accion: { texto: 'Deshacer', alHacer: () => agotar(p.id, !agotado) },
  })
}

export function HojaAgotados({ abierta, alCerrar }: { abierta: boolean; alCerrar: () => void }) {
  const carta = enCarta(useCarta())
  const agotados = carta.filter((p) => p.agotado)
  return (
    <Hoja
      abierta={abierta}
      alCerrar={alCerrar}
      lado="derecha"
      titulo="Lo que se agotó"
      nota={agotados.length ? `${agotados.length === 1 ? '1 platillo agotado' : `${agotados.length} platillos agotados`}. Tócalo otra vez cuando vuelva a haber.` : 'Toca lo que se acabó: deja de poderse pedir al momento.'}
    >
      <div className="grid gap-5">
        {CATEGORIAS.map((c) => (
          <section key={c.id} data-categoria={c.id}>
            <h3 className="a-grupo-cab a-etiqueta">{c.nombre}</h3>
            <ul className="mt-1 grid grid-cols-1 gap-1.5">
              {carta
                .filter((p) => p.categoria === c.id)
                .map((p) => (
                  <li key={p.id}>
                    <button type="button" className="a-unidad w-full text-left" data-de={p.agotado ? 'mia' : 'todos'} aria-pressed={!!p.agotado} onClick={(e) => alternarAgotado(p, e.currentTarget)}>
                      <span className="min-w-0 flex-1 truncate">{p.nombre}</span>
                      <span key={p.agotado ? 'no' : 'si'} className="a-unidad-de a-cambia">
                        {p.agotado ? 'Agotado' : 'Hay'}
                      </span>
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </Hoja>
  )
}
