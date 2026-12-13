// Aura · TODOS los tokens de diseño viven aquí: paletas, radios, desenfoques, sombras, resortes y
// niveles de movimiento. De este archivo salen las variables CSS (`tokensCss`, que app.tsx inyecta
// antes de pintar) y los números que usa el código (la malla del fondo, los resortes de los gestos).
// Para iterar el estilo se toca este archivo y nada más.

export type Tema = 'light' | 'dark'
export type Movimiento = 'calma' | 'normal' | 'viva'
export type PaletaId = 'lima' | 'electrico' | 'cielo' | 'brasa' | 'uva' | 'humo'

export type Paleta = {
  /**
   * Las cinco manchas de la malla: arriba-izquierda (la zona de luz, donde van los títulos),
   * arriba-derecha, abajo-derecha, abajo-izquierda y la que pasea por el centro.
   */
  malla: readonly [string, string, string, string, string]
  /** El papel: lo que se ve antes de que el gradiente llegue. */
  papel: string
  /** El acento de la pantalla y la tinta que se lee sobre él. */
  acento: string
  acentoTinta: string
  /** El color de las sombras largas (terna «r g b»): teñido, nunca negro puro. */
  sombra: string
}

// ─── Paletas ────────────────────────────────────────────────────────────────
// Claro: la primera mancha siempre es casi blanca (por ahí «entra la luz» y ahí viven los títulos).
// Oscuro cálido: carbón tibio con el matiz de la paleta como brasa de fondo; el acento es naranja en todas.

const NARANJA = '#ff8f45'

export const PALETAS: Record<PaletaId, { nombre: string; lema: string } & Record<Tema, Paleta>> = {
  lima: {
    nombre: 'Lima',
    lema: 'lima, blanco y lila',
    light: { malla: ['#fbffec', '#d4f55f', '#c7b4ff', '#ffd3ee', '#eeffb8'], papel: '#f6f7f1', acento: '#cdf24b', acentoTinta: '#1a1f08', sombra: '58 52 96' },
    dark: { malla: ['#17120e', '#46521a', '#32275c', '#5e2c12', '#262c10'], papel: '#15110e', acento: NARANJA, acentoTinta: '#221005', sombra: '0 0 0' },
  },
  electrico: {
    nombre: 'Eléctrico',
    lema: 'azul eléctrico y cielo',
    light: { malla: ['#f4f8ff', '#3f6dff', '#7fd0ff', '#dde8ff', '#6b98ff'], papel: '#f3f5fa', acento: '#2f5bff', acentoTinta: '#ffffff', sombra: '30 48 120' },
    dark: { malla: ['#14110f', '#1a2f72', '#103e58', '#532610', '#1c2646'], papel: '#131110', acento: NARANJA, acentoTinta: '#221005', sombra: '0 0 0' },
  },
  cielo: {
    nombre: 'Cielo',
    lema: 'cielo pastel y crema',
    light: { malla: ['#f9fbff', '#bcdfff', '#ffe8c2', '#ffd6be', '#e3f1ff'], papel: '#f6f6f3', acento: '#ffc48d', acentoTinta: '#2b1806', sombra: '70 70 100' },
    dark: { malla: ['#16120f', '#223a58', '#5e3d1c', '#6e311a', '#2c261d'], papel: '#15120f', acento: NARANJA, acentoTinta: '#221005', sombra: '0 0 0' },
  },
  brasa: {
    nombre: 'Brasa',
    lema: 'naranja, magenta y rosa',
    light: { malla: ['#fff4ea', '#ff9b3f', '#ff4d92', '#ffc3dc', '#ff7b5e'], papel: '#f8f4f1', acento: '#ff5a2e', acentoTinta: '#ffffff', sombra: '120 40 60' },
    dark: { malla: ['#190f0b', '#8e3d0e', '#7c1942', '#3c1510', '#c4520f'], papel: '#170f0c', acento: NARANJA, acentoTinta: '#221005', sombra: '0 0 0' },
  },
  uva: {
    nombre: 'Uva',
    lema: 'morado y magenta',
    light: { malla: ['#f9f2ff', '#8b4fff', '#e052d9', '#ffbbe2', '#b190ff'], papel: '#f6f3f8', acento: '#7a3cf0', acentoTinta: '#ffffff', sombra: '80 40 130' },
    dark: { malla: ['#15100f', '#3d2180', '#6e1c62', '#5c2810', '#2c1a44'], papel: '#141010', acento: NARANJA, acentoTinta: '#221005', sombra: '0 0 0' },
  },
  humo: {
    nombre: 'Humo',
    lema: 'ahumado con brasa',
    light: { malla: ['#fcf7f1', '#ffb56d', '#f26d3c', '#f4e4d4', '#ffd8a6'], papel: '#f7f4f0', acento: '#f0642f', acentoTinta: '#ffffff', sombra: '110 60 30' },
    dark: { malla: ['#14100d', '#60300e', '#2c1e15', '#8e420f', '#3c2617'], papel: '#130f0d', acento: NARANJA, acentoTinta: '#221005', sombra: '0 0 0' },
  },
}

