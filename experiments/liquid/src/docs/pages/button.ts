import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A button made of glass. Clear glass bends the page behind it; tinted glass takes your background colour.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "One action: a call to action, a toolbar button, a link that looks like a button.",
        "Clear glass over imagery or colour, where the bend shows."
      ],
      "avoid": [
        "An async action whose result should show on the button: use GlassActionButton.",
        "Choosing between options: use GlassTabs.",
        "Every button of a dense form: keep the glass for the action that matters."
      ]
    },
    {
      "type": "install",
      "item": "button"
    },
    {
      "type": "note",
      "text": "The button underneath is UI SDK's, so Button needs `@ui-sdk/core` and `@ui-sdk/react`. Return a Promise from `onClick` and the button stays pending until it settles: it ignores further presses and says so to screen readers. The install command adds both packages at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassButton } from '@/components/liquid-glass'\n\n<GlassButton>Get started</GlassButton>\n<GlassButton material=\"tinted\" className=\"bg-sky-500 text-white\">Save</GlassButton>\n<GlassButton asChild>\n  <Link href=\"/docs\">Read the docs</Link>\n</GlassButton>"
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-button-props",
      "title": "Every prop, side by side"
    },
    {
      "type": "p",
      "text": "One row per prop, its values next to each other: `material` (clear glass and three colours of tinted glass), `tint` in five steps from 0 to 1 over flat colour, the four of `size`, `icon` with `iconPosition`, and `pull`. The buttons of a row sit 10 px apart: hold one and pull it towards its neighbour, and the two melt into one body."
    },
    {
      "type": "demo",
      "id": "glass-button-tinted",
      "title": "Tinted colours and sizes"
    },
    {
      "type": "p",
      "text": "Colour tinted glass with a normal class such as `bg-sky-500`; the glass paints itself in that colour and adds light and shadow. A `border-*` class becomes the glass rim."
    },
    {
      "type": "demo",
      "id": "glass-button-link",
      "title": "As a link (asChild)"
    },
    {
      "type": "p",
      "text": "With `asChild` the glass goes on your single child element instead of a `<button>`: an `<a>`, a Next.js `<Link>`, a TanStack Router `<Link>`. Your element keeps its own props and navigation."
    },
    {
      "type": "demo",
      "id": "glass-button-scrim",
      "title": "Over colour with a scrim"
    },
    {
      "type": "p",
      "text": "Clear glass repaints what lies behind it: background colours, gradients and images, `<img>` and `<video>` the way the page crops them (`object-fit`), text, inline SVG icons and backdrop blur, in their stacking order. Shadows, `::before`/`::after` and conic gradients are not painted."
    },
    {
      "type": "note",
      "text": "An image from another origin must be served with CORS headers (image CDNs usually send them): the glass requests it again with CORS, and leaves it out if the server refuses."
    },
    {
      "type": "demo",
      "id": "glass-button-corners",
      "title": "Square corners"
    },
    {
      "type": "p",
      "text": "The glass takes the corners of the element it sits on. Add a `rounded-*` class and the lens, its rim and its shadow follow; the bend stays as deep as on a pill."
    },
    {
      "type": "demo",
      "id": "glass-button-pull",
      "title": "Hold and drag (pull)"
    },
    {
      "type": "p",
      "text": "A pointer that holds the button and drags away pulls it after itself. The button follows a little way through a rubber band (10 px at most on a wide button), stretches along the pull and thins across it, and swings back like gel when you let go. A button up to 72 px follows from the point it was pressed at; a wider one moves only once the pointer is past its edge. On by default (`pull={false}` keeps the button in its place), and still under reduced motion. Let go outside the button and nothing is clicked, as with any button."
    },
    {
      "type": "p",
      "text": "Two buttons that come near each other melt into one body, as two drops of liquid do: pull the round button towards the wide one above. Within reach the sides that face each other lean out, nearer still a bridge forms, and it thins and lets go as they part. They begin to melt once the gap between them is under 6 px, and join under half of that (`COHESION` in `engine.ts`). Joined, hold one and part of its light runs on into the other. Every button of the kit does it, Action Button and Button Group included; a card, a menu or a lens never melts."
    },
    {
      "type": "note",
      "text": "Speed: the kit has two, Default and Quick. Quick plays Emil Kowalski's timings; the default is the speed the glass was made with. Set it on one component with `tempo`, or for the whole page once with `setGlassTempo('quick')`; the prop wins over the page. Nothing extra to install."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "tempo",
          "type": "'default' | 'quick'",
          "default": "'default'",
          "description": "On `GlassButton`: `quick`: the label changes in 250 ms instead of about 400 (Emil Kowalski's timings). Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "material",
          "type": "'clear' | 'tinted'",
          "default": "'clear'",
          "description": "Clear bends the page; tinted uses the background colour."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg' | 'xl'",
          "default": "'md'",
          "description": "Height 32, 40, 48 or 64 px."
        },
        {
          "name": "icon",
          "type": "ReactNode",
          "description": "An icon element (e.g. a Hugeicons icon)."
        },
        {
          "name": "iconPosition",
          "type": "'start' | 'end'",
          "default": "'end'",
          "description": "Which side the icon sits on."
        },
        {
          "name": "tint",
          "type": "number",
          "default": "0.6",
          "description": "Clear glass only: how much tint covers the backdrop (0–1)."
        },
        {
          "name": "asChild",
          "type": "boolean",
          "default": "false",
          "description": "Put the glass on the single child element instead of a `<button>`."
        },
        {
          "name": "pull",
          "type": "boolean",
          "default": "true",
          "description": "Hold and drag: the button follows the pointer a little way, stretches along the pull and swings back when let go."
        },
        {
          "name": "…rest",
          "type": "button attributes",
          "description": "Passed to the button: `onClick`, `disabled`, `type`, and UI SDK's `pendingAnnouncement` and `focusableWhenDisabled`."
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
        "A real `<button>` (or your own element with `asChild`): focus, Enter and Space work as usual.",
        "The glass canvas is `aria-hidden`; only your label is announced.",
        "Icon-only buttons need an `aria-label`."
      ]
    }
  ]
}

export default page
