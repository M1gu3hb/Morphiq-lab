// La rotación aporta impulso y la gravedad mantiene la referencia al inclinar el móvil.
export function motionSensor(message) {
  const sensor = window.DeviceMotionEvent
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
  let enabled = false, lean = 0, twist = 0, roll = 0, last = 0, timeout
  function sample(e) {
    const a = e.accelerationIncludingGravity, r = e.rotationRate
    if (a?.x == null && r?.gamma == null) return
    clearTimeout(timeout)
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180
    const dt = last ? Math.min(.1,(e.timeStamp-last)/1000) : 0
    last = e.timeStamp
    const turn = (r?.gamma||0)*Math.cos(angle)-(r?.beta||0)*Math.sin(angle)-(r?.alpha||0)
    twist = twist*Math.exp(-4*dt)+turn*dt*.042
    if (a?.x != null) {
      const axis = a.x*Math.cos(angle)+a.y*Math.sin(angle)
      // iOS y Android usan signos opuestos para la aceleración con gravedad.
      roll += .2*(axis*(ios?1:-1)/5-roll)
    }
    lean = Math.max(-1, Math.min(1, roll+twist))
  }
  function listen(active) {
    clearTimeout(timeout)
    window.removeEventListener('devicemotion',sample)
    lean = roll = twist = last = 0
    if (active && enabled && !document.hidden) {
      window.addEventListener('devicemotion',sample)
      timeout = setTimeout(() => {
        set(false)
        message('Sin datos de movimiento')
      },3000)
    }
  }
  function set(on) {
    enabled = on
    try { localStorage.setItem('morfi-gyro',String(on)) } catch {}
    listen(true)
  }
  async function toggle() {
    if (enabled) { set(false); message('Giroscopio apagado'); return }
    if (sensor?.requestPermission) {
      try {
        if (await sensor.requestPermission() !== 'granted') throw Error()
      } catch { message('Permite el movimiento en tu navegador'); return }
    }
    set(true)
    message('¡Inclina el teléfono!')
  }
  try {
    if (sensor && localStorage.getItem('morfi-gyro')==='true') set(true)
  } catch {}
  return { get enabled() {return enabled}, supported:!!sensor, toggle, listen,
    get lean() {return Math.abs(lean)<.09 ? 0 : lean} }
}
