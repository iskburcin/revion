/**
 * Writes every static brand file from the vector master in
 * packages/content/src/brand.ts (ADR-0020):
 *
 *   public/brand/zarf-akustik-light.svg   wordmark for light backgrounds
 *   public/brand/zarf-akustik-dark.svg    wordmark for dark backgrounds
 *   public/brand/zarf-akustik-icon.svg    Z icon (same as public/icon.svg)
 *   public/icon.svg, public/icon-maskable.svg
 *   public/og-image.svg → public/og-image.png (1200×630; social networks do not
 *   preview SVG share images, brief v3 §10, §12a)
 *
 * Run after changing brand.ts: `pnpm --filter @zarf/web brand:assets` (alias
 * `og:image`). The outputs are committed; apps/web/test/brand-assets.test.ts
 * fails when they drift from the master. Needs Node ≥ 22.18 (type stripping)
 * and the Playwright Chromium used by the e2e tests.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const brand = await import(new URL('../../../packages/content/src/brand.ts', import.meta.url).href);
const { brandColors: c, brandWordmark: w, iconSvg, wordmarkMarkup, wordmarkSvg } = brand;

const pub = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));

/** Open Graph card: wordmark centred on paper, slogan and activity line below. */
function ogImageSvg() {
  const width = 560;
  const scale = width / w.width;
  const x = (1200 - width) / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">` +
    `<rect width="1200" height="630" fill="${c.paper}"/>` +
    `<g transform="translate(${x} 118) scale(${Math.round(scale * 1000) / 1000})">${wordmarkMarkup({ ink: c.anthracite, accent: c.bordeaux })}</g>` +
    `<text x="600" y="452" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="600" font-size="38" letter-spacing="-0.5" fill="${c.anthracite}">Lüks görünen değil, duyulmayandır.</text>` +
    `<text x="600" y="506" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" letter-spacing="1.5" fill="#56565c">Mekanik ve Yapı Akustiği · Ses ve Titreşim İzolasyonu</text>` +
    `</svg>\n`
  );
}

const files = {
  'brand/zarf-akustik-light.svg': wordmarkSvg({ ink: c.anthracite, accent: c.bordeaux }),
  'brand/zarf-akustik-dark.svg': wordmarkSvg({ ink: c.paper, accent: c.crimson }),
  'brand/zarf-akustik-icon.svg': iconSvg(),
  'icon.svg': iconSvg(),
  'icon-maskable.svg': iconSvg({ maskable: true }),
  'og-image.svg': ogImageSvg(),
};

await mkdir(pub('brand'), { recursive: true });
for (const [name, svg] of Object.entries(files)) {
  await writeFile(pub(name), svg, 'utf8');
  console.log(`${name} written`);
}

// Inter (self-hosted, ships with the CMS admin theme) for the OG card's text.
const cmsRequire = createRequire(new URL('../../cms/package.json', import.meta.url));
// Embedded as data URLs: a page opened with setContent may not load file:// fonts.
const font = async (subset) => {
  const file = cmsRequire.resolve(`@fontsource-variable/inter/files/inter-${subset}-wght-normal.woff2`);
  return `data:font/woff2;base64,${(await readFile(file)).toString('base64')}`;
};
const html = `<!doctype html><html><head><style>
@font-face{font-family:Inter;font-weight:100 900;src:url(${await font('latin')}) format('woff2');unicode-range:U+0000-00FF}
@font-face{font-family:Inter;font-weight:100 900;src:url(${await font('latin-ext')}) format('woff2');unicode-range:U+0100-024F}
html,body{margin:0}svg{display:block;width:1200px;height:630px}
</style></head><body>${files['og-image.svg']}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  // Offline render: everything (fonts included) is inline, so block any request.
  await page.route('**/*', (route) => route.abort());
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: pub('og-image.png'), type: 'png' });
  console.log('og-image.png written');
} finally {
  await browser.close();
}
