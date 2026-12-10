import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Brief v3 §6 building-type pages (ADR-0014). Runs in the desktop and mobile projects. */
const TYPES = [
  { key: 'concrete', slug: 'betonarme', h1: 'Betonarmede darbe sesi ve ses yalıtımı' },
  { key: 'light-steel', slug: 'hafif-celik', h1: 'Hafif çelik yapılarda ses yalıtımı' },
  { key: 'steel-frame', slug: 'celik-karkas', h1: 'Çelik karkas yapılarda ses ve titreşim yalıtımı' },
  { key: 'timber-clt', slug: 'ahsap-clt', h1: 'Ahşap ve CLT yapılarda ses yalıtımı' },
  { key: 'masonry-aac', slug: 'yigma-gazbeton', h1: 'Yığma ve gazbeton yapılarda ses yalıtımı' },
  { key: 'prefab-panel', slug: 'prefabrik-panel', h1: 'Prefabrik ve sandviç panel yapılarda ses ve titreşim yalıtımı' },
] as const;

test.describe('building types', () => {
  test('index shows six cards, the "Bilmiyorum" hint and the matrix', async ({ page }) => {
    await page.goto('tr/yapi-tipleri/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yapı tipine göre çözümler');
    await expect(page.locator('#types-title + ul > li[data-building-type]')).toHaveCount(7);
    const unknown = page.locator('li[data-building-type="unknown"]');
    await expect(unknown).toContainText('yapıyı biz keşifte belirleriz');
    await expect(unknown.getByRole('link')).toHaveAttribute('href', /\/tr\/on-analiz\/?$/);
    const matrix = page.getByTestId('building-type-matrix');
    await expect(matrix.getByRole('heading', { name: 'Yapı sisteminize göre yalıtım yaklaşımı' })).toBeVisible();
    await expect(matrix.locator('[data-building-type]:visible')).toHaveCount(6);
  });

  test('a card opens its page', async ({ page }) => {
    await page.goto('tr/yapi-tipleri/');
    await page.locator('#types-title + ul').getByRole('link', { name: /Hafif çelik/ }).click();
    await expect(page).toHaveURL(/\/tr\/yapi-tipleri\/hafif-celik\/$/);
  });

  for (const type of TYPES) {
    test(`${type.slug} has its own H1, the §6 blocks and a pre-filled CTA`, async ({ page }) => {
      await page.goto(`tr/yapi-tipleri/${type.slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(type.h1);
      await expect(page.getByRole('heading', { name: 'Bu yapıda sorun nerede çıkar?' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Çözüm yönü' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Ne zaman ölçüm gerekir?' })).toBeVisible();
      await expect(page.getByTestId('building-type-cta')).toHaveAttribute('href', new RegExp(`/tr/on-analiz/?\\?yapi=${type.key}$`));
      await expect(page.locator('#doors-title + ul a').first()).toBeVisible();
      await expect(page).toHaveTitle(new RegExp(type.h1.split(' ')[0] ?? type.h1));
    });
  }

  test('English page and hreflang alternates exist', async ({ page }) => {
    await page.goto('en/yapi-tipleri/celik-karkas/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sound and vibration insulation in steel frame buildings');
    await expect(page.locator('link[rel="alternate"][hreflang="tr"]')).toHaveAttribute('href', /\/tr\/yapi-tipleri\/celik-karkas\/$/);
  });

  test('pages have no serious accessibility violations', async ({ page }) => {
    for (const path of ['tr/yapi-tipleri/', 'tr/yapi-tipleri/betonarme/']) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious, `${path}: ${serious.map((v) => v.id).join(', ')}`).toEqual([]);
    }
  });
});
