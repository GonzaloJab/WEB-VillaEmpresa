// Genera el sitio estático en ./sitio a partir de ./src y del contenido extraído en ./contenido
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import { transform } from 'esbuild';
import sharp from 'sharp';
import { sitio } from '../src/sitio.mjs';
import { documento, esc } from '../src/plantilla.mjs';
import { construirPaginas, paginaNoEncontrada } from '../src/paginas.mjs';
import { prepararLogo } from './preparar-logo.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, 'sitio');
const RAW = path.join(RAIZ, 'contenido', 'raw');

const PERMITIDAS = new Set(['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);
const EQUIVALENTES = { b: 'strong', i: 'em', h1: 'h2', h5: 'h4', h6: 'h4' };
const BLOQUES = new Set(['h2', 'h3', 'h4', 'p', 'li']);

// Deja solo marcado semántico y convierte los enlaces del sitio antiguo en rutas internas.
function sanear($, nodos) {
  return nodos
    .toArray()
    .map((nodo) => {
      if (nodo.type === 'text') return esc(nodo.data);
      if (nodo.type !== 'tag') return '';
      const etiqueta = EQUIVALENTES[nodo.name] || nodo.name;
      const interior = sanear($, $(nodo).contents());
      if (!PERMITIDAS.has(etiqueta)) return interior;
      if (etiqueta === 'br') return '<br>';
      if (BLOQUES.has(etiqueta) && !interior.replace(/<[^>]+>|&nbsp;|\u00a0|\s/g, '')) return '';
      if (etiqueta === 'a') {
        const href = ($(nodo).attr('href') || '').replace(/^https?:\/\/(www\.)?villaempresa\.com/i, '') || '/';
        if (!interior.trim()) return '';
        const externo = /^https?:/i.test(href);
        return `<a href="${esc(href)}"${externo ? ' target="_blank" rel="noopener"' : ''}>${interior}</a>`;
      }
      return `<${etiqueta}>${interior.trim()}</${etiqueta}>`;
    })
    .join('');
}

async function cargar(slug) {
  return cheerio.load(await readFile(path.join(RAW, `${slug}.html`), 'utf8'));
}

async function extraerLegal(slug, ruta) {
  const $ = await cargar(slug);
  const titulo = $('title').text().split('–')[0].trim();
  const $contenido = $('.jupiterx-post-content').first();
  if (!$contenido.length) throw new Error(`No se encontró el contenido de ${slug}`);
  // El primer encabezado suele repetir el título de la página
  const $primero = $contenido.children('h1,h2,h3').first();
  if ($primero.text().trim().toLowerCase() === titulo.toLowerCase()) $primero.remove();
  return { ruta, titulo, html: sanear($, $contenido.contents()).replace(/\n{3,}/g, '\n\n') };
}

async function extraerSeguros() {
  const $ = await cargar('correduria-de-seguros');
  const seguros = $('.elementor-accordion-item')
    .toArray()
    .map((item) => ({
      titulo: $(item).find('.elementor-tab-title').text().replace(/\s+/g, ' ').trim(),
      html: sanear($, $(item).find('.elementor-tab-content').contents()),
    }));
  if (!seguros.length) throw new Error('No se encontraron los seguros de la correduría');
  return seguros;
}

// Cambia el arranque «/» de las rutas del sitio por el prefijo indicado.
function reubicar(html, prefijo) {
  return html
    .replace(/\b(href|src)="\/(?!\/)([^"]*)"/g, (_, atributo, resto) => `${atributo}="${prefijo + resto || './'}"`)
    .replace(/\bsrcset="([^"]*)"/g, (_, valor) => `srcset="${valor.replace(/(^|,\s*)\/(?!\/)/g, (__, sep) => sep + (prefijo || './'))}"`);
}

// Convierte las rutas absolutas del sitio en relativas para que funcione en cualquier carpeta.
const relativizar = (html, ruta) => reubicar(html, '../'.repeat(ruta.split('/').filter(Boolean).length));

// Copia WebP de cada JPG: pesa mucho menos y la plantilla la ofrece con <picture>.
async function generarWebp(carpeta) {
  const fotos = (await readdir(carpeta)).filter((archivo) => /\.jpe?g$/i.test(archivo));
  await Promise.all(
    fotos.map((archivo) =>
      sharp(path.join(carpeta, archivo))
        .webp({ quality: 75, effort: 6 })
        .toFile(path.join(carpeta, archivo.replace(/\.jpe?g$/i, '.webp'))),
    ),
  );
}

async function minificar(archivo, loader) {
  const { code } = await transform(await readFile(archivo, 'utf8'), { loader, minify: true });
  await writeFile(archivo, code, 'utf8');
}

async function main() {
  const [legales, seguros] = await Promise.all([
    Promise.all([
      extraerLegal('aviso-legal', '/aviso-legal/'),
      extraerLegal('privacidad', '/privacidad/'),
      extraerLegal('cookies', '/cookies/'),
    ]),
    extraerSeguros(),
  ]);

  // Los logos y el icono de src/recursos/img se regeneran desde los originales de contenido/imagenes.
  try {
    await prepararLogo();
    console.log('OK  logos y favicon');
  } catch (e) {
    console.warn(`AVISO: no se han podido regenerar los logos (${e.message}). Se usan los que ya había.`);
  }

  await rm(SALIDA, { recursive: true, force: true });
  await mkdir(SALIDA, { recursive: true });
  await cp(path.join(RAIZ, 'src', 'recursos'), path.join(SALIDA, 'recursos'), { recursive: true });
  await Promise.all([
    generarWebp(path.join(SALIDA, 'recursos', 'img')),
    minificar(path.join(SALIDA, 'recursos', 'css', 'estilos.css'), 'css'),
    minificar(path.join(SALIDA, 'recursos', 'js', 'app.js'), 'js'),
  ]);

  const paginas = construirPaginas({ legales, seguros });
  for (const pagina of paginas) {
    const destino = path.join(SALIDA, ...pagina.ruta.split('/').filter(Boolean), 'index.html');
    await mkdir(path.dirname(destino), { recursive: true });
    await writeFile(destino, relativizar(documento(pagina), pagina.ruta), 'utf8');
    console.log(`OK  ${pagina.ruta}`);
  }

  // La página 404 puede servirse desde cualquier profundidad: conserva rutas absolutas,
  // con la carpeta de publicación por delante si el sitio no está en la raíz del dominio.
  await writeFile(
    path.join(SALIDA, '404.html'),
    reubicar(
      documento({
        ruta: '/404.html',
        titulo: `Página no encontrada – ${sitio.nombre}`,
        descripcion: 'Página no encontrada.',
        cuerpo: paginaNoEncontrada(),
        indexar: false,
      }),
      `${sitio.base}/`,
    ),
    'utf8',
  );

  const hoy = new Date().toISOString().slice(0, 10);
  await writeFile(
    path.join(SALIDA, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas
      .map((p) => `  <url><loc>${sitio.url}${p.ruta}</loc><lastmod>${hoy}</lastmod></url>`)
      .join('\n')}\n</urlset>\n`,
    'utf8',
  );
  await writeFile(path.join(SALIDA, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${sitio.url}/sitemap.xml\n`, 'utf8');

  console.log(`\n${paginas.length} páginas + 404 -> ${SALIDA}\nDirección pública: ${sitio.url}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
