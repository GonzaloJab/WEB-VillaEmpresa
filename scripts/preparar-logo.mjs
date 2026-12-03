// Genera los logotipos y el icono de la web a partir de los originales de ./contenido/imagenes:
//   logo_moderno_entero.svg -> logo.svg, logo-blanco.svg (símbolo + «Villa» + «empresa», sin lema)
//   favicon.ico             -> favicon.ico (16, 32, 48 y 256 px), apple-touch-icon.png
//                              (si no existe, se usa logo_moderno.svg)
// El texto del logo original es texto vivo (depende de las fuentes instaladas en cada equipo),
// así que aquí se convierte a trazados para que se vea igual en todas partes.
// Se ejecuta al construir el sitio (scripts/construir.mjs).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import opentype from 'opentype.js';
import sharp from 'sharp';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEN = path.join(RAIZ, 'contenido', 'imagenes');
const JAKARTA = path.join(RAIZ, 'node_modules', '@fontsource', 'plus-jakarta-sans', 'files');

const FUENTES = {
  jakarta: {
    600: path.join(JAKARTA, 'plus-jakarta-sans-latin-600-normal.woff'),
    400: path.join(JAKARTA, 'plus-jakarta-sans-latin-400-normal.woff'),
  },
  segoe: { 600: 'C:/Windows/Fonts/seguisb.ttf', 400: 'C:/Windows/Fonts/segoeui.ttf' },
};
// Interletraje (en em) que aplicó el editor al nombre.
const INTERLETRAJE = -0.025;
const MARGEN = 4;
// Fuente del texto del logo: 'segoe' (Segoe UI, con la que el editor colocó las letras; reproduce
// el original tal como se ve en Windows y necesita sus fuentes) o 'jakarta' (Plus Jakarta Sans,
// la que el SVG declara en primer lugar; funciona en cualquier sistema).
const FUENTE = 'segoe';
// Color del logo sobre fondos oscuros.
const CLARO = '#f4f5f2';
const TAMANOS_ICONO = [16, 32, 48, 256];
// Segunda línea del nombre, que no está en el SVG original. «peso» es 600 (el de «Villa») o 400;
// «ancho», la fracción del ancho de «Villa» que ocupa; «separacion», el hueco entre líneas en
// proporción a la altura de «Villa».
const SEGUNDA_LINEA = { texto: 'empresa', peso: 600, ancho: 1, separacion: 0.16 };

const n = (v) => Number(v.toFixed(2));
const hex = (rgb) => `#${rgb.map((c) => Number(c).toString(16).padStart(2, '0')).join('')}`;
const matriz = (t) => (t.match(/matrix\(([^)]+)\)/)?.[1] ?? '1 0 0 1 0 0').trim().split(/[\s,]+/).map(Number);
const aplicar = ([a, b, c, d, e, f], x, y) => [a * x + c * y + e, b * x + d * y + f];

async function cargarFuente(ruta) {
  const datos = await readFile(ruta);
  return opentype.parse(datos.buffer.slice(datos.byteOffset, datos.byteOffset + datos.byteLength));
}

function cajaDe(puntos) {
  const xs = puntos.map((p) => p[0]);
  const ys = puntos.map((p) => p[1]);
  return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
}
const unir = (cajas) => cajaDe(cajas.flatMap((c) => [[c.x1, c.y1], [c.x2, c.y2]]));

