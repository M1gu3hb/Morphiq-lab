import { clamp, draw, ease, pose, FPS } from '../sprite.js'
import { motionSensor } from '../tilt.js'
import { flight, prepareFlight } from '../flight.js'
import { icon } from '../icons.js'

const desk = window.petDesktop
const $ = selector => document.querySelector(selector)
const game = $('#game'), pet = $('#morfi'), bubble = $('#bubble'), shadow = $('#shadow')
const ctx = pet.firstElementChild.getContext('2d')
const menu = $('#options'), form = $('form'), input = $('input')
const actions = [...document.querySelectorAll('[data-action]')]
const ball = document.createElement('button')
ball.id = 'ball'
ball.ariaLabel = 'Lanzar la pelota'
ball.append(icon('ball'))
ball.hidden = true
pet.after(ball)

let now = 0, last = 0, next = 0, start = 0, action = 'idle', retiring = false
let x, y, vx = 0, vy = 0, tilt = 0, goal, side = 1, gaze = 0
let pace = 0, stride = 0, angularSpeed = 0, spring = 0, impulse = 0
let w, h, scale, floor, edge, radius, bx, by, dx, dy
let fromPose, currentPose, teaseAt = 24, dodgeUntil = 0
let presenting = false, flying = false, steering = false, pressTimer
const sensor = motionSensor(text => say(text,2.8))
let hold, taps = 0, lastTap = -5, speechEnd = 0, lastFrame = '', sleeping = false
let audio, sound = false, installPrompt
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const typing = () => !form.hidden
const random = (a,b) => a + Math.random() * (b-a)
const limit = px => clamp(px,edge,w-edge)
const translate = (a,b) => 'translate3d(' + Math.round(a) + 'px,' + Math.round(b) + 'px,0)'

