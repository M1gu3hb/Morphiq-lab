import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "Glass components for React. Copy a file, get exactly what the demo shows.",
  "blocks": [
    {
      "type": "p",
      "text": "Liquid Glass UI is a set of React components drawn in WebGL2. Each does one thing the others don't. There is no npm package: you copy the files into your project, and they are yours."
    },
    {
      "type": "index"
    },
    {
      "type": "h",
      "text": "How it works"
    },
    {
      "type": "list",
      "items": [
        "**One engine.** One WebGL2 context draws every glass surface on the page, in plain TypeScript files with no graphics library; only Slider, Switch and Checkbox keep a renderer of their own, a second context in the same plain WebGL2. Where a component needs behaviour (keyboard, focus, forms, ARIA), it comes from UI SDK.",
        "**Your DOM.** The glass is a canvas behind your own elements, so any router, any styling and your own markup keep working.",
        "**Free at rest.** The render loop runs only while a spring moves and stops completely when nothing does."
      ]
    },
    {
      "type": "h",
      "text": "Browser support"
    },
    {
      "type": "p",
      "text": "The glass needs WebGL2, which current desktop and mobile browsers have. Without it, or before the first frame, every component keeps its plain CSS look: never a blank box. With reduced motion the springs stand still and the badge text stops."
    },
    {
      "type": "h",
      "text": "The one rule"
    },
    {
      "type": "p",
      "text": "Copy the files verbatim. The look lives in the exact shader constants and spring values. Customise through props and class names, never by editing the engine."
    }
  ]
}

export default page
