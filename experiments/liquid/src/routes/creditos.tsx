import { Page } from '../site/layout'
import { PageHead } from '../site/chrome'

// A quién se le debe cada pieza. Todo lo de terceros conserva su licencia; el texto completo viaja con el sitio.

const CREDITS = [
  {
    name: 'Liquid Glass UI',
    who: 'Bilal Abdullah Gürşen',
    license: 'MIT',
    href: 'https://github.com/bilalgursen/liquid-glass',
    what: 'El kit completo: el motor WebGL2, la foto del DOM, todos los componentes, sus demos, sus textos de documentación (aquí traducidos) y sus laboratorios. Copiado sin cambios desde el commit 476bd84 (versión 3.2.11).',
  },
  {
    name: 'Distortion Waves',
    who: 'Jakub Antalik',
    license: 'MIT',
    href: 'https://libraries.dev/waves',
    what: 'La ola que cruza la pantalla en cada giro (glass-wave-model.ts y glass-wave-renderer.ts, dentro del kit).',
  },
  {
    name: 'glimm',
    who: 'Noman Ijaz',
    license: 'MIT',
    href: 'https://glimm.dev',
    what: 'El movimiento de la página que se inclina, recibe el golpe y deja pasar la banda: Sweep, la inclinación de los avisos y el cambio de tema vienen de sus demos.',
  },
  {
    name: '@ui-sdk/core y @ui-sdk/react',
    who: 'UI SDK',
    license: 'Apache-2.0',
    href: 'https://www.npmjs.com/package/@ui-sdk/core',
    what: 'Los primitivos accesibles de Tabs, Dialog, Menu, Popover, Select y Search.',
  },
  { name: 'React', who: 'Meta', license: 'MIT', href: 'https://react.dev', what: 'La interfaz.' },
  { name: 'Tailwind CSS', who: 'Tailwind Labs', license: 'MIT', href: 'https://tailwindcss.com', what: 'Los estilos.' },
  { name: 'NumberFlow', who: 'Maxwell Barvian', license: 'MIT', href: 'https://number-flow.barvian.me', what: 'Los números que ruedan.' },
  { name: 'Hugeicons', who: 'Hugeicons', license: 'MIT', href: 'https://hugeicons.com', what: 'Los íconos (colección gratuita).' },
  { name: 'Geist, Michroma y JetBrains Mono', who: 'Vercel, Vernon Adams, JetBrains', license: 'OFL-1.1', href: 'https://fonts.google.com', what: 'La tipografía de Morphiq.' },
] as const

export default function Creditos() {
  return (
    <Page>
      <div className="flex max-w-[860px] flex-col gap-12">
        <PageHead
          eyebrow="Créditos y licencias"
          title="De quién es cada cosa"
          lead="Liquid Animations es un laboratorio de Morphiq construido sobre trabajo abierto. El vidrio no es nuestro: es de su autor, con licencia MIT, y aquí va tal cual. Lo nuestro es el laboratorio, la traducción y las ideas para punto de venta, CRM y apps."
        />
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {CREDITS.map((c) => (
            <li key={c.name} className="flex flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:gap-8">
              <div className="flex w-full shrink-0 flex-col gap-1 sm:w-[260px]">
                <a href={c.href} target="_blank" rel="noreferrer" className="text-[17px] font-semibold tracking-[-0.01em] text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground">
                  {c.name}
                </a>
                <span className="text-body-sm text-muted-foreground">{c.who}</span>
                <span className="w-fit rounded-md border border-border px-1.5 py-px font-mono text-micro text-faint">{c.license}</span>
              </div>
              <p className="text-body text-muted-foreground">{c.what}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-3 text-body-sm text-muted-foreground">
          <p>
            El aviso de licencia MIT de Liquid Glass UI viaja con el sitio en{' '}
            <a className="text-foreground underline decoration-border-strong underline-offset-4" href="/liquid/assets/LICENSE-liquid-glass.txt">
              LICENSE-liquid-glass.txt
            </a>{' '}
            y al inicio de cada archivo JavaScript. Los archivos del kit dicen «COPY VERBATIM»: así se copiaron.
          </p>
          <p>Morphiq no está afiliado con Apple ni con los autores de las piezas de arriba. «Liquid Glass» se usa aquí sólo para describir el estilo.</p>
        </div>
      </div>
    </Page>
  )
}
