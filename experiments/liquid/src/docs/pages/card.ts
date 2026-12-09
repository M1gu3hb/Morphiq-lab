import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A card made of frosted glass. Your content sits on it; its face blurs and tints whatever lies behind so the text stays readable, and its rim pulls it towards the centre.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A small surface of content over colour, imagery or motion: a widget, a now-playing card, a summary.",
        "One or two cards, where what is behind them is part of the design."
      ],
      "avoid": [
        "Long text and forms: the backdrop shows through. Use a plain card.",
        "A card on a flat background: there is nothing to bend.",
        "One clickable action: use GlassButton."
      ]
    },
    {
      "type": "install",
      "item": "card"
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassCard } from '@/components/liquid-glass'\n\n<GlassCard className=\"w-64 p-5\">\n  <p className=\"font-semibold\">Wednesday</p>\n  <p className=\"text-sm opacity-60\">Design review · 10:00</p>\n</GlassCard>\n\n// Something moves behind it: repaint what it bends every frame.\n<GlassCard live className=\"size-44 p-4\">…</GlassCard>\n\n// Clearer glass: no frost, less tint.\n<GlassCard blur={0} tint={0.3} className=\"w-64 p-5\">…</GlassCard>"
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-card-widgets",
      "title": "Widgets over a wallpaper"
    },
    {
      "type": "p",
      "text": "Over a still backdrop, like the wallpaper here, the card needs no `live`. Like every glass in the kit it repaints only when something changes, and draws nothing at rest. Turn `live` on only when content moves behind the card, as with the rows of colour above: the card then draws every frame while it is on screen."
    },
    {
      "type": "p",
      "text": "The rim pulls what is behind towards the card's centre, by 6.5% of the viewport, fading fast, close to the edge, so type and colour stretch along it. The face then frosts the bent picture with a 3 px blur (`blur`), makes its colours 1.5 times as vivid and covers it with a tint (`tint`): 85% white on a light page, 62% of a dark grey on a dark one. Light glass draws no line at its edge; dark glass carries a white hairline along its rim. There is no colour split or light, only a soft drop shadow. Unlike a button, the card stays still under the pointer: it holds content, it does not swell. Size and padding come from your classes, and the glass takes the card's corners: `rounded-[28px]` by default, any `rounded-*` class to change them. Text on clear glass follows the tone the glass ends up (`data-glass-tone`), so it reads on light and dark backdrops. For a coloured card, use `material=\"tinted\"` with a `bg-*` class."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "children",
          "type": "ReactNode",
          "description": "The card's content."
        },
        {
          "name": "material",
          "type": "'clear' | 'tinted'",
          "default": "'clear'",
          "description": "Clear bends what is behind; tinted uses the background colour."
        },
        {
          "name": "tint",
          "type": "number",
          "default": "0.85 / 0.62",
          "description": "Clear glass only: how much tint covers the backdrop (0–1): white on a light page (0.85), a dark grey on a dark one (0.62). Yours applies to both."
        },
        {
          "name": "blur",
          "type": "number",
          "default": "3",
          "description": "Clear glass only: how much the backdrop is frosted, in px like CSS `blur()`. `0` shows it sharp."
        },
        {
          "name": "live",
          "type": "boolean",
          "default": "false",
          "description": "Repaint the backdrop every frame, for content that moves behind the card."
        },
        {
          "name": "className",
          "type": "string",
          "description": "Size, padding, corners (`rounded-*`) and, for tinted glass, colour (`bg-*`)."
        },
        {
          "name": "…rest",
          "type": "div attributes",
          "description": "Passed to the `<div>` (`role`, `aria-label`, `onClick`…)."
        }
      ]
    },
    {
      "type": "h",
      "text": "Accessibility"
    },
    {
      "type": "list",
      "items": [
        "A plain `<div>`: when the card stands for one thing, name it (`role=\"group\"` with an `aria-label`).",
        "The glass canvas is `aria-hidden`; only your content is read.",
        "Content that moves behind it should respect reduced motion: the rows above stop."
      ]
    }
  ]
}

export default page
