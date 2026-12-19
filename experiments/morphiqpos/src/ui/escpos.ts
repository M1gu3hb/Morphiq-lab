import { mxn, NEGOCIO } from '~/data/restaurante'

import type { DatosTicket } from './ticket'

// El ticket y el corte en bytes ESC/POS, para mandarlos por el puente de la app (.exe / .apk) a la térmica.
// Es texto, no una imagen: sale nítido, rápido y en cualquier rollo. El logo no va (es una imagen); el nombre del
// negocio sí.
//
// Arranque: ESC @ (borra modos), FS . (sale del modo chino de Sunmi y de las genéricas: sin esto los acentos salen como
// letras chinas), ESC R 0 (juego de EUA: que $ sea $) y ESC t n con la página de códigos del perfil de la app (CP850 si
// no trae: la que tienen todas, Epson, Xprinter, Sunmi y las genéricas de 58 mm). Al final, el avance y el corte del
// perfil (si no trae: GS V B 0, avanza hasta la cuchilla y corta parcial; sin cuchilla, sólo avanza).
//
// Las columnas dependen de la impresora, no sólo del rollo: 48 en una de 80 mm a 203 ppp, 42 en una TM-T88, 32 en una
// de 58 mm. Se toman del perfil de la app si las trae (`columnas`, o los `puntos` del cabezal ÷ 12) y si no, del ancho
// de papel del panel. Las filas de dos lados (nombre y monto) se arman con espacios, sin ESC a.

/** Los cortes que guarda el laboratorio de calibración en el perfil (los mismos nombres de la página de producción). */
export type Corte = 'completo' | 'parcial' | 'completo-con-avance' | 'parcial-con-avance' | 'ninguno'
/** Las páginas de códigos que guarda el perfil. */
export type PaginaDeCodigos = 'cp437' | 'cp850' | 'cp858' | 'windows1252' | 'iso88591'

export type OpcionesEscpos = {
  columnas: number
  /** Líneas en blanco antes de cortar. */
  avance?: number
  /** Cómo corta (GS V). `ninguno`: la impresora no tiene cuchilla (se avanza para cortar a mano). */
  corte?: Corte
  pagina?: PaginaDeCodigos
}

/** `GS V`: 0 y 1 cortan donde está el papel; 65 y 66 avanzan hasta la cuchilla y cortan. */
export const BYTES_DE_CORTE: Record<Exclude<Corte, 'ninguno'>, readonly number[]> = {
  completo: [0x1d, 0x56, 0x00],
  parcial: [0x1d, 0x56, 0x01],
  'completo-con-avance': [0x1d, 0x56, 0x41, 0x00],
  'parcial-con-avance': [0x1d, 0x56, 0x42, 0x00],
}
/** `ESC t n` de cada página (ISO 8859-1 no viene en las térmicas: va como Windows-1252, que la contiene). */
export const ESC_T: Record<PaginaDeCodigos, number> = { cp437: 0, cp850: 2, cp858: 19, windows1252: 16, iso88591: 16 }

const ESC = 0x1b
const GS = 0x1d
const FS = 0x1c

