import { CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState } from 'react'

import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { cx } from '@/site/ui'

import { centavos, hora } from '../mx'
import { PhoneFrame } from '../parts'
import { Ico, Pesos, RecipeSection } from './kit'
import { PATTERNS } from './meta'

// 11 · Ajustes que se guardan solos: Switch, RangeSlider y GlassSelect del kit. Cada cambio se guarda al
// momento y se ve en vivo en el ticket de ejemplo; la confirmación es un «Guardado · 13:24» discreto.
// Ningún efecto de pantalla: cambiar un ajuste es frecuente.

const CONSUMO = 420
const AZUL = '#3d7bff'

const CORTES = [
  { value: '21:00', label: 'Diario a las 21:00' },
  { value: '22:00', label: 'Diario a las 22:00' },
  { value: '23:00', label: 'Diario a las 23:00' },
  { value: 'manual', label: 'Manual' },
]

const CODE = `import { Switch } from '@/components/liquid-glass/controls/Switch'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { GlassSelect } from '@/components/liquid-glass/glass-select'

// Cada control guarda al momento; el slider, tras una pausa corta.
const guarda = (cambio: Partial<Ajustes>) => {
  setAjustes((a) => ({ ...a, ...cambio }))
  setEstado('Guardando…')
  api.guardarAjustes(cambio).then(() => setEstado(\`Guardado · \${hora()}\`))
}

<Switch label="Imprimir ticket al cobrar" description="Térmica de 80 mm"
  checked={ajustes.imprimir} onChange={(imprimir) => guarda({ imprimir })} labelSide="left" />

<RangeSlider label="Propina sugerida (%)" min={0} max={20} step={5} size="sm"
  value={ajustes.propina} onChange={(propina) => {
    setAjustes((a) => ({ ...a, propina }))    // el ticket cambia en vivo
    clearTimeout(pausa.current)
    pausa.current = window.setTimeout(() => guarda({ propina }), 500)
  }} />

<GlassSelect label="Corte de caja" className="w-full" options={CORTES}
  value={ajustes.corte} onValueChange={(corte) => corte && guarda({ corte })} />

{/* La confirmación es un texto, no un aviso ni un giro. */}
<p aria-live="polite">{estado}</p>`

export function Ajustes() {
  const [imprimir, setImprimir] = useState(true)
  const [whatsapp, setWhatsapp] = useState(false)
  const [propina, setPropina] = useState(10)
  const [corte, setCorte] = useState('22:00')
  const [estado, setEstado] = useState<{ texto: string; listo: boolean }>({ texto: 'Todo guardado', listo: true })
  const pausa = useRef(0)
  const guardando = useRef(0)
  useEffect(
    () => () => {
      window.clearTimeout(pausa.current)
      window.clearTimeout(guardando.current)
    },
    [],
  )

  /** Guarda (aquí, finge la petición) y lo dice con un texto discreto. */
  const guarda = () => {
    setEstado({ texto: 'Guardando…', listo: false })
    window.clearTimeout(guardando.current)
    guardando.current = window.setTimeout(() => setEstado({ texto: `Guardado · ${hora()}`, listo: true }), 450)
  }

  const monto = centavos((CONSUMO * propina) / 100)
  const envio = imprimir && whatsapp ? 'Se imprime y se envía por WhatsApp' : imprimir ? 'Se imprime al cobrar' : whatsapp ? 'Sólo por WhatsApp' : 'Sin ticket'

  return (
    <RecipeSection
      meta={PATTERNS.ajustes}
      code={CODE}
      file="ajustes-de-caja.tsx"
      hint="Cambia cualquier ajuste: el ticket de ejemplo responde al momento y el título dice cuándo se guardó. Nada más se mueve."
      stageClassName="sm:py-8"
    >
      <PhoneFrame label="Ajustes de la caja" time="21:47">
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
          <div className="flex items-end justify-between gap-2 px-4 pt-1 pb-3">
            <h3 className="text-[19px] leading-tight font-semibold tracking-[-0.01em] text-foreground">Ajustes</h3>
            <p aria-live="polite" className={cx('flex items-center gap-1 pb-0.5 text-micro font-medium', estado.listo ? 'text-muted-foreground' : 'text-faint')}>
              {estado.listo && <Ico icon={CheckmarkCircle02Icon} size={13} className="text-ok" />}
              {estado.texto}
            </p>
          </div>

          <div className="mx-3 flex flex-col gap-3 rounded-2xl border border-border bg-background px-3 py-3 [&>div]:flex [&>div]:w-full [&>div]:justify-between">
            <Switch
              label="Imprimir ticket al cobrar"
              description="Térmica de 80 mm"
              checked={imprimir}
              onChange={(v) => {
                setImprimir(v)
                guarda()
              }}
              labelSide="left"
              size="sm"
              color={AZUL}
            />
            <Switch
              label="Enviar por WhatsApp"
              description="Si el cliente deja su número"
              checked={whatsapp}
              onChange={(v) => {
                setWhatsapp(v)
                guarda()
              }}
              labelSide="left"
              size="sm"
              color={AZUL}
            />
          </div>

          <div className="mx-3 mt-3 rounded-2xl border border-border bg-background px-3 pt-3 pb-2">
            <RangeSlider
              label="Propina sugerida (%)"
              min={0}
              max={20}
              step={5}
              size="sm"
              value={propina}
              color={AZUL}
              startIcon="none"
              endIcon="none"
              onChange={(v) => {
                setPropina(v)
                window.clearTimeout(pausa.current)
                pausa.current = window.setTimeout(guarda, 500)
              }}
            />
          </div>

          <div className="mx-3 mt-3">
            <GlassSelect
              label={<span className="text-caption font-medium text-foreground">Corte de caja</span>}
              className="w-full"
              options={CORTES}
              value={corte}
              onValueChange={(v) => {
                if (!v) return
                setCorte(v)
                guarda()
              }}
            />
          </div>

          <div className="mx-3 mt-3 mb-2 flex flex-col gap-1 rounded-2xl border border-dashed border-border-strong px-3 py-2.5 font-mono text-micro text-muted-foreground">
            <span className="mb-0.5 font-sans font-semibold text-foreground">Así sale el ticket</span>
            <span className="flex justify-between">
              <span>Consumo</span>
              <Pesos value={CONSUMO} className="text-foreground" />
            </span>
            <span className="flex justify-between">
              <span>Propina sugerida ({propina} %)</span>
              <Pesos value={monto} className="text-foreground" />
            </span>
            <span className="flex justify-between border-t border-border pt-1 font-semibold text-foreground">
              <span>Total con propina</span>
              <Pesos value={CONSUMO + monto} />
            </span>
            <span className="mt-0.5 font-sans">
              {envio} · Corte {corte === 'manual' ? 'manual' : `a las ${corte}`}
            </span>
          </div>
        </div>
      </PhoneFrame>
    </RecipeSection>
  )
}
