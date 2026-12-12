// Un punto del lienzo = un píxel del personaje. Pivote entre los tenis, (40, 94).
const ink = '#101732', dark = '#172341', blue = '#0753ea', sky = '#1884ff',
  cyan = '#6cd9ff', ice = '#bcf4ff', white = '#fffef6', silver = '#c1d1e6',
  jeans = '#0a32a6', coal = '#232538', slate = '#40435b', pink = '#ff6687'
const round = Math.round
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const ease = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2

// Cada capa tiene su propio arco y desfase. Solo las poses se cuantizan a 18 fps. El desplazamiento sigue la frecuencia de la pantalla.
export const FPS = 18
export function pose(action, age, time, gaze = 0, stride = age * 1.5) {
  const t = Math.floor((age + .0001) * FPS) / FPS
  const clock = Math.floor((time + .0001) * FPS) / FPS
  const beat = Math.sin(t * Math.PI * 3)
  const breath = Math.sin(clock * 2.7 + .32*Math.sin(clock*1.8))
  const sway = Math.sin(clock * 2.15)
  const drift = Math.sin(clock*3.1-.8)
  const blink = (clock + 1.3) % 4
  const p = {
    breath: round(breath), float: round(drift*1.35),
    eyes: blink < .06 || (blink >= .17 && blink < .23) ? 'half' : blink < .17 ? 'shut' : 'open',
    mouth: 'smile', look: round(gaze), down: 0, lean: 0, step: 0, lift: 0,
    left: .07*sway, right: .08*Math.sin(clock*2.15-.7), sit: 0, lid: 0, apple: 0, squash: 0
  }
  const envelope = (length, attack = .25) => ease(t / attack) * ease((length - t) / attack)
  switch (action) {
    case 'idle':
      p.lean = round(sway*1.3)
      if (!gaze) p.look = blink > 2.25 && blink < 2.95 ? 1 : blink > 3.4 ? -1 : 0
      break
    case 'present':
      p.right = 2.04*ease(t/.28)
      p.look = 1
      p.lean = -round(2*ease(t/.28))
      p.mouth = 'grin'
      break
    case 'soar':
      p.wings = round(beat*6)
      p.look = 1
      p.left = 1.05 + .52*beat
      p.right = .94 + .42*beat
      p.step = round(3 + 2*beat)
      p.lean = 2
      p.mouth = 'grin'
      break
    case 'wave':
      p.right = envelope(2, .42) * (1.88 + .36 * Math.sin(t*10-.65))
      p.lean = -round((1.5+.8*beat) * envelope(2,.45))
      p.mouth = 'grin'
      break
    case 'walk': {
      // Los pies se apoyan por turnos. El balanceo sigue la distancia recorrida.
      const phase = stride*2*Math.PI
      p.step = round(4*Math.cos(phase))
      p.pass = round(5*Math.sin(phase))
      p.look = 1
      p.lean = round(1.5 + Math.sin(phase-.7))
      p.lift = round(2*(Math.sin(phase)**2))
      p.breath = round(.9*Math.cos(2*phase-.65))
      p.right = -.57*Math.cos(phase-.34)
      p.left = .57*Math.cos(phase-.34)
      break
    }
    case 'love':
      p.eyes = 'happy'
      p.left = envelope(1.5,.35) * (1.62 + .3 * beat)
      p.right = envelope(1.5,.32) * (1.62 + .34 * Math.sin(t*9.4-.62))
      p.mouth = 'grin'
      p.squash = round(3*envelope(.27,.13))
      p.lift = round(6 * envelope(1.5) * (.5-.5*Math.cos((t-.18)*10.5)))
      break
    case 'grumpy':
      p.eyes = 'mad'
      p.lean = round(2 * beat * envelope(1.5))
      p.mouth = 'frown'
      p.left = p.right = .45 * envelope(1.5)
      break
    case 'swing':
    case 'fly':
      p.left = 1 + .43 * beat
      p.right = 1.1 - .36 * Math.sin(t*9.4-.62)
      p.step = round(3 * beat)
      p.mouth = 'o'
      p.eyes = action === 'swing' ? 'open' : 'shut'
      break
    case 'land':
      p.squash = round(6 * Math.exp(-t*7)*Math.cos(t*15))
      p.eyes = t < .25 ? 'shut' : 'open'
      p.left = p.right = Math.max(0, 1 - t * 3)
      break
    case 'sleep':
    case 'code':
      p.sit = ease(age / .5)
      p.lid = action === 'code' ? ease((age - .4) / .5) : 0
      p.down = round(p.sit * 2)
      p.lean = action === 'sleep' ? round(4 * p.sit) : 0
      if (action === 'sleep' && age > .3) {
        p.eyes = 'shut'
        p.mouth = breath > 0 ? 'o' : 'smile'
      }
      if (action === 'code' && age > .7) {
        p.eyes = blink < .1 ? 'shut' : 'open'
        p.look = round(Math.sin(clock * 3.5))
        p.lean = round(Math.sin(clock*2.1-.35))
        p.type = Math.sign(Math.sin(clock * 13))
      }
      break
    case 'eat':
      p.apple = envelope(2.5, .5)
      p.bite = clamp(Math.floor((t-.4)*2),0,4)
      if (t > .4 && t < 2.1) {
        p.eyes = 'happy'
        p.mouth = beat > 0 ? 'o' : 'smile'
        p.down = round(beat)
      }
      break
    case 'kick':
      p.step = round(7 * envelope(.5, .18))
      p.lean = -round(p.step / 2)
      p.left = p.right = envelope(.5, .18)
      p.mouth = 'grin'
      break
  }
  return p
}

