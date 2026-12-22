/**
 * SEO and address audit of the static export (ADR-0027). Run after `pnpm build:web` with the
 * same NEXT_PUBLIC_* variables:
 *
 *   node scripts/seo-audit.mjs [--list]
 *
 * Checks every page: canonical, hreflang, Open Graph, title, description, one H1, and that
 * every internal link, asset, sitemap entry and redirect target exists in this build and
 * carries its origin and base path. Exits 1 on any problem.
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveSiteAddress } from './site-address.mjs';

export const TITLE_MAX = 65;
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 165;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'" };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|#x27|#39);/g, (_, name) => ENTITIES[name]);

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), decode(value)]));
}

/** The SEO-relevant parts of one HTML page. */
export function readPage(html) {
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const tags = (name) => [...body.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(([tag]) => attributes(tag));
  const metas = tags('meta');
  const links = tags('link');
  const meta = (key) => metas.find((m) => m.name === key || m.property === key)?.content;
  const refresh = metas.find((m) => m['http-equiv'] === 'refresh')?.content;
  return {
    title: decode(/<title>([\s\S]*?)<\/title>/i.exec(body)?.[1] ?? ''),
    description: meta('description'),
    noindex: /noindex/.test(meta('robots') ?? ''),
    canonical: links.find((l) => l.rel === 'canonical')?.href,
    alternates: Object.fromEntries(links.filter((l) => l.rel === 'alternate' && l.hreflang).map((l) => [l.hreflang, l.href])),
    ogUrl: meta('og:url'),
    ogImage: meta('og:image'),
    redirect: refresh?.split('url=')[1],
    h1: (body.match(/<h1\b/gi) ?? []).length,
    ids: new Set([...body.matchAll(/\sid="([^"]*)"/g)].map((m) => decode(m[1]))),
    hrefs: tags('a').map((a) => a.href).filter(Boolean),
    assets: [...links.filter((l) => ['stylesheet', 'icon', 'apple-touch-icon', 'manifest'].includes(l.rel)).map((l) => l.href), ...tags('img').map((i) => i.src)].filter(
      (src) => src && !src.startsWith('data:'),
    ),
    jsonLd: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])),
  };
}

/**
 * @param {Map<string, ReturnType<typeof readPage>>} pages keyed by URL path, e.g. "/zarf-akustik/tr/"
 * @param {(path: string) => boolean} fileExists for other files, by URL path
 */
export function auditPages(pages, { origin, basePath }, fileExists) {
  const problems = [];
  const titles = new Map();
  const descriptions = new Map();
  /** Path of a URL inside this site, null for another site, undefined for a wrong address. */
  const localPath = (href, from) => {
    const url = new URL(href, `${origin}${from}`);
    if (url.origin !== origin) return null;
    return url.pathname.startsWith(`${basePath}/`) ? { path: decodeURI(url.pathname), hash: decodeURIComponent(url.hash.slice(1)) } : undefined;
  };

  for (const [path, page] of pages) {
    const fail = (text) => problems.push(`${path}: ${text}`);
    const resolve = (kind, href, { absolute = false } = {}) => {
      if (!href) return fail(`${kind} is missing`);
      if (absolute && !href.startsWith(`${origin}${basePath}/`)) return fail(`${kind} is not on ${origin}${basePath}: ${href}`);
      const target = localPath(href, path);
      if (target === null) return;
      if (!target) return fail(`${kind} misses the base path: ${href}`);
      const targetPage = pages.get(target.path);
      if (!targetPage && !fileExists(target.path)) return fail(`${kind} points to a missing file: ${href}`);
      if (target.hash && targetPage && !targetPage.ids.has(target.hash)) fail(`${kind} points to a missing #id: ${href}`);
      if (kind === 'link' && targetPage?.redirect && !page.redirect) fail(`link goes through a redirect page: ${href}`);
    };

    page.hrefs.filter((href) => !/^(tel|mailto):/.test(href)).forEach((href) => resolve('link', href));
    page.assets.forEach((src) => resolve('asset', src));
    if (!page.title) fail('title is missing');
    if (page.redirect) {
      resolve('redirect', page.redirect);
      resolve('canonical', page.canonical, { absolute: true });
      if (!page.noindex) fail('redirect page is indexable');
      if (page.canonical !== `${origin}${page.redirect}`) fail('canonical and redirect target differ');
      continue;
    }
    if (page.noindex || path.endsWith('.html')) continue;

    resolve('canonical', page.canonical, { absolute: true });
    if (page.canonical !== `${origin}${path}`) fail(`canonical is not the page itself: ${page.canonical}`);
    if (page.ogUrl !== page.canonical) fail(`og:url differs from the canonical: ${page.ogUrl}`);
    resolve('og:image', page.ogImage, { absolute: true });
    for (const lang of ['tr', 'en', 'x-default']) {
      const href = page.alternates[lang];
      resolve(`hreflang ${lang}`, href, { absolute: true });
      const other = href && pages.get(localPath(href, path)?.path);
      if (other && other.alternates.tr !== page.alternates.tr) fail(`hreflang ${lang} does not link back`);
    }
    if (page.h1 !== 1) fail(`${page.h1} H1 elements`);
    if (page.title.length > TITLE_MAX) fail(`title is ${page.title.length} characters: ${page.title}`);
    const length = page.description?.length ?? 0;
    if (length < DESCRIPTION_MIN || length > DESCRIPTION_MAX) fail(`description is ${length} characters: ${page.description}`);
    for (const [seen, value, kind] of [[titles, page.title, 'title'], [descriptions, page.description, 'description']]) {
      if (seen.has(value)) fail(`${kind} is the same as ${seen.get(value)}`);
      seen.set(value, path);
    }
  }
  return problems;
}

