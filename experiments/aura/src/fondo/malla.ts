import { FONDO } from '~/tokens'

// La malla de gradiente de Aura: cinco manchas de color que se mezclan y respiran despacio, pintadas
// con un shader WebGL pequeño en un <canvas> de baja resolución (1 de cada FONDO.escala px; el
// navegador lo estira: como todo es de baja frecuencia no se nota) y a FONDO.fps cuadros por segundo.
//
// El lienzo está en el DOM y conserva su dibujo (`preserveDrawingBuffer`): así la foto de la página
// que toma el kit Liquid Glass (dom-snapshot.ts pinta los <canvas> con drawImage) trae el gradiente,
// y el vidrio transparente lo refracta. Es la respuesta de Aura al «el kit no ve gradientes».

export type Colores = { malla: readonly string[]; papel: string }

type RGB = [number, number, number]

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform vec3 uC[5];
uniform vec3 uPapel;
uniform float uT;
uniform float uAsp;
uniform float uRev;
uniform float uAgita;

vec2 onda(vec2 p, float t, float a) {
  p += a * 0.16 * vec2(sin(p.y * 2.3 + t * 0.9), cos(p.x * 1.9 - t * 0.7));
  p += a * 0.08 * vec2(sin(p.y * 4.7 - t * 0.6 + 1.3), cos(p.x * 4.1 + t * 0.8 + 2.1));
  return p;
}
float peso(vec2 q, vec2 c, float fuerza) {
  float d = distance(q, c);
  return fuerza / (pow(d, 2.6) + 0.012);
}
void main() {
  vec2 p = vec2(v.x * uAsp, v.y);
  float t = uT;
  vec2 q = onda(p, t, 1.0 + uAgita * 1.4);
  vec2 c0 = vec2(0.08 * uAsp, 0.94) + 0.05 * vec2(sin(t * 0.31), cos(t * 0.27));
  vec2 c1 = vec2(0.94 * uAsp, 0.90) + 0.12 * vec2(sin(t * 0.23 + 1.0), cos(t * 0.29 + 2.0));
  vec2 c2 = vec2(0.92 * uAsp, 0.06) + 0.12 * vec2(sin(t * 0.27 + 3.0), cos(t * 0.21 + 1.0));
  vec2 c3 = vec2(0.06 * uAsp, 0.04) + 0.12 * vec2(sin(t * 0.19 + 5.0), cos(t * 0.33 + 4.0));
  vec2 c4 = vec2(0.52 * uAsp, 0.48) + vec2(0.24 * uAsp * sin(t * 0.17 + 2.0), 0.26 * cos(t * 0.13 + 6.0));
  float w0 = peso(q, c0, 1.5);
  float w1 = peso(q, c1, 1.0);
  float w2 = peso(q, c2, 1.0);
  float w3 = peso(q, c3, 1.0);
  float w4 = peso(q, c4, 0.55);
  vec3 col = (uC[0] * w0 + uC[1] * w1 + uC[2] * w2 + uC[3] * w3 + uC[4] * w4) / (w0 + w1 + w2 + w3 + w4);
  // La revelación: un domo desenfocado que sube desde abajo y descubre el gradiente sobre el papel.
  float x = v.x - 0.5;
  float borde = uRev * 2.05 - 0.5 - 0.9 * x * x;
  float m = 1.0 - smoothstep(borde - 0.04, borde + 0.38, v.y);
  col = mix(uPapel, col, m);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`

/** Un color «#rrggbb» en RGB lineal (se mezcla en lineal para que los cruces no se ensucien). */
function lineal(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16)
  const canal = (c: number) => Math.pow(c / 255, 2.2)
  return [canal((n >> 16) & 255), canal((n >> 8) & 255), canal(n & 255)]
}

const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const mezcla = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export type Malla = {
  /** Lleva la malla a estos colores en `ms` (0: al momento). Mientras cambia, las manchas se agitan. */
  pintar(colores: Colores, ms?: number): void
  /** Cubre con el papel y deja subir el gradiente en `ms`. */
  revelar(ms: number): void
  /** Velocidad de la respiración (0: quieta). */
  ritmo(n: number): void
  /** Vuelve a medir el lienzo (cambió la ventana). */
  medir(): void
  destruir(): void
}

/**
 * Monta la malla en `canvas`. Devuelve `null` si no hay WebGL (el fondo CSS toma su lugar).
 * `alMedir` recibe los cuadros por segundo reales de la página cada par de segundos.
 */
export function crearMalla(canvas: HTMLCanvasElement, alMedir?: (fps: number) => void): Malla | null {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return null
  const armar = (tipo: number, fuente: string) => {
    const s = gl.createShader(tipo)
    if (!s) return null
    gl.shaderSource(s, fuente)
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const vs = armar(gl.VERTEX_SHADER, VERT)
  const fs = armar(gl.FRAGMENT_SHADER, FRAG)
  const prog = gl.createProgram()
  if (!vs || !fs || !prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const lugar = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(lugar)
  gl.vertexAttribPointer(lugar, 2, gl.FLOAT, false, 0, 0)
  const u = {
    c: gl.getUniformLocation(prog, 'uC'),
    papel: gl.getUniformLocation(prog, 'uPapel'),
    t: gl.getUniformLocation(prog, 'uT'),
    asp: gl.getUniformLocation(prog, 'uAsp'),
    rev: gl.getUniformLocation(prog, 'uRev'),
    agita: gl.getUniformLocation(prog, 'uAgita'),
  }

  let vivo = true
  let cuadro = 0
  const nacio = performance.now()
  let tiempo = Math.random() * 40
  let ritmo = 1
  let ultimo = 0
  let pintado = 0
  // Colores: de dónde viene, a dónde va y cuánto lleva.
  let desde: RGB[] = []
  let hacia: RGB[] = []
  let ahora: RGB[] = []
  let cambio = { t0: 0, ms: 0 }
  // Revelación.
  let rev = { t0: 0, ms: 0 }
  // Medición de cuadros.
  let muestras = 0
  let suma = 0

  const medir = () => {
    const ancho = Math.max(64, Math.min(384, Math.round(canvas.clientWidth / FONDO.escala)))
    const alto = Math.max(48, Math.round((ancho * canvas.clientHeight) / Math.max(1, canvas.clientWidth)))
    // Cambiar `width`/`height` de un lienzo borra su dibujo, y la malla sólo se repinta a FONDO.fps: sin
    // más, cada cambio de tamaño (F11, arrastrar la ventana, la barra del navegador en el teléfono) deja
    // uno o dos cuadros en negro. Por eso (1) un cambio chico no reasigna el búfer: el navegador ya
    // estira el lienzo y la malla es de baja frecuencia; y (2) si se reasigna, se vuelve a pintar en el
    // acto, en el mismo cuadro, antes de que el navegador lo presente.
    const poco = (a: number, b: number) => Math.abs(a - b) <= Math.max(2, b * 0.06)
    if (!canvas.width || !poco(ancho, canvas.width) || !poco(alto, canvas.height)) {
      canvas.width = ancho
      canvas.height = alto
      gl.viewport(0, 0, ancho, alto)
      if (ahora.length) dibujar(performance.now())
    }
    pedir()
  }

  const dibujar = (t: number) => {
    const k = cambio.ms ? Math.min(1, (t - cambio.t0) / cambio.ms) : 1
    const r = rev.ms ? Math.min(1, (t - rev.t0) / rev.ms) : 1
    if (hacia.length) ahora = hacia.map((c, i) => mezcla(desde[i] ?? c, c, suave(k)))
    if (k >= 1) cambio.ms = 0
    if (r >= 1) rev.ms = 0
    const plano = new Float32Array(15)
    for (let i = 0; i < 5; i++) plano.set(ahora[i] ?? [1, 1, 1], i * 3)
    const papel = ahora[5] ?? [1, 1, 1]
    // Mientras cambia de paleta o se revela, la mancha se mueve más: es color en movimiento.
    const agita = Math.max(Math.sin(Math.PI * k), 1 - r)
    gl.uniform3fv(u.c, plano)
    gl.uniform3f(u.papel, papel[0], papel[1], papel[2])
    gl.uniform1f(u.t, tiempo)
    gl.uniform1f(u.asp, canvas.width / Math.max(1, canvas.height))
    gl.uniform1f(u.rev, 1 - Math.pow(1 - r, 3))
    gl.uniform1f(u.agita, agita)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return agita
  }

  const activo = () => ritmo > 0 || cambio.ms > 0 || rev.ms > 0

  const paso = (t: number) => {
    cuadro = 0
    if (!vivo) return
    if (ultimo) {
      const dt = t - ultimo
      // Cuadros reales de la página (no los de la malla, que va a FONDO.fps a propósito).
      // Los primeros segundos no cuentan: la página está cargando y armándose.
      if (dt < 250 && t - nacio > 3000) {
        suma += dt
        if (++muestras >= 120) {
          alMedir?.(1000 / (suma / muestras))
          muestras = 0
          suma = 0
        }
      }
    }
    ultimo = t
    if (t - pintado >= 1000 / FONDO.fps - 3) {
      const dt = pintado ? Math.min(0.1, (t - pintado) / 1000) : 0
      pintado = t
      const agita = dibujar(t)
      tiempo += dt * FONDO.velocidad * (ritmo + agita * 3)
    }
    if (activo() && document.visibilityState === 'visible') cuadro = requestAnimationFrame(paso)
    else ultimo = pintado = 0
  }
  function pedir() {
    if (vivo && !cuadro) cuadro = requestAnimationFrame(paso)
  }
  const visible = () => {
    muestras = 0
    suma = 0
    ultimo = 0
    if (document.visibilityState === 'visible') pedir()
  }
  document.addEventListener('visibilitychange', visible)

  return {
    pintar(colores, ms = 0) {
      const destino = [...colores.malla.slice(0, 5), colores.papel].map(lineal)
      desde = ahora.length ? ahora : destino
      hacia = destino
      cambio = ms > 0 && ahora.length ? { t0: performance.now(), ms } : { t0: 0, ms: 0 }
      if (!cambio.ms) ahora = destino
      pedir()
    },
    revelar(ms) {
      rev = { t0: performance.now(), ms }
      pedir()
    },
    ritmo(n) {
      ritmo = n
      pedir()
    },
    medir,
    destruir() {
      vivo = false
      cancelAnimationFrame(cuadro)
      document.removeEventListener('visibilitychange', visible)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

/**
 * El mismo gradiente como degradados radiales CSS: la versión ligera, sin WebGL.
 * La mancha del centro es la base y las cuatro esquinas se funden encima, como en la malla.
 */
export function mallaCss({ malla, papel }: Colores) {
  const [c0, c1, c2, c3, c4] = malla
  return [
    `radial-gradient(78% 82% at 0% 0%, ${c0} 0%, ${c0} 18%, transparent 100%)`,
    `radial-gradient(70% 78% at 100% 0%, ${c1} 0%, transparent 100%)`,
    `radial-gradient(76% 76% at 100% 100%, ${c2} 0%, transparent 100%)`,
    `radial-gradient(70% 72% at 0% 100%, ${c3} 0%, transparent 100%)`,
    `linear-gradient(${c4}, ${c4})`,
    papel,
  ].join(', ')
}