function layout() {
  const v = window.visualViewport
  const oldW = w, oldFloor = floor
  w = Math.round(Math.min(document.documentElement.clientWidth,v?.width || innerWidth))
  h = Math.round(Math.min(document.documentElement.clientHeight,v?.height || innerHeight))
  game.style.width = w+'px'
  game.style.height = h+'px'
  game.style.transform = translate(v?.offsetLeft || 0,v?.offsetTop || 0)
  scale = desk ? Math.min(1.65*desk.size/100,h/135,w/105) : Math.min(3.7,w/153,h/(typing() ? 258 : 298))
  edge = 38*scale
  radius = 9*scale
  floor = typing() ? Math.min(h-85,h*.8) : desk ? h-8 : Math.min(h*.72, $('nav').offsetTop-18)
  floor = Math.max(floor, 94*scale)
  x = limit(oldW ? x/oldW*w : w*(desk ? .76 : .5))
  y = oldFloor && !typing() ? clamp(y/oldFloor*floor,94*scale,floor) : floor
  goal = limit(oldW ? goal/oldW*w : x)
  if (oldW && Math.abs(oldW-w)>120 && !typing() && !hold && action === 'idle') {
    say('¡Qué vuelta!',1.5)
    act('love',1.5)
  }
  if (!ball.hidden) {
    bx = clamp(bx/oldW*w,radius,w-radius)
    by = clamp(by/oldFloor*floor,radius,floor-radius)
  }
  pet.style.width = scale*80+'px'
  ball.style.width = radius*2+'px'
  shadow.style.width = scale*50+'px'
  shadow.style.height = scale*8+'px'
}
function chirp(notes) {
  if (!sound || !audio) return
  notes.forEach((note,i) => {
    const tone = audio.createOscillator(), gain = audio.createGain()
    const at = audio.currentTime + i*.085
    tone.type = 'square'
    tone.frequency.value = note
    gain.gain.setValueAtTime(.028, at)
    gain.gain.exponentialRampToValueAtTime(.0001, at+.15)
    tone.connect(gain).connect(audio.destination)
    tone.start(at)
    tone.stop(at+.16)
  })
}
function say(text, duration = 2.2, heart = false) {
  bubble.textContent = text
  if (heart) bubble.append(icon('heart'))
  bubble.hidden = !text
  speechEnd = now + duration
}
function burst(kind = 'heart', count = 5) {
  if (reduced) return
  for (let i=0;i<count;i++) {
    const c = icon(kind)
    $('#effects').append(c)
    c.style.width = scale*13+'px'
    c.style.left = x + random(-26,14)*scale+'px'
    c.style.top = y - scale*61+'px'
    const offset = (i%2 ? -1 : 1)*scale
    const anim = c.animate([
      {transform:'scale(.4)',opacity:0},
      {transform:translate(offset*25,-scale*18),opacity:1,offset:.35},
      {transform:translate(offset*random(26,47),-scale*62),opacity:0}
    ], {duration:950, delay:i*95,fill:'both'})
    anim.onfinish = () => c.remove()
  }
}
function act(name, duration = Infinity) {
  const resume = name === 'code' && action === 'code' && !retiring
  if (!resume) fromPose = name === 'land' ? null : currentPose
  if (action !== 'walk' && name === 'walk') pace = 0
  if (name === 'land') impulse += clamp(vy/scale*.012, .25, 1.8)
  action = name
  if (!resume) start = now
  next = now + duration
  retiring = false
  sleeping = name === 'sleep'
  for (const button of actions) {
    const key = button.dataset.action
    const active = key === 'ball' ? !ball.hidden : key === 'chat' ? typing() : key === name
    button.setAttribute('aria-pressed', String(active))
  }
}
function rest(seconds = random(4,8)) {
  act('idle', seconds)
}
function walk(to) {
  goal = limit(to)
  side = Math.sign(goal-x) || 1
  act('walk')
}
function wander() {
  if (reduced || typing()) return rest()
  // A veces se adelanta al próximo toque y se ríe desde el otro lado.
  if (now >= teaseAt) {
    teaseAt = now + random(28,55)
    dodgeUntil = now + 2.5
    say('¡Atrápame!',2.5)
    walk(x >= w/2 ? edge : w-edge)
    return
  }
  const chance = Math.random()
  if (chance < .48) walk(x + (x > w/2 ? -1 : 1)*random(.14,.36)*w)
  else if (chance < .67) {
    say('¿Jugamos?')
    act('wave', 2)
  } else if (chance < .85) act('code',7)
  else {
    say('Un ratito…')
    act('sleep', 8)
  }
}
function play() {
  const dir = x > w/2 ? -1 : 1
  bx = dir > 0 ? w-radius : radius
  by = floor*.38
  dx = -dir*scale*46
  dy = 0
  ball.hidden = false
  walk(bx)
}
function soccer(dt) {
  dy += scale*330*dt
  bx += dx*dt
  by += dy*dt
  if (bx < radius || bx > w-radius) {
    bx = clamp(bx,radius,w-radius)
    dx *= -.8
  }
  if (by > floor-radius) {
    by = floor-radius
    dy = Math.abs(dy) < scale*15 ? 0 : -dy*.7
    dx *= Math.pow(.91,dt*60)
  }
  if (action === 'walk') {
    const toward = Math.sign(bx-x) || side
    goal = limit(bx - toward*23*scale)
    // Un cabezazo devuelve el balón si llega de arriba.
    if (Math.abs(bx-x) < 31*scale && dy > 0 && by+radius >= y-75*scale && by+radius < y-67*scale) {
      dy = -scale*100
      dx = (x > w/2 ? -1 : 1)*scale*150
      chirp([510])
    }
    if (Math.abs(bx-x) < 31*scale && floor-by < 24*scale) {
      side = toward
      act('kick',.5)
      chirp([400,650])
      dy = -scale*random(180,235)
      dx = side*scale*random(100,180)
    }
  }
  ball.style.transform = translate(bx-radius,by-radius)+' rotate('+Math.round(bx/radius*5)*11+'deg)'
}
function update(dt) {
  if (presenting) return
  const lean = !reduced && !typing() ? sensor.lean : 0
  if (!hold && ball.hidden && ['idle','walk'].includes(action)) {
    if (Math.abs(lean)>(steering?.22:.32)) {
      steering = true
      goal = lean>0 ? w-edge : edge
      if (action==='idle' && Math.abs(goal-x)>scale) walk(goal)
    } else if (steering) {
      if (action==='walk') goal = limit(x+pace*.08)
      steering = false
    }
  }
  const airborne = action === 'swing' || action === 'fly'
  const target = airborne ? clamp(vx/scale/10,-19,19) : action === 'walk' ? pace/scale*.065 : 0
  angularSpeed += ((target+lean*13-tilt)*145 - angularSpeed*16)*dt
  tilt += angularSpeed*dt
  impulse -= (spring*190 + impulse*17)*dt
  spring += impulse*dt
  if (hold) {
    if (now - hold.updated > .1) vx = vy = 0
    return
  }
  if (!ball.hidden) soccer(dt)
  if (action === 'fly') {
    vx += lean*scale*260*dt
    vx *= Math.exp(-.32*dt)
    vy += scale*460*dt
    x += vx*dt
    y += vy*dt
    if (x !== limit(x)) {
      x = limit(x)
      vx *= -.62
      chirp([280])
    }
    if (y < 94*scale) {
      y = 94*scale
      vy = Math.abs(vy)*.36
    }
    if (y >= floor) {
      y = floor
      if (vy > scale*158 && !reduced) {
        impulse += 1.6
        vy *= -.33
        vx *= .58
        chirp([240])
      } else {
        act('land',.5)
        chirp([180,250])
      }
    }
  } else if (action === 'walk') {
    const diff = goal-x
    const cap = scale*(steering?32+72*Math.abs(lean):72)
    const desired = clamp(diff*8,-cap,cap)
    pace += (desired-pace) * (1-Math.exp(-dt*12))
    const step = pace*dt
    x = limit(x+step)
    stride += Math.abs(step)/(42*scale)
    if (Math.abs(pace)>6*scale) side = Math.sign(pace)
    if (!ball.hidden) side = Math.sign(bx-x) || side
    if (Math.abs(goal-x)<scale && Math.abs(pace)<10*scale && ball.hidden) rest()
  } else if (now >= next) {
    if (action === 'idle') wander()
    else if (action === 'kick' && !ball.hidden) walk(bx)
    else if (action === 'grumpy' && !reduced) walk(x > w/2 ? edge : w-edge)
    else if (['code','sleep'].includes(action) && !retiring) {
      retiring = true
      next = now + .9
    } else rest()
  }
}
function snippet() {
  if (reduced) return
  const tag = document.createElement('span')
  tag.textContent = ['</>', '{ }', '01', '=>'][Math.floor(random(0,4))]
  $('#effects').append(tag)
  tag.style.left = clamp(x + (Math.random() > .5 ? 24 : -37)*scale,0,w-42)+'px'
  tag.style.top = y - 28*scale+'px'
  tag.animate([{opacity:0},{opacity:1,offset:.3},{opacity:0,transform:translate(0,-45*scale)}],
    {duration:1350,easing:'ease-out'}).onfinish = () => tag.remove()
}
function paint(dt) {
  const frame = Math.floor(now*FPS)
  const age = retiring ? next-now : now-start
  const key = [action,frame,gaze,side].join('/')
  if (lastFrame !== key) {
    const p = pose(action,age,now,gaze*side,stride)
    if (action === 'walk') {
      const weight = ease(Math.abs(pace)/(50*scale))
      for (const part of ['step','pass','lift','left','right','lean']) p[part] *= weight
    }
    // Conserva la pose de salida si un gesto interrumpe la animación actual.
    if (fromPose && now-start < .25) {
      const blend = ease((now-start)/.25)
      for (const part of ['sit','lid','left','right','step','lean','lift','squash']) {
        p[part] = fromPose[part] + (p[part] - fromPose[part])*blend
      }
    }
    currentPose = p
    if (reduced && action === 'idle') p.float = p.breath = 0
    draw(ctx,p)
    if (action === 'code' && age > 1 && !retiring && frame%(FPS*1.5) === 0) snippet()
    lastFrame = key
    if (sleeping && !retiring && age > 1 && frame%(FPS*2) === 0) say('Zzz…',1.2)
  }
  const idle = action === 'idle' || sleeping
  const sway = idle ? Math.sin(now*2.1)*1.7 : 0
  const stretch = action === 'fly' ? Math.min(.06,Math.abs(vy)/scale*.00018) : 0
  const squash = reduced ? 0 : clamp(spring-stretch + (idle ? .012*Math.sin(now*2.7) : 0),-.09,.09)
  const angle = reduced ? 0 : tilt + sway
  const shift = reduced ? 0 : Math.sin(angle*Math.PI/180)*16*scale
  pet.style.transform = translate(x-40*scale+shift,y-94*scale+28*scale*squash)+
    ' rotate('+angle.toFixed(2)+'deg) scale('+side*(1+squash)+','+(1-squash)+')'
  shadow.style.transform = translate(x-25*scale,floor-4*scale)+' scale('+(.45+.55*y/floor)+')'
  if (now > speechEnd && !bubble.hidden) bubble.hidden = true
  if (!bubble.hidden) {
    const left = clamp(x-bubble.offsetWidth/2,10,w-bubble.offsetWidth-10)
    const top = y - scale*94 - bubble.offsetHeight - 18 + (sleeping || action === 'code' ? 8*scale : 0)
    bubble.style.transform = translate(left, Math.max(5,top))
    bubble.style.setProperty('--tail',x-left+'px')
  }
}
function loop(stamp) {
  const dt = Math.min(.08,(stamp-last)/1000)
  last = stamp
  if (!pet.hidden && !flying && !document.querySelector('dialog[open]') && !document.hidden) {
    // Subpasos cortos para que los rebotes sean estables en móviles lentos.
    const steps = Math.max(1, Math.ceil(dt*90))
    for (let i=0; i<steps; i++) {
      now += dt/steps
      update(dt/steps)
    }
    paint(dt)
    if (desk && !presenting) {
      if (hold) desk.mode('drag')
      else if (typing()) desk.mode('chat')
      else {
        const boxes = [[x-34*scale,y-87*scale,x+34*scale,y+3*scale].map(Math.round)]
        if (!ball.hidden) boxes.push([bx-radius,by-radius,bx+radius,by+radius].map(Math.round))
        desk.mode('pet',boxes)
      }
    }
  }
  requestAnimationFrame(loop)
}

