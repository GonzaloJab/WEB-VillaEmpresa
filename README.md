# Web de Villaempresa

Sitio estático (HTML, CSS y JavaScript sin frameworks) generado a partir del contenido de villaempresa.com.

## Uso

```
npm install        # solo la primera vez
npm run inicio     # genera el sitio y lo abre en http://localhost:4321/
```

| Comando | Qué hace |
| --- | --- |
| `npm run construir` | Regenera los logos y el favicon y genera el sitio en `sitio/` (CSS y JavaScript minificados, copia WebP de las fotos) |
| `npm run ver` | Sirve `sitio/` en local |
| `npm run publicar` | Construye el sitio y lo publica en GitHub Pages |
| `npm run extraer` | Vuelve a descargar el contenido de villaempresa.com a `contenido/` |

Los enlaces apuntan a carpetas (`/contacto/`), así que hay que verlo con el servidor local o en un hosting; no funciona abriendo `index.html` con doble clic.

## Estructura

- `contenido/` — material de partida. No se publica, pero la construcción lo necesita:
  - `raw/` — HTML de la web anterior. De aquí salen los textos legales y la lista de seguros.
  - `imagenes/` — originales del logo y del favicon, y los logos de la web anterior.
  - `paginas/` y `sitio.json` — el texto de la web anterior, por página, y el índice de la extracción. Solo son de consulta.
- `src/sitio.mjs` — datos generales: teléfono, dirección, menú y servicios.
- `src/paginas.mjs` — contenido de cada página.
- `src/plantilla.mjs` — cabecera, pie y piezas comunes.
- `src/recursos/` — lo que usa la web: estilos, JavaScript, tipografías e imágenes. Las fotos van en `src/recursos/img/`.
- `scripts/` — extracción, construcción, servidor local, publicación y generación del logo.
- `sitio/` — resultado. Se regenera entero en cada construcción y no se guarda en el repositorio.

## Diseño

El aspecto sigue como referencia visual la plantilla Valtriix (estructura de secciones, paleta, tipografías Inter y Geist), pero el HTML, el CSS y el JavaScript están escritos para este proyecto y no se usa ningún archivo ni imagen de la plantilla.

- Colores y tipografías: variables al principio de `src/recursos/css/estilos.css`. El color de acento es `--acento`.
- Fotos de las tarjetas de servicios: añadir `imagen: '/recursos/img/archivo.jpg'` al servicio en `src/sitio.mjs`. Sin foto se muestra un degradado con un icono.

## Logotipo y favicon

Los originales están en `contenido/imagenes/`. Cada `npm run construir` genera a partir de ellos, en `src/recursos/img/`, los archivos que usa la web; no hay que editarlos a mano:

| Original | Genera |
| --- | --- |
| `logo_moderno_entero.svg` | `logo.svg` y `logo-blanco.svg`: símbolo, «Villa» y «empresa» debajo, sin lema |
| `favicon.ico` | `favicon.ico` (16, 32, 48 y 256 px, cuadrado) y `apple-touch-icon.png` |

Para cambiar el favicon basta con sustituir `contenido/imagenes/favicon.ico` y construir. Si ese archivo no existe se usa `logo_moderno.svg`.

El texto del logo se convierte a trazados para que se vea igual en cualquier equipo. Respecto al SVG original hay dos cambios: se descarta el lema («Asesoría Fiscal, Financiera y Jurídica») y se añade la línea «empresa», con la misma letra que «Villa» y su mismo ancho. Los ajustes están al principio de `scripts/preparar-logo.mjs`:

- `SEGUNDA_LINEA` — texto, grosor, ancho y separación de «empresa».
- `FUENTE` — `'segoe'` (Segoe UI, como se ve el original en Windows; necesita Windows) o `'jakarta'` (Plus Jakarta Sans, la que declara el SVG; funciona en cualquier sistema).

Si los logos no se pueden regenerar, la construcción avisa y sigue con los que ya había.

## Publicación

```
npm run publicar
```

Construye el sitio y sube el resultado a la rama `gh-pages` del repositorio, que es la que sirve GitHub Pages (*Settings → Pages → Source*: «Deploy from a branch», rama `gh-pages`, carpeta `/`). La rama se sustituye entera en cada publicación; el código fuente está en `main` y se sube aparte con `git push`. Necesita la [CLI de GitHub](https://cli.github.com/) con la sesión iniciada.

La dirección pública va escrita en las URL canónicas, `sitemap.xml`, `robots.txt` y los datos estructurados, y tiene que coincidir con la dirección real o los buscadores indexarán otra:

- `npm run publicar` la consulta a GitHub: `https://gonzalojab.github.io/WEB-VillaEmpresa/` o, si se configura en *Settings → Pages → Custom domain*, el dominio propio. Tras cambiar el dominio hay que volver a publicar.
- `npm run construir` usa `https://villaempresa.com`. Para otra dirección: variable de entorno `SITIO_URL`.

Para publicar en otro hosting, construir con la `SITIO_URL` que corresponda y subir el contenido de `sitio/`. Las direcciones son las mismas que en la web anterior. El hosting debe servir `404.html` para las páginas no encontradas.

`robots.txt` solo tiene efecto en la raíz de un dominio: mientras el sitio esté en `github.io/WEB-VillaEmpresa/`, el sitemap hay que darlo de alta a mano en Google Search Console.

## Pendiente

- **Fotografías**: la web original solo tenía una foto. Faltan fotos propias para las tarjetas de servicios y la portada.
- **Bufete de Abogados**: la página original solo tenía texto de relleno. Falta el texto definitivo en `src/paginas.mjs` y el resumen en `src/sitio.mjs`.
- **Formulario de contacto**: abre el programa de correo del visitante. Para enviar desde el servidor hace falta un servicio de formularios o un backend.
- **Textos legales**: copiados tal cual. La política de cookies describe las de la web anterior (WordPress) y debe revisarse.
