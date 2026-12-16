// Saca los PNG del favicon de Morphiq POS desde los vectores de site/brand/logo/ (se corre a mano, no en el build):
//   morphiq-icon-32.png   ← morphiq-icon-sin-fondo.svg  (la pestaña: sin fondo, como en la interfaz)
//   morphiq-icon-180.png  ← morphiq-icon.svg            (la pantalla de inicio del iPhone: con fondo, porque iOS
//                                                        rellena de negro lo transparente)
// Los SVG se usan tal cual: el navegador los dibuja y se toma la foto. Pide Playwright con su Chromium (no es una
// dependencia del repo). Uso: node scripts/iconos-marca.mjs
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpeta = path.join(root, 'site/brand/logo');
const PIEZAS = [
  { de: 'morphiq-icon-sin-fondo.svg', a: 'morphiq-icon-32.png', lado: 32 },
  { de: 'morphiq-icon.svg', a: 'morphiq-icon-180.png', lado: 180 },
];

const faltan = PIEZAS.filter((p) => !existsSync(path.join(carpeta, p.de)));
if (faltan.length) {
  console.error(`Faltan en site/brand/logo/: ${faltan.map((p) => p.de).join(', ')}. Sube la carpeta del logo y vuelve a correrlo.`);
  process.exit(1);
}

// `require` y no `import`: así encuentra el Playwright instalado de forma global (NODE_PATH), sin sumarlo al repo.
const { chromium } = createRequire(import.meta.url)('playwright');
const navegador = await chromium.launch();
try {
  for (const p of PIEZAS) {
    const svg = await readFile(path.join(carpeta, p.de), 'utf8');
    const pagina = await navegador.newPage({ viewport: { width: p.lado, height: p.lado }, deviceScaleFactor: 1 });
    const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
    await pagina.setContent(`<style>html,body{margin:0;background:transparent}img{display:block;width:${p.lado}px;height:${p.lado}px;object-fit:contain}</style><img src="${src}">`);
    await pagina.waitForFunction(() => document.querySelector('img')?.complete);
    await writeFile(path.join(carpeta, p.a), await pagina.screenshot({ omitBackground: true, type: 'png' }));
    await pagina.close();
    console.log(`✓ ${p.a} (${p.lado}×${p.lado}) desde ${p.de}`);
  }
} finally {
  await navegador.close();
}