export const PALETA_IDS = Object.keys(PALETAS) as PaletaId[]

// ─── Tema: tinta, cristal y estados ─────────────────────────────────────────

export const TEMAS: Record<Tema, Record<string, string>> = {
  light: {
    tinta: '#15161c',
    'tinta-suave': '#525666',
    'tinta-tenue': '#6c7080',
    // Cristal lechoso: relleno translúcido, filo interior claro y brillo arriba (la luz viene de arriba).
    cristal: 'rgb(255 255 255 / 0.6)',
    'cristal-fuerte': 'rgb(255 255 255 / 0.82)',
    'cristal-hundido': 'rgb(20 22 40 / 0.055)',
    filo: 'rgb(255 255 255 / 0.78)',
    brillo: 'rgb(255 255 255 / 0.95)',
    raya: 'rgb(20 22 40 / 0.09)',
    // La superficie opaca (lo que no deja ver el gradiente) y la tinta que se lee sobre ella.
    solido: '#ffffff',
    'solido-tinta': '#15161c',
    anillo: '#2f5bff',
    bien: '#0b8a5f',
    'bien-fondo': 'rgb(16 160 110 / 0.14)',
    alerta: '#b4540a',
    'alerta-fondo': 'rgb(240 140 30 / 0.18)',
    mal: '#c62a45',
    'mal-fondo': 'rgb(224 54 80 / 0.13)',
    grano: '0.05',
  },
  dark: {
    tinta: '#f8f0e8',
    'tinta-suave': '#c2b3a7',
    'tinta-tenue': '#a39589',
    // Cristal ahumado.
    cristal: 'rgb(46 36 30 / 0.56)',
    'cristal-fuerte': 'rgb(40 31 26 / 0.84)',
    'cristal-hundido': 'rgb(0 0 0 / 0.26)',
    filo: 'rgb(255 232 214 / 0.13)',
    brillo: 'rgb(255 236 220 / 0.24)',
    raya: 'rgb(255 232 214 / 0.11)',
    solido: '#2b221d',
    'solido-tinta': '#f8f0e8',
    anillo: '#ffb27a',
    bien: '#5fd9a4',
    'bien-fondo': 'rgb(70 210 150 / 0.16)',
    alerta: '#ffb65c',
    'alerta-fondo': 'rgb(255 170 70 / 0.16)',
    mal: '#ff7d8a',
    'mal-fondo': 'rgb(255 100 120 / 0.16)',
    grano: '0.07',
  },
}

// ─── Forma y material ───────────────────────────────────────────────────────

/** Un solo sistema de radios: tarjetas 32, fichas 24, controles 16 y cápsulas completas. */
export const RADIOS = { tarjeta: 32, ficha: 24, control: 16, chico: 10, pildora: 999 } as const

/**
 * Desenfoques, en px. Sólo desenfoca lo que flota SOBRE contenido (la barra, la hoja de ajustes).
 * Las tarjetas no: detrás sólo tienen gradiente (ver app.css, «Cristal lechoso»).
 */
export const DESENFOQUES = { flotante: 30 } as const

/** Saturación de lo que se ve a través del cristal. */
export const SATURACION = 1.35

/** Sombras apiladas, largas y difusas. `S` se sustituye por el color de sombra de la paleta. */
export const SOMBRAS = {
  tarjeta: '0 1px 1px rgb(S / 0.03), 0 3px 6px -1px rgb(S / 0.04), 0 14px 28px -8px rgb(S / 0.07), 0 44px 72px -24px rgb(S / 0.13)',
  flotante: '0 2px 4px rgb(S / 0.05), 0 12px 24px -6px rgb(S / 0.1), 0 32px 64px -16px rgb(S / 0.16), 0 80px 120px -32px rgb(S / 0.22)',
  control: '0 1px 1px rgb(S / 0.06), 0 2px 4px rgb(S / 0.06), 0 8px 16px -6px rgb(S / 0.12)',
  hundido: 'inset 0 2px 5px rgb(S / 0.2), inset 0 1px 1px rgb(S / 0.14)',
} as const

// ─── Resortes ───────────────────────────────────────────────────────────────
// Física real (rigidez, amortiguación, masa). De cada uno sale una curva CSS `linear()` con su
// duración (transiciones y entradas, fuera del hilo principal) y los mismos números mueven los gestos.

export type Resorte = { rigidez: number; amortiguacion: number; masa: number }

export const RESORTES = {
  /** Entradas y tarjetas: rebote suave. */
  suave: { rigidez: 170, amortiguacion: 19, masa: 1 },
  /** Controles: corto y con vida. */
  vivo: { rigidez: 380, amortiguacion: 24, masa: 1 },
  /** Sin rebote: lo que debe llegar y quedarse. */
  firme: { rigidez: 300, amortiguacion: 34, masa: 1 },
  /** Lento y amplio: la tarjeta que se despega y flota. */
  flotar: { rigidez: 90, amortiguacion: 14, masa: 1 },
} as const satisfies Record<string, Resorte>

