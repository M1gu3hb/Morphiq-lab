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
      // Torres de observatorio con piedra de lapislázuli y anillos de latón.
      c.width=48; c.height=480
      const box=(x,y,w,h,color)=>{g.fillStyle=color; g.fillRect(x,y,w,h)}
      const dark='#1b103d',gold='#ffaa34',light='#fff6b0'
      box(5,29,38,452,dark)
      for(let j=32;j<480;j+=32){
        box(8,j,32,30,'#453884')
        box(9,j,21,28,'#6558bd')
        box(10,j,5,28,'#9186e6')
        box(9,j,29,3,'#afa4ff')
        box(15,j+10,15,20,dark)
        box(18,j+7,9,4,dark)
        box(18,j+13,9,15,'#1fa1de')
        box(21,j+10,3,15,'#9affff')
        box(16,j+25,14,2,'#344878')
        box(7,j+29,34,3,dark)
        if (j%96===0) {
          box(3,j-5,42,10,dark);box(5,j-3,38,6,'#cf642c')
          box(5,j-3,36,3,gold);box(8,j-3,10,2,light)
        }
      }
      for(let j=0;j<20;j++){
        const r=Math.floor(j/2)*2+2
        box(24-r,j,2*r,2,dark)
        if(j>3) {
          box(27-r,j,r-3,2,'#6cfdff')
          box(24,j,r-3,2,'#098ad9')
          box(21,j,3,2,'#dbffff')
        }
      }
      for(const x of [0,38]) {
        box(x,10,10,23,dark);box(x+2,12,6,18,gold);box(x+2,12,3,11,light)
      }
      box(0,22,48,16,dark);box(2,24,44,11,'#b2502d')
      box(2,24,44,7,gold);box(2,24,42,2,light)
      for(const x of [6,36]) box(x,28,5,4,'#6c3165')
      for(let j=-11;j<=11;j++){
        const r=11-Math.abs(j)
        box(23-r,29+j,2*r+2,1,dark)
        if(r>2) box(26-r,29+j,r*2-4,1,j<0?'#9afff6':'#00a0ff')
        if(r>6) box(30-r,29+j,2*r-12,1,'#e3ffff')
      }
      const crystal=c.toDataURL()
      c.width=630; c.height=108
      g.font='90px Pixel'; g.textAlign='center'; g.lineWidth=10; g.strokeStyle=dark
      g.strokeText('VUELO',315,99);g.strokeText('VUELO',315,89)
      g.fillStyle='white';g.fillText('VUELO',315,89)
      g.beginPath();g.rect(0,52,630,55);g.clip()
      g.fillStyle='#b9ecff';g.fillText('VUELO',315,89)
      const flight=c.toDataURL()
      c.width=630; c.height=108
      g.font='62px Pixel';g.textAlign='center';g.lineWidth=9;g.strokeStyle=dark
      g.strokeText('LABERINTO',315,88);g.strokeText('LABERINTO',315,80)
      g.fillStyle='#71fff4';g.fillText('LABERINTO',315,80)
      g.beginPath();g.rect(0,0,630,48);g.clip()
      g.fillStyle='white';g.fillText('LABERINTO',315,80)
      return {crystal,flight,maze:c.toDataURL()}
    },fs.readFileSync('site/fonts/press-start-2p.woff2').toString('base64'))
    for(const [name,url] of Object.entries(files)) fs.writeFileSync('experiments/pet/assets/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))
  } finally { await browser.close() }
})()
