/**
 * Renders public/og-image.svg to public/og-image.png (1200×630). Social networks
 * (WhatsApp, LinkedIn, Facebook) do not preview SVG share images (brief v3 §10, §12a).
 * Run after changing the SVG: `pnpm --filter @revion/web og:image`. The PNG is committed.
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const pub = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
// The wordmark font ships with the CMS (@fontsource/anton); the web app loads it via next/font.
const cmsRequire = createRequire(new URL('../../cms/package.json', import.meta.url));
const font = (subset) => pathToFileURL(cmsRequire.resolve(`@fontsource/anton/files/anton-${subset}-400-normal.woff2`)).href;

const svg = await readFile(pub('og-image.svg'), 'utf8');
const html = `<!doctype html><html><head><style>
@font-face{font-family:Anton;src:url(${font('latin')}) format('woff2');unicode-range:U+0000-00FF}
@font-face{font-family:Anton;src:url(${font('latin-ext')}) format('woff2');unicode-range:U+0100-024F}
html,body{margin:0}svg{display:block;width:1200px;height:630px}
</style></head><body>${svg}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: pub('og-image.png'), type: 'png' });
  console.log('og-image.png written');
} finally {
  await browser.close();
}
