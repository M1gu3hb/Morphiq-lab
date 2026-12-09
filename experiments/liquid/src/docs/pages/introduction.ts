import type { PageBody } from '../catalog'

// Texto de Liquid Glass UI (src/docs/content.ts del repositorio original), traducido al español.
const page: PageBody = {
  "description": "Componentes de vidrio para React. Copia un archivo y obtienes exactamente lo que muestra la demo.",
  "blocks": [
    {
      "type": "p",
      "text": "Liquid Glass UI es un conjunto de componentes de React dibujados con WebGL2. Cada uno hace una sola cosa que ningún otro hace. No hay paquete de npm: copias los archivos a tu proyecto y son tuyos."
    },
    {
      "type": "index"
    },
    {
      "type": "h",
      "text": "Cómo funciona"
    },
    {
      "type": "list",
      "items": [
        "**Un solo motor.** Un contexto WebGL2 dibuja todas las superficies de vidrio de la página, en archivos de TypeScript puro, sin librería de gráficos; sólo Slider, Switch y Checkbox tienen un renderizador propio, un segundo contexto con el mismo WebGL2 puro. Cuando un componente necesita comportamiento (teclado, foco, formularios, ARIA), lo toma de UI SDK.",
        "**Tu DOM.** El vidrio es un canvas detrás de tus propios elementos, así que cualquier router, cualquier forma de dar estilos y tu propio marcado siguen funcionando.",
        "**Gratis en reposo.** El ciclo de renderizado sólo corre mientras se mueve un resorte y se detiene por completo cuando nada se mueve."
      ]
    },
    {
      "type": "h",
      "text": "Compatibilidad con navegadores"
    },
    {
      "type": "p",
      "text": "El vidrio necesita WebGL2, que ya tienen los navegadores actuales de escritorio y móviles. Sin él, o antes del primer cuadro, cada componente conserva su aspecto de CSS simple: nunca una caja vacía. Con movimiento reducido, los resortes se quedan quietos y el texto de Badge deja de fluir."
    },
    {
      "type": "h",
      "text": "La única regla"
    },
    {
      "type": "p",
      "text": "Copia los archivos tal cual. El aspecto vive en las constantes exactas del shader y en los valores de los resortes. Personaliza con props y nombres de clase, nunca editando el motor."
    }
  ]
}

export default page