export function draw(ctx, p) {
  ctx.clearRect(0, 0, 80, 98)
  ctx.save()
  ctx.translate(0, 8)
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(round(x), round(y), round(w), round(h))
  }
  // Chaflanes escalonados de arriba a abajo.
  function tile(x, y, w, h, color, edge = [1]) {
    edge.forEach((n, i) => {
      box(x + n, y + i, w - 2*n, 1, color)
      box(x + n, y + h - 1 - i, w - 2*n, 1, color)
    })
    box(x, y + edge.length, w, h - edge.length*2, color)
  }
  function cube(x, y, size) {
    tile(x, y, size, size, ink)
    box(x+1, y+1, size-2, size-2, jeans)
    box(x+1, y+1, size-3, size-3, blue)
    box(x+1, y+1, size-3, 1, cyan)
    box(x+1, y+2, 1, 2, sky)
  }
  const { sit, lift, step, lean, lid, squash } = p
  const y = 15 + round(10 * sit) - lift + p.breath + squash
  const hip = 67 + round(10 * sit) - lift
  const foot = 86 - lift
  // Alas emplumadas. Las primarias se retrasan respecto del hombro.
  if (p.wings != null) {
    for (const s of [-1,1]) for (let k=0;k<3;k++) {
      const length=26-k*4
      for (let i=0;i<=length;i++) {
        const x=40+s*(10+i)
        const a=i/length
        const b=54+4*k-round((13-3*k+p.wings)*a*a + 2*a)
        const r=i===length?2:3
        box(x,b-r,1,2*r+1,ink)
        if(i<length-1) {
          box(x,b-r+1,1,2*r-1,white)
          box(x,b+r-1,1,1,cyan)
        }
      }
    }
  }
  // Patas y tenis.
  for (const s of [-1, 1]) {
    const x = 40 + s * (7 + round(sit * 8)) + (p.pass != null ? s*(step+2) : s*step > 0 ? step : round(-step*.35))
    const b = p.pass != null ? 86 - Math.max(0,-s*p.pass) : foot - (s * step > 0 ? round(Math.abs(step)*1.1) : 0)
    for (let n = 0; n < 3; n++) {
      const a = 40 + s*7 + round(n * (x - 40 - s*7) / 3)
      const top = hip - 3 + round(n * (b - hip - 5) / 3)
      box(a-6, top, 12, 9, ink)
      box(a-4, top, 8, 8, jeans)
      box(a-3, top, 6, 7, blue)
    }
    const shoe = x - 7 + 2*s
    tile(shoe-1,b-10,16,10,ink,[4,2,1])
    tile(shoe+1,b-8,12,6,silver,[2,1])
    tile(shoe+2,b-8,10,5,white,[2,1])
    box(shoe+2,b-3,10,1,'#879bca')
    box(shoe+4,b-6,5,1,silver)
    box(shoe+(s === 1 ? 1 : 9),b-6,3,2,blue)
  }
  // Sudadera, camiseta y cremallera.
  const h = hip + 5
  tile(24,h-25,32,26,ink,[6,4,2,1])
  tile(26,h-23,28,22,coal,[4,2,1])
  box(34,h-19,12,17,silver)
  box(35,h-18,10,14,white)
  for (const s of [-1, 1]) {
    box(40+s*7-(s>0?1:0),h-17,1,15,'#9096aa')
    box(40+s*10,h-15,1,5,white)
    box(40+s*4-(s>0?1:0),h-12,2,6,blue)
    box(40+s*2-1,h-11,2,2,blue)
  }
  box(39,h-10,2,2,blue)
  function hand(x, b) {
    tile(x-5,b-5,10,11,ink,[3,1])
    tile(x-3,b-3,6,7,blue)
    box(x-2,b-3,4,2,sky)
    box(x-1,b+2,3,2,jeans)
  }
  for (const s of [-1, 1]) {
    const angle = .44 + (s === 1 ? p.right : p.left)
    const shoulder = 40 + s*12, top = y+40
    const x = s === -1 && p.apple ? round(20 + p.apple*12) : round(shoulder + s*(14*Math.sin(angle) + 6*Math.max(0,angle-1)))
    const b = s === -1 && p.apple ? round(y+58-21*p.apple) : round(top + 14*Math.cos(angle) - 3*Math.max(0,angle-1))
    for (const [radius, c] of [[6, ink],[4, slate],[3, coal]]) {
      for (let i = 0; i <= 10; i++) {
        const bend = Math.sin(Math.PI*i/12)
        tile(shoulder + (x-shoulder)*i/12 + s*bend*2 - radius, top+(b-top)*i/12 + bend*2 - radius, radius*2, radius*2,c,[2,1])
      }
    }
    if (!(p.apple && s === -1)) hand(x,b+1 - round(lid * (3 - s*(p.type || 0)*2)))
  }
  // Cabeza, tres cubos y antifaz celeste.
  ctx.save()
  ctx.translate(40+lean,y)
  const bevel = [13,9,7,5,4,3,2,2,1,1,1]
  tile(-26,0,52,39,ink,bevel)
  tile(-24,2,48,35,jeans,[11,7,5,4,3,2,1,1])
  tile(-23,2,46,32,blue,[10,7,5,3,2,1,1])
  tile(-21,2,39,21,sky,[10,7,5,3,2,1])
  tile(-20,5,41,22,blue,[10,6,4,2,1])
  box(-12,3,11,1,cyan)
  box(-16,5,5,1,cyan)
  const drift = p.float
  cube(-8,-9+drift,8)
  cube(1,-7+Math.sign(drift),6)
  cube(0,-13+drift,7)
  ctx.translate(p.look, p.down > 0 ? 1 : 0)
  tile(-20,15,40,21,sky,[7,4,2,1])
  tile(-18,16,36,19,cyan,[6,3,2,1])
  tile(-15,19,30,15,ice,[6,3,1])
  // Lentes, reflejos, cejas y expresiones.
  box(-24,16,48,4,ink)
  for (const s of [-1,1]) {
    const x = s*11
    tile(x-10,12,20,18,ink,[5,2,1,1])
    tile(x-8,14,16,14,cyan,[4,2,1])
    tile(x-7,15,14,12,ice,[3,1])
    box(x-6,13,8,1,slate)
    box(x-6,15,3,1,white)
    const angry = p.eyes === 'mad'
    box(x-3,angry ? 9 : 8,6,2,ink)
    box(x-5*s-1,angry ? 10 : 9,3,2,ink)
    if (p.eyes === 'shut' || p.eyes === 'happy') {
      const d = p.eyes === 'happy' ? 1 : -1
      box(x-4,21-d,8,2,ink)
      box(x-5,21,2,2,ink)
      box(x+3,21,2,2,ink)
    } else {
      tile(x-6,16,12,10,white,[3,1])
      const pupil = x-s+clamp(p.look,-1,1)
      const b = 16 + Math.sign(p.down)
      tile(pupil-4,b,8,10,jeans,[2,1])
      tile(pupil-3,b,6,8,ink)
      box(pupil-2,b+1,3,3,white)
      box(pupil+1,b+6,2,2,sky)
      if (angry || p.eyes === 'half') {
        box(x-6,16,12,4,cyan)
        box(x-5,19,10,2,ink)
        if (angry) box(x-4*s-1,20,3,2,ink)
      }
    }
    box(x+s*3-2,30,4,1,pink)
  }
  if (p.mouth === 'o') tile(-2,28,4,5,ink)
  else if (p.mouth === 'frown') {
    box(-3,29,6,2,ink)
    box(-4,30,8,1,ink)
  } else {
    tile(-4,28,8,p.mouth === 'grin' ? 5 : 4,ink)
    box(-4,28,8,1,ink)
    box(-2,30,4,p.mouth === 'grin' ? 2 : 1,pink)
  }
  ctx.restore()
  if (p.apple) {
    ctx.save()
    ctx.translate(round(20 + p.apple*17),round(y+55-21*p.apple))
    hand(-5,3)
    const size = 12-2*p.bite
    box(0,-8,2,5,ink)
    box(2,-8,4,2,'#18805c')
    tile(-size/2,-5,size,11,ink,[1])
    tile(-size/2+1,-4,size-2,9,'#ed2944')
    if (size > 4) box(-size/2+2,-3,2,3,'#ffbeb0')
    ctx.restore()
  }
  if (lid > 0) {
    const b = 86 - Math.max(2,round(20*lid))

    tile(25,b,30,86-b,ink)
    if (b < 82) {
      tile(27,b+2,26,82-b,silver)
      box(28,b+2,24,1,white)
      box(27,82,26,1,'#8497bb')
    }
    if (b <= 73) {
      box(37,b+6,4,4,blue)
      box(41,b+10,3,3,blue)
      box(29,81,2,1,p.type > 0 ? '#0b9d80' : white)
    }
  }
  ctx.restore()
}
