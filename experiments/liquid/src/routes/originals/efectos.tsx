import { HugeiconsIcon } from '@hugeicons/react'
import { BarCode01Icon, Notification01Icon, ShoppingCart01Icon, SquareLock02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState } from 'react'

import { GlassButton } from '@/components/liquid-glass'
import { GlassLock, Loupe } from '@/originals/extras'
import { TONE_LABELS, deny, fly, pulse, scan, sink, turn, useHold, warmFly, warmPulse, warmTurn, type Tone } from '@/originals/fx'
import { PERSONAS, PRODUCTOS, desglose, hora, iniciales, mxn, mxnCorto } from '@/originals/mx'
import { AppWindow, EffectCard, Hint, Kbd, OptionChip, OriginalHead, PhoneFrame, SectionHead, StatusPill, ToneSwatch } from '@/originals/parts'
import type { SweepFrom } from '@/components/liquid-glass/glass-sweep'
import { Page } from '@/site/layout'
import type { RouteProps } from '@/site/routes'

// Banco de pruebas TEMPORAL de la capa de efectos (originals/fx.ts). Otra página lo reemplazará: aquí
// sólo se dispara cada efecto sobre un mockup mínimo para verlo y medirlo.

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

// Sólo para QA (?fxdebug): las funciones a mano desde la consola.
if (typeof window !== 'undefined' && location.search.includes('fxdebug')) Object.assign(window, { __fx: { turn, pulse, deny, fly, scan, sink, warmFly } })
const TONES: Tone[] = ['exito', 'error', 'aviso', 'marca', 'oro', 'noche']

const CODE = {
  turn: `import { turn } from '@/originals/fx'

// La página se inclina mientras el banco responde y gira en el color del resultado.
turn(boton, {
  tone: 'exito',
  work: cobrar(1248),
  change: () => setPantalla('recibo'),
})`,
  pulse: `import { pulse } from '@/originals/fx'

// El contador sube antes de la foto de la página: la página que late ya lo trae.
pulse(contador, { strength: 0.9, change: () => setPedidos((n) => n + 1) })`,
  deny: `import { deny } from '@/originals/fx'

if (pin !== correcto) deny(campoPin, { change: () => setError(true) })`,
  fly: `import { fly, warmFly } from '@/originals/fx'

// La gota sale del producto y se funde con el botón de vidrio del carrito.
<button onPointerEnter={(e) => warmFly(e.currentTarget)} onClick={(e) =>
  fly(e.currentTarget, carrito, { onLand: () => agregar(item) })}>`,
  hold: `import { useHold } from '@/originals/fx'

const ref = useHold<HTMLButtonElement>({
  duration: 1400,
  onProgress: setAvance, // el anillo va dentro del botón (vivo)
  onDone: cerrarCaja,
})
<button ref={ref}>Mantén para cerrar caja</button>`,
  scan: `import { scan } from '@/originals/fx'

scan('left', { work: leerCodigo(), change: () => agregar(producto) })`,
  loupe: `import { Loupe } from '@/originals/extras'

<div className="relative">
  <Ticket />
  <Loupe size={112} />
</div>`,
  lock: `import { GlassLock } from '@/originals/extras'

<GlassLock open={bloqueada} label="Caja bloqueada">
  <TecladoPin onOk={() => setBloqueada(false)} onError={(puntos) => deny(puntos)} />
</GlassLock>`,
}

