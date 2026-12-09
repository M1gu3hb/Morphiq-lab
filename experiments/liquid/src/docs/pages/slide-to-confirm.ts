import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A slide-to-confirm track. Drag its glass thumb to the end to run one deliberate action; let go early and it springs back.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A routine action a stray tap must not trigger: send money, pay, unlock, start a shift.",
        "Phone-first surfaces, where a deliberate horizontal gesture replaces a confirm dialog."
      ],
      "avoid": [
        "Easily undone actions: use GlassButton.",
        "An async action a single press may start: use GlassActionButton.",
        "Consequences people must read first: use a dialog."
      ]
    },
    {
      "type": "install",
      "item": "slide-to-confirm"
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassSlideToConfirm } from '@/components/liquid-glass'\n\n<GlassSlideToConfirm\n  pendingLabel=\"Sending\"\n  successLabel=\"Sent\"\n  errorLabel=\"Not sent, slide to retry\"\n  onConfirm={send} // return the promise\n>\n  Slide to send $240\n</GlassSlideToConfirm>"
    },
    {
      "type": "h",
      "text": "The flow"
    },
    {
      "type": "list",
      "items": [
        "**Idle.** The thumb rests at the start as frosted white glass; the instruction is written in the track, dim, and a band of light keeps crossing it (`shimmer`).",
        "**Drag.** The thumb turns to clear glass and bends the fill and the label it passes; its chevron stays in place, in the fill's text colour. It stays round while held, and speed stretches it along its travel. The fill trails a moment behind, joined to the thumb by a bridge that thins as they pull apart, and the track and the fill swell around the thumb like a membrane. Pushed against the start the wall gives a little, and the thumb stays round there.",
        "**Let go early.** Below `threshold` the thumb springs back; the fill's tail follows and is absorbed after it.",
        "**The end.** A thumb carried to the end confirms there, without waiting for the finger to lift.",
        "**Pending.** Past the threshold the thumb lands at the end, the track draws in to a ring around it and `pendingLabel` appears beside it while a spinner takes the chevron's place, until the promise from `onConfirm` settles.",
        "**Success.** The white glass takes the fill's colour and the chevron's stroke bends into a check, beside `successLabel`; the thumb swells and settles as the check appears. It stays confirmed, unless you set `resetAfter`: then the track opens first, `successLabel` leaving with its edge, and the thumb flies home after it, squashing a little as it lands against the start.",
        "**Error.** If `onConfirm` throws, the track opens again, the thumb returns and `errorLabel` replaces the instruction until the next slide."
      ]
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-slide-to-confirm-compact",
      "title": "A fill, and an action that takes a moment"
    },
    {
      "type": "p",
      "text": "`fill={false}` leaves the track bare: the thumb pulls no fill behind it and bends the label alone, its icon dark on a light page and white on a dark one; `fillClassName` then colours only the success. `mirror` lets the held thumb's rim mirror the page around the track, so a colourful neighbour (the orange button in the preview at the top of this page) lights the rim that faces it, and the icon inside glows. Both are off unless you ask: the thumb mirrors only while it is clear, never at rest."
    },
    {
      "type": "p",
      "text": "Colour the fill with `fillClassName`: its `bg-*` is the fill, its `text-*` is the label written on it, and the thumb's icon while the glass is clear. At rest the thumb is always frosted white glass with a dark icon (a flat white disc without WebGL2). The control fills its container, so set the width on a parent or with `className`."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "children",
          "type": "string",
          "description": "The instruction in the track, and the slider's accessible name."
        },
        {
          "name": "onConfirm",
          "type": "() => unknown",
          "description": "Required. Runs once the thumb reaches the end; return a promise to stay pending until it settles."
        },
        {
          "name": "onConfirmError",
          "type": "(error) => void",
          "description": "Called when `onConfirm` throws; the thumb springs back."
        },
        {
          "name": "pendingLabel",
          "type": "string",
          "description": "Written beside the spinner while `onConfirm` runs."
        },
        {
          "name": "successLabel",
          "type": "string",
          "description": "Written beside the check after it succeeds."
        },
        {
          "name": "errorLabel",
          "type": "string",
          "description": "Replaces the instruction after a failure, until the next slide."
        },
        {
          "name": "threshold",
          "type": "number",
          "default": "0.9",
          "description": "Share of the track the thumb must pass before letting go confirms. The end itself confirms without letting go."
        },
        {
          "name": "resetAfter",
          "type": "number",
          "default": "0",
          "description": "Milliseconds after a success before the track opens again. `0` stays confirmed."
        },
        {
          "name": "hint",
          "type": "boolean",
          "default": "true",
          "description": "Nudges the thumb every few seconds until it has been touched. Off with reduced motion."
        },
        {
          "name": "shimmer",
          "type": "boolean",
          "default": "true",
          "description": "The label is dim and a band of light crosses it, at rest and while the thumb is dragged. `false` leaves the label plain. Off with reduced motion."
        },
        {
          "name": "icon",
          "type": "ReactNode",
          "default": "chevron",
          "description": "The thumb's idle icon."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg' | 'xl'",
          "default": "'md'",
          "description": "Track height 40, 48, 56 or 96 px."
        },
        {
          "name": "fillClassName",
          "type": "string",
          "default": "'bg-[#3291FF] text-white'",
          "description": "Classes of the fill: its colour and the colour of the text on it."
        },
        {
          "name": "fill",
          "type": "boolean",
          "default": "true",
          "description": "`false` leaves the track bare: no fill behind the thumb; `fillClassName` colours the success alone."
        },
        {
          "name": "mirror",
          "type": "boolean",
          "default": "false",
          "description": "The held thumb's rim mirrors the page around the track: a colourful neighbour lights the rim that faces it, and the icon glows."
        },
        {
          "name": "disabled",
          "type": "boolean",
          "default": "false",
          "description": "Dims the control and ignores pointer and keyboard."
        },
        {
          "name": "className",
          "type": "string",
          "description": "Width and position of the track."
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
        "A real `role=\"slider\"` named by its label, with `aria-valuenow` kept in step with the thumb.",
        "Arrow keys move the thumb in tenths, Page Up and Page Down in quarters, Home returns it and End confirms. Holding Space or Enter glides it to the end; letting go early springs it back.",
        "A `role=\"status\"` region announces the pending, success and error labels. While pending or confirmed the slider is `aria-disabled`.",
        "Success is never colour alone: the chevron becomes a check and the label is written beside it.",
        "Vertical page scroll still works over the control on touch. With reduced motion each state shows at once."
      ]
    }
  ]
}

export default page
