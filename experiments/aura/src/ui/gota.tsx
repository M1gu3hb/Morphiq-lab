import { animacionActiva } from '~/site/prefs'

import { retrasarEntradas } from './estirar'

// «Gota líquida»: al agregar un platillo, una gota se despega del control que se tocó, viaja en arco hasta la
// comanda (o hasta la píldora «Ver comanda» en el teléfono), se estira con la velocidad y deja una estela de
// gotitas que se funden con ella. Al llegar, el destino la absorbe: un abultamiento líquido y un aro.
//
// Una sola capa fija por gota, del tamaño del recorrido (no de la pantalla), sin eventos, decorativa y fuera
// del snapshot del vidrio líquido (`data-glass-skip`). El efecto «gotoso» es un filtro SVG (desenfoque + umbral
// del alfa) sobre círculos que sólo se mueven con transform (WAAPI). Máximo 3 a la vez: las demás no se dibujan.

const NS = 'http://www.w3.org/2000/svg'
const MAX = 3
/** Cuánto dura el remate (abultamiento y aro) después de que la gota llega, en ms. */
const COLA = 380

let vivas = 0
let serie = 0

export type Absorbe = { el: Element; escala: number; origen?: string }
export type Destino = {
  x: number
  y: number
  absorbe?: Absorbe[]
  /** Se llama poco antes de que la gota llegue (por ejemplo, para mostrar la línea que la recibe). */
  alLlegar?: () => void
}

export type PedirGota = {
  /** El control que se tocó: de ahí sale la gota. */
  origen: Element | null | undefined
  /** Id de la categoría (da el color); sin él, el acento de la paleta. */
  categoria?: string
  /** Adónde llega, en coordenadas de la ventana. Se pide antes y otra vez cuando la línea ya está pintada. */
  destino: () => Destino | null
  /** ms que se espera antes de que salga (la hoja de opciones tarda en cerrarse). */
  espera?: number
  /** Lo que de verdad agrega el platillo: ocurre siempre, con o sin gota. */
  alAgregar: () => void
}

const suave = (u: number) => u * u * (3 - 2 * u)
const salida = (u: number) => 1 - (1 - u) ** 3
const tope = (u: number) => Math.min(1, Math.max(0, u))

/**
 * Agrega y, si la animación está activa (y no hay ya 3 gotas en el aire), suelta la gota.
 * Con la gota apagada, en «calma», con la pestaña oculta o con 3 en vuelo: sólo agrega, como siempre.
 */
export function soltarGota(p: PedirGota) {
  const o = p.origen?.getBoundingClientRect()
  const d0 = p.destino()
  if (!animacionActiva('gota') || vivas >= MAX || !o || o.width === 0 || !d0) return p.alAgregar()
  const de = { x: o.left + o.width / 2, y: o.top + o.height / 2 }
  const dist = Math.hypot(d0.x - de.x, d0.y - de.y)
  const vuelo = Math.round(Math.min(720, Math.max(560, 520 + dist * 0.2)))
  const espera = p.espera ?? 0
  vivas++
  // Las líneas que entran con este «agregar» esperan a que la gota caiga.
  retrasarEntradas(espera + vuelo)
  p.alAgregar()
  const lanzar = () => {
    try {
      dibujar(de, p.destino() ?? d0, vuelo, p.categoria)
    } catch {
      vivas--
    }
  }
  // Un cuadro después, con la línea ya pintada, se afina el destino.
  window.setTimeout(() => requestAnimationFrame(lanzar), espera)
}

type Pt = { x: number; y: number }

