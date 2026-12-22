import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Bilgi Merkezi, FAQ and "?" terms (ZARF brief §6.7–§6.8, ADR-0026). Runs in the desktop and mobile projects. */
const jsonLd = (page: Page) =>
  page.$$eval('script[type="application/ld+json"]', (nodes) => nodes.map((n) => JSON.parse(n.textContent ?? '{}')));

test.describe('Bilgi Merkezi', () => {
  test('lists the ten articles, and each has one H1, Article data and a service link', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/');
    const links = page.getByRole('main').getByRole('heading', { level: 3 }).getByRole('link');
    await expect(links).toHaveCount(10);
    const hrefs = await links.evaluateAll((nodes) => nodes.map((n) => (n as HTMLAnchorElement).href));
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const href of hrefs) {
      await page.goto(href);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      titles.add(await page.title());
      descriptions.add((await page.locator('meta[name="description"]').getAttribute('content')) ?? '');
      const data = await jsonLd(page);
      expect(data.map((d) => d['@type'])).toContain('Article');
      expect(data.map((d) => d['@type'])).not.toContain('FAQPage');
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toContain(new URL(href).pathname);
      await expect(page.locator('.prose-zarf a[href*="/tr/"]:visible').first()).toBeVisible();
      await expect(page.getByRole('link', { name: /hizmetini inceleyin/ })).toBeVisible();
    }
    expect(titles.size).toBe(10);
    expect(descriptions.size).toBe(10);
  });

  test('group headings line up, the FAQ block included (regression: anchors took grid cells)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('tr/bilgi-merkezi/');
    const lefts = await page.locator('main section > h2').evaluateAll((nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().left)));
    expect(lefts).toHaveLength(4);
    expect(new Set(lefts).size).toBe(1);
  });

  test('old #question links open the section or FAQ entry that answers them now', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/#kutle-yasasi');
    await expect(page).toHaveURL(/\/tr\/bilgi-merkezi\/kutle-yay-kutle-sistemi\/#kutle-yasasi$/);
    await expect(page.locator('#kutle-yasasi')).toBeInViewport();
    await page.goto('tr/bilgi-merkezi/#gonderilecek-bilgiler');
    await expect(page).toHaveURL(/\/tr\/sss\/#surec-nasil-isler$/);
    await expect(page.locator('#surec-nasil-isler')).toBeInViewport();
  });

  test('the table of contents jumps to a section below the sticky header', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/db-dba-dbc-farklari/');
    const toc = page.getByRole('navigation', { name: 'Bu yazıda' });
    await toc.getByRole('link', { name: 'dBC ne gösterir?' }).click();
    const heading = page.getByRole('heading', { name: 'dBC ne gösterir?' });
    await expect(heading).toBeInViewport();
    const header = await page.getByRole('banner').boundingBox();
    await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  });
});

test.describe('FAQ page', () => {
  test('shows 12 open answers and is the only page with their FAQPage data', async ({ page }) => {
    await page.goto('tr/sss/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sık sorulan sorular');
    await expect(page.getByRole('main').getByRole('heading', { level: 3 })).toHaveCount(12);
    await expect(page.locator('main details')).toHaveCount(0);
    const faq = (await jsonLd(page)).find((d) => d['@type'] === 'FAQPage');
    expect(faq.mainEntity).toHaveLength(12);
    const names: string[] = faq.mainEntity.map((q: { name: string }) => q.name);
    for (const path of ['tr/', 'tr/bilgi-merkezi/', 'tr/mekanik-endustriyel/', 'tr/yapi-akustigi/', 'tr/ticari-ozel-mekan/']) {
      await page.goto(path);
      const others = (await jsonLd(page)).filter((d) => d['@type'] === 'FAQPage').flatMap((d) => d.mainEntity.map((q: { name: string }) => q.name));
      expect(others.filter((name) => names.includes(name)), path).toEqual([]);
    }
  });

  test('is linked from the home page teaser and the footer', async ({ page }) => {
    await page.goto('tr/');
    await expect(page.getByRole('link', { name: 'Tüm soruları görün' })).toHaveAttribute('href', /\/tr\/sss\/$/);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Sık sorulan sorular' })).toHaveAttribute('href', /\/tr\/sss\/$/);
  });
});

