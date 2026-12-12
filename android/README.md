# Morfi para Android

Android 11 o posterior (API 30). La actividad principal comprueba el permiso de superposición y el canal de avisos al volver de Ajustes. En Android 13 o posterior, el botón de avisos solicita el permiso del sistema. Solo se necesita la superposición para iniciar el modo flotante.

`PetService` usa una ventana `TYPE_APPLICATION_OVERLAY` del tamaño de Morfi. Android conserva el foco de la aplicación que está debajo. Los márgenes del teclado determinan dónde se sienta Morfi. Mantén a Morfi pulsado tres segundos para desplegar el menú desde su mano. Desde ahí puedes abrir Vuelo, cambiar el sensor o desactivar la mascota. También puedes ocultarla desde la notificación o desde la aplicación. El servicio no se reinicia solo. Algunas pantallas protegidas de Android impiden las superposiciones.

`Sprite` dibuja el personaje en un Canvas nativo. El atlas se genera con el mismo dibujante que usa la web. El lago y el modo flotante comparten Motion y Sprite. El juego usa vistas Android y funciona sin Internet. El botón del lago detiene la superposición para que solo haya un Morfi.

## Movimiento y vuelo

`Tilt` combina el giroscopio con gravedad o acelerómetro, según los sensores disponibles. Guarda la preferencia localmente y suelta los sensores al apagar la pantalla o pausar la mascota. No pide acceso a cámara, capturas ni accesibilidad.

`HandMenu` usa los parámetros de la variante Antes (kit) de Liquid, extraídos por `atlas.cjs`. Android aplica el desenfoque entre ventanas si el dispositivo lo permite. En el resto se usa la capa de vidrio translúcida. La PWA importa directamente el menú del kit y activa los sensores a petición del usuario.

`Flight` abre una tarea inmersiva que oculta la superposición hasta salir del juego. Cada toque da un impulso y cada par de cristales superado suma un punto. La partida se pausa al perder el primer plano. El récord se guarda en el dispositivo.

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
4. Mantén a Morfi pulsado 3 segundos y cambia el giroscopio. Reabre el menú, comprueba el estado y prueba ambas inclinaciones. Arrastrarlo debe cancelar el gesto largo.
5. Abre Vuelo desde otra aplicación, pausa, continúa y reintenta. Al salir debe volver una sola mascota. Desactívala desde el menú. Vuelve a iniciarla y comprueba que se detiene al revocar el permiso.

La prueba del motor de vuelo se ejecuta desde la raíz con JDK.

```sh
out=$(mktemp -d)
javac -d "$out" android/src/FlightRun.java android/tests/FlightRunTest.java
java -ea -cp "$out" mx.com.morphiq.morfi.FlightRunTest
```
