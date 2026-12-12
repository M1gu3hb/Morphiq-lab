import { draw, pose, clamp, FPS } from './sprite.js'

// Empieza a decodificar el escenario mientras se despliega el menú.
let art
export function prepareFlight() {
  if (!art) {
    art = ['sky','flight','crystal'].map(name => {
      const image = new Image()
      image.src = '/pet/assets/'+name+'.png'
      image.decode().catch(() => { art = null })
      return image
    })
  }
  return art
}

// Misma escala y pasos de simulación que FlightRun en Android.
export function flight(onExit) {
  const scene = document.createElement('section')
  scene.id = 'flight'
  scene.ariaLabel = 'Vuelo de Morfi'
  scene.innerHTML = `
    <canvas></canvas>
    <img src="/pet/assets/flight.png" alt="Vuelo">
    <button class="exit" aria-label="Salir del vuelo">×</button>
    <button class="pause" aria-label="Pausar vuelo"></button>
    <output></output><strong></strong><button class="start"></button>`
  document.body.append(scene)
  const el = s => scene.querySelector(s)
  const canvas = el('canvas'), ctx = canvas.getContext('2d')
  const hero = document.createElement('canvas')
  hero.width = 80
  hero.height = 98
  const [,,crystal] = prepareFlight()
  const gates = Array.from({length:6},()=>({}))
  let state, best = 0, score = 0, previous, y = .5, velocity = 0, age = 0, frame, end = 0
  let last = performance.now()
  try { best = Number(localStorage.getItem('morfi-best'))||0 } catch {}
  function change(next) {
    state = next
    if (next==='lost') {
      end = performance.now()
      best = Math.max(best,score)
      try { localStorage.setItem('morfi-best',best) } catch {}
    }
    el('img').hidden = state!=='ready'
    el('output').hidden = state==='ready'
    el('output').textContent = score
    el('.pause').hidden = state!=='live'
    el('.start').hidden = el('strong').hidden = state==='live'
    el('.start').textContent = state==='ready'?'Toca para volar':state==='lost'?'Volver a jugar':'Continuar'
    el('strong').textContent = state==='paused'?'En pausa':(state==='lost'?'Fin del vuelo · ':'')+'Récord '+best
    scene.dataset.state = state
  }
  function place(g,x,first) {
    if (!first) previous = clamp(previous+(Math.random()-.5)*.39,.27,.73)
    Object.assign(g,{x,mid:previous,gap:Math.max(.24,.315-score*.003),passed:false})
  }
  function tap() {
    if (state==='lost' && performance.now()-end<380) return
    if (state==='paused') { change('live'); return }
    if (state!=='live') {
      age = score = 0
      y = .5
      previous = .45
      gates.forEach((g,i)=>place(g,.4+i*.414,i===0))
      change('live')
    }
    velocity = -.49
  }
  function advance(dt) {
    age += dt
    velocity += 1.58*dt
    y += velocity*dt
    if (y<.031 || y>.969) return change('lost')
    for (const g of gates) {
      g.x -= dt*Math.min(.405,.275+.005*score)
      if (Math.abs(g.x)<.039+.031*.76 && Math.abs(y-g.mid)+.031>g.gap/2) return change('lost')
      if (!g.passed && g.x<-.07) {
        g.passed = true
        el('output').textContent = ++score
        el('output').animate([{scale:1.24},{scale:1}],210)
      }
      if (g.x<-.82) place(g,g.x+gates.length*.414,false)
    }
  }
  function paint(now) {
    frame = requestAnimationFrame(paint)
    let dt = Math.min(.08,(now-last)/1000)
    last = now
    while (state==='live' && dt>0) {
      const step = Math.min(dt,1/120)
      advance(step)
      dt -= step
    }
    const ratio = Math.min(devicePixelRatio,2)
    const w = Math.round(scene.clientWidth*ratio), h = Math.round(scene.clientHeight*ratio)
    if (canvas.width!==w || canvas.height!==h) {
      canvas.width = w
      canvas.height = h
      ctx.imageSmoothingEnabled = false
    }
    ctx.clearRect(0,0,w,h)
    const t = now/1000, ready = state==='ready'
    ctx.fillStyle = '#ffffffae'
    for (let i=0;i<28;i++) {
      const x = w*(1-(i*.618+t*(.024+i%3*.01))%1), y = h*(.12+(i*.381)%.72)
      const r = ratio*2*(1+.6*Math.sin(i+t*3))
      ctx.fillRect(x-r,y-1,r*2,2)
      ctx.fillRect(x-1,y-r,2,r*2)
    }
    if (!ready && crystal.naturalWidth) for (const g of gates) {
      const x = w*.26+g.x*h
      if (x<-.078*h || x>w+.078*h) continue
      for (const dir of [-1,1]) {
        ctx.save()
        ctx.translate(x,h*(g.mid+dir*g.gap/2))
        ctx.scale(1,dir)
        ctx.drawImage(crystal,-.039*h,0,.078*h,h)
        ctx.restore()
      }
    }
    if (state==='lost'||state==='paused') {
      ctx.fillStyle = '#30246366'
      ctx.fillRect(0,0,w,h)
    }
    const clock = Math.floor(t*FPS)/FPS
    draw(hero.getContext('2d'),pose(state==='lost'?'land':'soar',state==='lost'?Math.min(.46,(now-end)/1000):clock,clock))
    const p = ready?0:Math.min(1,age*3)
    const size = Math.min(h*.205,w*.42)*(1-p)+h*.087*p
    ctx.save()
    ctx.translate(w*(.5-.24*p),h*(ready?.48+.015*Math.sin(t*3):clamp(y,.052,.948)))
    ctx.rotate((ready?4:state==='lost'?0:Math.min(28,velocity*40))*Math.PI/180)
    ctx.drawImage(hero,-size/2,-size*49/80,size,size*98/80)
    ctx.restore()
  }
  const listeners = new AbortController()
  function close() {
    listeners.abort()
    cancelAnimationFrame(frame)
    if (document.fullscreenElement===scene) document.exitFullscreen().catch(()=>{})
    scene.remove()
    onExit()
  }
  el('.exit').onclick = close
  el('.pause').onclick = () => change('paused')
  el('.start').onclick = tap
  scene.onpointerdown = e => { if (!e.target.closest('button') && e.button===0) tap() }
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape') close()
    if (e.code==='Space' && !e.repeat) { e.preventDefault(); tap() }
  },{signal:listeners.signal})
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && state==='live') change('paused')
  },{signal:listeners.signal})
  scene.requestFullscreen?.().catch(()=>{})
  change('ready')
  frame = requestAnimationFrame(paint)
}