// CP850 (y CP858, que sólo cambia ı por €): lo que no es ASCII y puede salir en un ticket en español.
const CP850: Record<string, number> = {
  á: 0xa0, é: 0x82, í: 0xa1, ó: 0xa2, ú: 0xa3, ü: 0x81, ñ: 0xa4,
  Á: 0xb5, É: 0x90, Í: 0xd6, Ó: 0xe0, Ú: 0xe9, Ü: 0x9a, Ñ: 0xa5,
  '¿': 0xa8, '¡': 0xad, '°': 0xf8, ª: 0xa6, º: 0xa7, '·': 0xfa, '×': 0x9e,
  à: 0x85, è: 0x8a, ì: 0x8d, ò: 0x95, ù: 0x97, ç: 0x87, Ç: 0x80,
}
// CP437 tiene las minúsculas en el mismo lugar, pero de las mayúsculas acentuadas sólo É, Ñ, Ü y Ç (las demás van sin
// acento) y no tiene ×.
const CP437: Record<string, number> = {
  ...Object.fromEntries(Object.entries(CP850).filter(([k]) => !'ÁÍÓÚ×'.includes(k))),
  Á: 0x41, Í: 0x49, Ó: 0x4f, Ú: 0x55, '×': 0x78,
}
// Lo que no tiene lugar en ninguna página se cambia por lo más parecido (igual en todas: así el ancho no depende de
// la impresora).
const PARECIDOS: Record<string, string> = {
  '\u00a0': ' ', '\u202f': ' ', '\u2009': ' ', '\u2060': '', '\u200b': '',
  '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u2212': '-', '\u2026': '...', '€': 'EUR',
}

/** Un texto en bytes de la página `pagina` (una letra, un byte: el ancho se mide después de esto). */
export function codificar(texto: string, pagina: PaginaDeCodigos = 'cp850'): number[] {
  const out: number[] = []
  for (const ch of texto.normalize('NFC')) {
    const p = PARECIDOS[ch]
    if (p !== undefined) {
      for (const c of p) out.push(c.charCodeAt(0))
      continue
    }
    const c = ch.codePointAt(0) ?? 63
    if (c >= 0x20 && c < 0x7f) out.push(c)
    else if (pagina === 'windows1252' || pagina === 'iso88591') out.push(c >= 0xa0 && c <= 0xff ? c : 0x3f)
    else out.push((pagina === 'cp437' ? CP437 : CP850)[ch] ?? 0x3f)
  }
  return out
}

export const cp850 = (texto: string) => codificar(texto, 'cp850')

/** El ancho en columnas de un texto ya convertido (sin los caracteres que se borran). */
const ancho = (t: string) => cp850(t).length

/** Parte un texto en renglones de hasta `max` columnas, por palabras (las que no caben, a la fuerza). */
export function partir(texto: string, max: number): string[] {
  const renglones: string[] = []
  let actual = ''
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    let p = palabra
    while (ancho(p) > max) {
      if (actual) {
        renglones.push(actual)
        actual = ''
      }
      renglones.push(p.slice(0, max))
      p = p.slice(max)
    }
    const junto = actual ? `${actual} ${p}` : p
    if (ancho(junto) <= max) actual = junto
    else {
      renglones.push(actual)
      actual = p
    }
  }
  if (actual) renglones.push(actual)
  return renglones.length ? renglones : ['']
}

export type Renglon = { texto: string; centrado: boolean; negrita: boolean; alto: boolean }

