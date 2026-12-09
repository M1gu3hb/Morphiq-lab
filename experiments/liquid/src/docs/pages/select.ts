import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A select whose list swells out of its button as one body of glass, holds on by a neck that stretches and snaps, and closes by the same motion played backwards.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Picking one option from a short list that should stay out of the way until asked for.",
        "A form field: the value is submitted under `name`."
      ],
      "avoid": [
        "Two to five options that fit on one line: use Tabs.",
        "An on/off setting: use Switch.",
        "Several of these on one screen: one stretching list is a moment, a form full of them is noise."
      ]
    },
    {
      "type": "install",
      "item": "select"
    },
    {
      "type": "note",
      "text": "The behaviour (keyboard, typeahead, focus, positioning, ARIA) comes from UI SDK, so Select needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassSelect } from '@/components/liquid-glass/glass-select'\n\nconst [speed, setSpeed] = useState<string | null>(null)\n\n<GlassSelect\n  label=\"Delivery\"\n  placeholder=\"Choose a speed\"\n  value={speed}\n  onValueChange={setSpeed}\n  options={[\n    { value: 'standard', label: 'Standard' },\n    { value: 'express', label: 'Express' },\n    { value: 'pickup', label: 'Pickup', disabled: true },\n  ]}\n/>"
    },
    {
      "type": "p",
      "text": "Opening, the list swells out of the whole button, the neck between them stretches and snaps, both halves take the jolt and the options arrive one after another. Closing is the opening played backwards, frame for frame; reopen it on the way and it carries on from there. The button wears Button's glass, with its light and shadow. Once the neck lets go, the list settles into Card's frost with no light of its own: a thin line draws its edge and a soft shadow lifts it off the page. The glass is clear, so it needs something behind it to bend."
    },
    {
      "type": "h",
      "text": "Your own popup"
    },
    {
      "type": "p",
      "text": "The stretch is not tied to a select. `GlassPopup`, which ships with it, puts the same motion on any control and the surface it opens (a menu, a popover):"
    },
    {
      "type": "code",
      "title": "menu.tsx",
      "code": "import { GlassPopupAnchor, GlassPopupSurface, useGlassPopup } from '@/components/liquid-glass'\n\nconst popup = useGlassPopup()\n\n<MenuTrigger data-glass-host className=\"rounded-full px-5 h-12 bg-white/60 dark:bg-white/10\">\n  <GlassPopupAnchor popup={popup} />\n  Options\n</MenuTrigger>\n<MenuContent data-glass-popup data-glass-skip sideOffset={12} className=\"rounded-3xl p-1.5\">\n  <GlassPopupSurface popup={popup} />\n  <div role=\"menu\">\n    <MenuItem style={{ '--glass-i': 0 }}>Rename</MenuItem>\n    <MenuItem style={{ '--glass-i': 1 }}>Duplicate</MenuItem>\n  </div>\n</MenuContent>"
    },
    {
      "type": "list",
      "items": [
        "`GlassPopupAnchor` is the first child of the control (marked `data-glass-host`); `GlassPopupSurface` is the first child of the content (marked `data-glass-popup`).",
        "The content carries `data-open` while open and `data-ending-style` while it closes, and stays mounted until its animations finish: UI SDK's popups do this.",
        "Items are `role=\"option\"`, `role=\"menuitem\"` or `data-glass-item`; `--glass-i` is each one's place in the queue.",
        "The surface takes its corners from the content's own `rounded-*` class; leave about 12 px between it and the control for the neck."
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
          "description": "On `GlassSelect`: `quick`: it opens in 250 ms and closes in 200 (Emil Kowalski's timings), the same motion played faster. Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "label",
          "type": "ReactNode",
          "description": "The field's label, tied to the button."
        },
        {
          "name": "options",
          "type": "{ value: string; label: ReactNode; disabled?: boolean }[]",
          "description": "The choices, in order."
        },
        {
          "name": "value",
          "type": "string | null",
          "description": "The selected value (controlled). `null` = nothing selected."
        },
        {
          "name": "defaultValue",
          "type": "string | null",
          "description": "The starting value when the select keeps its own state."
        },
        {
          "name": "onValueChange",
          "type": "(value: string | null) => void",
          "description": "Called with the new value."
        },
        {
          "name": "placeholder",
          "type": "string",
          "description": "Shown on the button while nothing is selected."
        },
        {
          "name": "name",
          "type": "string",
          "description": "Submits the value with a form under this name."
        },
        {
          "name": "disabled",
          "type": "boolean",
          "default": "false",
          "description": "Dimmed and not interactive."
        },
        {
          "name": "className",
          "type": "string",
          "description": "Classes for the field (label and button); it is 16rem wide by default."
        },
        {
          "name": "useGlassPopup({ matchWidth })",
          "type": "boolean",
          "default": "false",
          "description": "Your own popup: keep the surface exactly as wide as its control."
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
        "A `combobox` button that opens a `listbox` (the WAI-ARIA select pattern), labelled by `label`.",
        "Arrow keys, Home and End move through the options, typing a letter jumps to a match, Enter selects, Escape closes and returns focus to the button. Disabled options are skipped.",
        "With reduced motion the list opens and closes at once, with no stretch or jolt.",
        "Without WebGL2 it is a plain frosted list."
      ]
    }
  ]
}

export default page
