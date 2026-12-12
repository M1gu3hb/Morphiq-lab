# Morfi para Android

Android 11 o posterior (API 30). La actividad principal comprueba el permiso de superposición y el canal de avisos al volver de Ajustes. En Android 13 o posterior, el botón de avisos solicita el permiso del sistema. Solo se necesita la superposición para iniciar el modo flotante.

`PetService` usa una ventana `TYPE_APPLICATION_OVERLAY` del tamaño de Morfi. Android conserva el foco de la aplicación que está debajo. Los márgenes del teclado determinan dónde se sienta Morfi. Mantén pulsado a Morfi para desplegar el menú desde su mano. Desde ahí puedes abrir Vuelo o Laberinto, cambiar el sensor o desactivar la mascota. También puedes ocultarla desde la notificación o desde la aplicación. El servicio no se reinicia solo. Algunas pantallas protegidas de Android impiden las superposiciones.

`Sprite` dibuja el personaje en un Canvas nativo. El atlas se genera con el mismo dibujante que usa la web. El lago y el modo flotante comparten Motion y Sprite. El juego usa vistas Android y funciona sin Internet. El botón del lago detiene la superposición para que solo haya un Morfi.

## Movimiento y juegos

La duración del gesto respeta `ViewConfiguration.getLongPressTimeout()` en Android. La PWA usa 500 ms. El arrastre cancela la apertura. `Balance` descarta los datos de cada sensor tras 550 ms sin muestras, reinicia las referencias al girar la pantalla y deja de dirigir los pasos tras arrastrar a Morfi hasta que vuelvas a centrar el teléfono. El interruptor guarda la preferencia del compañero.

`PetService` muestra `Arcade` sobre la aplicación actual. Mientras juegas, la ventana recibe los toques del área de juego. El botón × devuelve el control a la otra aplicación y restaura la mascota. El lago, la vista interna de Android y la PWA conservan el fondo de cielo. El récord de cada juego se guarda por separado.

En Vuelo, cada toque da un impulso y cada par de torres superado suma un punto. En Laberinto, sostén el teléfono en una posición cómoda y pulsa para calibrar ambos ejes. La partida usa el sensor temporalmente incluso si desactivaste el movimiento de la mascota. Pausa y continúa para recalibrar. También puedes arrastrar el dedo como una palanca. Los diamantes dorados suman dos puntos, el escudo verde permite cruzar paredes y el hielo azul frena el descenso. Evita quedar atrapado contra el borde inferior.

## Cristal y privacidad

La PWA importa el menú y el interruptor de Antes (kit) de Liquid. Android usa un dibujo nativo con los parámetros de apertura de `atlas.cjs`, una lente elástica y una malla que deforma el fondo al abrirse. Dentro de Morfi el fondo se obtiene de la propia vista.

Sobre otras apps, el modo normal usa transparencia y, cuando el sistema lo permite, desenfoque. La opción «Refracción sobre apps» inicia Morfi flotante y solicita permiso de Android para compartir la pantalla. Al abrir el menú, `Backdrop` conecta una superficie temporal a `MediaProjection`, obtiene un fotograma, copia solo el rectángulo del menú y desconecta la superficie. La muestra se descarta al cerrar el menú. No hay escritura de imágenes a disco, audio ni transmisión por red. La imagen refractada corresponde al instante de apertura. El contenido protegido puede quedar en negro. Si la muestra no llega a tiempo se conserva la transparencia.

Para finalizar la sesión elige «Dejar de compartir pantalla», detén la mascota o apaga la pantalla. También puedes revocar el acceso desde Android. El modo flotante básico y los dos juegos funcionan sin compartir pantalla.

## Compilar

Se necesita JDK 21, Android SDK Platform 36, Build Tools 36.0.0, Node, Playwright con Chromium y zip. Desde la raíz del repositorio, instala las dependencias del laboratorio y configura `JAVA_HOME`, `ANDROID_HOME` y, si usas Chromium externo, `CHROMIUM`. El compilador admite rutas personalizadas en `BUILD_TOOLS` y `ANDROID_JAR`. El módulo Node `playwright` debe ser accesible desde el script de compilación.

El directorio privado `MORFI_KEYS` (por defecto `~/.local/share/morfi-signing`) contiene `morfi.p12` y `pass`. Para actualizar una instalación se debe conservar la misma clave y aumentar `versionCode`. Guarda una copia segura de estos archivos fuera del repositorio.

```sh
android/build.sh
adb install -r experiments/pet/assets/morfi.apk
```

El script genera el atlas, empaqueta el lago, compila las clases con javac y D8 y verifica la firma con apksigner. La web distribuye el APK firmado desde la ruta privada `/pet/assets/morfi.apk`. El build de Vercel solo copia el paquete ya compilado.

## Prueba manual

1. Abre Morfi sin acceso a superposiciones y comprueba que el lago funciona.
2. Activa «Mostrar sobre otras apps», vuelve y verifica el nuevo estado. Prueba también desactivar los avisos.
3. Inicia el modo flotante. En otra app toca, arrastra y lanza a Morfi. Abre el teclado y comprueba que escribe en su laptop y respeta el área del teclado.
4. Mantén pulsado a Morfi y cambia el giroscopio. Reabre el menú, comprueba el estado y prueba ambas inclinaciones. Arrastrarlo debe cancelar el gesto largo.
5. Abre Vuelo desde otra aplicación, pausa, continúa y reintenta. Al salir debe volver una sola mascota. Desactívala desde el menú. Vuelve a iniciarla y comprueba que se detiene al revocar el permiso.

6. Abre Laberinto con el teclado visible. Comprueba los controles, el arrastre, la calibración, los dos ejes, la pausa y los poderes. Sal y vuelve a iniciar el modo flotante.
7. Comprueba el menú sin permiso de captura. Prueba la refracción opcional en un teléfono de prueba sin datos sensibles. Apaga la pantalla y confirma que se termina la sesión.

Las pruebas de los sensores y los dos juegos se ejecutan desde la raíz con JDK.

```sh
out=$(mktemp -d)
javac -d "$out" android/src/{Balance,Run,FlightRun,MazeRun}.java android/tests/*.java
java -ea -cp "$out" mx.com.morphiq.morfi.FlightRunTest
java -ea -cp "$out" mx.com.morphiq.morfi.MazeTest
```
