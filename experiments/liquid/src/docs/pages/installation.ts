import type { PageBody } from '../catalog'

// Texto de Liquid Glass UI (src/docs/content.ts del repositorio original), traducido al español.
const page: PageBody = {
  "description": "Agrega componentes con la CLI de shadcn o copia la carpeta a mano.",
  "blocks": [
    {
      "type": "h",
      "text": "Requisitos"
    },
    {
      "type": "list",
      "items": [
        "React 19 (Next.js 15+, Vite, TanStack Start, React Router…)",
        "Tailwind CSS v4",
        "Un alias de importación `@/` que apunte a tu carpeta de código fuente (el valor por defecto de shadcn)."
      ]
    },
    {
      "type": "h",
      "text": "Con la CLI"
    },
    {
      "type": "p",
      "text": "Cada página de componente tiene su propio comando. Éste los instala todos en `components/liquid-glass/`:"
    },
    {
      "type": "install",
      "item": "liquid-glass"
    },
    {
      "type": "h",
      "text": "A mano"
    },
    {
      "type": "p",
      "text": "Copia `src/components/liquid-glass/` del repositorio a tu proyecto como `components/liquid-glass/`. No hace falta nada más: ni paquete de npm ni archivo CSS (los componentes inyectan las pocas reglas que necesitan)."
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassButton } from '@/components/liquid-glass'\n\nexport function Hero() {\n  return <GlassButton material=\"tinted\" className=\"bg-sky-500 text-white\">Comenzar</GlassButton>\n}"
    },
    {
      "type": "h",
      "text": "Modo oscuro"
    },
    {
      "type": "p",
      "text": "El vidrio lee sus colores de tu CSS (el fondo opaco más cercano y los colores del propio elemento), así que sigue cualquier sistema de temas que uses. El vidrio transparente elige el color de su texto según el tono que termina teniendo, así que las etiquetas se leen bien tanto sobre fondos claros como oscuros."
    },
    {
      "type": "h",
      "text": "Next.js"
    },
    {
      "type": "p",
      "text": "Los archivos ya empiezan con `\"use client\"`. Impórtalos desde componentes de servidor como siempre."
    }
  ]
}

export default page
