# Morfi para Android

Android 11 o posterior (API 30). La actividad principal comprueba el permiso de superposición y el canal de avisos al volver de Ajustes. En Android 13 o posterior, el botón de avisos solicita el permiso del sistema. Solo se necesita la superposición para iniciar el modo flotante.

`PetService` usa una ventana `TYPE_APPLICATION_OVERLAY` del tamaño de Morfi. Android conserva el foco de la aplicación que está debajo. Los márgenes del teclado determinan dónde se sienta Morfi. La ventana se oculta con una pulsación prolongada, desde la notificación o desde la aplicación. El servicio no se reinicia solo. Algunas pantallas protegidas de Android impiden las superposiciones.

`Sprite` dibuja el personaje en un Canvas nativo. El atlas se genera con el mismo dibujante que usa la web. El lago y el modo flotante comparten Motion y Sprite. El juego usa vistas Android y funciona sin Internet. El botón del lago detiene la superposición para que solo haya un Morfi.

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
4. Mantén pulsado a Morfi para ocultarlo. Vuelve a iniciarlo y comprueba que se detiene al revocar el permiso.
