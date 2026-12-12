// Genera las secuencias nativas directamente con el dibujante de la PWA.
const {chromium} = require('playwright')
const fs = require('node:fs')
// Parámetros del menú por defecto de Antes (kit), sin importar src/lab.
const engine = fs.readFileSync('experiments/liquid/src/components/liquid-glass/engine.ts','utf8')
const gooey = engine.split('export const GOOEY = {')[1].split('\n}')[0]
const values = ['openSpeed','closeSpeed','itemsAt','itemsGap','itemsFade','smallNeckSoftness','detachAt','snapSpeed']
const fields = values.map(key => {
  const number = gooey.match(new RegExp('\\b'+key+': ([0-9.]+),'))[1]
  return 'static final float '+key+'='+number+'f;'
})
fs.writeFileSync(require('path').join(require('path').dirname(process.argv[2]),'../Before.java'),
  'package mx.com.morphiq.morfi; final class Before { '+fields.join(' ')+' }')
const source = fs.readFileSync('experiments/pet/src/sprite.js','utf8')
;(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM})
  try {
    const page = await browser.newPage()
    await page.addScriptTag({content:source.replaceAll('export ', '')})
    const font = fs.readFileSync('site/fonts/press-start-2p.woff2').toString('base64')
    const title = await page.evaluate(async data => {
      const face = new FontFace('Pixel', 'url(data:font/woff2;base64,'+data+')')
      document.fonts.add(await face.load())
      const canvas = document.createElement('canvas')
      canvas.width=340
      canvas.height=86
      const g = canvas.getContext('2d')
      g.font='64px Pixel'
      g.lineWidth=9
      g.strokeStyle='#141c3d'
      g.fillStyle='#fff9e4'
      g.strokeText('Morfi',10,72)
      g.strokeText('Morfi',10,66)
      g.fillText('Morfi',10,66)
      return canvas.toDataURL()
    },font)
    fs.writeFileSync(process.argv[3],Buffer.from(title.split(',')[1],'base64'))
    await page.addScriptTag({content:fs.readFileSync('experiments/pet/src/icons.js','utf8').replaceAll('export ','')})
    for (const name of ['eat','ball','code','sleep','chat','heart','mute','sound']) {
      const data = await page.evaluate(n=>icon(n).toDataURL(),name)
      fs.writeFileSync(require('path').join(require('path').dirname(process.argv[3]),name+'.png'),Buffer.from(data.split(',')[1],'base64'))
    }
    const atlas = await page.evaluate(() => {
      const actions = ['idle','wave','walk','love','grumpy','eat','code','sleep','kick','swing','fly','land','present','soar']
      const cell = document.createElement('canvas'), sheet = document.createElement('canvas')
      cell.width=80
      cell.height=98
      sheet.width=36*80
      sheet.height=actions.length*2*98
      const g = sheet.getContext('2d')
      actions.forEach((action,row) => {
        for (let i=0; i<72; i++) {
          const t = i/FPS
          const p = pose(action,t,t)
          draw(cell.getContext('2d'),p)
          g.drawImage(cell,(i%36)*80,(row*2+Math.floor(i/36))*98)
        }
      })
      return sheet.toDataURL()
    })
    fs.writeFileSync(process.argv[2],Buffer.from(atlas.split(',')[1],'base64'))
  } finally {
    await browser.close()
  }
})()
