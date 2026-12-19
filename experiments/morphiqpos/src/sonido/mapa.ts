import type { MomentoId } from '~/momentos'

import type { Tune } from './sound-lab/react-bits-sound'
import type { Receta } from './biblioteca'

// EL MAPA DE SONIDOS: qué suena en cada momento de `momentos.ts`. Un momento, un sonido de Sound Lab, afinado
// sólo con los perillas del propio motor (`Tune`: volumen, tono, variación). Nunca se inventa uno: si un
// momento no tiene un sonido que le quede, no suena (la lista de lo que calla está en NOTAS.md).
//
// Lo que más se toca va más quedito y con un poco de variación, para que cien toques no suenen a máquina; lo
// que pasa pocas veces por turno (un cobro, una comanda que entra, cerrar el turno) se queda como viene.
// `otros`: lo que se puede elegir en su lugar en el panel (Sonido → Momentos); el primero es el de fábrica.

export type SonidoDeMomento = {
  receta: Receta
  afinado?: Tune
  otros: readonly Receta[]
  /** Suena con el sonido del teclado elegido (tecla y borrar), no con uno propio. */
  delTeclado?: true
}

export const TECLADOS = ['nib', 'keycap', 'thock', 'chiclet'] as const satisfies readonly Receta[]
export type Teclado = (typeof TECLADOS)[number]
export const TECLADO_DE_FABRICA: Teclado = 'nib'

