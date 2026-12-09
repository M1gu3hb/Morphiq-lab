// Los bancos de prueba del repositorio original: cada uno con las perillas con que el autor afinó un movimiento.
// Clave = segmento de la URL (/liquid/<clave>), igual que en el sitio original.

export type LabEntry = { key: string; title: string; what: string; tag: string }

export const LABS: LabEntry[] = [
  { key: 'sweep-lab', tag: 'Pantalla', title: 'Sweep: el giro de la página', what: 'El anillo de color que cruza la pantalla cuando algo termina: desde dónde nace, cuánto se inclina la página, sus colores y su ritmo.' },
  { key: 'toast-lab', tag: 'Pantalla', title: 'Toast: la llegada', what: 'La página que se inclina hacia la esquina, la onda que la recorre y el aviso que sube y se va.' },
  { key: 'wave-lab', tag: 'Pantalla', title: 'Wave: de una vista a la otra', what: 'Las ondas de distorsión que llevan una vista a la siguiente: alcance, desenfoque y tiempo de cada ola.' },
  { key: 'pull-lab', tag: 'Pantalla', title: 'Pull: el tirón', what: 'Cuánto se deja jalar la página hacia un control mientras lo arrastras.' },
  { key: 'cohesion-lab', tag: 'Vidrio', title: 'Cohesión', what: 'Cómo dos vidrios cercanos se funden en uno y se separan como gotas.' },
  { key: 'light-lab', tag: 'Vidrio', title: 'Luz del cursor', what: 'La luz que sigue al puntero sobre el vidrio: tamaño, fuerza y caída.' },
  { key: 'mirror-lab', tag: 'Vidrio', title: 'Reflejo', what: 'El brillo especular y el reflejo del borde del vidrio.' },
  { key: 'card-lab', tag: 'Componente', title: 'Card: tinte y líneas', what: 'El tinte, las líneas y el grosor del vidrio de una tarjeta.' },
  { key: 'tune', tag: 'Componente', title: 'Afinador de Card', what: 'Todas las perillas del vidrio de GlassCard en un solo tablero.' },
  { key: 'dialog-lab', tag: 'Componente', title: 'Dialog', what: 'El diálogo que se eleva desde su botón y la página que se hunde detrás.' },
  { key: 'menu-lab', tag: 'Componente', title: 'Menú', what: 'El menú que crece desde su botón: forma, tiempo y luz.' },
  { key: 'popover-lab', tag: 'Componente', title: 'Popover', what: 'El panel que se despliega desde su disparador.' },
  { key: 'popup-lab', tag: 'Componente', title: 'Popup', what: 'El movimiento compartido de todo lo que aparece desde un botón.' },
  { key: 'search-lab', tag: 'Componente', title: 'Búsqueda', what: 'La barra que se abre en vidrio y sus resultados.' },
  { key: 'select-lab', tag: 'Componente', title: 'Select', what: 'La luz que deja entrar un clic y el estirón del selector.' },
]

export const labByKey = (key: string) => LABS.find((l) => l.key === key)
