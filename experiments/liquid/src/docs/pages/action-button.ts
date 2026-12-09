import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A button for one async action. Its arrow floats apart as a glass droplet; press it and the droplet melts into the body, and stays.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "One async commit whose result belongs on the button: Deploy, Publish, Add to cart, Subscribe.",
        "Actions that stay done: the merged \"Deployed ✓\" is the new state of the page."
      ],
      "avoid": [
        "Plain links and instant actions: use GlassButton.",
        "Toggling back and forth between two states: use GlassTabs.",
        "More than one per screen: the droplet is the kit's one gooey effect, keep it special."
      ]
    },
    {
      "type": "install",
      "item": "action-button"
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassActionButton } from '@/components/liquid-glass'\n\n<GlassActionButton\n  material=\"tinted\"\n  className=\"bg-neutral-900 text-white\"\n  pendingLabel=\"Deploying\"\n  successLabel=\"Deployed\"\n  onAction={deploy} // return the promise\n>\n  Deploy\n</GlassActionButton>"
    },
    {
      "type": "h",
      "text": "The flow"
    },
    {
      "type": "list",
      "items": [
        "**Idle.** The arrow floats apart from the body as a separate glass droplet.",
        "**Press.** The droplet stretches back on a gooey bridge and melts into the body.",
        "**Pending.** One body; the label morphs to `pendingLabel` and a spinner turns where the arrow was, until the promise from `onAction` settles.",
        "**Success.** Still one body: `successLabel` and a check that draws itself in. As it lands the glass swells, as if hovered and pressed at the same time, lights up from its middle as a press lights it, and stretches the label and the check with it; it lets go a moment after the label is in. It stays merged, unless you set `resetAfter`.",
        "**Error.** If `onAction` throws, the droplet splits off again, `errorLabel` takes the label's place until the next press and `onActionError` gets the error.",
        "**Start over.** Change `resetKey` and the droplet splits off again from any state. Don't remount the button with `key`: that snaps it back."
      ]
    },
    {
      "type": "h",
      "text": "Examples"
    },
    {
      "type": "demo",
      "id": "glass-action-button-reset",
      "title": "Reset after success, and a failing action"
    },
    {
      "type": "p",
      "text": "With `resetAfter={2400}` the droplet splits off again 2.4 seconds after a success, ready for the next press. Any icon element can be the droplet with `icon`; the spinner and the check are built in."
    },
    {
      "type": "h",
      "text": "An action that turns the page"
    },
    {
      "type": "p",
      "text": "Some actions change everything on the screen: Publish, Pay, Sign in. Give that one button `sweep`. The page leans in towards where the wave will come from (the top of the screen, unless `from` says otherwise) for as long as the action runs, the button showing its `pendingLabel` and its spinner meanwhile; when the action succeeds the page is struck further in, a wave of colour crosses the screen, and behind it the success has landed and the page is the next one. The button at the top of this page has it, as a ring opening from under the button (`from: 'center'`) in four blues of its own (`colors`): press Deploy."
    },
    {
      "type": "code",
      "title": "publish.tsx",
      "code": "<GlassActionButton\n  pendingLabel=\"Publishing\"\n  successLabel=\"Published\"\n  onAction={publish}                                   // what the page waits on\n  sweep={{\n    change: () => router.push('/published'),           // what turns the page\n    from: 'top',                                       // or bottom, left, right, center\n    colors: ['#cb30e0', '#ff2d55', '#ff8d28', '#ffcc00'],\n  }}\n>\n  Publish\n</GlassActionButton>"
    },
    {
      "type": "p",
      "text": "This is Sweep (`sweepPage` of `glass-sweep.ts`), called from the button: `onAction` is the work the page waits on, and `sweep.change` is what turns the page, a navigation or a state update (flushed for you). `from` and `colors` are Sweep's own, and default to `SWEEP`'s; `sweep` alone, with no `change`, sends the band across the page as it is. The page is given a second and a half to lean in however soon the action is done, so keep `sweep` for an action worth that wait. An action that fails lets the page go without turning it. Where no sweep can play (reduced motion, no WebGL, no view transitions) the button behaves as it does without `sweep`, and `change` is still called. It is the same motion as glimm's Publish demo (glimm.dev, MIT), from which Sweep is ported."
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
          "type": "ReactNode",
          "description": "The idle label, and the button's accessible name."
        },
        {
          "name": "onAction",
          "type": "() => unknown",
          "description": "Required. Runs on press; return a promise to stay pending until it settles."
        },
        {
          "name": "onActionError",
          "type": "(error) => void",
          "description": "Called when `onAction` throws; the button returns to idle."
        },
        {
          "name": "pendingLabel",
          "type": "ReactNode",
          "default": "children",
          "description": "Label while `onAction` runs."
        },
        {
          "name": "successLabel",
          "type": "ReactNode",
          "default": "children",
          "description": "Label after it succeeds."
        },
        {
          "name": "errorLabel",
          "type": "ReactNode",
          "default": "children",
          "description": "Replaces the idle label after a failure, until the next press. Say what went wrong and that a press tries again."
        },
        {
          "name": "resetAfter",
          "type": "number",
          "default": "0",
          "description": "Milliseconds before splitting off again after a success. `0` stays merged."
        },
        {
          "name": "resetKey",
          "type": "unknown",
          "description": "Change it to return to idle: the droplet splits off again. A running action's result is dropped."
        },
        {
          "name": "icon",
          "type": "ReactNode",
          "default": "arrow",
          "description": "The droplet's idle icon."
        },
        {
          "name": "sweep",
          "type": "boolean | { change?: () => unknown; from?: SweepFrom; colors?: string[] | null; tune?: Partial<typeof SWEEP> }",
          "default": "false",
          "description": "Turns the page on a success: the page leans in towards where the wave will come from while the action runs, then a wave of colour crosses the screen with the success, and what `change` did, behind it. `from`, `colors` and `tune` (numbers of `SWEEP` for this turn alone) as on Sweep."
        },
        {
          "name": "material",
          "type": "'clear' | 'tinted'",
          "default": "'clear'",
          "description": "As on GlassButton."
        },
        {
          "name": "size",
          "type": "'sm' | 'md' | 'lg'",
          "default": "'md'",
          "description": "Height 32, 40 or 48 px."
        },
        {
          "name": "…rest",
          "type": "button attributes",
          "description": "Passed to the `<button>` (not `onClick`: use `onAction`)."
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
        "A real `<button>`; Enter and Space run the action.",
        "Pending sets `aria-busy`, and pending or done sets `aria-disabled` instead of `disabled`, so focus stays on the button.",
        "A `role=\"status\"` region announces the pending and success labels.",
        "With reduced motion the droplet and labels switch without animation, and `sweep` plays nothing: the page just turns."
      ]
    }
  ]
}

export default page
