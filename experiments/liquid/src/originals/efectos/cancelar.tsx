import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { useHold } from '@/originals/fx'
import { PRODUCTOS, desglose, hora, mxn } from '@/originals/mx'
import { Kbd, StatusPill } from '@/originals/parts'
import { cx } from '@/site/ui'

import { EffectSection, Line, LiveTag, Panel, Rule, useMoment, wait } from './kit'
import { effect } from './meta'

// 06 · Cancelar: mantén para confirmar. Lo que no tiene vuelta atrás se sostiene: mientras sostienes, la
// página se recoge hacia el botón; suelta antes y regresa con un resorte; completa y recibe el golpe.
// El anillo de avance va DENTRO del botón: es lo único vivo mientras la página es una foto.

const CODE = `import { useHold } from '@/originals/fx'

const boton = useHold<HTMLButtonElement>({
  duration: 1400,
  onProgress: setAvance, // el anillo vive dentro del botón
  onDone: () => cancelarVenta(folio),
  onCancel: () => setAviso('Soltaste antes: la venta sigue activa.'),
})

// Sin onClick: se sostiene con el dedo, el mouse, Espacio o Intro.
<button ref={boton}>
  <Anillo avance={avance} /> Mantén para cancelar venta
</button>`

const DURACION = 1400
const LINEAS = [
  { cant: 2, producto: PRODUCTOS[2] },
  { cant: 1, producto: PRODUCTOS[4] },
  { cant: 1, producto: PRODUCTOS[3] },
]
const TOTAL = LINEAS.reduce((s, l) => s + l.cant * l.producto.precio, 0)
const { subtotal: SUBTOTAL, iva: IVA_TOTAL } = desglose(TOTAL)

const R = 9
const C = 2 * Math.PI * R

export function Cancelar() {
  const meta = effect('cancelar')
  const { busy, run } = useMoment({ min: 600 })
  const [avance, setAvance] = useState(0)
  const [cancelada, setCancelada] = useState('')
  const [aviso, setAviso] = useState('')
  const boton = useHold<HTMLButtonElement>({
    duration: DURACION,
    onProgress: setAvance,
    onDone: () => {
      setAviso('')
      setCancelada(hora())
    },
    onCancel: (p) => p > 0.08 && setAviso('Soltaste antes: la venta sigue activa.'),
  })

  const reiniciar = () => {
    setCancelada('')
    setAviso('')
    setAvance(0)
  }

  /** Repetir: un sostenido completo con el teclado (Espacio), como lo haría alguien en la caja. */
  const repetir = () =>
    run(async () => {
      flushSync(reiniciar)
      const el = boton.current
      if (!el) return
      el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }))
      await wait(DURACION + 120)
      el.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true, cancelable: true }))
    })

  return (
    <EffectSection
      meta={meta}
      code={CODE}
      file="caja/cancelar.tsx"
      busy={busy}
      onReplay={repetir}
      toolbar={<LiveTag>Venta registrada</LiveTag>}
      hint={
        <>
          Mantén presionado el botón con el dedo, el mouse o <Kbd>Espacio</Kbd>. Suelta antes de que el anillo se llene y no pasa nada.
        </>
      }
    >
      <Panel className="max-w-[360px]">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-body-sm font-semibold">Venta 000742</span>
            <span className="truncate text-caption text-muted-foreground">Caja 1 · 12:58 · Diego H.</span>
          </span>
          <StatusPill tone={cancelada ? 'danger' : 'ok'}>{cancelada ? 'Cancelada' : 'Pagada'}</StatusPill>
        </div>
        <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
          <div className={cx('flex flex-col gap-2', cancelada && 'line-through decoration-danger/70')}>
            {LINEAS.map(({ cant, producto }) => (
              <Line
                key={producto.id}
                label={
                  <>
                    <span className="text-foreground tabular-nums">{cant} ×</span> {producto.nombre}
                  </>
                }
                value={mxn(cant * producto.precio)}
              />
            ))}
          </div>
          <Rule dashed />
          <div className="flex flex-col gap-1.5">
            <Line label="Subtotal" value={mxn(SUBTOTAL)} />
            <Line label="IVA 16 %" value={mxn(IVA_TOTAL)} />
            <Line label={cancelada ? 'Reembolso' : 'Total'} value={cancelada ? `−${mxn(TOTAL)}` : mxn(TOTAL)} strong className={cx('pt-1', cancelada && 'text-danger')} />
          </div>

          {cancelada ? (
            <div className="flex flex-col gap-3" aria-live="polite">
              <p className="rounded-xl border border-danger/45 bg-danger/8 px-3.5 py-2.5 text-caption text-pretty text-foreground">
                <span className="font-semibold text-danger">Venta cancelada · {cancelada}.</span> El reembolso a Visa •••• 4821 tarda de 3 a 5 días hábiles.
              </p>
              <button
                type="button"
                onClick={reiniciar}
                className="press h-10 rounded-xl border border-border-strong text-ui font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Volver a la venta
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                ref={boton}
                type="button"
                aria-describedby="cancelar-ayuda"
                aria-disabled={busy || undefined}
                className="press relative inline-flex h-12 items-center justify-center gap-3 rounded-xl border border-danger/50 bg-surface px-4 text-body-sm font-semibold text-danger hover:bg-danger/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden>
                  <circle cx="12" cy="12" r={R} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
                  {/* El avance empieza arriba: el arco se dibuja con su propio desfase, sin rotar el SVG (la foto no ve rotaciones). */}
                  <circle cx="12" cy="12" r={R} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={`${C * avance} ${C}`} strokeDashoffset={C / 4} pathLength={undefined} />
                </svg>
                Mantén para cancelar venta
              </button>
              <p id="cancelar-ayuda" aria-live="polite" className={cx('min-h-[18px] text-center text-caption', aviso ? 'text-foreground' : 'text-faint')}>
                {aviso || 'Sostén 1.4 s. No se puede deshacer.'}
              </p>
            </div>
          )}
        </div>
      </Panel>
    </EffectSection>
  )
}
