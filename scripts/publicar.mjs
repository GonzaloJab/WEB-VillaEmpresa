// Construye el sitio con su dirección pública y lo publica en la rama gh-pages,
// que es la que sirve GitHub Pages. Uso: npm run publicar
import { execFileSync } from 'node:child_process';
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, 'sitio');
const RAMA = 'gh-pages';

const ejecutar = (programa, args, opciones = {}) =>
  (execFileSync(programa, args, { cwd: RAIZ, encoding: 'utf8', ...opciones }) ?? '').trim();
const git = (args, opciones) => ejecutar('git', args, opciones);

// Dirección en la que GitHub Pages sirve el sitio: la de github.io o el dominio propio configurado.
function direccionDePages() {
  try {
    return ejecutar('gh', ['api', 'repos/{owner}/{repo}/pages', '--jq', '.html_url']);
  } catch {
    throw new Error('No se ha podido consultar la dirección de GitHub Pages. Indíquela con la variable SITIO_URL.');
  }
}

const url = process.env.SITIO_URL || direccionDePages();
execFileSync(process.execPath, [path.join(RAIZ, 'scripts', 'construir.mjs')], {
  cwd: RAIZ,
  stdio: 'inherit',
  env: { ...process.env, SITIO_URL: url },
});

// Pages no debe pasar el sitio por Jekyll y, al publicar desde una rama, el dominio propio
// se guarda en el archivo CNAME: si faltara, GitHub lo desconfiguraría.
await writeFile(path.join(SALIDA, '.nojekyll'), '');
const { hostname } = new URL(url);
if (!hostname.endsWith('.github.io')) await writeFile(path.join(SALIDA, 'CNAME'), `${hostname}\n`);

// La rama se compone con un índice temporal: no se cambia de rama ni se tocan los archivos de trabajo.
const indice = path.join(RAIZ, '.git', 'indice-publicacion');
const entorno = { ...process.env, GIT_INDEX_FILE: indice };
try {
  git(['-c', 'core.autocrlf=false', '--work-tree', SALIDA, 'add', '--all'], { env: entorno });
  const arbol = git(['write-tree'], { env: entorno });
  const confirmacion = git(['commit-tree', arbol, '-m', `Publicación de ${git(['rev-parse', '--short', 'HEAD'])}`]);
  git(['push', '--force', 'origin', `${confirmacion}:refs/heads/${RAMA}`], { stdio: 'inherit' });
} finally {
  await rm(indice, { force: true });
}

console.log(`\nPublicado en ${url}`);
