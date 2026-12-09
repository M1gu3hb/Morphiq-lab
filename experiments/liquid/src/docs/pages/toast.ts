import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "News that arrives on the page: the page leans in towards the place where a toast is about to stand, the toast comes up out of it, and a ripple runs out as the page lets go. Toasts pile up behind the newest one; press the pile and it opens into a list under a header of glass buttons that shows less or clears it. Each toast is swiped away.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "News that asks nothing of the visitor, or offers one way back: saved, sent, copied, archived with an Undo.",
        "The outcome of something that took a moment: an upload, a save over a slow connection. One toast loads, then turns into the result.",
        "Something nobody pressed: a message from someone else, a payment that came in."
      ],
      "avoid": [
        "A question that must be answered: use Dialog with `alert`. A toast leaves by itself.",
        "What is wrong with one field of a form: say it beside the field, where it stays.",
        "Every row checked or every key typed: the page leaning in marks a moment, and a moment that repeats is noise. Keep such toasts rare, or give the toaster `gather={false}`."
      ]
    },
    {
      "type": "install",
      "item": "toast"
    },
    {
      "type": "note",
      "text": "The behaviour (the queue and its timers, the top layer, the stack's measures, the swipe, F6 and Escape, the announcements to screen readers) comes from UI SDK, so Toast needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'\n\n// Once, near the root of your app.\n<GlassToaster />\n\n// From anywhere: a component, a server action's callback, plain code.\ntoast('Event created')\ntoast.success('Changes saved', { description: 'Friday at 10:00' })\ntoast('Message archived', { action: { label: 'Undo', onAction: restore } })"
    },
    {
      "type": "p",
      "text": "Place `GlassToaster` once and call `toast()` from anywhere; it returns the toast's id. As a toast arrives, the page around where it will stand is drawn in towards that place for a third of a second, softening in a ring around it. Half way through, the toast comes up out of it: it fades up as it grows from 80%, lands a little past its size and settles, on the spring Dialog's pane rises on. Then the page lets go and one crest runs outwards, leaving it flat. The toast wears the glass of every surface that opens over the page (Dialog's pane, a Popover, a Menu): a 60% tint, a 10 px frost and a rim that bends the page it covers, and its text follows the tone of the glass."
    },
    {
      "type": "p",
      "text": "The stack stands at the top right of the screen unless you place it elsewhere (`side`, `align`). Newer toasts come in front: the ones behind stand as tall as the newest, a little smaller each, and show 10 px under it. It looks the same wherever it stands, the newest on top and the rest under it: at the bottom of the screen the stack stands on its place, so the newest is lifted by the ones under it. Press the pile, or move the keyboard's focus into it, and it opens into a list, as a notification centre does: each toast under the one before it, below a header with the list's name (`title`) and two small glass buttons. The header's row only frosts the page behind it, with the toasts' own blur: no tint, no line, no bend and no edge. The frost has nowhere it begins: it grows from nothing well past the row to twice the toasts' blur under the name, so the name reads over whatever the list covers and no card stands behind it. Show less folds the list back into the pile. The other is a cross that opens into Clear while the pointer is on it, as Show less folds into an arrow, and dismisses every toast. The words are yours to translate (`labels`), `expanded` keeps the stack a list, and a list left with one toast closes by itself. The timers wait while the pointer or focus is in the stack. A toast leaves after five seconds (`duration`, in ms, on one toast or on a toaster made with `createToaster`; `Infinity` keeps it). It can be swiped towards the edge it stands on or the end it is aligned to, the glass following the finger over a picture of the page it already has, and the close button in its corner shows while the pointer is on it. However a toast is closed, it goes where it stands, as a notification does: within a seventh of a second what it says blurs away and the glass fades as it grows a little, so the page shows sharp through it before it has gone. A swiped one goes the same way on its way off to the side."
    },
    {
      "type": "h",
      "text": "Types and promises"
    },
    {
      "type": "p",
      "text": "`toast.success`, `.info`, `.warning`, `.error` and `.loading` set the toast's type: it brings its own icon, and decides how the toast is announced (an error interrupts, the others wait for a pause). `toast.promise()` shows a loading toast and turns the same toast into the result when the promise settles; each message is a string, or options with a description and an action. A loading toast stays until it is updated or dismissed."
    },
    {
      "type": "demo",
      "id": "glass-toast-types",
      "title": "Every type, and a promise"
    },
    {
      "type": "h",
      "text": "Actions"
    },
    {
      "type": "p",
      "text": "An `action` is a soft pill at the end of the toast, like Undo; with an `href` it is a link. Pressing it runs `onAction` and closes the toast, and a Promise returned from it keeps the toast open and the button pending until it settles. A `cancel` is a second button, plain text beside the action, that only dismisses (`GlassToastClose` in a toast you render yourself). `onDismiss` tells you why a toast is closing (`timeout`, `swipe`, `close-press`, `escape-key`, `action`), and `dismissible: false` takes the swipe, Escape and the corner button away for a toast that has to be answered with its own button."
    },
    {
      "type": "code",
      "title": "archive.tsx",
      "code": "const id = toast('Message archived', {\n  action: { label: 'Undo', onAction: async () => { await restore() } },\n  onDismiss: ({ reason }) => console.log(reason),\n})\n\ntoast.update(id, { title: 'Message restored', type: 'success' })\ntoast.dismiss(id) // or toast.dismiss() for every toast"
    },
    {
      "type": "h",
      "text": "A toast of your own"
    },
    {
      "type": "p",
      "text": "The toaster's children render each toast. `GlassToast` is the pane of glass; put `GlassToastTitle`, `GlassToastDescription`, `GlassToastAction` and `GlassToastClose` in it, and anything of yours beside them. Empty, each part shows the text of the toast it is in. `icon` replaces the type's icon with an avatar or an app's mark, and whatever else a toast needs travels in `data`. `side` and `align` place the stack: `top` or `bottom`, and `start`, `center` or `end`; the page leans in wherever it stands."
    },
    {
      "type": "demo",
      "id": "glass-toast-custom",
      "title": "Messages, at the bottom of the screen"
    },
    {
      "type": "h",
      "text": "The page leaning in"
    },
    {
      "type": "p",
      "text": "The lean is `gatherPage()`, in `glass-gather.ts`, and it is ported from the page effect of glimm (glimm.dev, MIT): the gather that reads the page further out around a point, the ring of blur around it, and the crest and trough of the ripple are its, with its numbers, but for the ring, which is wider for a toast: 40 px of blur where glimm has 16 (Sweep's lean keeps 16). glimm moves the page itself, which takes HTML-in-Canvas (Chrome 157 and later). This moves a picture of the page, painted by the kit's own `dom-snapshot`, so it runs wherever WebGL2 does. The picture is of the field around the toast alone and is taken once (again every 120 ms only while something in it moves by itself), and it shows only where it moves the page: everywhere else, and before and after, the page under it is the page. A scroll or a resize lets go at once. It carries no colour band of its own."
    },
    {
      "type": "code",
      "title": "quiet.tsx",
      "code": "// The page stays still: toasts only come up.\n<GlassToaster gather={false} />\n\n// The lean by itself, for something of your own that arrives (a point of the viewport, CSS px).\nimport { gatherPage } from '@/components/liquid-glass/glass-gather'\n\ngatherPage({ x: 640, y: 80 })\n\n// The lean alone, for a page that waits on something it was asked for: you say how far in it is\n// (0 to 1 is a toast's own lean; up to 2 is further in) and when it ends. `keep` is left as it\n// is while the page leans in around it. The ripple is yours to run too: where its crest is, as a\n// share of the field (0 to 1), and how strong.\nimport { leanPage } from '@/components/liquid-glass/glass-gather'\n\nconst page = leanPage({ x: 640, y: 400 }, { keep: button })\npage?.lean(1)\npage?.ripple(0.4, 1)\npage?.end()"
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "toast(message, options) / toast(options)",
          "type": "(…) => string",
          "description": "Shows a toast and returns its id. `toast.success`, `.info`, `.warning`, `.error` and `.loading` set the type; `toast.promise(promise, { loading, success, error })` follows a promise; `toast.update(id, options)` changes one and `toast.dismiss(id?)` closes one, or all."
        },
        {
          "name": "title / description",
          "type": "ReactNode",
          "description": "On a toast: the main message, and more detail under it."
        },
        {
          "name": "duration",
          "type": "number",
          "default": "5000",
          "description": "On a toast, or in `createToaster({ duration })`: how long it shows, in ms. `Infinity` keeps it until it is dismissed. Timers wait while the pointer or focus is in the stack, and while the page is hidden."
        },
        {
          "name": "action",
          "type": "{ label, onAction?, href?, dismiss? }",
          "description": "On a toast: a button that does something, like Undo. A Promise from `onAction` keeps the toast open until it settles; `href` makes it a link."
        },
        {
          "name": "cancel / dismissible / onDismiss",
          "type": "{ label, onCancel? } / boolean / (details) => void",
          "description": "On a toast: a button that only dismisses it, whether the visitor can dismiss it (default `true`), and a callback with the reason it closes; `details.cancel()` keeps it."
        },
        {
          "name": "id / type / priority / data",
          "type": "string / ToastType / 'polite' | 'assertive' / unknown",
          "description": "On a toast: an id of your own (a toast with an id that is showing is updated in place), its type, how it is announced, and anything else for your own rendering."
        },
        {
          "name": "GlassToaster side / align",
          "type": "'top' | 'bottom' / 'start' | 'center' | 'end'",
          "default": "'top' / 'end'",
          "description": "Where the stack stands: the top right corner by default. On either side the newest is on top and the rest show under it. Swiping towards the side dismisses a toast and, unless it is centred, so does swiping towards the end it is aligned to."
        },
        {
          "name": "GlassToaster gather",
          "type": "boolean",
          "default": "true",
          "description": "The page leans in towards a toast as it arrives, and ripples as it lets go. `false` leaves the page still."
        },
        {
          "name": "GlassToaster maxVisible / expanded",
          "type": "number / boolean",
          "default": "3 / false",
          "description": "How many toasts show at once (the rest wait, with their timers stopped), and whether the stack is always a list (its header then has no Show less)."
        },
        {
          "name": "GlassToaster title / labels",
          "type": "ReactNode / { less?: string; clear?: string }",
          "default": "— / { less: 'Show less', clear: 'Clear' }",
          "description": "The name of the open list, at the start of its header (left out: the two buttons alone), and the words on those buttons, in the page's language."
        },
        {
          "name": "GlassToaster offset",
          "type": "number",
          "default": "16",
          "description": "How far the stack keeps from the edges of the screen, in px."
        },
        {
          "name": "GlassToaster toaster",
          "type": "Toaster",
          "description": "From `createToaster()`: a second queue, for a second toaster with its own toasts."
        },
        {
          "name": "GlassToaster shortcut / aria-label",
          "type": "string | null / string",
          "default": "'F6' / 'Notifications'",
          "description": "The key that moves focus into the stack and back (`null` turns it off), and the name of the region: set it in the page's language."
        },
        {
          "name": "GlassToaster tint / blur / optics",
          "type": "number / number / GlassOptics",
          "default": "0.6 / 10.25",
          "description": "The toasts' glass, as on Card: how much tint covers the page, how much it is frosted (px), and the fine-tuning."
        },
        {
          "name": "GlassToaster children",
          "type": "(toast, item) => ReactNode",
          "description": "Renders each toast, with `GlassToast` and its parts. Left out, a toast shows its icon, title, description, cancel button and action."
        },
        {
          "name": "GlassToast icon",
          "type": "ReactNode",
          "description": "What stands before the text, in place of the type's icon. `null`: nothing."
        },
        {
          "name": "GlassToast className",
          "type": "string",
          "description": "Classes for the pane: `rounded-[22px]` by default."
        },
        {
          "name": "GlassToastTitle / GlassToastDescription",
          "type": "children, className",
          "description": "The toast's title and description; the toast's own text when they have no children."
        },
        {
          "name": "GlassToastAction onAction / dismiss",
          "type": "(event, details) => unknown / boolean",
          "description": "The action's button. `onAction` runs in place of the toast's own; `dismiss={false}` keeps the toast open after it."
        },
        {
          "name": "GlassToastClose action",
          "type": "() => unknown",
          "description": "A text button that closes the toast. Its `action` runs first; a Promise from it keeps the toast open until it settles."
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
        "Every toast is announced once through a live region, without taking focus: politely, and an error at once. Keep messages short, and give one that has to stay `duration: Infinity`.",
        "While it has toasts the stack is a landmark named Notifications: set `aria-label` in the page's language.",
        "F6 moves focus to the newest toast and back, and the pile opens into a list as the keyboard's focus comes in; Tab goes through the header's buttons, the toasts and their buttons, and Escape dismisses the toast that has focus. The stack stays reachable over a modal dialog.",
        "The timers wait while the pointer or focus is in the stack, while the page is hidden and while its window is inactive.",
        "With reduced motion the page stays still and a toast only fades. Without WebGL2 it is a plain frosted panel, and the page stays still too."
      ]
    }
  ]
}

export default page
