import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Bilgi Merkezi + "?" terms (brief v3 §7, ADR-0015). Runs in the desktop and mobile projects. */
test.describe('Bilgi Merkezi', () => {
  test('a permanent #anchor opens its answer', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/#kutle-yay-kutle');
    const button = page.getByRole('button', { name: 'Kütle-yay-kütle nedir?' });
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('region', { name: 'Kütle-yay-kütle nedir?' }).getByText('Kısa cevap')).toBeVisible();
    await expect(page.locator('#kutle-yay-kutle')).toBeInViewport();
  });

  test('related questions open the linked answer', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/#kutle-yay-kutle');
    await page.getByRole('region', { name: 'Kütle-yay-kütle nedir?' }).getByRole('link', { name: 'Ses köprüsü nedir?' }).click();
    await expect(page).toHaveURL(/#ses-koprusu$/);
    await expect(page.getByRole('button', { name: 'Ses köprüsü nedir?' })).toHaveAttribute('aria-expanded', 'true');
  });

  test('search and category filters narrow the list', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/');
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(35);
    await page.getByLabel('Sorularda ara').fill('kenar bandi');
    await expect(page.getByRole('heading', { level: 3 }).first()).toHaveText('Kenar bandı neden önemlidir?');
    await page.getByRole('button', { name: 'Aramayı temizle' }).click();
    await page.getByRole('button', { name: 'Ölçüm ve standartlar' }).click();
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(5);
    await expect(page.getByText('5 soru')).toBeVisible();
  });

  test('ships FAQPage structured data with every question', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/');
    const faq = await page.$$eval('script[type="application/ld+json"]', (nodes) =>
      nodes.map((n) => JSON.parse(n.textContent ?? '{}')).find((d) => d['@type'] === 'FAQPage'),
    );
    expect(faq.mainEntity).toHaveLength(35);
    expect(faq.mainEntity[0].name).toMatch(/\?$/);
  });

  test('has no serious accessibility violations', async ({ page }) => {
    await page.goto('tr/bilgi-merkezi/#yuzer-doseme-nedir');
    await expect(page.getByRole('button', { name: 'Yüzer döşeme nedir?' })).toHaveAttribute('aria-expanded', 'true');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});

test.describe('"?" term popover in blog posts', () => {
  const POST = 'tr/blog/celik-ve-betonarme-yapilarda-ses-yalitimi/';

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
    await expect(page).toHaveURL(/\/bilgi-merkezi\/#[a-z0-9-]+$/);
    const slug = new URL(page.url()).hash.slice(1);
    await expect(page.locator(`[id="${slug}-q"]`)).toHaveAttribute('aria-expanded', 'true');
  });

  test('closes on an outside tap', async ({ page }) => {
    await page.goto(POST);
    const button = page.locator('article button[data-term]').first();
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('heading', { level: 1 }).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
