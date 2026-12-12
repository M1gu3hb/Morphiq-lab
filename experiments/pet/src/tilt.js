// La gravedad marca la pendiente y el giroscopio añade un impulso breve.
export function motionSensor(message) {
  const sensor = window.DeviceMotionEvent
  const ios = /iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent??'') ||
    (globalThis.navigator?.platform==='MacIntel' && navigator.maxTouchPoints>1)
  const changes = new Set()
  let enabled = false, twist = 0, roll = 0, pitch = 0, nod = 0, timeout
  let gravityAt = 0, gyroAt = 0, blocked = false, maze = false, zero, rotation
  const bounded = v => Math.max(-1,Math.min(1,v))
  const fresh = time => time ? Math.min(1,Math.max(0,(550-performance.now()+time)/250)) : 0
  const orientation = () => screen.orientation?.angle ?? window.orientation ?? 0
  function reset() {
    twist = roll = pitch = nod = gyroAt = gravityAt = 0
    blocked = false
    zero = null
    rotation = orientation()
  }
  function sample(e) {
    const a = e.accelerationIncludingGravity, r = e.rotationRate
    if (a?.x == null && r?.gamma == null) return
    if (rotation!==orientation()) reset()
    clearTimeout(timeout)
    const angle = rotation*Math.PI/180
    const c = Math.cos(angle), s = Math.sin(angle), now = performance.now()
    if (r && Number.isFinite(r.gamma)) {
      let dt = (now-gyroAt)/1000
      if (!gyroAt || dt>.35) { dt = twist = nod = 0 }
      gyroAt = now
      const fade = Math.exp(-5*dt)
      twist = bounded(twist*fade+(r.gamma*c+(r.beta||0)*s-(r.alpha||0))*dt*.033)
      nod = bounded(nod*fade-((r.beta||0)*c-r.gamma*s)*dt*.028)
    }
    if (a && Number.isFinite(a.x) && Number.isFinite(a.y)) {
      const sign = ios?-1:1
      const weight = fresh(gravityAt) ? .23 : 1
      gravityAt = now
      roll += weight*(-sign*(a.x*c-a.y*s)/5-roll)
      const diff = Math.atan2(sign*(a.x*s+a.y*c),sign*(a.z||0))-pitch
      pitch += weight*Math.atan2(Math.sin(diff),Math.cos(diff))
      if (maze && !zero) zero = [roll,pitch]
    }
  }
  function axis(vertical) {
    if (rotation!==orientation()) reset()
    const slope = vertical?(pitch-(zero?.[1]??0))*2.25:roll-(zero?.[0]??0)
    const v = bounded(slope*fresh(gravityAt)+(vertical?nod:twist)*fresh(gyroAt))
    if (blocked && !vertical) {
      if (Math.abs(v)<.2) blocked = false
      return 0
    }
    return Math.abs(v)<.09?0:v
  }
  function listen(active) {
    clearTimeout(timeout)
    window.removeEventListener('devicemotion',sample)
    reset()
    if (active && (enabled || maze) && !document.hidden) {
      window.addEventListener('devicemotion',sample)
      if (!maze) timeout = setTimeout(() => {
        set(false)
        message('Sin datos de movimiento')
      },3000)
    }
  }
  function set(on) {
    enabled = on
    for (const change of changes) change(on)
    try { localStorage.setItem('morfi-gyro',String(on)) } catch {}
    listen(true)
  }
  async function permission() {
    if (!sensor) return false
    if (!sensor.requestPermission) return true
    try { return await sensor.requestPermission()==='granted' } catch { return false }
  }
  async function toggle() {
    if (enabled) { set(false); message('Giroscopio apagado'); return false }
    if (!await permission()) { message('Permite el movimiento en tu navegador'); return false }
    set(true)
    message('¡Inclina el teléfono!')
    return true
  }
  let session = 0
  async function labyrinth(active) {
    const id = ++session
    const ok = active && await permission()
    if (id!==session) return
    maze = ok
    listen(ok)
  }
  try {
    if (sensor && localStorage.getItem('morfi-gyro')==='true') set(true)
  } catch {}
  return { get enabled() {return enabled}, supported:!!sensor, toggle, listen, labyrinth,
    subscribe(fn) { changes.add(fn); return () => { changes.delete(fn) } },
    release() { blocked = true }, get lean() {return axis(false)}, get pitch() {return axis(true)} }
}
