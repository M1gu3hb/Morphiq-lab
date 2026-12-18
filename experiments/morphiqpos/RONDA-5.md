# Morphiq POS · Ronda 5 · avance

De «demo pulido» a «el POS completo»: entrada con PIN y roles, barra lateral, cocina con ida y vuelta,
los flujos que faltaban, ayuda dentro del producto, sonido nuevo y la APK. **Sin backend**: todo sigue
siendo datos de ejemplo en memoria o en `localStorage`; lo que dependería de un servidor se simula con
tiempos realistas.

Si arrancas con el contexto limpio: lee este archivo, `NOTAS.md` (sección 11, «Ronda 5») y `git log`.
La auditoría que ordena el bloque 5 está en `AUDITORIA-UX.md`.

## Bloques

| # | Bloque | Estado |
|---|--------|--------|
| 1 | Investigación (@rondesignlab) y auditoría UX | **hecho** |
| 2 | Entrada con PIN, roles y revelación del gradiente | **hecho** |
| 3 | Barra lateral (la misma navegación, dos formas) | **hecho** |
| 4 | Enviar a cocina con ida y vuelta | **hecho** |
| 5 | UX de todo el flujo y lo que falta (según la auditoría) + ayuda | pendiente |
| 6 | Sonido nuevo (bibliotecas con licencia, dos familias) | pendiente |
| 7 | APK Android (`morphiq-pos-apps`, cliente `morphiqpos`) | pendiente |
| 8 | Pasada final (slop, guías web, accesibilidad, turno completo por rol) | pendiente |

## Bloque 1 · hecho

- [x] Leídos los documentos y el código de base (lista en el encargo).
- [x] Confirmados en el código los ocho puntos de partida (tabla en `AUDITORIA-UX.md` §1).
- [x] @rondesignlab: 14 shots recientes vistos en su archivo original; qué se toma de cada uno en
      `NOTAS.md` §11.1.
- [x] Recorrido del POS como mesero, cocina, caja y dueña a 390, 1024 y 1440 px.
- [x] `AUDITORIA-UX.md`: hallazgos por pantalla y persona, lo que falta, prioridades.

## Bloque 2 · hecho

- [x] Personas y roles de ejemplo (`src/data/personal.ts`) y permisos por ruta (`src/site/routes.ts`).
- [x] Quién entró (`src/site/persona.ts`): fases `cerrada · entrando · dentro · saliendo`, en
      `sessionStorage`; `data-puerta` en `<html>`.
- [x] Pantalla del PIN (`src/site/entrada.tsx`, `src/styles/partes/entrada.css`): teclado de la familia
      de Cobrar, cuentas que se llenan, PIN equivocado con material y movimiento, fichas de prueba.
- [x] Revelación: velo del sombreador (`velo()` en `fondo/malla.ts`) con tres variantes (iris, domo,
      cortina) y fundido en calma; logo, saludo, placa y gota se vuelven cabecera, ficha, tarjeta y
      marca de la navegación. Al salir, la misma coreografía al revés.
- [x] Guardia de roles: una URL ajena lleva a la pantalla del rol; la navegación sólo muestra lo suyo.
- [x] Panel → «Entrada»: variante de revelación y «Repetir la entrada».
- [x] Dónde más se aplicó: Mesas («Quién atiende» ya viene puesto) y Corte (lo cierra quien entró).
- [x] Comprobado a 1440, 1024 y 390 px, claro y oscuro, normal y calma; build, typecheck y pruebas.

## Bloque 3 · hecho

- [x] Una sola navegación en dos formas (`src/site/navegacion.tsx`): cápsula abajo y barra de lado, el
      mismo vidrio del kit. `src/site/nav.ts` decide la forma (automática por ancho y orientación, o
      fija desde el panel) y si va con nombres o plegada.
- [x] Barra de lado: logo, sucursal y botón de plegar; paradas por grupo y por rol; al pie, la persona
      con su salida, el tema y el engrane (`src/site/herramientas.tsx`). La lente líquida viaja en
      vertical.
- [x] Lo pendiente con cifra en un pozo del material: mesas que llaman y comandas en curso.
- [x] Cambio de forma y plegado como transición de vista: vidrio, marca y paradas viajan
      (`src/styles/partes/nav.css`).
- [x] Revisado lo que dependía de la cápsula: entrada con PIN, comanda de Orden, Corte, avisos, tarjeta
      despegada, panel.
- [x] Panel → «Navegación»: Dónde va (Automática · Abajo · Lateral) y Barra lateral (Automática · Con
      nombres · Sólo íconos).
