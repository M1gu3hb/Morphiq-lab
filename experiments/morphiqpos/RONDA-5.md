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
| 3 | Barra lateral (la misma navegación, dos formas) | pendiente |
| 4 | Enviar a cocina con ida y vuelta | pendiente |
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

## Decisiones que valen para toda la ronda

- **Personas de ejemplo** (`src/data/personal.ts`): Sofía Herrera, dueña, PIN `1111` → Día ·
  Brenda Solís, caja, `2222` → Cobrar · Itzel Ramírez, mesera, `3333` → Mesas · Tomás Aguilar,
  cocina, `4444` → Cocina. El PIN identifica a la persona (cuatro toques, como en un POS de piso);
  no se elige primero «quién soy».
- **El PIN es interfaz, no seguridad.** `middleware.js` no se toca. La persona activa vive en
  `sessionStorage` (una pestaña = un turno abierto; al abrir la app de nuevo se pide el PIN).
- **Permisos por rol** en `src/site/routes.ts` (`roles` de cada ruta): la navegación sólo muestra lo
  que el rol usa; entrar por URL a una pantalla ajena lleva a la pantalla de ese rol.
- **Ida y vuelta**: una sola familia de estados (`src/site/idavuelta.ts`) para todo lo que depende de
  otro lado: cocina, impresora, terminal de tarjeta. Mismo vocabulario visual que la impresora de la
  ronda 4.
- **Sonido**: los archivos de biblioteca viven en `assets/sonidos/<familia>/` (mismo origen: los
  cubre la CSP y el service worker). El gestor decide igual que antes; sólo cambia quién suena.

## Para retomar

Estado al cerrar cada bloque: se actualiza la tabla de arriba y se agrega su lista. Lo que quede a
medias se anota aquí con el archivo y el paso exacto.
