import { sitio, navegacion, servicios, legales } from './sitio.mjs';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ICONOS = {
  esquina: '<path d="M5 5v6a4 4 0 0 0 4 4h10"/><path d="m15 11 4 4-4 4"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  telefono:
    '<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5a2 2 0 0 1 2-2z"/>',
  ubicacion: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  edificio: '<path d="M4 21V5l8-2v18M12 9l8 2v10M2 21h20M7.5 9v.01M7.5 13v.01M7.5 17v.01M16 14v.01M16 17.5v.01"/>',
  escudo:
    '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>',
  documento: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  balanza:
    '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7 2.5 13a2.7 2.7 0 0 0 5 0L5 7zM19 7l-2.5 6a2.7 2.7 0 0 0 5 0L19 7z"/>',
};

export const icono = (nombre, clase = '') =>
  `<svg class="icono${clase ? ` ${clase}` : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONOS[nombre]}</svg>`;

export const boton = (texto, href, variante = '', nombreIcono = 'esquina') =>
  `<a class="boton${variante ? ` ${variante}` : ''}" href="${href}">${icono(nombreIcono)}<span>${texto}</span></a>`;

// Fotografía de bienvenida. La construcción genera una copia WebP de cada JPG, mucho más ligera;
// el JPG queda para los navegadores que no la admiten.
const variantesFoto = (ext) => [1024, 2048].map((ancho) => `/recursos/img/bienvenida-${ancho}.${ext} ${ancho}w`).join(', ');
export const foto = ({ alt = '', tamanos = '100vw', clase = '', diferida = true } = {}) =>
  `<picture><source type="image/webp" srcset="${variantesFoto('webp')}" sizes="${tamanos}"><img${clase ? ` class="${clase}"` : ''} src="/recursos/img/bienvenida-1024.jpg" srcset="${variantesFoto('jpg')}" sizes="${tamanos}" width="2048" height="949" alt="${alt}"${diferida ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>`;

export const portada = ({ etiqueta, titulo, entrada = '', centrada = false, accion = '' }) => `
<section class="portada${centrada ? ' portada--centrada' : ''}">
  <div class="contenedor">
    ${etiqueta ? `<p class="etiqueta revelar">${etiqueta}</p>` : ''}
    <h1 class="revelar">${titulo}</h1>
    ${entrada ? `<p class="portada__entrada revelar">${entrada}</p>` : ''}
    ${accion ? `<div class="portada__accion revelar">${accion}</div>` : ''}
  </div>
</section>`;

export const tarjetasServicios = (nivel = 'h3') => `
<ul class="servicios">
  ${servicios
    .map(
      (s, i) => `<li class="servicio servicio--${i + 1} revelar">
    ${s.imagen ? `<img class="servicio__imagen" src="${s.imagen}" alt="" loading="lazy">` : icono(s.icono, 'servicio__marca')}
    <span class="etiqueta etiqueta--oscura servicio__num" aria-hidden="true">0${i + 1}</span>
    <div class="servicio__pie">
      <div>
        <${nivel} class="servicio__titulo"><a href="${s.ruta}">${s.nombre}</a></${nivel}>
        <p>${s.resumen}</p>
      </div>
      <span class="servicio__flecha" aria-hidden="true">${icono('flecha')}</span>
    </div>
  </li>`,
    )
    .join('\n  ')}
</ul>`;

export const cifras = (lista) => `
<ul class="cifras">
  ${lista.map((c) => `<li class="cifra revelar"><strong>${c.valor}</strong><span>${c.texto}</span></li>`).join('\n  ')}
</ul>`;

function menu(ruta) {
  const actual = (r) => (r === ruta ? ' aria-current="page"' : '');
  return navegacion
    .map((item) => {
      if (!item.hijos) return `<li><a href="${item.ruta}"${actual(item.ruta)}>${item.texto}</a></li>`;
      const dentro = ruta.startsWith(item.ruta) && item.ruta !== ruta;
      return `<li class="menu__con-sub" data-submenu>
          <a href="${item.ruta}"${actual(item.ruta)}${dentro ? ' class="es-seccion"' : ''}>${item.texto}</a>
          <button type="button" class="menu__sub-boton" aria-expanded="false" aria-label="Mostrar ${item.texto.toLowerCase()}">${icono('abajo')}</button>
          <ul class="submenu">
            ${item.hijos.map((h) => `<li><a href="${h.ruta}"${actual(h.ruta)}>${h.texto}</a></li>`).join('\n            ')}
          </ul>
        </li>`;
    })
    .join('\n        ');
}

const enlacePie = (ruta, e) => `<li><a href="${e.ruta}"${e.ruta === ruta ? ' aria-current="page"' : ''}>${e.texto}</a></li>`;

const NOMBRES = new Map(
  [...navegacion, ...servicios.map((s) => ({ ruta: s.ruta, texto: s.nombre })), ...legales].map((e) => [e.ruta, e.texto]),
);

