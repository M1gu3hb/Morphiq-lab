import type { PageBody } from '../catalog'

// PENDIENTE DE TRADUCIR: texto en inglés tomado de src/docs/content.ts de Liquid Glass UI.
const page: PageBody = {
  "description": "Machine-readable docs and a skill, so assistants install the real components instead of re-inventing them.",
  "blocks": [
    {
      "type": "p",
      "text": "Every page of these docs exists as Markdown, and the whole set is published as `llms.txt` and `llms-full.txt`. Point your assistant at them, or install the skill."
    },
    {
      "type": "list",
      "items": [
        "`/llms.txt` — index of every page with one line each.",
        "`/llms-full.txt` — every page, every example, every prop in one file.",
        "`/docs/<page>.md` — one page as Markdown (also under `/tr/docs/`).",
        "`/r/<item>.json` — shadcn registry items."
      ]
    },
    {
      "type": "h",
      "text": "Install the skill"
    },
    {
      "type": "code",
      "title": "terminal",
      "code": "npx skills add bilalgursen/liquid-glass"
    },
    {
      "type": "p",
      "text": "The skill teaches an agent which component fits which need, the install command, the props, and the rule that matters most: copy the files verbatim and customise only through props and classes. From an example it takes how a component is called; the example's text, data and links are placeholders it replaces with yours."
    },
    {
      "type": "h",
      "text": "A prompt that works"
    },
    {
      "type": "code",
      "title": "prompt",
      "code": "Add a glass \"Deploy\" button that shows Deploying… then Deployed ✓.\nUse Liquid Glass UI (https://liquidglass.onemorethink.dev/llms.txt):\ninstall it with the shadcn CLI, use its GlassActionButton as documented,\nand do not modify the files in components/liquid-glass/."
    }
  ]
}

export default page
