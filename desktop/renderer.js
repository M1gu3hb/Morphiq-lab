// El puente sólo existe en la ventana local aislada de Electron.
const desk = window.morfiDesk
const setup = document.querySelector('#setup')
const refract = document.querySelector('#refract')
const sounds = document.querySelector('#sounds')
const less = document.querySelector('#less')
const activated = () => localStorage.getItem('activated')==='yes'
let lastMode, lastRects

function mode(name,rects) {
  const key = rects?.join()
  if (name===lastMode && key===lastRects) return
  lastMode = name
  lastRects = key
  document.body.classList.toggle('capture',name!=='pet')
  desk.mode(name,rects)
}
function applyPreferences() {
  const audio = document.querySelector('#audio')
  if ((localStorage.getItem('sounds')==='yes') !== (audio.ariaLabel==='Silenciar')) audio.click()
  if (localStorage.getItem('less')!==null && (localStorage.getItem('less')==='yes') !== document.querySelector('#game').classList.contains('reduced')) {
    document.querySelector('#motion').click()
  }
}
function settings() {
  mode('settings')
  less.checked = localStorage.getItem('less') === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : localStorage.getItem('less')==='yes'
  sounds.checked = localStorage.getItem('sounds')==='yes'
  refract.checked = localStorage.getItem('glass')==='yes'
  if (activated()) {
    document.querySelector('#activate').textContent = 'Guardar'
    document.querySelector('#cancelSetup').textContent = 'Cancelar'
  }
  setup.showModal()
}
function cancel() {
  if (activated()) setup.close()
  else desk.quit()
}
setup.oncancel = e=>{ e.preventDefault(); cancel() }
document.querySelector('#cancelSetup').onclick = cancel
document.querySelector('#activate').onclick = ()=>{
  localStorage.setItem('activated','yes')
  localStorage.setItem('glass',refract.checked?'yes':'no')
  localStorage.setItem('less',less.checked?'yes':'no')
  localStorage.setItem('sounds',sounds.checked?'yes':'no')
  applyPreferences()
  desk.glass(refract.checked)
  setup.close()
}
desk.glass(localStorage.getItem('glass')==='yes')
if (!activated()) settings()

async function sample(x,y) {
  mode('menu')
  if (localStorage.getItem('glass')!=='yes') return
  const data = await Promise.race([desk.sample(x,y),new Promise(r=>setTimeout(r,650))])
  if (!data || lastMode!=='menu') return
  const img = new Image()
  img.src = data.src
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.id = 'sample'
  canvas.width=data.w
  canvas.height=data.h
  canvas.style.left=data.left+'px'
  canvas.style.top=data.top+'px'
  canvas.getContext('2d').drawImage(img,0,0,data.w,data.h)
  document.body.prepend(canvas)
}
window.petDesktop = {
  mode, sample, hide:desk.hide,
  get size() { return Math.max(50,Math.min(200,Number(localStorage.getItem('size'))||100)) },
  set size(percent) { localStorage.setItem('size',String(percent)) },
  bind(fn) {
    window.addEventListener('load',applyPreferences)
    desk.onAction(name=>{
      if (setup.open) return
      if (name==='settings' && lastMode==='pet') settings()
      else fn(name)
    })
  }
}