// Migas de pan para los buscadores (Inicio > Servicios > Correduría de Seguros).
function migas(ruta) {
  const partes = ruta.split('/').filter(Boolean);
  const rutas = ['/', ...partes.map((_, i) => `/${partes.slice(0, i + 1).join('/')}/`)];
  if (rutas.length < 2 || rutas.some((r) => !NOMBRES.has(r))) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: rutas.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: NOMBRES.get(r), item: `${sitio.url}${r}` })),
  };
}

export function documento({ ruta, titulo, descripcion, cuerpo, jsonLd, indexar = true, cabeceraClara = true }) {
  const canonica = `${sitio.url}${ruta}`;
  const d = sitio.direccion;
  const datos = [jsonLd, indexar && migas(ruta)]
    .filter(Boolean)
    .map((dato) => `\n  <script type="application/ld+json">${JSON.stringify(dato)}</script>`)
    .join('');
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descripcion)}">
  ${indexar ? `<link rel="canonical" href="${canonica}">` : '<meta name="robots" content="noindex">'}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_ES">
  <meta property="og:site_name" content="${sitio.nombre}">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descripcion)}">
  <meta property="og:url" content="${canonica}">
  <meta property="og:image" content="${sitio.url}/recursos/img/bienvenida-2048.jpg">
  <meta property="og:image:width" content="2048">
  <meta property="og:image:height" content="949">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#211e1c">
  <link rel="icon" href="/recursos/img/favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="/recursos/img/apple-touch-icon.png">
  <link rel="preload" href="/recursos/fuentes/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/recursos/fuentes/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/recursos/css/estilos.css">
  <script>document.documentElement.classList.add('js')</script>
  <script src="/recursos/js/app.js" defer></script>${datos}
</head>
<body>
  <a class="saltar" href="#contenido">Saltar al contenido</a>
  <header class="cabecera${cabeceraClara ? ' cabecera--clara' : ''}" data-cabecera>
    <div class="contenedor cabecera__fila">
      <a class="cabecera__logo" href="/" aria-label="${sitio.nombre}, inicio">
        <img class="logo-sobre-oscuro" src="/recursos/img/logo-blanco.svg" alt="${sitio.nombre}" width="716" height="290">
        <img class="logo-sobre-claro" src="/recursos/img/logo.svg" alt="" width="716" height="290">
      </a>
      <button class="cabecera__menu-boton" type="button" aria-controls="menu" aria-expanded="false" data-menu-boton>
        <span class="visualmente-oculto">Menú</span>
        <span class="hamburguesa" aria-hidden="true"></span>
      </button>
      <nav class="menu" id="menu" aria-label="Principal">
        <ul class="menu__lista">
        ${menu(ruta)}
        </ul>
        ${boton(sitio.telefono.texto, sitio.telefono.enlace, 'menu__llamar', 'telefono')}
      </nav>
    </div>
  </header>

  <main id="contenido">${cuerpo}
  </main>

  <footer class="pie">
    <section class="llamada">
      ${foto({ clase: 'llamada__fondo' })}
      <div class="contenedor llamada__contenido">
        <h2 class="revelar">¿Su negocio necesita asesores especializados?</h2>
        <p class="revelar">No dude en contactar con nosotros o acudir a nuestra oficina.</p>
        <div class="revelar">${boton('Contacto', '/contacto/')}</div>
      </div>
    </section>
    <div class="contenedor">
      <div class="pie__rejilla">
        <div class="pie__marca">
          <img src="/recursos/img/logo-blanco.svg" alt="${sitio.nombre}" width="716" height="290" loading="lazy">
          <p>${sitio.lema}.</p>
        </div>
        <nav aria-label="Navegación del pie">
          <h2 class="pie__titulo">Navegación</h2>
          <ul>
            ${navegacion.map((n) => enlacePie(ruta, n)).join('\n            ')}
          </ul>
        </nav>
        <nav aria-label="Servicios">
          <h2 class="pie__titulo">Servicios</h2>
          <ul>
            ${servicios.map((s) => enlacePie(ruta, { ruta: s.ruta, texto: s.nombre })).join('\n            ')}
          </ul>
        </nav>
        <div>
          <h2 class="pie__titulo">Datos de contacto</h2>
          <address>
            ${d.calle}<br>
            ${d.ciudad}, ${d.cp}<br>
            Tlf. <a href="${sitio.telefono.enlace}">${sitio.telefono.texto}</a><br>
            Fax. ${sitio.fax}<br>
            Email. <a href="mailto:${sitio.email}">${sitio.email}</a>
          </address>
        </div>
      </div>
      <div class="pie__legal">
        <ul>
          ${legales.map((l) => enlacePie(ruta, l)).join('\n          ')}
        </ul>
        <p>Copyright © ${new Date().getFullYear()} ${sitio.razon}.</p>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}
