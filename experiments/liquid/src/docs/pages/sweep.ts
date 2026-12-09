import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A page that turns behind a wave of colour: the page leans in towards where the wave will come from while the work runs and is struck further in when it is done, a wave crosses the screen, bending and blurring the page as it passes and leaving its colour on the edges, and the next page is there behind it. You choose where it comes from and what it is coloured with.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "The one step that changes everything on the screen: signing in, paying, opening the product from its landing page.",
        "A page that has to wait for something first (a route that loads, a request): the lean is the wait, and the wave leaves when it is over.",
        "The end of a Slide to Confirm: the page starts leaning in while the thumb is still being pulled (`pullPage`)."
      ],
      "avoid": [
        "Every link and every tab: it takes the whole screen for two seconds. Ordinary navigation just navigates.",
        "Something that changes a part of the page: a Dialog, a Popover or an Accordion opens where it is.",
        "News nobody asked for: that is Toast. Its page leans in the same way, and stays the same page."
      ]
    },
    {
      "type": "install",
      "item": "sweep"
    },
    {
      "type": "note",
      "text": "Sweep needs no package and is not a React component: it is a function you call. The turn is a view transition (the View Transitions API), and the wave and the lean are drawn with WebGL. Where one of them is missing, or with reduced motion on, `sweepPage` plays nothing and returns `false`: turn the page yourself, as the examples do. It brings its own CSS, added to the page on the first sweep."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "open.tsx",
      "code": "import { GlassButton } from '@/components/liquid-glass'\nimport { sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'\n\nfunction open(button: Element) {\n  const work = router.preloadRoute({ to: '/app' })      // what the page waits on\n  const change = () => router.navigate({ to: '/app' })  // what turns it\n  // false: nothing plays here (reduced motion, no WebGL, no view transitions).\n  if (!sweepPage({ ...sweepFrom(button), work, change })) work.then(change)\n}\n\n<GlassButton onClick={(event) => open(event.currentTarget)}>Open the app</GlassButton>"
    },
    {
      "type": "p",
      "text": "`sweepFrom(control)` gives the sweep what it needs from the control that was pressed: the point the page leans in towards, which is where the wave will come from (the place on that side of the screen in line with the control, or the control itself for a ring), and the control itself, which is left as it is while the page leans in. `work` is a promise the page waits on. The page leans in for as long as it takes, a second and a half at the least, and is struck further in when it settles. Then `change` runs, inside a view transition: whatever it does (a navigation, a state update flushed with `flushSync`), the new page has to be there when it returns or resolves. The wave crosses, with the old page still ahead of it and the new one behind, and a ripple leaves the control through the old page. The new page takes presses as soon as the wave's front has left the screen, and a press, a scroll or a key ends the turn at once. One sweep plays at a time, and what was pressed takes no second press until the turn is over (it is `inert` for that long). A `work` that fails lets the page go without turning it."
    },
    {
      "type": "h",
      "text": "Where it comes from, and its colours"
    },
    {
      "type": "p",
      "text": "`from` is where the wave comes from: `top` (the default), `bottom`, `left` or `right` send a front across the screen from that side; `center` opens a ring from under the control instead: the wave goes around the control, never over it, and the control stays in front until the ring has left it behind. The page leans in towards the same place the wave comes from, so the bend and the light are one thing. `colors` is four colours of your own, as hex; `null` is the kit's own palette (cyan, blue, indigo, purple). The wave runs through the four, read from its back to its front: deep, vivid, light, pale. The pale one rides ahead of the front, and the deep one trails it. Give them to one call, or set them once for the whole app on `SWEEP`, the object every sweep reads its defaults from. Choose below and play it: a set fills the four colours, and each of the four can be changed. What you see is what the call under the button gives you."
    },
    {
      "type": "demo",
      "id": "glass-sweep-options",
      "title": "Choose a side and four colours, then play it"
    },
    {
      "type": "code",
      "title": "sweep.ts",
      "code": "import { SWEEP, sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'\n\n// From the back of the wake to its front: deep, vivid, light, pale.\nconst GREEN = ['#0d4d1e', '#3fae2a', '#86d44a', '#e4f5dc']\n\n// For one call:\nsweepPage({ ...sweepFrom(button, 'left'), colors: GREEN, work, change })\n\n// Or once, for every sweep in the app:\nSWEEP.from = 'left'\nSWEEP.colors = GREEN"
    },
    {
      "type": "h",
      "text": "After a slide"
    },
    {
      "type": "p",
      "text": "A Slide to Confirm is pulled before it is confirmed, and the page can lean in with the pull: `pullPage(slider)` draws the page in a little as the thumb goes, and takes it back with the thumb when it is let go early. The `sweepPage` that the slide's `onConfirm` calls carries on from where the slide left the page. Give it the slide itself, the element with `role=\"slider\"`. A box around the slide marked `data-sweep-keep` is what the page leans in around, instead of the track alone: a held thumb's shadow falls outside the track, and the picture of the page would cut it off there. Something above the control that moves by itself (a marquee) is marked `data-sweep-above`, and the lean stops short of it."
    },
    {
      "type": "code",
      "title": "hero.tsx",
      "code": "import { useEffect, useRef } from 'react'\n\nimport { GlassSlideToConfirm } from '@/components/liquid-glass'\nimport { pullPage, sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'\n\nconst slide = useRef<HTMLDivElement>(null)\nconst slider = () => slide.current?.querySelector('[role=\"slider\"]')\n\n// The page leans in as the thumb is pulled. What it returns stops it.\nuseEffect(() => {\n  const control = slider()\n  if (control) return pullPage(control)\n}, [])\n\nconst open = () => {\n  const work = router.preloadRoute({ to: '/app' })\n  const change = () => router.navigate({ to: '/app' })\n  const control = slider()\n  if (!control || !sweepPage({ ...sweepFrom(control), work, change })) work.then(change)\n  return work  // the slide shows its spinner until then\n}\n\n// Room for the thumb's shadow: the page leans in around this box.\n<div ref={slide} data-sweep-keep=\"\" className=\"rounded-[80px] px-8 pt-3 pb-16\">\n  <GlassSlideToConfirm onConfirm={open}>Slide to open</GlassSlideToConfirm>\n</div>"
    },
    {
      "type": "h",
      "text": "The numbers"
    },
    {
      "type": "p",
      "text": "What crosses the screen is a wave (`SWEEP.look`, `'wave'`): it bends and blurs the page along its front, throws particles ahead and leaves its colour on the edges of the screen, and the new page is the page itself right behind it. It is Jakub Antalik's Distortion Waves (libraries.dev/waves, MIT), its two files taken whole into the kit (`glass-wave-model.ts`, `glass-wave-renderer.ts`); its own numbers go in `SWEEP.wave`, over the defaults of its type, and `SWEEP.letGo` is how long the page takes to let go as it leaves. Where there is no WebGL2 the band that came before it plays in its place. Everything else about the turn is a number on `SWEEP`, read as each sweep begins: how long the page leans in (`gather`), how far in it waits and how far the blow takes it (`hold`, `strike`), the ripple that leaves the control (`ripple`, `rippleRun`), how long the page takes to let go and the band to cross (`release`, `run`), how narrow and how curved the band is (`tight`, `curve`), its brightness on a light page and on a dark one (`brightness`, `dim`), the wake a band with colours of its own leaves, the line at its front and the specks of light in it (`wake`, `line`, `dots`; with `wake` at 0 that band is a crest like the palette's, its four colours run into one another), and how far a slide draws the page in (`drag`). Each is described in `glass-sweep.ts`. They are tuned together: change one at a time, and leave them alone if the turn already looks right. The motion is ported from glimm (glimm.dev, MIT); what was taken and what is different is written at the top of the file."
    },
    {
      "type": "h",
      "text": "A turn of its own"
    },
    {
      "type": "p",
      "text": "One turn in an app can differ from the rest without touching `SWEEP`: `tune` takes any of its numbers for that call alone. This site's theme switch is such a turn. It is glimm's \"Toggle the theme\" (glimm.dev/demos/theme, MIT), with that demo's numbers: the page leans in all the way in 620 ms with nothing to wait on, the theme changes, and a narrower band takes 2.7 s to come down, with the new theme behind it. A `hold` that is no less than `strike` leaves nothing for a blow: the page then softens and the band comes up to strength with the lean itself. Two numbers exist for a turn like this one, and are off by default. `soft` lets the old page run into the new one under the band (in half-widths of the band, either side of its crest; 0 cuts the old page along the crest), which a turn between a light page and a dark one needs: a cut shows as a line there. `dusk` darkens the rest of the page a little while it leans in. `palette` is the cosine palette the band reads when `colors` is `null`."
    },
    {
      "type": "code",
      "title": "theme.ts",
      "code": "import { sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'\n\n// glimm's theme demo: a quick lean with no blow, a narrow band, a soft edge.\nconst TURN = { gather: 620, hold: 1, strike: 1, snap: 440, release: 220, run: 2700, tight: 28, curve: 0.12, alpha: 1.1, brightness: 1.15, dim: 1.15, swell: 0.15, tones: 0, soft: 1.2, dusk: 0.09 }\n\nfunction turnTheme(next: 'light' | 'dark', button: Element) {\n  const change = () => document.documentElement.setAttribute('data-theme', next)\n  if (!sweepPage({ ...sweepFrom(button, 'top'), tune: TURN, work: Promise.resolve(), change })) change()\n}"
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "sweepPage(options)",
          "type": "(options) => boolean",
          "description": "Turns the page behind a wave. Returns `false` when nothing plays (reduced motion, no WebGL, no view transitions, a hidden page, or a sweep already on the screen): `change` is not called then."
        },
        {
          "name": "work",
          "type": "Promise<unknown>",
          "description": "What the page waits on. It leans in for as long as this takes (`SWEEP.gather` ms at the least), and the wave leaves when it settles. If it rejects, the page is let go and nothing turns."
        },
        {
          "name": "change",
          "type": "() => unknown",
          "description": "Turns the page. It runs inside the view transition, so what it returns is waited for, 200 ms at most: a page that takes longer is not held under a still picture, and the wave runs over it once it is there."
        },
        {
          "name": "from",
          "type": "'top' | 'bottom' | 'left' | 'right' | 'center'",
          "default": "SWEEP.from (top)",
          "description": "Where the wave comes from: a side of the screen, or `center`, a ring that opens from `at`, from under the control."
        },
        {
          "name": "colors",
          "type": "string[] | null",
          "default": "SWEEP.colors (null)",
          "description": "Four colours of your own (hex), read from the back of the wave to its front: deep, vivid, light, pale. `null` is the kit's palette."
        },
        {
          "name": "at",
          "type": "{ x: number; y: number }",
          "description": "The point of the viewport the page leans in towards, in CSS px. `sweepFrom` gives where the wave comes from: the place on that side of the screen in line with the control, or the control's middle for `center`."
        },
        {
          "name": "keep",
          "type": "Element",
          "description": "The element that was pressed: it is left as it is, live, while the page leans in around it, and takes no press until the turn is over. `sweepFrom` gives the control, or the box around it marked `data-sweep-keep`."
        },
        {
          "name": "under",
          "type": "Element | null",
          "default": "keep",
          "description": "What a ring (`center`) comes out from under: the wave goes around it, and it stays in front until the ring has left it behind. `sweepFrom` gives the control itself. `null`: nothing is kept clear, and the ring crosses what was pressed too (for clear glass, which would otherwise be a hole in the wave)."
        },
        {
          "name": "span",
          "type": "number",
          "description": "How far the lean reaches, in CSS px. Default: the shorter side of the screen. `sweepFrom` stops it short of anything above the control marked `data-sweep-above`."
        },
        {
          "name": "above",
          "type": "number",
          "description": "A line of the viewport the lean does not reach above, in CSS px from its top: what runs by itself up there (a marquee) is left alone. `sweepFrom` gives the bottom of anything above the control marked `data-sweep-above`."
        },
        {
          "name": "tune",
          "type": "Partial<typeof SWEEP>",
          "description": "Numbers of `SWEEP` for this turn alone (see \"A turn of its own\"). `from` and `colors` win over it."
        },
        {
          "name": "sweepFrom(control, from?)",
          "type": "(Element, from?) => { at, keep, under, span, above, from }",
          "description": "What a sweep from a control is given, ready to spread into `sweepPage`. The point is where the wave comes from: on a side, the place of that side in line with the control; with `center`, the control's middle, or for a slide the far end of its track, where the slide ended."
        },
        {
          "name": "pullPage(slider, from?)",
          "type": "(Element, from?) => () => void",
          "description": "The page leans in as a slide is pulled, before its sweep; `slider` is the element with `role=\"slider\"`. Returns what stops it."
        },
        {
          "name": "warmSweep(control?, from?)",
          "type": "(Element?, from?) => () => void",
          "description": "Makes what the first sweep needs ahead of it, while the page is idle: the lean's picture of the page and the shaders of the lean and of the wave. Made as they are first needed, they are made in the middle of the gesture, and the first turn drops frames a repeat does not. `pullPage` calls it by itself, `SWEEP.warm` ms after it is called (0: never); call it yourself for a sweep that starts from a button. Returns what stops it."
        },
        {
          "name": "SWEEP",
          "type": "object",
          "description": "The defaults every sweep reads as it begins: `from`, `colors`, and the numbers of the turn (see above)."
        }
      ]
    }
  ]
}

export default page