/** Sitemap entries must be indexable pages of this build, and every indexable tr page is listed. */
export function auditSitemap(xml, pages, { origin, basePath }) {
  const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const indexable = [...pages].filter(([path, p]) => !p.noindex && path.startsWith(`${basePath}/tr/`)).map(([path]) => `${origin}${path}`);
  return [
    ...listed.filter((url) => !indexable.includes(url)).map((url) => `sitemap: not an indexable page: ${url}`),
    ...indexable.filter((url) => !listed.includes(url)).map((url) => `sitemap: missing ${url}`),
  ];
}

async function main() {
  const outDir = fileURLToPath(new URL('../out', import.meta.url));
  const address = resolveSiteAddress();
  const { origin, basePath } = address;
  const files = (await readdir(outDir, { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => join(outDir, f));
  const pages = new Map();
  for (const file of files) {
    const rel = relative(outDir, file).split(sep).join('/');
    if (/^(404|_not-found)\//.test(rel)) continue; // Next's extra copies of 404.html
    pages.set(`${basePath}/${rel.replace(/(^|\/)index\.html$/, '$1')}`, readPage(await readFile(file, 'utf8')));
  }
  const fileExists = (path) => existsSync(join(outDir, path.slice(basePath.length)));
  const problems = [
    ...auditPages(pages, address, fileExists),
    ...auditSitemap(await readFile(join(outDir, 'sitemap.xml'), 'utf8'), pages, address),
  ];

  const robots = await readFile(join(outDir, 'robots.txt'), 'utf8');
  if (!robots.includes(`Sitemap: ${origin}${basePath}/sitemap.xml`)) problems.push('robots.txt: wrong sitemap address');
  const manifest = JSON.parse(await readFile(join(outDir, 'manifest.webmanifest'), 'utf8'));
  if (manifest.scope !== `${basePath}/`) problems.push(`manifest: scope is ${manifest.scope}`);
  for (const path of [manifest.start_url, ...manifest.icons.map((i) => i.src)]) {
    if (!path.startsWith(`${basePath}/`) || !fileExists(path)) problems.push(`manifest: ${path} does not exist`);
  }
  const sw = JSON.parse(/= (\{.*\});/.exec(await readFile(join(outDir, 'sw-manifest.js'), 'utf8'))[1]);
  if (sw.basePath !== basePath) problems.push(`service worker: base path is "${sw.basePath}"`);
  sw.precache.filter((p) => !p.startsWith(`${basePath}/`) || !fileExists(p)).forEach((p) => problems.push(`service worker: ${p} does not exist`));

  if (process.argv.includes('--list')) {
    for (const [path, p] of pages) {
      if (!p.noindex) console.log([path, p.title.length, p.title, p.description?.length, p.description, p.jsonLd.map((d) => d['@type']).join('+')].join(' | '));
    }
  }
  problems.forEach((p) => console.error(`[seo-audit] ${p}`));
  console.log(`[seo-audit] ${origin}${basePath}/: ${pages.size} pages, ${problems.length} problems.`);
  if (problems.length > 0) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error('[seo-audit] failed', err);
    process.exit(1);
  });
}