/** ADR-0026: old blog URLs are static redirect pages (meta refresh + canonical + noindex). */
test.describe('retired blog URLs', () => {
  const MOVED = [
    ['blog/', 'bilgi-merkezi/'],
    ['blog/darbe-sesi-ve-hava-dogusu-ses-farki/', 'bilgi-merkezi/ust-kattan-gelen-darbe-sesi/'],
    ['blog/duvar-tipinizi-nasil-anlarsiniz/', 'bilgi-merkezi/kutle-yay-kutle-sistemi/'],
    ['blog/apartmanda-asansor-ve-hidrofor-gurultusu/', 'bilgi-merkezi/hidrofor-pompa-dairesi-titresim-gurultu/'],
    ['blog/celik-ve-betonarme-yapilarda-ses-yalitimi/', 'bilgi-merkezi/kutle-yay-kutle-sistemi/'],
    ['blog/endustriyel-gurultu-ve-ses-basinci/', 'bilgi-merkezi/hidrofor-pompa-dairesi-titresim-gurultu/'],
  ] as const;

  for (const [old, current] of MOVED) {
    test(`/${old} redirects to /${current}`, async ({ page, request }) => {
      const html = await (await request.get(`tr/${old}`)).text();
      expect(html).toMatch(new RegExp(`<meta http-equiv="refresh" content="0; url=[^"]*/tr/${current}"`));
      expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
      expect(html).toMatch(new RegExp(`<link rel="canonical" href="[^"]*/tr/${current}"`));
      await page.goto(`tr/${old}`);
      await expect(page).toHaveURL(new RegExp(`/tr/${current}$`));
    });
  }

  test('the sitemap lists the articles and the FAQ, not the blog', async ({ request }) => {
    const xml = await (await request.get('sitemap.xml')).text();
    expect(xml.match(/<loc>[^<]*\/bilgi-merkezi\/[^<]+<\/loc>/g)).toHaveLength(10);
    expect(xml).toContain('/tr/sss/</loc>');
    expect(xml).not.toContain('/blog');
  });
});

test.describe('"?" term popover in articles', () => {
  const POST = 'tr/bilgi-merkezi/kutle-yay-kutle-sistemi/';

  test('opens from the keyboard, closes with Esc and returns focus', async ({ page }) => {
    await page.goto(POST);
    const button = page.locator('article button[data-term]').first();
    await expect(button).toBeVisible();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator(`[id="${await button.getAttribute('aria-controls')}"]`);
    await expect(panel.getByRole('link', { name: 'Devamı →' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('is a ≥ 44 px target, stays on screen at 320 px and "Devamı" reaches the answer', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(POST);
    const button = page.locator('article button[data-term]').first();
    const box = await button.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    // Worst case: the term sits on the last line of the screen (regression: panel opened below the fold).
    await button.evaluate((el) => el.scrollIntoView({ block: 'end' }));
    await button.click();
    const panel = page.locator(`[id="${await button.getAttribute('aria-controls')}"]`);
    const rect = await panel.boundingBox();
    expect(rect!.x).toBeGreaterThanOrEqual(0);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(320);
    expect(rect!.y + rect!.height, 'panel stays clear of the fixed WhatsApp button').toBeLessThanOrEqual(700 - 80);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await panel.getByRole('link', { name: 'Devamı →' }).click();
    await expect(page).toHaveURL(/\/(bilgi-merkezi\/[a-z0-9-]+|sss)\/#[a-z0-9-]+$/);
    await expect(page.locator(new URL(page.url()).hash)).toBeInViewport();
  });

  test('closes on an outside tap', async ({ page }) => {
    await page.goto(POST);
    const button = page.locator('article button[data-term]').first();
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('heading', { level: 1 }).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('has no serious accessibility violations with an open popover', async ({ page }) => {
    await page.goto(POST);
    await page.locator('article button[data-term]').first().click();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});
