const { app, BrowserWindow, desktopCapturer, ipcMain, Menu, nativeImage, protocol, screen, session, Tray } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const home = 'morfi://home/'
const ui = path.join(__dirname, 'ui')
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png' }
const policy = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data:; object-src 'none'; base-uri 'none'; frame-src 'none'"
protocol.registerSchemesAsPrivileged([{scheme:'morfi', privileges:{standard:true, secure:true, supportFetchAPI:true}}])
app.setAppUserModelId('app.morphiqlab.morfi')

function serve(request) {
  const url = new URL(request.url)
  const file = path.resolve(ui, '.' + (url.pathname === '/' ? '/index.html' : url.pathname))
  const type = types[path.extname(file)]
  if (!type || url.host !== 'home' || !file.startsWith(ui + path.sep) || !fs.existsSync(file)) {
    return new Response('', {status:404})
  }
  return new Response(fs.readFileSync(file), {headers:{'Content-Type':type, 'Content-Security-Policy':policy}})
}

let win, tray, displayId, timer, ignoring
let mode = 'startup', regions = [], refraction = false
const monitor = () => screen.getAllDisplays().find(d => d.id === displayId) || screen.getPrimaryDisplay()
function fit() {
  const display = monitor()
  displayId = display.id
  win.setBounds(mode === 'game' ? display.bounds : display.workArea)
  win.setAlwaysOnTop(true, mode === 'game' ? 'screen-saver' : 'floating')
}

// Sólo el personaje y la pelota reciben clics mientras el usuario trabaja.
function hitTest() {
  if (!win || win.isDestroyed() || !win.isVisible()) return
  let pass = false
  if (mode === 'pet') {
    const cursor = screen.getCursorScreenPoint()
    const [left, top] = win.getPosition()
    const x = cursor.x-left, y = cursor.y-top
    pass = !regions.some(([l,t,r,b]) => x>=l && x<r && y>=t && y<b)
  }
  if (pass !== ignoring) {
    win.setIgnoreMouseEvents(pass)
    ignoring = pass
  }
}
function reveal() {
  if (!win || win.isDestroyed()) return
  if (mode === 'pet') win.showInactive()
  else win.show()
  hitTest()
}
function command(name) {
  reveal()
  win.webContents.send('action',name)
}
function trayMenu() {
  const displays = screen.getAllDisplays()
  const items = [
    {label:win.isVisible()?'Ocultar a Morfi':'Mostrar a Morfi',click:()=>win.isVisible()?win.hide():reveal()},
    {label:'Menú de Morfi', click:()=>command('menu')},
    {type:'separator'},
    ...Object.entries({eat:'Comer',ball:'Jugar con la pelota',code:'Programar',sleep:'Dormir',chat:'Hablar'}).map(
      ([id,label])=>({label,click:()=>command(id)})),
    {type:'separator'},
    {label:'Pantalla',visible:displays.length>1,submenu:displays.map((d,i)=>({
      type:'radio',checked:displayId===d.id,label:d.label || 'Pantalla '+(i+1),
      click:()=>{ displayId=d.id; fit(); reveal() }
    }))},
    {label:'Preferencias',click:()=>command('settings')},
    {label:'Salir de Morfi',click:()=>app.quit()}
  ]
  tray.popUpContextMenu(Menu.buildFromTemplate(items))
}

// Una sola muestra en memoria al abrir el menú con la opción habilitada.
// La interfaz recibe exclusivamente la región próxima a la mano.
async function sample(x,y) {
  if (!refraction || mode!=='menu' || !Number.isFinite(x) || !Number.isFinite(y)) return
  const d = monitor(), {width,height} = d.bounds
  const sources = await desktopCapturer.getSources({types:['screen'],thumbnailSize:{width,height}})
  if (!refraction || mode!=='menu' || d.id!==displayId) return
  const image = sources.find(s=>s.display_id===String(d.id))?.thumbnail
  if (!image || image.isEmpty()) return
  const area = win.getBounds()
  const left = Math.max(0,Math.floor(x-320)), top = Math.max(0,Math.floor(y-440))
  const w = Math.min(area.width-left,640), h = Math.min(area.height-top,880)
  const sx = image.getSize().width/width, sy = image.getSize().height/height
  const crop = image.crop({x:Math.floor((area.x-d.bounds.x+left)*sx), y:Math.floor((area.y-d.bounds.y+top)*sy),
    width:Math.floor(w*sx), height:Math.floor(h*sy)})
  return {src:crop.toDataURL(),left,top,w,h}
}

function start() {
  protocol.handle('morfi', serve)
  session.defaultSession.setPermissionRequestHandler((_web,_permission,callback)=>callback(false))
  session.defaultSession.setPermissionCheckHandler(()=>false)
  const icon = nativeImage.createFromPath(path.join(ui,'pet/assets/icon-192.png'))
  win = new BrowserWindow({
    ...monitor().workArea, show:false, frame:false, transparent:true, backgroundColor:'#00000000',
    alwaysOnTop:true, skipTaskbar:true, hasShadow:false, resizable:false, minimizable:false,
    maximizable:false, fullscreenable:false, icon,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'), sandbox:true, nodeIntegration:false, contextIsolation:true}
  })
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.webContents.on('render-process-gone',()=>app.quit())
  win.on('closed',()=>app.quit())
  ipcMain.on('mode',(event,next,rects)=>{
    if (event.senderFrame!==win.webContents.mainFrame || !['pet','drag','menu','game','settings','chat'].includes(next)) return
    const previous = mode
    mode = next
    regions = rects || []
    if (previous!==mode) {
      if (mode==='pet' || previous==='pet') win.setFocusable(mode!=='pet')
      if (previous==='game' || mode==='game') fit()
      if (mode!=='pet' && mode!=='drag' && win.isVisible()) win.focus()
    }
    hitTest()
  })
  ipcMain.on('hide',()=>win.hide())
  ipcMain.on('quit',()=>app.quit())
  ipcMain.on('glass',(_,on)=>{refraction=on===true})
  ipcMain.handle('sample',(_,x,y)=>sample(x,y).catch(()=>null))
  tray = new Tray(icon.resize({width:32,height:32,quality:'best'}))
  tray.setToolTip('Morfi · Clic derecho para ver las opciones')
  tray.on('click',()=>win.isVisible()?win.hide():reveal())
  tray.on('right-click',trayMenu)
  for (const event of ['display-added','display-removed','display-metrics-changed']) screen.on(event, fit)
  fit()
  timer = setInterval(hitTest,24)
  win.webContents.once('did-finish-load',reveal)
  win.loadURL(home)
}
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance',reveal)
  app.whenReady().then(start)
  app.on('will-quit',()=>{clearInterval(timer);tray?.destroy()})
}
