import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "Related actions in one body of glass. The buttons share a single lens: point at any of them and the whole body swells.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Two to five actions on the same thing: a message toolbar, map controls, a split button.",
        "A main action with its options next to it, divided by a separator."
      ],
      "avoid": [
        "Choosing between options, where one stays selected: use Tabs.",
        "A single action: use Button.",
        "Unrelated actions: one body says they belong together."
      ]
    },
    {
      "type": "install",
      "item": "button-group"
    },
    {
      "type": "note",
      "text": "The group is a toolbar, and its behaviour (one tab stop, the arrow keys between its items, disabled items that stay reachable, ARIA) comes from UI SDK, so Button Group needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import {\n  GlassButtonGroup,\n  GlassButtonGroupItem,\n  GlassButtonGroupSeparator,\n  GlassButtonGroupText,\n} from '@/components/liquid-glass'\n\n<GlassButtonGroup aria-label=\"Message\">\n  <GlassButtonGroupItem onClick={archive}>Archive</GlassButtonGroupItem>\n  <GlassButtonGroupItem onClick={report}>Report</GlassButtonGroupItem>\n  <GlassButtonGroupSeparator />\n  <GlassButtonGroupItem aria-label=\"More\"><Ellipsis /></GlassButtonGroupItem>\n</GlassButtonGroup>"
    },
    {
      "type": "p",
      "text": "The group is the glass, and the glass is Button's, with its light and shadow. It is tinted white, on light and dark pages alike, unless you colour it. Its items are plain buttons lying in it, with no glass of their own. Do not put a Button inside: a lens within a lens bends nothing. The items get no background of their own under the pointer: the glass answers for the whole group."
    },
    {
      "type": "h",
      "text": "Together and apart"
    },
    {
      "type": "p",
      "text": "Nest groups to keep some actions in one body and others on their own. The outer group draws no glass: it only lays the inner ones out with space between them, and a group with a single item is a button standing apart."
    },
    {
      "type": "code",
      "title": "toolbar.tsx",
      "code": "<GlassButtonGroup aria-label=\"Message\">\n  <GlassButtonGroup>\n    <GlassButtonGroupItem aria-label=\"Back\" className=\"px-0\"><ArrowLeft /></GlassButtonGroupItem>\n  </GlassButtonGroup>\n  <GlassButtonGroup>\n    <GlassButtonGroupItem>Archive</GlassButtonGroupItem>\n    <GlassButtonGroupItem>Report</GlassButtonGroupItem>\n  </GlassButtonGroup>\n</GlassButtonGroup>"
    },
    {
      "type": "h",
      "text": "An icon that shows its word"
    },
    {
      "type": "p",
      "text": "Give an icon item its word with `reveal`: under the pointer, or with the keyboard's focus on it, the word comes in beside the icon and goes again after. Under a finger it comes in too, and stays a moment after the finger has lifted. The icon stays where it is; the body grows to make room for the word, in 320 ms that begin as gently as they end, and the bodies beside it move over, their glass with them. The word is the item's `aria-label` too, so it needs no other. The item is square at rest by itself: leave `px-0` out. `--glass-open: 1` on the item keeps the word shown, so a breakpoint class such as `sm:[--glass-open:1]` gives a label where there is room and an icon that shows its word where there is not. In the example above Back and Snooze are always icons, and Archive and Report are on a phone. The change is `GlassReveal` of `glass-layer.tsx` with `keep`; without it the word takes the icon's place, as in the header of a Toast list. Use it, with `GLASS_REVEAL` for the timing and `followGlass` for the glass beside it, for a button of your own."
    },
    {
      "type": "code",
      "title": "toolbar.tsx",
      "code": "<GlassButtonGroup aria-label=\"Message\">\n  <GlassButtonGroup>\n    <GlassButtonGroupItem reveal=\"Back\" onClick={back}><ArrowLeft /></GlassButtonGroupItem>\n  </GlassButtonGroup>\n  <GlassButtonGroup>\n    <GlassButtonGroupItem>Archive</GlassButtonGroupItem>\n    <GlassButtonGroupItem>Report</GlassButtonGroupItem>\n  </GlassButtonGroup>\n</GlassButtonGroup>"
    },
    {
      "type": "h",
      "text": "With a menu"
    },
    {
      "type": "p",
      "text": "For the actions that do not fit, wrap one group in a Menu and put its trigger on the three dots with `asChild`: the group's glass grows into the menu and the dots go, and it runs back the same way. The example above does it. A Dropdown Menu works the same way. See Menu and Dropdown Menu."
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-button-group-split",
      "title": "Tinted, split, text and sizes"
    },
    {
      "type": "p",
      "text": "Colour the glass with a normal class on the group, such as `bg-blue-600 text-white`; `material=\"clear\"` makes it clear glass that bends the page. A separator between a main action and a small second item makes a split button. `GlassButtonGroupText` is text that is not a button: a unit, a branch name, a count."
    },
    {
      "type": "demo",
      "id": "glass-button-group-vertical",
      "title": "Vertical"
    },
    {
      "type": "p",
      "text": "`orientation=\"vertical\"` stacks the items; the separators turn with them and the body takes corners that sit concentric with its items. For icon-only items, add `px-0` to keep them square and give each an `aria-label`."
    },
    {
      "type": "note",
      "text": "Speed: the preview above has a Default / Quick switch. Quick plays Emil Kowalski's timings; the default is the speed the glass was made with. Set it on one component with `tempo`, or for the whole page once with `setGlassTempo('quick')`; the prop wins over the page. Nothing extra to install."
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
          "description": "On `GlassButtonGroup`: `quick`: the label changes in 250 ms instead of about 400 (Emil Kowalski's timings). Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "orientation",
          "type": "'horizontal' | 'vertical'",
          "default": "'horizontal'",
          "description": "Side by side or stacked."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg'",
          "default": "'md'",
          "description": "Height of a horizontal group: 32, 40 or 48 px. The items follow."
        },
        {
          "name": "material",
          "type": "'tinted' | 'clear'",
          "default": "'tinted'",
          "description": "Tinted is white, or the colour of your own `bg-*` class; clear bends the page."
        },
        {
          "name": "tint",
          "type": "number",
          "default": "0.6",
          "description": "Clear glass only: how much tint covers the backdrop (0–1)."
        },
        {
          "name": "disabled",
          "type": "boolean",
          "default": "false",
          "description": "Stops every item from being used. They stay reachable with the arrow keys, so the group keeps its tab stop."
        },
        {
          "name": "loop",
          "type": "boolean",
          "default": "true",
          "description": "Whether the arrow keys wrap from the last item to the first. Set it on the outermost group."
        },
        {
          "name": "…rest",
          "type": "div attributes",
          "description": "Passed to the group (`aria-label`, `className`…)."
        },
        {
          "name": "GlassButtonGroupItem asChild",
          "type": "boolean",
          "default": "false",
          "description": "Render the item on its single child element (a router `<Link>`, which stays a link) instead of a `<button>`. Otherwise it takes button attributes (`onClick`, `disabled`…); a disabled item stays reachable with the arrow keys and does nothing when pressed."
        },
        {
          "name": "GlassButtonGroupItem reveal",
          "type": "string",
          "description": "The word of an item that is an icon: under the pointer or the keyboard's focus it comes in beside the icon, and goes again after; under a finger it stays a moment. It is the item's `aria-label` too, unless you give one. `--glass-open: 1` on the item keeps the word shown (`sm:[--glass-open:1]`). Not with `asChild`."
        },
        {
          "name": "GlassButtonGroupSeparator",
          "type": "className",
          "description": "A hairline between two items. It turns with the group."
        },
        {
          "name": "GlassButtonGroupText",
          "type": "span attributes",
          "description": "Text that is not a button."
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
        "The group has `role=\"toolbar\"`: name it with `aria-label` or `aria-labelledby`. A group nested in it is a `group` of the same toolbar.",
        "Tab stops in the group once, on the item focused last. The arrow keys move between the items (up and down in a vertical group), Home and End go to the first and the last, and Tab leaves.",
        "Every item is a real `<button>`: Enter and Space press it. A disabled item keeps its place among the arrow keys with `aria-disabled`, so a screen reader still finds it.",
        "Icon-only items need an `aria-label`. Separators are `role=\"separator\"`.",
        "Without WebGL2 it keeps its plain CSS colour."
      ]
    }
  ]
}

export default page
