import { Cancel01Icon, Download04Icon, Logout03Icon, Moon02Icon, PreferenceHorizontalIcon, Settings01Icon, SmartPhone01Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { useId, type ReactNode } from 'react'

import { NEGOCIO } from '~/data/restaurante'
import { ganancia } from '~/sonido/gestor'
import { probarVibracion } from '~/sonido/tacto'
import { Avisos } from '~/ui/aviso'
import { Ico } from '~/ui/base'
import { LogoMorphiq } from '~/ui/logo'
import { Menu, MenuBoton, MenuCasilla, MenuGrupo, MenuGrupoRadio, MenuLista, MenuOpcion, MenuRadio, MenuRaya, MenuRotulo } from '~/ui/menus'
import { MOVIMIENTOS, type Movimiento } from '~/tokens'

import { BarraFlotante } from './barra'
import { capacidades } from './capacidades'
import { usePantallaEncendida } from './despierta'
import { MedidorCosto } from './panel/costo'
import { abrirPanel, alternarPanel, cerrarPanel, usePanelAbierto } from './panel/estado'
import { PanelPersonalizacion } from './panel/panel'
import { BotonPantallaCompleta, usePantallaCompleta } from './pantalla-completa'
import { salir, usePersona } from './persona'
import { movimientoForzado, setMovimiento, setPersonal, usePrefs } from './prefs'
import { instalar, useApp } from './pwa'
import { Enlace } from './router'
import { CASA } from './routes'
import { calentarTema, girarTema } from './tema'

// El marco del POS: una cabecera ligera (marca, tema y ajustes), la pantalla y la barra flotante.
// La cabecera y la barra no entran ni salen con las pantallas: son lo que se queda.

const ORDEN_MOVIMIENTO: Movimiento[] = ['calma', 'normal', 'viva']

/**
 * Ajustes rápidos (3.4): el engrane es un menú líquido que crece desde él, con lo que se cambia a media
 * jornada (movimiento, pantalla completa y vibración), «Instalar app» cuando se puede, y la entrada al panel.
 * El tema se queda en su botón: es lo que más se toca y su giro sale de ahí.
 */
function AjustesRapidos() {
  const { movimiento, vibracion, sonido } = usePrefs()
  const abierto = usePanelAbierto()
  const pantalla = usePantallaCompleta()
  const forzado = movimientoForzado()
  const app = useApp()
  // Vibración: marcada si este aparato vibra ahora con lo elegido; al marcarla con el sonido apagado, vibra siempre.
  const c = capacidades()
  const vibra = vibracion === 'siempre' || (vibracion === 'conSonido' && sonido !== 'apagado' && ganancia() > 0)
  return (
    <Menu>
      <MenuBoton id="a-engrane" redondo talla="chico" icono={Settings01Icon} aria-label="Ajustes rápidos" />
      <MenuLista align="end" className="min-w-60">
        <MenuGrupo>
          <MenuRotulo>{forzado ? 'Movimiento · reducido por el sistema' : 'Movimiento'}</MenuRotulo>
          <MenuGrupoRadio value={movimiento} onValueChange={(m) => setMovimiento(m as Movimiento)}>
            {ORDEN_MOVIMIENTO.map((m) => (
              <MenuRadio key={m} value={m} disabled={forzado && m !== 'calma'}>
                {MOVIMIENTOS[m].nombre}
              </MenuRadio>
            ))}
          </MenuGrupoRadio>
        </MenuGrupo>
        {(pantalla.disponible || c.vibrar || c.tactoIos) && <MenuRaya />}
        {pantalla.disponible && (
          <MenuCasilla value="pantalla" checked={pantalla.activa} disabled={pantalla.porF11} closeOnSelect onCheckedChange={() => pantalla.alternar()}>
            {pantalla.porF11 ? 'Pantalla completa · sal con F11' : 'Pantalla completa'}
          </MenuCasilla>
        )}
        {(c.vibrar || c.tactoIos) && (
          <MenuCasilla
            value="vibracion"
            checked={vibra}
            onCheckedChange={(v) => {
              setPersonal('vibracion', v ? (ganancia() > 0 ? 'conSonido' : 'siempre') : 'apagada')
              if (v) probarVibracion(2)
            }}
          >
            Vibración
          </MenuCasilla>
        )}
        {app.puedeInstalar && (
          <>
            <MenuRaya />
            <MenuOpcion icono={Download04Icon} onSelect={() => void instalar()}>
              Instalar app
            </MenuOpcion>
          </>
        )}
        {app.instalarAMano && (
          <>
            <MenuRaya />
            <MenuOpcion icono={SmartPhone01Icon} onSelect={() => abrirPanel('aparato')}>
              Instalar en el iPhone…
            </MenuOpcion>
          </>
        )}
        <MenuRaya />
        <MenuOpcion icono={PreferenceHorizontalIcon} onSelect={() => (abierto ? cerrarPanel() : abrirPanel())}>
          {abierto ? 'Cerrar personalización' : 'Personalización…'}
        </MenuOpcion>
      </MenuLista>
    </Menu>
  )
}

/** El engrane de la cabecera: abre y cierra el panel de personalización (o los ajustes rápidos, según el panel) y lleva el medidor de costo, siempre montado. */
function HojaAjustes({ menu }: { menu: boolean }) {
  const id = useId()
  const abierto = usePanelAbierto()
  return (
    <>
      <MedidorCosto />
      {menu ? (
        <AjustesRapidos />
      ) : (
        <button id="a-engrane" type="button" className="a-redondo" aria-label="Personalización" aria-haspopup="dialog" aria-expanded={abierto} aria-controls={id} onClick={alternarPanel}>
          <Ico icon={abierto ? Cancel01Icon : Settings01Icon} size={18} />
        </button>
      )}
      <PanelPersonalizacion id={id} />
    </>
  )
}

/**
 * Quien entró, con su puesto, y su salida. Es la pieza a la que llega el saludo de la entrada (`data-puerta-pieza`)
 * y de la que vuelve al salir. En el teléfono, sólo las iniciales.
 */
function Quien() {
  const p = usePersona()
  if (!p) return null
  return (
    <Menu>
      <MenuBoton data-puerta-pieza="persona" talla="chico" className="a-quien-boton" aria-label={`${p.nombre}, ${p.puesto.toLowerCase()}. Salir o cambiar de persona`}>
        <span className="a-quien">
          <span className="a-quien-inicial" aria-hidden>
            {p.iniciales}
          </span>
          <span className="a-quien-texto">
            <span className="a-quien-nombre">{p.corto}</span>
            <span className="a-quien-puesto">{p.puesto}</span>
          </span>
        </span>
      </MenuBoton>
      <MenuLista align="end" className="min-w-56">
        <MenuGrupo>
          <MenuRotulo>
            {p.nombre} · {p.puesto}
          </MenuRotulo>
        </MenuGrupo>
        <MenuOpcion icono={Logout03Icon} onSelect={() => salir()}>
          Salir o cambiar de persona
        </MenuOpcion>
      </MenuLista>
    </Menu>
  )
}

function Cabecera() {
  const { tema, cabecera } = usePrefs()
  const persona = usePersona()
  const oscuro = tema === 'dark'
  const menu = cabecera === 'menu'
  return (
    // El aire de arriba es el de siempre: antes lo daba, sin querer, el enlace para saltar al contenido.
    <header className="a-marco-cab a-columna relative z-[45] mt-[calc(2.375rem+env(safe-area-inset-top,0px))] flex h-[4.5rem] items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        {/* La marca lleva al inicio. Desde 640 px va la palabra; en el teléfono, el símbolo (más chico se pierden las letras). */}
        <Enlace a={persona ? CASA[persona.rol] : ''} data-puerta-pieza="logo" aria-label="Morphiq POS, tu pantalla de inicio" className="flex items-center rounded-control outline-offset-4">
          <span className="hidden sm:block">
            <LogoMorphiq variante="word" alto={28} />
          </span>
          <span className="sm:hidden">
            <LogoMorphiq variante="icon" alto={32} />
          </span>
        </Enlace>
        <span className="a-etiqueta hidden truncate sm:block" translate="no">
          {NEGOCIO.sucursal}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Quien />
        <button type="button" className="a-redondo" aria-label={oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro cálido'} onPointerEnter={(e) => calentarTema(e.currentTarget)} onFocus={(e) => calentarTema(e.currentTarget)} onClick={(e) => girarTema(oscuro ? 'light' : 'dark', e.currentTarget)}>
          <Ico icon={oscuro ? Sun03Icon : Moon02Icon} size={18} />
        </button>
        {!menu && <BotonPantallaCompleta />}
        <HojaAjustes menu={menu} />
      </div>
    </header>
  )
}

export function Marco({ children }: { children: ReactNode }) {
  // «Pantalla encendida · Todo el turno» (panel → Este aparato): la pide el marco, en todas las pantallas.
  const { pantallaEncendida } = usePrefs()
  usePantallaEncendida(pantallaEncendida === 'turno')
  return (
    <div className="a-app">
      <a href="#contenido" className="a-boton a-salto" data-tono="primario" data-talla="chico">
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido" tabIndex={-1} className="a-principal a-columna pb-36">
        {children}
      </main>
      <BarraFlotante />
      <Avisos />
    </div>
  )
}
