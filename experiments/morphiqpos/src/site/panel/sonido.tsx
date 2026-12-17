import { ArrowDown01Icon, PlayIcon, StopIcon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState } from 'react'

import { GRUPOS_MOMENTO, MOMENTO_IDS, MOMENTOS, type MomentoId } from '~/momentos'
import { BIBLIOTECA, type Receta } from '~/sonido/biblioteca'
import { oir, oirMomento } from '~/sonido/gestor'
import { cambiable, SONIDOS, sonidoDe, TECLADOS, type Teclado } from '~/sonido/mapa'
import { cx, Ico } from '~/ui/base'
import { Boton, Segmentado } from '~/ui/controles'

import { setPersonal, usePrefs, type PerfilSonido } from '../prefs'
import { Campo, CampoDeslizador, Seccion } from './piezas'

// La sección «Sonido» del panel: cómo suena este aparato, el teclado de cifras y, momento por momento, qué
// suena, con su botón para oírlo y las opciones que le quedan (todas de Sound Lab).

const PERFILES: { value: PerfilSonido; label: string }[] = [
  { value: 'apagado', label: 'Apagado' },
  { value: 'suave', label: 'Suave' },
  { value: 'normal', label: 'Normal' },
]
const NOTA_PERFIL: Record<PerfilSonido, string> = {
  apagado: 'Nada suena en este aparato. «Oír», aquí en el panel, sí suena: para elegir.',
  suave: 'El mismo sonido, 9 dB más bajo: para el salón y la caja.',
  normal: 'Como viene de Sound Lab: para la cocina o un local con ruido.',
}
const TECLADOS_PANEL = TECLADOS.map((t) => ({ value: t, label: BIBLIOTECA[t].nombre }))

/** Un turno en doce momentos, para oír si suena como una sola cosa. */
const TURNO: readonly MomentoId[] = ['entraTurno', 'abrirMesa', 'agregar', 'agregar', 'enviar', 'comandaNueva', 'tachar', 'comandaLista', 'servida', 'cobro', 'ticket', 'turnoCerrado']
const ENTRE_MOMENTOS = 900

export function Sonido() {
  const p = usePrefs()
  const [abierto, setAbierto] = useState<MomentoId | null>(null)
  const [turno, setTurno] = useState(false)

  // Al mover el volumen se oye un toque cuando se deja de mover (no uno por paso).
  const prueba = useRef<ReturnType<typeof setTimeout>>(undefined)
  const volumen = (v: number) => {
    setPersonal('volumen', v)
    clearTimeout(prueba.current)
    prueba.current = setTimeout(() => oirMomento('agregar'), 260)
  }
  useEffect(() => () => clearTimeout(prueba.current), [])

  // «Oír un turno»: los momentos de un turno, uno tras otro.
  const reloj = useRef<ReturnType<typeof setTimeout>[]>([])
  const parar = () => {
    reloj.current.forEach(clearTimeout)
    reloj.current = []
    setTurno(false)
  }
  const oirTurno = () => {
    if (turno) return parar()
    setTurno(true)
    reloj.current = TURNO.map((id, i) => setTimeout(() => oirMomento(id), i * ENTRE_MOMENTOS))
    reloj.current.push(setTimeout(() => setTurno(false), TURNO.length * ENTRE_MOMENTOS))
  }
  useEffect(() => () => reloj.current.forEach(clearTimeout), [])

  const elegir = (id: MomentoId, r: Receta) => {
    const { [id]: _, ...resto } = p.sonidos
    setPersonal('sonidos', r === SONIDOS[id].receta ? resto : { ...resto, [id]: r })
    oirMomento(id, r)
  }

  return (
    <Seccion id="sonido" titulo="Sonido" nota="Cada momento del turno suena con un sonido de React Bits · Sound Lab. Nada suena antes del primer toque y nunca dos a la vez.">
      <Campo nombre="Este aparato" nota={NOTA_PERFIL[p.sonido]}>
        <Segmentado
          etiqueta="Cómo suena este aparato"
          opciones={PERFILES}
          valor={p.sonido}
          alCambiar={(v) => {
            setPersonal('sonido', v)
            if (v !== 'apagado') oirMomento('agregar')
          }}
          talla="md"
        />
      </Campo>
      <CampoDeslizador nombre="Volumen" clave="volumen" valor={p.volumen} alCambiar={volumen} mostrar={(v) => `${v}`} decir={(v) => `${v} de 100`} />
      <Campo nombre="Teclado de cifras" nota="Cada tecla del cobro, del conteo y de las cifras propias. Borrar suena con la misma tecla, más grave.">
        <Segmentado
          etiqueta="Sonido del teclado de cifras"
          opciones={TECLADOS_PANEL}
          valor={p.teclado}
          alCambiar={(v: Teclado) => {
            setPersonal('teclado', v)
            oir(v, SONIDOS.tecla.afinado)
          }}
          talla="md"
        />
      </Campo>
      <Campo
        nombre="Momentos"
        nota="El botón de cada uno lo hace sonar; su nombre abre los otros sonidos que le quedan."
        extra={
          <Boton tono="secundario" talla="chico" antes={turno ? StopIcon : PlayIcon} onClick={oirTurno} aria-pressed={turno}>
            {turno ? 'Parar' : 'Oír un turno'}
          </Boton>
        }
      >
        {GRUPOS_MOMENTO.map((g) => (
          <div key={g.id} className="a-sonidos-grupo">
            <p className="a-sonidos-grupo-nombre">{g.nombre}</p>
            <ul className="a-sonidos">
              {MOMENTO_IDS.filter((id) => MOMENTOS[id].grupo === g.id).map((id) => (
                <Fila key={id} id={id} receta={sonidoDe(id, p.teclado, p.sonidos).receta} abierta={abierto === id} alAbrir={() => setAbierto(abierto === id ? null : id)} alElegir={(r) => elegir(id, r)} />
              ))}
            </ul>
          </div>
        ))}
      </Campo>
    </Seccion>
  )
}