function TurnCard() {
  const [tone, setTone] = useState<Tone>('exito')
  const [paid, setPaid] = useState<null | { tone: Tone; at: string }>(null)
  const control = useRef<HTMLButtonElement>(null)
  const total = 1248
  const go = () => {
    const el = control.current
    if (!el) return
    return new Promise<void>((done) => {
      turn(el, {
        tone,
        work: wait(700),
        change: () => {
          setPaid((p) => (p ? null : { tone, at: hora() }))
          done()
        },
      })
    })
  }
  const failed = paid?.tone === 'error'
  return (
    <EffectCard
      index="01"
      title="Giro con tono"
      description="La página se inclina hacia el botón mientras el banco responde, recibe el golpe y una ola del color del resultado cruza la pantalla."
      uses={['POS', 'CRM', 'App']}
      code={CODE.turn}
      onPlay={go}
      onWarm={() => control.current && warmTurn(control.current)}
      cooldown={2600}
      controls={TONES.map((t) => (
        <OptionChip key={t} selected={tone === t} onClick={() => setTone(t)}>
          <ToneSwatch tone={t} className="size-3" />
          {TONE_LABELS[t]}
        </OptionChip>
      ))}
      stage={
        <div data-qa="turn-stage" className="flex w-full max-w-[300px] flex-col items-center gap-4 text-center">
          {paid ? (
            <>
              <StatusPill tone={failed ? 'danger' : 'ok'}>{failed ? 'Tarjeta rechazada' : `Pago aprobado · ${paid.at}`}</StatusPill>
              <p className="text-[34px] leading-none font-semibold tracking-tight text-foreground tabular-nums">{mxn(total)}</p>
              <p className="text-caption text-muted-foreground">{failed ? 'Pide otra forma de pago' : 'Visa •••• 4821 · Folio 000731'}</p>
            </>
          ) : (
            <>
              <p className="text-caption font-medium text-muted-foreground">Mesa 4 · 3 artículos</p>
              <p className="text-[34px] leading-none font-semibold tracking-tight text-foreground tabular-nums">{mxn(total)}</p>
              <p className="text-caption text-muted-foreground">IVA incluido · {mxn(desglose(total).iva)}</p>
            </>
          )}
          <button
            ref={control}
            data-qa="turn-control"
            type="button"
            onClick={go}
            className="press h-11 rounded-full bg-brand px-6 text-body-sm font-semibold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {paid ? 'Nueva venta' : `Cobrar ${mxn(total)}`}
          </button>
        </div>
      }
    />
  )
}

function PulseCard() {
  const badge = useRef<HTMLSpanElement>(null)
  const [orders, setOrders] = useState(3)
  return (
    <EffectCard
      index="02"
      title="Latido en un punto"
      description="Llega un pedido: la página se recoge un instante hacia el contador y una onda sale de ahí. Local, breve y sin cambiar de página."
      uses={['POS', 'App']}
      code={CODE.pulse}
      onWarm={() => badge.current && warmPulse(badge.current)}
      onPlay={() => {
        // El contador sube antes de la foto de la página: la página que late ya trae el pedido nuevo.
        const up = () => setOrders((n) => n + 1)
        if (badge.current) pulse(badge.current, { strength: 0.9, change: up })
        else up()
      }}
      stage={
        <div className="flex w-full max-w-[300px] items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
          <div className="flex flex-col">
            <span className="text-body-sm font-semibold text-foreground">Pedidos en cocina</span>
            <span className="text-caption text-muted-foreground">Taquería Los Cuates · {hora()}</span>
          </div>
          <span ref={badge} data-qa="pulse-target" className="inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full bg-brand px-3 text-body-sm font-semibold text-white tabular-nums">
            <HugeiconsIcon icon={Notification01Icon} className="size-4" />
            {orders}
          </span>
        </div>
      }
    />
  )
}

function DenyCard() {
  const field = useRef<HTMLDivElement>(null)
  const [wrong, setWrong] = useState(false)
  const reset = useRef(0)
  useEffect(() => () => window.clearTimeout(reset.current), [])
  return (
    <EffectCard
      index="03"
      title="El «no»"
      description="PIN incorrecto: la página se recoge de golpe hacia el campo y tiembla de lado a lado, con un borde rojo en la orilla."
      uses={['POS', 'CRM', 'App']}
      code={CODE.deny}
      onWarm={() => field.current && warmPulse(field.current)}
      onPlay={() => {
        window.clearTimeout(reset.current)
        if (field.current) deny(field.current, { change: () => setWrong(true) })
        else setWrong(true)
        reset.current = window.setTimeout(() => setWrong(false), 2200)
      }}
      stage={
        <div className="flex flex-col items-center gap-3">
          <span className="text-caption font-medium text-muted-foreground">PIN del supervisor</span>
          <div
            ref={field}
            data-qa="deny-target"
            className={`flex h-14 items-center gap-3 rounded-2xl border bg-surface px-5 transition-colors ${wrong ? 'border-danger' : 'border-border-strong'}`}
          >
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`size-3 rounded-full ${wrong ? 'bg-danger' : 'bg-foreground'}`} />
            ))}
          </div>
          <span className={`h-5 text-caption ${wrong ? 'text-danger' : 'text-transparent'}`}>PIN incorrecto. Te quedan 2 intentos.</span>
        </div>
      }
    />
  )
}