function clearPress() {
  clearTimeout(pressTimer)
  pet.classList.remove('holding')
}
function showHand() {
  if (presenting || typing() || flying) return
  if (pet.hidden) { $('#wake').click(); return }
  clearPress()
  hold = null
  presenting = true
  game.inert = true
  side = x>w/2 ? -1 : 1
  gaze = side
  tilt = angularSpeed = spring = impulse = vx = vy = 0
  bubble.hidden = ball.hidden = true
  act('present')
  prepareFlight()
  function done() {
    document.querySelector('#sample')?.remove()
    presenting = false
    game.inert = flying
    if (y<floor) act('fly')
    else rest()
  }
  function playArcade(maze) {
    flying = true
    desk?.mode('game')
    sensor.listen(false)
    flight(() => {
      flying = false
      game.inert = presenting
      sensor.listen(true)
    },maze?sensor:null)
  }
  const anchorX=x+side*31*scale, anchorY=y-45*scale
  Promise.all([import('../hand.tsx'),new Promise(r=>setTimeout(r,260)),desk?.sample(anchorX,anchorY).catch(()=>{})]).then(([hand]) => {
    hand.showHand({
      x:anchorX, y:anchorY,
      desktop:desk && { size:desk.size, resize(value) { desk.size=value; layout() } }, reach:scale*48, enabled:sensor.enabled, supported:sensor.supported,
      toggle:sensor.toggle, subscribe:sensor.subscribe, done,
      fly:()=>playArcade(false), maze:()=>playArcade(true),
      hide() {
        if (desk) { setTimeout(desk.hide,400); return }
        pet.hidden = shadow.hidden = $('nav').hidden = true
        $('#wake').hidden = false
        sensor.listen(false)
      }
    })
  }).catch(() => { done(); say('Conéctate para abrir el menú') })
}
$('#wake').onclick = () => {
  pet.hidden = shadow.hidden = $('nav').hidden = false
  $('#wake').hidden = true
  sensor.listen(true)
  layout()
  act('wave',2)
}
$('#quick').onclick = () => { menu.close(); showHand() }
pet.oncontextmenu = e => e.preventDefault()
// Velocidad de los últimos 110 ms. Soltar después de parar deja caer a Morfi.
pet.onpointerdown = e => {
  if (hold || typing() || e.button !== 0) return
  desk?.mode('drag')
  pet.setPointerCapture(e.pointerId)
  pet.classList.add('holding')
  pressTimer = setTimeout(showHand,500)
  hold = {id:e.pointerId,ox:e.clientX-x,oy:e.clientY-y,px:e.clientX,py:e.clientY,at:e.timeStamp,updated:now,moved:false}
  vx = vy = 0
}
pet.onpointermove = e => {
  if (hold?.id !== e.pointerId) return
  if (!hold.moved) {
    if (Math.hypot(e.clientX-hold.px,e.clientY-hold.py) < 5) return
    clearPress()
    sensor.release()
    hold.moved = true
    ball.hidden = true
    say('')
    act('swing')
  }
  const elapsed = Math.max(8,e.timeStamp-hold.at)/1000
  vx = .45*vx + .55*(e.clientX-hold.px)/elapsed
  vy = .45*vy + .55*(e.clientY-hold.py)/elapsed
  Object.assign(hold,{px:e.clientX,py:e.clientY,at:e.timeStamp,updated:now})
  x = limit(e.clientX-hold.ox)
  y = clamp(e.clientY-hold.oy,scale*94,floor)
}
function release(e) {
  if (hold?.id !== e.pointerId) return
  clearPress()
  const moved = hold.moved, stale = e.timeStamp-hold.at > 110 || e.type !== 'pointerup'
  hold = null
  if (moved) {
    vx = stale || reduced ? 0 : clamp(vx,-390*scale,390*scale)
    vy = stale || reduced ? 0 : clamp(vy,-365*scale,365*scale)
    if (y > floor-12*scale && Math.abs(vx) > 70*scale) vy = Math.min(vy,-Math.abs(vx)*.46)
    act('fly')
  } else if (e.type === 'pointerup') poke()
}
pet.onpointerup = pet.onpointercancel = pet.onlostpointercapture = release
pet.onclick = e => { if (e.detail === 0) poke() }
function poke() {
  if (typing()) return
  if (y < floor) { vy = -80*scale; act('fly'); burst(); return }
  if (action === 'walk' && now < dodgeUntil && ball.hidden && !reduced) {
    dodgeUntil = 0
    say('¡Casi!',1.4)
    chirp([660,880,1040])
    vx = (x < w/2 ? 1 : -1)*145*scale
    vy = -165*scale
    act('fly')
    return
  }
  ball.hidden = true
  taps = now-lastTap < 1.5 ? taps+1 : 1
  lastTap = now
  if (taps >= 3) {
    act('grumpy',1.5)
    say('¡Ya, ya!',1.4)
    chirp([360,280,160])
    taps = 0
  } else {
    say(sleeping ? '¡Ya desperté!' : taps === 1 ? '¡Je, je!' : '¡Cosquillas!',1.5)
    act('love',1.5)
    burst()
    chirp([550,660,880])
  }
}
game.onpointermove = e => {
  if (!hold) gaze = Math.abs(e.clientX-x) < edge ? 0 : Math.sign(e.clientX-x)
}
game.onpointerdown = e => {
  if (pet.hidden || presenting || hold || typing() || e.target !== game || action === 'fly') return
  gaze = Math.sign(e.clientX-x)
  if (!ball.hidden) {
    dx = clamp((e.clientX-bx)*2,-550,550)
    dy = -scale*205
  } else if (Math.abs(e.clientX-x) < edge) poke()
  else {
    say('')
    walk(e.clientX)
  }
}
ball.onclick = () => {
  dy = -scale*240
  dx = (bx>w/2 ? -1 : 1)*scale*115
}
for (const button of actions) {
  const key = button.dataset.action
  button.prepend(icon(key))
  button.onclick = () => {
    if (hold) return
    const active = button.getAttribute('aria-pressed') === 'true'
    ball.hidden = true
    y = floor
    say('')
    chirp([560,780])
    if (active && key !== 'eat') {
      if (key === 'ball') rest()
      else if (!retiring) next = now
      return
    }
    if (key === 'ball') {
      say('¡Pásamela!')
      play()
    }
    if (key === 'eat') {
      act('eat',2.5)
      say('¡Ñam!',2)
      burst('star',7)
    }
    if (key === 'sleep') act('sleep')
    if (key === 'code') {
      act('code')
      say('¡Hola, mundo!',2.5)
    }
    if (key === 'chat') {
      form.hidden = false
      game.classList.add('typing')
      act('code')
      layout()
      input.focus()
      say('Te leo…')
    }
  }
}
function closeChat() {
  input.blur()
  form.hidden = true
  game.classList.remove('typing')
  layout()
  next = now
}
$('form [type=button]').onclick = closeChat
input.onkeydown = e => { if (e.key === 'Escape') closeChat() }
input.oninput = () => {
  say('…',1)
  chirp([470+input.value.length%5*50])
}
form.onsubmit = e => {
  e.preventDefault()
  const message = input.value.trim().toLowerCase()
  if (!message) return
  input.value = ''
  const replies = [
    [/hola|buen[ao]s|hey/, '¡Holaaa!'],
    [/amo|quiero|amor|bonito|lindo/, '¡Yo también!'],
    [/dorm|sueño|noche/, 'Zzz…'],
    [/juga|pelota/, '¡Toca la pelota!'],
    [/código|program|bug/, '¡Sin errores!'],
    [/nombre|morfi/, '¡Ese soy yo!'],
    [/hambre|comer|manzana/, '¡Una manzana!'],
    [/triste|mal día/, 'Un abrazo']
  ]
  say(replies.find(([pattern]) => pattern.test(message))?.[1] || '¡Te escucho!',3,true)
  burst('heart',3)
  chirp([660,880])
  input.focus()
}

