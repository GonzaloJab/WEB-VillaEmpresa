// Extrae el contenido (texto, enlaces e imágenes) de villaempresa.com a ./contenido
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const ORIGEN = 'https://villaempresa.com';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'contenido');
const DIR_RAW = path.join(RAIZ, 'raw');
const DIR_IMG = path.join(RAIZ, 'imagenes');
const DIR_MD = path.join(RAIZ, 'paginas');

const limpiar = (t) => t.replace(/\s+/g, ' ').trim();

async function descargar(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (migracion-contenido)' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

function absoluta(href) {
  try {
    return new URL(href, ORIGEN).href;
  } catch {
    return null;
  }
}

// Recorre un bloque en orden de documento y lo convierte a markdown sencillo.
function aMarkdown($, raiz, imagenes) {
  const lineas = [];
  const vistos = new Set();
  const emitir = (linea) => {
    if (linea && lineas[lineas.length - 1] !== linea) lineas.push(linea);
  };

  $(raiz)
    .find('h1,h2,h3,h4,h5,h6,p,li,img,iframe,a.elementor-button,input,textarea,select,button,.elementor-tab-title,.elementor-icon-list-text,.elementor-counter,.elementor-testimonial-content,span.elementor-heading-title,div.elementor-heading-title')
    .each((_, el) => {
      const $el = $(el);
      const tag = el.tagName.toLowerCase();

      if ($el.hasClass('elementor-tab-title')) {
        const t = limpiar($el.text());
        if (t) emitir(`### ${t}`);
        return;
      }

      if (tag === 'img') {
        const src = absoluta($el.attr('data-src') || $el.attr('src') || '');
        if (!src || src.startsWith('data:')) return;
        imagenes.add(src);
        emitir(`![${limpiar($el.attr('alt') || '')}](${src})`);
        return;
      }
      if (tag === 'iframe') {
        const src = $el.attr('data-src') || $el.attr('src');
        if (src) emitir(`[iframe](${src})`);
        return;
      }
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        const tipo = $el.attr('type') || tag;
        if (tipo === 'hidden') return;
        const id = $el.attr('id');
        const etiqueta =
          (id && $(raiz).find(`label[for="${id}"]`).first().text()) ||
          $el.attr('placeholder') ||
          $el.attr('aria-label') ||
          $el.attr('name') ||
          '';
        emitir(`- [campo ${tipo}] ${limpiar(etiqueta)}${$el.attr('required') !== undefined ? ' (obligatorio)' : ''}`);
        return;
      }
      if (tag === 'button') {
        const t = limpiar($el.text());
        if (t) emitir(`- [botón] ${t}`);
        return;
      }

      // Evita duplicar texto de nodos anidados ya emitidos (p dentro de li, etc.)
      if ($el.parents().toArray().some((p) => vistos.has(p))) return;

      const clon = $el.clone();
      clon.find('a').each((__, a) => {
        const $a = $(a);
        const href = absoluta($a.attr('href') || '');
        const t = limpiar($a.text());
        $a.replaceWith(href && t ? `[${t}](${href})` : t);
      });
      clon.find('br').replaceWith('\n');
      const texto = clon
        .text()
        .split('\n')
        .map(limpiar)
        .filter(Boolean)
        .join('  \n');
      if (!texto) return;
      vistos.add(el);

      if (/^h[1-6]$/.test(tag)) emitir(`${'#'.repeat(Number(tag[1]))} ${texto}`);
      else if (tag === 'li') emitir(`- ${texto}`);
      else if (tag === 'a') emitir(`[${limpiar($el.text())}](${absoluta($el.attr('href') || '')})`);
      else emitir(texto);
    });

  return lineas.join('\n\n');
}

async function main() {
  await Promise.all([DIR_RAW, DIR_IMG, DIR_MD].map((d) => mkdir(d, { recursive: true })));

  const paginas = await (
    await descargar(`${ORIGEN}/wp-json/wp/v2/pages?per_page=100&_fields=id,slug,link,title,parent,menu_order`)
  ).json();

  const imagenes = new Set();
  const indice = [];
  let cabecera = null;
  let pie = null;

  for (const pagina of paginas) {
    const html = await (await descargar(pagina.link)).text();
    await writeFile(path.join(DIR_RAW, `${pagina.slug}.html`), html, 'utf8');

    const $ = cheerio.load(html);
    $('script,style,noscript,svg').remove();

    const meta = {
      slug: pagina.slug,
      url: pagina.link,
      titulo: limpiar($('title').text()),
      descripcion: $('meta[name="description"]').attr('content') || '',
      h1: limpiar($('h1').first().text()),
    };

    if (!cabecera) {
      const $cab = $('header, [data-elementor-type="header"]').first();
      cabecera = {
        logo: absoluta($cab.find('img').first().attr('src') || ''),
        menu: $cab
          .find('nav a, .menu a')
          .toArray()
          .map((a) => ({ texto: limpiar($(a).text()), href: absoluta($(a).attr('href') || '') }))
          .filter((e, i, arr) => e.texto && arr.findIndex((o) => o.texto === e.texto && o.href === e.href) === i),
        markdown: aMarkdown($, $cab, imagenes),
      };
      const $pie = $('footer, [data-elementor-type="footer"]').first();
      pie = { markdown: aMarkdown($, $pie, imagenes) };
    }

    $('header, footer, [data-elementor-type="header"], [data-elementor-type="footer"]').remove();
    const $principal = $('main, [data-elementor-type="wp-page"], #content, .site-content, body').first();
    const cuerpo = aMarkdown($, $principal, imagenes);

    // Fondos de sección definidos en el CSS en línea de Elementor
    for (const m of html.matchAll(/url\((["']?)(https?:[^)"']+?\.(?:jpe?g|png|webp|svg|gif))\1\)/gi)) {
      if (m[2].includes('/wp-content/uploads/')) imagenes.add(m[2]);
    }

    const md = [
      `# ${meta.titulo}`,
      `- URL: ${meta.url}`,
      meta.descripcion ? `- Meta descripción: ${meta.descripcion}` : null,
      '',
      '---',
      '',
      cuerpo,
      '',
    ]
      .filter((l) => l !== null)
      .join('\n');
    await writeFile(path.join(DIR_MD, `${pagina.slug}.md`), md, 'utf8');
    indice.push({ ...meta, caracteres: cuerpo.length });
    console.log(`OK  ${pagina.slug}  (${cuerpo.length} caracteres)`);
  }

  const descargadas = [];
  for (const url of imagenes) {
    try {
      const nombre = decodeURIComponent(new URL(url).pathname.split('/').pop());
      const buf = Buffer.from(await (await descargar(url)).arrayBuffer());
      await writeFile(path.join(DIR_IMG, nombre), buf);
      descargadas.push({ url, archivo: `imagenes/${nombre}`, bytes: buf.length });
    } catch (e) {
      console.warn(`IMG fallida: ${url} -> ${e.message}`);
    }
  }

  await writeFile(
    path.join(RAIZ, 'sitio.json'),
    JSON.stringify({ origen: ORIGEN, cabecera, pie, paginas: indice, imagenes: descargadas }, null, 2),
    'utf8',
  );
  await writeFile(path.join(DIR_MD, '_cabecera.md'), `${cabecera.markdown}\n`, 'utf8');
  await writeFile(path.join(DIR_MD, '_pie.md'), `${pie.markdown}\n`, 'utf8');
  console.log(`\n${indice.length} páginas, ${descargadas.length} imágenes -> ${RAIZ}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
