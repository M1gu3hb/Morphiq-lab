import { useState, type CSSProperties } from 'react'

import { cx } from './base'

// La marca de Morphiq POS. Son los vectores «metálico liso» de `site/brand/logo/` (servidos en /brand/logo/),
// usados tal cual: no se redibujan ni se recolorean.
// - La interfaz usa siempre la versión sin fondo; las que traen fondo son para pósters y videos.
// - La pintura sigue al tema: la normal sobre superficies claras, `-oscuro` sobre oscuras. Se montan las dos y el
//   CSS enseña la del tema (`[data-theme]` lo pone head.js antes de pintar): no hay un cuadro con la equivocada y
//   el giro de tema no espera a que cargue la otra.
// - Van en <img>: cada archivo es su propio documento, así sus ids internos (mqdk, mqblI, mqsm…) no chocan
//   aunque haya varios logos en la página.
// - Debajo de ~28 px de alto, sólo el símbolo (`icon`): las letras de las otras composiciones ya no se leen.
// - Mientras un archivo no exista, en su lugar va el nombre en texto, y ni siquiera se pide: el build anota en
//   `__LOGOS__` qué vectores trae la carpeta (scripts/build.mjs). Al subirla, aparecen solos; sin ella, cero 404.

export type Composicion = 'full' | 'stack' | 'icon' | 'word'
export type Pintura = 'clara' | 'oscura'

/** El único lugar con los nombres de archivo: si la carpeta los trae con otro nombre, se cambia aquí y nada más. */
export const ARCHIVOS_LOGO = {
  carpeta: '/brand/logo/',
  ui: (c: Composicion, p: Pintura) => `morphiq-${c}${p === 'oscura' ? '-oscuro' : ''}-sin-fondo.svg`,
  /** El de una tinta para papel térmico: limpio a 58 y 80 mm. */
  ticket: (c: 'full' | 'stack' | 'icon') => `morphiq-ticket-una-tinta-${c}.svg`,
} as const

declare const __LOGOS__: readonly string[] | undefined
/** Los vectores que sí vinieron en la carpeta. Lo que no está aquí no se pide. */
const HAY: ReadonlySet<string> = new Set(typeof __LOGOS__ === 'undefined' ? [] : __LOGOS__)

/** Lo que ya se sabe de cada archivo: así un logo que se vuelve a montar no parpadea ni pide lo que falta. */
const sabido = new Map<string, 'ok' | 'falta'>()

/** Abajo de esta altura (px) sólo se usa el símbolo. */
export const ALTO_MINIMO_LETRAS = 28

/** El nombre, cuando falta el archivo: la misma caja, en la tipografía del POS. */
function Nombre({ alto, corto, sigla, pintura, className }: { alto: number; corto?: boolean; sigla?: boolean; pintura?: Pintura; className?: string }) {
  return (
    <span className={cx('a-logo-texto', pintura && 'a-logo-pintura', className)} data-pintura={pintura} style={{ '--a-logo-alto': `${alto}px` } as CSSProperties} translate="no">
      {sigla ? 'M' : corto ? 'Morphiq' : <>Morphiq&nbsp;POS</>}
    </span>
  )
}

/** Una imagen del logo que sabe si cargó (o el nombre en texto si el archivo falta). */
function Pieza({ src, alto, pintura, corto, sigla, className }: { src: string; alto: number; pintura?: Pintura; corto?: boolean; sigla?: boolean; className?: string }) {
  const [estado, setEstado] = useState(() => sabido.get(src))
  if (estado === 'falta' || !HAY.has(src.slice(ARCHIVOS_LOGO.carpeta.length))) return <Nombre alto={alto} corto={corto} sigla={sigla} pintura={pintura} className={className} />
  return (
    <img
      src={src}
      alt="Morphiq POS"
      translate="no"
      draggable={false}
      decoding="async"
      className={cx('a-logo', className, pintura && 'a-logo-pintura')}
      data-pintura={pintura}
      data-cargando={estado === 'ok' ? undefined : ''}
      style={{ height: alto }}
      // Si ya estaba en la memoria del navegador, `complete` llega antes del primer cuadro: sin fundido.
      ref={(img) => {
        if (img?.complete && img.naturalWidth > 0 && estado !== 'ok') {
          sabido.set(src, 'ok')
          setEstado('ok')
        }
      }}
      onLoad={() => {
        sabido.set(src, 'ok')
        setEstado('ok')
      }}
      onError={() => {
        if (!sabido.has(src)) console.info(`Morphiq POS: falta ${src}; mientras, va el nombre en texto.`)
        sabido.set(src, 'falta')
        setEstado('falta')
      }}
    />
  )
}

/**
 * El logo en la interfaz. `variante`: la composición (debajo de 28 px de alto pasa sola a `icon`). `pintura`: fija
 * una (p. ej. sobre una superficie siempre oscura); sin ella, sigue al tema. `sigla`: si falta el archivo, en su lugar
 * va sólo la «M» (la barra lateral plegada no tiene ancho para el nombre).
 */
export function LogoMorphiq({ variante = 'full', alto = 32, pintura, sigla, className }: { variante?: Composicion; alto?: number; pintura?: Pintura; sigla?: boolean; className?: string }) {
  const c: Composicion = alto < ALTO_MINIMO_LETRAS ? 'icon' : variante
  const ruta = (p: Pintura) => ARCHIVOS_LOGO.carpeta + ARCHIVOS_LOGO.ui(c, p)
  const corto = c === 'icon'
  if (pintura) return <Pieza src={ruta(pintura)} alto={alto} corto={corto} sigla={sigla} className={className} />
  return (
    <span className={cx('a-logo-par', className)}>
      <Pieza src={ruta('clara')} alto={alto} pintura="clara" corto={corto} sigla={sigla} />
      <Pieza src={ruta('oscura')} alto={alto} pintura="oscura" corto={corto} sigla={sigla} />
    </span>
  )
}

/** El logo de una tinta del ticket: `full` en 80 mm; en 58 mm, `stack`, que cabe sin achicar las letras. */
export function LogoTicket({ papel, className }: { papel: '58' | '80'; className?: string }) {
  const c = papel === '58' ? 'stack' : 'full'
  return <Pieza src={ARCHIVOS_LOGO.carpeta + ARCHIVOS_LOGO.ticket(c)} alto={papel === '58' ? 46 : 40} className={cx('a-logo-ticket', className)} />
}
