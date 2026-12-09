import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A checkbox under a cap of clear glass: the box and its mark are always seen through the lens.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Choosing any number of items in a list or a form.",
        "Agreeing to something that is submitted later."
      ],
      "avoid": [
        "A setting that takes effect at once: use Switch.",
        "One choice out of several: use Tabs."
      ]
    },
    {
      "type": "install",
      "item": "checkbox"
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { Checkbox } from '@/components/liquid-glass/controls/Checkbox'\n\nconst [remember, setRemember] = useState(true)\n\n<Checkbox label=\"Remember this device\" checked={remember} onChange={setRemember} />"
    },
    {
      "type": "p",
      "text": "The glass cap is there at rest, not only while pressed. Needs UI SDK, like Slider."
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "checkbox-colors",
      "title": "Colours"
    },
    {
      "type": "p",
      "text": "`color` is the box while checked; without it the checkbox is the kit's blue. The mark stays white."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "checked",
          "type": "boolean",
          "default": "true",
          "description": "Checked or not."
        },
        {
          "name": "onChange",
          "type": "(checked: boolean) => void",
          "description": "Called with the new state."
        },
        {
          "name": "label",
          "type": "string",
          "default": "'Remember this device'",
          "description": "Text beside the box; an empty string leaves the box alone."
        },
        {
          "name": "description",
          "type": "string",
          "description": "A second, quieter line under the label."
        },
        {
          "name": "name",
          "type": "string",
          "description": "Submits with the form around it under this name."
        },
        {
          "name": "shape",
          "type": "'rounded' | 'circle'",
          "default": "'rounded'",
          "description": "A rounded square or a circle."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg'",
          "default": "'md'",
          "description": "Box size 18, 22 or 28 px."
        },
        {
          "name": "color",
          "type": "string",
          "default": "'#3291FF'",
          "description": "The box while checked: a hex, `rgb()` or named colour, not a CSS variable."
        },
        {
          "name": "theme",
          "type": "'light' | 'dark'",
          "description": "Overrides the page theme for this checkbox."
        },
        {
          "name": "disabled",
          "type": "boolean",
          "default": "false",
          "description": "Dimmed and not interactive."
        },
        {
          "name": "swell",
          "type": "number",
          "default": "1.18",
          "description": "How much the cap grows while pressed."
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
        "A `<button role=\"checkbox\">` with `aria-checked`: Space toggles it.",
        "The `label` is a real `<label>` tied to the button.",
        "With reduced motion the mark and the cap change without springs."
      ]
    }
  ]
}

export default page
