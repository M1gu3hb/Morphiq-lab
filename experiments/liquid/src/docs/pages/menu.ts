import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A menu its button grows into: the button's own glass pours towards where the menu lies, below, above or beside it, and runs the same way back. With submenus, checkbox and radio items, groups and shortcuts.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A menu with structure: options that stay checked, one choice among a few, groups with a label, a submenu.",
        "A menu that must open to one side: above a bottom bar, beside a sidebar row.",
        "The three dots of a card or a row: a small round button that becomes its menu."
      ],
      "avoid": [
        "A few plain actions out of a button or a Button Group: use Dropdown Menu.",
        "Picking a value that stays shown on the control: use Select.",
        "A short form or a note about one control: use Popover."
      ]
    },
    {
      "type": "install",
      "item": "menu"
    },
    {
      "type": "note",
      "text": "The behaviour (keyboard, typeahead, focus, submenus, positioning, ARIA) comes from UI SDK, so Menu needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import {\n  GlassMenu,\n  GlassMenuContent,\n  GlassMenuItem,\n  GlassMenuSeparator,\n  GlassMenuTrigger,\n} from '@/components/liquid-glass/glass-menu'\n\n<GlassMenu>\n  <GlassMenuTrigger aria-label=\"More\" className=\"w-12 px-0\"><Ellipsis /></GlassMenuTrigger>\n  <GlassMenuContent align=\"end\">\n    <GlassMenuItem onSelect={save}>Save to library</GlassMenuItem>\n    <GlassMenuItem onSelect={share}>Share</GlassMenuItem>\n    <GlassMenuSeparator />\n    <GlassMenuItem destructive onSelect={remove}>Delete</GlassMenuItem>\n  </GlassMenuContent>\n</GlassMenu>"
    },
    {
      "type": "p",
      "text": "The button's glass is the menu. Pressed, its outline grows into the menu's on one spring: the edge that faces the menu runs ahead and the rest follows, so the glass pours towards its place instead of scaling up. The button's label softens and goes as the glass leaves it, and the items stay where they are while the glass opens over them. While the menu is out the button is not there: it has become the menu. Closing runs the same path back, and a close turned round half way carries on from where it is, at the speed it has. The trigger wears Button's clear glass, so it needs something behind it to bend."
    },
    {
      "type": "h",
      "text": "On any side"
    },
    {
      "type": "p",
      "text": "`side` on `GlassMenuContent` says where the menu lies (`bottom`, `top`, `left`, `right`) and `align` how it lines up with the button (`start`, `center`, `end`). The glass finds its own way there, and the menu flips to the other side when there is no room."
    },
    {
      "type": "demo",
      "id": "glass-menu-sides",
      "title": "Four buttons, four sides"
    },
    {
      "type": "h",
      "text": "Options, groups and shortcuts"
    },
    {
      "type": "p",
      "text": "`GlassMenuCheckboxItem` is an option that stays on or off, and `GlassMenuRadioItem`s in a `GlassMenuRadioGroup` share one value. Both keep the menu open, so several can be set in one visit. `GlassMenuGroup` with a `GlassMenuLabel` names a set of items. An item with a `shortcut` shows its keys through `GlassMenuShortcut`."
    },
    {
      "type": "demo",
      "id": "glass-menu-options",
      "title": "A view menu"
    },
    {
      "type": "h",
      "text": "Submenus"
    },
    {
      "type": "p",
      "text": "Put a `GlassMenuSub` among the items, with a `GlassMenuSubTrigger` and a `GlassMenuSubContent` inside. The row opens its submenu on hover, on a press and with the arrow key; the submenu is a card of the same glass that fades in beside its row. The menu at the top of the page has one."
    },
    {
      "type": "code",
      "title": "submenu.tsx",
      "code": "<GlassMenuContent>\n  <GlassMenuItem>Share</GlassMenuItem>\n  <GlassMenuSub>\n    <GlassMenuSubTrigger>Move to</GlassMenuSubTrigger>\n    <GlassMenuSubContent>\n      <GlassMenuItem>Favourites</GlassMenuItem>\n      <GlassMenuItem>Archive</GlassMenuItem>\n    </GlassMenuSubContent>\n  </GlassMenuSub>\n</GlassMenuContent>"
    },
    {
      "type": "h",
      "text": "Out of a button group"
    },
    {
      "type": "p",
      "text": "Wrap a GlassButtonGroup and the content in the menu, and put the trigger on one of the group's items with `asChild`. The whole group's glass is then the one that grows into the menu, and the menu takes its colour."
    },
    {
      "type": "code",
      "title": "toolbar.tsx",
      "code": "<GlassMenu>\n  <GlassButtonGroup>\n    <GlassMenuTrigger asChild>\n      <GlassButtonGroupItem aria-label=\"More\" className=\"px-0\"><Ellipsis /></GlassButtonGroupItem>\n    </GlassMenuTrigger>\n  </GlassButtonGroup>\n  <GlassMenuContent align=\"end\">\n    <GlassMenuItem>Mark as read</GlassMenuItem>\n    <GlassMenuItem destructive>Delete</GlassMenuItem>\n  </GlassMenuContent>\n</GlassMenu>"
    },
    {
      "type": "demo",
      "id": "glass-button-group-basic",
      "title": "The three dots of a toolbar"
    },
    {
      "type": "h",
      "text": "The motion on your own popup"
    },
    {
      "type": "p",
      "text": "Menu is built on `GlassPopup`: `useGlassPopup({ opening: 'grow' })` gives any control that opens a surface the same motion, with `GlassPopupAnchor` as the control's first child and `GlassPopupSurface` as the content's. Wrap the content's children in an element with `data-glass-list`. The numbers (the spring, which side leads, when the label goes and the content shows) are `MENU` in `engine.ts`."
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
          "description": "On `GlassMenu`: `quick`: it opens in 250 ms and closes in 200 (Emil Kowalski's timings), the same motion played faster. Left out: the page's tempo (`setGlassTempo`), else `default`, the speed it was made with."
        },
        {
          "name": "open / defaultOpen / onOpenChange",
          "type": "boolean / boolean / (open: boolean) => void",
          "description": "On `GlassMenu`: control the menu yourself, or let it keep its own state."
        },
        {
          "name": "GlassMenuTrigger className",
          "type": "string",
          "description": "The button is a pill 48px tall. `w-12 px-0` makes it round for a single icon (give it an `aria-label`)."
        },
        {
          "name": "GlassMenuTrigger asChild",
          "type": "boolean",
          "default": "false",
          "description": "Put the trigger on its single child (a `GlassButtonGroupItem`) instead of a glass button of its own: the group's glass grows into the menu."
        },
        {
          "name": "GlassMenuContent side",
          "type": "'bottom' | 'top' | 'left' | 'right'",
          "default": "'bottom'",
          "description": "Where the menu lies against its button. It flips when there is no room."
        },
        {
          "name": "GlassMenuContent align",
          "type": "'start' | 'center' | 'end'",
          "default": "'start'",
          "description": "How the menu lines up with the button along that side."
        },
        {
          "name": "GlassMenuContent sideOffset",
          "type": "number",
          "default": "8",
          "description": "The gap between the button and the menu, in px."
        },
        {
          "name": "GlassMenuItem onSelect",
          "type": "() => void",
          "description": "Runs when the item is pressed; the menu then closes (`closeOnSelect={false}` keeps it open)."
        },
        {
          "name": "GlassMenuItem destructive / disabled",
          "type": "boolean",
          "default": "false",
          "description": "`destructive` paints the item red, for Delete. `disabled` dims it and the keyboard skips it."
        },
        {
          "name": "GlassMenuItem shortcut",
          "type": "string",
          "description": "The item's keys, as `Mod+R`. Put a `GlassMenuShortcut` inside the item to show them."
        },
        {
          "name": "GlassMenuCheckboxItem value",
          "type": "string",
          "description": "Names the option (required)."
        },
        {
          "name": "GlassMenuCheckboxItem checked / defaultChecked / onCheckedChange",
          "type": "boolean / boolean / (checked: boolean) => void",
          "description": "The option's state, yours or its own. A check shows at its end while it is on."
        },
        {
          "name": "GlassMenuRadioGroup value / defaultValue / onValueChange",
          "type": "string / string / (value: string) => void",
          "description": "The one value its `GlassMenuRadioItem`s share; each item carries its own `value`."
        },
        {
          "name": "GlassMenuGroup / GlassMenuLabel",
          "type": "children",
          "description": "A set of items and its quiet heading."
        },
        {
          "name": "GlassMenuSeparator",
          "type": "className",
          "description": "A hairline between items."
        },
        {
          "name": "GlassMenuSub / GlassMenuSubTrigger / GlassMenuSubContent",
          "type": "children",
          "description": "A submenu, the row that opens it and its card. `GlassMenuSubContent` takes `side`, `align` and `sideOffset` too."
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
        "A button with `aria-haspopup` that opens a `menu` of `menuitem`, `menuitemcheckbox` and `menuitemradio` rows (the WAI-ARIA menu button pattern).",
        "Arrow keys, Home and End move through the items, typing a letter jumps to a match, Enter or Space runs the item. The right arrow opens a submenu and the left arrow closes it. Escape closes the menu and returns focus to the button.",
        "The button is hidden while the menu is out, and still there for the keyboard and for screen readers: focus returns to it on close.",
        "An icon-only button needs an `aria-label`.",
        "With reduced motion the menu opens and closes at once. Without WebGL2 it is a plain frosted list."
      ]
    }
  ]
}

export default page
