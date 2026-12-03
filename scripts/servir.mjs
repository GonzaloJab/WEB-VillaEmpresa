// Servidor local mínimo para previsualizar ./sitio
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'sitio');
const PUERTO = Number(process.env.PORT) || 4321;
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

async function resolver(ruta) {
  const archivo = path.join(RAIZ, path.normalize(ruta));
  if (!archivo.startsWith(RAIZ)) return null;
  try {
    const info = await stat(archivo);
    if (info.isFile()) return archivo;
    if (info.isDirectory()) {
      const indice = path.join(archivo, 'index.html');
      return (await stat(indice)).isFile() ? indice : null;
    }
  } catch {
    return null;
  }
  return null;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  let ruta;
  try {
    ruta = decodeURIComponent(pathname);
  } catch {
    ruta = pathname;
  }
  const archivo = await resolver(ruta);
  if (archivo && !ruta.endsWith('/') && archivo.endsWith(`${path.sep}index.html`) && !ruta.endsWith('index.html')) {
    res.writeHead(301, { Location: `${pathname}/` }).end();
    return;
  }
  const final = archivo || path.join(RAIZ, '404.html');
  try {
    const contenido = await readFile(final);
    res.writeHead(archivo ? 200 : 404, {
      'Content-Type': TIPOS[path.extname(final).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(contenido);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
  }
}).listen(PUERTO, () => console.log(`Villaempresa en http://localhost:${PUERTO}/`));
