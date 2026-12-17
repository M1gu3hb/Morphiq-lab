import type { Recipe } from './sound-lab/react-bits-sound'

// Los sonidos de React Bits · Sound Lab que trae Morphiq POS (copiados tal cual del registro en `sound-lab/`;
// licencia y versión en LICENCIA-SOUND-LAB.md). Se cargan sólo cuando hacen falta: casi todos pesan menos de
// 1 KB; Keycap, Thock y Chiclet traen sus muestras y pesan más. El nombre es el de la biblioteca; la nota, lo
// que se oye, para elegir en el panel sin tener que oírlos todos.

type Entrada = { nombre: string; nota: string; carga: () => Promise<{ default: Recipe }> }

export const BIBLIOTECA = {
  felt: { nombre: 'Felt', nota: 'Un toque apagado y acolchado.', carga: () => import('./sound-lab/felt') },
  pebble: { nombre: 'Pebble', nota: 'Un toque suave y redondo, para lo principal.', carga: () => import('./sound-lab/pebble') },
  puff: { nombre: 'Puff', nota: 'Un soplo sin tono, mínimo.', carga: () => import('./sound-lab/puff') },
  plush: { nombre: 'Plush', nota: 'Un toque mullido que rebota.', carga: () => import('./sound-lab/plush') },
  tink: { nombre: 'Tink', nota: 'Un golpecito metálico, diminuto.', carga: () => import('./sound-lab/tink') },
  boop: { nombre: 'Boop', nota: 'Un pop de goma, amable.', carga: () => import('./sound-lab/boop') },

  nib: { nombre: 'Nib', nota: 'Un tic diminuto y suave.', carga: () => import('./sound-lab/nib') },
  keycap: { nombre: 'Keycap', nota: 'Teclas de laptop de verdad, cada una distinta.', carga: () => import('./sound-lab/keycap') },
  thock: { nombre: 'Thock', nota: 'Teclas de verdad, más graves y redondas.', carga: () => import('./sound-lab/thock') },
  chiclet: { nombre: 'Chiclet', nota: 'Teclas ligeras, de perfil bajo.', carga: () => import('./sound-lab/chiclet') },

  notch: { nombre: 'Notch', nota: 'Un tope suave, como el de una perilla.', carga: () => import('./sound-lab/notch') },
  tab: { nombre: 'Tab', nota: 'Un chasquido corto y nítido.', carga: () => import('./sound-lab/tab') },
  glide: { nombre: 'Glide', nota: 'Un deslizamiento redondo.', carga: () => import('./sound-lab/glide') },
  level: { nombre: 'Level', nota: 'Un tope diminuto y afinado, para cada paso.', carga: () => import('./sound-lab/level') },
  pluck: { nombre: 'Pluck', nota: 'Una cuerda pulsada, suave.', carga: () => import('./sound-lab/pluck') },
  marble: { nombre: 'Marble', nota: 'Un clic liso, de vidrio.', carga: () => import('./sound-lab/marble') },
  advance: { nombre: 'Advance', nota: 'Un paso ligero hacia arriba.', carga: () => import('./sound-lab/advance') },
  retreat: { nombre: 'Retreat', nota: 'Un paso ligero hacia abajo.', carga: () => import('./sound-lab/retreat') },

  popover: { nombre: 'Popover', nota: 'Un levantón diminuto.', carga: () => import('./sound-lab/popover') },
  unfold: { nombre: 'Unfold', nota: 'Un aleteo que se abre.', carga: () => import('./sound-lab/unfold') },
  breeze: { nombre: 'Breeze', nota: 'Una subida suave, de aire.', carga: () => import('./sound-lab/breeze') },
  fold: { nombre: 'Fold', nota: 'El aleteo que se guarda.', carga: () => import('./sound-lab/fold') },
  flick: { nombre: 'Flick', nota: 'Un golpe de dedo, muy corto.', carga: () => import('./sound-lab/flick') },
  sweep: { nombre: 'Sweep', nota: 'Un respiro que baja.', carga: () => import('./sound-lab/sweep') },

  clasp: { nombre: 'Clasp', nota: 'Un clic suave en dos tiempos.', carga: () => import('./sound-lab/clasp') },
  unclasp: { nombre: 'Unclasp', nota: 'La suelta que le corresponde.', carga: () => import('./sound-lab/unclasp') },
  rocker: { nombre: 'Rocker', nota: 'Un clic firme de dos partes.', carga: () => import('./sound-lab/rocker') },
  check: { nombre: 'Check', nota: 'Un toc ligero de madera.', carga: () => import('./sound-lab/check') },

  bead: { nombre: 'Bead', nota: 'Un ping pequeño de vidrio.', carga: () => import('./sound-lab/bead') },
  dispatch: { nombre: 'Dispatch', nota: 'Un levantón rápido y aireado.', carga: () => import('./sound-lab/dispatch') },
  snap: { nombre: 'Snap', nota: 'Un jalón y un chasquido que encaja.', carga: () => import('./sound-lab/snap') },
  place: { nombre: 'Place', nota: 'Un aterrizaje suave.', carga: () => import('./sound-lab/place') },
  release: { nombre: 'Release', nota: 'Un clic que se abre al aire.', carga: () => import('./sound-lab/release') },
  rebound: { nombre: 'Rebound', nota: 'Un regreso con resorte.', carga: () => import('./sound-lab/rebound') },
  mark: { nombre: 'Mark', nota: 'Un tic pulsado por cada paso hecho.', carga: () => import('./sound-lab/mark') },
  leaf: { nombre: 'Leaf', nota: 'Una vuelta de papel.', carga: () => import('./sound-lab/leaf') },
  receipt: { nombre: 'Receipt', nota: 'Dos tics diminutos: entregado y leído.', carga: () => import('./sound-lab/receipt') },
  undo: { nombre: 'Undo', nota: 'Un rebobinado suave.', carga: () => import('./sound-lab/undo') },
  dew: { nombre: 'Dew', nota: 'Un pop líquido que sube al caer.', carga: () => import('./sound-lab/dew') },
  roll: { nombre: 'Roll', nota: 'Un giro rápido que arranca.', carga: () => import('./sound-lab/roll') },
  hold: { nombre: 'Hold', nota: 'Un giro suave que se detiene.', carga: () => import('./sound-lab/hold') },
  seal: { nombre: 'Seal', nota: 'Un clic asentado, de guardar y cerrar.', carga: () => import('./sound-lab/seal') },
  stack: { nombre: 'Stack', nota: 'Una cascada suave que se apila.', carga: () => import('./sound-lab/stack') },

  nudge: { nombre: 'Nudge', nota: 'Un doble toque que pide atención.', carga: () => import('./sound-lab/nudge') },
  hint: { nombre: 'Hint', nota: 'Un tono neutro y aireado.', carga: () => import('./sound-lab/hint') },
  callout: { nombre: 'Callout', nota: 'Un par claro que sube: te llaman.', carga: () => import('./sound-lab/callout') },
  signal: { nombre: 'Signal', nota: 'Un pulso claro que se repite: urge.', carga: () => import('./sound-lab/signal') },
  ping: { nombre: 'Ping', nota: 'Una campana clara con la cola tenue.', carga: () => import('./sound-lab/ping') },
  chime: { nombre: 'Chime', nota: 'Tres campanas suaves.', carga: () => import('./sound-lab/chime') },
  tine: { nombre: 'Tine', nota: 'Un par de kalimba, amable.', carga: () => import('./sound-lab/tine') },
  lantern: { nombre: 'Lantern', nota: 'Un par de madera, tranquilo.', carga: () => import('./sound-lab/lantern') },
  arrive: { nombre: 'Arrive', nota: 'Dos tonos de vibráfono: alguien llega.', carga: () => import('./sound-lab/arrive') },
  shrug: { nombre: 'Shrug', nota: 'Un par que baja: no del todo.', carga: () => import('./sound-lab/shrug') },
  shake: { nombre: 'Shake', nota: 'Un sacudón apagado: así no.', carga: () => import('./sound-lab/shake') },

  halo: { nombre: 'Halo', nota: 'Una confirmación cálida.', carga: () => import('./sound-lab/halo') },
  bloom: { nombre: 'Bloom', nota: 'Dos notas cálidas que suben.', carga: () => import('./sound-lab/bloom') },
  settle: { nombre: 'Settle', nota: 'Una sola nota cálida: listo.', carga: () => import('./sound-lab/settle') },
  coin: { nombre: 'Coin', nota: 'Una moneda brillante de dos notas.', carga: () => import('./sound-lab/coin') },
  glimmer: { nombre: 'Glimmer', nota: 'Un destello rápido.', carga: () => import('./sound-lab/glimmer') },

  daylight: { nombre: 'Daylight', nota: 'Una subida brillante.', carga: () => import('./sound-lab/daylight') },
  nightfall: { nombre: 'Nightfall', nota: 'Un asentarse suave.', carga: () => import('./sound-lab/nightfall') },
  dawn: { nombre: 'Dawn', nota: 'Un brillo que sube.', carga: () => import('./sound-lab/dawn') },
  dusk: { nombre: 'Dusk', nota: 'Un desvanecerse que baja.', carga: () => import('./sound-lab/dusk') },
} as const satisfies Record<string, Entrada>

export type Receta = keyof typeof BIBLIOTECA
export const esReceta = (v: unknown): v is Receta => typeof v === 'string' && Object.hasOwn(BIBLIOTECA, v)

const cargadas = new Map<Receta, Promise<Recipe>>()

/** La receta, cargada una sola vez. Si no carga (sin red un momento), el siguiente intento vuelve a pedirla. */
export function receta(r: Receta): Promise<Recipe> {
  const ya = cargadas.get(r)
  if (ya) return ya
  const nueva = BIBLIOTECA[r].carga().then((m) => m.default)
  cargadas.set(r, nueva)
  nueva.catch(() => {
    if (cargadas.get(r) === nueva) cargadas.delete(r)
  })
  return nueva
}
