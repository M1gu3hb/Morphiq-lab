import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A pane of glass that rises over the whole page: the page dims and waits, the pane comes up in the middle of the screen in Card's frosted glass, a little past its size, then settled, and keeps the focus until it is closed.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A task the rest of the page should wait for: renaming something, a short form, a choice that needs a sentence of context.",
        "Something that can be opened from anywhere: a menu item, a keyboard shortcut, your own code. It belongs to the page, not to one button."
      ],
      "avoid": [
        "A little more about one control: use Popover, which comes out of its button and leaves the page usable.",
        "A list of actions: use Menu or Dropdown Menu. Picking a value: use Select.",
        "News that asks nothing of the visitor (saved, copied): do not take the page away for it.",
        "Asking before something common that can be undone (moving a file to the trash), or anything as the page loads: ask only before what cannot be taken back."
      ]
    },
    {
      "type": "install",
      "item": "dialog"
    },
    {
      "type": "note",
      "text": "The behaviour (the top layer, the inert page, the focus trap, Escape, the outside press, forms, ARIA) comes from UI SDK, so Dialog needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import {\n  GlassDialog,\n  GlassDialogClose,\n  GlassDialogContent,\n  GlassDialogDescription,\n  GlassDialogFooter,\n  GlassDialogTitle,\n  GlassDialogTrigger,\n} from '@/components/liquid-glass/glass-dialog'\n\n<GlassDialog>\n  <GlassDialogTrigger>Archive</GlassDialogTrigger>\n  <GlassDialogContent>\n    <GlassDialogTitle>Archive this board?</GlassDialogTitle>\n    <GlassDialogDescription>It leaves the sidebar. You can bring it back from Settings.</GlassDialogDescription>\n    <GlassDialogFooter>\n      <GlassDialogClose>Cancel</GlassDialogClose>\n      <GlassDialogClose variant=\"solid\" onClick={archive}>Archive</GlassDialogClose>\n    </GlassDialogFooter>\n  </GlassDialogContent>\n</GlassDialog>"
    },
    {
      "type": "p",
      "text": "The page dims and stops answering, and the pane comes up in the middle of the screen: it fades up as it grows from a little under its size, lands a little past it and settles. It wears the glass of every surface that opens over the page (a Popover, a Menu, the list of a Select), tuned so that what is on the pane reads over a page of text: a 60% tint (white, or black on a dark page), a 10 px frost in place of Card's 3, and a rim that bends the page it covers, close to the edge. It takes Card's `tint`, `blur` and `optics`, and its text follows the tone of the glass. It only fades and grows about its own middle and never slides, so the page the glass shows is the page behind it at every moment. Closing is quicker than opening: the pane sinks a little and goes, and the dim lifts with it. A press on a Close part lights the pane where it lands. The trigger is a GlassButton and takes its props (`material`, `size`, `icon`); `asChild` puts it on an element of your own."
    },
    {
      "type": "h",
      "text": "Inside the pane"
    },
    {
      "type": "p",
      "text": "The pane is laid out as Apple lays out an alert in its Human Interface Guidelines. The title and the message lead, 22 px in from the edge; the buttons sit closer to it, 14 px, as capsules a finger can find (48 px). One or two buttons share the row in one width, the main action trailing; three, or two whose words do not fit side by side, stack, the main action on top and Cancel at the bottom. Write them in the order of a row, Cancel first: the footer turns them over when it stacks (`stack` stacks them always). The pane's corners are the buttons' corners grown by the space around them (14 + 24 = 38 px), so the two curves run together. An alert is narrower than a dialog: 20rem, the width of an alert on a phone, where a dialog keeps 28rem for a form. `GlassDialogIcon` puts an icon over the title, as a Mac shows the app's icon in an alert. The main action is Apple's blue and a destructive answer Apple's red, each with its dark-mode value. Command-Period closes the pane, as Escape does."
    },
    {
      "type": "list",
      "items": [
        "The title says what happened, in two lines at most, never just \"Error\". A whole sentence ends in its mark (\"Empty the trash?\"); a fragment takes a capital on each word and no mark (\"Rename Board\").",
        "The message is there only when it adds something: short, in whole sentences. It does not explain the buttons; their words should.",
        "Three answers at most, each a verb or two for what it does (\"Empty Trash\", \"Save\"), never \"Yes\" or \"No\", and \"OK\" only when the pane only informs. The way out is always called \"Cancel\", and it is never the main action.",
        "`variant=\"destructive\"` is for an answer that destroys what the visitor did not set out to destroy (\"Don't Save\" when they only closed a draft). When they chose it (Empty Trash), the answer that confirms it is the main action, `solid`, and Cancel is always there beside a destructive one.",
        "An alert that comes back every time can offer to stop asking: a checkbox (\"Don't ask again\") above the buttons."
      ]
    },
    {
      "type": "demo",
      "id": "glass-dialog-stack",
      "title": "Three answers, stacked"
    },
    {
      "type": "h",
      "text": "Forms"
    },
    {
      "type": "p",
      "text": "Put a `<form method=\"dialog\">` in the pane and give the main action `type=\"submit\"`: the form closes the dialog when it is submitted, and only once it is valid, so Enter in a field saves. The submit button's `value` comes back as `details.returnValue` in `onOpenChange`. Focus starts in the first field with its text selected; `initialFocus` on the content picks another place. The example at the top of the page is such a form."
    },
    {
      "type": "code",
      "title": "rename.tsx",
      "code": "<GlassDialogContent>\n  <GlassDialogTitle>Rename Board</GlassDialogTitle>\n  <form method=\"dialog\" onSubmit={(event) => rename(new FormData(event.currentTarget))}>\n    <input name=\"name\" required defaultValue={name} />\n    <GlassDialogFooter>\n      <GlassDialogClose>Cancel</GlassDialogClose>\n      <GlassDialogClose type=\"submit\" variant=\"solid\">Save</GlassDialogClose>\n    </GlassDialogFooter>\n  </form>\n</GlassDialogContent>"
    },
    {
      "type": "h",
      "text": "Opening it yourself"
    },
    {
      "type": "p",
      "text": "A dialog does not need a trigger. Control it with `open` and `onOpenChange`, or create a controller and open it from anywhere: a menu item, a row of a table, your own code. `controller.open()` returns a Promise that resolves when the dialog closes, with the reason and the `returnValue`. Focus goes back to wherever it was before the dialog opened."
    },
    {
      "type": "code",
      "title": "from-a-menu.tsx",
      "code": "import { createDialogController, GlassDialog, GlassDialogContent } from '@/components/liquid-glass/glass-dialog'\n\nconst [rename] = useState(() => createDialogController())\n\n<GlassMenu>\n  <GlassMenuTrigger aria-label=\"More\" className=\"w-12 px-0\"><Ellipsis /></GlassMenuTrigger>\n  <GlassMenuContent>\n    <GlassMenuItem onSelect={() => rename.open()}>Rename…</GlassMenuItem>\n  </GlassMenuContent>\n</GlassMenu>\n\n<GlassDialog controller={rename}>\n  <GlassDialogContent>…</GlassDialogContent>\n</GlassDialog>"
    },
    {
      "type": "h",
      "text": "A question that must be answered"
    },
    {
      "type": "p",
      "text": "`alert` on `GlassDialog` makes it an alert dialog, for a question the visitor has to answer before anything happens: deleting something, leaving unsaved work. It is the same pane in the same glass. What changes is how it is left: a press outside does not close it, focus starts on the first Close part, so put the answer that loses nothing first, and screen readers hear it as an `alertdialog`. Escape still closes it, as that first answer would. `variant=\"destructive\"` writes the Close part that destroys something in red."
    },
    {
      "type": "demo",
      "id": "glass-dialog-alert",
      "title": "Empty the trash?"
    },
    {
      "type": "p",
      "text": "To ask from code, create the question once with `createConfirm()`, give its `controller` to the dialog and `value=\"confirm\"` to the Close part that agrees. Calling it opens the dialog and returns a Promise of the answer: `true` for that part, `false` for every other way out. Questions asked while one is open wait their turn."
    },
    {
      "type": "code",
      "title": "delete.tsx",
      "code": "import { createConfirm, GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'\n\nconst [ask] = useState(() => createConfirm())\n\nasync function remove() {\n  if (await ask()) await deleteBoard()\n}\n\n<GlassDialog alert controller={ask.controller}>\n  <GlassDialogContent>\n    <GlassDialogTitle>Delete this board?</GlassDialogTitle>\n    <GlassDialogFooter>\n      <GlassDialogClose>Cancel</GlassDialogClose>\n      <GlassDialogClose variant=\"destructive\" value=\"confirm\">Delete</GlassDialogClose>\n    </GlassDialogFooter>\n  </GlassDialogContent>\n</GlassDialog>"
    },
    {
      "type": "h",
      "text": "Inside a frame"
    },
    {
      "type": "p",
      "text": "`inline` on `GlassDialogContent` keeps the pane and its dim inside the positioned box around the dialog instead of over the page: an app preview, a panel, a card. Pair it with `modal=\"trap-focus\"`, which keeps Tab inside the pane and leaves the page around the frame usable."
    },
    {
      "type": "demo",
      "id": "glass-dialog-inline",
      "title": "An album in its own frame"
    },
    {
      "type": "h",
      "text": "Long content"
    },
    {
      "type": "p",
      "text": "The pane is never a scroll box itself: the glass is drawn a little past its edge, and a scroll box would cut it. It is a column no taller than the screen, so give the part that should scroll `min-h-0 overflow-y-auto` and keep the title and the actions outside it."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "open / defaultOpen / onOpenChange",
          "type": "boolean / boolean / (open: boolean, details) => void",
          "description": "On `GlassDialog`: control the dialog yourself, or let it keep its own state. `details.reason` says why it changed and `details.returnValue` what closed it."
        },
        {
          "name": "alert",
          "type": "boolean",
          "default": "false",
          "description": "An alert dialog: always modal, a press outside does not close it, focus starts on the first Close part, and its role is `alertdialog`. Its controller comes from `createAlertDialogController()` or `createConfirm()`."
        },
        {
          "name": "modal",
          "type": "boolean | 'trap-focus'",
          "default": "true",
          "description": "`true`: the page is inert and does not scroll. `trap-focus`: Tab stays in the pane, the page still scrolls and takes presses. `false`: a pane beside the page, with no dim."
        },
        {
          "name": "dismissible",
          "type": "boolean",
          "default": "true",
          "description": "Whether Escape and a press outside close it. `false` while a form has unsaved changes; `onDismissAttempt` then tells you someone tried."
        },
        {
          "name": "controller",
          "type": "DialogController",
          "description": "From `createDialogController()`: opens and closes the dialog from anywhere, and connects triggers outside it."
        },
        {
          "name": "GlassDialogTrigger material / size / icon / iconPosition / tint / pull",
          "type": "GlassButton props",
          "description": "The trigger is a GlassButton: clear glass, `md`, by default."
        },
        {
          "name": "GlassDialogTrigger asChild",
          "type": "boolean",
          "default": "false",
          "description": "Put the trigger on its single child (your own button, a `GlassButtonGroupItem`) instead of a GlassButton."
        },
        {
          "name": "GlassDialogTrigger shortcut",
          "type": "string",
          "description": "Keys that open it, as `mod+k` (Command on Apple platforms, Control elsewhere)."
        },
        {
          "name": "GlassDialogContent dim",
          "type": "number",
          "default": "0.3",
          "description": "How dark the page goes behind the pane, 0–1. `0` leaves it as it is."
        },
        {
          "name": "GlassDialogContent tint / blur / optics",
          "type": "number / number / GlassOptics",
          "default": "0.6 / 10.25",
          "description": "The pane's glass, as on Card: how much tint covers the page, how much it is frosted (px), and the fine-tuning."
        },
        {
          "name": "GlassDialogContent inline",
          "type": "boolean",
          "default": "false",
          "description": "Keep the pane and its dim inside the positioned box around the dialog instead of over the page."
        },
        {
          "name": "GlassDialogContent initialFocus / finalFocus",
          "type": "string | Element | () => Element",
          "description": "Where focus goes as it opens (default: the first focusable element) and after it closes (default: where it was)."
        },
        {
          "name": "GlassDialogContent className",
          "type": "string",
          "description": "Classes for the pane: `w-[min(28rem,calc(100%-2rem))]` (`20rem` for an alert), `rounded-[38px]`, `px-[22px] pt-[23px] pb-3.5`, `gap-4` by default."
        },
        {
          "name": "GlassDialogIcon",
          "type": "className",
          "description": "An icon over the title, at its leading edge: your app's mark or a symbol of what the pane is about."
        },
        {
          "name": "GlassDialogTitle / GlassDialogDescription",
          "type": "className",
          "description": "Name the dialog and say what it is for."
        },
        {
          "name": "GlassDialogFooter stack",
          "type": "boolean",
          "description": "The answers, written Cancel first. One or two share the row in one width; three, or two that do not fit, stack with the main action on top. `true` stacks them always, `false` keeps three in a row."
        },
        {
          "name": "GlassDialogClose variant",
          "type": "'quiet' | 'solid' | 'destructive'",
          "default": "'quiet'",
          "description": "A soft button in the pane's own tone (Cancel and every other answer), the main action in Apple's blue (systemBlue), or Apple's red (systemRed) in words on the soft button for an answer that destroys what the visitor did not set out to destroy. It closes the dialog; `onClick` runs as it does."
        },
        {
          "name": "GlassDialogClose type / value / action",
          "type": "'submit' / string / () => unknown",
          "description": "`type=\"submit\"` submits the `<form method=\"dialog\">` around it. `value` is reported as the `returnValue`. An `action` that returns a Promise keeps the dialog open, and the button pending, until it settles."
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
        "A modal `dialog` (an `alertdialog` with `alert`) named by its title and described by its description: always give it a `GlassDialogTitle`.",
        "Focus moves into the pane as it opens and Tab stays inside it; the rest of the page is inert and does not scroll.",
        "Escape, a press outside and every Close part close it, and focus returns to the trigger, or to where it was. An alert dialog is not closed by a press outside.",
        "An icon-only trigger or Close part needs an `aria-label`.",
        "With reduced motion the pane only fades. Without WebGL2 it is a plain frosted panel."
      ]
    }
  ]
}

export default page
