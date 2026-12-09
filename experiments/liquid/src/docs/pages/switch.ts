import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "An on/off toggle whose knob swells into a clear lens while it crosses the track.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A setting that takes effect at once: Wi-Fi, notifications, dark mode."
      ],
      "avoid": [
        "A choice that is saved later with a form: use Checkbox.",
        "More than two states: use Tabs."
      ]
    },
    {
      "type": "install",
      "item": "switch"
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { Switch } from '@/components/liquid-glass/controls/Switch'\n\nconst [on, setOn] = useState(false)\n\n<Switch label=\"Notifications\" description=\"Banners and sounds\" checked={on} onChange={setOn} />"
    },
    {
      "type": "p",
      "text": "Tap to flip, or hold the knob and drag it across. Needs UI SDK, like Slider."
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "switch-colors",
      "title": "Colours"
    },
    {
      "type": "p",
      "text": "`color` is the track while on; without it the switch is the kit's blue. The knob stays white. Without `onChange` a switch keeps its own state, starting from `checked`."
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
          "default": "false",
          "description": "On or off."
        },
        {
          "name": "onChange",
          "type": "(checked: boolean) => void",
          "description": "Called with the new state."
        },
        {
          "name": "label",
          "type": "string",
          "default": "'Notifications'",
          "description": "Text beside the switch; an empty string leaves the switch alone."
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
          "name": "labelSide",
          "type": "'left' | 'right'",
          "default": "'right'",
          "description": "Which side the label sits on."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg'",
          "default": "'md'",
          "description": "Track height 22, 28 or 36 px."
        },
        {
          "name": "color",
          "type": "string",
          "default": "'#3291FF'",
          "description": "The track while on: a hex, `rgb()` or named colour, not a CSS variable."
        },
        {
          "name": "theme",
          "type": "'light' | 'dark'",
          "description": "Overrides the page theme for this switch."
        },
        {
          "name": "disabled",
          "type": "boolean",
          "default": "false",
          "description": "Dimmed and not interactive."
        },
        {
          "name": "lensScale",
          "type": "number",
          "default": "1.55",
          "description": "Size of the travelling lens relative to the resting knob."
        },
        {
          "name": "refraction / knobBounce",
          "type": "number",
          "default": "26 / 0.3",
          "description": "How far the lens bends the track; how much the knob overshoots."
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
        "A `<button role=\"switch\">` with `aria-checked`: Space and Enter flip it.",
        "The `label` is a real `<label>` tied to the button.",
        "With reduced motion the knob simply jumps."
      ]
    }
  ]
}

export default page
