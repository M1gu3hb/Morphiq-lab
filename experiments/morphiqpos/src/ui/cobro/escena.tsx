import type { ReactNode, Ref } from 'react'

import type { Fase } from './guion'

// Lo que comparten las tres escenas del cobro continuo: el marco, que cambia de fase con `data-fase`, y la
// leyenda que se funde cuando cambia el texto. Todo el movimiento vive en cobro.css.

export type EscenaProps = { fase: Fase; discoRef: Ref<HTMLDivElement> }

export function Escena({ metodo, fase, children }: { metodo: string; fase: Fase; children: ReactNode }) {
  return (
    <div className="a-cobro-escena" data-metodo={metodo} data-fase={fase} aria-hidden>
      {children}
    </div>
  )
}

/** El texto bajo el dibujo; al cambiar, el nuevo entra con un fundido corto. */
export function Leyenda({ texto, sub }: { texto: string; sub?: string }) {
  return (
    <p className="a-cobro-leyenda">
      <span key={texto} className="a-cobro-texto">
        {texto}
      </span>
      {sub && <span className="a-etiqueta mt-0.5 block">{sub}</span>}
    </p>
  )
}
