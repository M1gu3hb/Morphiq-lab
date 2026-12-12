# Morfi para Windows

Electron 45.7.0 para Windows 10 y 11 x64. El instalador por usuario crea una entrada en Inicio y en Aplicaciones instaladas. La primera ejecución muestra la activación. El tamaño, los récords y las preferencias se guardan en el perfil de Morfi.

- Arrastra y suelta a Morfi para lanzarlo. Mantén pulsado el botón izquierdo durante medio segundo para abrir Liquid Glass. Los botones de tamaño ajustan de 50 % a 200 % en pasos de 10 %.
- Usa el icono de la bandeja para ocultar o mostrar a Morfi. Con el botón derecho puedes elegir monitor, hablar, jugar con la pelota, comer, programar, dormir, cambiar las preferencias o salir.
- Vuelo acepta clic y espacio. En Laberinto sirven las flechas, WASD y arrastrar. P pausa o reanuda y Esc sale. Los juegos ocupan el monitor elegido. Fuera del juego, Morfi se queda en el área de trabajo.
- La refracción del escritorio es opcional y viene apagada. Al abrir el menú con esta opción se generan miniaturas locales de las pantallas. Sólo se entrega a la interfaz el recorte alrededor de la mano en el monitor seleccionado. El lienzo se descarta al cerrar. La ventana carga los recursos locales de app.asar y no requiere iniciar sesión ni conectarse a la red.

## Compilar en Linux

Se necesitan Node 24, ImageMagick con convert y NSIS 3.11 con destino amd64-unicode. Ejecuta desde la raíz del repositorio.

```sh
npm ci
cd desktop
npm ci
mkdir -p dist/win32
curl -fL https://github.com/electron/electron/releases/download/v45.7.0/electron-v45.7.0-win32-x64.zip -o dist/electron.zip
echo '911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82  dist/electron.zip' | sha256sum -c -
unzip -q dist/electron.zip -d dist/win32
npm run build
sha256sum dist/Morfi-Setup.exe
```

También puedes indicar una carpeta de Electron ya extraída mediante MORFI_RUNTIME. El instalador usa el renderizador de Chromium para Canvas y WebGL, sin el compilador opcional de shaders DX12. Incluye las licencias de Electron, Chromium y Liquid Glass. El proceso local no firma con Authenticode.

Para probar la interfaz ejecuta `npm run bundle` en desktop y abre `dist/app` con Electron 45.7.0. Para actualizar la descarga, verifica la instalación y desinstalación y copia `dist/Morfi-Setup.exe` a `../experiments/pet/assets/morfi.exe`. El laboratorio aplica el mismo control de acceso al EXE y al APK.