function Fila({ id, receta, abierta, alAbrir, alElegir }: { id: MomentoId; receta: Receta; abierta: boolean; alAbrir: () => void; alElegir: (r: Receta) => void }) {
  const { titulo } = MOMENTOS[id]
  const s = SONIDOS[id]
  const puede = cambiable(id)
  const nombre = (
    <>
      <span className="min-w-0 truncate">{titulo}</span>
      <span className="a-sonido-receta">
        {puede ? BIBLIOTECA[receta].nombre : `Teclado · ${BIBLIOTECA[receta].nombre}`}
        {puede && <Ico icon={ArrowDown01Icon} size={16} className="a-sonido-flecha" />}
      </span>
    </>
  )
  return (
    <li className="a-sonido" data-abierta={abierta ? '' : undefined}>
      <div className="a-sonido-cab">
        <button type="button" className="a-sonido-oir" aria-label={`Oír «${titulo}»`} onClick={() => oirMomento(id)}>
          <Ico icon={PlayIcon} size={14} />
        </button>
        {puede ? (
          <button type="button" className="a-sonido-nombre" aria-expanded={abierta} aria-controls={`sonido-${id}`} onClick={alAbrir}>
            {nombre}
          </button>
        ) : (
          <p className="a-sonido-nombre">{nombre}</p>
        )}
      </div>
      {puede && (
        <div id={`sonido-${id}`} className="a-sonido-opciones" inert={!abierta}>
          <div className="a-sonido-opciones-dentro">
            <div role="radiogroup" aria-label={`Sonido para «${titulo}»`} className="a-sonido-lista">
              {s.otros.map((r) => (
                <label key={r} className={cx('a-sonido-opcion')} data-elegida={r === receta ? '' : undefined}>
                  <input type="radio" name={`sonido-${id}`} value={r} checked={r === receta} onChange={() => alElegir(r)} className="sr-only" />
                  <span className="text-[0.875rem] font-medium">
                    {BIBLIOTECA[r].nombre}
                    {r === s.receta && <span className="a-etiqueta font-normal"> · de fábrica</span>}
                  </span>
                  <span className="a-etiqueta block text-pretty">{BIBLIOTECA[r].nota}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </li>
  )
}
