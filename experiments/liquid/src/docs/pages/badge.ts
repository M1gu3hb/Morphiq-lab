import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A small glass badge with its text flowing through the lens.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "One short word on a card or a tab: New, Beta, Live."
      ],
      "avoid": [
        "Counts or status that must be read at a glance: the text is moving.",
        "Several on one screen: the motion competes."
      ]
    },
    {
      "type": "install",
      "item": "badge"
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassBadge } from '@/components/liquid-glass'\n\n<div className=\"relative\">\n  <Card />\n  <GlassBadge className=\"absolute -top-2 -right-2\">New</GlassBadge>\n</div>"
    },
    {
      "type": "h",
      "text": "Behaviour"
    },
    {
      "type": "p",
      "text": "The text is drawn beneath the glass, so the rim bends the letters as they pass. Whatever sits behind the badge shows through, softly blurred. Hovering the badge's positioned parent speeds the flow up. Colour it with `bg-*` and `text-*`. With `tint` at 0.6 or below the glass counts as clear, and its rim mirrors the colours around it."
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-badge-colors",
      "title": "Your colours"
    },
    {
      "type": "p",
      "text": "The badge takes its colour from its own classes: `bg-*` is the glass, `text-*` the text that flows through it, and `dotColor` the square between repeats. Hover speeds up only the badge whose positioned parent is under the pointer."
    },
    {
      "type": "demo",
      "id": "glass-badge-palette",
      "title": "A palette"
    },
    {
      "type": "p",
      "text": "Any `bg-*` works as the glass. Pair it with a `text-*` that reads on it (dark text on amber, white on the rest) and a `dotColor` a shade away from the text. They sit side by side here only to compare: in a product, keep to one badge per view."
    },
    {
      "type": "demo",
      "id": "glass-badge-product",
      "title": "On a product, for a sale"
    },
    {
      "type": "p",
      "text": "A rose badge hangs off the corner of the cover. Half of it is over the yellow and half over the page, so the glass shows both."
    },
    {
      "type": "demo",
      "id": "glass-badge-dock",
      "title": "On a dock item"
    },
    {
      "type": "p",
      "text": "Put the badge inside the button and give the button `relative`: the orange badge then speeds up when that item is hovered, not the whole dock."
    },
    {
      "type": "demo",
      "id": "glass-badge-tint",
      "title": "Clearer glass over colour"
    },
    {
      "type": "p",
      "text": "`tint` is how much of the badge colour covers what is behind it. At the default `0.82` the badge reads as a solid colour; lower it over a colourful backdrop and the backdrop shows in the glass, softly blurred. `speed` is the pace at rest, in loops per second. The badge is 64 px wide by default: widen it with a `w-*` class for a longer word."
    },
    {
      "type": "demo",
      "id": "glass-badge-inline",
      "title": "Inline, next to a label"
    },
    {
      "type": "p",
      "text": "Without a position class the badge sits in the line like any inline element. Give the row `relative` so the hover that speeds the text up belongs to that row."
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
          "type": "string",
          "description": "The text: one short word."
        },
        {
          "name": "dotColor",
          "type": "string",
          "default": "currentColor",
          "description": "Separator colour between repeats."
        },
        {
          "name": "speed",
          "type": "number",
          "default": "0.4",
          "description": "Loops per second at rest."
        },
        {
          "name": "tint",
          "type": "number",
          "default": "0.82",
          "description": "Opacity of the badge colour over the backdrop."
        },
        {
          "name": "className",
          "type": "string",
          "description": "Position and colour (`bg-*`, `text-*`)."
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
        "The text is announced once, not as a loop.",
        "With reduced motion the text stands still, centred."
      ]
    }
  ]
}

export default page
