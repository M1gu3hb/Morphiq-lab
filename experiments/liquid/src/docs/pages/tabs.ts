import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A segmented control whose selection travels as a glass lens.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Switching a view or a range in place: Day / Week / Month, List / Grid.",
        "Two to five short options."
      ],
      "avoid": [
        "Navigating between pages: use links.",
        "Long lists of options: use a select."
      ]
    },
    {
      "type": "install",
      "item": "tabs"
    },
    {
      "type": "note",
      "text": "The behaviour (one tab stop, arrow keys, a hidden radio per option for forms) comes from UI SDK's segmented control, so Tabs needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassTabs } from '@/components/liquid-glass'\n\nconst [view, setView] = useState('week')\n\n<GlassTabs\n  aria-label=\"Range\"\n  value={view}\n  onValueChange={setView}\n  options={[\n    { value: 'day', label: 'Day' },\n    { value: 'week', label: 'Week' },\n  ]}\n/>"
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-tabs-icons",
      "title": "With icons"
    },
    {
      "type": "p",
      "text": "When the selection changes, the highlight leaves its option, becomes clear glass that bends the labels it passes, and settles as a flat pill again. Press and hold, and the glass opens where the press lands: on the selected option the lens opens in place; on another, glass grows out of the press while the highlight fades, and settles there when you let go. Drag it and release to choose."
    },
    {
      "type": "h",
      "text": "Your own markup"
    },
    {
      "type": "p",
      "text": "Already have tabs (Radix Tabs, your own radio group)? Put the lens on them with `GlassLens`, which ships with GlassTabs:"
    },
    {
      "type": "list",
      "items": [
        "The container is `relative isolate` and `<GlassLens value={value} />` is its first child.",
        "Options carry `role=\"radio\"` or `role=\"tab\"` (Radix Tabs works as is)",
        "The selected option contains the resting highlight, marked `data-glass-highlight`. Its background colour is the lens colour and its corners are the lens corners: `rounded-full` travels as a pill, `rounded-lg` as a rounded rectangle.",
        "Hide the highlight while the lens moves: `[[data-glass-moving]_&]:opacity-0`.",
        "Under the lens a label reads in the selected colour, cut to the shape of the glass; give the selected label its unselected colour while the lens is away from it with `[[data-glass-traveling]_&]:…`, and leave colour transitions off the labels."
      ]
    },
    {
      "type": "demo",
      "id": "glass-tabs-custom",
      "title": "A billing switch with GlassLens"
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "options",
          "type": "{ value, label, icon?, aria-label? }[]",
          "description": "The segments."
        },
        {
          "name": "value",
          "type": "string | null",
          "description": "Selected value (controlled)."
        },
        {
          "name": "onValueChange",
          "type": "(value) => void",
          "description": "Called with the new value."
        },
        {
          "name": "aria-label",
          "type": "string",
          "description": "Required: names the group for screen readers."
        },
        {
          "name": "name",
          "type": "string",
          "description": "Submits the selected value under this name with the form around it."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg'",
          "default": "'md'",
          "description": "Segment height 28, 32 or 40 px."
        },
        {
          "name": "highlightClassName",
          "type": "string",
          "default": "'bg-white dark:bg-neutral-700'",
          "description": "Classes of the resting pill; its background is the lens colour."
        },
        {
          "name": "GlassLens value",
          "type": "string | number | null",
          "description": "Your own markup: the selected value; any change moves the lens."
        },
        {
          "name": "GlassLens disabled",
          "type": "boolean",
          "default": "false",
          "description": "No lens; the highlight simply jumps."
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
        "Radiogroup pattern: one tab stop, arrow keys move the selection.",
        "Icon-only options take an `aria-label` each.",
        "With reduced motion the pill simply jumps."
      ]
    }
  ]
}

export default page
