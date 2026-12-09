import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A list of glass pills that each open into a card: the pill grows in width and height into a card with its content while the others make room, and up and down buttons step from card to card. A block of tiles that part is its other form.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A short list of things to look at one at a time, each with a few lines to say: the five pillars of Islam, the features of a product on a landing page, the steps of a tour beside a picture.",
        "Questions and answers, the sections of a settings page, the details of an order: use the tiles (`variant=\"tiles\"`)."
      ],
      "avoid": [
        "Switching between views of the same thing, where one is always shown: use Tabs.",
        "Actions, or a value to pick: use Menu, Dropdown Menu or Select.",
        "Content everyone needs to read: do not hide it behind a press."
      ]
    },
    {
      "type": "install",
      "item": "accordion"
    },
    {
      "type": "note",
      "text": "The behaviour (which items are open, the keyboard, the headings, ARIA, find in page) comes from UI SDK, so Accordion needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import {\n  GlassAccordion,\n  GlassAccordionClose,\n  GlassAccordionContent,\n  GlassAccordionItem,\n  GlassAccordionList,\n  GlassAccordionNext,\n  GlassAccordionPrevious,\n  GlassAccordionTrigger,\n} from '@/components/liquid-glass/glass-accordion'\n\n<GlassAccordion>\n  <GlassAccordionPrevious />\n  <GlassAccordionNext />\n\n  <GlassAccordionList>\n    <GlassAccordionItem value=\"salah\">\n      <GlassAccordionTrigger>Salah</GlassAccordionTrigger>\n      <GlassAccordionContent>Five prayers a day, facing the Kaaba.</GlassAccordionContent>\n    </GlassAccordionItem>\n    <GlassAccordionItem value=\"sawm\">\n      <GlassAccordionTrigger>Sawm</GlassAccordionTrigger>\n      <GlassAccordionContent>The fast of Ramadan, from dawn until sunset.</GlassAccordionContent>\n    </GlassAccordionItem>\n  </GlassAccordionList>\n\n  <GlassAccordionClose />\n</GlassAccordion>"
    },
    {
      "type": "p",
      "text": "Closed, every item is a pill as wide as its label. Press one and it grows into a card over 0.45 s (0.3 s with `tempo=\"quick\"`, shrinking back in 0.25 s), width and height together, while the pills above and below make room. Its label leaves at once; the content arrives once the card has room for it, rising a little. Press another pill and the two change places. The motion is that of Chánh Đại's Apple Accordion (MIT), written on the engine's frame so each pill's glass is drawn at the size the pill has on that frame."
    },
    {
      "type": "p",
      "text": "A card is closed by Escape, by `GlassAccordionClose`, or by opening another: its own label is gone while it is open. `GlassAccordionPrevious` and `GlassAccordionNext` open the item above or below without closing the card, and skip disabled items. The three buttons show only while a card is open and are yours to place, with classes; leave them out if you do not need them. The items go inside `GlassAccordionList`, and a card is at most 400 px wide and never wider than the accordion less 80 px. `value` and `onValueChange` say which card is open (a list, as UI SDK keeps it), to show something beside the list that goes with it."
    },
    {
      "type": "p",
      "text": "The pills wear the glass of everything that opens over the page, Dialog's pane among them: a 60% tint (white, or black on a dark page), a 10 px frost and a rim that bends the page close to the edge. So put the accordion over something: a picture, a coloured section, a page of text. `tint`, `blur` and `optics` on `GlassAccordion` set your own, and the text follows the tone of the glass."
    },
    {
      "type": "h",
      "text": "Tiles"
    },
    {
      "type": "demo",
      "id": "glass-accordion-tiles",
      "title": "A block of tiles that part (variant=\"tiles\")"
    },
    {
      "type": "p",
      "text": "`variant=\"tiles\"` is the accordion for questions and answers. Its items are the accordion's own children, with no list and no buttons. Closed, the tiles lie against each other as one block: only its outer corners are round. Press a question and its tile steps 10 px away from its neighbours, all four of its corners round, and the corners that face it round with them. Its height opens on a spring that goes about a tenth past its size and settles; closing, it sinks as far under its rest height and comes back. The answer clears from a 2 px blur as it fades in. Pressing the open tile closes it, and `bounce={false}` lets the height settle without going past its size."
    },
    {
      "type": "code",
      "title": "faq.tsx",
      "code": "<GlassAccordion variant=\"tiles\" defaultValue={['hours']}>\n  <GlassAccordionItem value=\"hours\">\n    <GlassAccordionTrigger>When does the fast begin and end?</GlassAccordionTrigger>\n    <GlassAccordionContent>From dawn until sunset.</GlassAccordionContent>\n  </GlassAccordionItem>\n  <GlassAccordionItem value=\"fitr\">\n    <GlassAccordionTrigger>What is zakat al-fitr?</GlassAccordionTrigger>\n    <GlassAccordionContent>A charity given before the Eid prayer.</GlassAccordionContent>\n  </GlassAccordionItem>\n</GlassAccordion>"
    },
    {
      "type": "h",
      "text": "More than one open"
    },
    {
      "type": "p",
      "text": "One item is open at a time. `multiple` lets several stay open: each pill is its own card, and each open tile stands apart. `collapsible={false}` keeps one item open at all times. `value` and `onValueChange` control it; the value is always a list of the open items."
    },
    {
      "type": "code",
      "title": "settings.tsx",
      "code": "const [open, setOpen] = useState(['profile'])\n\n<GlassAccordion variant=\"tiles\" multiple value={open} onValueChange={setOpen}>\n  <GlassAccordionItem value=\"profile\">…</GlassAccordionItem>\n  <GlassAccordionItem value=\"billing\">…</GlassAccordionItem>\n  <GlassAccordionItem value=\"team\" disabled>…</GlassAccordionItem>\n</GlassAccordion>"
    },
    {
      "type": "h",
      "text": "Content the page can find"
    },
    {
      "type": "p",
      "text": "Closed content leaves the page. `keepMounted` keeps it in the HTML, hidden, so a crawler that runs no script still reads it; `hiddenUntilFound` also lets the browser's find in page match its text, and the item opens when it does. Set either on `GlassAccordion` for every item, or on one `GlassAccordionContent`."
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
          "description": "On `GlassAccordion`: `quick`: a card opens in 0.3 s and closes in 0.25 instead of 0.45, and the tiles move on a stiffer spring (Emil Kowalski's timings). Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "variant",
          "type": "'pills' | 'tiles'",
          "default": "'pills'",
          "description": "Pills that each open into a card, or a block of tiles that part to let one open."
        },
        {
          "name": "value / defaultValue / onValueChange",
          "type": "string[] / string[] / (value: string[], details) => void",
          "description": "On `GlassAccordion`: the values of the open items. Control them yourself, or let the accordion keep its own state."
        },
        {
          "name": "multiple",
          "type": "boolean",
          "default": "false",
          "description": "Whether several items can be open at once."
        },
        {
          "name": "collapsible",
          "type": "boolean",
          "default": "true",
          "description": "Whether the open item can close. `false` keeps one open."
        },
        {
          "name": "disabled",
          "type": "boolean",
          "default": "false",
          "description": "Stops every item from opening or closing. On `GlassAccordionItem`: that item."
        },
        {
          "name": "bounce",
          "type": "boolean",
          "default": "true",
          "description": "Tiles: whether the height goes a little past its size before it settles."
        },
        {
          "name": "tint / blur / optics",
          "type": "number / number / GlassOptics",
          "default": "0.6 / 10.25",
          "description": "The glass, as on Card: how much tint covers the page, how much it is frosted (px), and the fine-tuning."
        },
        {
          "name": "keepMounted / hiddenUntilFound",
          "type": "boolean",
          "default": "false",
          "description": "Keep closed content in the page, hidden; let find in page open it. Also on `GlassAccordionContent`, for one item."
        },
        {
          "name": "controller",
          "type": "AccordionController",
          "description": "From `createAccordionController()`: opens, closes and toggles items from anywhere (`open(value)`, `closeAll()`)."
        },
        {
          "name": "GlassAccordionList className",
          "type": "string",
          "description": "Pills: the column the items stand in (`flex flex-col items-start gap-3`)."
        },
        {
          "name": "GlassAccordionItem value",
          "type": "string",
          "description": "Names the item in the accordion's `value`; the up and down buttons step only to items that have one. `onOpenChange` runs before it opens or closes."
        },
        {
          "name": "GlassAccordionItem className",
          "type": "string",
          "description": "Classes for the pill (its corners are 28 px; its size belongs to the motion) or for the tile (`px-6` by default; its 18 px corners and the 10 px around an open tile belong to the motion)."
        },
        {
          "name": "GlassAccordionTrigger / GlassAccordionContent className",
          "type": "string",
          "description": "Classes for the label (a pill's: `h-14 ps-3.5 pe-8 text-base font-medium`) and for the content (a card's: `p-7 text-base`)."
        },
        {
          "name": "GlassAccordionPrevious / Next / Close",
          "type": "button props",
          "description": "Pills: the kit's own `GlassButton`, as 36 px discs. `className` places them, `aria-label` names them in your language (default `Previous`, `Next`, `Close`), and `children` replaces the icon."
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
        "Every label is a `<button>` inside a heading (`h3`), with `aria-expanded` and `aria-controls`; its content is a `region` named by the label.",
        "Pills: focus moves into the card as it opens, and Escape or Close returns it to the pill. The up and down buttons keep focus, so pressing one again keeps stepping; at an end they are `aria-disabled`, not removed.",
        "Tiles: Tab moves from question to question; Enter and Space open and close.",
        "Closed content is out of the page, or hidden with `keepMounted`, so it is never read or focused while closed.",
        "With reduced motion a card or a tile takes its size at once and the content only fades. Without WebGL2 the pills and the tiles are plain frosted panels."
      ]
    }
  ]
}

export default page