export const SONIDOS: Readonly<Record<MomentoId, SonidoDeMomento>> = {
  toque: { receta: 'felt', afinado: { variation: 0.12 }, otros: ['felt', 'pebble', 'puff', 'plush', 'tink'] },
  abrir: { receta: 'popover', afinado: { volume: -1 }, otros: ['popover', 'unfold', 'breeze'] },
  cerrar: { receta: 'fold', afinado: { volume: -4 }, otros: ['fold', 'flick', 'sweep', 'puff'] },
  opcion: { receta: 'notch', afinado: { variation: 0.1 }, otros: ['notch', 'tab', 'marble', 'pluck'] },
  pantalla: { receta: 'glide', afinado: { volume: -1 }, otros: ['glide', 'tab', 'advance', 'leaf'] },
  // El teclado suena con lo que se elija en «Teclado»; borrar, con la misma tecla, tres semitonos abajo.
  tecla: { receta: 'nib', afinado: { variation: 0.15 }, otros: TECLADOS, delTeclado: true },
  borrar: { receta: 'nib', afinado: { pitch: -3, variation: 0.1 }, otros: TECLADOS, delTeclado: true },
  encender: { receta: 'clasp', otros: ['clasp', 'rocker', 'check'] },
  apagar: { receta: 'unclasp', otros: ['unclasp', 'rocker', 'puff'] },
  cantidad: { receta: 'bead', afinado: { volume: -2, variation: 0.1 }, otros: ['bead', 'level', 'pluck', 'marble'] },
  paso: { receta: 'level', afinado: { variation: 0.08 }, otros: ['level', 'notch', 'tink'] },
  claro: { receta: 'daylight', afinado: { volume: -2 }, otros: ['daylight', 'dawn'] },
  oscuro: { receta: 'nightfall', afinado: { volume: -2 }, otros: ['nightfall', 'dusk'] },

  // La entrada: cada dígito es la tecla elegida (y sube de tono con cada uno, lo pide la pantalla); entrar es llegar.
  pin: { receta: 'nib', otros: TECLADOS, delTeclado: true },
  pinMal: { receta: 'shake', otros: ['shake', 'shrug', 'nudge'] },
  entrar: { receta: 'bloom', otros: ['bloom', 'arrive', 'halo', 'dawn'] },
  salir: { receta: 'dusk', afinado: { volume: -2 }, otros: ['dusk', 'nightfall', 'seal', 'fold'] },
  autorizado: { receta: 'clasp', otros: ['clasp', 'check', 'arrive'] },

  agregar: { receta: 'pebble', afinado: { variation: 0.1 }, otros: ['pebble', 'bead', 'pluck', 'plush'] },
  quitar: { receta: 'flick', otros: ['flick', 'fold', 'undo', 'sweep'] },
  enviar: { receta: 'dispatch', otros: ['dispatch', 'advance', 'breeze'] },
  // La vuelta: que llegó se dice quedito (pasa en cada envío); que está lista, con la lámpara del pase.
  llego: { receta: 'check', afinado: { volume: -3 }, otros: ['check', 'place', 'boop', 'tink'] },
  listaServir: { receta: 'lantern', otros: ['lantern', 'chime', 'tine', 'bloom'] },
  cancelado: { receta: 'retreat', otros: ['retreat', 'undo', 'fold'] },

  abrirMesa: { receta: 'plush', otros: ['plush', 'pebble', 'halo', 'arrive'] },
  unir: { receta: 'snap', otros: ['snap', 'clasp', 'place'] },
  separar: { receta: 'release', otros: ['release', 'unclasp', 'rebound'] },
  servida: { receta: 'place', otros: ['place', 'settle', 'plush'] },
  cuentaLlevada: { receta: 'leaf', otros: ['leaf', 'place', 'receipt'] },
  atendida: { receta: 'boop', otros: ['boop', 'check', 'settle'] },
  limpia: { receta: 'dew', otros: ['dew', 'settle', 'glimmer'] },
  fueraDeServicio: { receta: 'hold', otros: ['hold', 'dusk', 'unclasp'] },
  enServicio: { receta: 'roll', otros: ['roll', 'dawn', 'clasp'] },
  entraTurno: { receta: 'arrive', afinado: { volume: -2 }, otros: ['arrive', 'tine', 'chime'] },
  reserva: { receta: 'place', otros: ['place', 'leaf', 'plush'] },
  mudanza: { receta: 'glide', otros: ['glide', 'advance', 'release'] },

  comandaNueva: { receta: 'ping', otros: ['ping', 'chime', 'tine', 'lantern'] },
  empezar: { receta: 'place', otros: ['place', 'clasp', 'mark'] },
  tachar: { receta: 'mark', afinado: { variation: 0.1 }, otros: ['mark', 'check', 'notch', 'pluck'] },
  comandaLista: { receta: 'settle', otros: ['settle', 'check', 'bloom', 'ping'] },
  agotado: { receta: 'hold', otros: ['hold', 'nudge', 'unclasp'] },

  cobro: { receta: 'halo', otros: ['halo', 'bloom', 'settle', 'coin'] },
  ticket: { receta: 'leaf', otros: ['leaf', 'receipt', 'stack'] },
  enviado: { receta: 'receipt', otros: ['receipt', 'dispatch'] },
  descuento: { receta: 'mark', otros: ['mark', 'notch', 'leaf'] },

  turnoAbierto: { receta: 'dawn', otros: ['dawn', 'arrive', 'bloom'] },
  movimiento: { receta: 'coin', afinado: { volume: -2 }, otros: ['coin', 'place', 'stack'] },
  pasoCierre: { receta: 'mark', afinado: { volume: -2 }, otros: ['mark', 'check', 'notch'] },
  turnoCerrado: { receta: 'seal', otros: ['seal', 'settle', 'bloom', 'dusk'] },

  llamada: { receta: 'callout', afinado: { volume: -2 }, otros: ['callout', 'signal', 'nudge', 'chime'] },
  atencion: { receta: 'nudge', otros: ['nudge', 'hint', 'tine'] },
  deshacer: { receta: 'undo', otros: ['undo', 'retreat', 'rebound'] },
  error: { receta: 'shrug', otros: ['shrug', 'shake', 'nudge'] },
}

/** Los momentos cuyo sonido se puede cambiar en el panel (tecla y borrar siguen al teclado). */
export const cambiable = (id: MomentoId) => !SONIDOS[id].delTeclado

/** La receta y el afinado con que suena un momento, con lo que se eligió en el panel. */
export function sonidoDe(id: MomentoId, teclado: Teclado, cambios: Partial<Record<MomentoId, Receta>>): { receta: Receta; afinado: Tune } {
  const s = SONIDOS[id]
  const propio = cambios[id]
  const receta = s.delTeclado ? teclado : propio && s.otros.includes(propio) ? propio : s.receta
  // El afinado es de la receta de fábrica: con otra elegida suena tal cual (salvo la variación, que no cambia su carácter).
  const afinado = receta === s.receta || s.delTeclado ? (s.afinado ?? {}) : s.afinado?.variation ? { variation: s.afinado.variation } : {}
  return { receta, afinado }
}
