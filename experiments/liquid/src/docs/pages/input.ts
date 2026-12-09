import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A text field of frosted glass. Type in it and its clear button pinches off its end as a droplet; clear it and the droplet melts back in. A value that fails its check shakes the field, and its message rises in under it.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "Short text in a form: a name, an email address, a website, a code.",
        "A value someone types once and gets right: a username, a coupon, a reference number.",
        "Text with fixed words around it (`https://`, `.com`, a unit) that are not part of the value."
      ],
      "avoid": [
        "Looking in several kinds of things at once, with results: use Search.",
        "Choosing from a known list: use Select.",
        "Long text over several lines: a textarea."
      ]
    },
    {
      "type": "install",
      "item": "input"
    },
    {
      "type": "note",
      "text": "The behaviour (the native field, the form it is in, UI SDK's Field and its label and errors, and the reason each change is made) comes from UI SDK's Input, so Input needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { Field, FieldLabel } from '@ui-sdk/react/field'\nimport { GlassInput, GlassInputError } from '@/components/liquid-glass/glass-input'\n\n<form onSubmit={subscribe}>\n  <Field name=\"email\">\n    <FieldLabel>Email</FieldLabel>\n    <GlassInput type=\"email\" required autoComplete=\"email\" placeholder=\"you@example.com\" clearLabel=\"Clear email\" />\n    <GlassInputError match=\"valueMissing\">Enter your email address.</GlassInputError>\n    <GlassInputError match=\"typeMismatch\">Enter a valid email address.</GlassInputError>\n  </Field>\n  <GlassButton type=\"submit\">Subscribe</GlassButton>\n</form>"
    },
    {
      "type": "p",
      "text": "Empty, the field is one body of glass. Type, and its clear button pinches off the field's end as a droplet, the body pulling back to make room, and its cross comes in out of a blur once the droplet is out. Press it and the text goes, the caret stays in the field, and the droplet melts back in. The field is a surface: it holds still under the pointer, a press lights it where it lands, and placing the caret melts nothing. Its glass is Search's field glass, frosted, with a hairline of dark on its very edge and Card's shadow, so a field and a search field side by side are one material. It is clear, so it needs something behind it to bend."
    },
    {
      "type": "h",
      "text": "Validation"
    },
    {
      "type": "p",
      "text": "Submit a form with a value that fails its check (`required`, `type=\"email\"`, `pattern`…) and the field shakes from side to side, two pixels each way in 200 ms (inside a Field the whole Field does, its label with it), while its message rises in under it as a pill: from a little below, a little small and blurred, on a spring that just passes its place. Two seconds later the pill goes up, grows and blurs away; submit again and a new one comes in as the old one leaves. The field also shakes when your code marks it invalid (the Field's `invalid`). `GlassInputError` is UI SDK's FieldError: put it right after the GlassInput inside the Field, one per message, with the same `match`. It takes no room of its own (the pill floats over what is below it), and the message stays for screen readers after the pill has gone; `hideAfter={0}` keeps the pill too. The shake and the pill are Lué Studio's contact form (lue.studio/contact), taken from its code and checked frame by frame against a recording of it."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg'",
          "default": "'md'",
          "description": "32, 40 or 48 px tall."
        },
        {
          "name": "start",
          "type": "ReactNode",
          "description": "Inside the glass, before the text: an icon, or text such as `https://`. Not part of the value."
        },
        {
          "name": "end",
          "type": "ReactNode",
          "description": "Inside the glass, after the text and before the droplet."
        },
        {
          "name": "clearable",
          "type": "boolean",
          "default": "true",
          "description": "A clear button that pinches off the field's end as a droplet while there is text."
        },
        {
          "name": "clearLabel",
          "type": "string",
          "default": "'Clear'",
          "description": "The clear button's accessible name. Write it in the page's language."
        },
        {
          "name": "shake",
          "type": "boolean",
          "default": "true",
          "description": "Shake from side to side when the value fails its check: on a submit, and when the Field marks it invalid. Inside a Field the whole Field shakes, its label and its message too."
        },
        {
          "name": "value / defaultValue / onValueChange",
          "type": "UI SDK Input",
          "description": "As on UI SDK's Input: the value, for a controlled field, or the one it starts with; and the change, with its reason (`input-change`, `clear-press`, `reset`, `imperative`). `details.cancel()` keeps the text as it was."
        },
        {
          "name": "controller",
          "type": "InputController",
          "description": "From `createInputController()` of `@ui-sdk/react/input`: reads, writes, clears and focuses the field from anywhere."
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
          "description": "On the glass: its width (18rem by default) and, for tinted glass, its `bg-*`."
        },
        {
          "name": "inputClassName",
          "type": "string",
          "description": "On the native input inside."
        },
        {
          "name": "GlassInputError match",
          "type": "ValidityKey | boolean",
          "description": "When the message shows, as on UI SDK's FieldError: a validity flag (`'valueMissing'`, `'typeMismatch'`…), `true` for an error of your own, or left out for any problem."
        },
        {
          "name": "GlassInputError hideAfter",
          "type": "number",
          "default": "2000",
          "description": "How long the pill stays before it goes up and out (ms); `0` keeps it while the value is wrong. The message stays for screen readers either way."
        },
        {
          "name": "GlassInputError onShownChange",
          "type": "(shown: boolean) => void",
          "default": "—",
          "description": "Called with `true` as the pill comes in and `false` as it starts to go, on the same frame. The pill takes no room, so this is how what is below makes room for it: the example moves its button down on a phone."
        },
        {
          "name": "…",
          "type": "input props",
          "description": "Every native input prop goes to the input: `type`, `name`, `placeholder`, `autoComplete`, `required`, `pattern`, `disabled`, `readOnly`…"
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
        "A native `<input>`: text editing, selection, autocomplete and the form behave as they always do. Name it with a Field's label or `aria-label`.",
        "The clear button is a button named by `clearLabel`. It is in the tab order only while there is text; pressing it empties the field, reports `clear-press` and puts the caret back.",
        "Inside a Field, an invalid value marks the input `aria-invalid` and the Field's errors describe it.",
        "A failed check marks the input `aria-invalid`, describes it with the message (UI SDK's FieldError) and moves the focus to it. The pill is a picture of that message, hidden from screen readers, and the message stays after the pill has gone.",
        "With reduced motion the cross and the pill fade in and out, and the field does not shake; the droplet's own motion is the engine's, which reduced motion stills.",
        "Without WebGL2 it is a plain frosted field with a clear button at its end."
      ]
    }
  ]
}

export default page
