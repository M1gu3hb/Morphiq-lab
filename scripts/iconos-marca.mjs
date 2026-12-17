// Saca los PNG de los íconos de Morphiq POS (se corre a mano, no en el build). Uso: node scripts/iconos-marca.mjs
//
// 1. Los de la app instalable (PWA), en experiments/morphiqpos/assets/iconos/:
//      icono-32.png          la pestaña (respaldo PNG de los SVG de la marca)
//      icono-180.png         la pantalla de inicio del iPhone (con fondo: iOS rellena de negro lo transparente)
//      icono-192.png         Android y el manifiesto
//      icono-512.png         Android y el manifiesto
//      icono-mascara-512.png Android con máscara (círculo, gota…): lo importante cabe en el 80 % del centro
//      insignia-96.png       la insignia de los avisos en Android (la barra de estado sólo toma la silueta: blanco
//                            sobre transparente)
//    Con site/brand/logo/ salen del logo; sin la carpeta, del ícono PROVISIONAL de abajo (la malla «Lima», una teja de
//    cristal lechoso y la M en Geist Light), para que la app se pueda instalar mientras llega el logo.
// 2. Los PNG de la marca, en site/brand/logo/ y sólo si existen sus SVG:
//      morphiq-icon-32.png   ← morphiq-icon-sin-fondo.svg  (la pestaña: sin fondo, como en la interfaz)
//      morphiq-icon-180.png  ← morphiq-icon.svg            (la pantalla de inicio del iPhone, con fondo)
//
// Los SVG se usan tal cual: el navegador los dibuja y se toma la foto. Pide Playwright con su Chromium (no es una
// dependencia del repo).
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = path.join(root, 'site/brand/logo');
const iconos = path.join(root, 'experiments/morphiqpos/assets/iconos');
const PAPEL = '#f6f7f1'; // el papel de la paleta «Lima» (tokens.ts), el mismo `background_color` del manifiesto

const svgDe = async (nombre) => (existsSync(path.join(carpeta, nombre)) ? readFile(path.join(carpeta, nombre), 'utf8') : null);
const conLogo = await svgDe('morphiq-icon.svg');
const sinFondo = await svgDe('morphiq-icon-sin-fondo.svg');

/** El ícono provisional (512 de lado, a sangre: sirve también con máscara). */
const PROVISIONAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>
  <filter id="malla" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="64"/></filter>
  <filter id="sombra" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dy="18" stdDeviation="22" flood-color="rgb(58 52 96)" flood-opacity=".22"/></filter>
  <linearGradient id="cristal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".66"/><stop offset="1" stop-color="#fff" stop-opacity=".36"/></linearGradient>
  <linearGradient id="borde" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></linearGradient>
</defs>
<rect width="512" height="512" fill="${PAPEL}"/>
<g filter="url(#malla)">
  <circle cx="96" cy="84" r="200" fill="#fbffec"/>
  <circle cx="440" cy="92" r="210" fill="#d4f55f"/>
  <circle cx="446" cy="444" r="220" fill="#c7b4ff"/>
  <circle cx="70" cy="450" r="210" fill="#ffd3ee"/>
  <circle cx="256" cy="276" r="120" fill="#eeffb8"/>
</g>
<rect x="116" y="116" width="280" height="280" rx="84" fill="url(#cristal)" filter="url(#sombra)"/>
<rect x="117.5" y="117.5" width="277" height="277" rx="82.5" fill="none" stroke="url(#borde)" stroke-width="3"/>
<text x="256" y="314" text-anchor="middle" font-family="Geist" font-weight="300" font-size="168" letter-spacing="-4" fill="#1a1f08">M</text>
</svg>`;

/** La insignia provisional: la M sola, en blanco y sin fondo. */
const INSIGNIA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><text x="48" y="74" text-anchor="middle" font-family="Geist" font-weight="500" font-size="84" letter-spacing="-2" fill="#fff">M</text></svg>`;

/** El logo sobre el papel, a la escala dada (para la versión con máscara: el logo dentro de la zona segura). */
const sobrePapel = (svg, escala) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${PAPEL}"/>
<image href="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" x="${256 - 256 * escala}" y="${256 - 256 * escala}" width="${512 * escala}" height="${512 * escala}"/></svg>`;

const PWA = conLogo
  ? [
      { a: 'icono-32.png', svg: sinFondo ?? conLogo, lado: 32, fondo: false },
      { a: 'icono-180.png', svg: conLogo, lado: 180 },
      { a: 'icono-192.png', svg: conLogo, lado: 192 },
      { a: 'icono-512.png', svg: conLogo, lado: 512 },
      { a: 'icono-mascara-512.png', svg: sobrePapel(sinFondo ?? conLogo, 0.62), lado: 512 },
      { a: 'insignia-96.png', svg: sinFondo ?? conLogo, lado: 96, fondo: false },
    ]
  : ['32', '180', '192', '512']
      .map((l) => ({ a: `icono-${l}.png`, svg: PROVISIONAL, lado: Number(l) }))
      .concat({ a: 'icono-mascara-512.png', svg: PROVISIONAL, lado: 512 }, { a: 'insignia-96.png', svg: INSIGNIA, lado: 96, fondo: false });

const MARCA = [
  { de: 'morphiq-icon-sin-fondo.svg', a: 'morphiq-icon-32.png', lado: 32, fondo: false },
  { de: 'morphiq-icon.svg', a: 'morphiq-icon-180.png', lado: 180 },
].filter((p) => existsSync(path.join(carpeta, p.de)));

// `require` y no `import`: así encuentra el Playwright instalado de forma global (NODE_PATH), sin sumarlo al repo.
const { chromium } = createRequire(import.meta.url)('playwright');
const geist = (await readFile(path.join(root, 'site/fonts/geist.woff2'))).toString('base64');
const navegador = await chromium.launch();

/** Dibuja un SVG del lado pedido y devuelve el PNG (sin fondo si `fondo` es falso). */
async function foto(svg, lado, fondo = true) {
  const pagina = await navegador.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
  try {
    // El SVG va en línea (no en <img>): así toma la fuente de la página para la M del provisional.
    await pagina.setContent(`<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${geist}) format("woff2");font-weight:100 900}
html,body{margin:0;background:transparent}svg{display:block;width:${lado}px;height:${lado}px}</style>${svg}`);
    await pagina.evaluate(() => document.fonts.ready);
    return await pagina.screenshot({ omitBackground: !fondo, type: 'png' });
  } finally {
    await pagina.close();
  }
}

try {
  await mkdir(iconos, { recursive: true });
  for (const p of PWA) {
    await writeFile(path.join(iconos, p.a), await foto(p.svg, p.lado, p.fondo !== false));
    console.log(`✓ iconos/${p.a} (${p.lado}×${p.lado})${conLogo ? '' : ' · provisional'}`);
  }
  for (const p of MARCA) {
    await writeFile(path.join(carpeta, p.a), await foto(await readFile(path.join(carpeta, p.de), 'utf8'), p.lado, p.fondo !== false));
    console.log(`✓ brand/logo/${p.a} (${p.lado}×${p.lado}) desde ${p.de}`);
  }
  if (!conLogo) console.log('Falta site/brand/logo/morphiq-icon.svg: los íconos de la app son los provisionales. Al subir la carpeta, vuelve a correrlo.');
} finally {
  await navegador.close();
}