async function leerOriginal(familia, segunda) {
  const $ = cheerio.load(await readFile(path.join(ORIGEN, 'logo_moderno_entero.svg'), 'utf8'), { xmlMode: true });
  let simbolo;
  const textos = [];
  let color;

  for (const g of $('svg > g').toArray()) {
    const m = matriz($(g).attr('transform') || '');
    const $trazo = $(g).children('path').first();
    const $texto = $(g).children('text').first();

    if ($trazo.length) {
      const [tx, ty] = ($trazo.attr('transform').match(/translate\(([^)]+)\)/)[1]).split(/[\s,]+/).map(Number);
      const d = $trazo.attr('d').replace(/\s+/g, ' ').trim();
      const numeros = d.match(/-?\d*\.?\d+/g).map(Number);
      const puntos = [];
      for (let i = 0; i + 1 < numeros.length; i += 2) puntos.push(aplicar(m, numeros[i] + tx, numeros[i + 1] + ty));
      color = hex($trazo.attr('style').match(/fill:\s*rgb\(([^)]+)\)/)[1].split(','));
      simbolo = { d, transform: `matrix(${m.join(' ')}) translate(${tx} ${ty})`, caja: cajaDe(puntos) };
    } else if ($texto.length) {
      const peso = Number($texto.attr('font-weight'));
      const cuerpo = Number($texto.attr('font-size'));
      const letras = $texto.children('tspan').toArray().map((t) => ({ c: $(t).text(), x: Number($(t).attr('x')), y: Number($(t).attr('y')) }));
      textos.push({ m, peso, cuerpo, letras });
    }
  }
  if (!simbolo || !textos.length) throw new Error('El SVG original no tiene la estructura esperada (símbolo + texto)');

  // Del texto del original solo se usa el nombre (el bloque de mayor cuerpo); el lema se descarta.
  const nombre = textos.sort((a, b) => b.cuerpo - a.cuerpo)[0];
  const fuentes = {};
  for (const peso of new Set([nombre.peso, segunda.peso])) fuentes[peso] = await cargarFuente(FUENTES[familia][peso]);

  const avances = (fuente, glifos, cuerpo, espaciado = 0) => {
    const ajuste = (a, b) => {
      try {
        return fuente.getKerningValue(a, b);
      } catch {
        return 0;
      }
    };
    return glifos.map((g, k) => ((g.advanceWidth + (glifos[k + 1] ? ajuste(g, glifos[k + 1]) : 0)) * cuerpo) / fuente.unitsPerEm + espaciado);
  };
  const repartir = (x, anchos) =>
    anchos.map((a) => {
      const actual = x;
      x += a;
      return actual;
    });
  const trazar = (glifos, xs, y, cuerpo) => {
    const trazado = new opentype.Path();
    glifos.forEach((g, k) => trazado.extend(g.getPath(xs[k], y, cuerpo)));
    return trazado;
  };

  // El texto se calcula ya en coordenadas del lienzo: la matriz del original solo escala y desplaza.
  const fuente1 = fuentes[nombre.peso];
  const glifos1 = nombre.letras.map((l) => fuente1.charToGlyph(l.c));
  const cuerpo1 = nombre.cuerpo * nombre.m[0];
  const xs1 =
    familia === 'segoe'
      ? // Misma fuente que usó el editor: cada letra en la posición horizontal exacta del original.
        nombre.letras.map((l) => nombre.m[0] * l.x + nombre.m[4])
      : // Otra fuente: se recompone la línea con sus propias medidas, desde el mismo punto de arranque.
        repartir(nombre.m[0] * nombre.letras[0].x + nombre.m[4], avances(fuente1, glifos1, cuerpo1, INTERLETRAJE * cuerpo1));
  const tinta1 = trazar(glifos1, xs1, 0, cuerpo1).getBoundingBox();

  // Segunda línea («empresa»): su cuerpo se ajusta para que ocupe la fracción indicada del ancho
  // del nombre, alineada con él por la izquierda.
  const fuente2 = fuentes[segunda.peso];
  const glifos2 = [...segunda.texto].map((c) => fuente2.charToGlyph(c));
  const prueba = trazar(glifos2, repartir(0, avances(fuente2, glifos2, 100)), 0, 100).getBoundingBox();
  const cuerpo2 = (100 * segunda.ancho * (tinta1.x2 - tinta1.x1)) / (prueba.x2 - prueba.x1);
  const xs2 = repartir(tinta1.x1 - (prueba.x1 * cuerpo2) / 100, avances(fuente2, glifos2, cuerpo2));
  const tinta2 = trazar(glifos2, xs2, 0, cuerpo2).getBoundingBox();

  // Las dos líneas se centran en vertical respecto al símbolo.
  const alto1 = -tinta1.y1;
  const hueco = segunda.separacion * alto1;
  const base1 = (simbolo.caja.y1 + simbolo.caja.y2) / 2 - (alto1 + hueco + tinta2.y2 - tinta2.y1) / 2 + alto1;
  const base2 = base1 + hueco - tinta2.y1;

  const pieza = (glifos, xs, y, cuerpo) => {
    const trazado = trazar(glifos, xs, y, cuerpo);
    const c = trazado.getBoundingBox();
    return { d: trazado.toPathData(2), caja: { x1: c.x1, y1: c.y1, x2: c.x2, y2: c.y2 } };
  };
  return { simbolo, color, nombre: pieza(glifos1, xs1, base1, cuerpo1), segunda: pieza(glifos2, xs2, base2, cuerpo2) };
}
function componer(piezas, color, titulo) {
  const c = unir(piezas.map((p) => p.caja));
  const x = n(c.x1 - MARGEN);
  const y = n(c.y1 - MARGEN);
  const ancho = n(c.x2 - c.x1 + 2 * MARGEN);
  const alto = n(c.y2 - c.y1 + 2 * MARGEN);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${ancho} ${alto}" width="${Math.round(ancho)}" height="${Math.round(alto)}" role="img">
<title>${titulo}</title>
<g fill="${color}" fill-rule="evenodd">
${piezas.map((p) => `<path${p.transform ? ` transform="${p.transform}"` : ''} d="${p.d}"/>`).join('\n')}
</g>
</svg>
`;
}

// Devuelve la imagen mayor de un .ico (entradas PNG o BMP de 32 bits sin comprimir).
function leerIco(datos) {
  const entradas = Array.from({ length: datos.readUInt16LE(4) }, (_, i) => {
    const base = 6 + 16 * i;
    return { ancho: datos[base] || 256, bytes: datos.readUInt32LE(base + 8), inicio: datos.readUInt32LE(base + 12) };
  });
  const mayor = entradas.sort((a, b) => b.ancho - a.ancho)[0];
  const d = datos.subarray(mayor.inicio, mayor.inicio + mayor.bytes);
  if (d.readUInt32BE(0) === 0x89504e47) return sharp(d);

  const cabecera = d.readUInt32LE(0);
  const ancho = d.readInt32LE(4);
  const alto = d.readInt32LE(8) / 2; // la altura declarada incluye la máscara
  if (d.readUInt16LE(14) !== 32 || d.readUInt32LE(16) !== 0) throw new Error('favicon.ico: solo se admiten imágenes PNG o de 32 bits sin comprimir');
  // El mapa de bits va en BGRA y con las filas de abajo arriba.
  const px = Buffer.alloc(ancho * alto * 4);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const origen = cabecera + ((alto - 1 - y) * ancho + x) * 4;
      const destino = (y * ancho + x) * 4;
      px[destino] = d[origen + 2];
      px[destino + 1] = d[origen + 1];
      px[destino + 2] = d[origen];
      px[destino + 3] = d[origen + 3];
    }
  }
  return sharp(px, { raw: { width: ancho, height: alto, channels: 4 } });
}

async function icono(destino) {
  let original;
  try {
    original = leerIco(await readFile(path.join(ORIGEN, 'favicon.ico')));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    original = sharp(await readFile(path.join(ORIGEN, 'logo_moderno.svg')), { density: 300 });
  }

  // Los navegadores esperan un icono cuadrado: se centra rellenando con el color de su esquina.
  const { data, info } = await original.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const lado = Math.max(info.width, info.height);
  const [r, g, b, alfa] = data;
  const cuadrado = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extend({
      top: Math.floor((lado - info.height) / 2),
      bottom: Math.ceil((lado - info.height) / 2),
      left: Math.floor((lado - info.width) / 2),
      right: Math.ceil((lado - info.width) / 2),
      background: { r, g, b, alpha: alfa / 255 },
    })
    .png()
    .toBuffer();
  const png = (tamano) => sharp(cuadrado).resize(tamano, tamano).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(path.join(destino, 'apple-touch-icon.png'), await png(180));

  const imagenes = await Promise.all(TAMANOS_ICONO.map(png));
  const cabecera = Buffer.alloc(6 + 16 * imagenes.length);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(imagenes.length, 4);
  let desplazamiento = cabecera.length;
  TAMANOS_ICONO.forEach((t, i) => {
    const base = 6 + 16 * i;
    cabecera.writeUInt8(t % 256, base); // 256 se escribe como 0
    cabecera.writeUInt8(t % 256, base + 1);
    cabecera.writeUInt16LE(1, base + 4);
    cabecera.writeUInt16LE(32, base + 6);
    cabecera.writeUInt32LE(imagenes[i].length, base + 8);
    cabecera.writeUInt32LE(desplazamiento, base + 12);
    desplazamiento += imagenes[i].length;
  });
  await writeFile(path.join(destino, 'favicon.ico'), Buffer.concat([cabecera, ...imagenes]));
}
export async function prepararLogo({ familia = FUENTE, destino = path.join(RAIZ, 'src', 'recursos', 'img'), segunda = {} } = {}) {
  if (!FUENTES[familia]) throw new Error(`Fuente desconocida: ${familia} (use segoe o jakarta)`);
  await mkdir(destino, { recursive: true });
  await icono(destino);
  const { simbolo, nombre, segunda: linea2, color } = await leerOriginal(familia, { ...SEGUNDA_LINEA, ...segunda });
  const titulo = `Villa${SEGUNDA_LINEA.texto}`;
  const piezas = [simbolo, nombre, linea2];
  await writeFile(path.join(destino, 'logo.svg'), componer(piezas, color, titulo), 'utf8');
  await writeFile(path.join(destino, 'logo-blanco.svg'), componer(piezas, CLARO, titulo), 'utf8');
}