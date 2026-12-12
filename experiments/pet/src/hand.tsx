import { createRoot } from 'react-dom/client'
import { useEffect, useRef } from 'react'
import {
  GlassDropdownMenu as Menu, GlassDropdownMenuTrigger as Trigger,
  GlassDropdownMenuContent as Content, GlassDropdownMenuItem as Item,
  GlassDropdownMenuSeparator as Separator
} from '../../liquid/src/components/liquid-glass/glass-dropdown-menu'

type Options = {
  x: number, y: number, reach: number, enabled: boolean, supported: boolean,
  toggle: () => void, hide: () => void, fly: () => void, done: () => void
}

export function showHand(o: Options) {
  const host = document.createElement('div')
  host.style.backgroundColor = '#f3f8ff'
  document.body.append(host)
  const root = createRoot(host)
  function Hand() {
    const button = useRef<HTMLButtonElement>(null)
    useEffect(() => {
      const id = requestAnimationFrame(() => button.current?.click())
      return () => cancelAnimationFrame(id)
    }, [])
    return <Menu onOpenChange={open => {
      if (!open) setTimeout(() => { root.unmount(); host.remove(); o.done() }, 360)
    }}>
      <Trigger ref={button} className="palm" style={{left:o.x-13, top:o.y-13}} aria-label="Menú de Morfi"/>
      <Content side={o.y>230?'top':'bottom'} className="hand" sideOffset={Math.max(14,Math.min(o.reach,o.y-205))}>
        <Item className="choice" onSelect={o.fly}>
          <svg viewBox="0 0 24 24"><path d="M2 10 22 2l-8 20-4-9zm8 3L22 2"/></svg>
          Vuelo de Morfi
        </Item>
        <Item className="choice" disabled={!o.supported} onSelect={o.toggle}>
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="4" ry="11" transform="rotate(42 12 12)"/></svg>
          {o.supported?'Giroscopio':'Sin sensor'}
          <span className="switch" data-on={o.enabled} aria-label={o.enabled?'Activo':'Inactivo'}/>
        </Item>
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
