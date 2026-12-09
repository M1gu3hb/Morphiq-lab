import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A search field that looks in several layers at once. Left empty, it lets its layers bud off its end as droplets; typed in, they melt back and the field grows down into its results.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Finding one thing among several kinds of things from a single field: apps, files, people, actions.",
        "A command palette that lives on the page instead of in a dialog.",
        "Sources that answer at different speeds: each layer joins the list when it is ready."
      ],
      "avoid": [
        "Picking a value for a form: use Select.",
        "A handful of known actions: use Menu or Dropdown Menu.",
        "Filtering one list of one kind of thing: a plain input does it. The layers are the point here."
      ]
    },
    {
      "type": "install",
      "item": "search"
    },
    {
      "type": "note",
      "text": "The behaviour (the list, the highlight and arrow keys, Enter, the announcements, ARIA) comes from UI SDK's Command, so Search needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassSearch } from '@/components/liquid-glass/glass-search'\n\n<GlassSearch\n  label=\"Search\"\n  placeholder=\"Search\"\n  className=\"w-full max-w-md\"\n  onAction={(item, layer) => open(layer.value, item.value)}\n  layers={[\n    {\n      value: 'apps',\n      label: 'Apps',\n      icon: <LayoutGrid />,\n      items: [\n        { value: 'notes', label: 'Notes' },\n        { value: 'quran', label: 'Quran' },\n      ],\n    },\n    {\n      value: 'people',\n      label: 'People',\n      icon: <Users />,\n      items: [{ value: 'muadh', label: 'Muadh ibn Jabal', description: 'Teacher of Yemen' }],\n    },\n  ]}\n/>"
    },
    {
      "type": "p",
      "text": "Left empty under focus or the pointer for two seconds, the field pulls its end back and its layers come out of it as one string of droplets: small at first, growing as they spread, the nearest pinching off where it belongs, then each of the others letting go of the next. Their icons ride with them and, in order, fade up, grow from their centre and clear out of a blur as they land. Type, and the droplets melt back in one quick motion, the best match completes what you typed, and the field grows down into its results; empty it and the glass shuts over them from below, softly, on a spring with some weight. It is one body of glass from start to end, shaded for the height it has at rest, with a hairline of dark on its very edge. Its face is frosted and takes only a little of the kit's light; its rim keeps the light, which leans towards the pointer as it moves around the field, and its shadow is Card's. The glass is clear, so it needs something behind it to bend."
    },
    {
      "type": "h",
      "text": "Layers"
    },
    {
      "type": "p",
      "text": "A layer is a kind of thing to look in. Give it `items` when you have them up front: typing ranks them (the start of the label first, then the start of a word, then anywhere, then `keywords`), without case or accents. Give it `search` when the answer takes a while: it is called with what was typed and aborted when that changes, and what it resolves with joins the list when it arrives. Layers that answered line up as chips above the results. Press a droplet or a chip and the field looks in that layer alone; it shows in the field, and Backspace in the empty field lets it go. Up to four layers bud off as droplets, as many as leave the field at least 120px to type in; any others show only as chips."
    },
    {
      "type": "code",
      "title": "layers.tsx",
      "code": "const layers: GlassSearchLayer[] = [\n  // Known up front: ranked as you type.\n  { value: 'apps', label: 'Apps', icon: <LayoutGrid />, items: apps },\n  // Takes a while: joins the list when it resolves.\n  {\n    value: 'files',\n    label: 'Files',\n    icon: <Folder />,\n    search: async (query, signal) => {\n      const response = await fetch(`/api/files?q=${encodeURIComponent(query)}`, { signal })\n      return response.json()\n    },\n  },\n]"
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
          "description": "On `GlassSearch`: `quick`: it opens in 250 ms and closes in 200 (Emil Kowalski's timings), the same motion played faster. Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "layers",
          "type": "GlassSearchLayer[]",
          "description": "What the field looks in, in order: `{ value, label, icon, items?, search? }`."
        },
        {
          "name": "layers[].items",
          "type": "{ value: string; label: string; description?: string; icon?: ReactNode; keywords?: string[]; disabled?: boolean }[]",
          "description": "Results known up front. Typing ranks them."
        },
        {
          "name": "layers[].search",
          "type": "(query: string, signal: AbortSignal) => Promise<GlassSearchItem[]>",
          "description": "Results that take a while. Aborted when the text changes; what it resolves with is ranked, not filtered again."
        },
        {
          "name": "label",
          "type": "string",
          "description": "The field's accessible name."
        },
        {
          "name": "placeholder",
          "type": "string",
          "description": "Shown while the field is empty. One too long for the field flows through it without end, as a marquee does."
        },
        {
          "name": "onAction",
          "type": "(item, layer) => unknown",
          "description": "Called when a result is chosen (Enter or a press). Return a promise and the result stays pending until it settles; then the field empties."
        },
        {
          "name": "onQueryChange",
          "type": "(query: string) => void",
          "description": "Called with the text as it changes."
        },
        {
          "name": "defaultLayer",
          "type": "string | null",
          "default": "null",
          "description": "The layer the field looks in alone at first. `null` = every layer."
        },
        {
          "name": "onLayerChange",
          "type": "(layer: string | null) => void",
          "description": "Called when one layer is chosen or let go."
        },
        {
          "name": "layersAfter",
          "type": "number",
          "default": "2000",
          "description": "How long the empty field waits, under focus or the pointer, before its layers bud off (ms)."
        },
        {
          "name": "arrive",
          "type": "boolean",
          "default": "false",
          "description": "Play the field's arrival when it mounts: it comes in a little large, out of a blur. For a field that is summoned, in a dialog or on a shortcut."
        },
        {
          "name": "empty",
          "type": "ReactNode",
          "default": "'No results'",
          "description": "Shown when nothing matches. Write it in the page's language."
        },
        {
          "name": "limit",
          "type": "number",
          "default": "50",
          "description": "The most results listed at once."
        },
        {
          "name": "material",
          "type": "'clear' | 'tinted'",
          "default": "'clear'",
          "description": "Clear glass frosts and bends what is behind; tinted takes the colour of your own `bg-*` class."
        },
        {
          "name": "tint",
          "type": "number",
          "default": "0.74",
          "description": "Clear glass: how much tint covers the backdrop (0–1)."
        },
        {
          "name": "blur",
          "type": "number",
          "default": "3.5",
          "description": "Clear glass: how much the backdrop is frosted, in px."
        },
        {
          "name": "className",
          "type": "string",
          "description": "Sizes the field; it is 20rem wide by default and always 48px tall at rest."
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
        "A `combobox` text field that controls a `listbox` (UI SDK's Command): focus stays in the field while the arrow keys move the highlight, and result counts are announced after typing pauses.",
        "Enter runs the highlighted result. Tab or the right arrow at the end of the text takes the completion. Escape empties the field, then lets the chosen layer go; Backspace in the empty field does the same.",
        "Droplets and chips are buttons named by their layer's `label`. The droplets leave the tab order while they are melted in.",
        "With reduced motion the droplets and the results appear at once, with no budding or growth.",
        "Without WebGL2 it is a plain frosted field with round buttons at its end."
      ]
    }
  ]
}

export default page
