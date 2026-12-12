import { Switch } from '../../liquid/src/components/liquid-glass/controls/Switch'
import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import {
  GlassDropdownMenu as Menu, GlassDropdownMenuTrigger as Trigger,
  GlassDropdownMenuContent as Content, GlassDropdownMenuItem as Item,
  GlassDropdownMenuSeparator as Separator
} from '../../liquid/src/components/liquid-glass/glass-dropdown-menu'

type Options = {
  x: number, y: number, reach: number, enabled: boolean, supported: boolean,
  desktop?: {size:number, resize:(size:number)=>void},
  subscribe: (fn:(on:boolean)=>void) => () => void,
  maze: () => void, toggle: () => Promise<boolean>, hide: () => void, fly: () => void, done: () => void
}

export function showHand(o: Options) {
  const host = document.createElement('div')
  host.style.backgroundColor = '#f3f8ff'
  document.body.append(host)
  const root = createRoot(host)
  function Hand() {
    const [size,setSize] = useState(o.desktop?.size ?? 100)
    function resize(delta:number) {
      const next = Math.max(50,Math.min(200,size+delta))
      setSize(next)
      o.desktop?.resize(next)
    }
    const [enabled,setEnabled] = useState(o.enabled)
    useEffect(()=>o.subscribe(setEnabled),[])
    const button = useRef<HTMLButtonElement>(null)
    useEffect(() => {
      const id = requestAnimationFrame(() => button.current?.click())
      return () => cancelAnimationFrame(id)
    }, [])
    return <Menu onOpenChange={open => {
      if (!open) setTimeout(() => { root.unmount(); host.remove(); o.done() }, 360)
    }}>
      <Trigger ref={button} className="palm" style={{left:o.x-13, top:o.y-13}} aria-label="Menú de Morfi"/>
      <Content side={o.y>265?'top':'bottom'} className="hand" sideOffset={Math.max(14,Math.min(o.reach,o.y-255))}>
        <Item className="choice" onSelect={o.fly}>
          <svg viewBox="0 0 24 24"><path d="M2 10 22 2l-8 20-4-9zm8 3L22 2"/></svg>
          Vuelo de Morfi
        </Item>
        <Item className="choice" onSelect={o.maze}>
          <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4"/><path d="M8 2v12m0-6h5m3 14V11"/></svg>
          Laberinto
        </Item>
        {o.desktop ? <div className="choice sizing" data-glass-item="" role="group" aria-label="Tamaño de Morfi">
          <span>Tamaño</span>
          <button aria-label="Reducir tamaño" disabled={size<=50} onClick={()=>resize(-10)}>−</button>
          <output aria-live="polite">{size}%</output>
          <button aria-label="Aumentar tamaño" disabled={size>=200} onClick={()=>resize(10)}>+</button>
        </div> : <div className="choice sensor" data-glass-item="">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="4" ry="11" transform="rotate(42 12 12)"/></svg>
          <Switch size="md" labelSide="left" label={o.supported?'Giroscopio':'Sin sensor'}
            checked={enabled} disabled={!o.supported} onChange={async next=>{
              setEnabled(next)
              setEnabled(await o.toggle())
            }}/>
        </div>}
        <Separator className="rule"/>
        <Item className="choice off" onSelect={o.hide}>
          <svg viewBox="0 0 24 24"><path d="M12 2v10m-6-7a9 9 0 1 0 12 0"/></svg>
          Desactivar a Morfi
        </Item>
      </Content>
    </Menu>
  }
  root.render(<Hand/>)
}
