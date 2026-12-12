const {contextBridge,ipcRenderer} = require('electron')
contextBridge.exposeInMainWorld('morfiDesk',{
  mode:(value,rects)=>ipcRenderer.send('mode',value,rects),
  hide:()=>ipcRenderer.send('hide'),
  quit:()=>ipcRenderer.send('quit'),
  glass:on=>ipcRenderer.send('glass',on),
  sample:(x,y)=>ipcRenderer.invoke('sample',x,y),
  onAction:fn=>{ ipcRenderer.on('action',(_,name)=>fn(name)) }
})
