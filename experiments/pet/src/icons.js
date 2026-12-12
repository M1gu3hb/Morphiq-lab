// Mosaicos de 16×16 compartidos entre controles, partículas y juguetes.
const palette = {
  x:'#22213c', w:'#fffef6', a:'#f84655', r:'#b32249', p:'#ff9698',
  y:'#ffcd39', o:'#f78725', b:'#2665ef', c:'#65d7ff', d:'#294496',
  s:'#8592ac', l:'#cedaf0', g:'#55d95c', h:'#228458', m:'#813f42'
}
const icons = {
  heart: [
    '..xxx..xxx..','.xppaxxaaax.','xpwwaaaaaaax','xpwaaaaaaaax','xaaaaaaaaarx',
    'xaaaaaaaarrx','.xaaaaaarrx.','..xaaaarrx..','...xaarrx...','....xrrx....','.....xx.....'
  ],
  eat: [
    '..........xxxx..','......xx.xhggx..','......xmxhghx...','.......xmxxx....',
    '...xxxxxmxxxx...','..xppaaaxaaaax..','.xpwwaaaaaaaarx.','xpwwaaaaaaaaaarx',
    'xpwaaaaaaaaaaarx','xpaaaaaaaaaaaarx','xaaaaaaaaaaaarrx','.xaaaaaaaaaarrx.',
    '.xraaaaaaaaarrx.','..xrraaaaarrrx..','...xrrrrxrrrx...','....xxxx.xxx....'
  ],
  ball: [
    '.....xxxxxx.....','...xxppaaaaxx...','..xwwppaaaaaax..','.xwwwwpaaaaarax.',
    '.xwwwwwpaaarrrx.','xwwwwwwwxxxxrrrx','xbbccbbxwwwwxxxx','xcbbbbbxwwwwxyyx',
    'xbbbbbbxwwwlxyyx','xbbbbbdlxxxyyyyx','xbbbddllwwxyyyox','.xdddlwwwxyyyox.',
    '.xddllwwwxyyoxx.','..xlllwwxyyoxx..','...xxlllxooxx...','.....xxxxxx.....'
  ],
  code: [
    '..xxxxxxxxxxxx..','..xllllllllllx..','..xlxxxxxxxxlx..','..xlxdbbdbbdlx..','..xlxddcccbdlx..',
    '..xlxdddccbdlx..','..xlxddccccdlx..','..xlxdddbbbdlx..','..xlxxxxxxxxlx..','..xssssssssssx..',
    '.xlwwwwwwwwwwlx.','.xlsllsllsllslx.','xllwwwwwwwwwwllx','xssssllllllssssx','.xxxxxxxxxxxxxx.'
  ],
  sleep: [
    '.....xxxxx......','...xxwyyx....x..','..xwwyyx....xyx.','.xwwyyx......x..',
    '.xwyyyx.........','xwyyyyx..x......','xwyyyyx.xyx.....','xyyyyyox.x......',
    'xyyyyyyox......x','xyyyyyyyoxx..xox','.xyyyyyyyyooxoyx','.xoyyyyyyyyyyox.',
    '..xoyyyyyyyyox..','...xxooyyyoxx...','.....xxxxxx.....'
  ],
  chat: [
    '..xxxxxxxxxxxx..','.xwwwwwwwwwwwwx.','xwwwwwwwwwwwwwwx','xwwwwwwwwwwwwwwx',
    'xwwxxwwxxwwxxwwx','xwwxxwwxxwwxxwwx','xwwwwwwwwwwwwwwx','xwwwwwwwwwwwwwlx',
    'xwwwwwwwwwwwwllx','.xllllllllllllx.','..xxlllxxxxxxx..','...xllx.........','...xlx..........','...xx...........'
  ],
  download: [
    '.....xxx.....','.....xbx.....','.....xbx.....','.....xbx.....','..xxxxbxxxx..',
    '..xbbbbbbbx..','...xbbbbbx...','....xbbbx....','.....xbx.....','......x......',
    'xx.........xx','xx.........xx','xxxxxxxxxxxxx','xxxxxxxxxxxxx'
  ],
  menu: ['xxxxxxxxxxxx','xxxxxxxxxxxx','............','............','xxxxxxxxxxxx','xxxxxxxxxxxx','............','............','xxxxxxxxxxxx','xxxxxxxxxxxx'],
  sound: ['......xx......','.....xxx...x..','....xxxx....x.','...xxxxx.x..xx','xxxxxxxx.xx..x','xxxxxxxx..x..x','xxxxxxxx..x..x','xxxxxxxx.xx..x','...xxxxx.x..xx','....xxxx....x.','.....xxx...x..','......xx......'],
  mute: ['......xx.......','.....xxx.......','....xxxx.......','...xxxxx.x...x.','xxxxxxxx.xx.xx.','xxxxxxxx..xxx..','xxxxxxxx..xxx..','xxxxxxxx.xx.xx.','...xxxxx.x...x.','....xxxx.......','.....xxx.......','......xx.......'],
  star: ['..w..','..w..','wwyww','..w..','..w..']
}
export function icon(name) {
  const canvas = document.createElement('canvas')
  const rows = icons[name], ctx = canvas.getContext('2d')
  canvas.width = canvas.height = 16
  const x = (16 - Math.max(...rows.map(r => r.length))) >> 1
  rows.forEach((row,i) => [...row].forEach((c,j) => {
    if (!palette[c]) return
    ctx.fillStyle = palette[c]
    ctx.fillRect(x+j, ((16-rows.length)>>1)+i,1,1)
  }))
  return canvas
}