export type ResorteId = keyof typeof RESORTES

/** Posición de un resorte soltado desde 0 hacia 1, en el segundo `t`. */
export function resorteEn({ rigidez, amortiguacion, masa }: Resorte, t: number) {
  const w0 = Math.sqrt(rigidez / masa)
  const z = amortiguacion / (2 * Math.sqrt(rigidez * masa))
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z)
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t))
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t)
}

/** Segundos que tarda en asentarse (la envolvente baja de una milésima). */
export function resorteDura({ rigidez, amortiguacion, masa }: Resorte) {
  const w0 = Math.sqrt(rigidez / masa)
  const z = Math.min(1, amortiguacion / (2 * Math.sqrt(rigidez * masa)))
  return Math.min(2.4, Math.log(1000) / (z * w0))
}

/** La curva CSS del resorte y su duración en ms. */
export function resorteCss(r: Resorte, puntos = 36) {
  const dura = resorteDura(r)
  const paradas: string[] = []
  for (let i = 0; i <= puntos; i++) paradas.push(i === puntos ? '1' : resorteEn(r, (i / puntos) * dura).toFixed(4))
  return { curva: `linear(${paradas.join(', ')})`, ms: Math.round(dura * 1000) }
}

// ─── Movimiento ─────────────────────────────────────────────────────────────

export const MOVIMIENTOS: Record<Movimiento, { nombre: string; distancia: number; escala: number; desenfoque: number; escalon: number; respira: number; flota: number }> = {
  /** Sólo fundidos: nada se desplaza, el gradiente se queda quieto. Es lo que pide `prefers-reduced-motion`. */
  calma: { nombre: 'Calma', distancia: 0, escala: 1, desenfoque: 0, escalon: 0, respira: 0, flota: 0 },
  normal: { nombre: 'Normal', distancia: 18, escala: 0.94, desenfoque: 12, escalon: 55, respira: 1, flota: 1 },
  viva: { nombre: 'Viva', distancia: 30, escala: 0.9, desenfoque: 16, escalon: 75, respira: 1.7, flota: 1.5 },
}

/** Tiempos de la coreografía, en ms. */
export const TIEMPOS = {
  /** El gradiente sube desde el papel en la primera carga. */
  revelar: 1500,
  /** Las tarjetas empiezan a entrar cuando el gradiente va a esta fracción de su subida. */
  revelarTarjetas: 520,
  /** El gradiente se funde hacia la paleta de la pantalla siguiente. */
  fundir: 1100,
  /** Las tarjetas de la pantalla que se va. */
  salida: 200,
  /** Las cifras empiezan a contar después de que su tarjeta aterriza. */
  conteo: 260,
  /** El vidrio del kit se enciende cuando la pantalla ya se armó (sus tarjetas tardan más o menos esto). */
  vidrio: 900,
} as const

/** El fondo de malla: resolución (1 de cada `escala` px), cuadros por segundo y velocidad de la respiración. */
export const FONDO = { escala: 6, fps: 30, velocidad: 0.35, lentoBajo: 50 } as const

// ─── Variables CSS ──────────────────────────────────────────────────────────

const bloque = (selector: string, vars: Record<string, string | number>) =>
  `${selector}{${Object.entries(vars)
    .map(([k, v]) => `--a-${k}:${v}`)
    .join(';')}}`

/** Todo lo de arriba como variables `--a-*`. Lo inyecta app.tsx en un <style> antes de montar React. */
export function tokensCss() {
  const css: string[] = []
  const raiz: Record<string, string | number> = { 'sat-cristal': SATURACION }
  for (const [k, v] of Object.entries(RADIOS)) raiz[`r-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(DESENFOQUES)) raiz[`blur-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(SOMBRAS)) raiz[`sombra-${k}`] = v.replaceAll('S', 'var(--a-sombra)')
  for (const [k, r] of Object.entries(RESORTES)) {
    const { curva, ms } = resorteCss(r)
    raiz[`resorte-${k}`] = curva
    raiz[`resorte-${k}-ms`] = `${ms}ms`
  }
  for (const [k, v] of Object.entries(TIEMPOS)) raiz[`t-${k}`] = `${v}ms`
  css.push(bloque(':root', raiz))
  for (const tema of ['light', 'dark'] as const) {
    css.push(bloque(`[data-theme=${tema}]`, TEMAS[tema]))
    for (const id of PALETA_IDS) {
      const p = PALETAS[id][tema]
      css.push(bloque(`[data-theme=${tema}][data-paleta=${id}]`, { papel: p.papel, acento: p.acento, 'acento-tinta': p.acentoTinta, sombra: p.sombra }))
    }
  }
  for (const [id, m] of Object.entries(MOVIMIENTOS))
    css.push(
      bloque(`[data-movimiento=${id}]`, {
        'mov-dist': `${m.distancia}px`,
        'mov-escala': m.escala,
        'mov-blur': `${m.desenfoque}px`,
        'mov-escalon': `${m.escalon}ms`,
        'mov-flota': m.flota,
      }),
    )
  return css.join('\n')
}
