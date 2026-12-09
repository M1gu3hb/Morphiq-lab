import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "A date and time picker of wheels that turn like a drum. Flick one and it glides on and lands on an entry; drag one past its end and it stretches and comes back. Every wheel is a segment of UI SDK's Date Input, so the keyboard, typing and the form work as in any date field.",
  "blocks": [
    {
      "type": "when",
      "use": [
        "A time that is near and roughly known: sending later, a reminder, a booking in the next weeks.",
        "A time alone (`mode=\"time\"`), with a minute step that matches what can be booked (`minuteStep`).",
        "A touch screen, where turning a wheel is quicker than typing digits."
      ],
      "avoid": [
        "A date people know by heart (a birthday) or one far off: typing it is quicker. Use UI SDK's Date Input.",
        "Choosing a day by where it falls in the week or month: a calendar shows that, a wheel does not."
      ]
    },
    {
      "type": "install",
      "item": "date-reel"
    },
    {
      "type": "note",
      "text": "The behaviour (the segments in the locale's order, the arrow keys, typing digits, AM and PM, min and max, unavailable dates, the hidden input the form submits, the Field it is in) comes from UI SDK's Date Input (Time Input with `mode=\"time\"`), so Date Reel needs `@ui-sdk/core` and `@ui-sdk/react`. The install command adds them at the exact version this was built on: UI SDK is in beta and its API may still change."
    },
    {
      "type": "h",
      "text": "Usage"
    },
    {
      "type": "code",
      "title": "app.tsx",
      "code": "import { GlassDateReel } from '@/components/liquid-glass/glass-date-reel'\n\n<GlassDateReel aria-label=\"Send at\" defaultValue=\"2026-12-10T09:00\" minuteStep={5} onValueChange={(value) => schedule(value)} />"
    },
    {
      "type": "p",
      "text": "The value is UI SDK's: an ISO string, `\"2026-12-10T09:00\"` (`\"2026-12-10\"` with `mode=\"date\"`, `\"09:00\"` with `mode=\"time\"`), and `onValueChange` runs once a wheel has come to rest, not while it turns. The month, the day, the hour and the minute go round; the year ends. The clock is the page language's: 24 hours in Turkish, with no AM/PM wheel; in a 12 hour language (English) that wheel ends too. A tap on an entry above or below the band turns it in, and the mouse wheel turns a wheel too. To set the value from elsewhere (a button for tomorrow at nine), pass UI SDK's controller (`createDateInputController()`): the wheels turn to it one after another."
    },
    {
      "type": "p",
      "text": "The motion was measured frame by frame on Arc UI's Date reel and rebuilt on the kit's own code (`DATE_REEL`): a row turns the drum 20° and narrows as it turns away, under the finger the drum's face moves with it, a flick slows by friction and is reshaped a little so that it lands on an entry exactly, and a wheel let go settles on a spring that does not bounce. The band across the wheels is a flat fill, not glass, and a sharp copy of the wheels above it shows what it holds."
    },
    {
      "type": "h",
      "text": "API reference"
    },
    {
      "type": "props",
      "rows": [
        {
          "name": "mode",
          "type": "'datetime' | 'date' | 'time'",
          "default": "'datetime'",
          "description": "Which wheels: the date and the time, the date alone, or the time alone (on UI SDK's Time Input)."
        },
        {
          "name": "value / defaultValue / onValueChange",
          "type": "string | null",
          "description": "As on UI SDK's Date Input, with the reason for each change. Left out, the wheels start at now."
        },
        {
          "name": "min / max",
          "type": "string",
          "description": "The earliest and latest value (ISO); outside them the value is invalid and the text on the band turns red. They also bound the year wheel (100 years back and 20 ahead by default)."
        },
        {
          "name": "minuteStep",
          "type": "1 | 5 | 10 | 15 | 30",
          "default": "1",
          "description": "Minutes between two entries of the minute wheel. The arrow keys go from entry to entry, and a typed minute between two is taken to the nearer one."
        },
        {
          "name": "hourCycle",
          "type": "12 | 24",
          "description": "A 12 or 24 hour clock. Defaults to the locale's: 12 in American English, 24 in Turkish."
        },
        {
          "name": "locale",
          "type": "string",
          "description": "The order of the wheels, the month names and the clock (AM/PM only where the language uses a 12 hour clock). Defaults to the page's language."
        },
        {
          "name": "unavailable",
          "type": "DateMatchers",
          "description": "Dates that can't be chosen, as in UI SDK's Calendar."
        },
        {
          "name": "intro",
          "type": "boolean",
          "default": "true",
          "description": "The wheels turn in one after another the first time the picker is seen."
        },
        {
          "name": "controller",
          "type": "DateInputController",
          "description": "UI SDK's controller, to set, clear or focus it from elsewhere: the wheels turn to a value set this way."
        },
        {
          "name": "name / form / required / disabled / readOnly",
          "type": "UI SDK Date Input",
          "description": "As on UI SDK's Date Input: the form submits the ISO value under `name`."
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
        "It is UI SDK's group of spinbuttons, named by its Field's label or `aria-label`: each wheel is the input of its segment, named by its unit and read with its value.",
        "Tab moves from wheel to wheel; the arrow keys, Page Up and Page Down, Home and End and digits change the focused one, and the wheel turns to what they set.",
        "On a phone a press turns the wheel and brings up no keyboard.",
        "With reduced motion the wheels go to their entry at once and only fade in."
      ]
    }
  ]
}

export default page
