/**
 * Minimal static server for the export in ./out that mimics GitHub Pages:
 * mounts the site under NEXT_PUBLIC_BASE_PATH, serves `dir/index.html`,
 * compresses text with gzip, and falls back to 404.html. Used for local preview and Playwright e2e.
 *
 *   node scripts/serve-out.mjs [port] [folder]
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';

const root = process.argv[3] ? resolve(process.argv[3]) : fileURLToPath(new URL('../out', import.meta.url));
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
};

const COMPRESSED = /^(text\/|application\/(json|xml|manifest)|image\/svg)/;

async function resolveFile(urlPath) {
  try {
    const safe = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, '');
    if (safe.startsWith('..')) return null;
    const candidate = join(root, safe);
    const info = await stat(candidate);
    if (info.isDirectory()) return resolveFile(join(safe, 'index.html'));
    return candidate;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (basePath && url.pathname === '/') {
    res.writeHead(302, { location: `${basePath}/` }).end();
    return;
  }
  if (!url.pathname.startsWith(basePath)) {
    res.writeHead(404).end('Not found');
    return;
  }
  const file = (await resolveFile(url.pathname.slice(basePath.length) || '/')) ?? null;
  const target = file ?? join(root, '404.html');
  const type = TYPES[extname(target)] ?? 'application/octet-stream';
  const gzip = COMPRESSED.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  res.writeHead(file ? 200 : 404, {
    'content-type': type,
    'cache-control': 'no-cache',
    ...(gzip ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}),
  });
  const body = createReadStream(target);
  (gzip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(port, 'localhost', () => {
  console.log(`[serve-out] http://localhost:${port}${basePath}/`);
});
