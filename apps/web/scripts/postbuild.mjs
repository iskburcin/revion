/**
 * Post-build steps for the static export (apps/web/out):
 *  1. `.nojekyll` so GitHub Pages serves the `_next/` folder.
 *  2. Content-Security-Policy <meta> per HTML page, with SHA-256 hashes of every
 *     inline script (GitHub Pages cannot send headers; no 'unsafe-inline').
 *  3. Service-worker precache manifest (`sw-manifest.js`) with a build version.
 *
 * Pure helpers are exported for unit tests.
 */
import { createHash } from 'node:crypto';
import { copyFile, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveSiteAddress } from './site-address.mjs';

const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;

export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const attrs = match[1] ?? '';
    // JSON-LD / data blocks are not executed and are not subject to script-src.
    if (/type=["']?application\/(ld\+)?json/i.test(attrs)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(match[2] ?? '', 'utf8').digest('base64')}'`);
  }
  return [...hashes];
}

/** Extra connect-src origins: the API and object storage (phase 2), from build env. */
export function connectOrigins(env = process.env) {
  const list = [env.NEXT_PUBLIC_API_URL, ...(env.NEXT_PUBLIC_UPLOAD_ORIGINS ?? '').split(',')]
    .map((v) => (v ?? '').trim())
    .filter(Boolean)
    .map((v) => new URL(v).origin);
  return [...new Set(list)];
}

export function buildCsp(scriptHashes, extraConnect = connectOrigins()) {
  return [
    "default-src 'self'",
    `script-src 'self' ${scriptHashes.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${extraConnect.join(' ')}`.trim(),
    'frame-src https://www.google.com',
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

export function injectCsp(html) {
  if (html.includes('http-equiv="Content-Security-Policy"')) return html;
  const csp = buildCsp(inlineScriptHashes(html));
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;
  return html.replace(/<head([^>]*)>/i, `<head$1>${meta}`);
}

/**
 * Next writes segment-prefetch payloads as `__next.$d$locale/$d$door/__PAGE__.txt`
 * but the client requests `__next.$d$locale.$d$door.__PAGE__.txt`. Static hosts
 * cannot rewrite, so we add flattened copies. Returns [from, to] pairs.
 */
export function flattenedSegmentTargets(relativePaths) {
  const pairs = [];
  for (const rel of relativePaths) {
    const match = /^(.*?)(__next\.[^/]+)\/(.+\.txt)$/.exec(rel);
    if (!match) continue;
    const [, dir, head, rest] = match;
    pairs.push([rel, `${dir}${head}.${rest.split('/').join('.')}`]);
  }
  return pairs;
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    }),
  );
  return files.flat();
}

export function toUrlPath(outDir, file, basePath) {
  const rel = relative(outDir, file).split(sep).join('/');
  const path = rel.endsWith('index.html') ? rel.slice(0, -'index.html'.length) : rel;
  return `${basePath}/${path}`;
}

export function shouldPrecache(urlPath) {
  if (urlPath.endsWith('.map') || urlPath.endsWith('/sw.js') || urlPath.endsWith('/sw-manifest.js')) return false;
  if (urlPath.endsWith('.txt')) return false; // RSC payloads: runtime cache
  return true;
}

async function main() {
  const outDir = fileURLToPath(new URL('../out', import.meta.url));
  const { basePath } = resolveSiteAddress();
  await stat(outDir);
  await writeFile(join(outDir, '.nojekyll'), '');

  const allFiles = await walk(outDir);
  const rels = allFiles.map((f) => relative(outDir, f).split(sep).join('/'));
  const flattened = flattenedSegmentTargets(rels);
  await Promise.all(flattened.map(([from, to]) => copyFile(join(outDir, from), join(outDir, to))));
  const files = await walk(outDir);
  let pages = 0;
  for (const file of files.filter((f) => f.endsWith('.html'))) {
    const html = await readFile(file, 'utf8');
    await writeFile(file, injectCsp(html));
    pages += 1;
  }

  const precache = files.map((f) => toUrlPath(outDir, f, basePath)).filter(shouldPrecache).filter((p) => !p.endsWith('/404.html')).sort();
  const version = createHash('sha256').update(precache.join('\n') + Date.now()).digest('hex').slice(0, 12);
  const manifest = `self.__ZARF_SW = ${JSON.stringify({ version, basePath, precache })};\n`;
  await writeFile(join(outDir, 'sw-manifest.js'), manifest);

  console.log(
    `[postbuild] CSP injected into ${pages} pages, ${flattened.length} segment files flattened, ${precache.length} files precached (sw ${version}).`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error('[postbuild] failed', err);
    process.exit(1);
  });
}
