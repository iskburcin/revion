/**
 * Minimal static server for the export in ./out that mimics GitHub Pages:
 * mounts the site under NEXT_PUBLIC_BASE_PATH, serves `dir/index.html`,
 * and falls back to 404.html. Used for local preview and Playwright e2e.
 *
 *   node scripts/serve-out.mjs [port]
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../out', import.meta.url));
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

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, '');
  if (safe.startsWith('..')) return null;
  const candidate = join(root, safe);
  try {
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
  res.writeHead(file ? 200 : 404, {
    'content-type': TYPES[extname(target)] ?? 'application/octet-stream',
    'cache-control': 'no-cache',
  });
  createReadStream(target).pipe(res);
}).listen(port, () => {
  console.log(`[serve-out] http://localhost:${port}${basePath}/`);
});
