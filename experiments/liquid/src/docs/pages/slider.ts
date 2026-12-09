import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A range slider with a glass thumb: a small pill at rest that opens into a wide lens while you hold it.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Picking a value on a continuous range: volume, brightness, opacity."
      ],
      "avoid": [
        "Exact numbers the user must type: use a number input.",
        "Confirming one action: that is Slide to Confirm."
      ]
    },
    {
      "type": "install",
      "item": "slider"
    },
    {
      "type": "note",
      "text": "Slider, Switch and Checkbox are drawn by their own renderer, in plain WebGL2 with no graphics library, and take their behaviour (keyboard, the label, the input a form reads) from UI SDK: `@ui-sdk/core` and `@ui-sdk/react`. The install command adds both; UI SDK is in beta, so it is added at the exact version this was built on."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'\n\nconst [volume, setVolume] = useState(60)\n\n<RangeSlider label=\"Volume\" value={volume} onChange={setVolume} />"
    },
    {
      "type": "p",
      "text": "Drag the glass, or press the track to bring it there. While held, the pill swells into a clear lens that bends the track and the fill beneath it, and squashes and stretches with its speed; released, it springs back to the small pill."
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "range-slider-colors",
      "title": "Colours"
    },
    {
      "type": "p",
      "text": "`color` is the filled part of the track; without it the slider is the kit's blue. The thumb stays white at rest and clear glass while held."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "value",
          "type": "number",
          "default": "50",
          "description": "Current value."
        },
        {
          "name": "onChange",
          "type": "(value: number) => void",
          "description": "Called with the new value."
        },
        {
          "name": "min / max / step",
          "type": "number",
          "default": "0 / 100 / 1",
          "description": "The range and its step."
        },
        {
          "name": "label",
          "type": "string",
          "default": "'Volume'",
          "description": "Label above the track; an empty string hides it."
        },
        {
          "name": "name",
          "type": "string",
          "description": "Submits the value under this name with the form around it."
        },
        {
          "name": "showValue",
          "type": "boolean",
          "default": "true",
          "description": "Shows the value next to the label."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg' | 'xl'",
          "default": "'md'",
          "description": "Track height 8, 12, 18 or 26 px; the glass scales with it."
        },
        {
          "name": "startIcon / endIcon",
          "type": "IconName | 'none'",
          "default": "'none'",
          "description": "Icons at either end of the track."
        },
        {
          "name": "color",
          "type": "string",
          "default": "'#3291FF'",
          "description": "The filled part of the track: a hex, `rgb()` or named colour, not a CSS variable."
        },
        {
          "name": "theme",
          "type": "'light' | 'dark'",
          "description": "Overrides the page theme for this slider."
        },
        {
          "name": "restFrost",
          "type": "number",
          "default": "1",
          "description": "The thumb at rest: 1 = a white pill, 0 = clear glass. Held, it is always clear glass."
        },
        {
          "name": "refraction",
          "type": "number",
          "default": "37",
          "description": "How far the lens bends what lies beneath."
        },
        {
          "name": "dispersion / rimIntensity / magnification",
          "type": "number",
          "default": "0.12 / 0.55 / 0",
          "description": "Colour fringing, rim light and zoom of the lens."
        },
        {
          "name": "motionStretch / motionSmoothing",
          "type": "number",
          "default": "3 / 30",
          "description": "Squash and stretch with speed; how tightly the glass follows."
        },
        {
          "name": "pressSpeed / pressBounce",
          "type": "number",
          "default": "16 / 0.4",
          "description": "The spring that opens and closes the lens."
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
        "A native range input does the work: arrow keys, Home, End and Page Up / Down, and screen readers announce the value.",
        "The `label` names the input.",
        "With reduced motion the glass follows without springs."
      ]
    }
  ]
}

export default page
