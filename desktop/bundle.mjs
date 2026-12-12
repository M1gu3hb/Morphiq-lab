import { build } from 'esbuild'
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
const app = 'dist/app', ui = app+'/ui', pet = '../experiments/pet'
await rm(app,{recursive:true,force:true})
await mkdir(ui,{recursive:true})
for (const file of ['package.json','preload.cjs','main.cjs']) await cp(file,app+'/'+file)
async function copy(file,output) {
  await mkdir(dirname(ui+'/'+output),{recursive:true})
  await cp(file,ui+'/'+output)
}
await copy('desk.css','desk.css')
await copy('renderer.js','renderer.js')
await copy(pet+'/src/styles/pet.css','pet/css/pet.css')
await copy('../site/fonts.css','fonts.css')
for (const font of ['geist','press-start-2p']) await copy('../site/fonts/'+font+'.woff2','fonts/'+font+'.woff2')
for (const image of ['flight','maze','crystal','icon-192']) await copy(pet+'/assets/'+image+'.png','pet/assets/'+image+'.png')
await cp('../experiments/liquid/assets/LICENSE-liquid-glass.txt',app+'/LICENSE-liquid-glass.txt')
const html = (await readFile(pet+'/index.html','utf8'))
  .replace(/<link rel="(manifest|apple-touch-icon)".*?>/g,'')
  .replace('<script type="module"','<script defer src="/renderer.js"></script><script type="module"')
  .replace('</head>','<link rel="stylesheet" href="/desk.css"></head>')
  .replace('</body>',await readFile('welcome.html','utf8')+'</body>')
await writeFile(ui+'/index.html',html)
await build({entryPoints:[pet+'/src/pages/pet.js'],bundle:true,format:'esm',splitting:true,
  jsx:'automatic',minify:true,target:'chrome140',outdir:ui+'/pet/js'})