function FlyCard() {
  const cart = useRef<HTMLSpanElement>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const [count, setCount] = useState(0)
  const items = PRODUCTOS.slice(0, 3)
  const send = (i: number) => {
    const from = tiles.current[i]
    const to = cart.current?.querySelector('[data-glass-host]') ?? cart.current
    if (!from || !to) return
    return fly(from, to, { onLand: () => setCount((n) => n + 1) })
  }
  return (
    <EffectCard
      index="04"
      title="Gota que viaja"
      description="Agregar al carrito: una gota de vidrio real sale del producto, viaja en arco y se funde con el botón del carrito, que se enciende y late."
      uses={['POS', 'CRM']}
      code={CODE.fly}
      onPlay={() => send(count % 3)}
      onWarm={() => tiles.current[0] && warmFly(tiles.current[0])}
      cooldown={900}
      stage={
        <div className="flex w-full max-w-[340px] flex-col gap-4">
          <div className="grid grid-cols-3 gap-2">
            {items.map((p, i) => (
              <button
                key={p.id}
                ref={(el) => void (tiles.current[i] = el)}
                data-qa={`fly-from-${i}`}
                type="button"
                onClick={() => send(i)}
                onPointerEnter={(e) => warmFly(e.currentTarget)}
                onFocus={(e) => warmFly(e.currentTarget)}
                className="press flex flex-col items-start gap-1 rounded-xl border border-border bg-surface p-3 text-left hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-caption leading-tight font-semibold text-foreground">{p.nombre}</span>
                <span className="text-micro text-muted-foreground tabular-nums">{mxn(p.precio)}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-caption text-muted-foreground">Toca un producto</span>
            <span ref={cart} data-qa="fly-to">
              <GlassButton size="md" icon={<HugeiconsIcon icon={ShoppingCart01Icon} />} iconPosition="start">
                Carrito · {count}
              </GlassButton>
            </span>
          </div>
        </div>
      }
    />
  )
}

function HoldCard() {
  const [progress, setProgress] = useState(0)
  const [closed, setClosed] = useState<string | null>(null)
  const ref = useHold<HTMLButtonElement>({
    duration: 1400,
    onProgress: setProgress,
    onDone: () => setClosed(hora()),
  })
  const R = 15
  const C = 2 * Math.PI * R
  return (
    <EffectCard
      index="05"
      title="Mantén para confirmar"
      description="Cerrar caja: mientras sostienes, la página se recoge hacia tu dedo. Suelta antes y regresa con un resorte; completa y recibe el golpe."
      uses={['POS', 'App']}
      code={CODE.hold}
      footer={
        <p className="text-caption text-faint">
          Mantén presionado con el mouse, el dedo o <Kbd>Espacio</Kbd>.
        </p>
      }
      stage={
        <div className="flex flex-col items-center gap-3">
          <button
            ref={ref}
            data-qa="hold-control"
            type="button"
            className="press relative inline-flex h-12 items-center gap-3 rounded-full border border-border-strong bg-surface pr-5 pl-2 text-body-sm font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <svg viewBox="0 0 36 36" className="size-9 -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r={R} fill="none" stroke="var(--border-strong)" strokeWidth="3" />
              <circle cx="18" cy="18" r={R} fill="none" stroke={closed ? 'var(--ok)' : 'var(--brand)'} strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - (closed ? 1 : progress))} />
            </svg>
            {closed ? `Caja cerrada · ${closed}` : 'Mantén para cerrar caja'}
          </button>
          {closed ? (
            <button type="button" onClick={() => (setClosed(null), setProgress(0))} className="text-caption text-muted-foreground underline underline-offset-4 hover:text-foreground">
              Abrir otra vez
            </button>
          ) : (
            // Fijo a propósito: mientras sostienes, la página alrededor es una foto quieta; lo que cambia
            // en vivo (el anillo) va dentro del botón, que se queda vivo.
            <span className="text-caption text-muted-foreground">Sostén 1.4 s para confirmar</span>
          )}
        </div>
      }
    />
  )
}

function ScanCard() {
  const [from, setFrom] = useState<SweepFrom>('left')
  const [lines, setLines] = useState(2)
  return (
    <EffectCard
      index="06"
      title="Escáner"
      description="Lectura de código de barras o «sincronizando»: una banda de luz cruza la pantalla sin cambiar de página."
      uses={['POS', 'CRM']}
      code={CODE.scan}
      cooldown={2000}
      controls={(['left', 'right', 'top', 'bottom'] as SweepFrom[]).map((d) => (
        <OptionChip key={d} selected={from === d} onClick={() => setFrom(d)}>
          {{ left: 'Desde la izquierda', right: 'Desde la derecha', top: 'Desde arriba', bottom: 'Desde abajo', center: 'Centro' }[d]}
        </OptionChip>
      ))}
      onPlay={() => {
        scan(from, { work: wait(150), change: () => setLines((n) => n + 1) })
        return wait(1400)
      }}
      stage={
        <div className="flex w-full max-w-[300px] flex-col gap-2 rounded-2xl border border-border bg-surface p-4">
          <span className="flex items-center gap-2 text-body-sm font-semibold text-foreground">
            <HugeiconsIcon icon={BarCode01Icon} className="size-4" /> Lector listo
          </span>
          <span className="text-caption text-muted-foreground tabular-nums">{lines} artículos escaneados</span>
        </div>
      }
    />
  )
}

function LoupeCard() {
  const lines = PRODUCTOS.slice(0, 5)
  const total = lines.reduce((s, p) => s + p.precio, 0)
  const { subtotal, iva } = desglose(total)
  return (
    <EffectCard
      index="07"
      title="Lupa sobre el ticket"
      description="Una lupa de vidrio real para revisar un ticket o una factura densa. Arrástrala o muévela con las flechas."
      uses={['POS', 'App']}
      code={CODE.loupe}
      stageClassName="p-5"
      stage={
        <div data-qa="loupe-stage" className="relative w-full max-w-[300px] rounded-lg bg-white px-5 py-4 font-mono text-[11px] leading-[1.6] text-neutral-900">
          <p className="text-center font-semibold">CAFÉ TLACUACHE</p>
          <p className="text-center text-neutral-500">Av. Álvaro Obregón 112, Roma Nte.</p>
          <p className="text-center text-neutral-500">RFC CTL190312AB4 · {hora()}</p>
          <div className="my-2 border-t border-dashed border-neutral-300" />
          {lines.map((p) => (
            <p key={p.id} className="flex justify-between gap-3">
              <span className="truncate">1 × {p.nombre}</span>
              <span className="tabular-nums">{mxn(p.precio)}</span>
            </p>
          ))}
          <div className="my-2 border-t border-dashed border-neutral-300" />
          <p className="flex justify-between">
            <span>Subtotal</span>
            <span className="tabular-nums">{mxn(subtotal)}</span>
          </p>
          <p className="flex justify-between">
            <span>IVA 16 %</span>
            <span className="tabular-nums">{mxn(iva)}</span>
          </p>
          <p className="flex justify-between text-[13px] font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{mxn(total)}</span>
          </p>
          <Loupe size={112} at={{ x: 0.3, y: 0.5 }} />
        </div>
      }
    />
  )
}

function LockCard() {
  const [open, setOpen] = useState(false)
  const [pin, setPin] = useState('')
  const dots = useRef<HTMLDivElement>(null)
  const press = (d: string) => {
    const next = (pin + d).slice(0, 4)
    setPin(next)
    if (next.length < 4) return
    if (next === '2580') {
      setTimeout(() => {
        setOpen(false)
        setPin('')
      }, 120)
    } else {
      if (dots.current) deny(dots.current)
      setTimeout(() => setPin(''), 380)
    }
  }
  return (
    <EffectCard
      index="08"
      title="Candado"
      description="Bloquear caja: la página se hunde tras un velo esmerilado y un panel de vidrio pide el PIN. Prueba 2580."
      uses={['POS', 'App']}
      code={CODE.lock}
      onPlay={() => setOpen(true)}
      playLabel="Bloquear"
      replayLabel="Bloquear"
      stage={
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-muted text-foreground">
            <HugeiconsIcon icon={SquareLock02Icon} className="size-5" />
          </span>
          <span className="text-body-sm font-semibold text-foreground">Caja 2 · Diego Hernández</span>
          <span className="text-caption text-muted-foreground">Turno matutino desde las 07:00</span>
        </div>
      }
      footer={
        <GlassLock open={open} label="Caja bloqueada">
          <div className="flex flex-col items-center gap-5 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-black/10 dark:bg-white/15">
              <HugeiconsIcon icon={SquareLock02Icon} className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-body font-semibold">Caja bloqueada</p>
              <p className="text-caption opacity-70">Ingresa tu PIN para continuar</p>
            </div>
            <div ref={dots} data-qa="lock-dots" className="flex h-8 items-center gap-3">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`size-3 rounded-full border border-current transition-colors ${i < pin.length ? 'bg-current' : 'bg-transparent'}`} />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''].map((d, i) =>
                d ? (
                  <button
                    key={i}
                    type="button"
                    data-qa={`lock-key-${d}`}
                    onClick={() => press(d)}
                    className="press grid size-14 place-items-center rounded-full bg-black/[0.06] text-[19px] font-medium tabular-nums hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-white/10 dark:hover:bg-white/15"
                  >
                    {d}
                  </button>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>
          </div>
        </GlassLock>
      }
    />
  )
}

// ─── Piezas: los marcos de los mockups, con un efecto real dentro ─────────────

function PhonePos() {
  const pay = useRef<HTMLButtonElement>(null)
  const [paid, setPaid] = useState<string | null>(null)
  const items = [PRODUCTOS[0], PRODUCTOS[3], PRODUCTOS[4]]
  const total = items.reduce((s, p) => s + p.precio, 0)
  const go = () => {
    const el = pay.current
    if (!el) return
    if (paid) return setPaid(null)
    turn(el, { tone: 'exito', work: wait(650), change: () => setPaid(hora()) })
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <PhoneFrame time={hora()} label="POS en teléfono">
        <div className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-caption font-medium text-muted-foreground">Café Tlacuache</span>
            <StatusPill tone={paid ? 'ok' : 'neutral'}>{paid ? `Pagado · ${paid}` : 'Mesa 4'}</StatusPill>
          </div>
          <div className="flex flex-col gap-2.5">
            {items.map((p) => (
              <div key={p.id} className="flex items-baseline justify-between gap-3 text-caption">
                <span className="min-w-0 truncate text-foreground">1 × {p.nombre}</span>
                <span className="text-muted-foreground tabular-nums">{mxn(p.precio)}</span>
              </div>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-3 border-t border-border pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-caption text-muted-foreground">Total · IVA incluido</span>
              <span className="text-[22px] leading-none font-semibold tracking-tight text-foreground tabular-nums">{mxn(total)}</span>
            </div>
            <button
              ref={pay}
              type="button"
              onClick={go}
              onPointerEnter={(e) => warmTurn(e.currentTarget)}
              className="press h-11 rounded-full bg-brand text-body-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {paid ? 'Nueva venta' : `Cobrar ${mxn(total)}`}
            </button>
          </div>
        </div>
      </PhoneFrame>
      <Hint>PhoneFrame · el giro sale del botón y cruza toda la pantalla, no sólo el teléfono.</Hint>
    </div>
  )
}

type Deal = { id: string; nombre: string; empresa: string; monto: number }
const DEALS: Deal[] = [
  { id: 'd1', nombre: PERSONAS[0].nombre, empresa: PERSONAS[0].empresa, monto: 184_500 },
  { id: 'd2', nombre: PERSONAS[4].nombre, empresa: PERSONAS[4].empresa, monto: 96_800 },
  { id: 'd3', nombre: PERSONAS[7].nombre, empresa: PERSONAS[7].empresa, monto: 312_000 },
]

function CrmWindow() {
  const [open, setOpen] = useState(DEALS)
  const [won, setWon] = useState<Deal[]>([])
  const rows = useRef(new Map<string, HTMLElement>())
  const goal = useRef<HTMLSpanElement>(null)
  const win = (deal: Deal) => {
    const from = rows.current.get(deal.id)
    if (!from || !goal.current) return
    fly(from, goal.current, {
      tone: 'exito',
      onLand: () => {
        setOpen((list) => list.filter((d) => d.id !== deal.id))
        setWon((list) => [deal, ...list])
      },
    })
  }
  const reset = () => (setOpen(DEALS), setWon([]))
  const sum = won.reduce((s, d) => s + d.monto, 0)
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <AppWindow
        title="CRM · Embudo del trimestre"
        toolbar={
          <button type="button" onClick={reset} className="text-caption text-muted-foreground hover:text-foreground">
            Reiniciar
          </button>
        }
        bodyClassName="grid grid-cols-1 gap-px bg-border sm:grid-cols-[1.4fr_1fr]"
      >
        <div className="flex flex-col gap-2 bg-surface p-4">
          <span className="text-caption font-medium text-muted-foreground">Propuesta enviada · {open.length}</span>
          {open.map((d) => (
            <div
              key={d.id}
              ref={(el) => void (el ? rows.current.set(d.id, el) : rows.current.delete(d.id))}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5"
            >
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-micro font-semibold text-foreground">
                {iniciales(d.nombre)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-caption font-semibold text-foreground">{d.empresa}</span>
                <span className="truncate text-micro text-muted-foreground">
                  {d.nombre} · {mxn(d.monto, true)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => win(d)}
                onPointerEnter={(e) => warmFly(e.currentTarget)}
                onFocus={(e) => warmFly(e.currentTarget)}
                className="press h-7 shrink-0 rounded-full border border-border-strong px-3 text-micro font-semibold text-foreground hover:bg-muted"
              >
                Ganar
              </button>
            </div>
          ))}
          {open.length === 0 && <span className="py-6 text-center text-caption text-faint">Sin propuestas abiertas</span>}
        </div>
        <div className="flex flex-col gap-2 bg-surface p-4">
          <span className="flex items-center justify-between text-caption font-medium text-muted-foreground">
            Ganado
            <span ref={goal} className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-ok px-2 text-micro font-semibold text-white tabular-nums">
              {won.length}
            </span>
          </span>
          <span className="text-[26px] leading-none font-semibold tracking-tight text-foreground tabular-nums">{mxnCorto(sum)}</span>
          {won.map((d) => (
            <span key={d.id} className="truncate text-micro text-muted-foreground">
              {d.empresa} · {mxn(d.monto, true)}
            </span>
          ))}
        </div>
      </AppWindow>
      <Hint>AppWindow · «Ganar» manda una gota de la fila al contador de Ganado; el trato se mueve al aterrizar.</Hint>
    </div>
  )
}

export default function Efectos(_: RouteProps) {
  return (
    <Page className="flex flex-col gap-10">
      <OriginalHead
        section="Efectos"
        title="Efectos de pantalla"
        lead="Banco de pruebas de la capa de efectos: cada tarjeta dispara un efecto sobre un mockup mínimo. Con movimiento reducido o sin WebGL2, el resultado ocurre sin animación."
      >
        <StatusPill tone="warn">Temporal</StatusPill>
      </OriginalHead>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <TurnCard />
        <PulseCard />
        <DenyCard />
        <FlyCard />
        <HoldCard />
        <ScanCard />
        <LoupeCard />
        <LockCard />
      </div>
      <section className="flex flex-col gap-6">
        <SectionHead index="Piezas" title="Marcos para los mockups" lead="PhoneFrame y AppWindow, de parts.tsx, con un efecto real adentro: el efecto es de toda la pantalla, el marco sólo da contexto." />
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-10">
          <PhonePos />
          <CrmWindow />
        </div>
      </section>
    </Page>
  )
}
