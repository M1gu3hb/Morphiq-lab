# Ronda 4 · Avance

Para retomar con el contexto limpio: lee esto, `NOTAS.md` (sección «Ronda 4») y `git log`.

Encargo: el experimento que se llamaba Aura es la interfaz final de Morphiq POS. Siete bloques, en orden.
Cada bloque cierra con `npm run build`, `npm run typecheck`, `npm test`, revisión en el navegador a 1440,
1024 y 390 px (claro, oscuro, normal y calma), notas y commits pequeños en `main`.

| Bloque | Qué | Estado |
| --- | --- | --- |
| 1 | Nombre y marca: carpeta, ruta, redirección, migración de preferencias, logo, favicon y ticket | hecho |
| 2 | Barras nativas, vidrio teñido y vidrio tardío | hecho |
| 3 | Tomar orden (comanda en menú líquido), Cobrar y Corte | pendiente |
| 4 | Sonido de Sound Lab | pendiente |
| 5 | Fondo que reacciona | pendiente |
| 6 | Pase final y recorrido de un turno | pendiente |
| 7 | `PLAN-APP.md` | pendiente |

## Bloque 1

- [x] `experiments/aura` → `experiments/morphiqpos` (`git mv`).
- [x] Ruta `/morphiqpos`; `/aura` redirige en `vercel.json` y `middleware.js`, con el candado.
- [x] Claves de `localStorage` con `aura` → nuevas, migradas solas.
- [x] «Aura» fuera de títulos, metadatos, `meta.json`, textos, archivos, componentes, comentarios y notas.
- [x] Logo: `LogoMorphiq` con las piezas de `site/brand/logo/`; favicon SVG y PNG 32/180.
- [x] Ticket con el logo de una tinta.
- [x] Marca en títulos de pantalla, recibo, corte impreso, folios `MP-` e inicio.

**Lo que falta de fuera.** `site/brand/logo/` no existe: ni en `main`, ni en otras ramas, ni en `MorphiqPOS`
ni en `morphiq-pos-apps`, ni en Drive, ni en producción (`/brand/logo/LEEME.txt` da 404). Sólo están los PNG y
WEBP viejos, que el encargo prohíbe. Lo que se hace mientras: todo el sistema del logo apunta a los nombres
de archivo de un solo mapa (`src/ui/logo.tsx`), con respaldo tipográfico mientras no estén. Al subir la
carpeta, el logo aparece solo; si los nombres son otros, se cambia ese mapa y nada más. Después, correr
`node scripts/iconos-marca.mjs` para los PNG del favicon.

Pendiente para el bloque 3: los resúmenes de Cobrar y Corte en `routes.ts` (hablan del deslizador y las
perillas).

## Bloque 2

- [x] Sin barra nativa en ninguna zona; velos de borde con `.a-desliza` y `.a-desliza-x`, medidos en `ui/desliza.ts`.
- [x] Causa del vidrio teñido: la pastilla «Ver comanda» invisible pero en pantalla (el motor sólo mira la
  intersección) se fundía con «Enviar a cocina» y la barra. Se estaciona fuera; las gotas de calentamiento, al
  borde.
- [x] Vidrio tardío: se monta con su pantalla y su anfitrión espera a `data-glass-ready` (`ui/vidrio-listo.ts`).
- [x] Pruebas cuadro por cuadro (vidrio invisible junto a uno visible; anfitrión visible sin dibujar) en todas
  las pantallas a 1440, 1024/768 y 390, claro y oscuro, normal y calma: limpias.
- [x] 20 platillos + 30 toques al mismo: sin barra y sin cambio de color de «Enviar a cocina» a 1440, 1024 y 390,
  claro y oscuro.
- [x] `assets/cover.webp` otra vez (dice Morphiq POS).
