import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A small surface its button unfolds into, right where the button is: the button lets go of its label, its glass grows over it into the popover and settles, and closing folds it back.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A little more about one control, or a few choices for it, without leaving the page: a reminder time, a colour, a short field.",
        "Content that belongs to the button and should come out of it and go back into it."
      ],
      "avoid": [
        "A plain list of actions: use Dropdown Menu. Picking a value for a form: use Select.",
        "A hint shown on hover: the button is hidden while the popover is out, so it must be pressed."
      ]
    },
    {
      "type": "install",
      "item": "popover"
    },
    {
      "type": "note",
      "text": "The behaviour (the top layer, positioning, focus, Escape, the outside press, ARIA) comes from UI SDK, so Popover needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import {\n  GlassPopover,\n  GlassPopoverClose,\n  GlassPopoverContent,\n  GlassPopoverTitle,\n  GlassPopoverTrigger,\n} from '@/components/liquid-glass/glass-popover'\n\n<GlassPopover>\n  <GlassPopoverTrigger>Remind me</GlassPopoverTrigger>\n  <GlassPopoverContent>\n    <GlassPopoverTitle>Remind me</GlassPopoverTitle>\n    <GlassPopoverClose onClick={() => remind('hour')}>In an hour</GlassPopoverClose>\n    <GlassPopoverClose onClick={() => remind('tomorrow')}>Tomorrow morning</GlassPopoverClose>\n  </GlassPopoverContent>\n</GlassPopover>"
    },
    {
      "type": "p",
      "text": "The popover settles around the button, the button in its middle (`over=\"edge\"` grows it from the button's own edge instead, downwards unless `side` says otherwise). Around the button it stays where it is instead of flipping, so keep the button away from the top and bottom of the screen. Opening, the label goes and a surface comes out of the button, in its own frosted glass from the first frame; its own weight throws it a little way and it comes up into place from below (`from=\"top\"` on `GlassPopover`: down from above), it lands a little past its size and settles, and its corners come last. The content is inside from the start, moves with the glass on both sides, and fades up and sharpens as the glass arrives. The press's light grows with it and reaches the content, and the shadow goes along. Closing is a calmer motion of its own: the content fades first, the surface slides back into the button and slows as it lands, and the button swells a little as it takes it while its label comes back letter by letter. A press on a Close part lights the surface where it lands, and that light goes into the button with it and fades there. While it is out the button is hidden, so it closes by a press outside, Escape or a Close part."
    },
    {
      "type": "h",
      "text": "Your own surface"
    },
    {
      "type": "p",
      "text": "The motion is `GlassPopup`'s second way out, and it is not tied to a popover. For a surface of your own, `useGlassPopup({ opening: 'morph' })` turns any control into what it opens (a menu, say); the surface should lie over its control, so give its content a negative `sideOffset`, the control's height:"
    },
    {
      "type": "code",
      "title": "menu.tsx",
      "code": "import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from '@/components/liquid-glass'\n\nconst popup = useGlassPopup({ opening: 'morph' })\n\n<MenuTrigger data-glass-host className=\"rounded-full px-5 h-12 bg-white/60 dark:bg-white/10\">\n  <GlassPopupAnchor popup={popup} />\n  <span>Actions</span>\n</MenuTrigger>\n<MenuContent data-glass-popup data-glass-skip sideOffset={-48} className=\"rounded-3xl p-1.5\">\n  <GlassPopupSurface popup={popup} />\n  <div data-glass-list>\n    <MenuItem>Rename</MenuItem>\n    <MenuItem>Duplicate</MenuItem>\n  </div>\n</MenuContent>"
    },
    {
      "type": "list",
      "items": [
        "What rides the glass is the element marked `data-glass-list` (or `role=\"menu\"` / `role=\"listbox\"`) inside the content: wrap your content in one.",
        "The control keeps its place while the surface is out, with its label hidden: it is the surface now.",
        "The surface takes its corners from the content's own `rounded-*` class."
      ]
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
          "description": "On `GlassPopover`: `quick`: it opens in 250 ms and closes in 200 (Emil Kowalski's timings), the same motion played faster. Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "open / defaultOpen / onOpenChange",
          "type": "boolean / boolean / (open: boolean) => void",
          "description": "On `GlassPopover`: control the popover yourself, or let it keep its own state."
        },
        {
          "name": "modal",
          "type": "boolean | 'trap-focus'",
          "default": "false",
          "description": "`false` leaves the page usable, and focus leaving the popover closes it; `true` makes the page inert."
        },
        {
          "name": "GlassPopoverTrigger className",
          "type": "string",
          "description": "Classes for the button: 3rem tall with Button's glass by default. Any height works: the popover follows it."
        },
        {
          "name": "from",
          "type": "'bottom' | 'top'",
          "default": "'bottom'",
          "description": "On `GlassPopover`: which way the popover comes into place. `bottom`: the button is thrown up and the popover comes up from below. `top`: the button is thrown down and it comes down from above."
        },
        {
          "name": "GlassPopoverContent over",
          "type": "'center' | 'edge'",
          "default": "'center'",
          "description": "Where it lies over the button: around it, the button in its middle, or from the button's own edge."
        },
        {
          "name": "GlassPopoverContent side / align",
          "type": "'top' | 'bottom' / 'start' | 'center' | 'end'",
          "default": "'bottom' / 'center'",
          "description": "`side`, with `over=\"edge\"`: which way it grows from the button (down or up); it flips when there is no room. `align`: how it lines up with the button."
        },
        {
          "name": "GlassPopoverContent sideOffset",
          "type": "number",
          "description": "Place it yourself. Left out, the popover lies over the button as `over` says."
        },
        {
          "name": "GlassPopoverContent className",
          "type": "string",
          "description": "Classes for the popover: `w-72`, `rounded-[26px]`, `p-4` by default."
        },
        {
          "name": "GlassPopoverTitle / GlassPopoverDescription",
          "type": "className",
          "description": "Name the popover and say what it is for."
        },
        {
          "name": "GlassPopoverClose variant",
          "type": "'quiet' | 'solid'",
          "default": "'quiet'",
          "description": "A soft button in the popover's own tone, or the main action. It closes the popover; `onClick` runs as it does."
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
        "A button with `aria-expanded` that opens a `dialog` named by its title.",
        "Focus moves into the popover as it opens. Escape, a press outside, focus leaving and every Close part close it, and focus returns to the button.",
        "An icon-only button needs an `aria-label`.",
        "With reduced motion the popover opens and closes at once. Without WebGL2 it is a plain frosted panel."
      ]
    }
  ]
}

export default page