function dibujar(a: Pt, b: Destino, vuelo: number, categoria?: string) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy) || 1
  const ux = dx / dist
  const uy = dy / dist
  // El arco se abomba hacia arriba.
  let nx = uy
  let ny = -ux
  if (ny > 0 || (ny === 0 && nx < 0)) {
    nx = -nx
    ny = -ny
  }
  const arco = Math.min(190, Math.max(36, dist * 0.3))
  const c = { x: (a.x + b.x) / 2 + nx * arco * 2, y: (a.y + b.y) / 2 + ny * arco * 2 }
  const en = (s: number): Pt & { tx: number; ty: number } => {
    const k = 1 - s
    return {
      x: k * k * a.x + 2 * k * s * c.x + s * s * b.x,
      y: k * k * a.y + 2 * k * s * c.y + s * s * b.y,
      tx: 2 * k * (c.x - a.x) + 2 * s * (b.x - c.x),
      ty: 2 * k * (c.y - a.y) + 2 * s * (b.y - c.y),
    }
  }

  const T = vuelo + COLA
  const f = vuelo / T
  const N = 30
  // La estela: tamaño, cuánto sale después de la cabeza y cuánto se abre de lado (px).
  const estela = [
    { r: 9, atraso: 0.07, ondula: 11 },
    { r: 7, atraso: 0.13, ondula: -15 },
    { r: 5, atraso: 0.2, ondula: 9 },
  ]

  const cabeza: Keyframe[] = []
  const brillo: Keyframe[] = []
  const rastros: Keyframe[][] = estela.map(() => [])
  const base: Keyframe[] = []
  let angulo = 0
  const xs: number[] = []
  const ys: number[] = []
  for (let i = 0; i <= N; i++) {
    const u = i / N
    const offset = u * f
    const s = suave(u)
    const p = en(s)
    // Velocidad relativa (0–1): estira la gota a lo largo del movimiento y la afina.
    const ve = (6 * u * (1 - u)) / 1.5
    const k = 1 + 0.7 * ve
    const crece = u < 0.18 ? 0.35 + 0.65 * salida(u / 0.18) : 1
    const traga = u > 0.9 ? 1 - 0.65 * suave((u - 0.9) / 0.1) : 1
    const sc = crece * traga
    let ang = (Math.atan2(p.ty, p.tx) * 180) / Math.PI
    if (i > 0) while (ang - angulo > 180) ang -= 360
    if (i > 0) while (ang - angulo < -180) ang += 360
    angulo = ang
    cabeza.push({ offset, transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${ang.toFixed(1)}deg) scale(${(k * sc).toFixed(3)}, ${(sc / Math.sqrt(k)).toFixed(3)})` })
    brillo.push({ offset, transform: `translate(${(p.x - 4.5 * sc).toFixed(1)}px, ${(p.y - 4.8 * sc).toFixed(1)}px) scale(${sc.toFixed(3)})` })
    xs.push(p.x)
    ys.push(p.y)
    // La gota que se queda en el control y se estira como un cuello antes de soltarse.
    const q = tope(u / 0.34)
    base.push({ offset, transform: `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) scale(${Math.max(0, 1.1 * (1 - salida(q))).toFixed(3)})` })
    estela.forEach((e, j) => {
      const v = tope((u - e.atraso) / (1 - e.atraso))
      const q2 = en(suave(v))
      const lado = Math.sin(Math.PI * v) * e.ondula
      const vida = v <= 0 ? 0 : (v < 0.2 ? salida(v / 0.2) : 1) * (1 - 0.75 * suave(tope((v - 0.72) / 0.28)))
      const x = q2.x + nx * lado
      const y = q2.y + ny * lado
      rastros[j].push({ offset, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${vida.toFixed(3)})` })
      xs.push(x)
      ys.push(y)
    })
  }
  const fin = en(1)
  const angFin = (Math.atan2(fin.ty, fin.tx) * 180) / Math.PI
  cabeza.push({ offset: 1, transform: `translate(${b.x}px, ${b.y}px) rotate(${angFin.toFixed(1)}deg) scale(0)` })
  brillo.push({ offset: 1, transform: `translate(${b.x}px, ${b.y}px) scale(0)` })
  base.push({ offset: 1, transform: `translate(${a.x}px, ${a.y}px) scale(0)` })
  for (const r of rastros) r.push({ offset: 1, transform: `translate(${b.x}px, ${b.y}px) scale(0)` })

  // Remate en el destino: un abultamiento aplastado contra la superficie y un aro que se abre.
  const gx = `translate(${b.x}px, ${b.y}px) rotate(${angFin.toFixed(1)}deg)`
  const salpica: Keyframe[] = [
    { offset: 0, transform: `${gx} scale(0, 0)` },
    { offset: f, transform: `${gx} scale(0.3, 0.3)` },
    { offset: f + (1 - f) * 0.38, transform: `${gx} scale(0.75, 2.1)`, easing: 'ease-in' },
    { offset: 1, transform: `${gx} scale(0.1, 0.4)` },
  ]
  const aro: Keyframe[] = [
    { offset: 0, opacity: 0, transform: `${gx} scale(0.2, 0.5)` },
    { offset: f, opacity: 0.6, transform: `${gx} scale(0.3, 0.7)`, easing: 'ease-out' },
    { offset: 1, opacity: 0, transform: `${gx} scale(1.5, 3)` },
  ]
  xs.push(b.x)
  ys.push(b.y)

  // Caja de la capa: el recorrido y un margen para el aro y el desenfoque.
  const PAD = 72
  const x0 = Math.floor(Math.min(...xs) - PAD)
  const y0 = Math.floor(Math.min(...ys) - PAD)
  const W = Math.ceil(Math.max(...xs) + PAD - x0)
  const H = Math.ceil(Math.max(...ys) + PAD - y0)
  const mueve = (kf: Keyframe[]) => kf.map((k) => ({ ...k, transform: String(k.transform).replace(/translate\(([-\d.]+)px, ([-\d.]+)px\)/, (_, x, y) => `translate(${(+x - x0).toFixed(1)}px, ${(+y - y0).toFixed(1)}px)`) }))

  const id = `a-goo-${++serie}`
  const capa = document.createElement('div')
  capa.className = 'a-gota'
  capa.setAttribute('aria-hidden', 'true')
  capa.setAttribute('data-glass-skip', '')
  if (categoria) capa.setAttribute('data-categoria', categoria)
  Object.assign(capa.style, { left: `${x0}px`, top: `${y0}px`, width: `${W}px`, height: `${H}px` })
  const circulo = (r: number, clase?: string) => `<circle r="${r}"${clase ? ` class="${clase}"` : ''}/>`
  capa.innerHTML =
    `<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" overflow="visible">` +
    `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="b"/>` +
    `<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"/>` +
    `</filter></defs>` +
    `<g class="a-gota-masa" filter="url(#${id})">${circulo(14)}${estela.map((e) => circulo(e.r)).join('')}${circulo(13)}${circulo(15)}</g>` +
    `<g class="a-gota-luz">${circulo(4, 'a-gota-brillo')}<ellipse class="a-gota-aro" rx="18" ry="18"/></g>` +
    `</svg>`
  document.body.appendChild(capa)

  const m = capa.querySelectorAll<SVGElement>('.a-gota-masa > circle')
  const opts: KeyframeAnimationOptions = { duration: T, easing: 'linear', fill: 'both' }
  const anims: Animation[] = [
    m[0].animate(mueve(base), opts),
    ...estela.map((_, j) => m[1 + j].animate(mueve(rastros[j]), opts)),
    m[1 + estela.length].animate(mueve(cabeza), opts),
    m[2 + estela.length].animate(mueve(salpica), opts),
    capa.querySelector('.a-gota-brillo')!.animate(mueve(brillo), opts),
    capa.querySelector('.a-gota-aro')!.animate(mueve(aro), opts),
  ]

  if (b.alLlegar) window.setTimeout(b.alLlegar, Math.max(0, vuelo - 140))

  // El destino la absorbe: un pulso breve justo cuando la gota entra.
  for (const t of b.absorbe ?? []) {
    const el = t.el as HTMLElement
    if (t.origen) el.style.transformOrigin = t.origen
    const pulso = el.animate([{ transform: 'scale(1)' }, { transform: `scale(${t.escala})`, offset: 0.32 }, { transform: 'scale(1)' }], { duration: 520, delay: Math.max(0, vuelo - 60), easing: 'cubic-bezier(0.3, 0, 0.2, 1)' })
    if (t.origen) pulso.finished.then(() => (el.style.transformOrigin = ''), () => (el.style.transformOrigin = ''))
  }

  let fuera = false
  const quita = () => {
    if (fuera) return
    fuera = true
    capa.remove()
    vivas--
  }
  Promise.all(anims.map((x) => x.finished)).then(quita, quita)
  window.setTimeout(quita, T + 600)
}
