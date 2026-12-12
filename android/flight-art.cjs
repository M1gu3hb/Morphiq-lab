// Pixel art compartido. Generar desde la raíz con node android/flight-art.cjs.
const fs = require('node:fs')
const { chromium } = require('playwright')
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
  try {
    const page=await browser.newPage()
    const files=await page.evaluate(async font=>{
      document.fonts.add(await new FontFace('Pixel','url(data:font/woff2;base64,'+font+')').load())
      const c=document.createElement('canvas'),g=c.getContext('2d')
      c.width=32; c.height=240
      const box=(x,y,w,h,color)=>{g.fillStyle=color; g.fillRect(x,y,w,h)}
      const dark='#241545',gold='#ffad36',light='#fff4a1'
      box(3,16,26,224,dark)
      const facets=['#594ed9','#918bff','#5348c4','#6a5cf3','#302680','#493ca6']
      for(let i=0;i<6;i++) box(5+i*4,18,i===5?2:4,222,facets[i])
      for(let y=24;y<240;y+=24){
        for(let i=0;i<12;i++) {
          box(5+i,y+i,2,4,'#aabfff')
          box(16+i,y+11-i,1,4,'#353190')
        }
        box(7,y,2,9,'#baffff')
        box(13,y+4,3,3,'#998cff')
      }
      for(let i=0;i<15;i++){
        const r=Math.min(12,i)
        box(15-r,i,2+2*r,1,dark)
        if(i>=3) {
          box(18-r,i,r-2,1,'#63fdff')
          box(16,i,r-2,1,'#039fe8')
          if(i>5) box(15,i,2,1,'#e3fff9')
        }
      }
      box(0,13,32,10,dark); box(2,15,28,6,gold); box(2,15,28,2,light)
      box(4,17,5,3,'#fff1a1'); box(23,17,5,3,'#e77721')
      for(let j=-5;j<=5;j++){
        const r=5-Math.abs(j)
        box(15-r,18+j,r*2+2,1,dark)
        if (r>1) box(17-r,18+j,r*2-2,1,j<0?'#afffff':'#20cffc')
      }
      const crystal=c.toDataURL()
      c.width=630; c.height=108
      g.font='90px Pixel'; g.textAlign='center'; g.lineWidth=10; g.strokeStyle=dark
      g.strokeText('VUELO',315,99);g.strokeText('VUELO',315,89)
      g.fillStyle='white';g.fillText('VUELO',315,89)
      g.beginPath();g.rect(0,52,630,55);g.clip()
      g.fillStyle='#b9ecff';g.fillText('VUELO',315,89)
      return {crystal,flight:c.toDataURL()}
    },fs.readFileSync('site/fonts/press-start-2p.woff2').toString('base64'))
    for(const [name,url] of Object.entries(files)) fs.writeFileSync('experiments/pet/assets/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))
  } finally { await browser.close() }
})()
