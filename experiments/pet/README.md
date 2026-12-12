# Morfi · Experimento 003

Abre [Morfi](https://morphiqlab.vercel.app/pet) con el código de Morphiq Lab. Para instalarlo usa el menú de Morfi o «Añadir a pantalla de inicio» en Safari. El manifiesto y el service worker tienen alcance `/pet`. Al abrir la app se necesita conexión para validar el acceso. La caché contiene solo recursos estáticos.

Toca a Morfi, arrástralo y suéltalo con impulso. Toca varias veces para hacerle cosquillas. Toca el pasto para llamarlo o el balón para devolvérselo. En «Hablar» las respuestas se eligen en el teléfono, sin guardar ni enviar mensajes. Morfi se acomoda en el área visible sobre el teclado. Solo percibe eventos de su propia ventana.

## Android

Pulsa la flecha junto al sonido o selecciona «Descargar para Android» en el menú. En Android 11 o posterior, instala el APK y abre Morfi. Para que aparezca sobre otras aplicaciones, concede el permiso y pulsa «Iniciar Morfi flotante». Los avisos son opcionales. Mantén pulsado a Morfi para ocultarlo. El lago también se puede usar sin permisos y sin conexión en Android.

[Código y compilación de la app nativa](../../android/README.md)

## Animaciones

| Saludo y cosquillas | Programando | Merienda y siesta |
| --- | --- | --- |
| ![Morfi saluda](previews/saludo.gif) | ![Morfi saca y guarda la laptop](previews/codigo.gif) | ![Morfi come y descansa](previews/merienda.gif) |

[Ver el lanzamiento y los rebotes](previews/vuelo.gif)

El personaje se dibuja en un lienzo de 80 × 98 píxeles a partir de las [referencias de Morfi](https://github.com/M1gu3hb/Morfi-pet/tree/c61aab2/references). En `src/sprite.js`, `pose` define cada gesto a 18 cuadros por segundo y `draw` compone las capas. El bucle de `src/pages/pet.js` calcula por separado los desplazamientos y rebotes. Los GIF son muestras del navegador, quedan fuera del paquete de la PWA.

Desde la raíz, ejecuta `node scripts/test-pet.mjs` para comprobar el encuadre. Usa `LAB_ONLY=pet npm run dev` para revisar las animaciones en `/pet` con la configuración local del laboratorio.