/** Un papel en ESC/POS, renglón por renglón. También lo guarda en texto, para las impresoras con driver de Windows. */
export class Hoja {
  private b: number[] = []
  private renglones: Renglon[] = []
  private modo = { centrado: false, negrita: false, alto: false }
  constructor(readonly o: OpcionesEscpos) {
    this.b.push(ESC, 0x40, FS, 0x2e, ESC, 0x52, 0x00, ESC, 0x74, ESC_T[o.pagina ?? 'cp850'])
  }
  private crudo(...x: number[]) {
    this.b.push(...x)
    // Lo que cambia el modo, para la versión en HTML.
    for (let i = 0; i + 2 < x.length; i++) {
      if (x[i] === ESC && x[i + 1] === 0x61) this.modo.centrado = x[i + 2] === 0x01
      if (x[i] === ESC && x[i + 1] === 0x45) this.modo.negrita = x[i + 2] === 0x01
      if (x[i] === GS && x[i + 1] === 0x21) this.modo.alto = x[i + 2] !== 0x00
    }
    return this
  }
  private escribir(t: string) {
    this.b.push(...codificar(t, this.o.pagina), 0x0a)
    this.renglones.push({ texto: t, ...this.modo })
    return this
  }
  centrado(t: string, { negrita = false, alto = false } = {}) {
    this.crudo(ESC, 0x61, 0x01)
    if (negrita) this.crudo(ESC, 0x45, 0x01)
    if (alto) this.crudo(GS, 0x21, 0x01)
    for (const r of partir(t, this.o.columnas)) this.escribir(r)
    if (alto) this.crudo(GS, 0x21, 0x00)
    if (negrita) this.crudo(ESC, 0x45, 0x00)
    return this.crudo(ESC, 0x61, 0x00)
  }
  texto(t: string) {
    for (const r of partir(t, this.o.columnas)) this.escribir(r)
    return this
  }
  /** Nombre a la izquierda y monto a la derecha; si el nombre no cabe, sigue abajo con sangría. */
  fila(izq: string, der: string, { negrita = false, alto = false } = {}) {
    const cols = this.o.columnas
    const d = ancho(der)
    const partes = partir(izq, Math.max(4, cols - d - 1))
    if (negrita) this.crudo(ESC, 0x45, 0x01)
    if (alto) this.crudo(GS, 0x21, 0x01)
    partes.forEach((p, i) => {
      if (i === 0) this.escribir(p + ' '.repeat(Math.max(1, cols - ancho(p) - d)) + der)
      else for (const r of partir(p, cols - 2)) this.escribir(`  ${r}`)
    })
    if (alto) this.crudo(GS, 0x21, 0x00)
    if (negrita) this.crudo(ESC, 0x45, 0x00)
    return this
  }
  raya() {
    return this.escribir('-'.repeat(this.o.columnas))
  }
  blanco(n = 1) {
    return this.crudo(ESC, 0x64, n)
  }
  /** Los renglones tal como salen (para dibujar el papel en una imagen: site/compartir.ts). */
  lineas(): readonly Renglon[] {
    return this.renglones
  }
  /** El mismo papel en HTML de ancho `anchoMm` (impresoras con driver de Windows: el puente sólo les manda HTML). */
  html(anchoMm: number): string {
    const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const filas = this.renglones
      // El alto doble (GS ! 1) sólo estira hacia abajo: la letra conserva su ancho y el renglón ocupa dos.
      .map((r) => `<p style="margin:0;white-space:pre;${r.centrado ? 'text-align:center;' : ''}${r.negrita ? 'font-weight:700;' : ''}${r.alto ? 'transform:scaleY(2);transform-origin:0 0;margin-bottom:1.25em;' : ''}">${esc(r.texto) || '&nbsp;'}</p>`)
      .join('')
    // El tamaño de letra hace que caban justo `columnas` caracteres de monoespaciada (0.6 em de ancho) en el rollo.
    const letra = (anchoMm * 0.92) / (this.o.columnas * 0.6)
    return `<!doctype html><html><head><meta charset="utf-8"><style>@page{margin:0;size:${anchoMm}mm auto}body{margin:0;padding:2mm 0;width:${anchoMm}mm;font:${letra.toFixed(2)}mm/1.25 ui-monospace,Consolas,monospace;color:#000}</style></head><body>${filas}</body></html>`
  }
  /** Termina: avanza y corta como dice el perfil (o sólo avanza, si no hay cuchilla). */
  bytes(): Uint8Array {
    const fin = [...this.b]
    const corte = this.o.corte ?? 'parcial-con-avance'
    if (corte === 'ninguno') fin.push(ESC, 0x64, Math.max(4, this.o.avance ?? 4))
    else {
      if (this.o.avance) fin.push(ESC, 0x64, this.o.avance)
      fin.push(...BYTES_DE_CORTE[corte])
    }
    return new Uint8Array(fin)
  }
}

/** Los bytes en base64, a trozos (un `apply` con todo el ticket revienta la pila en algunos teléfonos). */
export function aBase64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

const pesos = (n: number) => mxn(n).replace(/\s/g, '')

