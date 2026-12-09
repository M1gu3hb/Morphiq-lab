import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "Add components with the shadcn CLI, or copy the folder by hand.",
  "blocks": [
    {
      "type": "h",
      "text": "Requirements"
    },
    {
      "type": "list",
      "items": [
        "React 19 (Next.js 15+, Vite, TanStack Start, React Router…)",
        "Tailwind CSS v4",
        "An `@/` import alias pointing at your source folder (the shadcn default)."
      ]
    },
    {
      "type": "h",
      "text": "With the CLI"
    },
    {
      "type": "p",
      "text": "Every component page has its own command. This one installs all of them into `components/liquid-glass/`:"
    },
    {
      "type": "install",
      "item": "liquid-glass"
    },
    {
      "type": "h",
      "text": "By hand"
    },
    {
      "type": "p",
      "text": "Copy `src/components/liquid-glass/` from the repository into your project as `components/liquid-glass/`. Nothing else is needed: no npm package, no CSS file (the components inject the few rules they need)."
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassButton } from '@/components/liquid-glass'\n\nexport function Hero() {\n  return <GlassButton material=\"tinted\" className=\"bg-sky-500 text-white\">Get started</GlassButton>\n}"
    },
    {
      "type": "h",
      "text": "Dark mode"
    },
    {
      "type": "p",
      "text": "The glass reads its colours from your CSS (the nearest opaque background and the element's own colours), so it follows whatever theme system you use. Clear glass picks its text colour from the tone it ends up, so labels stay readable on light and dark backdrops alike."
    },
    {
      "type": "h",
      "text": "Next.js"
    },
    {
      "type": "p",
      "text": "The files already start with `\"use client\"`. Import them from server components as usual."
    }
  ]
}

export default page