- [x] Íconos de «Día» y «Vitrina» distintos; «Piezas» → «Vitrina»; «Dashboard del día» → «El día».
- [x] Comprobado a 1440, 1280, 1024, 820 y 390 px, claro y oscuro, normal y calma; build, typecheck y
      pruebas. Notas y referencias en `NOTAS.md` §11.3.
- [x] Para el bloque 4: la cuenta de la parada Cocina pasó a «comandas nuevas, sin empezar». El aviso
      de «lista para servir» nace arriba al centro (la parada cambia de sitio con la forma de la
      navegación); la cifra de Mesas cambia a la vez.

## Bloque 4 · hecho

- [x] La familia de estados (`src/site/idavuelta.ts`): enviando · recibido · en curso · listo · fallo,
      y «reintentar» manda el mismo trabajo. Cómo se dibuja: `src/ui/idavuelta.tsx` (recorrido, sello,
      línea de estado) y `src/styles/partes/idavuelta.css`.
- [x] Tomar orden: la comanda va por rondas, cada una con su recorrido; el botón de enviar se
      transforma; fallo con «Reintentar» sin duplicar (`src/routes/orden.tsx`, `src/ui/vuelta-cocina.tsx`).
- [x] Cocina: «Nueva · sin empezar» y «Empezar»; lo que se toca mueve el estado del mesero.
- [x] Mesas: sello en la mesa, «En cocina» en su detalle, «Servida» sobre la ronda lista, resumen.
- [x] Navegación: Cocina cuenta las nuevas; Mesas suma lo listo para servir y lo que no llegó.
- [x] «Lista para servir» como momento (sonido, vibración, fondo) y aviso si no se está viendo
      (`src/site/cocina-avisa.ts`).
- [x] El otro lado simulado, con dos ritmos (`src/site/cocina-simulada.ts`).
- [x] Sin conexión: aviso fijo y cola de comandas (`src/ui/sin-red.tsx`).
- [x] El patrón en lo demás: terminal de tarjeta (`src/site/terminal.ts`), recibo por correo y ticket
      por WhatsApp (`src/ui/boton-envio.tsx`), resumen del corte, pie de la impresora.
- [x] Panel → «Cocina, terminal y red»; vitrina → «Ida y vuelta».
- [x] Comprobado a 1440, 1024 y 390 px, claro y oscuro, normal y calma; build, typecheck y pruebas.
      Notas en `NOTAS.md` §11.4.
- [ ] Para el bloque 6: los momentos `llego`, `listaServir` y `empezar` usan recetas de Sound Lab sin
      escuchar; darles sonido de las familias nuevas.
- [ ] Para el bloque 5: autorizar con el PIN de la dueña (`autoriza(pin)` en `src/data/personal.ts`)
      descuentos, cortesías y cancelaciones.

## Decisiones que valen para toda la ronda

- **Personas de ejemplo** (`src/data/personal.ts`): Maydana Herrera, dueña, PIN `1111` → Día ·
  Miguel Solís, caja, `2222` → Cobrar · Itzel Ramírez, mesera, `3333` → Mesas · Tomás Aguilar,
  cocina, `4444` → Cocina. El PIN identifica a la persona (cuatro toques, como en un POS de piso);
  no se elige primero «quién soy».
- **El PIN es interfaz, no seguridad.** `middleware.js` no se toca. La persona activa vive en
  `sessionStorage` (una pestaña = un turno abierto; al abrir la app de nuevo se pide el PIN).
- **Permisos por rol** en `src/site/routes.ts` (`roles` de cada ruta): la navegación sólo muestra lo
  que el rol usa; entrar por URL a una pantalla ajena lleva a la pantalla de ese rol.
- **Ida y vuelta**: una sola familia de estados (`src/site/idavuelta.ts`) para todo lo que depende de
  otro lado: cocina, impresora, terminal de tarjeta, envíos y la red. Lo nuevo que dependa de otro lado
  (bloque 5: autorizaciones, reservas) usa `useIdaVuelta` y `EstadoVuelta`, no un aviso suelto.
- **Sonido**: los archivos de biblioteca viven en `assets/sonidos/<familia>/` (mismo origen: los
  cubre la CSP y el service worker). El gestor decide igual que antes; sólo cambia quién suena.

## Para retomar

Estado al cerrar cada bloque: se actualiza la tabla de arriba y se agrega su lista. Lo que quede a
medias se anota aquí con el archivo y el paso exacto.