/** El ticket de un cobro: lo mismo que el papel de la pantalla (ui/ticket.tsx), en texto. */
export function hojaDeTicket(t: DatosTicket, o: OpcionesEscpos, { copia = false } = {}): Hoja {
  const h = new Hoja(o)
  h.centrado(NEGOCIO.nombre, { negrita: true, alto: true })
  h.centrado(`Sucursal ${NEGOCIO.sucursal}`)
  h.centrado(`Mesa ${t.mesa} · ${t.mesero} · ${t.fecha}`)
  if (t.cliente) h.centrado(`A nombre de ${t.cliente}`)
  if (copia) h.centrado('COPIA', { negrita: true })
  h.raya()
  for (const l of t.lineas) h.fila(`${l.cant} ${l.nombre}`, pesos(l.total))
  h.raya()
  if (t.descuento) h.fila(`Descuento ${t.descuento.nombre}`, `-${pesos(t.descuento.monto)}`)
  h.fila('Subtotal', pesos(t.subtotal))
  h.fila('IVA 16 %', pesos(t.iva))
  h.fila(`Propina ${Math.round(t.propinaPct * 100)} %`, pesos(t.propina))
  h.fila('TOTAL', pesos(t.total), { negrita: true, alto: true })
  if (t.cambio) h.fila('Cambio', pesos(t.cambio))
  h.blanco()
  h.centrado(`${t.metodo} · Folio ${t.folio}`)
  h.centrado('Gracias por su visita')
  return h
}

/** El papel de un ticket para `trabajoNuevo`: el original y la copia que la app guarda para reimprimir sin internet. */
export const papelesDeTicket = (t: DatosTicket) => ({
  papel: (o: OpcionesEscpos) => hojaDeTicket(t, o),
  copia: { titulo: `Ticket ${t.folio}`, papel: (o: OpcionesEscpos) => hojaDeTicket(t, o, { copia: true }) },
})

export type DatosCorte = {
  caja: string
  cajera: string
  desde: string
  hasta: string
  tickets: number
  contado: number
  diferencia: number
  deposito: number
  fondo: number
  venta: number
  folio: string
}

/** El corte de caja: lo mismo que su papel en pantalla (routes/corte.tsx). */
export function hojaDeCorte(c: DatosCorte, o: OpcionesEscpos): Hoja {
  const h = new Hoja(o)
  h.centrado(NEGOCIO.nombre, { negrita: true, alto: true })
  h.centrado(`Sucursal ${NEGOCIO.sucursal}`)
  h.centrado(`Corte de caja · ${c.caja} · ${c.cajera}`)
  h.centrado(`Turno de ${c.desde} a ${c.hasta} · ${c.tickets} tickets`)
  h.raya()
  h.fila('Efectivo contado', pesos(c.contado))
  h.fila('Diferencia', c.diferencia === 0 ? 'Cuadra' : `${c.diferencia > 0 ? '+' : '-'}${pesos(Math.abs(c.diferencia))}`)
  h.fila('Al banco', pesos(c.deposito))
  h.fila('Fondo de mañana', pesos(c.fondo))
  h.fila('VENTA', pesos(c.venta), { negrita: true, alto: true })
  h.raya()
  h.centrado(`Entrega ${c.cajera} · recibe quien abre mañana`)
  h.centrado(`Folio ${c.folio}`)
  return h
}

/** Una regla para elegir las columnas: 0123456789 hasta el ancho (y la página de prueba con acentos). */
export function hojaDePrueba(o: OpcionesEscpos): Hoja {
  const h = new Hoja(o)
  h.centrado('Prueba de Morphiq POS', { negrita: true })
  h.texto('0123456789'.repeat(Math.ceil(o.columnas / 10)).slice(0, o.columnas))
  h.texto(`${o.columnas} columnas. Si la regla de arriba se parte en dos renglones, son menos.`)
  h.texto('Acentos: áéíóú ÁÉÍÓÚ ñÑ üÜ ¿¡ $1,234.50')
  return h
}