for (let i=0;i<3;i++) $('#hearts').append(icon('heart'))
for (let i=0;i<22;i++) {
  const bug = i < 2
  const el = bug ? document.createElement('div') : icon('star')
  el.className = bug ? 'butterfly' : 'spark'
  el.style.left = (bug ? [16,78][i] : random(3,97))+'%'
  el.style.top = (bug ? [56,45][i] : random(18,78))+'%'
  el.style.animationDelay = -random(0,8)+'s'
  if (bug) el.style.setProperty('--wing',i ? '#ff90bd' : '#ffdf43')
  else el.style.width = random(20,45)+'px'
  $('#sky').append(el)
}
const download = $('#download')
download.append(icon('download'))
download.onclick = $('#native').onclick = () => {
  menu.close()
  $('#android').showModal()
}
$('#dismiss').onclick = () => $('#android').close()
$('#audio').append(icon('mute'))
$('#audio').onclick = () => {
  audio ||= new AudioContext()
  audio.resume()
  sound = !sound
  $('#audio').replaceChildren(icon(sound ? 'sound' : 'mute'))
  $('#audio').ariaLabel = sound ? 'Silenciar' : 'Activar sonido'
  chirp([520,780])
}
$('#menu').append(icon('menu'))
$('#menu').onclick = () => menu.showModal()
$('#close').onclick = () => menu.close()
$('#day').onclick = () => {
  const night = game.classList.toggle('night')
  $('#day').textContent = night ? 'Cambiar a día' : 'Cambiar a noche'
  menu.close()
  say(night ? '¡Qué estrellas!' : '¡Buenos días!')
}
function motionPreference() {
  game.classList.toggle('reduced', reduced)
  $('#motion').textContent = reduced ? 'Activar movimiento' : 'Reducir movimiento'
}
$('#motion').onclick = () => {
  reduced = !reduced
  motionPreference()
  menu.close()
}
$('#install').hidden = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  installPrompt = e
})
window.addEventListener('appinstalled', () => { $('#install').hidden = true })
$('#install').onclick = async () => {
  if (installPrompt) {
    await installPrompt.prompt()
    installPrompt = null
  } else $('#guide').hidden = !$('#guide').hidden
}
desk?.bind(name=>{
  if (flying || presenting || hold) return
  if (typing()) closeChat()
  if (name==='menu') showHand()
  else actions.find(b=>b.dataset.action===name)?.click()
})
if (!desk && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/pet/js/sw.js',{scope:'/pet'}).catch(console.error)
}
window.addEventListener('resize',layout)
window.visualViewport?.addEventListener('resize',layout)
window.visualViewport?.addEventListener('scroll',layout)
document.addEventListener('visibilitychange', () => {
  sensor.listen(!pet.hidden && !flying)
  if (document.hidden && hold) release({pointerId:hold.id,type:'pointercancel'})
  if (!pet.hidden && !flying && !presenting && !document.hidden && !hold && !typing() && action === 'idle') {
    act('wave',2)
    say('¡Volviste!',2,true)
  }
})
layout()
motionPreference()
act('wave',2)
say('¡Hola!',4,true)
requestAnimationFrame(loop)
