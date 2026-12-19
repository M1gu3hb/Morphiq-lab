import { mxn, NEGOCIO } from '~/data/restaurante'
import { hojaDeTicket, type Hoja } from '~/ui/escpos'
import type { DatosTicket } from '~/ui/ticket'

// Compartir el ticket con la hoja de compartir del sistema (`navigator.share`): WhatsApp, mensajes, correo… Donde se
// pueden compartir archivos va el ticket como imagen (el mismo papel que sale de la térmica, dibujado en un PNG) con un
// texto corto; donde sólo texto, el texto con las líneas. Lo elige la persona en su teléfono: aquí no hay números.

export type Compartido = 'compartido' | 'cancelado' | 'no'

/** El ticket en un mensaje: corto, sin columnas (en un chat no hay letra de ancho fijo). */
export function textoDeTicket(t: DatosTicket): string {
  const lineas = t.lineas.map((l) => `${l.cant} × ${l.nombre}: ${mxn(l.total)}`)
  return [
    `${NEGOCIO.nombre.replace(/\u00a0/g, ' ')} · ${NEGOCIO.sucursal}`,
    `Ticket ${t.folio} · Mesa ${t.mesa}`,
    '',
    ...lineas,
    '',
    ...(t.descuento ? [`Descuento ${t.descuento.nombre}: −${mxn(t.descuento.monto)}`] : []),
    `Subtotal: ${mxn(t.subtotal)}`,
    `IVA 16 %: ${mxn(t.iva)}`,
    `Propina: ${mxn(t.propina)}`,
    `Total: ${mxn(t.total)}`,
    '',
    'Gracias por su visita',
  ].join('\n')
}

const ANCHO = 600
const MARGEN = 36
const ESCALA = 2

/** El papel dibujado: fondo de papel, tinta negra y letra de ancho fijo, con el borde de abajo cortado en dientes. */
export async function imagenDeHoja(hoja: Hoja): Promise<Blob | null> {
  const cols = hoja.o.columnas
  const letra = (ANCHO - MARGEN * 2) / (cols * 0.6)
  const alto = letra * 1.38
  // El alto doble de la térmica (GS ! 1) estira la letra hacia arriba sin hacerla más ancha: el renglón cabe igual.
  const ESTIRA = 1.8
  const lineas = hoja.lineas()
  const altoTotal = Math.ceil(MARGEN * 2 + lineas.reduce((h, r) => h + (r.alto ? alto * ESTIRA : alto), 0) + 14)
  const lienzo = document.createElement('canvas')
  lienzo.width = ANCHO * ESCALA
  lienzo.height = altoTotal * ESCALA
  const ctx = lienzo.getContext('2d')
  if (!ctx) return null
  try {
    await Promise.all([document.fonts.load(`400 ${letra}px "JetBrains Mono"`), document.fonts.load(`700 ${letra}px "JetBrains Mono"`)])
  } catch {}
  ctx.scale(ESCALA, ESCALA)
  // El papel, con dientes abajo (como sale de la cuchilla dentada de una térmica).
  ctx.fillStyle = '#fbfaf6'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(ANCHO, 0)
  const diente = 12
  for (let x = ANCHO; x > 0; x -= diente) {
    ctx.lineTo(x - diente / 2, altoTotal)
    ctx.lineTo(x - diente, altoTotal - 8)
  }
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#16140f'
  ctx.textBaseline = 'alphabetic'
  let y = MARGEN
  for (const r of lineas) {
    const h = r.alto ? alto * ESTIRA : alto
    ctx.font = `${r.negrita ? 700 : 400} ${letra}px "JetBrains Mono", ui-monospace, monospace`
    y += h
    const ancho = ctx.measureText(r.texto).width
    ctx.save()
    ctx.translate(r.centrado ? (ANCHO - ancho) / 2 : MARGEN, y - alto * 0.26)
    if (r.alto) ctx.scale(1, ESTIRA)
    ctx.fillText(r.texto, 0, 0)
    ctx.restore()
  }
  return new Promise((listo) => lienzo.toBlob(listo, 'image/png'))
}

/**
 * Lo que se comparte de un ticket: la imagen (donde se pueden compartir archivos) y el texto. Se prepara antes del
 * toque, al aparecer el botón: la hoja de compartir sólo se abre dentro del toque, y Safari no espera a que se dibuje.
 */
export async function ticketParaCompartir(t: DatosTicket): Promise<ShareData> {
  const titulo = `Ticket ${t.folio}`
  const soloTexto: ShareData = { title: titulo, text: textoDeTicket(t) }
  try {
    const imagen = await imagenDeHoja(hojaDeTicket(t, { columnas: 32 }))
    if (!imagen) return soloTexto
    const archivo = new File([imagen], `ticket-${t.folio}.png`, { type: 'image/png' })
    // Con la imagen va sólo el saludo: las líneas ya se ven en el papel.
    return navigator.canShare?.({ files: [archivo] }) ? { title: titulo, text: `${titulo} · Mesa ${t.mesa} · ${mxn(t.total)}`, files: [archivo] } : soloTexto
  } catch {
    return soloTexto
  }
}

/** Abre la hoja de compartir (dentro de un toque). `no`: este aparato no comparte o no se pudo. */
export async function compartir(datos: ShareData): Promise<Compartido> {
  if (typeof navigator.share !== 'function') return 'no'
  try {
    await navigator.share(datos)
    return 'compartido'
  } catch (e) {
    return e && typeof e === 'object' && 'name' in e && (e as { name: string }).name === 'AbortError' ? 'cancelado' : 'no'
  }
}

export const sePuedeCompartir = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'
