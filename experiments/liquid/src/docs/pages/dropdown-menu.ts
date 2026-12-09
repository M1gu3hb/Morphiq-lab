import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A menu of actions that swells out of the control that opens it as one body of glass: a button of its own, or a whole Button Group.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A handful of actions on one thing, kept out of the way until asked for: Rename, Duplicate, Delete.",
        "The overflow of a Button Group: the three dots at its end."
      ],
      "avoid": [
        "Picking a value that stays selected: use Select.",
        "Two or three actions that fit on screen: show them in a Button Group.",
        "Several of these on one screen: one stretching list is a moment, many are noise."
      ]
    },
    {
      "type": "install",
      "item": "dropdown-menu"
    },
    {
      "type": "note",
      "text": "The behaviour (keyboard, typeahead, focus, positioning, ARIA) comes from UI SDK, so Dropdown Menu needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import {\n  GlassDropdownMenu,\n  GlassDropdownMenuContent,\n  GlassDropdownMenuItem,\n  GlassDropdownMenuSeparator,\n  GlassDropdownMenuTrigger,\n} from '@/components/liquid-glass/glass-dropdown-menu'\n\n<GlassDropdownMenu over=\"center\">\n  <GlassDropdownMenuTrigger>Options</GlassDropdownMenuTrigger>\n  <GlassDropdownMenuContent>\n    <GlassDropdownMenuItem onSelect={rename}>Rename</GlassDropdownMenuItem>\n    <GlassDropdownMenuItem onSelect={duplicate}>Duplicate</GlassDropdownMenuItem>\n    <GlassDropdownMenuSeparator />\n    <GlassDropdownMenuItem destructive onSelect={remove}>Delete</GlassDropdownMenuItem>\n  </GlassDropdownMenuContent>\n</GlassDropdownMenu>"
    },
    {
      "type": "p",
      "text": "With `over=\"center\"` on `GlassDropdownMenu`, the button itself unfolds into the menu, which settles around it with the button in its middle: Popover's opening. `over=\"edge\"` grows it from the button's own edge instead, and `from=\"bottom\"` brings it up from below where it comes down from above by default. Closing folds it back into the button. The menu stays where it is instead of flipping, so keep the button away from the top and bottom of the screen. The trigger wears Button's clear glass, so it needs something behind it to bend."
    },
    {
      "type": "h",
      "text": "Opening on a neck"
    },
    {
      "type": "p",
      "text": "Leave `over` out for Select's motion: the list swells out of the whole trigger, the neck between them stretches and snaps, and the items arrive one after another; closing plays it backwards. It flips when there is no room."
    },
    {
      "type": "demo",
      "id": "glass-dropdown-menu-stretch",
      "title": "A list that stretches out of its button"
    },
    {
      "type": "h",
      "text": "Out of a Button Group"
    },
    {
      "type": "p",
      "text": "Wrap one group and the content in the menu, and put the trigger on one of the group's items with `asChild`. The whole group is then the anchor: the menu comes out of its body and takes its colour, white included. Wrap only the group that opens the menu."
    },
    {
      "type": "code",
      "title": "toolbar.tsx",
      "code": "<GlassDropdownMenu over=\"center\">\n  <GlassButtonGroup>\n    <GlassDropdownMenuTrigger asChild>\n      <GlassButtonGroupItem aria-label=\"More\" className=\"px-0\"><Ellipsis /></GlassButtonGroupItem>\n    </GlassDropdownMenuTrigger>\n  </GlassButtonGroup>\n  <GlassDropdownMenuContent>\n    <GlassDropdownMenuItem>Mark as read</GlassDropdownMenuItem>\n    <GlassDropdownMenuItem destructive>Delete</GlassDropdownMenuItem>\n  </GlassDropdownMenuContent>\n</GlassDropdownMenu>"
    },
    {
      "type": "demo",
      "id": "glass-dropdown-menu-group",
      "title": "The three dots of a toolbar"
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
          "description": "On `GlassDropdownMenu`: `quick`: it opens in 250 ms and closes in 200 (Emil Kowalski's timings), the same motion played faster. Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "open / defaultOpen / onOpenChange",
          "type": "boolean / boolean / (open: boolean) => void",
          "description": "On `GlassDropdownMenu`: control the menu yourself, or let it keep its own state."
        },
        {
          "name": "over",
          "type": "'center' | 'edge'",
          "description": "On `GlassDropdownMenu`: the button unfolds into the menu. `center`: the menu settles around it. `edge`: it grows from the button's own edge, away from it. Left out, the list swells out of the control on a neck."
        },
        {
          "name": "from",
          "type": "'top' | 'bottom'",
          "default": "'top'",
          "description": "On `GlassDropdownMenu`, with `over`: which way the menu comes into place. `top`: the button is thrown down and the menu comes down from above. `bottom`: the other way up."
        },
        {
          "name": "GlassDropdownMenuTrigger asChild",
          "type": "boolean",
          "default": "false",
          "description": "Put the trigger on its single child (a `GlassButtonGroupItem`) instead of a glass button of its own."
        },
        {
          "name": "GlassDropdownMenuContent side / align",
          "type": "'top' | 'bottom' / 'start' | 'center' | 'end'",
          "default": "'bottom' / 'center'",
          "description": "Where the list opens against the trigger: below and centred by default. It flips when there is no room."
        },
        {
          "name": "GlassDropdownMenuContent sideOffset",
          "type": "number",
          "default": "12",
          "description": "The gap between the control and the list, where the neck stretches. With `over=\"center\"`, passing it places the menu yourself."
        },
        {
          "name": "GlassDropdownMenuItem onSelect",
          "type": "() => void",
          "description": "Runs when the item is pressed; the menu then closes (`closeOnSelect={false}` keeps it open)."
        },
        {
          "name": "GlassDropdownMenuItem destructive",
          "type": "boolean",
          "default": "false",
          "description": "Paints the item red, for Delete."
        },
        {
          "name": "GlassDropdownMenuItem disabled",
          "type": "boolean",
          "default": "false",
          "description": "Dimmed and skipped by the keyboard."
        },
        {
          "name": "GlassDropdownMenuSeparator",
          "type": "className",
          "description": "A hairline between items."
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
        "A button with `aria-haspopup` that opens a `menu` of `menuitem`s (the WAI-ARIA menu button pattern).",
        "Arrow keys, Home and End move through the items, typing a letter jumps to a match, Enter runs the item, Escape closes and returns focus to the trigger.",
        "An icon-only trigger needs an `aria-label`.",
        "With reduced motion the list opens and closes at once. Without WebGL2 it is a plain frosted list."
      ]
    }
  ]
}

export default page
